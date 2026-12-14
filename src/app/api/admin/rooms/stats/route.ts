import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import Booking from "@/models/Booking";
import PropertySettings from "@/models/PropertySettings";
import HousekeepingTask from "@/models/HousekeepingTask";
import { getPropertyDateBounds } from "@/lib/propertyTime";

const REVENUE_STATUSES = ["confirmed", "checked_in", "checked_out"] as const;
const OCCUPANCY_STATUSES = ["pending", "confirmed", "checked_in"] as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await dbConnect();
  const settings = await PropertySettings.findOne({ key: "default" }).select("timezone currency").lean();
  const { start: todayStart, end: todayEnd } = getPropertyDateBounds(new Date(), settings?.timezone || "Indian/Mauritius");

  const [total, active, inactive, maintenance, featured, newRooms, activeRoomIds, openHousekeepingRoomIds, bookedRoomIds, revenueRows] = await Promise.all([
    Room.countDocuments(),
    Room.countDocuments({ status: "active" }),
    Room.countDocuments({ status: "inactive" }),
    Room.countDocuments({ status: "maintenance" }),
    Room.countDocuments({ isFeatured: true }),
    Room.countDocuments({ isNewRoom: true }),
    Room.find({ status: "active" }).select("_id").lean(),
    HousekeepingTask.distinct("roomId", { status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } }),
    Booking.distinct("roomId", { checkIn: { $lt: todayEnd }, checkOut: { $gt: todayStart }, status: { $in: OCCUPANCY_STATUSES } }),
    Booking.aggregate([{ $match: { status: { $in: REVENUE_STATUSES } } }, { $group: { _id: "$roomId", revenue: { $sum: "$totalPrice" } } }]),
  ]);

  const housekeepingSet = new Set(openHousekeepingRoomIds.map(String));
  const readyIds = activeRoomIds.map((room) => room._id.toString()).filter((id) => !housekeepingSet.has(id));
  const readySet = new Set(readyIds);
  const booked = bookedRoomIds.filter((id) => readySet.has(String(id))).length;
  const availableRooms = Math.max(0, readyIds.length - booked);
  const revenueIds = revenueRows.map((row) => String(row._id));
  const revenueRooms = revenueIds.length ? await Room.find({ _id: { $in: revenueIds } }).select("name").lean() : [];
  const roomNames = new Map(revenueRooms.map((room) => [room._id.toString(), room.name]));
  const roomRevenue = revenueRows.map((row) => ({ roomId: String(row._id), roomName: roomNames.get(String(row._id)) || "Deleted room", revenue: Number(row.revenue || 0) })).sort((a, b) => b.revenue - a.revenue);

  return NextResponse.json({
    total, active, inactive, maintenance, featured, newRooms,
    booked, availableRooms, occupancyRate: readyIds.length ? Math.round((booked / readyIds.length) * 100) : 0,
    housekeeping: activeRoomIds.length - readyIds.length,
    currency: settings?.currency || "USD",
    roomRevenue,
  }, { headers: { "Cache-Control": "private, no-store" } });
}