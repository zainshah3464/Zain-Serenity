import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import User from "@/models/User";
import Review from "@/models/Review";
import { expireStalePendingBookings } from "@/lib/checkAvailability";
import PropertySettings from "@/models/PropertySettings";
import { getPropertyDateBounds, getPropertyDateKey, getPropertyInstantBounds } from "@/lib/propertyTime";
import HousekeepingTask from "@/models/HousekeepingTask";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range") || "7d";
  const customStart = searchParams.get("start");
  const customEnd = searchParams.get("end");
  if (range === "custom") {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!customStart || !customEnd || !datePattern.test(customStart) || !datePattern.test(customEnd)) {
      return NextResponse.json({ error: "Custom reports require valid start and end dates." }, { status: 400 });
    }
    const startCheck = new Date(customStart + "T00:00:00.000Z");
    const endCheck = new Date(customEnd + "T00:00:00.000Z");
    if (!Number.isFinite(startCheck.getTime()) || !Number.isFinite(endCheck.getTime()) || startCheck > endCheck ||
        startCheck.toISOString().slice(0, 10) !== customStart || endCheck.toISOString().slice(0, 10) !== customEnd) {
      return NextResponse.json({ error: "Custom report start date must be on or before its valid end date." }, { status: 400 });
    }
  }

  await dbConnect();
  await expireStalePendingBookings();

  const now = new Date();
  const propertySettings = await PropertySettings.findOne({ key: "default" }).select("timezone").lean();
  const timezone = propertySettings?.timezone || "Indian/Mauritius";
  const { start: todayStart, end: todayEnd } = getPropertyDateBounds(now, timezone);
  const todayKey = getPropertyDateKey(now, timezone);
  const propertyYear = Number(todayKey.slice(0, 4));
  const propertyMonth = todayKey.slice(0, 7);

  // Load all rooms once for reuse
  const allRooms = await Room.find().lean();
  const roomMap = new Map(allRooms.map((r) => [r._id.toString(), { name: r.name, roomType: r.roomType }]));

  // ---------- REVENUE DATA (Solid) ----------
  const buildRevenueData = async (startDate: Date, endDate?: Date) => {
    const createdAtFilter: { $gte: Date; $lt?: Date } = { $gte: startDate };
    if (endDate) createdAtFilter.$lt = endDate;
    const filter = {
      status: { $in: ["confirmed", "checked_in", "checked_out"] },
      createdAt: createdAtFilter,
    };

    const dailyTotals = await Booking.aggregate([
      { $match: filter },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone } }, total: { $sum: "$totalPrice" } } },
      { $sort: { _id: 1 } },
    ]);
    return dailyTotals.map((item) => ({ date: item._id as string, total: item.total as number }));
  };

  let revenueData: { date: string; total: number }[] = [];

  if (range === "all") {
    revenueData = await buildRevenueData(new Date(0));
  } else if (range === "thisYear") {
    const start = getPropertyInstantBounds(propertyYear + "-01-01", timezone).start;
    revenueData = await buildRevenueData(start);
  } else if (range === "lastYear") {
    const lastYear = propertyYear - 1;
    const start = getPropertyInstantBounds(lastYear + "-01-01", timezone).start;
    const end = getPropertyInstantBounds(propertyYear + "-01-01", timezone).start;
    revenueData = await buildRevenueData(start, end);
  } else if (range === "thisMonth") {
    const start = getPropertyInstantBounds(propertyMonth + "-01", timezone).start;
    revenueData = await buildRevenueData(start);
  } else if (range === "custom") {
    const start = customStart ? getPropertyInstantBounds(customStart, timezone).start : new Date(0);
    const endDate = customEnd ? new Date(customEnd + "T00:00:00.000Z") : null;
    if (endDate) endDate.setUTCDate(endDate.getUTCDate() + 1);
    const end = endDate ? getPropertyInstantBounds(endDate.toISOString().slice(0, 10), timezone).start : undefined;
    revenueData = await buildRevenueData(start, end);
  } else {
    // default 7 days, using the property's real local midnight rather than UTC midnight
    const startKey = new Date(todayStart.getTime() - 6 * 86_400_000).toISOString().slice(0, 10);
    const start = getPropertyInstantBounds(startKey, timezone).start;
    revenueData = await buildRevenueData(start);
  }

  // ---------- TODAY CHECK-INS & REVENUE (FIXED) ----------
  const todayCheckinsList = await Booking.find({
    checkIn: { $gte: todayStart, $lt: todayEnd },
    status: { $in: ["confirmed", "checked_in", "checked_out"] },
  })
    .sort({ checkIn: 1 })
    .lean();

  const todayRevenueRows = await Booking.aggregate([
    { $match: { checkIn: { $gte: todayStart, $lt: todayEnd }, status: { $in: ["confirmed", "checked_in", "checked_out"] } } },
    { $group: { _id: "$roomId", total: { $sum: "$totalPrice" } } },
  ]);
  const todayRevenue = todayRevenueRows.reduce((sum, row) => sum + Number(row.total || 0), 0);

  const todayCheckoutsList = await Booking.find({
    checkOut: { $gte: todayStart, $lt: todayEnd },
    status: { $in: ["confirmed", "checked_in", "checked_out"] },
  })
    .sort({ checkOut: 1 })
    .lean();

  const todayNewUsersList = await User.find({
    createdAt: { $gte: todayStart, $lt: todayEnd },
  })
    .select("name email createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const todayReviewsList = await Review.find({
    createdAt: { $gte: todayStart, $lt: todayEnd },
  })
    .sort({ createdAt: -1 })
    .lean();

  // Batch-enrich booking rows to avoid one room and user lookup per booking.
  const populateBookings = async <T extends { roomId: string | Types.ObjectId; userId: string | Types.ObjectId }>(bookings: T[]) => {
    if (bookings.length === 0) return [];
    const roomIds = [...new Set(bookings.map((booking) => String(booking.roomId)))];
    const userIds = [...new Set(bookings.map((booking) => String(booking.userId)))];
    const [rooms, users] = await Promise.all([
      Room.find({ _id: { $in: roomIds } }).select("name roomType").lean(),
      User.find({ _id: { $in: userIds } }).select("name email").lean(),
    ]);
    const roomById = new Map(rooms.map((room) => [room._id.toString(), room]));
    const userById = new Map(users.map((user) => [user._id.toString(), user]));
    return bookings.map((booking) => {
      const room = roomById.get(String(booking.roomId));
      return { ...booking, roomName: room?.name || "Deleted", roomType: room?.roomType || "", user: userById.get(String(booking.userId)) || null };
    });
  };

  const todayCheckinsPopulated = await populateBookings(todayCheckinsList);
  const todayCheckoutsPopulated = await populateBookings(todayCheckoutsList);

  const todayReviewsPopulated = await Promise.all(
    todayReviewsList.map(async (r) => {
      const [user, room] = await Promise.all([
        User.findById(r.userId).select("name email").lean(),
        Room.findById(r.roomId).select("name").lean(),
      ]);
      return { ...r, user, roomName: room?.name || "Deleted" };
    })
  );

  // ---------- TOTAL STATS ----------
  const totalBookings = await Booking.countDocuments();

  const allTimeRevenueRows = await Booking.aggregate([
    { $match: { status: { $in: ["confirmed", "checked_in", "checked_out"] } } },
    { $group: { _id: "$roomId", total: { $sum: "$totalPrice" } } },
  ]);
  const totalRevenue = allTimeRevenueRows.reduce((sum, row) => sum + Number(row.total || 0), 0);
  const totalRevenueBreakdownAll: Record<string, number> = {};
  for (const row of allTimeRevenueRows) {
    const roomInfo = roomMap.get(String(row._id));
    totalRevenueBreakdownAll[roomInfo?.name || "Deleted Room"] = Number(row.total || 0);
  }

  const statusCountsRaw = await Booking.aggregate<{ _id: string; count: number }>([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const statusCounts: { pending: number; confirmed: number; cancelled: number } = {
    pending: 0, confirmed: 0, cancelled: 0,
  };
  statusCountsRaw.forEach((status) => {
    if (status._id in statusCounts) {
      statusCounts[status._id as keyof typeof statusCounts] = status.count;
    }
  });

  // ---------- ROOM STATS ----------
  const totalRooms = allRooms.length;
  const openHousekeepingRoomIds = await HousekeepingTask.distinct("roomId", { status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } });
  const openHousekeepingSet = new Set(openHousekeepingRoomIds.map(String));
  const readyRoomIds = new Set(allRooms.filter((r) => r.status === "active" && !openHousekeepingSet.has(r._id.toString())).map((r) => r._id.toString()));
  const activeRooms = readyRoomIds.size;
  const inactiveRooms = allRooms.filter((r) => r.status === "inactive").length;
  const maintenanceRooms = allRooms.filter((r) => r.status === "maintenance").length;
  const housekeepingRooms = allRooms.filter((r) => r.status === "active" && openHousekeepingSet.has(r._id.toString())).length;

  const overlapping = await Booking.find({
    checkIn: { $lt: todayEnd },
    checkOut: { $gt: todayStart },
    status: { $in: ["confirmed", "checked_in"] },
  }).distinct("roomId");

  const eligibleRoomIds = readyRoomIds;
  const occupiedActiveRooms = overlapping.filter((id) => eligibleRoomIds.has(String(id)));
  const occupiedCount = occupiedActiveRooms.length;
  const availableRooms = Math.max(0, activeRooms - occupiedCount);
  const occupancyRate = activeRooms > 0 ? Math.round((occupiedCount / activeRooms) * 100) : 0;

  // ---------- PENDING BOOKINGS ----------
  const pendingBookingsList = await Booking.find({ status: "pending" })
    .sort({ createdAt: -1 })
    .lean();
  const pendingPopulated = await populateBookings(pendingBookingsList);

  // ---------- RECENT BOOKINGS ----------
  const recentBookings = await Booking.find().sort({ createdAt: -1 }).limit(10).lean();
  const recentUserIds = [...new Set(recentBookings.map((booking) => String(booking.userId)))];
  const recentUsers = await User.find({ _id: { $in: recentUserIds } }).select("name email").lean();
  const recentUserById = new Map(recentUsers.map((user) => [user._id.toString(), user]));
  const recentPopulated = recentBookings.map((booking) => {
    const roomInfo = roomMap.get(String(booking.roomId));
    const user = recentUserById.get(String(booking.userId));
    return {
      _id: booking._id,
      guestName: user?.name || "Unknown",
      guestEmail: user?.email,
      roomName: roomInfo?.name || "Deleted",
      roomType: roomInfo?.roomType || "",
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      status: booking.status,
      totalPrice: booking.totalPrice,
      createdAt: booking.createdAt,
    };
  });

  // ---------- UPCOMING ARRIVALS ----------
  const upcomingArrivals = await Booking.find({
    checkIn: { $gte: todayStart },
    status: "confirmed",
  })
    .sort({ checkIn: 1 })
    .limit(10)
    .lean();

  const upcomingUserIds = [...new Set(upcomingArrivals.map((booking) => String(booking.userId)))];
  const upcomingUsers = await User.find({ _id: { $in: upcomingUserIds } }).select("name").lean();
  const upcomingUserById = new Map(upcomingUsers.map((user) => [user._id.toString(), user.name]));
  const upcomingPopulated = upcomingArrivals.map((booking) => ({
    guestName: upcomingUserById.get(String(booking.userId)) || "Unknown",
    roomName: roomMap.get(String(booking.roomId))?.name || "Deleted",
    checkIn: booking.checkIn,
  }));

  // ---------- REVENUE BY ROOM TYPE (THIS MONTH vs LAST MONTH) ----------
  const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const thisMonthBookings = await Booking.find({
    createdAt: { $gte: firstDayThisMonth },
    status: { $in: ["confirmed", "checked_in", "checked_out"] },
  })
    .select("roomId totalPrice")
    .lean();

  const lastMonthBookings = await Booking.find({
    createdAt: { $gte: firstDayLastMonth, $lte: lastDayLastMonth },
    status: { $in: ["confirmed", "checked_in", "checked_out"] },
  })
    .select("roomId totalPrice")
    .lean();

  const roomRevenueMap: Record<string, { thisMonth: number; lastMonth: number }> = {};

  thisMonthBookings.forEach((b) => {
    const roomId = b.roomId.toString();
    if (!roomRevenueMap[roomId]) roomRevenueMap[roomId] = { thisMonth: 0, lastMonth: 0 };
    roomRevenueMap[roomId].thisMonth += b.totalPrice;
  });

  lastMonthBookings.forEach((b) => {
    const roomId = b.roomId.toString();
    if (!roomRevenueMap[roomId]) roomRevenueMap[roomId] = { thisMonth: 0, lastMonth: 0 };
    roomRevenueMap[roomId].lastMonth += b.totalPrice;
  });

  const roomRevenueArray = Object.entries(roomRevenueMap).map(([roomId, rev]) => {
    const roomInfo = roomMap.get(roomId);
    return {
      roomName: roomInfo?.name || "Unknown",
      roomType: roomInfo?.roomType || "",
      thisMonthRevenue: rev.thisMonth,
      lastMonthRevenue: rev.lastMonth,
    };
  });

  // ---------- ROOM AVAILABILITY GRID (NEXT 14 DAYS) ----------
  const next14Days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(todayStart);
    d.setDate(todayStart.getDate() + i);
    return d;
  });

  const gridEnd = new Date(todayStart);
  gridEnd.setDate(todayStart.getDate() + 14);

  const gridBookings = await Booking.find({
    status: { $in: ["pending", "confirmed", "checked_in"] },
    checkIn: { $lt: gridEnd },
    checkOut: { $gt: todayStart },
  }).select("roomId checkIn checkOut").lean();
  const gridBookingsByRoom = new Map<string, typeof gridBookings>();
  for (const booking of gridBookings) {
    const key = String(booking.roomId);
    const rows = gridBookingsByRoom.get(key) || [];
    rows.push(booking);
    gridBookingsByRoom.set(key, rows);
  }
  const roomAvailability = allRooms.map((room) => {
    const roomId = room._id.toString();
    const bookings = gridBookingsByRoom.get(roomId) || [];
    const dayStatus = next14Days.map((day) => {
      const dayStart = new Date(day);
      const dayEnd = new Date(day.getTime() + 86400000);
      if (openHousekeepingSet.has(roomId)) return "housekeeping";
      if (room.status !== "active") return "inactive";
      const isBooked = bookings.some((booking) => new Date(booking.checkIn) < dayEnd && new Date(booking.checkOut) > dayStart);
      return isBooked ? "booked" : "available";
    });
    return { roomId, roomName: room.name, status: room.status, dayStatus };
  });

  // ---------- TODAY REVENUE BREAKDOWN (BY ROOM) ----------
  const todayRevenueBreakdown: Record<string, number> = {};
  todayRevenueRows.forEach((row) => {
    const roomName = roomMap.get(String(row._id))?.name || "Deleted";
    todayRevenueBreakdown[roomName] = (todayRevenueBreakdown[roomName] || 0) + Number(row.total || 0);
  });

  // ---------- ALL REVIEWS ----------
  const totalReviews = await Review.countDocuments();
  const allReviewsList = await Review.find({}).sort({ createdAt: -1 }).limit(100).lean();
  const allReviewsPopulated = await Promise.all(
    allReviewsList.map(async (r) => {
      const [user, room] = await Promise.all([
        User.findById(r.userId).select("name email").lean(),
        Room.findById(r.roomId).select("name").lean(),
      ]);
      return { ...r, user, roomName: room?.name || "Deleted" };
    })
  );

  return NextResponse.json({
    revenueData,
    todayCheckins: todayCheckinsList.length,
    todayCheckouts: todayCheckoutsList.length,
    todayRevenue,
    todayNewUsers: todayNewUsersList.length,
    todayReviews: todayReviewsList.length,
    totalBookings,
    totalRevenue,
    currency: propertySettings?.currency || "USD",
    statusCounts,
    totalRooms,
    activeRooms,
    inactiveRooms,
    maintenanceRooms,
    housekeepingRooms,
    occupiedCount,
    availableRooms,
    occupancyRate,
    pendingBookings: pendingPopulated.length,
    recentBookings: recentPopulated,
    upcomingArrivals: upcomingPopulated,
    roomRevenue: roomRevenueArray,
    roomAvailability,
    lastWeekReviews: await Review.countDocuments({
      createdAt: {
        $gte: new Date(todayStart.getTime() - 7 * 86400000),
        $lt: todayStart,
      },
    }),
    todayCheckinsList: todayCheckinsPopulated,
    todayCheckoutsList: todayCheckoutsPopulated,
    todayNewUsersList,
    todayReviewsList: todayReviewsPopulated,
    pendingBookingsList: pendingPopulated,
    totalBookingsList: recentPopulated, // sample (last 10)
    totalRevenueBreakdown: todayRevenueBreakdown,
    totalRevenueBreakdownAll, // ⬅️ Added for Total Revenue modal
    totalReviewsCount: totalReviews,
    allReviewsList: allReviewsPopulated,
  }, { headers: { "Cache-Control": "private, no-store" } });
}