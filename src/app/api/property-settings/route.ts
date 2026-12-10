import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PropertySettings from "@/models/PropertySettings";

export const dynamic = "force-dynamic";
const defaults = {
  propertyName: "Zain’s Serenity", tagline: "Where the ocean meets timeless elegance.",
  heroTitle: "Aerial Awakening", heroDescription: "Drone cameras rise over Crystal Cove — turquoise shallows, volcanic cliffs and a sky that never ends.",
  description: "A luxury coastal sanctuary on the Crystal Coast. Unwind, explore, and create memories that last a lifetime.",
  address: "Coastal Road, Crystal Cove, Grand Gaube, Mauritius", contactPhone: "+230 5 204 9191", contactEmail: "reservations@zainsserenity.com",
  taxRate: 10, currency: "USD", checkInTime: "15:00", checkOutTime: "11:00",
  arrivalInstructions: "", cancellationPolicy: "Free cancellation up to 48 hours before check-in.", addOns: [],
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
