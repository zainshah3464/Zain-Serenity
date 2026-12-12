import type { MetadataRoute } from "next";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import HousekeepingTask from "@/models/HousekeepingTask";

export const dynamic = "force-dynamic";

const routes = ["/", "/about", "/rooms", "/gallery", "/contact", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: new URL(route, base).toString(),
    lastModified: now,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/rooms" ? 0.9 : 0.6,
  }));
  try {
    await dbConnect();
    const blockedIds = await HousekeepingTask.distinct("roomId", { status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } });
    const blockedRoomSet = new Set(blockedIds.map(String));
    const rooms = (await Room.find({ status: "active" }).select("_id updatedAt").lean()).filter((room) => !blockedRoomSet.has(room._id.toString()));
    const roomEntries: MetadataRoute.Sitemap = rooms.map((room) => ({
      url: new URL(`/rooms/${room._id.toString()}`, base).toString(),
      lastModified: room.updatedAt || now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
    return [...staticEntries, ...roomEntries];
  } catch {
    return staticEntries;
  }
}
