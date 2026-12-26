"use client";

import "./booking.global.css";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useState, useEffect, useRef } from "react"; // ← useEffect added
import { useSession } from "next-auth/react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./datepicker-custom.css";
import { motion, AnimatePresence } from "framer-motion";
import { trackBeginCheckout, trackAddGuest } from "@/lib/ga4"; // ← GA4 tracking imports
import {
  CalendarDays, Users, AlertCircle,
  Plus, Minus, Star,
  MessageSquare, Loader2, ArrowLeft, Info, ChevronDown,
  Baby, Check
} from "lucide-react";
import Link from "next/link";
import styles from "./booking.module.css";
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
    <div className={`${styles.page} page-shell still-booking-page min-h-screen pt-20 pb-16`} data-sola-screen="booking">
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
  );
}