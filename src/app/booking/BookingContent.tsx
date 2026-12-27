"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useState, useEffect, useRef } from "react"; // ← useEffect added
import { useSession } from "next-auth/react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { motion, AnimatePresence } from "framer-motion";
import { trackBeginCheckout, trackAddGuest } from "@/lib/ga4"; // ← GA4 tracking imports
import {
  CalendarDays, Users, AlertCircle,
  Plus, Minus, Star,
  MessageSquare, Loader2, ArrowLeft, Info, ChevronDown,
  Baby, Check
} from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/formatCurrency";
import PublicPageSkeleton from "@/components/PublicPageSkeleton";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";

function parseStayDate(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

function parseGuestCount(value: string | null): number {
  const count = Number(value || 1);
  return Number.isInteger(count) && count >= 1 && count <= 12 ? count : 1;
}

const SPECIAL_REQUEST_OPTIONS = [
  "Extra pillows request",
  "Early check-in request",
  "Late check-out request",
  "Accessibility requirements",
  "Additional bedding request",
  "Special occasion",
];

export default function BookingContent() {
  const searchParams = useSearchParams();
  const roomId = searchParams.get("roomId") || "";
  const initialCheckIn = parseStayDate(searchParams.get("checkIn"));
  const initialCheckOut = parseStayDate(searchParams.get("checkOut"));
  const initialGuests = parseGuestCount(searchParams.get("guests"));
  const [roomDetails, setRoomDetails] = useState<{ name: string; price: number; discount?: number; image?: string; images?: string[]; capacity: number; rating?: number; amenities?: string[] } | null>(null);
  const [roomLoading, setRoomLoading] = useState(true);
  const [propertySettings, setPropertySettings] = useState<{ taxRate: number; currency: string; checkInTime: string; checkOutTime: string; arrivalInstructions: string; cancellationPolicy: string; addOns: { id: string; name: string; description: string; price: number; pricingType: "per_booking" | "per_night" | "per_guest_per_night"; active: boolean }[] }>({ taxRate: 10, currency: "USD", checkInTime: "15:00", checkOutTime: "11:00", arrivalInstructions: "", cancellationPolicy: "Free cancellation up to 48 hours before check-in.", addOns: [] });
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const loadingTask = window.setTimeout(() => setRoomLoading(Boolean(roomId)), 0);
    if (!roomId) {
      const emptyTask = window.setTimeout(() => { setRoomDetails(null); setRoomLoading(false); }, 0);
      return () => { window.clearTimeout(loadingTask); window.clearTimeout(emptyTask); controller.abort(); };
    }
    fetch(`/api/rooms/${roomId}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("This room is no longer available.");
        return response.json();
      })
      .then((data) => setRoomDetails(data))
      .catch((cause) => { if (cause.name !== "AbortError") setError(cause.message || "Unable to verify room details."); })
      .finally(() => setRoomLoading(false));
    return () => { window.clearTimeout(loadingTask); controller.abort(); };
  }, [roomId]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/property-settings", { cache: "no-store", signal: controller.signal }).then(async (response) => { if (!response.ok) throw new Error("Settings unavailable"); return response.json(); }) .then((data) => setPropertySettings((current) => ({ ...current, ...data }))).catch(() => undefined).finally(() => setSettingsLoaded(true));
    return () => controller.abort();
  }, []);

  const roomName = roomDetails?.name || "";
  const roomImage = roomDetails?.image || roomDetails?.images?.[0] || "";
  const pricePerNight = roomDetails
    ? Number(roomDetails.price) * (1 - Math.min(100, Math.max(0, Number(roomDetails.discount || 0))) / 100)
    : 0;
  const roomRating = roomDetails?.rating;

  const { data: session } = useSession();
  const router = useRouter();

  const [checkIn, setCheckIn] = useState<Date | null>(() => initialCheckIn);
  const [checkOut, setCheckOut] = useState<Date | null>(() => initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);
  const [children, setChildren] = useState(0);
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [customRequest, setCustomRequest] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const nights =
    checkIn && checkOut
      ? Math.max(0, Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)))
      : 0;

  const roomSubtotal = nights * pricePerNight;
  const selectedAddOns = propertySettings.addOns.filter((item) => item.active && selectedAddOnIds.includes(item.id));
  const addOnTotal = selectedAddOns.reduce((sum, item) => sum + item.price * (item.pricingType === "per_night" ? nights : item.pricingType === "per_guest_per_night" ? (guests + children) * nights : 1), 0);
  const subtotal = roomSubtotal + addOnTotal;
  const tax = Math.round(subtotal * propertySettings.taxRate) / 100;
  const total = Math.round((subtotal + tax + Number.EPSILON) * 100) / 100;
  const money = (amount: number) => formatCurrency(amount, propertySettings.currency);

  const checkoutTracked = useRef("");
  const maxOccupancy = Math.max(1, Number(roomDetails?.capacity || 5));
  const maxAdults = Math.max(1, maxOccupancy - children);
  const maxChildren = Math.max(0, maxOccupancy - guests);

  const handleGuestChange = (delta: number) => {
    setGuests((prev) => {
      const newGuests = Math.min(maxAdults, Math.max(1, prev + delta));
      // GA4: add_guest event for guests count
      trackAddGuest({
        guest_count: newGuests,
      });
      return newGuests;
    });
  };

  const handleChildrenChange = (delta: number) => {
    setChildren((prev) => {
      const newChildren = Math.min(maxChildren, Math.max(0, prev + delta));
      // GA4: add_guest event for children count
      trackAddGuest({
        child_count: newChildren,
      });
      return newChildren;
    });
  };

  const toggleRequestOption = (option: string) => {
    setSelectedRequests((prev) =>
      prev.includes(option) ? prev.filter((r) => r !== option) : [...prev, option]
    );
  };

  const toDateOnly = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    if (!settingsLoaded || !roomId || !roomDetails || !checkIn || !checkOut || nights < 1 || total <= 0) return;
    const stayKey = `${roomId}:${toDateOnly(checkIn)}:${toDateOnly(checkOut)}`;
    if (checkoutTracked.current === stayKey) return;
    checkoutTracked.current = stayKey;
    trackBeginCheckout({
      value: total,
      currency: propertySettings.currency,
      items: [{ item_id: roomId, item_name: roomName, price: pricePerNight, quantity: nights }],
    });
  }, [settingsLoaded, roomId, roomDetails, checkIn, checkOut, nights, total, propertySettings.currency, roomName, pricePerNight]);

  const combinedSpecialRequests = [
    ...selectedRequests,
    customRequest.trim(),
  ]
    .filter(Boolean)
    .join(". ");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!roomDetails) {
      setError("Room details are still loading or unavailable. Please refresh and try again.");
      return;
    }
    if (guests + children > roomDetails.capacity) {
      setError(`This room accommodates up to ${roomDetails.capacity} guests.`);
      return;
    }
    if (!checkIn || !checkOut) {
      setError("Please select both dates.");
      return;
    }
    if (checkOut <= checkIn) {
      setError("Check-out must be after check-in.");
      return;
    }
    if (nights < 1) {
      setError("Stay must be at least 1 night.");
      return;
    }
    if (!session) {
      router.push(`/login?callbackUrl=/booking?${searchParams.toString()}`);
      return;
    }

    trackAnalyticsEvent("booking_started", { roomId, currency: propertySettings.currency });
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId,
          checkIn: toDateOnly(checkIn),
          checkOut: toDateOnly(checkOut),
          guests,
          children,
          specialRequests: combinedSpecialRequests,
          addOnIds: selectedAddOnIds,
        }),
      });
      if (res.ok) {
        trackAnalyticsEvent("booking_created", { roomId, currency: propertySettings.currency, value: total });
        router.push("/my-bookings?success=booking");
      } else {
        const data = await res.json();
        setError(data.error || "Booking failed. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (roomLoading) return <PublicPageSkeleton variant="booking" />;

  if (!roomId || !roomDetails) {
    return (
      <section className="still-booking-unavailable" aria-labelledby="booking-unavailable-title">
        <div>
          <span>YOUR STAY / ROOM SELECTION</span>
          <p className="still-booking-unavailable-code">01 / SELECT</p>
          <h1 id="booking-unavailable-title">Choose a room before booking.</h1>
          <p>{error || "The selected room is no longer available. Explore the current room collection and choose a room to continue."}</p>
          <Link href="/rooms">BROWSE AVAILABLE ROOMS <ArrowLeft size={14} aria-hidden="true" /></Link>
        </div>
      </section>
    );
  }

  return (
    <>
      {(
    <div className={`page min-w-0 isolate page-shell still-booking-page min-h-screen pt-20 pb-16`} data-sola-screen="booking">
      <div className="wrap booking-layout max-w-6xl mx-auto px-4">
        <header className="page-top still-booking-page-top">
          <div>
            <p className="eyebrow">RESERVATION / GUEST CHECKOUT</p>
            <h1>Make it a stay<br />to <em>remember.</em></h1>
            <p>Review your selected room, choose your dates and guest details, then check the complete price before sending your reservation request.</p>
          </div>
          <span className="still-booking-progress-mark">01 — 03 <small>YOUR STAY</small></span>
        </header>
        <Link
          href={`/rooms/${roomId}`}
          className="still-booking-back-link"
        >
          <ArrowLeft size={16} /> Back to room
        </Link>

        <div className="content-grid booking-content-grid">
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="booking-room-summary detail-panel panel still-booking-summary-card"
          aria-label="Reservation summary"
        >
          <p className="eyebrow">RESERVATION SUMMARY</p>
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="relative h-32 w-full overflow-hidden rounded-xl bg-[var(--st-paper-muted)] sm:w-48">
              {roomImage ? (
                <Image src={roomImage} alt={roomName + " room"} fill unoptimized sizes="(max-width: 640px) 100vw, 192px" className="object-cover" />
              ) : (
                <div role="img" aria-label="No room image supplied" className="grid h-full w-full place-items-center px-3 text-center">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--st-muted-ink)]">Room image not supplied</span>
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="eyebrow">SELECTED ACCOMMODATION</p><h2 className="still-booking-room-title">{roomName}</h2>
              {typeof roomRating === "number" && Number.isFinite(roomRating) && roomRating > 0 && (
                <div className="mt-1 flex items-center gap-1" aria-label={"Guest rating " + roomRating.toFixed(1) + " out of 5"}>
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={i < roomRating ? "still-booking-star is-active" : "still-booking-star"}
                    />
                  ))}
                  <span className="still-booking-room-rating-copy">({roomRating.toFixed(1)}/5)</span>
                </div>
              )}
              <p className="still-booking-room-rate">
                {money(pricePerNight)}
                <span className="still-booking-room-rate-unit"> / night</span>
              </p>
              <div className="flex flex-wrap gap-3 mt-3" aria-label="Room amenities">
                {roomDetails?.amenities?.length ? (
                  roomDetails.amenities.slice(0, 5).map((amenity, i) => (
                    <div key={amenity + "-" + i} className="still-booking-room-amenity">
                      <Check size={14} className="still-booking-room-amenity-icon" aria-hidden="true" />
                      <span>{amenity}</span>
                    </div>
                  ))
                ) : (
                  <span className="still-booking-room-empty">Room amenities have not been listed for this room.</span>
                )}
              </div>
            </div>
          </div>
          <div className="still-booking-price-summary">
            <p className="eyebrow">PRICE BREAKDOWN</p>
            {nights > 0 ? (
              <div className="still-booking-price-lines" aria-live="polite">
                <div><span>{money(pricePerNight)} × {nights} night{nights !== 1 ? "s" : ""}</span><strong>{money(roomSubtotal)}</strong></div>
                {selectedAddOns.map((item) => (
                  <div key={item.id}>
                    <span>{item.name}</span>
                    <strong>{money(item.price * (item.pricingType === "per_night" ? nights : item.pricingType === "per_guest_per_night" ? (guests + children) * nights : 1))}</strong>
                  </div>
                ))}
                <div><span>Taxes &amp; fees ({propertySettings.taxRate}%)</span><strong>{money(tax)}</strong></div>
                <div className="still-booking-price-total"><span>Total</span><strong>{money(total)}</strong></div>
              </div>
            ) : (
              <p className="still-booking-price-empty">Choose check-in and check-out dates to calculate your stay total.</p>
            )}
          </div>
          <div className="still-booking-policy">
            <button type="button" onClick={() => setShowPolicy(!showPolicy)} aria-expanded={showPolicy}>
              <span><Info size={15} aria-hidden="true" /> Cancellation policy</span>
              <motion.span animate={{ rotate: showPolicy ? 180 : 0 }} transition={{ duration: 0.2 }}><ChevronDown size={16} /></motion.span>
            </button>
            <AnimatePresence>
              {showPolicy && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                  {propertySettings.cancellationPolicy}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <p className="still-booking-payment-note">This is a reservation request. Payment is not processed through a gateway on this website.</p>
        </motion.aside>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="booking-form-panel panel still-booking-form-panel"
        >
          <div className="still-booking-form-heading"><p className="eyebrow">YOUR STAY / DETAILS</p><h2>Reservation details.</h2></div>
          <div className="steps" aria-label="Reservation steps"><span className="active">01 · Your stay</span><span className="active">02 · Details</span><span>03 · Review</span></div>
          {roomLoading && <p className="still-booking-loading-note">Verifying current room price and availability details…</p>}
          <p className="still-booking-form-copy">Fill in the details to confirm your stay.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="still-booking-field-label">
                <CalendarDays size={18} className="still-booking-field-icon" aria-hidden="true" /> Check-in
              </label>
              <DatePicker
                selected={checkIn}
                onChange={(date: Date | null) => {
                  setCheckIn(date);
                  if (date && checkOut && date >= checkOut) setCheckOut(null);
                }}
                selectsStart
                startDate={checkIn}
                endDate={checkOut}
                minDate={today}
                placeholderText="Select check-in"
                className="still-datepicker-input"
                id="booking-check-in"
                dateFormat="EEE, dd MMM yyyy"
                showMonthDropdown
                showYearDropdown
                dropdownMode="select"
                showPopperArrow={false}
                calendarClassName="still-datepicker"
                required
              />
            </div>
            <div>
              <label className="still-booking-label">
                <CalendarDays size={18} className="still-booking-field-icon" aria-hidden="true" /> Check-out
              </label>
              <DatePicker
                selected={checkOut}
                onChange={(date: Date | null) => setCheckOut(date)}
                selectsEnd
                startDate={checkIn}
                endDate={checkOut}
                minDate={checkIn ? new Date(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate() + 1) : today}
                placeholderText="Select check-out"
                className="still-booking-date-input"
                id="booking-check-out"
                dateFormat="EEE, dd MMM yyyy"
                showMonthDropdown
                showYearDropdown
                dropdownMode="select"
                showPopperArrow={false}
                calendarClassName="still-datepicker"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="still-booking-label">
                <Users size={18} className="still-booking-field-icon" aria-hidden="true" /> Guests
              </label>
              <div className="flex items-center gap-4">
                <button type="button" onClick={() => handleGuestChange(-1)} disabled={guests <= 1} className="still-booking-stepper-button">
                  <Minus size={18} />
                </button>
                <span className="still-booking-stepper-value">{guests}</span>
                <button type="button" onClick={() => handleGuestChange(1)} disabled={guests >= maxAdults} className="still-booking-stepper-button">
                  <Plus size={18} />
                </button>
                <span className="still-booking-field-help">Max {maxAdults}</span>
              </div>
            </div>
            <div>
              <label className="still-booking-label">
                <Baby size={18} className="still-booking-field-icon" aria-hidden="true" /> Children
              </label>
              <div className="flex items-center gap-4">
                <button type="button" onClick={() => handleChildrenChange(-1)} disabled={children <= 0} className="still-booking-stepper-button">
                  <Minus size={18} />
                </button>
                <span className="still-booking-stepper-value">{children}</span>
                <button type="button" onClick={() => handleChildrenChange(1)} disabled={children >= maxChildren} className="still-booking-stepper-button">
                  <Plus size={18} />
                </button>
                <span className="still-booking-max-note">Max {maxChildren}</span>
              </div>
            </div>
          </div>

          {propertySettings.addOns.some((item) => item.active) && <section className="space-y-3"><div><h3 className="still-booking-addon-heading">Enhance your stay</h3><p className="still-booking-addon-intro">Optional services priced by the property.</p></div><div className="grid gap-3 sm:grid-cols-2">{propertySettings.addOns.filter((item) => item.active).map((item) => { const selected = selectedAddOnIds.includes(item.id); return <label key={item.id} className={`still-booking-addon ${selected ? "is-selected" : ""}`}><input type="checkbox" checked={selected} onChange={() => setSelectedAddOnIds((current) => selected ? current.filter((id) => id !== item.id) : [...current, item.id])} className="still-booking-checkbox"/><span className="min-w-0 flex-1"><span className="still-booking-addon-title">{item.name}</span><span className="still-booking-addon-description">{item.description}</span><span className="still-booking-addon-rate">{money(item.price)}{item.pricingType === "per_night" ? " / night" : item.pricingType === "per_guest_per_night" ? " / guest / night" : " / stay"}</span></span></label>; })}</div></section>}
          {propertySettings.arrivalInstructions && <aside className="still-booking-arrival"><h3 className="still-booking-arrival-title">Arrival information</h3><p className="still-booking-arrival-copy">{propertySettings.arrivalInstructions}</p><p className="still-booking-arrival-times">Check-in: {propertySettings.checkInTime} · Check-out: {propertySettings.checkOutTime}</p></aside>}

          <div>
            <label className="still-booking-label">
              <MessageSquare size={18} className="still-booking-field-icon" aria-hidden="true" /> Special Requests
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {SPECIAL_REQUEST_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => toggleRequestOption(option)}
                  className={`still-booking-request-option ${selectedRequests.includes(option) ? "is-selected" : ""}`}
                >
                  {selectedRequests.includes(option) && <Check size={12} />}
                  {option}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={customRequest}
              onChange={(e) => setCustomRequest(e.target.value)}
              placeholder="Any other special requests? (optional)"
              className="still-booking-textarea"
            />
          </div>



          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="still-booking-error"
              >
                <AlertCircle size={18} />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading || roomLoading || !roomDetails || nights <= 0}
            className="still-booking-submit"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Processing...
              </>
            ) : (
              "Confirm Booking"
            )}
          </motion.button>
        </motion.form>
        </div>
      </div>
    </div>
      )}
      <style jsx global>{`.still-booking-page{
  background:var(--st-warm-paper)!important;
  color:var(--st-forest-ink)!important;
  width:100%;
  min-width:0;
  
}
.still-booking-page > :first-child{ min-width:0; }
.still-booking-page .max-w-3xl{ width:min(100% - 40px, 1240px); max-width:1240px; }
.still-booking-page .max-w-3xl{ padding-inline:0; }
.still-booking-page :where(.bg-white,.bg-white\\/70,.bg-white\\/80){ background:var(--st-soft-surface)!important; border-color:var(--st-line)!important; }
.still-booking-page :where(.text-gray-900,.text-gray-800,.text-gray-700){ color:var(--st-forest-ink)!important; }
.still-booking-page :where(.text-gray-600,.text-gray-500){ color:var(--st-muted-ink)!important; }
.still-booking-page :where(input,select,textarea){ border-color:var(--st-line)!important; background:var(--st-soft-surface)!important; color:var(--st-forest-ink)!important; }
html[data-theme="dark"] .still-booking-page :where(.bg-white,.bg-white\\/70,.bg-white\\/80){ background:var(--st-soft-surface)!important; color:var(--st-forest-ink)!important; border-color:var(--st-line)!important; }
html[data-theme="dark"] .still-booking-page :where(.text-gray-900,.text-gray-800,.text-gray-700){ color:var(--st-forest-ink)!important; }
@media(max-width:640px){.still-booking-page .max-w-3xl{ width:calc(100% - 32px); padding-inline:0; }
.still-booking-page{ padding-top:88px!important; }}
.still-booking-page .react-datepicker-popper{ z-index:60!important; max-width:calc(100vw - 24px); }
.still-booking-page .light-calendar{
 max-width:calc(100vw - 24px);
 overflow:hidden;
 border:1px solid var(--st-line)!important;
 border-radius:16px!important;
 background:var(--st-soft-surface)!important;
 color:var(--st-forest-ink)!important;
 box-shadow:var(--st-shadow)!important;
 font-family:inherit!important;
}
.still-booking-page .light-calendar :where(.react-datepicker__header){
 background:var(--st-paper-muted)!important;
 border-color:var(--st-line)!important;
}
.still-booking-page .light-calendar :where(.react-datepicker__current-month,.react-datepicker__day-name,.react-datepicker__day){ color:var(--st-forest-ink)!important; }
.still-booking-page .light-calendar :where(.react-datepicker__day:hover){ background:var(--st-paper-muted)!important; border-radius:999px!important; }
.still-booking-page .light-calendar :where(.react-datepicker__day--selected,.react-datepicker__day--keyboard-selected){ background:var(--st-deep-forest)!important; color:#F0F0E7!important; border-radius:999px!important; }
.still-booking-page .light-calendar :where(.react-datepicker__day--disabled,.react-datepicker__day--outside-month){ color:var(--st-moss-mineral)!important; }
.still-booking-page .light-calendar :where(.react-datepicker__navigation-icon)::before{ border-color:var(--st-forest-ink)!important; }
html[data-theme="dark"] .still-booking-page .light-calendar{ background:var(--st-soft-surface)!important; }
.still-booking-page :where(.bg-gradient-to-r.from-teal-600,.bg-gradient-to-r.from-teal-700){
 background:var(--st-deep-forest)!important; color:#F0F0E7!important; box-shadow:none!important;
}
.still-booking-page :where(.hover\\:from-teal-700:hover,.hover\\:to-emerald-700:hover){ filter:brightness(1.14); }
.still-booking-page :where(.bg-teal-500,.bg-teal-600){ background:var(--st-deep-forest)!important; color:#F0F0E7!important; }
.still-booking-page :where(.text-teal-600,.text-teal-700,.text-teal-800){ color:var(--st-clay-coral)!important; }
.still-booking-page :where(.border-teal-100,.border-teal-200,.border-teal-300){ border-color:var(--st-line)!important; }
.still-booking-page :where(.bg-teal-50,.bg-teal-50\\/60,.bg-cyan-50){ background:var(--st-paper-muted)!important; }
.still-booking-page .booking-layout{ width:min(var(--max,1440px),calc(100% - 64px)); }
.still-booking-page .booking-content-grid{ display:grid; grid-template-columns:minmax(0,1.28fr) minmax(300px,.72fr); align-items:start; gap:22px; }
.still-booking-page .booking-room-summary{ grid-column:2; grid-row:1; position:sticky; top:calc(var(--header,86px) + 18px); margin:0 0 24px; border-radius:var(--radius-xl); }
.still-booking-page .booking-form-panel{ grid-column:1; grid-row:1; padding:clamp(22px,3.4vw,42px); border-radius:var(--radius-xl); }
.still-booking-page .booking-form-panel h2{ font:400 clamp(28px,3vw,38px)/1.05 var(--display); letter-spacing:-.04em; }
.still-booking-page .booking-form-panel :where(label){ color:var(--text); }
.still-booking-page .booking-form-panel :where(button[type=submit]){ min-height:50px; border-radius:999px; background:var(--volt); color:var(--forest); }
@media(max-width:1023px){.still-booking-page .booking-content-grid{ grid-template-columns:minmax(0,1fr) minmax(280px,.8fr); }}
@media(max-width:767px){.still-booking-page .booking-layout{ width:calc(100% - 36px); }
.still-booking-page .booking-content-grid{ grid-template-columns:minmax(0,1fr); gap:14px; }
.still-booking-page .booking-room-summary{ grid-column:1; grid-row:1; position:static; }
.still-booking-page .booking-form-panel{ grid-column:1; grid-row:2; padding:22px 18px; }}
.still-booking-page .booking-layout{ width: min(var(--max), calc(100% - 64px)); }
.still-booking-page .booking-content-grid{
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(280px, .75fr);
  align-items: start;
  gap: clamp(16px, 2.4vw, 28px);
}
.still-booking-page .booking-form-panel,.still-booking-page .booking-room-summary{ min-width: 0; }
.still-booking-page .booking-room-summary{ position: sticky; top: calc(var(--header) + 18px); }
.still-booking-page .booking-form-panel{ padding: clamp(20px, 3vw, 42px); }
.still-booking-page .booking-form-panel :where(.grid, .flex){ min-width: 0; }
.still-booking-page .booking-form-panel :where(input, select, textarea){ width: 100%; }
.still-booking-page .booking-form-panel button[type="submit"]{ width: 100%; min-height: 52px; }
@media (max-width: 900px){.still-booking-page .booking-content-grid{ grid-template-columns: minmax(0, 1fr); }
.still-booking-page .booking-room-summary{ position: static; grid-row: 1; }
.still-booking-page .booking-form-panel{ grid-row: 2; }}
@media (max-width: 767px){.still-booking-page .booking-layout{ width: calc(100% - 36px); }
.still-booking-page .booking-form-panel{ padding: 22px 18px; }}
.still-booking-page{min-width:0}
.still-booking-page .booking-layout{width:min(var(--max,1440px),calc(100% - 64px));max-width:var(--max,1440px)}
.still-booking-page-top{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin:10px 0 28px}
.still-booking-page-top h1{margin:12px 0;color:var(--text);font:400 clamp(48px,6vw,78px)/.94 var(--display);letter-spacing:-.06em}
.still-booking-page-top h1 em{color:var(--coral)}
.still-booking-page-top>div>p:not(.eyebrow){max-width:650px;color:var(--sub);font-size:13px;line-height:1.85}
.still-booking-page .booking-content-grid{display:grid;grid-template-columns:minmax(0,1.22fr) minmax(320px,.78fr);gap:24px;align-items:start}
.still-booking-page .booking-room-summary{position:sticky;top:calc(var(--header,86px) + 18px);grid-column:2;grid-row:1;margin:0!important;padding:20px!important}
.still-booking-page .booking-room-summary :where(h1,h2){color:var(--text)!important;font:400 29px/1.04 var(--display)!important;letter-spacing:-.04em}
.still-booking-page .booking-form-panel{grid-column:1;grid-row:1;min-width:0;padding:clamp(20px,3vw,40px)!important}
.still-booking-page .booking-form-panel h2{color:var(--text)!important;font:400 clamp(29px,3vw,40px)/1.02 var(--display)!important}
.still-booking-page .booking-form-panel :where(.text-gray-800,.text-gray-700,.text-gray-600,.text-gray-500){color:var(--sub)!important}
.still-booking-page .booking-form-panel :where(.text-teal-600,.text-teal-700,.text-teal-800,.text-cyan-800){color:var(--coral)!important}
.still-booking-page .booking-form-panel :where(.bg-white\\/80,.bg-white,.bg-teal-50\\/60,.bg-cyan-50\\/70,.bg-amber-50\\/70){background:var(--panel-2)!important;border-color:var(--border)!important}
.still-booking-page .booking-form-panel .steps{display:flex;gap:12px;margin:0 0 26px}
.still-booking-page .booking-form-panel .steps span{flex:1;padding-bottom:10px;border-bottom:2px solid var(--border);color:var(--muted);font:8px var(--mono);letter-spacing:.1em}
.still-booking-page .booking-form-panel .steps span.active{border-color:var(--volt);color:var(--text)}
.still-booking-page .booking-form-panel button[type="submit"]{width:100%;min-height:52px;border-radius:999px;background:var(--volt)!important;color:var(--forest)!important;border:1px solid var(--volt)!important;font:10px var(--mono);letter-spacing:.12em}
.still-booking-page .booking-form-panel button[type="submit"]:hover{background:var(--forest)!important;color:var(--volt)!important}
.still-booking-page .booking-form-panel>:where(div,section,aside){min-width:0}
.still-booking-page .booking-form-panel .react-datepicker-wrapper,.still-booking-page .booking-form-panel .react-datepicker__input-container{width:100%}
.still-booking-page .booking-form-panel .price-lines,.still-booking-page .booking-room-summary .price-lines{padding:16px;border-radius:14px;background:var(--panel-2)}
.still-booking-page .booking-form-panel .price-lines .total{border-color:var(--border)}
@media(max-width:980px){.still-booking-page .booking-content-grid{grid-template-columns:minmax(0,1fr)}
.still-booking-page .booking-room-summary{grid-column:1;grid-row:1;position:static}
.still-booking-page .booking-form-panel{grid-column:1;grid-row:2}}
@media(max-width:767px){.still-booking-page .booking-layout{width:calc(100% - 36px)}
.still-booking-page-top{align-items:flex-start;flex-direction:column;margin:8px 0 22px}
.still-booking-page-top h1{font-size:clamp(42px,10vw,60px)}
.still-booking-page .booking-form-panel{padding:20px 17px!important}
.still-booking-page .booking-form-panel .steps{gap:7px}
.still-booking-page .booking-form-panel .steps span{font-size:7px}}
@media(max-width:480px){.still-booking-page .booking-form-panel .steps span{letter-spacing:0}}
.still-interior-main .still-booking-page{padding:calc(var(--header,68px) + 28px) 0 74px}
.still-booking-page .booking-layout{ width:min(1380px,calc(100% - 64px)); }
.still-booking-page-top{ align-items:flex-end; }
.still-booking-page-top h1{ font:400 clamp(48px,6.2vw,82px)/.93 var(--st-serif)!important;letter-spacing:-.06em; }
.still-booking-page-top h1 em{ color:var(--st-clay-coral); }
.still-booking-page .booking-content-grid{ display:grid;grid-template-columns:minmax(0,1.25fr) minmax(300px,.75fr);align-items:start;gap:24px; }
.still-booking-page .booking-room-summary{ position:sticky;top:calc(var(--header,86px) + 16px); }
.still-booking-page .booking-form-panel{ border:1px solid var(--st-line)!important;border-radius:24px!important;background:var(--st-soft-surface)!important;padding:clamp(22px,3vw,40px)!important; }
.still-booking-page .booking-form-panel h2{ font:400 clamp(26px,3.2vw,38px)/1.05 var(--st-serif)!important; }
.still-booking-page .booking-room-summary :where(h2,h3){ font-family:var(--st-serif);font-weight:400; }
.still-booking-page .steps span{ border:1px solid var(--st-line);border-radius:999px;background:var(--st-paper-muted);color:var(--st-muted-ink);padding:8px 12px;font:8px var(--st-mono);letter-spacing:.1em; }
.still-booking-page .steps span.active{ background:var(--st-volt-citron);border-color:var(--st-volt-citron);color:var(--st-forest-ink); }
@media(max-width:1100px){.still-booking-page .booking-content-grid{ grid-template-columns:minmax(0,1fr); }
.still-booking-page .booking-room-summary{ position:static;grid-row:1; }}
@media(max-width:767px){.still-booking-page .booking-layout{ width:calc(100% - 32px); }
.still-booking-page .booking-form-panel{ padding:20px 16px!important; }}
.still-booking-page .booking-content-grid{
  grid-template-columns:minmax(0,1.4fr) minmax(292px,.7fr);
  align-items:start;
  gap:26px;
}
.still-booking-page .booking-form-panel{
  grid-column:1;
  grid-row:1;
  min-width:0;
  display:grid;
  align-content:start;
  gap:22px;
  padding:clamp(22px,3vw,34px)!important;
  border:1px solid var(--st-line)!important;
  border-radius:24px!important;
  background:var(--st-soft-surface)!important;
  box-shadow:var(--st-shadow);
}
.still-booking-page .booking-room-summary{
  grid-column:2;
  grid-row:1;
  position:sticky;
  top:calc(var(--header,86px) + 16px);
  align-self:start;
  min-width:0;
  margin:0;
  padding:22px;
  border:1px solid var(--st-line)!important;
  border-radius:22px!important;
  background:var(--st-soft-surface)!important;
  color:var(--st-forest-ink)!important;
  box-shadow:var(--st-shadow)!important;
}
.still-booking-page .booking-room-summary>.flex:first-of-type{
  display:flex;
  flex-direction:column;
  gap:14px;
  min-width:0;
}
.still-booking-page .booking-room-summary>.flex:first-of-type>div:first-child{
  width:100%!important;
  height:170px!important;
  flex:none;
  border:1px solid var(--st-line);
  border-radius:14px;
}
.still-booking-page .still-booking-room-title{
  margin:4px 0 0;
  color:var(--st-forest-ink);
  font:400 clamp(25px,2.7vw,32px)/1.04 var(--st-serif);
  letter-spacing:-.045em;
  overflow-wrap:anywhere;
}
.still-booking-page .still-booking-room-rating-copy,.still-booking-page .still-booking-room-rate-unit{ color:var(--st-muted-ink);font-size:11px; }
.still-booking-page .still-booking-star{ width:15px;height:15px;flex:none;color:var(--st-moss-mineral); }
.still-booking-page .still-booking-star.is-active{ color:var(--st-clay-coral);fill:var(--st-clay-coral); }
.still-booking-page .still-booking-room-rate{
  display:flex;
  align-items:baseline;
  flex-wrap:wrap;
  gap:6px;
  margin:9px 0 0;
  color:var(--st-forest-ink);
  font:400 29px/1 var(--st-serif);
}
.still-booking-page .still-booking-room-amenity{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  color:var(--st-muted-ink);
  font-size:10px;
  line-height:1.4;
}
.still-booking-page .still-booking-room-amenity-icon{ flex:none;color:var(--st-clay-coral); }
.still-booking-page .still-booking-room-empty{ margin:12px 0 0;color:var(--st-muted-ink);font-size:11px; }
.still-booking-page .still-booking-price-summary{
  margin-top:22px;
  padding-top:19px;
  border-top:1px solid var(--st-line);
}
.still-booking-page .still-booking-price-lines{
  display:grid;
  gap:12px;
  margin-top:13px;
}
.still-booking-page .still-booking-price-lines>div{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:14px;
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.5;
}
.still-booking-page .still-booking-price-lines>div strong{
  flex:none;
  color:var(--st-forest-ink);
  font-size:11px;
  font-weight:600;
  text-align:right;
}
.still-booking-page .still-booking-price-lines>.still-booking-price-total{
  align-items:center;
  margin-top:4px;
  padding-top:15px;
  border-top:1px solid var(--st-line);
  color:var(--st-forest-ink);
  font-size:14px;
  font-weight:700;
}
.still-booking-page .still-booking-price-lines>.still-booking-price-total strong{
  color:var(--st-forest-ink);
  font:400 25px/1 var(--st-serif);
}
.still-booking-page .still-booking-price-empty{
  margin:9px 0 0;
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.6;
}
.still-booking-page .still-booking-policy{
  margin-top:18px;
  padding:14px;
  border:1px solid var(--st-line);
  border-radius:13px;
  background:var(--st-paper-muted);
}
.still-booking-page .still-booking-policy>button{
  display:flex;
  width:100%;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  color:var(--st-forest-ink);
  font-size:11px;
  font-weight:700;
  text-align:left;
}
.still-booking-page .still-booking-policy>button>span:first-child{ display:flex;align-items:center;gap:8px; }
.still-booking-page .still-booking-policy>button svg{ flex:none;color:var(--st-clay-coral); }
.still-booking-page .still-booking-policy>p{
  margin:10px 0 0;
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.65;
  overflow:hidden;
}
.still-booking-page .still-booking-payment-note{
  margin:13px 0 0;
  color:var(--st-muted-ink);
  font-size:9px;
  line-height:1.6;
}
.still-booking-page .still-booking-form-heading{ margin-bottom:2px; }
.still-booking-page .still-booking-form-heading h2{
  margin:8px 0 0;
  color:var(--st-forest-ink);
  font:400 clamp(28px,3.2vw,38px)/1.05 var(--st-serif)!important;
  letter-spacing:-.04em;
}
.still-booking-page .steps{ display:flex;gap:9px;margin:0 0 2px; }
.still-booking-page .steps span{
  flex:1;
  min-width:0;
  border:0;
  border-bottom:2px solid var(--st-line);
  border-radius:0;
  background:transparent;
  color:var(--st-muted-ink);
  padding:0 0 10px;
  font:8px/1.4 var(--st-mono);
  letter-spacing:.08em;
  text-align:left;
}
.still-booking-page .steps span.active{ border-color:var(--st-volt-citron);background:transparent;color:var(--st-forest-ink); }
.still-booking-page .still-booking-loading-note,.still-booking-page .still-booking-form-copy{
  margin:0;
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.6;
}
.still-booking-page .still-booking-loading-note{ color:var(--st-forest-ink); }
.still-booking-page .still-booking-field-label{
  display:flex;
  align-items:center;
  gap:8px;
  margin:0 0 8px;
  color:var(--st-muted-ink);
  font-size:10px;
  font-weight:700;
  letter-spacing:.08em;
  text-transform:uppercase;
}
.still-booking-page .still-booking-field-icon{ flex:none;color:var(--st-clay-coral); }
.still-booking-page .still-datepicker-input,.still-booking-page .still-booking-textarea{
  display:block;
  width:100%;
  min-width:0;
  min-height:49px;
  padding:13px 14px;
  border:1px solid var(--st-line);
  border-radius:12px;
  background:var(--st-paper-muted);
  color:var(--st-forest-ink);
  font:12px/1.45 var(--st-sans);
  outline:none;
  box-shadow:none;
  transition:border-color .18s,box-shadow .18s,background .18s;
}
.still-booking-page .still-datepicker-input:focus,.still-booking-page .still-booking-textarea:focus{
  border-color:var(--st-moss-mineral);
  box-shadow:0 0 0 3px color-mix(in srgb,var(--st-volt-citron) 34%,transparent);
  outline:none;
}
.still-booking-page .still-datepicker-input::placeholder,.still-booking-page .still-booking-textarea::placeholder{ color:var(--st-muted-ink);opacity:.8; }
.still-booking-page .still-booking-textarea{ min-height:116px;resize:vertical; }
.still-booking-page .still-booking-stepper-button{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  flex:none;
  border:1px solid var(--st-line);
  border-radius:50%;
  background:var(--st-paper-muted);
  color:var(--st-forest-ink);
  transition:background .18s,border-color .18s;
}
.still-booking-page .still-booking-stepper-button:hover:not(:disabled){ border-color:var(--st-moss-mineral);background:var(--st-volt-citron); }
.still-booking-page .still-booking-stepper-button:disabled{ cursor:not-allowed;opacity:.42; }
.still-booking-page .still-booking-stepper-value{ width:32px;color:var(--st-forest-ink);font:400 24px/1 var(--st-serif);text-align:center; }
.still-booking-page .still-booking-field-help{ color:var(--st-muted-ink);font-size:10px; }
.still-booking-page .still-booking-addon{
  display:flex;
  min-width:0;
  align-items:flex-start;
  gap:12px;
  padding:15px;
  border:1px solid var(--st-line);
  border-radius:13px;
  background:var(--st-paper-muted);
  cursor:pointer;
  transition:border-color .18s,background .18s;
}
.still-booking-page .still-booking-addon.is-selected{
  border-color:var(--st-moss-mineral);
  background:color-mix(in srgb,var(--st-volt-citron) 20%,var(--st-soft-surface));
}
.still-booking-page .still-booking-checkbox{ width:17px;height:17px;flex:none;margin-top:2px;accent-color:var(--st-forest-ink); }
.still-booking-page .still-booking-addon-title{ display:block;color:var(--st-forest-ink);font-size:12px;font-weight:700; }
.still-booking-page .still-booking-addon-description{ display:block;margin-top:4px;color:var(--st-muted-ink);font-size:10px;line-height:1.5; }
.still-booking-page .still-booking-addon-rate{ display:block;margin-top:8px;color:var(--st-forest-ink);font-size:11px;font-weight:700; }
.still-booking-page .still-booking-arrival{
  padding:15px;
  border:1px solid var(--st-line);
  border-radius:14px;
  background:var(--st-paper-muted);
}
.still-booking-page .still-booking-arrival-title{ margin:0;color:var(--st-forest-ink);font-size:12px;font-weight:700; }
.still-booking-page .still-booking-arrival-copy{ margin:6px 0 0;color:var(--st-muted-ink);font-size:11px;line-height:1.7; }
.still-booking-page .still-booking-arrival-times{ display:block;margin-top:9px;color:var(--st-forest-ink);font:9px var(--st-mono); }
.still-booking-page .still-booking-request-option{
  display:inline-flex;
  align-items:center;
  gap:6px;
  min-height:38px;
  padding:8px 12px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-soft-surface);
  color:var(--st-muted-ink);
  font-size:10px;
  font-weight:600;
  transition:border-color .18s,background .18s,color .18s;
}
.still-booking-page .still-booking-request-option:hover{ border-color:var(--st-moss-mineral);color:var(--st-forest-ink); }
.still-booking-page .still-booking-request-option.is-selected{ border-color:var(--st-volt-citron);background:var(--st-volt-citron);color:var(--st-forest-ink); }
.still-booking-page .still-booking-error{
  display:flex;
  align-items:flex-start;
  gap:9px;
  padding:12px 14px;
  border:1px solid #E7B8A9;
  border-radius:12px;
  background:#FBEEE9;
  color:#8A3829;
  font-size:12px;
  line-height:1.55;
}
.still-booking-page .still-booking-submit{
  display:flex;
  width:100%;
  min-height:52px;
  align-items:center;
  justify-content:center;
  gap:10px;
  padding:14px 18px;
  border:1px solid var(--st-volt-citron);
  border-radius:999px;
  background:var(--st-volt-citron);
  color:var(--st-forest-ink);
  font:700 10px/1.2 var(--st-mono);
  letter-spacing:.11em;
  text-transform:uppercase;
  box-shadow:none;
  transition:filter .18s,transform .18s,opacity .18s;
}
.still-booking-page .still-booking-submit:hover:not(:disabled){ filter:brightness(.97);transform:translateY(-1px); }
.still-booking-page .still-booking-submit:disabled{ cursor:not-allowed;opacity:.52; }
html[data-theme="dark"] .still-booking-page .booking-room-summary,html[data-theme="dark"] .still-booking-page .booking-form-panel{ box-shadow:0 15px 40px rgba(0,0,0,.2)!important; }
html[data-theme="dark"] .still-booking-page .still-booking-addon.is-selected{ background:color-mix(in srgb,var(--st-volt-citron) 12%,var(--st-soft-surface)); }
html[data-theme="dark"] .still-booking-page .still-booking-error{ border-color:#624139;background:#2C1D19;color:#F1B9A8; }
@media (max-width:980px){.still-booking-page .booking-content-grid{ grid-template-columns:minmax(0,1fr); }
.still-booking-page .booking-form-panel{ grid-column:1;grid-row:1; }
.still-booking-page .booking-room-summary{ grid-column:1;grid-row:2;position:static; }
.still-booking-page .booking-room-summary>.flex:first-of-type{ flex-direction:row; }
.still-booking-page .booking-room-summary>.flex:first-of-type>div:first-child{ width:192px!important;height:132px!important; }}
@media (max-width:560px){.still-booking-page .booking-layout{ width:calc(100% - 32px); }
.still-booking-page .booking-form-panel{ padding:19px 16px!important;gap:18px; }
.still-booking-page .booking-room-summary{ padding:17px; }
.still-booking-page .booking-room-summary>.flex:first-of-type{ flex-direction:column;gap:12px; }
.still-booking-page .booking-room-summary>.flex:first-of-type>div:first-child{ width:100%!important;height:165px!important; }
.still-booking-page .steps{ gap:7px; }
.still-booking-page .steps span{ font-size:7px;letter-spacing:.04em; }
.still-booking-page .still-booking-submit{ font-size:9px; }}
.still-booking-page .still-booking-label{
  display:flex;align-items:center;gap:9px;margin:0 0 9px;
  color:var(--st-forest-ink);font-size:11px;font-weight:700;
}
.still-booking-page .still-booking-date-input{
  display:block;width:100%;min-height:48px;padding:12px 14px;
  border:1px solid var(--st-line);border-radius:12px;
  background:var(--st-soft-surface);color:var(--st-forest-ink);
  font:12px var(--st-sans);outline:none;
  transition:border-color .18s,box-shadow .18s,background .18s;
}
.still-booking-page .still-booking-date-input:focus{
  border-color:var(--st-moss-mineral);
  box-shadow:0 0 0 3px color-mix(in srgb,var(--st-volt-citron) 30%,transparent);
}
.still-booking-page .still-booking-date-input::placeholder{ color:var(--st-muted-ink); }
.still-booking-page .still-booking-stepper-button{
  display:grid;place-items:center;flex:none;width:40px;height:40px;
  border:1px solid var(--st-line);border-radius:50%;
  background:var(--st-soft-surface);color:var(--st-forest-ink);
  transition:background .18s,border-color .18s,transform .18s;
}
.still-booking-page .still-booking-stepper-button:hover:not(:disabled){
  border-color:var(--st-moss-mineral);background:var(--st-paper-muted);transform:translateY(-1px);
}
.still-booking-page .still-booking-stepper-button:disabled{ opacity:.36;cursor:not-allowed; }
.still-booking-page .still-booking-stepper-value{
  min-width:32px;color:var(--st-forest-ink);font:400 25px/1 var(--st-serif);text-align:center;
  font-variant-numeric:tabular-nums;
}
.still-booking-page .still-booking-max-note{ color:var(--st-muted-ink);font-size:10px; }
.still-booking-page .still-booking-addon-heading{
  margin:0 0 5px;color:var(--st-forest-ink);font:400 25px/1.08 var(--st-serif);
}
.still-booking-page .still-booking-addon-intro{ margin:0;color:var(--st-muted-ink);font-size:11px;line-height:1.6; }
html[data-theme="dark"] .still-booking-page .still-booking-date-input{
  background:var(--st-deep-forest-2);border-color:var(--st-line);color:var(--st-forest-ink);
}
.still-booking-page .still-datepicker-input,.still-booking-page .still-booking-date-input{width:100%;min-height:50px;padding:12px 14px!important;border-radius:12px!important;border:1px solid var(--border)!important;background:var(--bg)!important;color:var(--text)!important}


/* STILL / SOLA date-picker — semantic theme tokens follow html[data-theme]. */
.react-datepicker-popper { z-index:80!important; }
.still-datepicker.react-datepicker {
  overflow:hidden;
  border:1px solid var(--st-line)!important;
  border-radius:16px!important;
  background:var(--st-soft-surface)!important;
  color:var(--st-forest-ink)!important;
  box-shadow:0 18px 45px rgba(23,33,27,.16)!important;
  font-family:var(--st-sans)!important;
}
.still-datepicker .react-datepicker__header {
  padding:12px 10px 9px;
  border:0!important;
  border-bottom:1px solid var(--st-line)!important;
  border-radius:0!important;
  background:var(--st-paper-muted)!important;
}
.still-datepicker .react-datepicker__current-month {
  margin-bottom:8px;
  color:var(--st-forest-ink)!important;
  font:10px var(--st-mono)!important;
  letter-spacing:.1em;
  text-transform:uppercase;
}
.still-datepicker .react-datepicker__day-name {
  width:2rem;
  margin:.16rem;
  color:var(--st-muted-ink)!important;
  font:8px var(--st-mono)!important;
  text-transform:uppercase;
}
.still-datepicker .react-datepicker__month { margin:9px 10px 11px!important; }
.still-datepicker .react-datepicker__day {
  width:2rem;
  height:2rem;
  line-height:2rem;
  margin:.16rem;
  border-radius:50%!important;
  color:var(--st-forest-ink)!important;
  font-size:11px;
  transition:background .14s,color .14s;
}
.still-datepicker .react-datepicker__day:hover {
  border-radius:50%!important;
  background:var(--st-paper-muted)!important;
  color:var(--st-forest-ink)!important;
}
.still-datepicker .react-datepicker__day--selected,
.still-datepicker .react-datepicker__day--keyboard-selected,
.still-datepicker .react-datepicker__day--in-selecting-range,
.still-datepicker .react-datepicker__day--in-range {
  border-radius:50%!important;
  background:var(--st-volt-citron)!important;
  color:var(--st-forest-ink)!important;
  font-weight:700;
}
.still-datepicker .react-datepicker__day--today {
  border:1px solid var(--st-clay-coral);
  background:transparent!important;
  color:var(--st-forest-ink)!important;
  font-weight:700;
}
.still-datepicker .react-datepicker__day--disabled,
.still-datepicker .react-datepicker__day--outside-month {
  color:var(--st-muted-ink)!important;
  opacity:.38;
}
.still-datepicker .react-datepicker__navigation { top:13px; }
.still-datepicker .react-datepicker__navigation-icon::before { border-color:var(--st-forest-ink)!important; }
.still-datepicker .react-datepicker__triangle { display:none!important; }
.still-datepicker .react-datepicker__month-container { background:var(--st-soft-surface)!important; }
.still-datepicker .react-datepicker__day--selected:hover,
.still-datepicker .react-datepicker__day--keyboard-selected:hover { background:var(--st-volt-citron)!important; }
@media (max-width:380px) {
  .still-datepicker.react-datepicker { font-size:11px; }
  .still-datepicker .react-datepicker__day,
  .still-datepicker .react-datepicker__day-name { width:1.85rem; }
}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.page{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}