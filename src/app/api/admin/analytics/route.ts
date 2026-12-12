import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import AnalyticsEvent from "@/models/AnalyticsEvent";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") || "30d";
  const days = range === "7d" ? 7 : range === "90d" ? 90 : range === "all" ? 365 : 30;
  await dbConnect();
  const start = new Date(Date.now() - days * 86_400_000);
  const match = range === "all" ? {} : { createdAt: { $gte: start } };
  const [summaryRows, daily, topPages, referrers, devices, events] = await Promise.all([
    AnalyticsEvent.aggregate([
      { $match: match },
      { $group: {
        _id: null,
        events: { $sum: 1 },
        pageViews: { $sum: { $cond: [{ $eq: ["$eventName", "page_view"] }, 1, 0] } },
        sessions: { $addToSet: "$sessionId" },
        visitors: { $addToSet: "$visitorId" },
        bookingStarts: { $sum: { $cond: [{ $eq: ["$eventName", "booking_started"] }, 1, 0] } },
        bookingsCreated: { $sum: { $cond: [{ $eq: ["$eventName", "booking_created"] }, 1, 0] } },
        engagementMs: { $sum: { $ifNull: ["$durationMs", 0] } },
      } },
      { $project: { _id: 0, events: 1, pageViews: 1, sessions: { $size: "$sessions" }, visitors: { $size: "$visitors" }, bookingStarts: 1, bookingsCreated: 1, engagementMs: 1 } },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { ...match, eventName: "page_view" } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } }, pageViews: { $sum: 1 }, sessions: { $addToSet: "$sessionId" } } },
      { $project: { date: "$_id", _id: 0, pageViews: 1, sessions: { $size: "$sessions" } } },
      { $sort: { date: 1 } },
    ]),
    AnalyticsEvent.aggregate([{ $match: { ...match, eventName: "page_view" } }, { $group: { _id: "$path", views: { $sum: 1 }, visitors: { $addToSet: "$visitorId" } } }, { $project: { path: "$_id", _id: 0, views: 1, visitors: { $size: "$visitors" } } }, { $sort: { views: -1 } }, { $limit: 10 }]),
    AnalyticsEvent.aggregate([{ $match: { ...match, eventName: "session_start", referrerOrigin: { $ne: "" } } }, { $group: { _id: "$referrerOrigin", sessions: { $addToSet: "$sessionId" } } }, { $project: { source: "$_id", _id: 0, sessions: { $size: "$sessions" } } }, { $sort: { sessions: -1 } }, { $limit: 10 }]),
    AnalyticsEvent.aggregate([{ $match: { ...match, eventName: "session_start" } }, { $group: { _id: "$device", sessions: { $addToSet: "$sessionId" } } }, { $project: { device: "$_id", _id: 0, sessions: { $size: "$sessions" } } }, { $sort: { sessions: -1 } }]),
    AnalyticsEvent.aggregate([{ $match: match }, { $group: { _id: "$eventName", count: { $sum: 1 } } }, { $project: { eventName: "$_id", _id: 0, count: 1 } }, { $sort: { count: -1 } }]),
  ]);
  return NextResponse.json({
    range,
    summary: summaryRows[0] || { events: 0, pageViews: 0, sessions: 0, visitors: 0, bookingStarts: 0, bookingsCreated: 0, engagementMs: 0 },
    daily, topPages, referrers, devices, events,
  }, { headers: { "Cache-Control": "no-store" } });
}
