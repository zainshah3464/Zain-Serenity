"use client";

import { useId, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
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
  const isMobilePicker = useMediaQuery("(max-width: 767px)");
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
          popperPlacement={isMobilePicker ? "bottom" : "bottom-start"}
          withPortal={isMobilePicker}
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
          popperPlacement={isMobilePicker ? "bottom" : "bottom-start"}
          withPortal={isMobilePicker}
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
          className="still-search-clear"
        >
          Clear dates
        </button>
      )}
    </form>
      )}
      <style jsx global>{`
.still-search-panel {
  display:grid!important;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(132px,.72fr) minmax(170px,auto);
  align-items:end; gap:12px!important; width:100%; min-width:0; padding:16px!important;
  border:1px solid rgba(241,239,230,.24)!important; border-radius:18px!important;
  background:rgba(14,21,16,.66)!important; box-shadow:0 20px 52px rgba(0,0,0,.2); backdrop-filter:blur(16px);
}
.still-search-panel .still-search-field { display:grid; min-width:0; align-content:start; gap:6px; }
.still-search-panel .still-search-field>label {
  position:static!important; inset:auto!important; display:block; width:fit-content; margin:0 0 1px;
  color:rgba(241,239,230,.74)!important; font:9px/1.3 var(--st-mono)!important;
  letter-spacing:.15em!important; text-transform:uppercase;
}
.still-search-panel .still-search-field>svg {
  left:11px!important; top:auto!important; bottom:14px; width:16px; height:16px;
  transform:none!important; color:var(--st-moss-mineral)!important;
}
.still-search-panel :where(.react-datepicker-wrapper,.react-datepicker__input-container) { display:block; width:100%; min-width:0; }
.still-search-panel .react-datepicker-wrapper input {
  display:block; width:100%!important; min-width:0; min-height:48px!important;
  padding:10px 32px 10px 38px!important; border:1px solid rgba(241,239,230,.24)!important;
  border-radius:10px!important; background:rgba(241,239,230,.055)!important;
  color:var(--st-warm-paper)!important; font:12px/1.35 var(--st-sans)!important;
  box-shadow:none!important; outline:none; cursor:pointer;
}
.still-search-panel .react-datepicker-wrapper input::placeholder { color:rgba(241,239,230,.55)!important; }
.still-search-panel .react-datepicker-wrapper input:focus-visible {
  border-color:var(--st-volt-citron)!important; outline:2px solid rgba(217,251,98,.22); outline-offset:2px;
}
.still-search-panel .still-search-field>button {
  right:7px!important; top:auto!important; bottom:8px; display:grid; width:30px; height:30px;
  place-items:center; padding:0; border-radius:50%; color:rgba(241,239,230,.68)!important;
}
.still-search-panel .still-search-field>button:hover { background:rgba(241,239,230,.1); color:var(--st-warm-paper)!important; }
.still-search-panel .still-search-guests>label { min-height:12px; }
.still-search-panel .still-search-guests>svg { bottom:15px; }
.still-search-panel .still-search-guests select {
  width:100%; min-width:0; min-height:48px; padding:10px 28px 10px 38px;
  border:1px solid rgba(241,239,230,.24); border-radius:10px;
  background:rgba(241,239,230,.055); color:var(--st-warm-paper); font:12px var(--st-sans);
}
.still-search-panel .still-search-guests option { color:#17211B; background:#FBFAF5; }
.still-search-panel button[type=submit] {
  display:inline-flex; align-items:center; justify-content:center; gap:9px;
  min-width:0; min-height:48px; padding:11px 18px!important;
  border:1px solid var(--st-volt-citron)!important; border-radius:999px!important;
  background:var(--st-volt-citron)!important; color:#17211B!important;
  font:600 9px/1.25 var(--st-mono)!important; letter-spacing:.1em; text-align:center;
  text-transform:uppercase; white-space:normal; box-shadow:none!important;
  transition:transform .18s ease,filter .18s ease;
}
.still-search-panel button[type=submit]:hover { transform:translateY(-1px); filter:brightness(.96); }
.still-search-panel button[type=submit]:active { transform:translateY(0); }
.still-search-panel .still-search-error {
  grid-column:1/-1; margin:0; padding:9px 12px; border:1px solid rgba(228,122,95,.35);
  border-radius:9px; background:rgba(228,122,95,.12); color:#F2B29F; font-size:11px; line-height:1.5;
}
.still-search-panel .still-search-clear {
  grid-column:1/-1; justify-self:end; min-height:30px; padding:3px 6px;
  color:rgba(241,239,230,.68)!important; font:9px var(--st-mono); letter-spacing:.1em;
  text-decoration:underline; text-underline-offset:3px;
}
.still-search-panel .still-search-clear:hover { color:var(--st-volt-citron)!important; }
.react-datepicker-popper { z-index:1100!important; }
.still-datepicker {
  overflow:hidden; border:1px solid var(--st-line)!important; border-radius:16px!important;
  background:var(--st-soft-surface)!important; color:var(--st-forest-ink)!important;
  font-family:var(--st-sans)!important; box-shadow:0 18px 55px rgba(0,0,0,.2)!important;
}
.still-datepicker .react-datepicker__header { border-bottom:1px solid var(--st-line)!important; background:var(--st-paper-muted)!important; }
.still-datepicker :where(.react-datepicker__current-month,.react-datepicker-time__header,.react-datepicker-year-header) {
  color:var(--st-forest-ink)!important; font-family:var(--st-serif)!important; font-size:16px; font-weight:400;
}
.still-datepicker :where(.react-datepicker__day-name,.react-datepicker__day,.react-datepicker__time-name) { color:var(--st-forest-ink)!important; }
.still-datepicker .react-datepicker__day--disabled { color:var(--st-muted-ink)!important; opacity:.38; cursor:not-allowed; }
.still-datepicker .react-datepicker__day--outside-month { color:var(--st-muted-ink)!important; opacity:.55; }
.still-datepicker :where(.react-datepicker__day--selected,.react-datepicker__day--keyboard-selected,.react-datepicker__day--in-range,.react-datepicker__day--in-selecting-range) {
  border-radius:8px!important; background:var(--st-action-primary-bg)!important; color:var(--st-action-primary-fg)!important;
}
.still-datepicker .react-datepicker__day:hover {
  border-radius:8px!important; background:var(--st-paper-muted)!important; color:var(--st-forest-ink)!important;
}
.still-datepicker :where(select,.react-datepicker__month-select,.react-datepicker__year-select) {
  border:1px solid var(--st-line); border-radius:7px; background:var(--st-soft-surface); color:var(--st-forest-ink);
}
@media(max-width:1023px) {
  .still-search-panel { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
  .still-search-panel .still-search-guests { grid-column:1; }
  .still-search-panel button[type=submit] { grid-column:2; width:100%; }
}
@media(max-width:767px) {
  .still-search-panel {
    grid-template-columns:repeat(2,minmax(0,1fr))!important; align-items:end; gap:12px 10px!important;
    padding:14px!important; border-radius:16px!important; background:rgba(14,21,16,.76)!important;
    backdrop-filter:blur(18px);
  }
  .still-search-panel .still-search-field { min-width:0; }
  .still-search-panel .still-search-field>label { font-size:8px!important; }
  .still-search-panel .react-datepicker-wrapper input { min-height:48px!important; padding-left:34px!important; padding-right:28px!important; font-size:11px!important; }
  .still-search-panel .still-search-field>svg { left:9px!important; bottom:15px; width:14px; height:14px; }
  .still-search-panel .still-search-field>button { right:3px!important; bottom:9px; width:26px; height:26px; }
  .still-search-panel .still-search-guests { grid-column:1/-1; }
  .still-search-panel .still-search-guests select { min-height:48px; }
  .still-search-panel button[type=submit] { grid-column:1/-1; width:100%; min-height:48px; }
  .react-datepicker__portal {
    position:fixed; z-index:1200; inset:0; display:flex; align-items:flex-end!important; justify-content:center;
    padding:0 0 env(safe-area-inset-bottom); background:rgba(7,12,9,.56); backdrop-filter:blur(5px);
  }
  .react-datepicker__portal .still-datepicker {
    width:min(100%,520px); max-width:520px; margin:0; border-radius:22px 22px 0 0!important;
    box-shadow:0 -18px 54px rgba(0,0,0,.22)!important;
  }
  .react-datepicker__portal .react-datepicker__month-container { float:none; width:100%; }
  .react-datepicker__portal .react-datepicker__month { margin:10px 14px 14px; }
  .react-datepicker__portal .react-datepicker__day-name,
  .react-datepicker__portal .react-datepicker__day { width:2.3rem; line-height:2.3rem; margin:.12rem; }
}
@media(max-width:380px) {
  .still-search-panel { gap:10px 8px!important; padding:12px!important; }
  .still-search-panel .react-datepicker-wrapper input { font-size:10px!important; }
  .still-search-panel button[type=submit] { font-size:8px!important; letter-spacing:.07em; }
  .react-datepicker__portal .react-datepicker__day-name,
  .react-datepicker__portal .react-datepicker__day { width:2.05rem; line-height:2.05rem; margin:.08rem; }
}
@media(prefers-reduced-motion:reduce) {
  .still-search-panel :where(button,input,select) { transition-duration:.01ms!important; }
  .react-datepicker__portal { backdrop-filter:none; }
}
.search { min-width:0; width:100%; }
`}</style>
    </>
  );
}