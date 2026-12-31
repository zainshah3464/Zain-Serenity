import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import Review from "@/models/Review";
import User from "@/models/User";
import Booking from "@/models/Booking";
import mongoose from "mongoose";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PropertySettings from "@/models/PropertySettings";
import { getPropertyDateBounds } from "@/lib/propertyTime";
import { expireStalePendingBookings } from "@/lib/checkAvailability";
import RoomDetailContent from "@/components/RoomDetailContent";

async function getRoom(id: string) {
  if (!mongoose.isValidObjectId(id)) return null;
  await dbConnect();
  const room = await Room.findOne({ _id: id, status: "active" })
    .select("name description price image images capacity amenities isFeatured isNewRoom view rating roomType bedType size discount")
    .lean();
  if (!room) notFound();
  const plain = JSON.parse(JSON.stringify(room));
  plain.isNew = plain.isNewRoom;
  delete plain.isNewRoom;
  return plain;
}

async function getReviews(roomId: string) {
  try {
    await dbConnect();
    const reviews = await Review.find({ roomId, $or: [{ moderationStatus: "approved" }, { moderationStatus: { $exists: false } }] })
      .select("rating comment createdAt userId")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const userIds: string[] = [...new Set(
      reviews.map((review) => String(review.userId || "")).filter(Boolean)
    )];
    const users = userIds.length
      ? await User.find({ _id: { $in: userIds } }).select("name").lean()
      : [];
    const userMap = new Map(users.map((user) => [user._id.toString(), user.name]));
    return reviews.map((review) => {
      const createdAt = review.createdAt ? new Date(review.createdAt) : null;
      return {
        _id: review._id.toString(),
        rating: review.rating,
        comment: review.comment,
        createdAt: createdAt && Number.isFinite(createdAt.getTime()) ? createdAt.toISOString() : "",
        user: review.userId ? { name: userMap.get(String(review.userId)) || "Guest" } : null,
      };
    });
  } catch (error) {
    console.error("Failed to fetch room reviews:", error);
    return null;
  }
}

async function getUpcomingBookings(roomId: string, timezone: string) {
  await dbConnect();
  await expireStalePendingBookings();
  const { start: today } = getPropertyDateBounds(new Date(), timezone);
  const bookings = await Booking.find({
    roomId,
    checkOut: { $gte: today },
    status: { $in: ["pending", "confirmed", "checked_in"] },
  })
    .select("checkIn checkOut status")
    .sort({ checkIn: 1 })
    .limit(180)
    .lean();
  return bookings.map((booking) => ({
    checkIn: booking.checkIn.toISOString(),
    checkOut: booking.checkOut.toISOString(),
    status: booking.status,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const room = await getRoom(id);
  if (!room) return { title: "Room unavailable" };
  const settings = await PropertySettings.findOne({ key: "default" }).select("propertyName").lean();
  const propertyName = settings?.propertyName || "Zain’s Serenity";
  const image = room.images?.[0] || room.image;
  return {
    title: `${room.name} | ${propertyName}`,
    description: String(room.description || "Explore this room and check availability.").slice(0, 160),
    openGraph: { title: `${room.name} | ${propertyName}`, description: String(room.description || "").slice(0, 160), ...(image ? { images: [image] } : {}) },
  };
}

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const staySearch = {
    checkIn: Array.isArray(query.checkIn) ? query.checkIn[0] : query.checkIn,
    checkOut: Array.isArray(query.checkOut) ? query.checkOut[0] : query.checkOut,
    guests: Array.isArray(query.guests) ? query.guests[0] : query.guests,
  };
  const room = await getRoom(id);
  if (!room) notFound();
  const propertySettings = await PropertySettings.findOne({ key: "default" }).select("timezone currency checkInTime checkOutTime arrivalInstructions cancellationPolicy address contactPhone").lean();
  const propertyTimezone = propertySettings?.timezone || "Indian/Mauritius";
  const propertyCurrency = propertySettings?.currency || "USD";
  const [reviewResult, upcomingBookings] = await Promise.all([getReviews(id), getUpcomingBookings(id, propertyTimezone)]);
  const reviews = reviewResult ?? [];
  return <RoomDetailContent room={room} reviews={reviews} reviewsUnavailable={reviewResult === null} upcomingBookings={upcomingBookings} propertyTimezone={propertyTimezone} propertyCurrency={propertyCurrency} staySearch={staySearch} propertyDetails={{ checkInTime: propertySettings?.checkInTime || "15:00", checkOutTime: propertySettings?.checkOutTime || "11:00", arrivalInstructions: propertySettings?.arrivalInstructions || "", cancellationPolicy: propertySettings?.cancellationPolicy || "Free cancellation up to 48 hours before check-in.", address: propertySettings?.address || "Coastal Road, Crystal Cove, Grand Gaube, Mauritius", contactPhone: propertySettings?.contactPhone || "+230 5 204 9191" }} />;
}
