import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import Review from "@/models/Review";
import { expireStalePendingBookings } from "@/lib/checkAvailability";
import PropertySettings from "@/models/PropertySettings";
import { getPropertyDateBounds, getPropertyInstantBounds } from "@/lib/propertyTime";
import HousekeepingTask from "@/models/HousekeepingTask";

const REVENUE_STATUSES = ["confirmed", "checked_in", "checked_out"] as const;
const OCCUPANCY_STATUSES = ["pending", "confirmed", "checked_in"] as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await dbConnect();
  await expireStalePendingBookings();
  const settings = await PropertySettings.findOne({ key: "default" }).select("timezone currency").lean();
  const timezone = settings?.timezone || "Indian/Mauritius";
  const now = new Date();
  const { start: todayStart, end: todayEnd, dateKey } = getPropertyDateBounds(now, timezone);
  const sevenDaysAgoKey = new Date(todayStart.getTime() - 6 * 86_400_000).toISOString().slice(0, 10);
  const thirtyDaysAgoKey = new Date(todayStart.getTime() - 29 * 86_400_000).toISOString().slice(0, 10);
  const sevenDaysAgo = getPropertyInstantBounds(sevenDaysAgoKey, timezone).start;
  const thirtyDaysAgo = getPropertyInstantBounds(thirtyDaysAgoKey, timezone).start;
  const todayInstantEnd = getPropertyInstantBounds(dateKey, timezone).end;

  // Aggregate at the database: avoid loading the entire booking/review history into Node memory.
  const [totalBookings, revenueRows, statusRows, dailyRows, upcomingCheckins, activeRoomIds, openHousekeepingRoomIds, bookedRoomIds, roomRevenueRows, ratingRows] = await Promise.all([
    Booking.countDocuments(),
    Booking.aggregate([{ $match: { status: { $in: REVENUE_STATUSES } } }, { $group: { _id: null, total: { $sum: "$totalPrice" } } }]),
    Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Booking.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo, $lt: todayInstantEnd }, status: { $in: REVENUE_STATUSES } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone } }, total: { $sum: "$totalPrice" } } },
      { $sort: { _id: 1 } },
    ]),
    Booking.countDocuments({ checkIn: { $gte: todayStart }, status: "confirmed" }),
    Room.find({ status: "active" }).select("_id").lean(),
    HousekeepingTask.distinct("roomId", { status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } }),
    Booking.distinct("roomId", { checkIn: { $lt: todayEnd }, checkOut: { $gt: todayStart }, status: { $in: OCCUPANCY_STATUSES } }),
    Booking.aggregate([{ $match: { createdAt: { $gte: thirtyDaysAgo }, status: { $in: REVENUE_STATUSES } } }, { $group: { _id: "$roomId", revenue: { $sum: "$totalPrice" } } }]),
    Review.aggregate([{ $match: { $or: [{ moderationStatus: "approved" }, { moderationStatus: { $exists: false } }] } }, { $group: { _id: "$roomId", average: { $avg: "$rating" }, count: { $sum: 1 } } }]),
  ]);

  const activeIds = activeRoomIds.map((room) => room._id.toString());
  const housekeepingSet = new Set(openHousekeepingRoomIds.map(String));
  const readyIds = activeIds.filter((id) => !housekeepingSet.has(id));
  const readySet = new Set(readyIds);
  const occupiedCount = bookedRoomIds.filter((id) => readySet.has(String(id))).length;
  const totalRooms = readyIds.length;
  const occupancyRate = totalRooms ? Math.round((occupiedCount / totalRooms) * 100) : 0;

  const roomIds = [...new Set([...roomRevenueRows.map((row) => String(row._id)), ...ratingRows.map((row) => String(row._id))])];
  const rooms = roomIds.length ? await Room.find({ _id: { $in: roomIds } }).select("name").lean() : [];
  const roomNames = new Map(rooms.map((room) => [room._id.toString(), room.name]));
  const roomRevenue = roomRevenueRows.map((row) => ({ roomId: String(row._id), roomName: roomNames.get(String(row._id)) || "Unknown Room", revenue: Number(row.revenue || 0) }));
  const roomRating = ratingRows.map((row) => ({ roomId: String(row._id), roomName: roomNames.get(String(row._id)) || "Unknown Room", avgRating: Math.round(Number(row.average || 0) * 10) / 10, reviewCount: Number(row.count || 0) }));
  const dailyMap = new Map(dailyRows.map((row) => [row._id, Number(row.total || 0)]));
  const firstDayKey = new Date(sevenDaysAgoKey + "T00:00:00.000Z");
  const revenueLast7Days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(firstDayKey);
    day.setUTCDate(day.getUTCDate() + index);
    const key = day.toISOString().slice(0, 10);
    return { date: key, total: dailyMap.get(key) || 0 };
  });
  const statusCounts = statusRows.reduce((counts, row) => { counts[row._id] = row.count; return counts; }, {} as Record<string, number>);

  return NextResponse.json({
    totalBookings,
    totalRevenue: Number(revenueRows[0]?.total || 0),
    currency: settings?.currency || "USD",
    statusCounts,
    revenueLast7Days,
    upcomingCheckins,
    totalRooms,
    occupancyRate,
    roomRevenue,
    roomRating,
  }, { headers: { "Cache-Control": "private, no-store" } });
}