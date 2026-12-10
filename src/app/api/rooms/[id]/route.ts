import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";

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
  const room = await Room.findOne({ _id: id, status: "active" })
    .select("name price discount image images capacity amenities rating roomType bedType size")
    .lean();

  if (!room) return NextResponse.json({ error: "This room is unavailable." }, { status: 404 });
  return NextResponse.json(room);
}
