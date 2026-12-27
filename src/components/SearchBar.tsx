"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Search, Calendar, X, Users } from "lucide-react";
import { trackSelectDate, trackSearchAvailability } from "@/lib/ga4";
function toLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function SearchBar({ submitLabel = "CHECK AVAILABILITY" }: { submitLabel?: string }) {
  const router = useRouter();
  const guestsId = useId();
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const checkInId = useId();
  const checkOutId = useId();
  const [guests, setGuests] = useState("2");
  const [dateError, setDateError] = useState("");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkoutMinDate = checkIn ? new Date(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate() + 1) : today;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (Boolean(checkIn) !== Boolean(checkOut)) {
      setDateError("Choose both arrival and departure dates, or clear both dates.");
      return;
    }
    setDateError("");
    // GA4: search_availability event
    trackSearchAvailability({
      check_in_date: checkIn ? toLocalDateKey(checkIn) : undefined,
      check_out_date: checkOut ? toLocalDateKey(checkOut) : undefined,
      guests: Number(guests),
    });
    const params = new URLSearchParams();
    if (checkIn) params.append("checkIn", toLocalDateKey(checkIn));
    if (checkOut) params.append("checkOut", toLocalDateKey(checkOut));
    params.set("guests", guests);
    router.push(`/rooms?${params.toString()}`);
  };

  const clearDates = () => {
    setCheckIn(null);
    setCheckOut(null);
    setDateError("");
  };

  return (
    <>
      {(
    <form
      onSubmit={handleSearch}
      // Always row layout — responsive grid is handled by the STILL stylesheet
      className={"search min-w-0" + " still-search-panel relative flex flex-row items-stretch gap-2 sm:gap-3 bg-transparent border border-white/40 rounded-2xl p-2.5 sm:p-4"}
    >
      {/* Check-in */}
      <div className="still-search-field still-search-checkin flex-1 relative min-w-0">
        <label htmlFor={checkInId} className="absolute -top-2.5 left-3 sm:left-4 text-white/90 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider z-10">
          Check‑in
        </label>
        <Calendar className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-white/70 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
        <DatePicker
          id={checkInId}
          aria-label="Check-in date"
          portalId={`${checkInId}-portal`}
          selected={checkIn}
          onChange={(date: Date | null) => {
            setCheckIn(date);
            setDateError("");
            // GA4: select_date event for check-in
            if (date) {
              trackSelectDate({
                check_in_date: toLocalDateKey(date),
              });
            }
            if (date && checkOut && date >= checkOut) {
              setCheckOut(null);
            }
          }}
          selectsStart
          startDate={checkIn}
          endDate={checkOut}
          placeholderText="Add date"
          className="w-full bg-transparent text-white placeholder-white/40 pl-8 sm:pl-10 pr-7 sm:pr-8 py-2.5 sm:py-3.5 text-sm sm:text-base border-b border-white/30 focus:outline-none focus:border-b-teal-400 cursor-pointer transition-all duration-300"
          dateFormat="EEE, dd MMM yyyy"
          showMonthDropdown
          showYearDropdown
          dropdownMode="select"
          showPopperArrow={false}
          calendarClassName="still-datepicker"
          minDate={today}
          maxDate={checkOut ? new Date(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate() - 1) : undefined}
          popperPlacement="bottom-start"
        />
        {checkIn && (
          <button
            type="button"
            onClick={() => { setCheckIn(null); setDateError(""); }}
            className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 text-white/60 hover:text-white/90 p-1 transition-colors"
          >
            <X size={14} className="sm:w-4 sm:h-4" />
          </button>
        )}
      </div>

      {/* Check-out */}
      <div className="still-search-field still-search-checkout flex-1 relative min-w-0">
        <label htmlFor={checkOutId} className="absolute -top-2.5 left-3 sm:left-4 text-white/90 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider z-10">
          Check‑out
        </label>
        <Calendar className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-white/70 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
        <DatePicker
          id={checkOutId}
          aria-label="Check-out date"
          portalId={`${checkOutId}-portal`}
          selected={checkOut}
          onChange={(date: Date | null) => {
            setCheckOut(date);
            setDateError("");
            // GA4: select_date event for check-out
            if (date) {
              trackSelectDate({
                check_out_date: toLocalDateKey(date),
              });
            }
            if (date && checkIn && date < checkIn) {
              setCheckIn(null);
            }
          }}
          selectsEnd
          startDate={checkIn}
          endDate={checkOut}
          minDate={checkoutMinDate}
          placeholderText="Add date"
          className="w-full bg-transparent text-white placeholder-white/40 pl-8 sm:pl-10 pr-7 sm:pr-8 py-2.5 sm:py-3.5 text-sm sm:text-base border-b border-white/30 focus:outline-none focus:border-b-teal-400 cursor-pointer transition-all duration-300"
          dateFormat="EEE, dd MMM yyyy"
          showMonthDropdown
          showYearDropdown
          dropdownMode="select"
          showPopperArrow={false}
          calendarClassName="still-datepicker"
          popperPlacement="bottom-start"
        />
        {checkOut && (
          <button
            type="button"
            onClick={() => { setCheckOut(null); setDateError(""); }}
            className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 text-white/60 hover:text-white/90 p-1 transition-colors"
          >
            <X size={14} className="sm:w-4 sm:h-4" />
          </button>
        )}
      </div>

      {/* Guest capacity filter */}
      <div className="still-search-field still-search-guests relative min-w-0">
        <label htmlFor={guestsId} className="sr-only">Guests</label>
        <Users className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-white/70 w-4 h-4 pointer-events-none" aria-hidden="true" />
        <select
          id={guestsId}
          value={guests}
          onChange={(event) => setGuests(event.target.value)}
          aria-label="Number of guests"
          className="w-full bg-transparent text-white pl-8 pr-6 py-3 border-b border-white/30 focus:outline-none focus:border-b-teal-400"
        >
          {[1,2,3,4,5,6,7,8,9,10,11,12].map((count) => (
            <option key={count} value={String(count)} className="text-slate-900">
              {count} {count === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </div>

      {/* Search Button — icon only on mobile, text + icon on sm+ */}
      <button
        type="submit"
        aria-label={submitLabel}
        className="shrink-0 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:from-teal-600 hover:to-emerald-600 px-3 py-2.5 sm:px-6 sm:py-3.5"
      >
        <Search size={18} className="sm:w-5 sm:h-5" />
        <span>{submitLabel}</span>
      </button>

      {dateError && <p className="still-search-error" role="alert">{dateError}</p>}

      {/* Clear Dates – small, absolute top-right */}
      {checkIn && checkOut && (
        <button
          type="button"
          onClick={clearDates}
          className="absolute -top-5 right-0 text-[10px] sm:text-xs text-teal-400/80 hover:text-teal-300 underline underline-offset-2"
        >
          Clear dates
        </button>
      )}
    </form>
      )}
      <style jsx global>{`.still-search-panel{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;align-items:center;gap:10px!important;padding:17px!important;border:1px solid rgba(241,239,230,.26)!important;border-radius:20px!important;background:rgba(14,21,16,.52)!important;box-shadow:0 24px 70px rgba(0,0,0,.18);backdrop-filter:blur(18px)}
.still-search-panel>div{min-width:0}
.still-search-panel label{color:var(--st-moss-mineral)!important;letter-spacing:.16em!important;font:8px var(--st-mono)!important}
.still-search-panel :where(input,.react-datepicker-wrapper input){min-height:44px!important;width:100%;padding:12px 8px 8px!important;background:transparent!important;border:0!important;border-bottom:1px solid rgba(241,239,230,.28)!important;border-radius:0!important;color:var(--st-warm-paper)!important;font:12px var(--st-sans)!important;box-shadow:none!important}
.still-search-panel :where(input)::placeholder{color:rgba(241,239,230,.55)!important}
.still-search-panel :where(input):focus{border-bottom-color:var(--st-volt-citron)!important;box-shadow:none!important}
.still-search-panel svg{color:var(--st-moss-mineral)!important}
.still-search-panel button[type=submit]{min-height:48px;min-width:116px;padding-inline:22px!important;border-radius:999px!important;background:var(--st-volt-citron)!important;border:1px solid var(--st-volt-citron)!important;color:var(--st-forest-ink)!important;box-shadow:none!important;font-size:10px;letter-spacing:.13em;text-transform:uppercase}
.still-search-panel button[type=submit]:hover{background:var(--st-warm-paper)!important;border-color:var(--st-warm-paper)!important}
.still-search-panel button:not([type=submit]){color:var(--st-warm-paper)!important}
@media(max-width:767px){.still-search-panel{grid-template-columns:1fr 1fr!important;gap:8px 12px!important;padding:14px!important;border-radius:16px!important}
.still-search-panel button[type=submit]{grid-column:1/-1;width:100%;min-height:46px}}
@media(max-width:480px){.still-search-panel{grid-template-columns:1fr!important}
.still-search-panel button[type=submit]{grid-column:1}}
:where(.btn--volt,.still-booking-submit,.still-about-primary-link,.still-newsletter-submit,.still-rooms-date-search button[type=submit],.still-search-panel button[type=submit]){background:var(--volt,#D9FB62)!important;background-image:none!important;color:var(--forest,#17211B)!important;border:1px solid var(--volt,#D9FB62)!important;font-weight:700;box-shadow:none}
:where(.btn--volt,.still-booking-submit,.still-about-primary-link,.still-newsletter-submit,.still-rooms-date-search button[type=submit],.still-search-panel button[type=submit]):hover{background:var(--volt,#D9FB62)!important;color:var(--forest,#17211B)!important;border-color:var(--volt,#D9FB62)!important;filter:brightness(.96)}
.still-search-panel{gap:12px!important}
.still-search-panel :where(.react-datepicker-wrapper,.react-datepicker__input-container){display:block;width:100%}
.still-search-panel input{min-height:48px!important;font-size:14px!important}
.still-search-panel button[type=submit]{min-height:48px;padding-inline:18px}
@media(max-width:767px){.still-search-panel{grid-template-columns:minmax(0,1fr)!important}
.still-search-panel>*{min-width:0}
.still-search-panel input{min-height:48px!important}
.still-search-panel button[type=submit]{width:100%}}


.search{min-width:0;width:100%}
`}</style>
    </>
  );
}