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
    let active = true;
    queueMicrotask(() => {
      if (active) void fetchRooms(currentPage);
    });
    return () => {
      active = false;
    };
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
    <div className={`page min-w-0 isolate page-shell still-rooms-page min-h-screen relative`} data-sola-screen="rooms">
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
      <style jsx global>{`
.still-rooms-page{
  width:100%;
  min-width:0;
  min-height:100svh;
  padding:calc(var(--header,86px) + clamp(28px,4vw,52px)) 0 clamp(62px,7vw,96px);
  background:var(--st-warm-paper);
  color:var(--st-forest-ink);
}
.still-rooms-page .rooms-page-inner{
  width:min(100% - 2 * var(--st-content-gutter,32px),1560px);
  max-width:1560px;
  min-width:0;
  margin-inline:auto;
  padding:0;
}
.still-rooms-page .page-top{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  gap:24px;
  margin:0 0 clamp(24px,3vw,36px);
}
.still-rooms-page .still-rooms-title{
  max-width:900px;
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(48px,6.4vw,86px)/.93 var(--st-serif);
  letter-spacing:-.065em;
  text-wrap:balance;
}
.still-rooms-page .still-rooms-title em{color:var(--st-clay-coral);font-weight:400}
.still-rooms-page .still-rooms-description{
  max-width:62ch;
  margin:14px 0 0;
  color:var(--st-muted-ink);
  font-size:13px;
  line-height:1.85;
}
.still-rooms-page .still-rooms-header-mark{
  flex:none;
  padding-bottom:5px;
  color:var(--st-muted-ink);
  font:8px/1.6 var(--st-mono);
  letter-spacing:.14em;
}
.still-rooms-page .still-rooms-active-search{
  display:inline-flex;
  align-items:center;
  gap:10px;
  max-width:100%;
  margin-top:16px;
  padding:10px 13px;
  border:1px solid var(--st-line);
  border-radius:12px;
  background:var(--st-soft-surface);
  color:var(--st-muted-ink);
  font-size:11px;
}
.still-rooms-page .still-rooms-search-date-value{color:var(--st-forest-ink);font-weight:600}
.still-rooms-page .still-rooms-clear-search{
  display:grid;
  width:30px;
  height:30px;
  flex:none;
  place-items:center;
  border:1px solid var(--st-line);
  border-radius:50%;
  background:var(--st-soft-surface);
  color:var(--st-muted-ink);
}
.still-rooms-page .still-rooms-clear-search:hover{border-color:var(--st-clay-coral);color:var(--st-clay-coral)}
.still-rooms-page .still-rooms-date-search{
  display:grid;
  gap:20px;
  min-width:0;
  margin:0 0 24px;
  padding:clamp(18px,2.5vw,28px);
  border:1px solid var(--st-line);
  border-radius:18px;
  background:var(--st-soft-surface);
  box-shadow:var(--st-shadow-sm);
}
.still-rooms-page .still-rooms-date-heading{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  gap:20px;
}
.still-rooms-page .still-rooms-date-heading .eyebrow{margin:0;color:var(--st-clay-coral)}
.still-rooms-page .still-rooms-date-heading h2{
  margin:8px 0 0;
  color:var(--st-forest-ink);
  font:400 clamp(27px,3vw,38px)/1 var(--st-serif);
  letter-spacing:-.04em;
}
.still-rooms-page .still-rooms-date-heading h2 em{color:var(--st-clay-coral)}
.still-rooms-page .still-rooms-date-note{
  color:var(--st-muted-ink);
  font:8px/1.5 var(--st-mono);
  letter-spacing:.12em;
  text-align:right;
}
.still-rooms-page .still-rooms-date-fields{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(140px,.65fr) minmax(190px,auto);
  align-items:end;
  gap:12px;
  min-width:0;
}
.still-rooms-page .still-rooms-date-fields label{
  display:grid;
  min-width:0;
  gap:8px;
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.12em;
}
.still-rooms-page .still-rooms-date-fields input,
.still-rooms-page .still-rooms-date-fields select{
  width:100%;
  min-width:0;
  min-height:48px;
  padding:10px 12px;
  border:1px solid var(--st-input-border);
  border-radius:10px;
  background:var(--st-input-bg);
  color:var(--st-input-fg);
  font:12px var(--st-sans);
  color-scheme:light dark;
}
.still-rooms-page .still-rooms-date-fields input:focus-visible,
.still-rooms-page .still-rooms-date-fields select:focus-visible{
  outline:2px solid color-mix(in srgb,var(--st-clay-coral) 36%,transparent);
  outline-offset:2px;
  border-color:var(--st-clay-coral);
}
.still-rooms-page .still-rooms-date-fields button{
  display:inline-flex;
  width:100%;
  min-width:0;
  min-height:48px;
  align-items:center;
  justify-content:center;
  gap:9px;
  padding:11px 14px;
  border:1px solid var(--st-action-primary-border);
  border-radius:999px;
  background:var(--st-action-primary-bg);
  color:var(--st-action-primary-fg);
  font:600 8px var(--st-mono);
  letter-spacing:.1em;
  text-align:center;
}
.still-rooms-page .still-rooms-date-fields button:hover{filter:brightness(.96);transform:translateY(-1px)}
.still-rooms-page .still-rooms-search-error{
  margin:0;
  padding:9px 12px;
  border:1px solid color-mix(in srgb,var(--st-clay-coral) 35%,var(--st-line));
  border-radius:9px;
  background:color-mix(in srgb,var(--st-clay-coral) 8%,var(--st-soft-surface));
  color:var(--st-clay-coral);
  font-size:11px;
  line-height:1.6;
}
.still-rooms-page .still-rooms-search-active{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:8px 16px;
  padding-top:13px;
  border-top:1px solid var(--st-line);
}
.still-rooms-page .still-rooms-search-active>span{color:var(--st-muted-ink);font:8px var(--st-mono);letter-spacing:.12em}
.still-rooms-page .still-rooms-search-active>strong{color:var(--st-forest-ink);font-size:11px;font-weight:500}
.still-rooms-page .still-rooms-search-active>button{display:inline-flex;align-items:center;gap:6px;color:var(--st-clay-coral);font:8px var(--st-mono);letter-spacing:.1em}
.still-rooms-page .still-rooms-filter-row{
  display:flex;
  flex-wrap:nowrap;
  align-items:center;
  gap:8px;
  max-width:100%;
  margin:0 0 24px;
  padding:3px 1px 10px;
  overflow-x:auto;
  overscroll-behavior-x:contain;
  scrollbar-width:thin;
}
.still-rooms-page .still-rooms-filter-row .chip{
  flex:0 0 auto;
  min-height:37px;
  padding:8px 14px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-soft-surface);
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.09em;
}
.still-rooms-page .still-rooms-filter-row .chip.active,
.still-rooms-page .still-rooms-filter-row .chip[aria-pressed=true]{
  border-color:var(--st-action-primary-border);
  background:var(--st-action-primary-bg);
  color:var(--st-action-primary-fg);
}
.still-rooms-page .room-list{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  align-items:stretch;
  gap:clamp(14px,1.5vw,22px);
  min-width:0;
}
.still-rooms-page .room-list>*{min-width:0}
.still-rooms-page .still-room-card{
  display:flex;
  min-width:0;
  overflow:hidden;
  flex-direction:column;
  border:1px solid var(--st-line)!important;
  border-radius:18px!important;
  background:var(--st-soft-surface)!important;
  box-shadow:var(--st-shadow-sm)!important;
  transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease;
}
.still-rooms-page .still-room-card:hover{
  transform:translateY(-3px);
  border-color:color-mix(in srgb,var(--st-clay-coral) 46%,var(--st-line))!important;
  box-shadow:var(--st-shadow)!important;
}
.still-rooms-page .still-room-card .room-image{
  width:100%;
  aspect-ratio:1.35;
  height:auto;
  overflow:hidden;
  background:var(--st-paper-muted);
}
.still-rooms-page .still-room-card .room-image img{object-fit:cover;transition:transform .55s ease}
.still-rooms-page .still-room-card:hover .room-image img{transform:scale(1.025)}
.still-rooms-page .still-room-card .room-info{
  display:flex;
  min-width:0;
  min-height:260px;
  flex:1;
  flex-direction:column;
  padding:19px!important;
}
.still-rooms-page .still-room-card .room-card-kicker{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.09em;
}
.still-rooms-page .still-room-card .room-card-title{
  margin:14px 0 8px;
  color:var(--st-forest-ink)!important;
  font:400 clamp(24px,2vw,30px)/1.08 var(--st-serif)!important;
  letter-spacing:-.04em;
  overflow-wrap:break-word;
}
.still-rooms-page .still-room-card .room-card-description{
  display:-webkit-box;
  -webkit-box-orient:vertical;
  -webkit-line-clamp:3;
  overflow:hidden;
  min-height:4.9em;
  color:var(--st-muted-ink)!important;
  font-size:12px;
  line-height:1.65;
}
.still-rooms-page .still-room-card .room-specs{
  display:flex;
  flex-wrap:wrap;
  gap:7px;
  margin-top:14px;
}
.still-rooms-page .still-room-card .room-specs span{
  padding:5px 8px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-paper-muted);
  color:var(--st-muted-ink);
  font:7px var(--st-mono);
  letter-spacing:.06em;
}
.still-rooms-page .still-room-card .room-foot{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  gap:10px;
  margin-top:auto;
  padding-top:18px;
  border-top:1px solid var(--st-line);
}
.still-rooms-page .still-room-card .room-price{display:grid;gap:4px;min-width:0}
.still-rooms-page .still-room-card .room-price small{color:var(--st-muted-ink);font:8px var(--st-mono);letter-spacing:.1em}
.still-rooms-page .still-room-card .room-price strong{color:var(--st-forest-ink);font:400 23px/1 var(--st-serif)}
.still-rooms-page .still-room-card .room-price del{color:var(--st-muted-ink);font-size:10px}
.still-rooms-page .still-room-card .room-details-link{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  min-height:40px;
  padding:9px 12px;
  border:1px solid var(--st-action-primary-border);
  border-radius:999px!important;
  background:var(--st-action-primary-bg)!important;
  color:var(--st-action-primary-fg)!important;
  font:8px var(--st-mono);
  letter-spacing:.08em;
  white-space:nowrap;
}
.still-rooms-page .still-room-card .room-details-link:hover{filter:brightness(.96)}
.still-rooms-page .room-empty-state{
  margin:28px 0;
  padding:clamp(22px,4vw,40px);
  border:1px solid var(--st-line);
  border-radius:18px;
  background:var(--st-soft-surface)!important;
}
.still-rooms-page .room-pagination{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:12px;margin-top:38px}
.still-rooms-page .room-pagination .btn{min-height:42px}
.still-rooms-page .still-rooms-pagination-current{background:var(--st-paper-muted);color:var(--st-forest-ink);border-color:var(--st-line)}
.still-rooms-page .still-inline-room-skeleton{
  min-width:0;
  overflow:hidden;
  padding:10px;
  border:1px solid var(--st-line);
  border-radius:18px;
  background:var(--st-soft-surface);
}
.still-rooms-page .still-inline-room-media{height:auto;aspect-ratio:1.35;border-radius:12px;background:var(--st-paper-muted)}
.still-rooms-page .still-inline-room-body{display:grid;gap:11px;padding:17px 4px 8px}
.still-rooms-page .still-inline-room-body span,.still-rooms-page .still-inline-room-body i{height:10px;border-radius:5px;background:var(--st-paper-muted)}
.still-rooms-page .still-inline-room-body span:first-child{width:72%;height:18px}
.still-rooms-page .still-inline-room-body span:nth-child(2){width:94%}
.still-rooms-page .still-inline-room-body span:nth-child(3){width:68%}
.still-rooms-page .still-inline-room-body i{width:44%;height:28px;margin-top:12px}
@media(max-width:1100px){
  .still-rooms-page .rooms-page-inner{width:calc(100% - 48px)}
  .still-rooms-page .room-list{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:900px){
  .still-rooms-page .still-rooms-date-fields{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:767px){
  .still-rooms-page .rooms-page-inner{width:calc(100% - 36px)}
  .still-rooms-page .page-top{align-items:flex-start;flex-direction:column;gap:14px}
  .still-rooms-page .still-rooms-header-mark{padding:0}
  .still-rooms-page .still-rooms-date-search{padding:17px;gap:17px}
  .still-rooms-page .still-rooms-date-heading{align-items:flex-start;flex-direction:column;gap:7px}
  .still-rooms-page .still-rooms-date-note{text-align:left}
  .still-rooms-page .still-rooms-date-fields{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .still-rooms-page .still-rooms-date-fields>button{grid-column:1/-1}
  .still-rooms-page .room-list{grid-template-columns:minmax(0,1fr);gap:14px}
  .still-rooms-page .still-room-card .room-info{min-height:0}
}
@media(max-width:420px){
  .still-rooms-page .rooms-page-inner{width:calc(100% - 28px)}
  .still-rooms-page .still-rooms-date-fields{grid-template-columns:minmax(0,1fr)}
  .still-rooms-page .still-rooms-date-fields>button{grid-column:1}
  .still-rooms-page .still-room-card .room-foot{align-items:flex-start;flex-direction:column}
  .still-rooms-page .still-room-card .room-details-link{width:100%}
}
@media(prefers-reduced-motion:reduce){
  .still-rooms-page .still-room-card,.still-rooms-page .still-room-card img{transition-duration:.01ms!important}
  .still-rooms-page .still-room-card:hover,.still-rooms-page .still-room-card:hover img{transform:none!important}
}
`}</style>
    </>
  );
}