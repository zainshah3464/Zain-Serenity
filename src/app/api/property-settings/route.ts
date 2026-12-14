import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PropertySettings from "@/models/PropertySettings";

export const dynamic = "force-dynamic";
const defaults = {
  propertyName: "Zain’s Serenity", tagline: "Rooms, reservations and guest information, in one place.",
  heroTitle: "A place to pause", heroDescription: "Explore the room collection, plan your dates and find the property details that help you plan your stay.",
  description: "Explore room options, plan your dates and contact the property team from one place.",
  address: "Coastal Road, Crystal Cove, Grand Gaube, Mauritius", contactPhone: "+230 5 204 9191", contactEmail: "reservations@zainsserenity.com", facebookUrl: "", instagramUrl: "", xUrl: "",
  taxRate: 10, currency: "USD", timezone: "Indian/Mauritius", checkInTime: "15:00", checkOutTime: "11:00",
  arrivalInstructions: "", cancellationPolicy: "Free cancellation up to 48 hours before check-in.",
  aboutTitle: "A story shaped by the sea", aboutIntroduction: "Explore room options, plan your dates, review property information and connect with the team through one clear guest journey.", aboutMilestones: [], addOns: [],
};
export async function GET() {
  try {
    await dbConnect();
    const settings = await PropertySettings.findOne({ key: "default" }).select("-_id -key -__v").lean();
    return NextResponse.json({ ...defaults, ...(settings || {}) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Property settings read failed:", error);
    return NextResponse.json(defaults, { headers: { "Cache-Control": "no-store" } });
  }
}
