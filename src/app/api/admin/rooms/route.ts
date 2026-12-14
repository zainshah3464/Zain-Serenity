import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import AdminAuditLog from "@/models/AdminAuditLog";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const pageValue = Number(searchParams.get("page") || 1);
  const limitValue = Number(searchParams.get("limit") || 100);
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 100) : 100;

  await dbConnect();
  const rooms = await Room.find({})
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return NextResponse.json(rooms, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const price = Number(body.price);
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const images = Array.isArray(body.images) ? body.images.filter((value): value is string => typeof value === "string").map((value) => value.trim()).filter(Boolean).slice(0, 12) : [];
  const capacity = body.capacity === undefined ? 2 : Number(body.capacity);
  const amenities = Array.isArray(body.amenities) ? body.amenities.filter((value): value is string => typeof value === "string").map((value) => value.trim()).filter(Boolean).slice(0, 30) : [];
  const status = (body.status === undefined ? "active" : String(body.status)) as "active" | "inactive" | "maintenance";
  const discount = body.discount === undefined ? 0 : Number(body.discount);
  if (!name || name.length > 120 || !description || description.length > 5000 ||
      !Number.isFinite(price) || price <= 0 || price > 10_000_000 ||
      !(image || images[0]) || (image || images[0]).length > 2048 ||
      !Number.isInteger(capacity) || capacity < 1 || capacity > 20 ||
      !["active", "inactive", "maintenance"].includes(status) ||
      !Number.isFinite(discount) || discount < 0 || discount > 100 ||
      (body.isFeatured !== undefined && typeof body.isFeatured !== "boolean") ||
      (body.isNewRoom !== undefined && typeof body.isNewRoom !== "boolean")) {
    return NextResponse.json({ error: "Check the room name, description, price, image, capacity, status and discount values." }, { status: 400 });
  }
  await dbConnect();
  try {
    const roomData = {
      name, description, price, image: image || images[0], images, capacity, amenities, status,
      isFeatured: body.isFeatured === true, isNewRoom: body.isNewRoom !== false,
      view: typeof body.view === "string" ? body.view.trim().slice(0, 100) : "",
      roomType: typeof body.roomType === "string" ? body.roomType.trim().slice(0, 80) : "standard",
      bedType: typeof body.bedType === "string" ? body.bedType.trim().slice(0, 80) : "queen",
      size: typeof body.size === "string" ? body.size.trim().slice(0, 80) : "", discount,
    };
    const room = await Room.create(roomData);
    await AdminAuditLog.create({ actorId: session.user.id, action: "room.created", entityType: "room", entityId: room._id.toString(), summary: "Room created", metadata: { name: room.name, status: room.status } });
    return NextResponse.json(room, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch (error: unknown) {
    console.error("Create room error:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to create room" }, { status: 400 });
  }
}
