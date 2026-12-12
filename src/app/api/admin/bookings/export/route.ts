import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import User from "@/models/User";
function csvCell(value: unknown) {
  let text = value == null ? "" : value instanceof Date ? value.toISOString() : String(value);
  if (/^[\u0000-\u0020\uFEFF]*[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const bookings = await Booking.find({}).sort({ createdAt: -1 }).limit(5000).lean();
  const roomIds = [...new Set(bookings.map((booking) => booking.roomId))];
  const userIds = [...new Set(bookings.map((booking) => booking.userId))];
  const [rooms, users] = await Promise.all([
    Room.find({ _id: { $in: roomIds } }).select("name").lean(),
    User.find({ _id: { $in: userIds } }).select("name email").lean(),
  ]);
  const roomMap = new Map(rooms.map((room) => [room._id.toString(), room.name]));
  const userMap = new Map(users.map((user) => [user._id.toString(), user]));
  const rows: unknown[][] = [["Booking ID","Guest","Email","Room","Check-in","Check-out","Guests","Children","Status","Total","Currency","Created at"]];
  for (const booking of bookings) {
    const guest = userMap.get(booking.userId);
    rows.push([booking._id.toString(), guest?.name || "", guest?.email || "", roomMap.get(booking.roomId) || "Deleted room", booking.checkIn, booking.checkOut, booking.guests, booking.children || 0, booking.status, booking.totalPrice, booking.currency || "USD", booking.createdAt]);
  }
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  return new NextResponse("\uFEFF" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="property-bookings.csv"', "Cache-Control": "private, no-store" } });
}
