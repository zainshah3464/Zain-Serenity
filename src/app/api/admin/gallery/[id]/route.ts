import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import GalleryImage from "@/models/GalleryImage";
import AdminAuditLog from "@/models/AdminAuditLog";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
const ALLOWED_CATEGORIES = ["featured", "rooms", "bathroom", "exterior", "amenities", "pool", "other"];

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid gallery image ID." }, { status: 400 });
  await dbConnect();
  const image = await GalleryImage.findById(id).lean();
  if (!image) return NextResponse.json({ error: "Gallery image not found." }, { status: 404 });
  if (image.publicId && (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET)) return NextResponse.json({ error: "Image storage is not configured; the gallery item was kept." }, { status: 503 });
  if (image.publicId) {
    try { await cloudinary.uploader.destroy(image.publicId, { resource_type: "image" }); }
    catch (error) { console.error("Cloudinary gallery deletion failed:", error); return NextResponse.json({ error: "Image storage could not delete this asset. The gallery record was kept." }, { status: 502 }); }
  }
  await GalleryImage.deleteOne({ _id: id });
  await AdminAuditLog.create({ actorId: session.user.id, action: "gallery.image_deleted", entityType: "gallery_image", entityId: id, summary: "Gallery image deleted", metadata: { category: image.category, publicId: image.publicId || null } });
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid gallery image ID." }, { status: 400 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const update: Record<string, string> = {};
  if (body.category !== undefined) {
    if (typeof body.category !== "string" || !ALLOWED_CATEGORIES.includes(body.category)) return NextResponse.json({ error: "Invalid category." }, { status: 400 });
    update.category = body.category;
  }
  if (body.caption !== undefined) {
    if (typeof body.caption !== "string" || body.caption.trim().length > 180) return NextResponse.json({ error: "Caption must be 180 characters or fewer." }, { status: 400 });
    update.caption = body.caption.trim();
  }
  if (!Object.keys(update).length) return NextResponse.json({ error: "No valid changes supplied." }, { status: 400 });
  await dbConnect();
  const updated = await GalleryImage.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true });
  if (!updated) return NextResponse.json({ error: "Gallery image not found." }, { status: 404 });
  await AdminAuditLog.create({ actorId: session.user.id, action: "gallery.image_updated", entityType: "gallery_image", entityId: id, summary: "Gallery image details updated", metadata: update });
  return NextResponse.json(updated, { headers: { "Cache-Control": "private, no-store" } });
}