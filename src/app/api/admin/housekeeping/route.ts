import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import HousekeepingTask from "@/models/HousekeepingTask";
import Room from "@/models/Room";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin" ? session : null;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();

  const tasks = await HousekeepingTask.find({}).sort({ updatedAt: -1 }).limit(100).lean();
  const roomIds = [...new Set(tasks.map((task) => task.roomId))];
  const rooms = await Room.find({ _id: { $in: roomIds } }).select("name").lean();
  const roomNames = new Map(rooms.map((room) => [room._id.toString(), room.name]));
  return NextResponse.json(tasks.map((task) => ({
    ...task,
    roomName: roomNames.get(task.roomId) || "Deleted room",
  })));
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const roomId = body.roomId;
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const dueAt = body.dueAt ? new Date(String(body.dueAt)) : undefined;
  if (typeof roomId !== "string" || !mongoose.isValidObjectId(roomId) ||
      notes.length > 500 || (dueAt && Number.isNaN(dueAt.getTime()))) {
    return NextResponse.json({ error: "Choose a valid room and provide notes under 500 characters." }, { status: 400 });
  }

  await dbConnect();
  const room = await Room.findById(roomId).select("_id").lean();
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });

  const task = await HousekeepingTask.create({
    roomId, notes, dueAt, updatedBy: session.user.id, status: "needs_cleaning",
  });
  return NextResponse.json({ ...task.toObject(), roomName: (await Room.findById(roomId).select("name").lean())?.name || "Room" }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await requireAdmin();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const id = body.id;
  const status = body.status;
  if (typeof id !== "string" || !mongoose.isValidObjectId(id) ||
      !["needs_cleaning", "in_progress", "inspected", "maintenance"].includes(String(status))) {
    return NextResponse.json({ error: "Invalid task or status." }, { status: 400 });
  }

  await dbConnect();
  const task = await HousekeepingTask.findByIdAndUpdate(
    id,
    { $set: { status, updatedBy: session.user.id } },
    { new: true, runValidators: true }
  ).lean();
  if (!task) return NextResponse.json({ error: "Housekeeping task not found." }, { status: 404 });
  const room = await Room.findById(task.roomId).select("name").lean();
  return NextResponse.json({ ...task, roomName: room?.name || "Deleted room" });
}
