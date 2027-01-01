import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import PaymentLedger from "@/models/PaymentLedger";
import AnalyticsEvent from "@/models/AnalyticsEvent";
import Enquiry from "@/models/Enquiry";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const start = new Date(Date.now() - 30 * 86_400_000);
  const [bookingStatuses, revenue, payments, traffic, enquiries, dailyBookings, dailyTraffic] = await Promise.all([
    Booking.aggregate([{ $match: { createdAt: { $gte: start } } }, { $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Booking.aggregate([{ $match: { createdAt: { $gte: start }, status: { $in: ["confirmed", "checked_in", "checked_out"] } } }, { $group: { _id: "$currency", bookings: { $sum: 1 }, total: { $sum: "$totalPrice" } } }, { $sort: { _id: 1 } }]),
    PaymentLedger.aggregate([{ $match: { updatedAt: { $gte: start } } }, { $group: { _id: "$status", count: { $sum: 1 }, paid: { $sum: "$amountPaid" }, refunded: { $sum: "$refundedAmount" } } }]),
    AnalyticsEvent.aggregate([{ $match: { createdAt: { $gte: start } } }, { $group: { _id: null, pageViews: { $sum: { $cond: [{ $eq: ["$eventName", "page_view"] }, 1, 0] } }, sessions: { $addToSet: "$sessionId" }, visitors: { $addToSet: "$visitorId" } } }, { $project: { _id: 0, pageViews: 1, sessions: { $size: "$sessions" }, visitors: { $size: "$visitors" } } }]),
    Enquiry.countDocuments({ createdAt: { $gte: start } }),
    Booking.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        bookings: { $sum: 1 },
        confirmed: { $sum: { $cond: [{ $in: ["$status", ["confirmed", "checked_in", "checked_out"]] }, 1, 0] } },
      } },
      { $sort: { _id: 1 } },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        pageViews: { $sum: { $cond: [{ $eq: ["$eventName", "page_view"] }, 1, 0] } },
        sessions: { $addToSet: "$sessionId" },
      } },
      { $project: { _id: 1, pageViews: 1, sessions: { $size: "$sessions" } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  const dailyByDate = new Map<string, { date: string; bookings: number; confirmed: number; pageViews: number; sessions: number }>();
  for (const point of dailyBookings) {
    dailyByDate.set(point._id, { date: point._id, bookings: point.bookings, confirmed: point.confirmed, pageViews: 0, sessions: 0 });
  }
  for (const point of dailyTraffic) {
    const current = dailyByDate.get(point._id) || { date: point._id, bookings: 0, confirmed: 0, pageViews: 0, sessions: 0 };
    current.pageViews = point.pageViews;
    current.sessions = point.sessions;
    dailyByDate.set(point._id, current);
  }
  const dayCursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const lastDay = new Date();
  while (dayCursor <= lastDay) {
    const date = dayCursor.toISOString().slice(0, 10);
    if (!dailyByDate.has(date)) dailyByDate.set(date, { date, bookings: 0, confirmed: 0, pageViews: 0, sessions: 0 });
    dayCursor.setUTCDate(dayCursor.getUTCDate() + 1);
  }
  const dailyActivity = Array.from(dailyByDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  const data = { period: "last_30_days", bookingStatuses, revenueByCurrency: revenue, payments, traffic: traffic[0] || { pageViews: 0, sessions: 0, visitors: 0 }, newEnquiries: enquiries, dailyActivity };
  const { searchParams } = new URL(request.url);
  if (searchParams.get("format") === "csv") {
    const rows = [["section", "label", "count", "amount", "currency"]];
    bookingStatuses.forEach((item) => rows.push(["bookings", String(item._id), String(item.count), "", ""]));
    revenue.forEach((item) => rows.push(["revenue", "confirmed_revenue", String(item.bookings), String(item.total), String(item._id || "")]));
    payments.forEach((item) => rows.push(["payments", String(item._id), String(item.count), String(item.paid), ""]));
    rows.push(["traffic", "page_views", String(data.traffic.pageViews), "", ""]);
    rows.push(["traffic", "sessions", String(data.traffic.sessions), "", ""]);
    rows.push(["traffic", "unique_visitors", String(data.traffic.visitors), "", ""]);
    rows.push(["enquiries", "new_enquiries", String(data.newEnquiries), "", ""]);
    dailyActivity.forEach((item) => {
      rows.push(["daily_activity", "bookings", String(item.bookings) + " on " + item.date, "", ""]);
      rows.push(["daily_activity", "confirmed_bookings", String(item.confirmed) + " on " + item.date, "", ""]);
      rows.push(["daily_activity", "page_views", String(item.pageViews) + " on " + item.date, "", ""]);
      rows.push(["daily_activity", "sessions", String(item.sessions) + " on " + item.date, "", ""]);
    });
    const csv = rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\r\n");
    return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="zain-serenity-report.csv"', "Cache-Control": "no-store" } });
  }
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
