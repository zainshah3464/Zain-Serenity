import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import { getPropertyDateBounds, getPropertyDateKey, getPropertyInstantBounds } from "@/lib/propertyTime";
import Booking from "@/models/Booking";
import BookingMessage from "@/models/BookingMessage";
import Enquiry from "@/models/Enquiry";
import HousekeepingTask from "@/models/HousekeepingTask";
import PaymentLedger from "@/models/PaymentLedger";
import PropertySettings from "@/models/PropertySettings";
import Review from "@/models/Review";
import Room from "@/models/Room";

const ACTIVE_BOOKING_STATUSES = ["confirmed", "checked_in"] as const;
const OVERLAPPING_BOOKING_STATUSES = ["confirmed", "checked_in"] as const;

type CountRow = { _id: string; count: number };
type TrendRow = { _id: string; count: number };
type MethodRow = { _id: string; amount: number; count: number };
type UpcomingRow = { _id: string; roomId: string; checkIn?: Date; checkOut?: Date; status: string };
type RoomFacetRow = { _id: string | { toString(): string }; name: string };
type RoomFacetSummary = { active?: RoomFacetRow[]; maintenance?: RoomFacetRow[] };
type IdFacetRow = { _id: string | { toString(): string } };
type CountFacetRow = { count: number };
type HousekeepingFacetSummary = {
  blockedRoomIds?: IdFacetRow[];
  open?: CountFacetRow[];
  overdue?: CountFacetRow[];
  inspected?: CountFacetRow[];
};

function makeDateKeys(startKey: string, days: number): string[] {
  const cursor = new Date(startKey + "T00:00:00.000Z");
  return Array.from({ length: days }, () => {
    const key = cursor.toISOString().slice(0, 10);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    return key;
  });
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") || "30d";
  const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;

  try {
    await dbConnect();
    const now = new Date();
    const settings = await PropertySettings.findOne({ key: "default" })
      .select("timezone currency")
      .lean();
    const timezone = settings?.timezone || "Indian/Mauritius";
    const currency = settings?.currency || "USD";
    const { start: todayStart, end: todayEnd } = getPropertyDateBounds(now, timezone);
    const todayKey = getPropertyDateKey(now, timezone);
    const startCursor = new Date(todayKey + "T00:00:00.000Z");
    startCursor.setUTCDate(startCursor.getUTCDate() - (days - 1));
    const startKey = startCursor.toISOString().slice(0, 10);
    const trendStart = getPropertyInstantBounds(startKey, timezone).start;
    const tomorrowEnd = getPropertyInstantBounds(todayKey, timezone).end;
    const nextWeekCursor = new Date(todayKey + "T00:00:00.000Z");
    nextWeekCursor.setUTCDate(nextWeekCursor.getUTCDate() + 7);
    const nextSevenDays = getPropertyInstantBounds(nextWeekCursor.toISOString().slice(0, 10), timezone).end;

    const [
      bookingFacets,
      roomFacets,
      housekeepingFacets,
      ledgerFacets,
      pendingEnquiries,
      unreadConversationRows,
      pendingReviews,
    ] = await Promise.all([
      Booking.aggregate([
        {
          $facet: {
            totals: [
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
                  confirmed: { $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] } },
                },
              },
            ],
            statuses: [
              { $group: { _id: "$status", count: { $sum: 1 } } },
              { $sort: { count: -1 } },
            ],
            arrivalsToday: [
              {
                $match: {
                  checkIn: { $gte: todayStart, $lt: todayEnd },
                  status: { $in: ACTIVE_BOOKING_STATUSES },
                },
              },
              { $count: "count" },
            ],
            departuresToday: [
              {
                $match: {
                  checkOut: { $gte: todayStart, $lt: todayEnd },
                  status: { $in: ["confirmed", "checked_in"] },
                },
              },
              { $count: "count" },
            ],
            occupiedRooms: [
              {
                $match: {
                  checkIn: { $lt: todayEnd },
                  checkOut: { $gt: todayStart },
                  status: { $in: OVERLAPPING_BOOKING_STATUSES },
                },
              },
              { $group: { _id: "$roomId" } },
            ],
            trend: [
              { $match: { createdAt: { $gte: trendStart, $lt: tomorrowEnd } } },
              {
                $group: {
                  _id: {
                    $dateToString: {
                      format: "%Y-%m-%d",
                      date: "$createdAt",
                      timezone,
                    },
                  },
                  count: { $sum: 1 },
                },
              },
              { $sort: { _id: 1 } },
            ],
            upcomingArrivals: [
              {
                $match: {
                  checkIn: { $gte: todayStart, $lt: nextSevenDays },
                  status: "confirmed",
                },
              },
              { $sort: { checkIn: 1 } },
              { $limit: 6 },
              { $project: { _id: 1, roomId: 1, checkIn: 1, status: 1 } },
            ],
            upcomingDepartures: [
              {
                $match: {
                  checkOut: { $gte: todayStart, $lt: nextSevenDays },
                  status: { $in: ["confirmed", "checked_in"] },
                },
              },
              { $sort: { checkOut: 1 } },
              { $limit: 6 },
              { $project: { _id: 1, roomId: 1, checkOut: 1, status: 1 } },
            ],
          },
        },
      ]),
      Room.aggregate([
        {
          $facet: {
            active: [
              { $match: { status: "active" } },
              { $project: { _id: 1, name: 1 } },
            ],
            maintenance: [
              { $match: { status: "maintenance" } },
              { $project: { _id: 1, name: 1 } },
            ],
          },
        },
      ]),
      HousekeepingTask.aggregate([
        {
          $facet: {
            open: [
              { $match: { status: { $in: ["needs_cleaning", "in_progress"] } } },
              { $count: "count" },
            ],
            inspected: [
              { $match: { status: "inspected" } },
              { $count: "count" },
            ],
            overdue: [
              {
                $match: {
                  status: { $in: ["needs_cleaning", "in_progress"] },
                  dueAt: { $lt: now },
                },
              },
              { $count: "count" },
            ],
            blockedRoomIds: [
              { $match: { status: { $in: ["needs_cleaning", "in_progress"] } } },
              { $group: { _id: "$roomId" } },
            ],
          },
        },
      ]),
      PaymentLedger.aggregate([
        {
          $facet: {
            totals: [
              {
                $group: {
                  _id: null,
                  amountDue: { $sum: "$amountDue" },
                  amountPaid: { $sum: "$amountPaid" },
                  refundedAmount: { $sum: "$refundedAmount" },
                  transactionCount: {
                    $sum: { $size: { $ifNull: ["$transactions", []] } },
                  },
                },
              },
            ],
            methods: [
              { $unwind: "$transactions" },
              { $match: { "transactions.type": "payment" } },
              {
                $group: {
                  _id: "$transactions.method",
                  amount: { $sum: "$transactions.amount" },
                  count: { $sum: 1 },
                },
              },
              { $sort: { amount: -1 } },
            ],
          },
        },
      ]),
      Enquiry.countDocuments({ status: "new" }),
      BookingMessage.aggregate([
        {
          $match: {
            senderRole: "customer",
            $or: [{ readAt: null }, { readAt: { $exists: false } }],
          },
        },
        { $group: { _id: "$bookingId" } },
        { $count: "count" },
      ]),
      Review.countDocuments({ moderationStatus: "pending" }),
    ]);

    const bookingSummary = bookingFacets[0] || {};
    const bookingTotals = bookingSummary.totals?.[0] || {};
    const totalReservations = Number(bookingTotals.total || 0);
    const pendingRequests = Number(bookingTotals.pending || 0);
    const confirmedReservations = Number(bookingTotals.confirmed || 0);
    const arrivalsToday = Number(bookingSummary.arrivalsToday?.[0]?.count || 0);
    const departuresToday = Number(bookingSummary.departuresToday?.[0]?.count || 0);
    const statusRows = (bookingSummary.statuses || []) as CountRow[];
    const occupiedRoomIds = (bookingSummary.occupiedRooms || []).map((row: { _id: string }) => row._id);
    const trendRows = (bookingSummary.trend || []) as TrendRow[];
    const upcomingArrivals = (bookingSummary.upcomingArrivals || []) as UpcomingRow[];
    const upcomingDepartures = (bookingSummary.upcomingDepartures || []) as UpcomingRow[];

    const unreadConversations = Number(unreadConversationRows?.[0]?.count || 0);

    const roomsSummary = (roomFacets[0] || {}) as RoomFacetSummary;
    const activeRooms = roomsSummary.active || [];
    const maintenanceRooms = roomsSummary.maintenance || [];

    const housekeepingSummary = (housekeepingFacets[0] || {}) as HousekeepingFacetSummary;
    const blockedRoomIds = (housekeepingSummary.blockedRoomIds || []).map((row) => String(row._id));
    const openHousekeeping = Number(housekeepingSummary.open?.[0]?.count || 0);
    const completedHousekeeping = Number(housekeepingSummary.inspected?.[0]?.count || 0);
    const overdueHousekeeping = Number(housekeepingSummary.overdue?.[0]?.count || 0);

    const ledgerSummary = ledgerFacets[0] || {};
    const ledgerRows = ledgerSummary.totals || [];
    const paymentMethods = (ledgerSummary.methods || []) as MethodRow[];

    const activeRoomIds = activeRooms.map((room) => String(room._id));
    const activeRoomSet = new Set(activeRoomIds);
    const occupiedSet = new Set((occupiedRoomIds as string[]).filter((id: string) => activeRoomSet.has(id)));
    const blockedSet = new Set(blockedRoomIds.filter((id: string) => activeRoomSet.has(id)));
    const unavailableSet = new Set([...occupiedSet, ...blockedSet]);
    const maintenanceRoomIds = new Set(maintenanceRooms.map((room) => String(room._id)));
    const roomsNeedingAttention = new Set([...blockedSet, ...maintenanceRoomIds]);
    const availableRooms = Math.max(0, activeRoomIds.length - unavailableSet.size);
    const occupancyRate = activeRoomIds.length
      ? Math.round((occupiedSet.size / activeRoomIds.length) * 100)
      : 0;

    const ledger = ledgerRows[0] || {
      amountDue: 0,
      amountPaid: 0,
      refundedAmount: 0,
      transactionCount: 0,
    };
    const amountDue = Number(ledger.amountDue || 0);
    const amountPaid = Number(ledger.amountPaid || 0);
    const refundedAmount = Number(ledger.refundedAmount || 0);
    const outstandingBalance = Math.max(0, amountDue - amountPaid + refundedAmount);

    const trendMap = new Map(trendRows.map((row) => [row._id, Number(row.count || 0)]));
    const dailyReservations = makeDateKeys(startKey, days).map((date) => ({
      date,
      count: trendMap.get(date) || 0,
    }));

    const roomsById = new Map<string, string>(
      [...activeRooms, ...maintenanceRooms].map((room): [string, string] => [String(room._id), room.name]),
    );
    const mapUpcoming = (booking: UpcomingRow, field: "checkIn" | "checkOut") => ({
      reference: String(booking._id).slice(-8).toUpperCase(),
      roomName: roomsById.get(String(booking.roomId)) || "Room unavailable",
      date: booking[field] ? new Date(booking[field] as Date).toISOString() : null,
      status: booking.status,
    });

    const statusDistribution = statusRows.map((row) => ({
      status: row._id.replace(/_/g, " "),
      count: Number(row.count || 0),
    }));

    const operationalAttention = [
      {
        key: "booking-requests",
        title: "Pending reservation requests",
        description: "Requests awaiting a property decision.",
        count: pendingRequests,
        href: "/admin/bookings",
      },
      {
        key: "housekeeping-overdue",
        title: "Overdue housekeeping tasks",
        description: "Cleaning or inspection tasks past their due time.",
        count: overdueHousekeeping,
        href: "/admin/housekeeping",
      },
      {
        key: "housekeeping-open",
        title: "Open housekeeping tasks",
        description: "Rooms still awaiting cleaning or inspection.",
        count: openHousekeeping,
        href: "/admin/housekeeping",
      },
      {
        key: "maintenance-rooms",
        title: "Rooms in maintenance",
        description: "Inventory currently marked for maintenance.",
        count: maintenanceRooms.length,
        href: "/admin/rooms",
      },
      {
        key: "new-enquiries",
        title: "New guest enquiries",
        description: "Public contact requests not yet actioned.",
        count: pendingEnquiries,
        href: "/admin/enquiries",
      },
      {
        key: "unread-conversations",
        title: "Unread booking conversations",
        description: "Guest messages awaiting an admin response.",
        count: unreadConversations,
        href: "/admin/messages",
      },
      {
        key: "pending-reviews",
        title: "Reviews awaiting moderation",
        description: "Guest feedback not yet reviewed.",
        count: pendingReviews,
        href: "/admin/reviews",
      },
    ].filter((item) => item.count > 0);

    return NextResponse.json(
      {
        generatedAt: now.toISOString(),
        timezone,
        currency,
        range,
        reservations: {
          total: totalReservations,
          pending: pendingRequests,
          confirmed: confirmedReservations,
          arrivalsToday,
          departuresToday,
          statusDistribution,
        },
        rooms: {
          active: activeRoomIds.length,
          occupied: occupiedSet.size,
          available: availableRooms,
          occupancyRate,
          requiringAttention: roomsNeedingAttention.size,
          maintenance: maintenanceRooms.length,
          blockedByHousekeeping: blockedSet.size,
        },
        housekeeping: {
          open: openHousekeeping,
          overdue: overdueHousekeeping,
          completed: completedHousekeeping,
        },
        guests: {
          newEnquiries: pendingEnquiries,
          unreadConversations,
          reviewsAwaitingModeration: pendingReviews,
        },
        payments: {
          label: "Recorded ledger activity",
          amountDue,
          amountPaid,
          refundedAmount,
          outstandingBalance,
          transactionCount: Number(ledger.transactionCount || 0),
          methods: paymentMethods.map((row) => ({
            method: row._id || "other",
            amount: Number(row.amount || 0),
            count: Number(row.count || 0),
          })),
        },
        dailyReservations,
        upcomingArrivals: upcomingArrivals.map((booking) => mapUpcoming(booking as UpcomingRow, "checkIn")),
        upcomingDepartures: upcomingDepartures.map((booking) => mapUpcoming(booking as UpcomingRow, "checkOut")),
        operationalAttention,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Admin overview request failed:", error);
    return NextResponse.json(
      { error: "The operational overview is temporarily unavailable. Please retry." },
      { status: 500, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
