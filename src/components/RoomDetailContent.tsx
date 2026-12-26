"use client";

import "./RoomDetailContent.global.css";
import { useState, useMemo, Suspense, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import ReviewForm from "@/components/ReviewForm";
import Room3DViewer from "@/components/Room3DViewer";
import { trackViewItem } from "@/lib/ga4";
import { formatCurrency } from "@/lib/formatCurrency";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";
import styles from "./RoomDetailContent.module.css";
import { getPropertyDateKey } from "@/lib/propertyTime";
import {
  Star, Check, ChevronRight, ChevronLeft,
  Users, BedDouble, Ruler, Wifi, Tv, Wind, Mountain, Coffee,
  Shield, Maximize2, CalendarDays, Sparkles, Info, X, Box, Clock3, MapPin, Phone,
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
  view?: string;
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
    <div className="still-booked-calendar h-full flex flex-col" aria-label="Room availability calendar">
      <div className="still-booked-calendar-header flex items-center justify-between mb-3 sm:mb-4">
        <button type="button" onClick={prevMonth} className="still-booked-calendar-nav" aria-label="Previous month">
          <ChevronLeft size={18} />
        </button>
        <h4 className="still-booked-calendar-title">
          {viewDate.toLocaleString("default", { month: "long", year: "numeric", timeZone: "UTC" })}
        </h4>
        <button type="button" onClick={nextMonth} className="still-booked-calendar-nav" aria-label="Next month">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="still-booked-calendar-grid grid grid-cols-7 gap-0.5 sm:gap-1 text-center flex-1">
        {dayNames.map((d) => (
          <div key={d} className="still-booked-calendar-day-name">{d}</div>
        ))}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isBooked = bookedDates.has(dateStr);
          const todayClass = isToday(day) ? "is-today" : "";
          return (
            <div
              key={day}
              className={`still-booked-calendar-day ${isBooked ? "is-booked" : "is-available"} ${todayClass}`}
              title={isBooked ? "Booked" : "Available"} aria-label={dateStr + ": " + (isBooked ? "booked" : "available")}
            >
              {day}
              {isBooked && (
                <span className="still-booked-calendar-dot" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>
      <div className="still-booked-calendar-legend flex flex-wrap items-center gap-3 sm:gap-4 mt-3 sm:mt-4">
        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="is-booked" aria-hidden="true" /> Booked
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="is-available" aria-hidden="true" /> Available
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="is-today" aria-hidden="true" /> Today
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
  propertyDetails,
}: {
  room: RoomData;
  reviews: ReviewData[];
  upcomingBookings: BookingData[];
  propertyTimezone?: string;
  propertyCurrency?: string;
  staySearch?: { checkIn?: string; checkOut?: string; guests?: string };
  propertyDetails?: { checkInTime?: string; checkOutTime?: string; arrivalInstructions?: string; cancellationPolicy?: string; address?: string; contactPhone?: string };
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
    <div className={`${styles.page} page-shell still-room-detail min-h-screen pb-10 md:pb-16`} data-sola-screen="room-detail">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-8 md:py-12 space-y-12 md:space-y-16 w-full">
        <header className="still-room-detail-heading page-top">
          <div>
            <p className="eyebrow">ROOM COLLECTION / DETAIL</p>
            <h1>A closer look<br />at the <em>stay.</em></h1>
            <p>Explore the photos, room specifications, amenities and live availability for {room.name} before choosing your stay dates.</p>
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
            className="still-room-detail-gallery room-gallery-main space-y-4 w-full min-w-0"
          >
            <div
              className="still-room-detail-image-stage relative w-full h-[240px] sm:h-[320px] md:h-[450px] rounded-2xl overflow-hidden group" role="group" aria-label={room.name + " photo gallery"}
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
                    className="object-contain object-center transition-opacity duration-300"
                    priority
                    quality={90}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 50vw"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
              <motion.button type="button" whileHover={{ scale: 1.08 }} onClick={() => setLightboxOpen(true)} className="still-room-detail-zoom absolute top-4 right-4" aria-label="Open full-size room photos">
                <Maximize2 size={18} aria-hidden="true" />
              </motion.button>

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
                className="still-room-detail-thumbnails flex overflow-x-auto gap-2 sm:gap-3 py-2 px-1 touch-pan-x"
                style={{ scrollbarWidth: "thin", WebkitOverflowScrolling: "touch" }}
              >
                {galleryImages.map((img, idx) => (
                  <motion.button key={idx} type="button" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} onClick={() => setSelectedImage(idx)} aria-label={"Show room photo " + (idx + 1)} aria-pressed={selectedImage === idx} className="still-room-detail-thumbnail relative flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl overflow-hidden"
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
                      <span className="still-room-detail-main-tag absolute top-1 left-1">
                        Main
                      </span>
                    )}
                  </motion.button>
                ))}
              </div>
              {/* Scroll hint - visible on mobile/touch devices */}
              <div className="still-room-detail-thumbs-hint sm:hidden absolute right-0 top-1/2 -translate-y-1/2 p-1 pointer-events-none" aria-hidden="true">
                <ChevronRight size={18} />
              </div>
            </div>
            <section className="still-room-detail-description panel">
              <p className="eyebrow">ROOM DESCRIPTION</p>
              <h2 className="still-room-detail-description-heading">A space to settle in.</h2>
              <div
                ref={descriptionRef}
                className="relative overflow-hidden"
                style={{ maxHeight: "6rem" }}
              >
                <p className="still-room-detail-description-copy">
                  {room.description}
                </p>
                {isDescriptionLong && (
                  <div className="still-room-description-fade absolute bottom-0 left-0 right-0 h-8 pointer-events-none" />
                )}
              </div>
              {isDescriptionLong && (
                <button
                  onClick={() => setReadMoreOpen(true)}
                  className="still-room-description-more mt-2 flex items-center gap-1"
                >
                  Read More <ChevronRight size={16} />
                </button>
              )}
            </section>


            {room.amenities && room.amenities.length > 0 && (
              <div className="still-room-detail-amenities amenity-list mt-6">
                <h3 className="still-room-detail-amenities-heading">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {room.amenities.map((a) => {
                    const Icon = featuredAmenitiesIcons[a] || Check;
                    return (
                      <motion.span
                        key={a}
                        whileHover={{ scale: 1.05 }}
                        className="still-room-detail-amenity"
                      >
                        <Icon size={14} aria-hidden="true" /> {a}
                      </motion.span>
                    );
                  })}
                </div>
              </div>
            )}

          </motion.div>

          {/* RIGHT: Room Info Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="still-room-detail-panel detail-panel panel still-room-detail-summary flex flex-col w-full min-w-0"
          >
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {room.isNew && (
                <span className="still-room-detail-badge is-new">
                  <Sparkles size={12} /> New
                </span>
              )}
              {room.isFeatured && (
                <span className="still-room-detail-badge is-featured">
                  <Star size={12} /> Featured
                </span>
              )}
            </div>
            <h2 className="still-room-detail-name">
              {room.name}
            </h2>
            {avgRating && (
              <div className="still-room-detail-rating flex items-center gap-2 mt-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={16}
                      className={
                        star <= Math.round(Number(avgRating))
                          ? "still-room-detail-star is-active"
                          : "still-room-detail-star"
                      }
                    />
                  ))}
                </div>
                <span className="still-room-detail-rating-copy">
                  {avgRating} ({reviewCount} review{reviewCount !== 1 ? "s" : ""})
                </span>
              </div>
            )}
            <div className="still-room-detail-rate-row mt-4 flex items-baseline gap-2">
              <div className="flex flex-wrap items-baseline gap-2"><p className="still-room-detail-price">{formattedPrice}</p>{discountPercent > 0 && <p className="still-room-detail-original-price">{originalPrice}</p>}</div>
              <span className="still-room-detail-price-unit">/ night</span>
              {room.discount && room.discount > 0 && (
                <span className="still-room-detail-discount ml-2">
                  {room.discount}% OFF
                </span>
              )}
            </div>

            <div className="still-room-detail-spec-grid spec-grid mt-6">
              {room.capacity && (
                <div className="still-room-detail-spec">
                  <Users size={16} className="still-room-detail-spec-icon" />
                  <span>Up to {room.capacity} guests</span>
                </div>
              )}
              {room.bedType && (
                <div className="still-room-detail-spec">
                  <BedDouble size={16} className="still-room-detail-spec-icon" />
                  <span>{room.bedType}</span>
                </div>
              )}
              {room.size && (
                <div className="still-room-detail-spec">
                  <Ruler size={16} className="still-room-detail-spec-icon" />
                  <span>{room.size}{/sq\.?\s*ft|m²|m2/i.test(room.size) ? "" : " sq. ft."}</span>
                </div>
              )}
              {room.roomType && (
                <div className="still-room-detail-spec">
                  <Info size={16} className="still-room-detail-spec-icon" />
                  <span>{room.roomType}</span>
                </div>
              )}
              {room.view && (
                <div className="still-room-detail-spec">
                  <Mountain size={16} className="still-room-detail-spec-icon" />
                  <span>{room.view}</span>
                </div>
              )}
            </div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-auto pt-4 sm:pt-6 w-full"
            >
              <Link
                href={bookingHref}
                className="still-room-detail-book-cta w-full flex items-center justify-center gap-2 min-h-[48px] whitespace-nowrap"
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
            <h2 className="still-room-detail-support-heading flex items-center gap-2">
              <CalendarDays aria-hidden="true" /> Availability
            </h2>
            <BookedCalendar bookings={upcomingBookings} timezone={propertyTimezone} />
          </div>

          <div className="flex flex-col w-full min-w-0">
            <h2 className="still-room-detail-support-heading flex items-center gap-2">
              <Box aria-hidden="true" /> Interactive 3D concept
            </h2>
            <p className="mb-3 max-w-xl text-xs leading-relaxed text-[var(--st-muted-ink)]">
              Illustrative sample bedroom model. It is not a room-specific replica of this property listing.
            </p>
            <div className="still-room-detail-viewer relative flex-1 min-h-[300px] sm:min-h-[400px] rounded-3xl overflow-hidden group">
              <Suspense fallback={<ThreeDPlaceholder />}>
                <Room3DViewer />
              </Suspense>
              <div className="still-room-detail-viewer-hint absolute bottom-4 left-1/2 -translate-x-1/2">
                Drag to rotate • Scroll to zoom
              </div>
            </div>
          </div>
        </motion.div>

        {/* ───── ARRIVAL + PROPERTY INFORMATION ───── */}
        <section className="still-room-detail-stay-info" aria-labelledby="stay-info-heading">
          <div className="still-room-detail-stay-info-heading">
            <p className="eyebrow">PLAN YOUR ARRIVAL</p>
            <h2 id="stay-info-heading">The details of your stay.</h2>
            <p>Know what to expect before you send your reservation request.</p>
          </div>
          <div className="still-room-detail-stay-info-grid">
            <article className="still-room-detail-stay-info-card">
              <Clock3 size={19} aria-hidden="true" />
              <div><h3>Arrival & departure</h3><p>Check-in from <strong>{propertyDetails?.checkInTime || "15:00"}</strong></p><p>Check-out by <strong>{propertyDetails?.checkOutTime || "11:00"}</strong></p></div>
            </article>
            {propertyDetails?.cancellationPolicy && <article className="still-room-detail-stay-info-card">
              <Shield size={19} aria-hidden="true" />
              <div><h3>Cancellation</h3><p>{propertyDetails.cancellationPolicy}</p></div>
            </article>}
            {propertyDetails?.arrivalInstructions && <article className="still-room-detail-stay-info-card">
              <Info size={19} aria-hidden="true" />
              <div><h3>Before you arrive</h3><p>{propertyDetails.arrivalInstructions}</p></div>
            </article>}
            {propertyDetails?.address && <article className="still-room-detail-stay-info-card">
              <MapPin size={19} aria-hidden="true" />
              <div><h3>Property location</h3><p>{propertyDetails.address}</p>{propertyDetails.contactPhone && <a href={"tel:" + propertyDetails.contactPhone.replace(/[^+\d]/g, "")}><Phone size={13} aria-hidden="true" /> {propertyDetails.contactPhone}</a>}</div>
            </article>}
          </div>
        </section>

        {/* ───── REVIEWS ───── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="still-room-detail-reviews panel w-full"
        >
          <h2 className="still-room-detail-reviews-heading flex items-center gap-2">
            <Star className="still-room-detail-review-icon" aria-hidden="true" /> Guest Reviews
            {reviewCount > 0 && (
              <span className="still-room-detail-review-count">({reviewCount})</span>
            )}
          </h2>

          {reviews.length === 0 ? (
            <div className="still-room-detail-reviews-empty">
              <Coffee size={32} className="still-room-detail-empty-icon" aria-hidden="true" />
              <p>No reviews yet. Be the first to share your experience!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4 md:gap-5">
              {reviews.map((rev) => (
                <motion.div
                  key={rev._id}
                  whileHover={{ y: -3 }}
                  className="still-room-detail-review-card"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="still-room-detail-review-avatar">
                      {rev.user?.name?.charAt(0) || "G"}
                    </div>
                    <div>
                      <p className="still-room-detail-review-author">
                        {rev.user?.name || "Guest"}
                      </p>
                      <div className="flex gap-0.5 mt-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={
                              i < rev.rating
                                ? "still-room-detail-star is-active"
                                : "still-room-detail-star"
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <span className="still-room-detail-review-date ml-auto">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <p className="still-room-detail-review-copy">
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
                className="still-room-lightbox-close absolute top-4 right-4"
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
              className="still-room-description-modal max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="still-room-description-modal-title">Room description</h3>
                <button
                  onClick={() => setReadMoreOpen(false)}
                  className="still-room-description-modal-close"
                >
                  <X size={24} />
                </button>
              </div>
              <p className="still-room-description-modal-copy">
                {room.description}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}