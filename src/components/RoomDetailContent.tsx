"use client";
import { useState, useMemo, Suspense, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import ReviewForm from "@/components/ReviewForm";
import Room3DViewer from "@/components/Room3DViewer";
import { trackViewItem } from "@/lib/ga4";
import { formatCurrency } from "@/lib/formatCurrency";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";
import { getPropertyDateKey } from "@/lib/propertyTime";
import {
  Star, Check, ChevronRight, ChevronLeft,
  Users, BedDouble, Ruler, Wifi, Tv, Wind, Mountain, Coffee,
  Shield, Maximize2, CalendarDays, Sparkles, Info, X, Box,
  type LucideIcon,
} from "lucide-react";

// ---------- TYPES ----------
interface RoomData {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  images?: string[];
  amenities?: string[];
  capacity?: number;
  bedType?: string;
  roomType?: string;
  size?: string;
  discount?: number;
  isFeatured?: boolean;
  isNew?: boolean;
}

interface ReviewData {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user?: { name?: string; email?: string } | null;
}

interface BookingData {
  checkIn: string;
  checkOut: string;
  status: string;
}

// ---------- CONSISTENT DATE FORMAT ----------
function formatDate(dateString: string) {
  const d = new Date(dateString);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

// ---------- BOOKED CALENDAR (check‑out day excluded) ----------
function BookedCalendar({ bookings, timezone }: { bookings: BookingData[]; timezone: string }) {
  const todayKey = getPropertyDateKey(new Date(), timezone);
  const [todayYear, todayMonth, todayDay] = todayKey.split("-").map(Number);
  const today = new Date(Date.UTC(todayYear, todayMonth - 1, todayDay));
  const [viewDate, setViewDate] = useState(new Date(Date.UTC(todayYear, todayMonth - 1, 1)));

  const bookedDates = useMemo(() => {
    const set = new Set<string>();
    bookings.forEach((b) => {
      const start = new Date(b.checkIn);
      const end = new Date(b.checkOut);
      const current = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
      const endDate = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
      while (current < endDate) {
        set.add(current.toISOString().slice(0, 10));
        current.setUTCDate(current.getUTCDate() + 1);
      }
    });
    return set;
  }, [bookings]);

  const year = viewDate.getUTCFullYear();
  const month = viewDate.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const firstDayOfWeek = new Date(Date.UTC(year, month, 1)).getUTCDay();

  const prevMonth = () => setViewDate(new Date(Date.UTC(year, month - 1, 1)));
  const nextMonth = () => setViewDate(new Date(Date.UTC(year, month + 1, 1)));

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const isToday = (day: number) => {
    const d = new Date(Date.UTC(year, month, day));
    return d.getTime() === today.getTime();
  };

  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-4 sm:p-6 shadow-lg h-full flex flex-col">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <button onClick={prevMonth} className="text-teal-600 hover:text-teal-800 p-1 sm:p-1.5 rounded-full hover:bg-teal-50 transition">
          <ChevronLeft size={18} />
        </button>
        <h4 className="text-base sm:text-lg font-bold text-gray-800">
          {viewDate.toLocaleString("default", { month: "long", year: "numeric", timeZone: "UTC" })}
        </h4>
        <button onClick={nextMonth} className="text-teal-600 hover:text-teal-800 p-1 sm:p-1.5 rounded-full hover:bg-teal-50 transition">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1 text-center text-[10px] sm:text-xs flex-1">
        {dayNames.map((d) => (
          <div key={d} className="font-semibold text-gray-400 py-1 sm:py-1.5">{d}</div>
        ))}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isBooked = bookedDates.has(dateStr);
          const todayClass = isToday(day) ? "ring-1 sm:ring-2 ring-teal-500 ring-offset-1" : "";
          return (
            <div
              key={day}
              className={`relative py-1 sm:py-1.5 rounded-md sm:rounded-lg text-xs sm:text-sm font-medium transition cursor-default select-none ${
                isBooked
                  ? "bg-red-100 text-red-600"
                  : "bg-white/80 text-gray-700 hover:bg-teal-50"
              } ${todayClass}`}
              title={isBooked ? "Booked" : "Available"}
            >
              {day}
              {isBooked && (
                <span className="absolute bottom-0.5 sm:bottom-0.5 left-1/2 -translate-x-1/2 w-0.5 h-0.5 sm:w-1 sm:h-1 bg-red-400 rounded-full" />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-3 sm:mt-4 text-[10px] sm:text-xs text-gray-500">
        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 bg-red-100 border border-red-200 rounded" /> Booked
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 bg-white/80 border border-gray-200 rounded" /> Available
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 bg-white/80 rounded ring-1 sm:ring-2 ring-teal-500" /> Today
        </div>
      </div>
    </div>
  );
}

function ThreeDPlaceholder() {
  return (
    <div className="still-room-3d-skeleton absolute inset-0" role="status" aria-busy="true" aria-label="Preparing interactive concept model">
      <div className="still-room-3d-skeleton-mark" aria-hidden="true" />
      <span className="still-room-3d-skeleton-kicker" aria-hidden="true" />
      <span className="still-room-3d-skeleton-line" aria-hidden="true" />
      <span className="sr-only">Preparing illustrative room model…</span>
    </div>
  );
}

// ---------- MAIN COMPONENT ----------
export default function RoomDetailContent({
  room,
  reviews,
  upcomingBookings,
  propertyTimezone = "UTC",
  propertyCurrency = "USD",
  staySearch,
}: {
  room: RoomData;
  reviews: ReviewData[];
  upcomingBookings: BookingData[];
  propertyTimezone?: string;
  propertyCurrency?: string;
  staySearch?: { checkIn?: string; checkOut?: string; guests?: string };
}) {
  const discountPercent = Math.min(100, Math.max(0, Number(room.discount || 0)));
  const discountedPrice = room.price * (1 - discountPercent / 100);
  const formattedPrice = formatCurrency(discountedPrice, propertyCurrency);
  const originalPrice = formatCurrency(room.price, propertyCurrency);
  const bookingParams = new URLSearchParams({
    roomId: room._id,
    roomName: room.name,
    price: String(discountedPrice),
    image: room.image,
    rating: String(0),
  });
  if (staySearch?.checkIn) bookingParams.set("checkIn", staySearch.checkIn);
  if (staySearch?.checkOut) bookingParams.set("checkOut", staySearch.checkOut);
  if (staySearch?.guests) bookingParams.set("guests", staySearch.guests);
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [readMoreOpen, setReadMoreOpen] = useState(false);
  const galleryImages = room.images?.length ? room.images : [room.image];

  // Ref to detect if description is truncated
  const descriptionRef = useRef<HTMLDivElement>(null);
  const [isDescriptionLong, setIsDescriptionLong] = useState(false);

  useEffect(() => {
    if (descriptionRef.current) {
      setIsDescriptionLong(descriptionRef.current.scrollHeight > descriptionRef.current.clientHeight);
    }
  }, [room.description]);

  // GA4 Tracking: view_item event on room detail view
  useEffect(() => {
    trackAnalyticsEvent("room_view", { roomId: room._id, currency: propertyCurrency });
    trackViewItem({
      item_id: room._id,
      item_name: room.name,
      price: discountedPrice,
      currency: propertyCurrency,
      item_category: room.roomType,
    });
  }, [room, propertyCurrency, discountedPrice]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : null;
  const reviewCount = reviews.length;
  bookingParams.set("rating", avgRating || "0");
  const bookingHref = `/booking?${bookingParams.toString()}`;

  const featuredAmenitiesIcons: Record<string, LucideIcon> = {
    WiFi: Wifi,
    TV: Tv,
    "Air Conditioning": Wind,
    "Mountain View": Mountain,
    "Coffee Maker": Coffee,
    "Free Parking": Shield,
  };

  // Navigation handlers for main image
  const prevImage = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedImage((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  }, [galleryImages.length, setSelectedImage]);

  const nextImage = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedImage((prev) => (prev + 1) % galleryImages.length);
  }, [galleryImages.length, setSelectedImage]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        setSelectedImage((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      } else if (e.key === "ArrowRight") {
        setSelectedImage((prev) => (prev + 1) % galleryImages.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, galleryImages.length]);

  return (
    <div className="page-shell still-room-detail min-h-screen pb-10 md:pb-16 overflow-x-clip" data-sola-screen="room-detail">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-8 md:py-12 space-y-12 md:space-y-16 w-full">
        <header className="still-room-detail-heading page-top">
          <div>
            <p className="eyebrow">ROOM COLLECTION / DETAIL</p>
            <h1>A closer look<br />at the <em>stay.</em></h1>
            <p>{room.description?.trim() || "Explore the room, review its included features and check the property availability calendar before choosing your stay dates."}</p>
          </div>
          <span className="still-room-detail-index">ACCOMMODATION / {room.roomType || "ROOM"}</span>
        </header>
        {/* ───── GALLERY + INFO GRID ───── */}
        <div className="still-room-detail-layout room-detail-grid grid lg:grid-cols-5 gap-6 md:gap-8 w-full">
          {/* LEFT: Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="still-room-detail-gallery room-gallery-main lg:col-span-3 space-y-4 w-full min-w-0"
          >
            <div
              className="relative w-full h-[240px] sm:h-[320px] md:h-[450px] rounded-2xl overflow-hidden shadow-2xl border border-white/60 cursor-zoom-in group"
              onClick={() => setLightboxOpen(true)}
            >
              {/* AnimatePresence for smooth crossfade */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedImage}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={galleryImages[selectedImage]}
                    alt={room.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    priority
                    quality={90}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 50vw"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="absolute top-4 right-4 bg-white/60 backdrop-blur-sm p-2 rounded-full shadow"
              >
                <Maximize2 size={18} className="text-gray-700" />
              </motion.div>

              {/* Image navigation arrows (transparent) */}
              <button
                onClick={prevImage}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-black/30 hover:bg-black/50 text-white rounded-full p-2 backdrop-blur-sm transition"
                aria-label="Previous image"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-black/30 hover:bg-black/50 text-white rounded-full p-2 backdrop-blur-sm transition"
                aria-label="Next image"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Horizontal scrollable thumbnail row with hint */}
            <div className="room-thumbs relative group w-full overflow-hidden">
              <div
                className="flex overflow-x-auto gap-2 sm:gap-3 py-2 px-1 scrollbar-thin scrollbar-thumb-teal-200 scrollbar-track-transparent touch-pan-x"
                style={{ scrollbarWidth: "thin", WebkitOverflowScrolling: "touch" }}
              >
                {galleryImages.map((img, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                      selectedImage === idx
                        ? "border-teal-500 shadow-lg shadow-teal-100"
                        : "border-white/60 hover:border-teal-300"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${room.name} ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 64px, (max-width: 768px) 80px, 96px"
                      quality={80}
                      loading="lazy"
                    />
                    {idx === 0 && (
                      <span className="absolute top-1 left-1 bg-teal-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                        Main
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>
              {/* Scroll hint - visible on mobile/touch devices */}
              <div className="sm:hidden absolute right-0 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm rounded-full p-1 shadow-md pointer-events-none">
                <ChevronRight size={18} className="text-teal-600" />
              </div>
            </div>
          </motion.div>

          {/* RIGHT: Room Info Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="still-room-detail-panel detail-panel panel lg:col-span-2 bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl p-5 sm:p-6 md:p-8 shadow-xl flex flex-col w-full min-w-0"
          >
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {room.isNew && (
                <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                  <Sparkles size={12} /> New
                </span>
              )}
              {room.isFeatured && (
                <span className="bg-yellow-100 text-yellow-700 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                  <Star size={12} /> Featured
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-800 leading-tight">
              {room.name}
            </h2>
            {avgRating && (
              <div className="flex items-center gap-2 mt-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={16}
                      className={
                        star <= Math.round(Number(avgRating))
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-500">
                  {avgRating} ({reviewCount} review{reviewCount !== 1 ? "s" : ""})
                </span>
              </div>
            )}
            <div className="mt-4 flex items-baseline gap-2">
              <div className="flex flex-wrap items-baseline gap-2"><p className="text-3xl sm:text-4xl font-bold text-teal-600">{formattedPrice}</p>{discountPercent > 0 && <p className="text-sm font-medium text-slate-400 line-through">{originalPrice}</p>}</div>
              <span className="text-base sm:text-lg text-gray-400 font-normal">/ night</span>
              {room.discount && room.discount > 0 && (
                <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full ml-2">
                  {room.discount}% OFF
                </span>
              )}
            </div>

            {/* Description with preserved formatting and Read More */}
            <div className="mt-5">
              <div
                ref={descriptionRef}
                className="relative overflow-hidden"
                style={{ maxHeight: "6rem" }}
              >
                <p className="text-gray-600 leading-relaxed whitespace-pre-line text-sm sm:text-base">
                  {room.description}
                </p>
                {isDescriptionLong && (
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white/80 to-transparent pointer-events-none" />
                )}
              </div>
              {isDescriptionLong && (
                <button
                  onClick={() => setReadMoreOpen(true)}
                  className="mt-2 text-teal-600 hover:text-teal-800 text-sm font-semibold flex items-center gap-1"
                >
                  Read More <ChevronRight size={16} />
                </button>
              )}
            </div>

            <div className="spec-grid mt-6 grid grid-cols-2 gap-2 sm:gap-3">
              {room.capacity && (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700 bg-teal-50/50 rounded-xl p-2.5 sm:p-3">
                  <Users size={16} className="text-teal-600 flex-shrink-0" />
                  <span>Up to {room.capacity} guests</span>
                </div>
              )}
              {room.bedType && (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700 bg-teal-50/50 rounded-xl p-2.5 sm:p-3">
                  <BedDouble size={16} className="text-teal-600 flex-shrink-0" />
                  <span>{room.bedType}</span>
                </div>
              )}
              {room.size && (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700 bg-teal-50/50 rounded-xl p-2.5 sm:p-3">
                  <Ruler size={16} className="text-teal-600 flex-shrink-0" />
                  <span>{room.size} sq. ft.</span>
                </div>
              )}
              {room.roomType && (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700 bg-teal-50/50 rounded-xl p-2.5 sm:p-3">
                  <Info size={16} className="text-teal-600 flex-shrink-0" />
                  <span>{room.roomType}</span>
                </div>
              )}
            </div>

            {room.amenities && room.amenities.length > 0 && (
              <div className="amenity-list mt-6">
                <h3 className="font-semibold text-gray-800 mb-3 text-sm sm:text-base">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {room.amenities.map((a) => {
                    const Icon = featuredAmenitiesIcons[a] || Check;
                    return (
                      <motion.span
                        key={a}
                        whileHover={{ scale: 1.05 }}
                        className="inline-flex items-center gap-1.5 bg-white/80 border border-gray-200 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium text-gray-700"
                      >
                        <Icon size={14} className="text-teal-600" /> {a}
                      </motion.span>
                    );
                  })}
                </div>
              </div>
            )}

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-auto pt-4 sm:pt-6 w-full"
            >
              <Link
                href={bookingHref}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white py-3.5 sm:py-4 rounded-2xl font-bold text-base sm:text-lg shadow-lg hover:shadow-xl transition-all min-h-[48px] whitespace-nowrap"
              >
                Book Now <ChevronRight size={20} />
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* ───── AVAILABILITY + 3D VIEWER ───── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
          className="still-room-detail-support-grid admin-grid grid lg:grid-cols-2 gap-6 md:gap-8 w-full"
        >
          <div className="flex flex-col w-full min-w-0">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4 md:mb-6 flex items-center gap-2">
              <CalendarDays className="text-teal-600" /> Availability
            </h2>
            <BookedCalendar bookings={upcomingBookings} timezone={propertyTimezone} />
          </div>

          <div className="flex flex-col w-full min-w-0">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4 md:mb-6 flex items-center gap-2">
              <Box className="text-teal-600" /> Interactive 3D concept
            </h2>
            <p className="mb-3 max-w-xl text-xs leading-relaxed text-[var(--st-muted-ink)]">
              Illustrative sample bedroom model. It is not a room-specific replica of this property listing.
            </p>
            <div className="still-room-detail-viewer relative flex-1 min-h-[300px] sm:min-h-[400px] rounded-3xl overflow-hidden border border-white/60 shadow-2xl bg-gradient-to-br from-teal-50/30 to-white group">
              <Suspense fallback={<ThreeDPlaceholder />}>
                <Room3DViewer />
              </Suspense>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-gray-500 bg-white/70 backdrop-blur-md px-4 py-1.5 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Drag to rotate • Scroll to zoom
              </div>
            </div>
          </div>
        </motion.div>

        {/* ───── REVIEWS ───── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="still-room-detail-reviews panel bg-white/50 backdrop-blur-xl border border-white/80 rounded-3xl p-5 sm:p-8 shadow-xl w-full"
        >
          <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-6 md:mb-8 flex items-center gap-2">
            <Star className="text-yellow-500 fill-yellow-400" /> Guest Reviews
            {reviewCount > 0 && (
              <span className="text-sm font-normal text-gray-500">({reviewCount})</span>
            )}
          </h2>

          {reviews.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Coffee size={32} className="mx-auto mb-3 text-gray-300" />
              <p>No reviews yet. Be the first to share your experience!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4 md:gap-5">
              {reviews.map((rev) => (
                <motion.div
                  key={rev._id}
                  whileHover={{ y: -3 }}
                  className="bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-4 sm:p-5 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-sm">
                      {rev.user?.name?.charAt(0) || "G"}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">
                        {rev.user?.name || "Guest"}
                      </p>
                      <div className="flex gap-0.5 mt-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={
                              i < rev.rating
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-300"
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <span className="ml-auto text-xs text-gray-400">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed italic">
                    “{rev.comment}”
                  </p>
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-8 sm:mt-10">
            <ReviewForm roomId={room._id} />
          </div>
        </motion.div>
      </div>

      {/* LIGHTBOX */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative max-w-[95vw] max-h-[95vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={galleryImages[selectedImage]}
                  alt={room.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                  className="max-w-full max-h-[90vh] w-auto h-auto object-contain rounded-lg"
                  loading="lazy"
                />
              </AnimatePresence>

              {/* Left/Right arrow buttons inside lightbox */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full p-2 sm:p-3 text-white transition z-10"
                aria-label="Previous image"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full p-2 sm:p-3 text-white transition z-10"
                aria-label="Next image"
              >
                <ChevronRight size={24} />
              </button>

              <button
                onClick={() => setLightboxOpen(false)}
                className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full p-2 text-white transition"
              >
                <X size={24} />
              </button>

              {/* Image counter */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white text-sm px-4 py-1.5 rounded-full">
                {selectedImage + 1} / {galleryImages.length}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* READ MORE DESCRIPTION MODAL */}
      <AnimatePresence>
        {readMoreOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setReadMoreOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-gray-800">Room Description</h3>
                <button
                  onClick={() => setReadMoreOpen(false)}
                  className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition"
                >
                  <X size={24} />
                </button>
              </div>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {room.description}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}