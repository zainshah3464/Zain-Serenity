import "./home.global.css";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import HousekeepingTask from "@/models/HousekeepingTask";
import StillSolaHero from "@/components/StillSolaHero";
import FeaturedRoomsCarousel from "@/components/FeaturedRoomsCarousel";
import Gallery from "@/components/Gallery";
import ReviewCarousel from "@/components/ReviewCarousel";
import LocationMap from "@/components/LocationMap";
import { StillSolaIntroSections, StillSolaStorySection, StillSolaCallToAction } from "@/components/StillSolaHomeSections";
import EmptyState from "@/components/EmptyState";
import Link from "next/link";
import "./home-reference.css";
import styles from "./home.module.css";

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
    const rawRooms = await Room.find({ status: "active", isFeatured: true }).sort({ createdAt: -1 }).lean();
    rooms = rawRooms
      .filter((room) => !blockedRoomSet.has(room._id.toString()))
      .map((room) => ({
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
    <div className={`sola-homepage ${styles.home}`} data-sola-screen="home">
      <StillSolaHero />
      <StillSolaIntroSections />
      <section className="section rooms-showcase" id="rooms">
        <div className="wrap">
          {rooms.length > 0 ? (
            <>
              <FeaturedRoomsCarousel rooms={rooms} />
              <div className="room-collection-footer">
                <span className="meta">ROOM DATA · ACTIVE + FEATURED · HOUSEKEEPING BLOCKS EXCLUDED</span>
                <Link href="/rooms" className="btn btn--volt">VIEW ALL ROOMS <span aria-hidden="true">↗</span></Link>
              </div>
            </>
          ) : (
            <div className="rooms-empty-state">
              <div className="eyebrow">03 / THE COLLECTION</div>
              <h2>Stay your way.<br /><em>Stay a little longer.</em></h2>
              <EmptyState
                title="A quieter kind of stay is waiting."
                description="There are no featured rooms to show at the moment. Explore the rooms collection to see current options."
                action={<Link href="/rooms" className="btn btn--volt">EXPLORE ALL ROOMS <span aria-hidden="true">↗</span></Link>}
                className="mx-auto max-w-3xl"
              />
            </div>
          )}
        </div>
      </section>
      <StillSolaStorySection />
      <LocationMap />
      <ReviewCarousel />
      <Gallery />
      <StillSolaCallToAction />
    </div>
  );
}
