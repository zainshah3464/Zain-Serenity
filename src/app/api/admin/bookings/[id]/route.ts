import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import Booking, { type BookingStatus, type IBooking } from "@/models/Booking";
import Room from "@/models/Room";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { sendTrackedEmail } from "@/lib/sendTrackedEmail";
import { getEmailWrapper, styledButton, styledDivider, escapeEmailHtml, escapeEmailAttribute } from "@/lib/emailTemplates";
import AdminAuditLog from "@/models/AdminAuditLog";
import HousekeepingTask from "@/models/HousekeepingTask";
import PropertySettings from "@/models/PropertySettings";
import { getPropertyDateBounds, getPropertyLocalDateTime } from "@/lib/propertyTime";
import { formatCurrency } from "@/lib/formatCurrency";
import PaymentLedger from "@/models/PaymentLedger";
import { ensureAdminAuditLog } from "@/lib/ensureAdminAuditLog";

// ---------- Refined Professional Badge System ----------
const AMENITY_BADGES: Record<string, string> = {
  wifi: "WiFi",
  tv: "TV",
  "air conditioning": "AC",
  "mountain view": "MV",
  balcony: "Balc",
  bathtub: "Bath",
  "coffee maker": "Cof",
  default: "✔",
};

function getAmenityBadge(amenity: string): string {
  const key = amenity.toLowerCase().trim();
  const abbr = AMENITY_BADGES[key] || AMENITY_BADGES.default;
  // Modern chip-style badge – light teal background, dark teal text, subtle border
  return `
    <span style="
      display:inline-block;
      font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
      background-color:#E8E7DC;
      color:#17211B;
      border:1px solid #D9DED3;
      border-radius:6px;
      padding:3px 8px;
      font-size:12px;
      font-weight:600;
      letter-spacing:0.03em;
      vertical-align:middle;
      margin-right:6px;
      line-height:1.4;
    ">${abbr}</span>
  `.replace(/\s+/g, " ").trim(); // keep inline clean
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid booking reference." }, { status: 400 });
  await dbConnect();
  const booking = await Booking.findById(id).lean();
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  const [room, guest, payment] = await Promise.all([
    Room.findById(booking.roomId).lean(),
    User.findById(booking.userId).select("name email isVerified createdAt").lean(),
    PaymentLedger.findOne({ bookingId: id }).lean(),
  ]);
  return NextResponse.json({ booking, room, guest, payment }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  let payload: { status?: unknown };
  try { payload = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const statusValue = payload.status;
  if (!mongoose.isValidObjectId(id) || !["confirmed", "cancelled", "checked_in", "checked_out", "no_show"].includes(String(statusValue))) {
    return NextResponse.json({ error: "Invalid booking ID or status." }, { status: 400 });
  }

  const status = String(statusValue) as BookingStatus;
  await dbConnect();
  // Atomic compare-and-set prevents two admins finalizing the same pending booking.
  const allowedFrom: Record<string, string[]> = {
    confirmed: ["pending"], cancelled: ["pending", "confirmed"],
    checked_in: ["confirmed"], checked_out: ["checked_in"], no_show: ["confirmed"],
  };
  const beforeBooking = await Booking.findById(id)
    .select("status roomId checkIn checkOut checkedOutAt checkoutRoomWasActive checkoutRecoveryPending")
    .lean();
  if (!beforeBooking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  if (status === "no_show" || status === "checked_in" || status === "checked_out") {
    const settings = await PropertySettings.findOne({ key: "default" }).select("timezone checkInTime checkOutTime").lean();
    const timezone = settings?.timezone || "Indian/Mauritius";
    const now = new Date();
    if (status === "no_show") {
      const { start: todayStart } = getPropertyDateBounds(now, timezone);
      if (new Date(beforeBooking.checkIn).getTime() >= todayStart.getTime()) {
        return NextResponse.json({ error: "A no-show can only be recorded after the scheduled arrival date." }, { status: 409 });
      }
    }
    if (status === "checked_out" && beforeBooking.status !== "checked_out") {
      const departureDate = new Date(beforeBooking.checkOut).toISOString().slice(0, 10);
      let checkoutInstant: Date;
      try { checkoutInstant = getPropertyLocalDateTime(departureDate, settings?.checkOutTime || "11:00", timezone); }
      catch { return NextResponse.json({ error: "The property's configured check-out time is invalid for its time zone." }, { status: 409 }); }
      if (now.getTime() < checkoutInstant.getTime()) {
        return NextResponse.json({ error: "Check-out cannot be completed before the property's scheduled check-out time." }, { status: 409 });
      }
    }
    if (status === "checked_in") {
      const arrivalDate = new Date(beforeBooking.checkIn).toISOString().slice(0, 10);
      let checkinInstant: Date;
      try { checkinInstant = getPropertyLocalDateTime(arrivalDate, settings?.checkInTime || "15:00", timezone); }
      catch { return NextResponse.json({ error: "The property's configured check-in time is invalid for its time zone." }, { status: 409 }); }
      if (now.getTime() < checkinInstant.getTime()) {
        return NextResponse.json({ error: "Check-in cannot be completed before the property's scheduled check-in time." }, { status: 409 });
      }
      const roomState = await Room.findById(beforeBooking.roomId).select("status").lean();
      const openTask = await HousekeepingTask.exists({ roomId: beforeBooking.roomId, status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } });
      if (!roomState || roomState.status !== "active" || openTask) return NextResponse.json({ error: "Room is not ready for check-in. Complete housekeeping and maintenance first." }, { status: 409 });
    }
  }
  let updatedBooking: IBooking | null = null;
  const checkoutRecovery = status === "checked_out" && beforeBooking.status === "checked_out";

  if (checkoutRecovery) {
    updatedBooking = await Booking.findById(id);
  } else {
    const updateFields: Partial<Pick<IBooking, "status" | "checkedInAt" | "checkedOutAt" | "checkoutRoomWasActive" | "checkoutRecoveryPending" | "noShowAt">> = { status };
    if (status === "checked_in") updateFields.checkedInAt = new Date();
    if (status === "checked_out") {
      const roomBeforeCheckout = await Room.findById(beforeBooking.roomId).select("status").lean();
      updateFields.checkedOutAt = new Date();
      updateFields.checkoutRoomWasActive = roomBeforeCheckout?.status === "active";
      updateFields.checkoutRecoveryPending = true;
    }
    if (status === "no_show") updateFields.noShowAt = new Date();
    const updateResult = await Booking.collection.updateOne(
      { _id: new mongoose.Types.ObjectId(id), status: { $in: allowedFrom[status] } },
      { $set: updateFields },
    );
    updatedBooking = updateResult.matchedCount ? await Booking.findById(id) : null;

    // If a concurrent admin won the state transition, reconcile the same
    // durable checkout operation rather than returning a misleading conflict.
    if (!updatedBooking && status === "checked_out") {
      const racedBooking = await Booking.findById(id);
      if (racedBooking?.status === "checked_out") updatedBooking = racedBooking;
    }
  }

  if (!updatedBooking) {
    const exists = await Booking.exists({ _id: id });
    return NextResponse.json(
      { error: exists ? "Booking is already finalized." : "Booking not found." },
      { status: exists ? 409 : 404 }
    );
  }

  if (status === "checked_out") {
    const bookingId = updatedBooking._id.toString();
    const checkoutAt = updatedBooking.checkedOutAt || new Date();
    const taskNotes = "Post-checkout room turnover. Inspect and mark ready before the next arrival.";
    if (updatedBooking.checkoutRecoveryPending !== true) {
      await Booking.updateOne(
        { _id: updatedBooking._id, status: "checked_out" },
        { $set: { checkoutRecoveryPending: true } },
      );
      updatedBooking.checkoutRecoveryPending = true;
    }
    let roomWasActive = updatedBooking.checkoutRoomWasActive;

    // Backward-compatible recovery for historical checked-out documents that
    // do not have the new marker. Never reactivate a room based on guesswork.
    if (typeof roomWasActive !== "boolean") {
      const roomBeforeRecovery = await Room.findById(updatedBooking.roomId).select("status").lean();
      const legacyTask = await HousekeepingTask.findOne({
        roomId: updatedBooking.roomId,
        notes: taskNotes,
        bookingCheckoutId: { $exists: false },
        createdAt: { $gte: new Date(checkoutAt.getTime() - 5 * 60_000), $lte: new Date(checkoutAt.getTime() + 10 * 60_000) },
      }).select("roomWasActive").lean();
      roomWasActive = legacyTask?.roomWasActive === true && roomBeforeRecovery?.status === "maintenance";
      await Booking.updateOne(
        { _id: updatedBooking._id, status: "checked_out", checkoutRoomWasActive: { $exists: false } },
        { $set: { checkoutRoomWasActive: roomWasActive } },
      );
      updatedBooking.checkoutRoomWasActive = roomWasActive;
    }

    // The recovery-pending flag remains true until every operational side
    // effect and its audit records are persisted. Availability checks honor it.
    let task = await HousekeepingTask.findOne({ bookingCheckoutId: bookingId });
    if (!task) {
      const legacyTask = await HousekeepingTask.findOne({
        roomId: updatedBooking.roomId,
        notes: taskNotes,
        bookingCheckoutId: { $exists: false },
        createdAt: { $gte: new Date(checkoutAt.getTime() - 5 * 60_000), $lte: new Date(checkoutAt.getTime() + 10 * 60_000) },
      }).select("_id").lean();

      if (legacyTask) {
        task = await HousekeepingTask.findOneAndUpdate(
          { _id: legacyTask._id, bookingCheckoutId: { $exists: false } },
          { $set: { bookingCheckoutId: bookingId, roomWasActive } },
          { new: true, runValidators: true },
        );
      }

      if (!task) {
        try {
          task = await HousekeepingTask.findOneAndUpdate(
            { bookingCheckoutId: bookingId },
            {
              $setOnInsert: {
                bookingCheckoutId: bookingId,
                roomId: updatedBooking.roomId,
                status: "needs_cleaning",
                notes: taskNotes,
                dueAt: new Date(checkoutAt.getTime() + 2 * 60 * 60_000),
                updatedBy: session.user.id,
                roomWasActive,
              },
            },
            { upsert: true, new: true, runValidators: true },
          );
        } catch (error) {
          if ((error as { code?: number }).code !== 11000) throw error;
          task = await HousekeepingTask.findOne({ bookingCheckoutId: bookingId });
        }
      }
    }
    if (!task) throw new Error("Checkout recovery could not persist its housekeeping task.");

    // A late retry must not put a room back into maintenance once the
    // checkout turnover task has already been inspected.
    if (roomWasActive && task.status !== "inspected") {
      await Room.updateOne(
        { _id: updatedBooking.roomId, status: "active" },
        { $set: { status: "maintenance" } },
      );
    }

    await ensureAdminAuditLog(`checkout-task:${bookingId}`, {
      actorId: session.user.id,
      action: "housekeeping.checkout_task_created",
      entityType: "housekeeping_task",
      entityId: task._id.toString(),
      summary: "Post-checkout housekeeping task created",
      metadata: { bookingId, roomId: updatedBooking.roomId },
    });
    await ensureAdminAuditLog(`booking-status:${bookingId}:checked_out`, {
      actorId: session.user.id,
      action: "booking.status_changed",
      entityType: "booking",
      entityId: bookingId,
      summary: "Booking status changed to checked_out",
      metadata: { previousStatus: "checked_in", status: "checked_out" },
    });
    await Booking.updateOne(
      { _id: updatedBooking._id, status: "checked_out" },
      { $set: { checkoutRecoveryPending: false } },
    );
    updatedBooking.checkoutRecoveryPending = false;
  } else {
    await AdminAuditLog.create({
      actorId: session.user.id,
      action: "booking.status_changed",
      entityType: "booking",
      entityId: id,
      summary: `Booking status changed to ${status}`,
      metadata: { previousStatus: beforeBooking.status, status },
    });
  }

  // Send email notification
  try {
    const [room, user] = await Promise.all([
      Room.findById(updatedBooking.roomId)
        .select("name amenities images")
        .lean(),
      User.findById(updatedBooking.userId).select("email name").lean(),
    ]);

    if (user?.email && (status === "confirmed" || status === "cancelled")) {
      const roomName = room?.name || "Your Room";
      const checkIn = new Date(updatedBooking.checkIn).toLocaleDateString("en-US", { timeZone: "UTC",
        weekday: "long", year: "numeric", month: "long", day: "numeric",
      });
      const checkOut = new Date(updatedBooking.checkOut).toLocaleDateString("en-US", { timeZone: "UTC",
        weekday: "long", year: "numeric", month: "long", day: "numeric",
      });
      const price = updatedBooking.totalPrice;
      const currency = updatedBooking.currency || "USD";
      const formattedPrice = formatCurrency(price, currency);
      const mainPhoto = room?.images?.[0] && /^https:\/\//i.test(room.images[0]) ? room.images[0] : null;
      const amenities: string[] = room?.amenities || [];
      const safeRoomName = escapeEmailHtml(roomName);
      const safeGuestName = escapeEmailHtml(user.name || "Guest");

      // --- Build amenities HTML (polished badges + text) ---
      let amenitiesHtml = "";
      if (amenities.length > 0) {
        const items = amenities
          .map((a) => {
            const badge = getAmenityBadge(a);
            return `<span style="display:inline-block; margin-right:14px; margin-bottom:10px; white-space:nowrap; vertical-align:middle;">
              ${badge}
              <span style="font-size:14px; color:#17211B; vertical-align:middle; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">${escapeEmailHtml(a)}</span>
            </span>`;
          })
          .join("");
        amenitiesHtml = `
          <div style="margin-top:24px;">
            <p style="font-size:15px; font-weight:600; color:#17211B; margin-bottom:10px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">Amenities</p>
            <div style="line-height:1.8; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">${items}</div>
          </div>
        `;
      }

      // --- Build photo HTML ---
      const photoHtml = mainPhoto
        ? `<img src="${escapeEmailAttribute(mainPhoto)}" alt="${safeRoomName}" style="width:100%; max-width:200px; height:auto; border-radius:12px; margin-bottom:16px; display:block;" />`
        : "";

      let subject: string;
      let title: string;
      let message: string;
      let actionHtml: string;

      if (status === "confirmed") {
        subject = "Booking Confirmed – Zain's Serenity";
        title = "Your Booking is Confirmed!";
        message = `
          <p style="font-size:15px; color:#17211B; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">Dear ${safeGuestName},</p>
          <p style="font-size:15px; color:#17211B; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">Great news! Your stay at <strong>Zain's Serenity</strong> has been confirmed.</p>
          ${photoHtml}
          <p style="font-size:15px; color:#17211B; margin-top:16px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"><strong>Booking Summary:</strong></p>
          <table cellpadding="0" cellspacing="0" style="width:100%; margin:12px 0; border-collapse:collapse; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B; width:40%;">Room</td>
              <td style="color:#58635A;">${safeRoomName}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B;">Check-in</td>
              <td style="color:#58635A;">${checkIn}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B;">Check-out</td>
              <td style="color:#58635A;">${checkOut}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B;">Guests</td>
              <td style="color:#58635A;">${updatedBooking.guests} Adults${updatedBooking.children ? `, ${updatedBooking.children} Children` : ""}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B;">Total</td>
              <td style="color:#17211B; font-weight:700; font-size:16px;">${formattedPrice}</td>
            </tr>
          </table>
          ${amenitiesHtml}
          <p style="font-size:15px; color:#17211B; margin-top:20px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">We look forward to welcoming you for a wonderful stay at Zain's Serenity.</p>
        `;
        actionHtml = styledButton(`${process.env.NEXT_PUBLIC_BASE_URL}/my-bookings`, "View My Bookings");
      } else {
        subject = "Booking Cancelled – Zain's Serenity";
        title = "Booking Cancellation";
        message = `
          <p style="font-size:15px; color:#17211B; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">Dear ${safeGuestName},</p>
          <p style="font-size:15px; color:#17211B; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">We're sorry to inform you that your booking at <strong>Zain's Serenity</strong> has been cancelled.</p>
          <table cellpadding="0" cellspacing="0" style="width:100%; margin:12px 0; border-collapse:collapse; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B; width:40%;">Room</td>
              <td style="color:#58635A;">${safeRoomName}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B;">Check-in</td>
              <td style="color:#58635A;">${checkIn}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B;">Check-out</td>
              <td style="color:#58635A;">${checkOut}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; font-weight:600; color:#17211B;">Total</td>
              <td style="color:#17211B; font-weight:700; font-size:16px;">${currency} ${price}</td>
            </tr>
          </table>
          <p style="font-size:15px; color:#17211B; margin-top:16px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">If you have any questions or would like to rebook, please feel free to contact us.</p>
        `;
        actionHtml = styledButton(`${process.env.NEXT_PUBLIC_BASE_URL}/rooms`, "Browse Rooms");
      }

      await sendTrackedEmail({
        to: user.email, subject,
        html: getEmailWrapper(title, `${message}${styledDivider()}${actionHtml}`),
        template: status === "confirmed" ? "booking_confirmation" : "booking_cancellation",
        bookingId: id, actorId: session.user.id,
      });
    }
  } catch (emailError) {
    console.error("Failed to send booking status email:", emailError);
  }

  return NextResponse.json(updatedBooking, { headers: { "Cache-Control": "private, no-store" } });
}