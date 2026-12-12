import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import HousekeepingTask from "@/models/HousekeepingTask";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid room." }, { status: 400 });
  }

  await dbConnect();
  const [room, openTask] = await Promise.all([
    Room.findOne({ _id: id, status: "active" }).select("name price discount image images capacity amenities rating roomType bedType size").lean(),
    HousekeepingTask.exists({ roomId: id, status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } }),
  ]);
  if (!room || openTask) return NextResponse.json({ error: "This room is unavailable." }, { status: 404 });
  return NextResponse.json(room, { headers: { "Cache-Control": "private, no-store" } });
}
