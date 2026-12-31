"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import ReviewForm from "@/components/ReviewForm";
const Room3DViewer = dynamic(() => import("@/components/Room3DViewer"), {
  ssr: false,
  loading: () => <ThreeDPlaceholder />,
});
import { trackViewItem } from "@/lib/ga4";
import { formatCurrency } from "@/lib/formatCurrency";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";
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
  if (!Number.isFinite(d.getTime())) return "Date unavailable";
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
  reviewsUnavailable = false,
  upcomingBookings,
  propertyTimezone = "UTC",
  propertyCurrency = "USD",
  staySearch,
  propertyDetails,
}: {
  room: RoomData;
  reviews: ReviewData[];
  reviewsUnavailable?: boolean;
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
  const viewerHostRef = useRef<HTMLDivElement>(null);
  const [viewerActivated, setViewerActivated] = useState(false);

  useEffect(() => {
    if (viewerActivated) return;
    const node = viewerHostRef.current;
    if (!node) return;
    const Observer = Reflect.get(window, "IntersectionObserver") as
      | typeof IntersectionObserver
      | undefined;
    if (!Observer) {
      // Defer the legacy-browser fallback until after the effect has returned.
      const frame = window.requestAnimationFrame(() => setViewerActivated(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const observer = new Observer(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setViewerActivated(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px", threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [viewerActivated]);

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
    <>
      <style jsx global>{`.still-room-detail{
  background:var(--st-warm-paper)!important;
  color:var(--st-forest-ink)!important;
  width:100%;
  min-width:0;
  
}
.still-room-detail > :first-child{ min-width:0; }
.still-room-detail .max-w-7xl{ width:min(100% - 40px, 1240px); max-width:1240px; }
.still-room-detail :where(.bg-white,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90){ background:var(--st-soft-surface)!important; border-color:var(--st-line)!important; }
.still-room-detail :where(.text-gray-900,.text-gray-800,.text-gray-700){ color:var(--st-forest-ink)!important; }
.still-room-detail :where(.text-gray-600,.text-gray-500){ color:var(--st-muted-ink)!important; }
.still-room-detail :where(.bg-teal-50,.bg-teal-50\\/50,.bg-teal-100){ background:var(--st-paper-muted)!important; }
html[data-theme="dark"] .still-room-detail :where(.bg-white,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90){ background:var(--st-soft-surface)!important; color:var(--st-forest-ink)!important; border-color:var(--st-line)!important; }
html[data-theme="dark"] .still-room-detail :where(.text-gray-900,.text-gray-800,.text-gray-700){ color:var(--st-forest-ink)!important; }
html[data-theme="dark"] .still-room-detail :where(.bg-teal-50,.bg-teal-50\\/50,.bg-teal-100){ background:var(--st-paper-muted)!important; }
@media(max-width:640px){.still-room-detail .max-w-7xl{ width:calc(100% - 32px); padding-inline:0; }}
.still-room-detail-layout{ grid-template-columns:minmax(0,1.18fr) minmax(340px,.82fr)!important; align-items:start; gap:clamp(18px,2.5vw,34px)!important; }
.still-room-detail-layout > .still-room-detail-gallery,.still-room-detail-layout > .still-room-detail-panel{ grid-column:auto!important; min-width:0; }
.still-room-detail-gallery > :first-child{ border-radius:4px 4px 92px 4px!important; border-color:var(--st-line)!important; box-shadow:none!important; }
.still-room-detail-gallery > div:nth-child(2) > div{ scrollbar-width:thin; scrollbar-color:var(--st-moss-mineral) transparent; }
.still-room-detail-gallery > div:nth-child(2) > div > div{ border-color:var(--st-line)!important; border-radius:12px!important; }
.still-room-detail-gallery > div:nth-child(2) > div > div.border-teal-500{ border-color:var(--st-clay-coral)!important; }
.still-room-detail-panel{ position:sticky; top:92px; border:1px solid var(--st-line)!important; border-radius:18px!important; background:var(--st-soft-surface)!important; box-shadow:var(--st-shadow)!important; backdrop-filter:none!important; }
.still-room-detail-panel h1{ font:400 clamp(30px,3.2vw,44px)/1 var(--st-serif)!important; letter-spacing:-.045em; color:var(--st-forest-ink)!important; }
.still-room-detail-panel :where(.text-teal-600,.text-teal-700,.text-teal-800){ color:var(--st-clay-coral)!important; }
.still-room-detail-panel :where(.bg-teal-50,.bg-teal-50\\/50,.bg-teal-100,.bg-white\\/80){ background:var(--st-paper-muted)!important; }
.still-room-detail-panel :where(.border-white\\/80,.border-white\\/60,.border-gray-200){ border-color:var(--st-line)!important; }
.still-room-detail-panel :where(.bg-gradient-to-r.from-teal-600){ background:var(--st-deep-forest)!important; color:#F0F0E7!important; }
.still-room-detail-panel > div:last-child a{ border-radius:999px!important; }
.still-room-detail-support-grid > div,.still-room-detail-reviews{ min-width:0; border:1px solid var(--st-line)!important; border-radius:18px!important; background:var(--st-soft-surface)!important; box-shadow:none!important; }
.still-room-detail-support-grid h2,.still-room-detail-reviews h2{ font:400 clamp(24px,3vw,34px)/1.05 var(--st-serif)!important; color:var(--st-forest-ink)!important; }
.still-room-detail-support-grid :where(.text-gray-400,.text-gray-500,.text-gray-600,.text-gray-700){ color:var(--st-muted-ink)!important; }
.still-room-detail-support-grid :where(.bg-white\\/80,.bg-white\\/70,.bg-teal-50){ background:var(--st-paper-muted)!important; }
.still-room-detail-viewer{ border-color:var(--st-line)!important; background:var(--st-paper-muted)!important; box-shadow:none!important; }
.still-room-detail-viewer > div:last-child{ background:var(--st-soft-surface)!important; color:var(--st-muted-ink)!important; }
html[data-theme="dark"] .still-room-detail-panel,html[data-theme="dark"] .still-room-detail-support-grid > div,html[data-theme="dark"] .still-room-detail-reviews{ background:var(--st-soft-surface)!important; color:var(--st-forest-ink)!important; }
html[data-theme="dark"] .still-room-detail-panel :where(.bg-white,.bg-white\\/80,.bg-teal-50,.bg-teal-50\\/50,.bg-teal-100),html[data-theme="dark"] .still-room-detail-support-grid :where(.bg-white,.bg-white\\/70,.bg-white\\/80,.bg-teal-50),html[data-theme="dark"] .still-room-detail-reviews :where(.bg-white,.bg-white\\/70){ background:var(--st-paper-muted)!important; }
html[data-theme="dark"] .still-room-detail-panel :where(.text-gray-900,.text-gray-800,.text-gray-700),html[data-theme="dark"] .still-room-detail-support-grid :where(.text-gray-900,.text-gray-800,.text-gray-700),html[data-theme="dark"] .still-room-detail-reviews :where(.text-gray-900,.text-gray-800,.text-gray-700){ color:var(--st-forest-ink)!important; }
@media(max-width:1023px){.still-room-detail-layout{ grid-template-columns:minmax(0,1fr)!important; }
.still-room-detail-panel{ position:static; }
.still-room-detail-gallery > :first-child{ border-bottom-right-radius:55px!important; }}
@media(max-width:640px){.still-room-detail > .max-w-7xl{ width:calc(100% - 24px); padding-inline:0; }
.still-room-detail-layout{ gap:16px!important; }
.still-room-detail-gallery > :first-child{ height:clamp(230px,74vw,340px)!important; border-bottom-right-radius:38px!important; }
.still-room-detail-panel{ padding:19px!important; }
.still-room-detail-panel :where(.grid-cols-2){ grid-template-columns:repeat(2,minmax(0,1fr)); }
.still-room-detail-support-grid{ grid-template-columns:minmax(0,1fr)!important; gap:18px!important; }
.still-room-detail-reviews{ padding:19px!important; }}
.still-room-detail-not-found{ display:grid; min-height:75svh; place-items:center; padding:clamp(36px,8vw,90px) 20px; background:var(--st-warm-paper); color:var(--st-forest-ink); }
.still-room-detail-not-found-card{ width:min(660px,100%); padding:clamp(28px,6vw,58px); border:1px solid var(--st-line); border-radius:20px; background:var(--st-soft-surface); box-shadow:var(--st-shadow); }
.still-room-detail-not-found-card>span{ color:var(--st-clay-coral); font:9px var(--st-mono); letter-spacing:.16em; }
.still-room-detail-not-found-code{ margin:28px 0 8px; color:var(--st-moss-mineral); font:400 clamp(50px,9vw,86px)/.85 var(--st-serif); letter-spacing:-.06em; }
.still-room-detail-not-found-card h1{ font:400 clamp(30px,5vw,48px)/1 var(--st-serif); letter-spacing:-.04em; color:var(--st-forest-ink); }
.still-room-detail-not-found-card>p:not(.still-room-detail-not-found-code){ max-width:480px; margin-top:14px; color:var(--st-muted-ink); font-size:13px; line-height:1.85; }
.still-room-detail-not-found-card>a{ display:inline-flex; align-items:center; gap:10px; min-height:46px; margin-top:26px; padding:0 18px; border-radius:999px; background:var(--st-deep-forest); color:#F0F0E7!important; font:9px var(--st-mono); letter-spacing:.1em; }
.still-room-detail .still-room-3d-loading{ border:1px solid var(--st-line)!important; background:var(--st-soft-surface)!important; box-shadow:none!important; color:var(--st-forest-ink)!important; }
.still-room-detail .still-room-3d-loading :where(.text-gray-600,.text-gray-500){ color:var(--st-muted-ink)!important; }
.still-room-detail .still-room-3d-loading :where(.border-teal-300){ border-color:var(--st-line)!important; }
.still-room-detail .still-room-3d-loading :where(.border-t-teal-600){ border-top-color:var(--st-clay-coral)!important; }
.still-room-detail .still-room-3d-loading :where(.bg-gray-200){ background:var(--st-paper-muted)!important; }
.still-room-detail .still-room-3d-loading :where(.bg-gradient-to-r.from-teal-500){ background:var(--st-clay-coral)!important; }
.still-room-detail .still-room-3d-error{ border:1px solid var(--st-line); border-radius:18px; background:var(--st-soft-surface)!important; color:var(--st-forest-ink); }
.still-room-detail .still-room-3d-error :where(.bg-red-100){ background:var(--st-paper-muted)!important; }
.still-room-detail .still-room-3d-error :where(.text-red-500,.text-gray-800,.text-gray-600){ color:var(--st-muted-ink)!important; }
html[data-theme="dark"] .still-room-detail .still-room-3d-error{ background:var(--st-soft-surface)!important; color:var(--st-forest-ink)!important; }
.still-room-detail .room-detail-grid{ grid-template-columns:minmax(0,1.25fr) minmax(320px,.8fr); align-items:start; gap:24px; }
.still-room-detail .room-gallery-main{ position:relative; min-width:0; }
.still-room-detail .detail-panel{ position:sticky; top:calc(var(--header,86px) + 22px); border-radius:var(--radius-xl); }
.still-room-detail .spec-grid > div{ border:1px solid var(--border); border-radius:12px; background:var(--panel-2); }
.still-room-detail .amenity-list{ display:grid; gap:10px; }
@media(max-width:1023px){.still-room-detail .room-detail-grid{ grid-template-columns:minmax(0,1fr); }
.still-room-detail .detail-panel{ position:static; }}
@media(max-width:767px){.still-room-detail .room-detail-grid{ gap:16px; }}
.still-room-detail .room-detail-grid{
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(300px, .8fr);
  align-items: start;
  gap: clamp(18px, 2.5vw, 30px);
}
.still-room-detail .room-gallery-main,.still-room-detail .detail-panel{ min-width: 0; }
.still-room-detail .room-gallery-main img{ width: 100%; }
.still-room-detail .detail-panel{ position: sticky; top: calc(var(--header) + 18px); }
@media (max-width: 900px){.still-room-detail .room-detail-grid{ grid-template-columns: minmax(0, 1fr); }
.still-room-detail .detail-panel{ position: static; }}
@media (max-width: 767px){.still-room-detail .room-detail-grid{ gap: 16px; }
.still-room-detail .room-gallery-main > :first-child{ min-height: 240px; }}
.still-room-detail{width:100%;min-width:0}
.still-room-detail>.max-w-7xl{width:min(var(--max,1440px),calc(100% - 64px));max-width:var(--max,1440px);margin-inline:auto}
.still-room-detail .room-detail-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(320px,.72fr);gap:26px;align-items:start}
.still-room-detail .room-gallery-main{min-width:0}
.still-room-detail .room-gallery-main>.relative{height:auto!important;aspect-ratio:1.33;max-height:620px;border-radius:var(--radius-xl);border:1px solid var(--border)!important;box-shadow:var(--shadow-sm)!important}
.still-room-detail .still-room-detail-thumbnails-wrap button{flex:0 0 auto;border-color:var(--border)!important}
.still-room-detail .detail-panel{min-width:0;position:sticky;top:calc(var(--header,86px) + 20px);border-radius:var(--radius-xl)!important;padding:clamp(20px,2.5vw,34px)!important}
.still-room-detail .detail-panel h1{font:400 clamp(34px,4.1vw,54px)/.98 var(--display)!important;letter-spacing:-.055em;color:var(--text)!important}
.still-room-detail .detail-panel :where(.text-teal-600,.text-teal-700,.text-cyan-700){color:var(--coral)!important}
.still-room-detail .detail-panel :where(.bg-white,.bg-white\\/80,.bg-teal-50\\/50,.bg-blue-100,.bg-yellow-100){background:var(--panel-2)!important;color:var(--text)!important}
.still-room-detail .detail-panel :where(.text-gray-800,.text-gray-700,.text-gray-600,.text-gray-500){color:var(--sub)!important}
.still-room-detail .spec-grid>div{min-width:0;border:1px solid var(--border);border-radius:12px;background:var(--panel-2)}
.still-room-detail .still-room-detail-support-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
.still-room-detail .still-room-detail-support-grid>div{min-width:0}
.still-room-detail .still-room-detail-support-grid h2{font:400 clamp(25px,3vw,34px)/1.05 var(--display)!important;color:var(--text)!important}
.still-room-detail .still-room-detail-viewer{min-height:380px;border:1px solid var(--border)!important;background:var(--panel-2)!important}
.still-room-detail .still-room-detail-reviews{border:1px solid var(--border)!important;background:var(--panel)!important}
.still-room-detail .still-room-detail-reviews h2{color:var(--text)!important;font:400 clamp(27px,3.3vw,40px)/1.05 var(--display)!important}
.still-room-detail .still-room-detail-reviews :where(.bg-white,.bg-white\\/70,.bg-white\\/50,.bg-teal-100){background:var(--panel-2)!important;border-color:var(--border)!important}
.still-room-detail .still-room-detail-reviews :where(.text-gray-800,.text-gray-700,.text-gray-600,.text-gray-500){color:var(--sub)!important}
.still-room-detail .still-room-detail-reviews .text-yellow-500{color:var(--coral)!important}
@media(max-width:1180px){.still-room-detail .room-detail-grid{grid-template-columns:minmax(0,1.1fr) minmax(300px,.9fr)}}
@media(max-width:980px){.still-room-detail .room-detail-grid{grid-template-columns:minmax(0,1fr)}
.still-room-detail .detail-panel{position:static}
.still-room-detail .still-room-detail-support-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:767px){.still-room-detail>.max-w-7xl{width:calc(100% - 36px)}
.still-room-detail .room-detail-grid{gap:17px}
.still-room-detail .room-gallery-main>.relative{aspect-ratio:1.15}
.still-room-detail .still-room-detail-support-grid{grid-template-columns:minmax(0,1fr)}
.still-room-detail .still-room-detail-viewer{min-height:310px}}
.still-room-detail-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin:0 0 12px;padding:0 0 25px;border-bottom:1px solid var(--border)}
.still-room-detail-heading h1{margin:12px 0 10px;color:var(--text);font:400 clamp(46px,6vw,76px)/.93 var(--display);letter-spacing:-.06em}
.still-room-detail-heading h1 em{color:var(--coral);font-style:italic}
.still-room-detail-heading>div>p:last-child{max-width:590px;color:var(--sub);font-size:12px;line-height:1.85}
.still-room-detail-index{flex:none;color:var(--muted);font:8px var(--mono);letter-spacing:.13em;text-align:right}
.still-room-detail .detail-panel .room-rating,.still-room-detail .detail-panel .status{font-family:var(--mono)}
@media(max-width:767px){.still-room-detail-heading{align-items:flex-start;flex-direction:column;gap:8px}
.still-room-detail-index{text-align:left}}
.still-room-detail-heading h1{
  margin:12px 0 14px;
  color:var(--text);
  font:400 clamp(48px,6.3vw,82px)/.93 var(--display);
  letter-spacing:-.06em;
  text-wrap:balance;
}
.still-room-detail-heading h1 em{ color:var(--coral); font-style:italic; }
.still-room-detail-heading>div>p:last-child{ max-width:620px; color:var(--sub); font-size:13px; line-height:1.9; }
.still-room-detail .still-room-detail-layout,.still-room-detail .room-detail-grid{ display:grid;grid-template-columns:minmax(0,1.2fr) minmax(300px,.72fr);align-items:start;gap:25px; }
.still-room-detail .room-gallery-main{ min-width:0; }
.still-room-detail .room-gallery-main>.relative{ aspect-ratio:1.38;height:auto!important;min-height:300px;max-height:640px;border:1px solid var(--st-line);border-radius:24px;overflow:hidden; }
.still-room-detail .room-gallery-main img{ width:100%;height:100%;object-fit:cover; }
.still-room-detail .detail-panel{ position:sticky;top:calc(var(--header,86px) + 18px); }
.still-room-detail .detail-panel h1{ font:400 clamp(34px,4vw,56px)/.98 var(--st-serif)!important;letter-spacing:-.055em; }
.still-room-detail .still-room-detail-support-grid{ display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px; }
.still-room-detail .still-room-detail-reviews,.still-room-detail .still-room-detail-viewer{ border:1px solid var(--st-line);border-radius:22px;background:var(--st-soft-surface); }
@media(max-width:1100px){.still-room-detail .still-room-detail-layout,.still-room-detail .room-detail-grid{ grid-template-columns:minmax(0,1fr); }
.still-room-detail .detail-panel{ position:static; }}
@media(max-width:767px){.still-room-detail>.max-w-7xl,.still-room-detail .max-w-7xl{ width:calc(100% - 32px); }
.still-room-detail .still-room-detail-support-grid{ grid-template-columns:minmax(0,1fr); }
.still-room-detail .room-gallery-main>.relative{ min-height:230px;aspect-ratio:1.1; }}
@media (max-width: 1150px){.still-room-detail .still-room-detail-layout,.still-room-detail .room-detail-grid{ grid-template-columns:minmax(0,1fr); }
.still-room-detail .detail-panel{ position:static; }}
.still-room-detail .still-room-detail-heading{ align-items:end; }
.still-room-detail .still-room-detail-heading>div>p:last-child{
  max-width:58ch;
  color:var(--st-muted-ink);
  font-size:13px;
  line-height:1.75;
}
.still-room-detail .still-room-detail-image-stage{
  isolation:isolate;
  border:1px solid var(--st-line);
  border-radius:22px;
  background:var(--st-paper-muted);
  box-shadow:0 20px 52px rgba(23,33,27,.12);
}
.still-room-detail .still-room-detail-zoom{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border:1px solid rgba(241,239,230,.48);
  border-radius:50%;
  background:rgba(14,21,16,.55);
  color:#F1EFE6;
  backdrop-filter:blur(10px);
  transition:background .18s,transform .18s;
}
.still-room-detail .still-room-detail-zoom:hover{ background:rgba(14,21,16,.82); }
.still-room-detail .still-room-detail-thumbnails{ scrollbar-width:thin;scrollbar-color:var(--st-moss-mineral) transparent; }
.still-room-detail .still-room-detail-thumbnails::-webkit-scrollbar{ height:5px; }
.still-room-detail .still-room-detail-thumbnails::-webkit-scrollbar-track{ background:transparent; }
.still-room-detail .still-room-detail-thumbnails::-webkit-scrollbar-thumb{ border-radius:99px;background:var(--st-moss-mineral); }
.still-room-detail .still-room-detail-thumbnail{
  display:block;
  padding:0;
  border:2px solid var(--st-line);
  background:var(--st-paper-muted);
  box-shadow:none;
  transition:border-color .18s,box-shadow .18s,transform .18s;
}
.still-room-detail .still-room-detail-thumbnail[aria-pressed="true"]{
  border-color:var(--st-volt-citron);
  box-shadow:0 0 0 2px color-mix(in srgb,var(--st-volt-citron) 38%,transparent);
}
.still-room-detail .still-room-detail-thumbnail:focus-visible{ outline:2px solid var(--st-clay-coral);outline-offset:3px; }
.still-room-detail .still-room-detail-main-tag{
  border-radius:999px;
  padding:3px 7px;
  background:var(--st-volt-citron);
  color:var(--st-forest-ink);
  font:8px var(--st-mono);
  letter-spacing:.08em;
  text-transform:uppercase;
}
.still-room-detail .still-room-detail-thumbs-hint{
  border:1px solid var(--st-line);
  border-radius:50%;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 5px 18px rgba(23,33,27,.12);
}
.still-room-detail .still-room-detail-description{
  min-width:0;
  margin-top:4px;
  padding:clamp(18px,2.5vw,26px);
  border:1px solid var(--st-line);
  border-radius:20px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 10px 30px rgba(23,33,27,.045);
}
.still-room-detail .still-room-detail-description-heading{
  margin:7px 0 12px;
  color:var(--st-forest-ink);
  font:400 clamp(24px,3vw,32px)/1.08 var(--st-serif);
  letter-spacing:-.04em;
}
.still-room-detail .still-room-detail-description-copy{
  position:relative;
  overflow:hidden;
  color:var(--st-muted-ink);
  font-size:13px;
  line-height:1.78;
  white-space:pre-line;
}
.still-room-detail .still-room-description-fade{
  background:linear-gradient(to top,var(--st-soft-surface),transparent);
}
.still-room-detail .still-room-description-more{
  margin-top:12px;
  padding:7px 0;
  color:var(--st-forest-ink);
  font-size:10px;
  font-weight:700;
  letter-spacing:.08em;
  text-transform:uppercase;
  text-decoration:underline;
  text-decoration-color:var(--st-clay-coral);
  text-underline-offset:4px;
}
.still-room-detail .still-room-detail-amenities{
  padding:5px 0 0;
}
.still-room-detail .still-room-detail-amenities-heading{
  margin:0 0 12px;
  color:var(--st-forest-ink);
  font:400 23px/1.1 var(--st-serif);
}
.still-room-detail .still-room-detail-amenity{
  display:inline-flex;
  align-items:center;
  gap:7px;
  min-height:34px;
  padding:7px 11px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-soft-surface);
  color:var(--st-muted-ink);
  font-size:10px;
  font-weight:600;
}
.still-room-detail .still-room-detail-amenity svg{ flex:none;color:var(--st-clay-coral); }
.still-room-detail .still-room-detail-summary{
  position:sticky;
  top:calc(var(--header,86px) + 18px);
  gap:0;
  align-self:start;
  padding:clamp(20px,2.5vw,30px);
  border:1px solid var(--st-line);
  border-radius:22px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 14px 38px rgba(23,33,27,.07);
}
.still-room-detail .still-room-detail-badge{
  display:inline-flex;
  align-items:center;
  gap:6px;
  min-height:27px;
  padding:6px 10px;
  border:1px solid var(--st-line);
  border-radius:999px;
  font:8px/1 var(--st-mono);
  letter-spacing:.1em;
  text-transform:uppercase;
}
.still-room-detail .still-room-detail-badge.is-new{ background:var(--st-paper-muted);color:var(--st-forest-ink); }
.still-room-detail .still-room-detail-badge.is-featured{ border-color:color-mix(in srgb,var(--st-volt-citron) 65%,var(--st-line));background:color-mix(in srgb,var(--st-volt-citron) 20%,var(--st-soft-surface));color:var(--st-forest-ink); }
.still-room-detail .still-room-detail-name{
  margin:5px 0 0;
  color:var(--st-forest-ink);
  font:400 clamp(31px,3.5vw,43px)/1.02 var(--st-serif);
  letter-spacing:-.045em;
  overflow-wrap:anywhere;
}
.still-room-detail .still-room-detail-rating{ color:var(--st-muted-ink); }
.still-room-detail .still-room-detail-star{ width:15px;height:15px;flex:none;color:var(--st-moss-mineral); }
.still-room-detail .still-room-detail-star.is-active{ color:var(--st-clay-coral);fill:var(--st-clay-coral); }
.still-room-detail .still-room-detail-rating-copy{ color:var(--st-muted-ink);font-size:10px; }
.still-room-detail .still-room-detail-rate-row{ flex-wrap:wrap;align-items:baseline;gap:7px;margin-top:20px;padding-top:17px;border-top:1px solid var(--st-line); }
.still-room-detail .still-room-detail-price{
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(34px,3.6vw,43px)/1 var(--st-serif);
  letter-spacing:-.04em;
}
.still-room-detail .still-room-detail-original-price{ margin:0;color:var(--st-muted-ink);font-size:12px;text-decoration:line-through; }
.still-room-detail .still-room-detail-price-unit{ color:var(--st-muted-ink);font-size:11px; }
.still-room-detail .still-room-detail-discount{
  border:1px solid #E7B8A9;
  border-radius:999px;
  padding:5px 8px;
  background:#FBEEE9;
  color:#8A3829;
  font:8px var(--st-mono);
  letter-spacing:.06em;
}
.still-room-detail .still-room-detail-spec-grid{ display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:20px; }
.still-room-detail .still-room-detail-spec{
  display:flex;
  min-width:0;
  align-items:flex-start;
  gap:9px;
  padding:11px;
  border:1px solid var(--st-line);
  border-radius:12px;
  background:var(--st-paper-muted);
  color:var(--st-forest-ink);
  font-size:10px;
  line-height:1.5;
}
.still-room-detail .still-room-detail-spec-icon{ flex:none;margin-top:1px;color:var(--st-clay-coral); }
.still-room-detail .still-room-detail-spec span{ min-width:0;overflow-wrap:anywhere; }
.still-room-detail .still-room-detail-spec small{ display:block;margin-bottom:3px;color:var(--st-muted-ink);font:8px var(--st-mono);letter-spacing:.08em;text-transform:uppercase; }
.still-room-detail .still-room-detail-book-cta{
  margin-top:24px;
  padding:14px 18px;
  border:1px solid var(--st-volt-citron);
  border-radius:999px;
  background:var(--st-volt-citron);
  color:var(--st-forest-ink);
  font:700 10px/1.2 var(--st-mono);
  letter-spacing:.12em;
  text-transform:uppercase;
  box-shadow:none;
  transition:filter .18s,transform .18s;
}
.still-room-detail .still-room-detail-book-cta:hover{ filter:brightness(.97);transform:translateY(-1px); }
.still-room-detail .still-room-detail-support-heading{
  margin:0 0 16px;
  color:var(--st-forest-ink);
  font:400 clamp(25px,2.7vw,33px)/1.05 var(--st-serif);
  letter-spacing:-.04em;
}
.still-room-detail .still-room-detail-support-heading svg{ color:var(--st-clay-coral); }
.still-room-detail .still-room-detail-viewer{
  border:1px solid var(--st-line);
  background:var(--st-paper-muted);
  box-shadow:0 12px 32px rgba(23,33,27,.08);
}
.still-room-detail .still-room-detail-viewer-hint{
  max-width:calc(100% - 24px);
  padding:7px 12px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-soft-surface);
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.07em;
  white-space:nowrap;
}
.still-room-detail .still-room-detail-reviews{
  padding:clamp(20px,3vw,34px);
  border:1px solid var(--st-line);
  border-radius:22px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 12px 34px rgba(23,33,27,.055);
}
.still-room-detail .still-room-detail-reviews-heading{
  margin:0 0 22px;
  color:var(--st-forest-ink);
  font:400 clamp(26px,3vw,34px)/1.05 var(--st-serif);
}
.still-room-detail .still-room-detail-review-icon{ flex:none;color:var(--st-clay-coral); }
.still-room-detail .still-room-detail-review-count{ color:var(--st-muted-ink);font:10px var(--st-mono); }
.still-room-detail .still-room-detail-reviews-empty{ padding:42px 12px;text-align:center;color:var(--st-muted-ink);font-size:12px; }
.still-room-detail .still-room-detail-empty-icon{ display:block;margin:0 auto 12px;color:var(--st-moss-mineral); }
.still-room-detail .still-room-detail-review-card{
  min-width:0;
  padding:17px;
  border:1px solid var(--st-line);
  border-radius:16px;
  background:var(--st-paper-muted);
  box-shadow:none;
}
.still-room-detail .still-room-detail-review-avatar{
  display:grid;
  place-items:center;
  width:40px;
  height:40px;
  flex:none;
  border:1px solid var(--st-line);
  border-radius:50%;
  background:var(--st-deep-forest);
  color:var(--st-volt-citron);
  font:600 13px var(--st-mono);
}
.still-room-detail .still-room-detail-review-author{ margin:0;color:var(--st-forest-ink);font-size:11px;font-weight:700; }
.still-room-detail .still-room-detail-review-date{ color:var(--st-muted-ink);font:8px var(--st-mono); }
.still-room-detail .still-room-detail-review-copy{ margin:10px 0 0;color:var(--st-muted-ink);font-size:12px;line-height:1.7;font-style:italic;overflow-wrap:anywhere; }
.still-room-detail .still-room-description-modal{
  border:1px solid var(--st-line);
  border-radius:20px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 22px 58px rgba(0,0,0,.28);
}
.still-room-detail .still-room-description-modal-title{ margin:0;color:var(--st-forest-ink);font:400 28px/1.05 var(--st-serif); }
.still-room-detail .still-room-description-modal-close{ display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--st-line);border-radius:50%;background:var(--st-paper-muted);color:var(--st-forest-ink); }
.still-room-detail .still-room-description-modal-copy{ color:var(--st-muted-ink);font-size:13px;line-height:1.8;white-space:pre-line; }
.still-room-detail .still-room-lightbox-close{
  display:grid;
  place-items:center;
  width:44px;
  height:44px;
  border:1px solid rgba(241,239,230,.35);
  border-radius:50%;
  background:rgba(14,21,16,.5);
  color:#F1EFE6;
  backdrop-filter:blur(12px);
}
html[data-theme="dark"] .still-room-detail .still-room-detail-summary,html[data-theme="dark"] .still-room-detail .still-room-detail-description,html[data-theme="dark"] .still-room-detail .still-room-detail-reviews{ box-shadow:0 16px 38px rgba(0,0,0,.2); }
html[data-theme="dark"] .still-room-detail .still-room-description-fade{ background:linear-gradient(to top,var(--st-soft-surface),transparent); }
html[data-theme="dark"] .still-room-detail .still-room-detail-discount{ border-color:#624139;background:#2C1D19;color:#F1B9A8; }
html[data-theme="dark"] .still-room-detail .still-room-detail-review-avatar{ border-color:var(--st-line);background:#223129; }
@media (max-width:980px){.still-room-detail .still-room-detail-summary{ position:static; }}
@media (max-width:560px){.still-room-detail .still-room-detail-description{ padding:18px; }
.still-room-detail .still-room-detail-summary{ padding:18px; }
.still-room-detail .still-room-detail-support-heading{ margin-bottom:12px; }
.still-room-detail .still-booked-calendar{ padding:14px; }
.still-room-detail .still-room-detail-reviews{ padding:18px; }
.still-room-detail .still-room-detail-review-card{ padding:14px; }}
.still-room-detail>.max-w-7xl{width:calc(100% - (var(--st-ux-gutter)*2))!important;max-width:none!important;margin-inline:auto}
.still-room-detail{min-width:0;max-width:100%}
.still-room-detail>.max-w-7xl{padding-top:clamp(26px,4vw,60px)!important}
.still-room-detail .still-room-detail-heading h1{font-size:clamp(42px,5.5vw,82px)!important}
.still-room-detail .still-room-detail-layout,.still-room-detail .room-detail-grid{grid-template-columns:minmax(0,1.35fr) minmax(330px,.75fr)!important;gap:clamp(18px,2vw,36px)!important}
.still-room-detail .room-gallery-main>.relative{min-height:340px;max-height:760px;aspect-ratio:1.42;border-radius:24px!important}
.still-room-detail .detail-panel{top:calc(var(--header,86px) + 22px);border:1px solid var(--border)!important;background:var(--panel)!important;color:var(--text)!important;box-shadow:var(--shadow-sm)!important}
.still-room-detail .detail-panel :where(h1,h2,h3,strong){color:var(--text)!important}
.still-room-detail .detail-panel :where(p,small,li){color:var(--sub)!important}
.still-room-detail .still-booked-calendar{background:var(--panel)!important;color:var(--text)!important}
.still-room-detail .still-booked-calendar button{min-width:40px;min-height:40px}
.still-room-detail .still-room-detail-review-card,.still-room-detail .still-room-description-modal{background:var(--panel)!important;color:var(--text)!important;border:1px solid var(--border)}
@media(max-width:1100px){.still-room-detail .still-room-detail-layout,.still-room-detail .room-detail-grid{grid-template-columns:minmax(0,1fr)!important}
.still-room-detail .detail-panel{position:static}}
@media(max-width:767px){.still-room-detail .room-gallery-main>.relative{min-height:260px;aspect-ratio:1.16}}
@media(max-width:420px){.still-room-detail .room-gallery-main>.relative{min-height:230px}}
@media(min-width:1800px){.still-room-detail .still-room-detail-layout,.still-room-detail .room-detail-grid{grid-template-columns:minmax(0,1.45fr) minmax(420px,.72fr)!important}}
.still-room-detail-stay-info{display:grid;gap:22px;min-width:0;padding:clamp(20px,3vw,38px);border:1px solid var(--border);border-radius:22px;background:var(--panel);color:var(--text)}
.still-room-detail-stay-info-heading{max-width:720px}
.still-room-detail-stay-info-heading h2{margin:10px 0;color:var(--text);font:400 clamp(28px,3.4vw,44px)/1.04 var(--display);letter-spacing:-.04em}
.still-room-detail-stay-info-heading>p:last-child{margin:0;color:var(--sub);font-size:13px;line-height:1.75}
.still-room-detail-stay-info-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.still-room-detail-stay-info-card{display:flex;align-items:flex-start;gap:13px;min-width:0;padding:17px;border:1px solid var(--border);border-radius:15px;background:var(--panel-2)}
.still-room-detail-stay-info-card>svg{flex:0 0 19px;margin-top:2px;color:var(--coral)}
.still-room-detail-stay-info-card h3{margin:0 0 7px;color:var(--text);font-size:13px;font-weight:750}
.still-room-detail-stay-info-card p{margin:3px 0;color:var(--sub);font-size:12px;line-height:1.7;overflow-wrap:anywhere}
.still-room-detail-stay-info-card p strong{color:var(--text)}
.still-room-detail-stay-info-card a{display:inline-flex;align-items:center;gap:6px;margin-top:8px;color:var(--text);font-size:11px;font-weight:700}
@media(max-width:640px){.still-room-detail-stay-info-grid{grid-template-columns:minmax(0,1fr)}}
.still-public-main :where(.still-about-primary-link,.still-about-cta-button,.still-gallery-empty-link,.btn--volt,.still-room-detail-book-cta){background:#D9FB62!important;background-image:none!important;color:#17211B!important;border:1px solid #D9FB62!important;text-shadow:none!important;font-weight:750}
.still-public-main :where(.still-about-primary-link,.still-about-cta-button,.still-gallery-empty-link,.btn--volt,.still-room-detail-book-cta):hover{background:#D9FB62!important;color:#17211B!important;border-color:#D9FB62!important;filter:brightness(.96)}
.still-room-detail{min-width:0}
.still-room-detail>.max-w-7xl{display:flex;flex-direction:column;gap:clamp(26px,4vw,54px)!important}
.still-room-detail .still-room-detail-heading{display:flex;align-items:end;justify-content:space-between;gap:24px}
.still-room-detail .still-room-detail-heading>div{max-width:900px}
.still-room-detail .still-room-detail-heading p:last-child{max-width:720px;line-height:1.8;color:var(--sub,#58635A)}
.still-room-detail .still-room-detail-layout{align-items:start}
.still-room-detail .still-room-detail-gallery{display:flex;flex-direction:column;align-items:stretch;gap:12px;min-width:0}
.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails-wrap{display:block;flex:none;align-self:stretch;justify-self:stretch;min-width:0;max-width:100%;width:100%;height:80px;min-height:80px;max-height:80px;margin:0;padding:0;overflow:hidden}
.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails{box-sizing:border-box;height:80px;min-height:80px;max-height:80px}
@media(min-width:640px){.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails-wrap{flex-basis:96px;height:96px;min-height:96px;max-height:96px}.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails{height:96px;min-height:96px;max-height:96px}}
@media(min-width:768px){.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails-wrap{flex-basis:112px;height:112px;min-height:112px;max-height:112px}.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails{height:112px;min-height:112px;max-height:112px}}
.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails{display:flex;align-items:center;flex:none;min-width:0;max-width:100%;width:100%;height:80px;gap:8px;overflow-x:auto;overflow-y:hidden;padding:4px 1px;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:var(--moss) transparent}
@media(min-width:640px){.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails{height:96px}}
@media(min-width:768px){.still-room-detail .still-room-detail-gallery .still-room-detail-thumbnails{height:112px}}
.still-room-detail .still-room-detail-image-stage{min-height:clamp(280px,38vw,560px)!important;max-height:600px;aspect-ratio:1.48;height:auto!important;border-radius:22px!important;background:var(--panel-2)!important}
.still-room-detail .still-room-detail-image-stage img{object-fit:contain!important;object-position:center!important}
.still-room-detail .still-room-detail-image-stage>div{min-width:0;min-height:0}
.still-room-detail .still-room-detail-thumbnail{border:2px solid transparent;opacity:.78}
.still-room-detail .still-room-detail-thumbnail[aria-pressed=true]{border-color:var(--coral,#E47A5F);opacity:1}
.still-room-detail .still-room-detail-description,.still-room-detail .still-room-detail-panel,.still-room-detail .still-room-detail-reviews{background:var(--panel,#FBFAF5)!important;color:var(--text,#17211B)!important;border:1px solid var(--border,#D9DED3)!important;border-radius:20px!important;padding:clamp(18px,2.2vw,30px)!important;box-shadow:0 12px 32px rgba(23,33,27,.05)}
.still-room-detail .still-room-detail-description-copy,.still-room-detail .still-room-detail-review-copy{color:var(--sub,#58635A)!important;line-height:1.85}
.still-room-detail .still-room-detail-amenities{padding:clamp(16px,2vw,24px);border:1px solid var(--border);border-radius:18px;background:var(--panel)}
.still-room-detail .still-room-detail-amenity{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:8px 11px;border:1px solid var(--border);border-radius:999px;background:var(--panel-2);color:var(--text);font-size:11px}
.still-room-detail .still-room-detail-panel{position:sticky;top:calc(var(--header,86px) + 20px);gap:16px}
.still-room-detail .still-room-detail-spec-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.still-room-detail .still-room-detail-spec{display:flex;align-items:center;gap:9px;min-width:0;min-height:54px;padding:11px;border:1px solid var(--border);border-radius:12px;background:var(--panel-2);color:var(--text);font-size:12px;line-height:1.4}
.still-room-detail .still-room-detail-spec-icon{flex:0 0 auto;color:var(--coral)}
.still-room-detail .still-room-detail-book-cta{background:#D9FB62!important;color:#17211B!important;border:1px solid #D9FB62!important;border-radius:13px!important;font-weight:800}
.still-room-detail .still-room-detail-support-grid>div{min-width:0;padding:clamp(18px,2vw,28px);border:1px solid var(--border);border-radius:20px;background:var(--panel)}
.still-room-detail .still-room-detail-support-heading{margin-bottom:16px;color:var(--text);font-size:clamp(20px,2vw,28px);font-weight:650}
.still-room-detail .still-room-detail-reviews{padding:clamp(20px,3vw,38px)!important}
.still-room-detail .still-room-detail-review-card{min-width:0;border:1px solid var(--border)!important;border-radius:16px!important;padding:18px!important;background:var(--panel-2)!important;color:var(--text)!important}
.still-room-detail .still-room-detail-reviews-empty{padding:28px;border:1px dashed var(--border);border-radius:16px;text-align:center;color:var(--sub)}
@media(max-width:1100px){.still-room-detail .still-room-detail-panel{position:static}}
@media(max-width:767px){.still-room-detail>.max-w-7xl{gap:28px!important;padding-inline:0!important}.still-room-detail .still-room-detail-gallery,.still-room-detail .still-room-detail-panel{transform:none!important}.still-room-detail .still-room-detail-gallery{gap:10px}
.still-room-detail .still-room-detail-heading{display:block}
.still-room-detail .still-room-detail-heading h1{font-size:clamp(36px,9vw,48px)!important;line-height:.98;margin-block:8px 10px}
.still-room-detail .still-room-detail-heading>div>p:last-child{font-size:12px;line-height:1.65}
.still-room-detail .still-room-detail-index{display:inline-block;margin-top:12px}
.still-room-detail .still-room-detail-image-stage{min-height:250px!important;aspect-ratio:1.2}
.still-room-detail .still-room-detail-spec-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.still-room-detail .still-room-detail-support-grid{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:420px){.still-room-detail .still-room-detail-spec-grid{grid-template-columns:minmax(0,1fr)}}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.page{min-width:0;isolation:isolate}
`}</style>
    <div className={`page min-w-0 isolate page-shell still-room-detail min-h-screen pb-10 md:pb-16`} data-sola-screen="room-detail">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-8 md:py-12 w-full">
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
            className="still-room-detail-gallery room-gallery-main w-full min-w-0"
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
            <div className="still-room-detail-thumbnails-wrap relative group w-full overflow-hidden">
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
            <div ref={viewerHostRef} className="still-room-detail-viewer relative flex-1 min-h-[300px] sm:min-h-[400px] rounded-3xl overflow-hidden group">
              {viewerActivated ? <Room3DViewer /> : <ThreeDPlaceholder />}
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

          {reviewsUnavailable ? (
            <div className="still-room-detail-reviews-empty" role="status">
              <p>Guest reviews are temporarily unavailable. Please try again later.</p>
            </div>
          ) : reviews.length === 0 ? (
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
    </>
  );
}