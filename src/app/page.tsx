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
import EmptyState from "@/components/EmptyState";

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
            <EmptyState
              title="A quieter kind of stay is waiting."
              description="There are no featured rooms to show at the moment. Explore the rooms collection to see current options."
              action={<Link href="/rooms" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--st-forest-ink)] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--st-warm-paper)] transition hover:opacity-85">Explore rooms</Link>}
              className="mx-auto max-w-3xl"
            />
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