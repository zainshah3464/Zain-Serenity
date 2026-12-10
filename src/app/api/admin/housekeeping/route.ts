import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import HousekeepingTask from "@/models/HousekeepingTask";
import Room from "@/models/Room";
import nodemailer from "nodemailer";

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
  const assignedToName = typeof body.assignedToName === "string" ? body.assignedToName.trim() : "";
  const assignedToEmail = typeof body.assignedToEmail === "string" ? body.assignedToEmail.trim().toLowerCase() : "";
  if (typeof roomId !== "string" || !mongoose.isValidObjectId(roomId) ||
      notes.length > 500 || assignedToName.length > 100 || assignedToEmail.length > 254 ||
      (assignedToEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(assignedToEmail)) || (dueAt && Number.isNaN(dueAt.getTime()))) {
    return NextResponse.json({ error: "Choose a valid room and provide notes under 500 characters." }, { status: 400 });
  }

  await dbConnect();
  const room = await Room.findById(roomId).select("_id").lean();
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });

  const task = await HousekeepingTask.create({ roomId, notes, dueAt, assignedToName, assignedToEmail, updatedBy: session.user.id, status: "needs_cleaning" });
  const roomName = (await Room.findById(roomId).select("name").lean())?.name || "Room";
  let notificationSent = false;
  if (assignedToEmail && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } });
      await transporter.sendMail({ from: process.env.EMAIL_USER, to: assignedToEmail, subject: "Housekeeping task assigned: " + roomName, text: ["Hello " + (assignedToName || "team member") + ",", "A housekeeping task has been assigned for " + roomName + ".", "Task: " + (notes || "Room turnover / cleaning"), dueAt ? "Due: " + dueAt.toISOString() : "No due time specified.", "Please update the task status in the property admin workspace."].join("\n") });
      notificationSent = true;
    } catch (error) { console.error("Housekeeping assignment email failed:", error); }
  }
  return NextResponse.json({ ...task.toObject(), roomName, notificationSent }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await requireAdmin();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const id = body.id;
  const status = body.status;
  const assignedToName = typeof body.assignedToName === "string" ? body.assignedToName.trim() : undefined;
  const assignedToEmail = typeof body.assignedToEmail === "string" ? body.assignedToEmail.trim().toLowerCase() : undefined;
  if (typeof id !== "string" || !mongoose.isValidObjectId(id) ||
      (status !== undefined && !["needs_cleaning", "in_progress", "inspected", "maintenance"].includes(String(status))) ||
      (assignedToName !== undefined && assignedToName.length > 100) || (assignedToEmail !== undefined && assignedToEmail.length > 254) ||
      (assignedToEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(assignedToEmail))) {
    return NextResponse.json({ error: "Invalid task, assignee or status." }, { status: 400 });
  }

  await dbConnect();
  const currentTask = await HousekeepingTask.findById(id);
  if (!currentTask) return NextResponse.json({ error: "Housekeeping task not found." }, { status: 404 });
  const room = await Room.findById(currentTask.roomId).select("name status").lean();
  const updates: Record<string, unknown> = { updatedBy: session.user.id };
  if (status !== undefined) updates.status = status;
  if (assignedToName !== undefined) updates.assignedToName = assignedToName;
  if (assignedToEmail !== undefined) updates.assignedToEmail = assignedToEmail;
  if (status === "maintenance" && currentTask.status !== "maintenance" && room?.status === "active") {
    updates.roomWasActive = true;
    await Room.updateOne({ _id: currentTask.roomId, status: "active" }, { $set: { status: "maintenance" } });
  }
  const task = await HousekeepingTask.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  if (!task) return NextResponse.json({ error: "Housekeeping task not found." }, { status: 404 });

  // Keep a room unavailable until every maintenance task for it has been inspected.
  // The first maintenance task records whether the room was active before the block.
  if (status === "inspected" && currentTask.status === "maintenance") {
    const otherMaintenance = await HousekeepingTask.exists({ roomId: currentTask.roomId, status: "maintenance", _id: { $ne: id } });
    if (!otherMaintenance) {
      const wasPreviouslyActive = task.roomWasActive || await HousekeepingTask.exists({ roomId: currentTask.roomId, status: "inspected", roomWasActive: true });
      if (wasPreviouslyActive) await Room.updateOne({ _id: currentTask.roomId, status: "maintenance" }, { $set: { status: "active" } });
    }
  }
  return NextResponse.json({ ...task, roomName: room?.name || "Deleted room" });
}
