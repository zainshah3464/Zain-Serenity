import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import PropertySettings from "@/models/PropertySettings";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin" ? session : null;
}
export async function PATCH(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }
  const propertyName = typeof body.propertyName === "string" ? body.propertyName.trim() : "";
  const tagline = typeof body.tagline === "string" ? body.tagline.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const heroTitle = typeof body.heroTitle === "string" ? body.heroTitle.trim() : "";
  const heroDescription = typeof body.heroDescription === "string" ? body.heroDescription.trim() : "";
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const contactPhone = typeof body.contactPhone === "string" ? body.contactPhone.trim() : "";
  const contactEmail = typeof body.contactEmail === "string" ? body.contactEmail.trim().toLowerCase() : "";
  const taxRate = Number(body.taxRate);
  const currency = typeof body.currency === "string" ? body.currency.trim().toUpperCase() : "";
  const checkInTime = body.checkInTime, checkOutTime = body.checkOutTime;
  const arrivalInstructions = body.arrivalInstructions, cancellationPolicy = body.cancellationPolicy;
  const addOns = body.addOns;
  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!propertyName || propertyName.length > 80 || tagline.length > 140 || description.length > 500 || !heroTitle || heroTitle.length > 100 || heroDescription.length > 240 || address.length > 240 || contactPhone.length > 50 || (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) || contactEmail.length > 254 ||
      !Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100 || !/^[A-Z]{3}$/.test(currency) ||
      typeof checkInTime !== "string" || !timePattern.test(checkInTime) ||
      typeof checkOutTime !== "string" || !timePattern.test(checkOutTime) ||
      typeof arrivalInstructions !== "string" || arrivalInstructions.length > 2000 ||
      typeof cancellationPolicy !== "string" || cancellationPolicy.length > 1000 ||
      !Array.isArray(addOns) || addOns.length > 20) {
    return NextResponse.json({ error: "Review tax, currency, times, instructions, policy and up to 20 add-on services." }, { status: 400 });
  }
  const normalizedAddOns: { id: string; name: string; description: string; price: number; pricingType: "per_booking" | "per_night" | "per_guest_per_night"; active: boolean }[] = [];
  const ids = new Set<string>();
  for (const item of addOns) {
    if (!item || typeof item !== "object") return NextResponse.json({ error: "Invalid add-on entry." }, { status: 400 });
    const addon = item as Record<string, unknown>;
    const id = typeof addon.id === "string" ? addon.id.trim() : "";
    const name = typeof addon.name === "string" ? addon.name.trim() : "";
    const description = typeof addon.description === "string" ? addon.description.trim() : "";
    const price = Number(addon.price), pricingType = addon.pricingType;
    if (!id || id.length > 64 || ids.has(id) || !name || name.length > 80 || description.length > 240 ||
        !Number.isFinite(price) || price < 0 ||
        !["per_booking", "per_night", "per_guest_per_night"].includes(String(pricingType)) ||
        typeof addon.active !== "boolean") {
      return NextResponse.json({ error: "Each add-on needs a unique ID, name, valid price, pricing rule and active state." }, { status: 400 });
    }
    ids.add(id);
    normalizedAddOns.push({ id, name, description, price, pricingType: pricingType as "per_booking" | "per_night" | "per_guest_per_night", active: addon.active });
  }
  await dbConnect();
  const settings = await PropertySettings.findOneAndUpdate(
    { key: "default" },
    {  $set: { propertyName, tagline, description, heroTitle, heroDescription, address, contactPhone, contactEmail, taxRate, currency, checkInTime, checkOutTime, arrivalInstructions, cancellationPolicy, addOns: normalizedAddOns } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).select("-_id -key -__v").lean();
  return NextResponse.json(settings);
}
