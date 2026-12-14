import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Enquiry from "@/models/Enquiry";
import AdminAuditLog from "@/models/AdminAuditLog";

async function admin() { const session = await getServerSession(authOptions); return session?.user?.role === "admin" ? session : null; }
export async function GET(request: Request) {
  if (!await admin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const pageValue = Number(searchParams.get("page") || 1), limitValue = Number(searchParams.get("limit") || 25);
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 100) : 25;
  const status = searchParams.get("status");
  const filter: Record<string, unknown> = ["new", "contacted", "qualified", "closed"].includes(status || "") ? { status } : {};
  await dbConnect();
  const [items, total] = await Promise.all([Enquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Enquiry.countDocuments(filter)]);
  return NextResponse.json({ items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }, { headers: { "Cache-Control": "private, no-store" } });
}
export async function PATCH(request: Request) {
  const session = await admin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  if (typeof body.id !== "string" || !mongoose.isValidObjectId(body.id)) return NextResponse.json({ error: "Invalid enquiry ID." }, { status: 400 });
  const update: Record<string, unknown> = {};
  if (body.status !== undefined) {
    if (!["new", "contacted", "qualified", "closed"].includes(String(body.status))) return NextResponse.json({ error: "Invalid enquiry status." }, { status: 400 });
    update.status = body.status;
  }
  if (body.internalNotes !== undefined) {
    if (typeof body.internalNotes !== "string" || body.internalNotes.length > 5000) return NextResponse.json({ error: "Notes must be 5,000 characters or fewer." }, { status: 400 });
    update.internalNotes = body.internalNotes;
  }
  if (!Object.keys(update).length) return NextResponse.json({ error: "No changes supplied." }, { status: 400 });
  await dbConnect();
  const item = await Enquiry.findByIdAndUpdate(body.id, { $set: update }, { new: true, runValidators: true }).lean();
  if (!item) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  await AdminAuditLog.create({ actorId: session.user.id, action: "enquiry.updated", entityType: "enquiry", entityId: body.id, summary: "Enquiry follow-up updated", metadata: { status: update.status } });
  return NextResponse.json(item, { headers: { "Cache-Control": "private, no-store" } });
}
