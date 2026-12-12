import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import Booking from "@/models/Booking";
import HousekeepingTask from "@/models/HousekeepingTask";
import Review from "@/models/Review";
import mongoose from "mongoose";
import AdminAuditLog from "@/models/AdminAuditLog";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin";
}

// ✅ GET – fetch single room (admin only)
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid room ID." }, { status: 400 });
  await dbConnect();

  try {
    const room = await Room.findById(id).lean();
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    return NextResponse.json(room, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch room" }, { status: 500 });
  }
}

// PUT update room
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid room ID." }, { status: 400 });
  let data: Record<string, unknown>;
  try { data = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  await dbConnect();

  try {
    const allowed = ["name", "description", "price", "image", "images", "capacity", "amenities", "status", "isFeatured", "isNewRoom", "view", "roomType", "bedType", "size", "discount"];
    const safeUpdate = Object.fromEntries(Object.entries(data).filter(([key]) => allowed.includes(key)));
    if (!Object.keys(safeUpdate).length) return NextResponse.json({ error: "No valid room changes supplied." }, { status: 400 });
    if ((safeUpdate.name !== undefined && (typeof safeUpdate.name !== "string" || !safeUpdate.name.trim() || safeUpdate.name.trim().length > 120)) ||
        (safeUpdate.description !== undefined && (typeof safeUpdate.description !== "string" || !safeUpdate.description.trim() || safeUpdate.description.length > 5000)) ||
        (safeUpdate.price !== undefined && (typeof safeUpdate.price !== "number" || !Number.isFinite(safeUpdate.price) || safeUpdate.price <= 0 || safeUpdate.price > 10_000_000)) ||
        (safeUpdate.image !== undefined && (typeof safeUpdate.image !== "string" || safeUpdate.image.length > 2048)) ||
        (safeUpdate.images !== undefined && (!Array.isArray(safeUpdate.images) || safeUpdate.images.length > 12 || safeUpdate.images.some((value) => typeof value !== "string" || value.length > 2048))) ||
        (safeUpdate.capacity !== undefined && (!Number.isInteger(safeUpdate.capacity) || Number(safeUpdate.capacity) < 1 || Number(safeUpdate.capacity) > 20)) ||
        (safeUpdate.amenities !== undefined && (!Array.isArray(safeUpdate.amenities) || safeUpdate.amenities.length > 30 || safeUpdate.amenities.some((value) => typeof value !== "string" || value.length > 80))) ||
        (safeUpdate.status !== undefined && !["active", "inactive", "maintenance"].includes(String(safeUpdate.status))) ||
        (safeUpdate.isFeatured !== undefined && typeof safeUpdate.isFeatured !== "boolean") ||
        (safeUpdate.isNewRoom !== undefined && typeof safeUpdate.isNewRoom !== "boolean") ||
        (safeUpdate.discount !== undefined && (typeof safeUpdate.discount !== "number" || !Number.isFinite(safeUpdate.discount) || safeUpdate.discount < 0 || safeUpdate.discount > 100)) ||
        (safeUpdate.view !== undefined && (typeof safeUpdate.view !== "string" || safeUpdate.view.length > 100)) ||
        (safeUpdate.roomType !== undefined && (typeof safeUpdate.roomType !== "string" || !safeUpdate.roomType.trim() || safeUpdate.roomType.length > 80)) ||
        (safeUpdate.bedType !== undefined && (typeof safeUpdate.bedType !== "string" || !safeUpdate.bedType.trim() || safeUpdate.bedType.length > 80)) ||
        (safeUpdate.size !== undefined && (typeof safeUpdate.size !== "string" || safeUpdate.size.length > 80))) {
      return NextResponse.json({ error: "Check the room name, description, price, images, capacity, amenities and status values." }, { status: 400 });
    }
    if (typeof safeUpdate.name === "string") safeUpdate.name = safeUpdate.name.trim();
    if (typeof safeUpdate.description === "string") safeUpdate.description = safeUpdate.description.trim();
    if (safeUpdate.status === "active" && await HousekeepingTask.exists({ roomId: id, status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } })) return NextResponse.json({ error: "Complete all open housekeeping tasks before making this room available." }, { status: 409 });
    const room = await Room.findOneAndUpdate(
      { _id: id, $or: [{ bookingLockUntil: { $lte: new Date() } }, { bookingLockUntil: { $exists: false } }] },
      { $set: safeUpdate },
      { new: true, runValidators: true },
    );
    if (!room) {
      const exists = await Room.exists({ _id: id });
      return NextResponse.json({ error: exists ? "A booking is being processed for this room. Retry the edit shortly." : "Room not found." }, { status: exists ? 409 : 404 });
    }
    await AdminAuditLog.create({ actorId: (await getServerSession(authOptions))?.user?.id || "unknown", action: "room.updated", entityType: "room", entityId: id, summary: "Room details updated" });
    return NextResponse.json(room, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update room" }, { status: 400 });
  }
}

// DELETE room
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid room ID." }, { status: 400 });
  await dbConnect();

  try {
    const room = await Room.findById(id).select("_id");
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    const [hasBookings, hasReviews, hasHousekeeping] = await Promise.all([
      Booking.exists({ roomId: id }),
      Review.exists({ roomId: id }),
      HousekeepingTask.exists({ roomId: id }),
    ]);
    const hasHistory = Boolean(hasBookings || hasReviews || hasHousekeeping);
    const unlockedFilter = { _id: id, $or: [{ bookingLockUntil: { $lte: new Date() } }, { bookingLockUntil: { $exists: false } }] };
    if (hasHistory) {
      const result = await Room.updateOne(unlockedFilter, { $set: { status: "inactive" } });
      if (!result.matchedCount) return NextResponse.json({ error: "A booking is being processed for this room. Retry the archive shortly." }, { status: 409 });
    } else {
      const result = await Room.deleteOne(unlockedFilter);
      if (!result.deletedCount) return NextResponse.json({ error: "A booking is being processed for this room. Retry the deletion shortly." }, { status: 409 });
    }
    const actor = await getServerSession(authOptions);
    await AdminAuditLog.create({ actorId: actor?.user?.id || "unknown", action: hasHistory ? "room.archived" : "room.deleted", entityType: "room", entityId: id, summary: hasHistory ? "Room archived to preserve reservation history" : "Room deleted" });
    return NextResponse.json({ success: true, archived: Boolean(hasHistory) });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete room" }, { status: 500 });
  }
}

// PATCH – toggle status / featured / isNewRoom (✅ renamed)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid room ID." }, { status: 400 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const { status, isFeatured, isNewRoom } = body;
  if (status !== undefined && !["active", "inactive", "maintenance"].includes(String(status))) return NextResponse.json({ error: "Invalid room status." }, { status: 400 });
  if (isFeatured !== undefined && typeof isFeatured !== "boolean") return NextResponse.json({ error: "Featured must be a boolean." }, { status: 400 });
  if (isNewRoom !== undefined && typeof isNewRoom !== "boolean") return NextResponse.json({ error: "New room flag must be a boolean." }, { status: 400 });
  await dbConnect();
  if (status === "active" && await HousekeepingTask.exists({ roomId: id, status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } })) return NextResponse.json({ error: "Complete all open housekeeping tasks before making this room available." }, { status: 409 });

  const updateFields: any = {};
  if (status) updateFields.status = status;
  if (isFeatured !== undefined) updateFields.isFeatured = isFeatured;
  if (isNewRoom !== undefined) updateFields.isNewRoom = isNewRoom; // ✅ renamed

  try {
    if (!Object.keys(updateFields).length) return NextResponse.json({ error: "No changes supplied." }, { status: 400 });
    const room = await Room.findOneAndUpdate(
      { _id: id, $or: [{ bookingLockUntil: { $lte: new Date() } }, { bookingLockUntil: { $exists: false } }] },
      { $set: updateFields },
      { new: true, runValidators: true },
    );
    if (!room) {
      const exists = await Room.exists({ _id: id });
      return NextResponse.json({ error: exists ? "A booking is being processed for this room. Retry the update shortly." : "Room not found." }, { status: exists ? 409 : 404 });
    }
    const actor = await getServerSession(authOptions);
    await AdminAuditLog.create({ actorId: actor?.user?.id || "unknown", action: "room.updated", entityType: "room", entityId: id, summary: "Room status or presentation flags updated", metadata: updateFields });
    return NextResponse.json(room, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}