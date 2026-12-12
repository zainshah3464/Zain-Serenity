import mongoose, { Schema, Model, Document } from "mongoose";

export type AddOnPricingType = "per_booking" | "per_night" | "per_guest_per_night";
export interface IPropertyAddOn {
  id: string; name: string; description: string; price: number;
  pricingType: AddOnPricingType; active: boolean;
}
export interface IPropertySettings extends Document {
  key: string; propertyName: string; tagline: string; description: string; heroTitle: string; heroDescription: string; address: string; contactPhone: string; contactEmail: string; facebookUrl: string; instagramUrl: string; xUrl: string;
  taxRate: number; currency: string; timezone: string; checkInTime: string; checkOutTime: string;
  arrivalInstructions: string; cancellationPolicy: string; aboutTitle: string; aboutIntroduction: string; aboutMilestones: { year: string; event: string }[]; addOns: IPropertyAddOn[]; updatedAt: Date;
}
const AddOnSchema = new Schema<IPropertyAddOn>({
  id: { type: String, required: true },
  name: { type: String, required: true, maxlength: 80 },
  description: { type: String, default: "", maxlength: 240 },
  price: { type: Number, required: true, min: 0 },
  pricingType: { type: String, enum: ["per_booking", "per_night", "per_guest_per_night"], default: "per_booking" },
  active: { type: Boolean, default: true },
}, { _id: false });
const PropertySettingsSchema = new Schema<IPropertySettings>({
  key: { type: String, default: "default", unique: true, immutable: true },
  propertyName: { type: String, default: "Zain’s Serenity", maxlength: 80 },
  tagline: { type: String, default: "Where the ocean meets timeless elegance.", maxlength: 140 },
  description: { type: String, default: "A luxury coastal sanctuary on the Crystal Coast. Unwind, explore, and create memories that last a lifetime.", maxlength: 500 },
  heroTitle: { type: String, default: "Aerial Awakening", maxlength: 100 },
  heroDescription: { type: String, default: "Drone cameras rise over Crystal Cove — turquoise shallows, volcanic cliffs and a sky that never ends.", maxlength: 240 },
  address: { type: String, default: "Coastal Road, Crystal Cove, Grand Gaube, Mauritius", maxlength: 240 },
  contactPhone: { type: String, default: "+230 5 204 9191", maxlength: 50 },
  contactEmail: { type: String, default: "reservations@zainsserenity.com", maxlength: 254 },
  facebookUrl: { type: String, default: "", maxlength: 500 },
  instagramUrl: { type: String, default: "", maxlength: 500 },
  xUrl: { type: String, default: "", maxlength: 500 },
  taxRate: { type: Number, min: 0, max: 100, default: 10 },
  currency: { type: String, uppercase: true, minlength: 3, maxlength: 3, default: "USD" },
  timezone: { type: String, default: "Indian/Mauritius", maxlength: 80 },
  checkInTime: { type: String, default: "15:00", match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  checkOutTime: { type: String, default: "11:00", match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  arrivalInstructions: { type: String, default: "", maxlength: 2000 },
  cancellationPolicy: { type: String, default: "Free cancellation up to 48 hours before check-in.", maxlength: 1000 },
  aboutTitle: { type: String, default: "A story shaped by the sea", maxlength: 100 },
  aboutIntroduction: { type: String, default: "This single-property hospitality experience is shaped around thoughtful design, warm service and a strong connection to its surroundings.", maxlength: 1200 },
  aboutMilestones: { type: [{ year: { type: String, required: true, maxlength: 12 }, event: { type: String, required: true, maxlength: 240 } }], default: [] },
  addOns: { type: [AddOnSchema], default: [] },
}, { timestamps: true });
const PropertySettings: Model<IPropertySettings> = mongoose.models.PropertySettings || mongoose.model<IPropertySettings>("PropertySettings", PropertySettingsSchema);
export default PropertySettings;
