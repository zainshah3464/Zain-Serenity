import ScrollReveal from "@/components/ScrollReveal";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import HousekeepingTask from "@/models/HousekeepingTask";
import Link from "next/link";
import WhyChooseUs from "@/components/WhyChooseUs";
import RoomCard from "@/components/RoomCard";
import ReviewCarousel from "@/components/ReviewCarousel";
import Gallery from "@/components/Gallery";
import LocationMap from "@/components/LocationMap";
import StoryHero from "@/components/StoryHero";
import FeaturedRoomsCarousel from "@/components/FeaturedRoomsCarousel";

// ✅ Force dynamic rendering so the page is not statically generated
export const dynamic = "force-dynamic";





interface RoomData {
  _id: string;
  name: string;
  price: number;
  discount?: number;
  image: string;
  isNew?: boolean;
  isFeatured?: boolean;
  rating?: number;
}

export default async function HomePage() {
  let rooms: RoomData[] = [];
  try {
    await dbConnect();
    const blockedRoomIds = await HousekeepingTask.distinct("roomId", { status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } });
    const blockedRoomSet = new Set(blockedRoomIds.map(String));
    const rawRooms = await Room.find({ status: "active", isFeatured: true })
      .sort({ createdAt: -1 })
      .lean();

    rooms = rawRooms.filter((room: any) => !blockedRoomSet.has(room._id.toString())).map((room: any) => ({
      _id: room._id.toString(),
      name: room.name,
      price: room.price,
      discount: room.discount || 0,
      image: room.image,
      isNew: room.isNewRoom,
      isFeatured: room.isFeatured,
      rating: room.rating,
    }));
  } catch (error) {
    console.error("Failed to fetch rooms:", error);
  }

  return (
    <div className="bg-[var(--st-warm-paper)]">
      <StoryHero />

      <WhyChooseUs />

      {/* Featured Rooms Section */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <ScrollReveal>
          {rooms.length > 0 ? (
            <FeaturedRoomsCarousel rooms={rooms} />
          ) : (
            <p className="text-center text-gray-500">
              No featured rooms available right now.
            </p>
          )}
        </ScrollReveal>
      </section>

      <Gallery />

      <section className="py-16 bg-white/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4">
          <ScrollReveal>
            <ReviewCarousel />
          </ScrollReveal>
        </div>
      </section>

      <LocationMap />
    </div>
  );
}