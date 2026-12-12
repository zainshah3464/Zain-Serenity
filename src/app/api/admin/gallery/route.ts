import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import GalleryImage, { IGalleryImage } from "@/models/GalleryImage";
import AdminAuditLog from "@/models/AdminAuditLog";
import { v2 as cloudinary } from "cloudinary";

export const runtime = "nodejs";
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });

const ALLOWED_CATEGORIES: IGalleryImage["category"][] = ["featured", "rooms", "bathroom", "exterior", "amenities", "pool", "other"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const signatures: Record<string, (bytes: Buffer) => boolean> = {
  "image/jpeg": (bytes) => bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": (bytes) => bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  "image/webp": (bytes) => bytes.length > 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP",
};

export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const images = await GalleryImage.find({}).sort({ createdAt: -1 }).lean();
  return NextResponse.json(images, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return NextResponse.json({ error: "Image storage is not configured." }, { status: 503 });
  let formData: FormData;
  try { formData = await req.formData(); } catch { return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 }); }
  const file = formData.get("file");
  const rawCaption = formData.get("caption");
  const rawCategory = formData.get("category");
  const caption = typeof rawCaption === "string" ? rawCaption.trim() : "";
  const categoryValue = typeof rawCategory === "string" && rawCategory ? rawCategory : "other";
  if (!(file instanceof File) || file.size <= 0 || file.size > MAX_FILE_SIZE) return NextResponse.json({ error: "Choose an image up to 5 MB." }, { status: 400 });
  if (caption.length > 180) return NextResponse.json({ error: "Captions must be 180 characters or fewer." }, { status: 400 });
  if (!ALLOWED_CATEGORIES.includes(categoryValue as IGalleryImage["category"])) return NextResponse.json({ error: "Choose a valid gallery category." }, { status: 400 });
  const category = categoryValue as IGalleryImage["category"];
  const actorId = session.user.id;
  const signatureCheck = signatures[file.type];
  if (!signatureCheck) return NextResponse.json({ error: "Only JPEG, PNG and WebP images are supported." }, { status: 415 });
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!signatureCheck(buffer)) return NextResponse.json({ error: "The uploaded file does not match its declared image type." }, { status: 415 });
  await dbConnect();
  let publicId: string | undefined;
  let imageId: string | undefined;
  try {
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      cloudinary.uploader.upload_stream({ folder: "guesthouse-gallery", resource_type: "image" }, (error, uploaded) => {
        if (error || !uploaded?.secure_url || !uploaded.public_id) reject(error || new Error("Image storage returned an invalid response."));
        else resolve({ secure_url: uploaded.secure_url, public_id: uploaded.public_id });
      }).end(buffer);
    });
    publicId = result.public_id;
    const image = await GalleryImage.create({ url: result.secure_url, publicId, caption, category, uploadedBy: actorId });
    imageId = image._id.toString();
    await AdminAuditLog.create({ actorId, action: "gallery.image_uploaded", entityType: "gallery_image", entityId: imageId, summary: "Gallery image uploaded", metadata: { category, publicId } });
    return NextResponse.json(image, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (imageId) { try { await GalleryImage.deleteOne({ _id: imageId }); } catch (cleanupError) { console.error("Gallery record rollback failed:", cleanupError); } }
    if (publicId) { try { await cloudinary.uploader.destroy(publicId, { resource_type: "image" }); } catch (cleanupError) { console.error("Gallery upload cleanup failed:", cleanupError); } }
    console.error("Gallery upload failed:", error);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}