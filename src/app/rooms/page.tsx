"use client";


import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import RoomCard from "@/components/RoomCard";
import EmptyState from "@/components/EmptyState";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Search, X, ArrowLeft, ArrowRight } from "lucide-react";
import { trackViewItemList } from "@/lib/ga4";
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
    <>
      {(
    <div className={`page min-w-0 isolate page-shell still-rooms-page min-h-screen relative overflow-hidden`} data-sola-screen="rooms">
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
      )}
      <style jsx global>{`.still-rooms-page{min-height:100svh;padding-block:24px 80px;background:var(--bg)!important;color:var(--text);overflow:clip}
.still-rooms-page .rooms-page-inner{width:min(var(--max),calc(100% - 64px));padding-top:30px}
.still-rooms-page h1{font:400 clamp(48px,6vw,76px)/.96 var(--display);letter-spacing:-.055em;color:var(--text)!important}
.still-rooms-page h1 span{background:none!important;color:var(--text)!important}
.still-rooms-page .rooms-page-inner>div:first-child p{color:var(--sub)!important;font-size:13px}
.still-rooms-page .rooms-page-inner .room-card{border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--panel);box-shadow:var(--shadow-sm)}
.still-rooms-page .rooms-page-inner .room-card .room-info h3{color:var(--text)!important}
.still-rooms-page .rooms-page-inner .room-card .room-info p{color:var(--text)!important}
.still-rooms-page .rooms-page-inner .room-card .room-info a{background:var(--forest)!important;color:var(--paper)!important}
.still-rooms-page .room-empty-state{margin-top:24px}
.still-rooms-page .room-empty-state .btn{background:var(--forest);color:var(--paper)}
@media(max-width:767px){.still-rooms-page .rooms-page-inner{width:calc(100% - 36px);padding-top:22px}
.still-rooms-page .rooms-page-inner>div:first-child{gap:18px}}
@media(max-width:420px){.still-rooms-page .rooms-page-inner{width:calc(100% - 28px)}}
.still-rooms-page{
  background:var(--st-warm-paper)!important;
  color:var(--st-forest-ink)!important;
  width:100%;
  min-width:0;
  
}
.still-rooms-page .rooms-page-inner{ width:min(1200px, calc(100% - 56px)); }
.still-rooms-page :where(h1,h2,h3,h4){ font-family:var(--st-serif)!important; font-weight:400!important; letter-spacing:-.045em; }
.still-rooms-page :where(.bg-white,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90){ background:var(--st-soft-surface)!important; border-color:var(--st-line)!important; }
.still-rooms-page :where(.text-gray-900,.text-gray-800,.text-gray-700){ color:var(--st-forest-ink)!important; }
.still-rooms-page :where(.text-gray-600,.text-gray-500){ color:var(--st-muted-ink)!important; }
.still-rooms-page :where(button,a[class*="bg-teal-"],button[class*="bg-teal-"]){ border-radius:999px; }
html[data-theme="dark"] .still-rooms-page :where(.bg-white,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90){ background:var(--st-soft-surface)!important; color:var(--st-forest-ink)!important; border-color:var(--st-line)!important; }
html[data-theme="dark"] .still-rooms-page :where(.text-gray-900,.text-gray-800,.text-gray-700){ color:var(--st-forest-ink)!important; }
html[data-theme="dark"] .still-rooms-page :where(.bg-teal-50,.bg-teal-50\\/30){ background:var(--st-paper-muted)!important; }
@media(max-width:640px){.still-rooms-page .rooms-page-inner{ width:calc(100% - 32px); padding-inline:0; }}
.still-rooms-page :where(.bg-gradient-to-r.from-teal-600,.bg-gradient-to-r.from-teal-700){
 background:var(--st-deep-forest)!important; color:#F0F0E7!important; box-shadow:none!important;
}
.still-rooms-page :where(.hover\\:shadow-xl:hover){ box-shadow:var(--st-shadow)!important; }
.still-rooms-page :where(.text-teal-600,.text-teal-700,.text-emerald-600){ color:var(--st-clay-coral)!important; }
.still-rooms-page .still-rooms-title{ font-size:clamp(42px,5.5vw,70px)!important; line-height:.96!important; letter-spacing:-.06em!important; }
.still-rooms-page .still-rooms-description{ max-width:560px; line-height:1.8; }
.still-rooms-page .still-rooms-active-search{ border-color:var(--st-line)!important; background:var(--st-soft-surface)!important; box-shadow:none!important; border-radius:14px!important; padding:12px 16px!important; max-width:100%; }
.still-rooms-page .still-rooms-search-cta{ min-height:48px; background:var(--st-deep-forest)!important; color:#F0F0E7!important; box-shadow:none!important; font:9px var(--st-mono); letter-spacing:.12em; text-transform:uppercase; }
.still-rooms-page .still-rooms-search-cta:hover{ background:var(--st-deep-forest-2)!important; transform:translateY(-1px); }
.still-rooms-page .still-rooms-pagination-current{ background:var(--st-deep-forest)!important; color:#F0F0E7!important; box-shadow:none!important; }
.still-rooms-page .still-room-card{ min-width:0; border:1px solid var(--st-line)!important; border-radius:18px!important; background:var(--st-soft-surface)!important; box-shadow:0 12px 34px rgba(23,33,27,.055)!important; transition:transform .25s,border-color .25s,box-shadow .25s; }
.still-rooms-page .still-room-card:hover{ transform:translateY(-4px); border-color:color-mix(in srgb,var(--st-clay-coral) 55%,var(--st-line))!important; box-shadow:var(--st-shadow)!important; }
.still-rooms-page .still-room-card .room-image{ background:var(--st-paper-muted); }
.still-rooms-page .still-room-card .room-info{ padding:18px!important; }
.still-rooms-page .still-room-card h3{ font:400 25px/1.08 var(--st-serif)!important; letter-spacing:-.035em; color:var(--st-forest-ink)!important; }
.still-rooms-page .still-room-card :where(.text-teal-600,.text-teal-700,.text-teal-800){ color:var(--st-clay-coral)!important; }
.still-rooms-page .still-room-card .room-rating{ border:1px solid var(--st-line); background:var(--st-paper-muted); color:var(--st-forest-ink); }
.still-rooms-page .still-room-card .room-details-link{ border-radius:999px!important; background:var(--st-deep-forest)!important; color:#F0F0E7!important; }
.still-rooms-page .still-room-card .room-details-link:hover{ background:var(--st-deep-forest-2)!important; }
.still-rooms-page .still-inline-room-skeleton{ overflow:hidden; border-radius:18px; border:1px solid var(--st-line); background:var(--st-soft-surface); padding:10px; }
.still-rooms-page .still-inline-room-media{ height:220px; border-radius:12px; background:var(--st-paper-muted); }
.still-rooms-page .still-inline-room-body{ display:grid; gap:10px; padding:16px 4px 8px; }
.still-rooms-page .still-inline-room-body::before,.still-rooms-page .still-inline-room-body::after{ content:""; display:block; height:12px; border-radius:5px; background:var(--st-paper-muted); }
.still-rooms-page .still-inline-room-body::before{ width:75%; height:20px; }
.still-rooms-page .room-empty-state{ border:1px dashed var(--st-line); border-radius:18px; background:var(--st-soft-surface)!important; }
html[data-theme="dark"] .still-rooms-page .still-room-card{ box-shadow:0 12px 34px rgba(0,0,0,.16)!important; }
html[data-theme="dark"] .still-rooms-page .still-room-card .room-details-link{ background:var(--st-volt-citron)!important; color:var(--st-deep-forest)!important; }
@media(max-width:640px){.still-rooms-page .rooms-page-inner{ width:calc(100% - 32px); padding-top:34px; }
.still-rooms-page .still-rooms-title{ font-size:clamp(39px,11vw,54px)!important; }
.still-rooms-page .still-rooms-active-search{ align-items:flex-start; border-radius:12px!important; }
.still-rooms-page .still-room-card .room-image{ aspect-ratio:1.28!important; }
.still-rooms-page .still-room-card .room-info{ padding:15px!important; }
.still-rooms-page .still-rooms-search-cta{ width:100%; justify-content:center; margin-top:18px; }
.still-rooms-page .still-rooms-pagination-current{ padding-inline:13px!important; }}
.still-rooms-page .rooms-page-inner{ width:min(var(--max,1440px),calc(100% - 64px)); padding-top:30px; padding-bottom:80px; }
.still-rooms-page .room-list{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; align-items:stretch; }
.still-rooms-page .room-pagination{ padding-top:10px; }
.still-rooms-page .still-rooms-title{ margin:0; color:var(--text)!important; font:400 clamp(46px,6vw,76px)/.95 var(--display)!important; letter-spacing:-.055em; }
.still-rooms-page .still-rooms-title em{ color:var(--coral); font-style:italic; }
.still-rooms-page .still-rooms-description{ max-width:620px; margin-top:15px; color:var(--sub); font-size:13px; line-height:1.85; }
.still-rooms-page .still-rooms-search-cta{ min-height:48px; }
@media(max-width:1023px){.still-rooms-page .room-list{ grid-template-columns:repeat(2,minmax(0,1fr)); }}
@media(max-width:767px){.still-rooms-page .rooms-page-inner{ width:calc(100% - 36px); }
.still-rooms-page .room-list{ grid-template-columns:1fr; gap:14px; }}
.still-rooms-page{ width: 100%; min-width: 0; }
.still-rooms-page .rooms-page-inner{
  width: min(var(--max), calc(100% - 64px));
  max-width: var(--max);
}
.still-rooms-page .page-top{ align-items: end; gap: 24px; }
.still-rooms-page .still-rooms-title{ text-wrap: balance; }
.still-rooms-page .still-rooms-filter-row{
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
}
.still-rooms-page .still-rooms-filter-row .chip{ flex: 0 0 auto; }
.still-rooms-page .room-list{ align-items: stretch; }
.still-rooms-page .room-list > *{ min-width: 0; }
.still-rooms-page .room-pagination{ flex-wrap: wrap; }
.still-rooms-page .room-pagination button{ min-width: 42px; }
@media (max-width: 767px){.still-rooms-page .rooms-page-inner{ width: calc(100% - 36px); }
.still-rooms-page .room-list{ grid-template-columns: minmax(0, 1fr); gap: 14px; }}
.still-rooms-page{width:100%;min-width:0}
.still-rooms-page .rooms-page-inner{width:min(var(--max,1440px),calc(100% - 64px));max-width:var(--max,1440px)}
.still-rooms-page .still-rooms-title{max-width:900px;font:400 clamp(50px,6vw,80px)/.93 var(--display)!important;letter-spacing:-.06em;color:var(--text);margin:8px 0 12px}
.still-rooms-page .still-rooms-title em{color:var(--coral)}
.still-rooms-page .still-rooms-description{max-width:610px;color:var(--sub);font-size:13px;line-height:1.9}
.still-rooms-page .still-rooms-filter-row{display:flex;flex-wrap:nowrap;align-items:center;gap:8px;width:100%;max-width:100%;margin:0 0 26px;padding:5px 1px 10px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:var(--moss) transparent}
.still-rooms-page .still-rooms-filter-row .chip{flex:0 0 auto;white-space:nowrap}
.still-rooms-page .room-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:18px}
.still-rooms-page .room-list>*{min-width:0}
.still-rooms-page .room-pagination{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.still-rooms-page .room-empty-state{margin:28px 0}
@media(max-width:1180px){.still-rooms-page .room-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:767px){.still-rooms-page .rooms-page-inner{width:calc(100% - 36px)}
.still-rooms-page .room-list{grid-template-columns:minmax(0,1fr);gap:14px}}
.still-rooms-page .rooms-page-inner{ width:min(1440px,calc(100% - 64px)); }
.still-rooms-page .page-top{ margin-bottom:28px; }
.still-rooms-page .still-rooms-title{ font:400 clamp(50px,6.3vw,86px)/.91 var(--st-serif)!important;letter-spacing:-.06em; }
.still-rooms-page .still-rooms-title em{ color:var(--st-clay-coral); }
.still-rooms-page .still-rooms-date-search{ border:1px solid var(--st-line);border-radius:22px;background:var(--st-soft-surface);box-shadow:0 14px 36px rgba(23,33,27,.05); }
.still-rooms-page .still-rooms-date-heading h2{ font:400 clamp(30px,4vw,44px)/1 var(--st-serif); }
.still-rooms-page .still-rooms-filter-row .chip{ border:1px solid var(--st-line);background:var(--st-soft-surface);color:var(--st-forest-ink); }
.still-rooms-page .still-rooms-filter-row .chip.active,.still-rooms-page .still-rooms-filter-row .chip[aria-pressed=true]{ background:var(--st-forest-ink);border-color:var(--st-forest-ink);color:var(--st-warm-paper); }
.still-rooms-page .room-list{ gap:16px; }
.still-rooms-page .room-card,.still-rooms-page .still-room-card{
  border:1px solid var(--st-line)!important;border-radius:22px!important;background:var(--st-soft-surface)!important;overflow:hidden;
  box-shadow:0 12px 34px rgba(23,33,27,.055)!important;
}
.still-rooms-page .room-card img,.still-rooms-page .still-room-card .room-image img{ transition:transform .65s cubic-bezier(.2,.72,.2,1); }
.still-rooms-page .room-card:hover img,.still-rooms-page .still-room-card:hover .room-image img{ transform:scale(1.035); }
.still-rooms-page .room-card h3,.still-rooms-page .room-card-title{ font:400 clamp(25px,2.7vw,34px)/1.04 var(--st-serif)!important;letter-spacing:-.045em; }
.still-rooms-page .room-list .room-foot{ border-top:1px solid var(--st-line); }
@media(max-width:767px){.still-rooms-page .rooms-page-inner{ width:calc(100% - 32px); }}
@media(prefers-reduced-motion:reduce){.still-rooms-page .room-card img,.still-rooms-page .still-room-card .room-image img{ transition:none!important; }
.still-rooms-page .room-card:hover img,.still-rooms-page .still-room-card:hover .room-image img{ transform:none!important; }}
@media (max-width: 1150px){.still-rooms-page .room-list{ grid-template-columns:repeat(2,minmax(0,1fr)); }}
@media (max-width: 560px){.still-rooms-page .room-list{ grid-template-columns:minmax(0,1fr); }}
.still-rooms-page .still-rooms-search-date-value{ color:var(--st-forest-ink);font-weight:700; }
.still-rooms-page .still-rooms-clear-search{
  display:grid;place-items:center;width:30px;height:30px;margin-left:4px;
  border:1px solid var(--st-line);border-radius:50%;
  background:var(--st-soft-surface);color:var(--st-muted-ink);
  transition:background .18s,color .18s,border-color .18s;
}
.still-rooms-page .still-rooms-clear-search:hover{ border-color:var(--st-clay-coral);background:color-mix(in srgb,var(--st-clay-coral) 12%,var(--st-soft-surface));color:var(--st-clay-coral); }
.still-rooms-page .still-rooms-next-page{ border-color:var(--st-line);background:var(--st-soft-surface);color:var(--st-forest-ink); }
.still-rooms-page .still-rooms-next-page:hover:not(:disabled){ border-color:var(--st-moss-mineral);background:var(--st-paper-muted);color:var(--st-forest-ink); }
.still-rooms-page .room-empty-state{ border:1px solid var(--st-line);border-radius:22px;background:var(--st-soft-surface); }
@media(prefers-reduced-motion:reduce){.still-rooms-page .still-rooms-clear-search{ transition:none; }}
.still-rooms-page .rooms-page-inner{width:calc(100% - (var(--st-ux-gutter)*2))!important;max-width:none!important;margin-inline:auto}
.still-rooms-page{min-width:0;max-width:100%}
@media(min-width:1200px){.still-rooms-page .still-rooms-grid,.still-rooms-page .rooms-grid{
    grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr)) !important;
    gap:clamp(16px,1.5vw,28px) !important;
  }}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.still-rooms-page{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}