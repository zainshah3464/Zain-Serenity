import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import PropertySettings from "@/models/PropertySettings";
import AdminAuditLog from "@/models/AdminAuditLog";

function isValidTimeZone(value: string) { try { new Intl.DateTimeFormat("en-US", { timeZone: value }); return true; } catch { return false; } }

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
  const facebookUrl = typeof body.facebookUrl === "string" ? body.facebookUrl.trim() : "";
  const instagramUrl = typeof body.instagramUrl === "string" ? body.instagramUrl.trim() : "";
  const xUrl = typeof body.xUrl === "string" ? body.xUrl.trim() : "";
  const validSocialUrl = (value: string) => { if (!value) return true; try { const url = new URL(value); return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password; } catch { return false; } };
  const taxRate = Number(body.taxRate);
  const currency = typeof body.currency === "string" ? body.currency.trim().toUpperCase() : "";
  const timezone = typeof body.timezone === "string" ? body.timezone.trim() : "";
  const checkInTime = body.checkInTime, checkOutTime = body.checkOutTime;
  const arrivalInstructions = body.arrivalInstructions, cancellationPolicy = body.cancellationPolicy;
  const addOns = body.addOns;
  const aboutTitle = typeof body.aboutTitle === "string" ? body.aboutTitle.trim() : "";
  const aboutIntroduction = typeof body.aboutIntroduction === "string" ? body.aboutIntroduction.trim() : "";
  const aboutMilestones = body.aboutMilestones;
  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!propertyName || propertyName.length > 80 || tagline.length > 140 || description.length > 500 || !heroTitle || heroTitle.length > 100 || heroDescription.length > 240 || address.length > 240 || contactPhone.length > 50 || (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) || contactEmail.length > 254 || facebookUrl.length > 500 || instagramUrl.length > 500 || xUrl.length > 500 || !validSocialUrl(facebookUrl) || !validSocialUrl(instagramUrl) || !validSocialUrl(xUrl) ||
      !Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100 || !/^[A-Z]{3}$/.test(currency) || !timezone || timezone.length > 80 || !isValidTimeZone(timezone) ||
      typeof checkInTime !== "string" || !timePattern.test(checkInTime) ||
      typeof checkOutTime !== "string" || !timePattern.test(checkOutTime) ||
      typeof arrivalInstructions !== "string" || arrivalInstructions.length > 2000 ||
      typeof cancellationPolicy !== "string" || cancellationPolicy.length > 1000 ||
      !aboutTitle || aboutTitle.length > 100 || aboutIntroduction.length > 1200 || !Array.isArray(aboutMilestones) || aboutMilestones.length > 15 ||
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
  const normalizedMilestones: { year: string; event: string }[] = [];
  for (const item of aboutMilestones) {
    if (!item || typeof item !== "object") return NextResponse.json({ error: "Invalid About timeline entry." }, { status: 400 });
    const milestone = item as Record<string, unknown>;
    const year = typeof milestone.year === "string" ? milestone.year.trim() : "";
    const event = typeof milestone.event === "string" ? milestone.event.trim() : "";
    if (!year || year.length > 12 || !event || event.length > 240) return NextResponse.json({ error: "Each timeline item needs a year and a description under 240 characters." }, { status: 400 });
    normalizedMilestones.push({ year, event });
  }
  await dbConnect();
  const settings = await PropertySettings.findOneAndUpdate(
    { key: "default" },
    {  $set: { propertyName, tagline, description, heroTitle, heroDescription, address, contactPhone, contactEmail, facebookUrl, instagramUrl, xUrl, taxRate, currency, checkInTime, checkOutTime, timezone, arrivalInstructions, cancellationPolicy, aboutTitle, aboutIntroduction, aboutMilestones: normalizedMilestones, addOns: normalizedAddOns } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).select("-_id -key -__v").lean();
  await AdminAuditLog.create({ actorId: session.user.id, action: "property.settings_updated", entityType: "property_settings", entityId: "default", summary: "Property settings updated", metadata: { currency, taxRate, timezone } });
  return NextResponse.json(settings, { headers: { "Cache-Control": "private, no-store" } });
}
