import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import AnalyticsEvent from "@/models/AnalyticsEvent";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const limit = Math.min(100, Math.max(10, Number(searchParams.get("limit")) || 50));
  const range = searchParams.get("range") || "30d";
  const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
  await dbConnect();
  const sessions = await AnalyticsEvent.aggregate([
    { $match: { createdAt: { $gte: new Date(Date.now() - days * 86_400_000) } } },
    { $sort: { createdAt: 1 } },
    { $group: {
      _id: "$sessionId",
      visitorId: { $first: "$visitorId" },
      startedAt: { $min: "$createdAt" },
      lastSeenAt: { $max: "$createdAt" },
      entryPage: { $first: "$path" },
      pages: { $addToSet: { $cond: [{ $eq: ["$eventName", "page_view"] }, "$path", "$$REMOVE"] } },
      referrer: { $first: "$referrerOrigin" },
      device: { $first: "$device" },
      browser: { $first: "$browser" },
      operatingSystem: { $first: "$operatingSystem" },
      pageViews: { $sum: { $cond: [{ $eq: ["$eventName", "page_view"] }, 1, 0] } },
      engagementMs: { $sum: { $ifNull: ["$durationMs", 0] } },
    } },
    { $project: { _id: 0, sessionId: "$_id", visitorId: 1, startedAt: 1, lastSeenAt: 1, entryPage: 1, pages: 1, referrer: 1, device: 1, browser: 1, operatingSystem: 1, pageViews: 1, engagementMs: 1 } },
    { $sort: { lastSeenAt: -1 } },
    { $limit: limit },
  ]);
  return NextResponse.json({ sessions }, { headers: { "Cache-Control": "no-store" } });
}
