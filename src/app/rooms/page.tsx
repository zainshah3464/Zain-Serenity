"use client";


import "./rooms.global.css";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import RoomCard from "@/components/RoomCard";
import EmptyState from "@/components/EmptyState";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Search, X, ArrowLeft, ArrowRight } from "lucide-react";
import { trackViewItemList } from "@/lib/ga4";
import styles from "./rooms.module.css";

interface RoomApiResponse {
  _id: string;
  name: string;
  price: number;
  discount?: number;
  image: string;
  isNewRoom?: boolean;
  isFeatured?: boolean;
  rating?: number;
  status?: string;
  roomType?: string;
  bedType?: string;
  capacity?: number;
  size?: string;
  view?: string;
  description?: string;
}

interface Room {
  _id: string;
  name: string;
  price: number;
  discount?: number;
  image: string;
  isNew?: boolean;
  isFeatured?: boolean;
  rating?: number;
  status?: string;
  roomType?: string; // ← Yeh add kiya gaya hai
}

// Compact skeleton used during in-page room filter requests.
function ShimmerCard() {
  return (
    <div className="still-inline-room-skeleton" aria-hidden="true">
      <div className="still-inline-room-media" />
      <div className="still-inline-room-body">
        <span /><span /><span /><i />
      </div>
    </div>
  );
}

function getNextDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  const next = new Date(year, month - 1, day + 1);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
}

export default function RoomsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const guests = searchParams.get("guests") || "";
  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const currentDatesKey = `${checkIn}::${checkOut}`;
  const [dateDraft, setDateDraft] = useState({ key: currentDatesKey, checkIn, checkOut });
  const draftCheckIn = dateDraft.key === currentDatesKey ? dateDraft.checkIn : checkIn;
  const draftCheckOut = dateDraft.key === currentDatesKey ? dateDraft.checkOut : checkOut;
  const nowForDateInput = new Date();
  const todayDateKey = `${nowForDateInput.getFullYear()}-${String(nowForDateInput.getMonth() + 1).padStart(2, "0")}-${String(nowForDateInput.getDate()).padStart(2, "0")}`;

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [roomFilter, setRoomFilter] = useState("all");
  const [searchError, setSearchError] = useState("");
  const [roomsError, setRoomsError] = useState("");
  const limit = 6;

  const updateURL = (newPage: number) => {
    const params = new URLSearchParams();
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    params.set("page", newPage.toString());
    router.replace(`/rooms?${params.toString()}`, { scroll: false });
  };

  const fetchRooms = useCallback(async (page: number) => {
    setLoading(true);
    setRoomsError("");
    const params = new URLSearchParams();
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    params.set("page", page.toString());
    params.set("limit", limit.toString());

    try {
      const res = await fetch(`/api/rooms?${params.toString()}`, { cache: "no-store" });
      const data = await res.json() as unknown;
      if (!res.ok) {
        const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : "The room catalogue is temporarily unavailable.";
        throw new Error(message);
      }
      const mapped: Room[] = Array.isArray(data)
        ? data.filter((room: unknown): room is RoomApiResponse => Boolean(room && typeof room === "object" && "_id" in room && "name" in room && "price" in room && "image" in room)).map((room) => ({
            ...room,
            isNew: room.isNewRoom,
            status: room.status || "active",
          }))
        : [];
      setRooms(mapped);
      setHasMore(mapped.length === limit);
    } catch (error) {
      console.error("Failed to fetch rooms:", error);
      setRooms([]);
      setHasMore(false);
      setRoomsError(error instanceof Error ? error.message : "The room catalogue is temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  }, [checkIn, checkOut, guests]);

  useEffect(() => {
    const task = window.setTimeout(() => void fetchRooms(currentPage), 0);
    return () => window.clearTimeout(task);
  }, [currentPage, fetchRooms]);

  // GA4 Tracking: view_item_list jab rooms load ho jayein
  useEffect(() => {
    if (rooms.length > 0) {
      const items = rooms.map((room) => ({
        item_id: room._id,
        item_name: room.name,
        price: room.price,
        item_category: room.roomType || 'room',
      }));
      trackViewItemList(items);
    }
  }, [rooms]);

  const clearDates = () => {
    setSearchError("");
    setDateDraft({ key: currentDatesKey, checkIn: "", checkOut: "" });
    router.replace("/rooms");
  };

  const submitAvailabilitySearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextCheckIn = String(form.get("checkIn") || "");
    const nextCheckOut = String(form.get("checkOut") || "");
    const nextGuests = String(form.get("guests") || "2");
    if (!nextCheckIn || !nextCheckOut || nextCheckOut <= nextCheckIn) {
      setSearchError("Choose a valid check-in and check-out date.");
      return;
    }
    const params = new URLSearchParams({ checkIn: nextCheckIn, checkOut: nextCheckOut, guests: nextGuests, page: "1" });
    setSearchError("");
    router.push(`/rooms?${params.toString()}`, { scroll: false });
  };

  const goToPage = (page: number) => {
    updateURL(page);
  };

  const filteredRooms = rooms.filter((room) => {
    if (roomFilter === "all") return true;
    if (roomFilter === "featured") return Boolean(room.isFeatured);
    return (room.roomType || "").toLowerCase().includes(roomFilter);
  });

  return (
    <div className={`${styles.page} page-shell still-rooms-page min-h-screen relative overflow-hidden`} data-sola-screen="rooms">
      {/* Animated background blobs removed as requested */}

      <div className="rooms-page-inner wrap max-w-6xl mx-auto relative z-10">
        {/* Header + Date Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="page-top flex flex-col md:flex-row md:items-center justify-between mb-8 md:mb-12"
        >
          <div>
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="still-rooms-title"
            >
              Rooms <em>&amp; suites.</em>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="still-rooms-description"
            >
              Browse room details, compare guest capacity and amenities, then choose the stay dates that work for you.
            </motion.p>
            {(checkIn || checkOut || guests) && (
              <div className="still-rooms-active-search chip mt-4 flex flex-wrap items-center gap-2 w-fit">
                <Calendar size={18} className="text-[var(--coral)]" />
                <span className="text-sm">
                  <span className="font-semibold">{checkIn || "Any date"}</span>
                  {" "}→{" "}
                  <span className="still-rooms-search-date-value">{checkOut || "Any date"}</span>
                  {guests ? <span className="ml-2 font-medium">{guests} {Number(guests) === 1 ? "guest" : "guests"}</span> : null}
                </span>
                <button type="button" onClick={clearDates} className="still-rooms-clear-search" aria-label="Clear search filters">
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
          <span className="still-rooms-header-mark">STILL / THE COLLECTION</span>
        </motion.div>

        <form className="still-rooms-date-search" onSubmit={submitAvailabilitySearch}>
          <div className="still-rooms-date-heading">
            <div>
              <p className="eyebrow">PLAN YOUR STAY</p>
              <h2>Find your <em>room.</em></h2>
            </div>
            <span className="still-rooms-date-note">LIVE AVAILABILITY / PROPERTY TIMEZONE</span>
          </div>
          <div className="still-rooms-date-fields">
            <label>
              <span>CHECK-IN</span>
              <input type="date" name="checkIn" value={draftCheckIn} min={todayDateKey} onChange={(event) => {
                const nextDate = event.target.value;
                setDateDraft({ key: currentDatesKey, checkIn: nextDate, checkOut: draftCheckOut && nextDate >= draftCheckOut ? "" : draftCheckOut });
                setSearchError("");
              }} required aria-label="Check-in date" />
            </label>
            <label>
              <span>CHECK-OUT</span>
              <input type="date" name="checkOut" value={draftCheckOut} min={draftCheckIn ? getNextDateKey(draftCheckIn) : todayDateKey} onChange={(event) => { setDateDraft({ key: currentDatesKey, checkIn: draftCheckIn, checkOut: event.target.value }); setSearchError(""); }} required aria-label="Check-out date" />
            </label>
            <label>
              <span>GUESTS</span>
              <select name="guests" defaultValue={guests || "2"}>
                {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
                  <option key={count} value={count}>{count} {count === 1 ? "guest" : "guests"}</option>
                ))}
              </select>
            </label>
            <button className="btn btn--volt" type="submit"><Search size={16} /> CHECK AVAILABILITY <span aria-hidden="true">↗</span></button>
          </div>
          {searchError && <p className="still-rooms-search-error" role="alert">{searchError}</p>}
          {(checkIn || checkOut) && (
            <div className="still-rooms-search-active">
              <span>ACTIVE SEARCH</span>
              <strong>{checkIn || "Any date"} → {checkOut || "Any date"} · {guests || "2"} guests</strong>
              <button type="button" onClick={clearDates}>CLEAR DATES <X size={13} /></button>
            </div>
          )}
        </form>

        <nav className="filter-row still-rooms-filter-row" aria-label="Filter rooms by category">
          {[
            { value: "all", label: "All rooms" },
            { value: "standard", label: "Standard" },
            { value: "deluxe", label: "Deluxe" },
            { value: "suite", label: "Suite" },
            { value: "villa", label: "Villa" },
            { value: "featured", label: "Featured" },
          ].map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={"chip" + (roomFilter === filter.value ? " active" : "")}
              aria-pressed={roomFilter === filter.value}
              onClick={() => setRoomFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </nav>

        {/* Rooms Grid */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="room-list grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
            {Array.from({ length: limit }).map((_, i) => (
              <ShimmerCard key={i} />
            ))}
          </motion.div>
        ) : roomsError ? (
          <EmptyState
            title="Room catalogue unavailable."
            description={roomsError}
            action={
              <button type="button" onClick={() => void fetchRooms(currentPage)} disabled={loading} className="btn btn--volt">
                {loading ? "LOADING…" : "TRY AGAIN"} <span aria-hidden="true">↗</span>
              </button>
            }
            className="room-empty-state"
          />
        ) : rooms.length === 0 ? (
          <EmptyState
            title="No rooms found for this stay."
            description="Try different dates or a smaller guest count, or clear your filters to browse all available rooms."
            action={
              <button type="button" onClick={clearDates} className="btn btn--volt">
                CLEAR DATES <span aria-hidden="true">↗</span>
              </button>
            }
            className="room-empty-state"
          />
        ) : filteredRooms.length === 0 ? (
          <EmptyState
            title="No rooms in this category yet."
            description="Choose another room type or return to all rooms."
            action={
              <button type="button" onClick={() => setRoomFilter("all")} className="btn btn--volt">
                VIEW ALL ROOMS <span aria-hidden="true">↗</span>
              </button>
            }
            className="room-empty-state"
          />
        ) : (
          <>
            <motion.div
              className="room-list grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.12 },
                },
              }}
            >
              <AnimatePresence mode="popLayout">
                {filteredRooms.map((room) => (
                  <motion.div
                    key={room._id}
                    layout
                    variants={{
                      hidden: { opacity: 0, y: 40, scale: 0.95 },
                      visible: { opacity: 1, y: 0, scale: 1 },
                    }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  >
                    <RoomCard room={room} index={0} staySearch={{ checkIn, checkOut, guests }} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Pagination */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="room-pagination flex justify-center items-center gap-4 md:gap-6 mt-12 md:mt-16"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="btn btn--outline btn--small flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft size={16} />{" "}
                <span className="hidden sm:inline">Previous</span>
              </motion.button>
              <motion.div
                className="still-rooms-pagination-current chip active"
                whileHover={{ scale: 1.05 }}
              >
                Page {currentPage}
              </motion.div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => goToPage(currentPage + 1)}
                disabled={!hasMore}
                className="still-rooms-next-page btn btn--outline btn--small flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="hidden sm:inline">Next</span>{" "}
                <ArrowRight size={16} />
              </motion.button>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}