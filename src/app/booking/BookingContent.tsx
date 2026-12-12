"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react"; // ← useEffect added
import { useSession } from "next-auth/react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./datepicker-custom.css";
import { motion, AnimatePresence } from "framer-motion";
import { trackBeginCheckout, trackAddGuest } from "@/lib/ga4"; // ← GA4 tracking imports
import {
  CalendarDays, Users, DollarSign, AlertCircle,
  Plus, Minus, Star, Wifi, Mountain, Car, Coffee,
  MessageSquare, Loader2, ArrowLeft, Info, ChevronDown,
  Baby, Check
} from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/formatCurrency";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";

const amenities = [
  { icon: Wifi, label: "Free Wi-Fi" },
  { icon: Mountain, label: "Mountain View" },
  { icon: Coffee, label: "Breakfast Included" },
  { icon: Car, label: "Free Parking" },
];

const SPECIAL_REQUEST_OPTIONS = [
  "Extra pillows",
  "Late check-out",
  "Early check-in",
  "Airport pickup",
  "Vegetarian meals",
  "High floor",
  "Crib for baby",
];

export default function BookingContent() {
  const searchParams = useSearchParams();
  const roomId = searchParams.get("roomId") || "";
  const requestedRoomName = searchParams.get("roomName") || "";
  const requestedRoomImage = searchParams.get("image") || "/images/room-placeholder.jpg";
  const requestedPricePerNight = Number(searchParams.get("price")) || 0;
  const requestedRoomRating = Number(searchParams.get("rating")) || 0;
  const [roomDetails, setRoomDetails] = useState<{ name: string; price: number; discount?: number; image?: string; images?: string[]; capacity: number; rating?: number; amenities?: string[] } | null>(null);
  const [roomLoading, setRoomLoading] = useState(true);
  const [propertySettings, setPropertySettings] = useState<{ taxRate: number; currency: string; checkInTime: string; checkOutTime: string; arrivalInstructions: string; cancellationPolicy: string; addOns: { id: string; name: string; description: string; price: number; pricingType: "per_booking" | "per_night" | "per_guest_per_night"; active: boolean }[] }>({ taxRate: 10, currency: "USD", checkInTime: "15:00", checkOutTime: "11:00", arrivalInstructions: "", cancellationPolicy: "Free cancellation up to 48 hours before check-in.", addOns: [] });
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    if (!roomId) { setRoomLoading(false); return; }
    const controller = new AbortController();
    setRoomLoading(true);
    fetch(`/api/rooms/${roomId}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("This room is no longer available.");
        return response.json();
      })
      .then((data) => setRoomDetails(data))
      .catch((cause) => { if (cause.name !== "AbortError") setError(cause.message || "Unable to verify room details."); })
      .finally(() => setRoomLoading(false));
    return () => controller.abort();
  }, [roomId]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/property-settings", { cache: "no-store", signal: controller.signal }).then(async (response) => { if (!response.ok) throw new Error("Settings unavailable"); return response.json(); }) .then((data) => setPropertySettings((current) => ({ ...current, ...data }))).catch(() => undefined).finally(() => setSettingsLoaded(true));
    return () => controller.abort();
  }, []);

  const roomName = roomDetails?.name || requestedRoomName;
  const roomImage = roomDetails?.image || roomDetails?.images?.[0] || requestedRoomImage;
  const pricePerNight = roomDetails ? Number(roomDetails.price) * (1 - Math.min(100, Math.max(0, Number(roomDetails.discount || 0))) / 100) : requestedPricePerNight;
  const roomRating = roomDetails?.rating ?? requestedRoomRating;

  const { data: session } = useSession();
  const router = useRouter();

  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [guests, setGuests] = useState(1);
  const [children, setChildren] = useState(0);
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [customRequest, setCustomRequest] = useState("");
  const [error, setError] = useState("");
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

  const handleGuestChange = (delta: number) => {
    setGuests((prev) => {
      const newGuests = Math.min(5, Math.max(1, prev + delta));
      // GA4: add_guest event for guests count
      trackAddGuest({
        guest_count: newGuests,
      });
      return newGuests;
    });
  };

  const handleChildrenChange = (delta: number) => {
    setChildren((prev) => {
      const newChildren = Math.min(5, Math.max(0, prev + delta));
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
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-teal-50/20 pt-20 pb-16">
      <div className="max-w-3xl mx-auto px-4">
        <Link
          href={`/rooms/${roomId}`}
          className="inline-flex items-center gap-1 text-sm text-teal-600 hover:text-teal-800 mb-4 transition"
        >
          <ArrowLeft size={16} /> Back to room
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl shadow-xl p-6 mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="relative w-full sm:w-48 h-32 rounded-xl overflow-hidden">
              <img src={roomImage} alt={roomName} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-800">{roomName}</h1>
              <div className="flex items-center gap-1 mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < roomRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                  />
                ))}
                <span className="text-sm text-gray-500 ml-2">({roomRating}/5)</span>
              </div>
              <p className="text-teal-600 font-bold text-2xl mt-2">
                {money(pricePerNight)}
                <span className="text-sm text-gray-500 font-normal"> / night</span>
              </p>
              <div className="flex flex-wrap gap-3 mt-3">
                {amenities.map((item, i) => (
                  <div key={i} className="flex items-center gap-1 text-gray-600 text-sm">
                    <item.icon size={14} className="text-teal-600" />
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl p-8 shadow-xl space-y-6"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-1">Reservation Details</h2>
          {roomLoading && <p className="text-sm text-teal-700">Verifying current room price and availability details…</p>}
          <p className="text-gray-500 text-sm -mt-2 mb-4">Fill in the details to confirm your stay.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 mb-2 font-medium flex items-center gap-2">
                <CalendarDays size={18} className="text-teal-600" /> Check-in
              </label>
              <DatePicker
                selected={checkIn}
                onChange={(date: Date | null) => setCheckIn(date)}
                selectsStart
                startDate={checkIn}
                endDate={checkOut}
                minDate={today}
                placeholderText="Select check-in"
                className="w-full bg-white/80 border border-gray-200 rounded-xl px-4 py-3.5 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 placeholder-gray-400 transition-all"
                dateFormat="dd MMM yyyy"
                calendarClassName="light-calendar"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 font-medium flex items-center gap-2">
                <CalendarDays size={18} className="text-teal-600" /> Check-out
              </label>
              <DatePicker
                selected={checkOut}
                onChange={(date: Date | null) => setCheckOut(date)}
                selectsEnd
                startDate={checkIn}
                endDate={checkOut}
                minDate={checkIn || today}
                placeholderText="Select check-out"
                className="w-full bg-white/80 border border-gray-200 rounded-xl px-4 py-3.5 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 placeholder-gray-400 transition-all"
                dateFormat="dd MMM yyyy"
                calendarClassName="light-calendar"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 mb-2 font-medium flex items-center gap-2">
                <Users size={18} className="text-teal-600" /> Guests
              </label>
              <div className="flex items-center gap-4">
                <button type="button" onClick={() => handleGuestChange(-1)} disabled={guests <= 1} className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-teal-50 disabled:opacity-40">
                  <Minus size={18} />
                </button>
                <span className="text-xl font-semibold text-gray-800 w-8 text-center">{guests}</span>
                <button type="button" onClick={() => handleGuestChange(1)} disabled={guests >= 5} className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-teal-50 disabled:opacity-40">
                  <Plus size={18} />
                </button>
                <span className="text-sm text-gray-500">Max 5</span>
              </div>
            </div>
            <div>
              <label className="block text-gray-700 mb-2 font-medium flex items-center gap-2">
                <Baby size={18} className="text-teal-600" /> Children
              </label>
              <div className="flex items-center gap-4">
                <button type="button" onClick={() => handleChildrenChange(-1)} disabled={children <= 0} className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-teal-50 disabled:opacity-40">
                  <Minus size={18} />
                </button>
                <span className="text-xl font-semibold text-gray-800 w-8 text-center">{children}</span>
                <button type="button" onClick={() => handleChildrenChange(1)} disabled={children >= 5} className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-teal-50 disabled:opacity-40">
                  <Plus size={18} />
                </button>
                <span className="text-sm text-gray-500">Max 5</span>
              </div>
            </div>
          </div>

          {propertySettings.addOns.some((item) => item.active) && <section className="space-y-3"><div><h3 className="font-semibold text-gray-800">Enhance your stay</h3><p className="text-sm text-gray-500">Optional services priced by the property.</p></div><div className="grid gap-3 sm:grid-cols-2">{propertySettings.addOns.filter((item) => item.active).map((item) => { const selected = selectedAddOnIds.includes(item.id); return <label key={item.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${selected ? "border-cyan-400 bg-cyan-50/70" : "border-gray-200 bg-white hover:border-cyan-200"}`}><input type="checkbox" checked={selected} onChange={() => setSelectedAddOnIds((current) => selected ? current.filter((id) => id !== item.id) : [...current, item.id])} className="mt-1 accent-cyan-700"/><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-gray-800">{item.name}</span><span className="mt-1 block text-xs text-gray-500">{item.description}</span><span className="mt-2 block text-sm font-bold text-cyan-800">{money(item.price)}{item.pricingType === "per_night" ? " / night" : item.pricingType === "per_guest_per_night" ? " / guest / night" : " / stay"}</span></span></label>; })}</div></section>}
          {propertySettings.arrivalInstructions && <aside className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4"><h3 className="text-sm font-semibold text-cyan-900">Arrival information</h3><p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-cyan-900/80">{propertySettings.arrivalInstructions}</p><p className="mt-2 text-xs text-cyan-800">Check-in: {propertySettings.checkInTime} · Check-out: {propertySettings.checkOutTime}</p></aside>}

          <div>
            <label className="block text-gray-700 mb-2 font-medium flex items-center gap-2">
              <MessageSquare size={18} className="text-teal-600" /> Special Requests
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {SPECIAL_REQUEST_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => toggleRequestOption(option)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition border ${
                    selectedRequests.includes(option)
                      ? "bg-teal-500 text-white border-teal-500 shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:border-teal-300"
                  }`}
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
              className="w-full bg-white/80 border border-gray-200 rounded-xl px-4 py-3.5 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 resize-none transition-all"
            />
          </div>

          {nights > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-teal-50/60 backdrop-blur-sm border border-teal-100 rounded-2xl p-5 space-y-3"
            >
              <div className="flex justify-between text-gray-600">
                <span>{money(pricePerNight)} × {nights} night{nights !== 1 ? "s" : ""}</span>
                <span>{money(roomSubtotal)}</span>
              </div>
              {selectedAddOns.map((item) => <div key={item.id} className="flex justify-between text-gray-600"><span>{item.name}</span><span>{money(item.price * (item.pricingType === "per_night" ? nights : item.pricingType === "per_guest_per_night" ? (guests + children) * nights : 1))}</span></div>)}
              <div className="flex justify-between text-gray-600">
                <span>Taxes & fees ({propertySettings.taxRate}%)</span>
                <span>{money(tax)}</span>
              </div>
              <hr className="border-teal-200" />
              <div className="flex justify-between font-bold text-lg text-teal-800">
                <span>Total</span>
                <span>{money(total)}</span>
              </div>
            </motion.div>
          )}

          <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-4">
            <button
              type="button"
              onClick={() => setShowPolicy(!showPolicy)}
              className="flex items-center gap-2 text-amber-700 font-medium text-sm w-full"
            >
              <Info size={16} />
              Cancellation Policy
              <motion.span animate={{ rotate: showPolicy ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown size={16} />
              </motion.span>
            </button>
            <AnimatePresence>
              {showPolicy && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-sm text-amber-600 mt-2 leading-relaxed"
                >
                  {propertySettings.cancellationPolicy}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl"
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
            className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white py-4 rounded-xl font-bold text-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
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
  );
}