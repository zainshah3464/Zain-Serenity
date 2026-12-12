import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import AdminAuditLog from "@/models/AdminAuditLog";

export const runtime = "nodejs";
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const signatures: Record<string, (bytes: Buffer) => boolean> = {
  "image/jpeg": (bytes) => bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": (bytes) => bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  "image/webp": (bytes) => bytes.length > 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP",
};

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return NextResponse.json({ error: "Image storage is not configured." }, { status: 503 });
  }

  let formData: FormData;
  try { formData = await req.formData(); }
  catch { return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 }); }
  const file = formData.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  if (file.size <= 0 || file.size > MAX_FILE_SIZE) return NextResponse.json({ error: "Images must be between 1 byte and 5 MB." }, { status: 413 });
  const validateSignature = signatures[file.type];
  if (!validateSignature) return NextResponse.json({ error: "Only JPEG, PNG, and WebP images are supported." }, { status: 415 });

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!validateSignature(buffer)) return NextResponse.json({ error: "The uploaded file content does not match its image type." }, { status: 415 });

  try {
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      cloudinary.uploader.upload_stream({
        folder: "guesthouse-rooms", resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: { quality: "auto", fetch_format: "auto" },
      }, (error, uploaded) => {
        if (error || !uploaded?.secure_url || !uploaded.public_id) reject(error || new Error("Upload did not return a secure URL and asset ID."));
        else resolve({ secure_url: uploaded.secure_url, public_id: uploaded.public_id });
      }).end(buffer);
    });
    await dbConnect();
    try {
      await AdminAuditLog.create({ actorId: session.user.id, action: "media.room_image_uploaded", entityType: "cloudinary_asset", entityId: result.public_id, summary: "Room image uploaded to media storage", metadata: { publicId: result.public_id } });
    } catch (auditError) {
      console.error("Room image upload audit record failed:", auditError);
    }
    return NextResponse.json({ url: result.secure_url, publicId: result.public_id });
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 502 });
  }
}
