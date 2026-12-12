import mongoose, { Schema, Document, Model } from "mongoose";

export interface IGalleryImage extends Document {
  url: string;
  publicId?: string;
  caption?: string;
  category: "featured" | "rooms" | "bathroom" | "exterior" | "amenities" | "pool" | "other";
  uploadedBy: string;
  createdAt: Date;
}

const GalleryImageSchema = new Schema<IGalleryImage>({
  url: { type: String, required: true },
  publicId: { type: String, maxlength: 240 },
  caption: { type: String, maxlength: 180 },
  category: { type: String, enum: ["featured", "rooms", "bathroom", "exterior", "amenities", "pool", "other"], default: "other" },
  uploadedBy: { type: String, required: true },
}, { timestamps: true });

const GalleryImage: Model<IGalleryImage> = mongoose.models.GalleryImage || mongoose.model<IGalleryImage>("GalleryImage", GalleryImageSchema);
export default GalleryImage;