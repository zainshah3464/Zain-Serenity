"use client";

import { useId, useState, type FormEvent } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useRouter } from "next/navigation";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Search, Calendar, X, Users } from "lucide-react";
import { trackSelectDate, trackSearchAvailability } from "@/lib/ga4";

type SearchBarProps = {
  submitLabel?: string;
  variant?: "default" | "hero";
};

function toLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

export default function SearchBar({
  submitLabel = "CHECK AVAILABILITY",
  variant = "default",
}: SearchBarProps) {
  const router = useRouter();
  const isMobilePicker = useMediaQuery("(max-width: 767px)");
  const isCompactMobile = useMediaQuery("(max-width: 380px)");
  const guestsId = useId();
  const checkInId = useId();
  const checkOutId = useId();
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [guests, setGuests] = useState("2");
  const [dateError, setDateError] = useState("");

  const today = startOfToday();
  const checkoutMinDate = checkIn
    ? new Date(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate() + 1)
    : today;
  const dateFormat = isMobilePicker
    ? isCompactMobile
      ? "dd MMM yy"
      : "dd MMM yyyy"
    : "EEE, dd MMM yyyy";

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (Boolean(checkIn) !== Boolean(checkOut)) {
      setDateError("Choose both arrival and departure dates, or clear both dates.");
      return;
    }

    if (checkIn && checkOut && checkOut <= checkIn) {
      setDateError("Departure must be at least one day after arrival.");
      return;
    }

    setDateError("");
    trackSearchAvailability({
      check_in_date: checkIn ? toLocalDateKey(checkIn) : undefined,
      check_out_date: checkOut ? toLocalDateKey(checkOut) : undefined,
      guests: Number(guests),
    });

    const params = new URLSearchParams();
    if (checkIn) params.set("checkIn", toLocalDateKey(checkIn));
    if (checkOut) params.set("checkOut", toLocalDateKey(checkOut));
    params.set("guests", guests);
    router.push(`/rooms?${params.toString()}`);
  }

  function clearDates() {
    setCheckIn(null);
    setCheckOut(null);
    setDateError("");
  }

  function handleCheckInChange(date: Date | null) {
    setCheckIn(date);
    setDateError("");

    if (date) {
      trackSelectDate({ check_in_date: toLocalDateKey(date) });
    }

    if (date && checkOut && date >= checkOut) {
      setCheckOut(null);
    }
  }

  function handleCheckOutChange(date: Date | null) {
    setCheckOut(date);
    setDateError("");

    if (date) {
      trackSelectDate({ check_out_date: toLocalDateKey(date) });
    }
  }

  return (
    <>
      <form
        onSubmit={handleSearch}
        noValidate
        className={`search still-search-panel still-search-panel--${variant}`}
        data-search-variant={variant}
      >
        <div className="still-search-field still-search-checkin">
          <label htmlFor={checkInId}>CHECK-IN</label>
          <Calendar aria-hidden="true" />
          <DatePicker
            id={checkInId}
            aria-label="Check-in date"
            portalId={`${checkInId}-portal`}
            selected={checkIn}
            onChange={handleCheckInChange}
            selectsStart
            startDate={checkIn}
            endDate={checkOut}
            placeholderText="Add date"
            className="still-search-date-input"
            dateFormat={dateFormat}
            showMonthDropdown
            showYearDropdown
            dropdownMode="select"
            showPopperArrow={false}
            calendarClassName="still-datepicker"
            minDate={today}
            maxDate={
              checkOut
                ? new Date(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate() - 1)
                : undefined
            }
            popperPlacement={isMobilePicker ? "bottom" : "bottom-start"}
            withPortal={isMobilePicker}
          />
          {checkIn && (
            <button
              type="button"
              className="still-search-clear-one"
              onClick={() => {
                setCheckIn(null);
                setDateError("");
              }}
              aria-label="Clear check-in date"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="still-search-field still-search-checkout">
          <label htmlFor={checkOutId}>CHECK-OUT</label>
          <Calendar aria-hidden="true" />
          <DatePicker
            id={checkOutId}
            aria-label="Check-out date"
            portalId={`${checkOutId}-portal`}
            selected={checkOut}
            onChange={handleCheckOutChange}
            selectsEnd
            startDate={checkIn}
            endDate={checkOut}
            minDate={checkoutMinDate}
            placeholderText="Add date"
            className="still-search-date-input"
            dateFormat={dateFormat}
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
              className="still-search-clear-one"
              onClick={() => {
                setCheckOut(null);
                setDateError("");
              }}
              aria-label="Clear check-out date"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="still-search-field still-search-guests">
          <label className="sr-only" htmlFor={guestsId}>Number of guests</label>
          <Users aria-hidden="true" />
          <select
            id={guestsId}
            value={guests}
            onChange={(event) => setGuests(event.target.value)}
            aria-label="Number of guests"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((count) => (
              <option key={count} value={String(count)}>
                {count} {count === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="still-search-submit" aria-label={submitLabel}>
          <Search size={17} aria-hidden="true" />
          <span>{submitLabel}</span>
        </button>

        {dateError && (
          <p className="still-search-error" role="alert" aria-live="polite">
            {dateError}
          </p>
        )}

        {checkIn && checkOut && (
          <button type="button" onClick={clearDates} className="still-search-clear-all">
            Clear dates
          </button>
        )}
      </form>

      <style jsx global>{`
        .still-search-panel--default {
          display: grid !important;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(132px, 0.72fr) minmax(170px, auto);
          align-items: end;
          gap: 12px !important;
          width: 100%;
          min-width: 0;
          padding: 16px !important;
          border: 1px solid rgba(241, 239, 230, 0.24) !important;
          border-radius: 18px !important;
          background: rgba(14, 21, 16, 0.66) !important;
          box-shadow: 0 20px 52px rgba(0, 0, 0, 0.2);
          backdrop-filter: blur(16px);
        }
        .still-search-panel--default .still-search-field {
          position: relative;
          display: grid;
          align-content: end;
          gap: 7px;
          min-width: 0;
        }
        .still-search-panel--default .still-search-field > label:not(.sr-only) {
          position: static !important;
          display: block;
          width: fit-content;
          margin: 0;
          color: rgba(241, 239, 230, 0.72) !important;
          font: 9px/1.3 var(--st-mono) !important;
          letter-spacing: 0.14em !important;
          text-transform: uppercase;
        }
        .still-search-panel--default .still-search-field > label.sr-only {
          position: absolute !important;
          width: 1px !important;
          height: 1px !important;
          padding: 0 !important;
          margin: -1px !important;
          overflow: hidden !important;
          clip: rect(0, 0, 0, 0) !important;
          white-space: nowrap !important;
          border: 0 !important;
        }
        .still-search-panel--default .still-search-field > svg {
          position: absolute;
          left: 11px !important;
          bottom: 16px;
          top: auto !important;
          width: 15px;
          height: 15px;
          color: var(--st-moss-mineral) !important;
          pointer-events: none;
          transform: none !important;
        }
        .still-search-panel--default :where(.react-datepicker-wrapper, .react-datepicker__input-container) {
          display: block;
          width: 100%;
          min-width: 0;
        }
        .still-search-panel--default .react-datepicker-wrapper input {
          display: block;
          width: 100% !important;
          min-width: 0;
          min-height: 48px !important;
          padding: 10px 32px 10px 38px !important;
          border: 1px solid rgba(241, 239, 230, 0.24) !important;
          border-radius: 10px !important;
          background: rgba(241, 239, 230, 0.055) !important;
          color: var(--st-warm-paper) !important;
          font: 12px/1.35 var(--st-sans) !important;
          box-shadow: none !important;
          outline: none;
          cursor: pointer;
        }
        .still-search-panel--default .react-datepicker-wrapper input::placeholder {
          color: rgba(241, 239, 230, 0.58) !important;
        }
        .still-search-panel--default .react-datepicker-wrapper input:focus-visible {
          border-color: var(--st-volt-citron) !important;
          outline: 2px solid rgba(217, 251, 98, 0.22);
          outline-offset: 2px;
        }
        .still-search-panel--default .still-search-clear-one {
          position: absolute;
          right: 5px;
          bottom: 8px;
          z-index: 2;
          display: grid;
          width: 28px;
          height: 28px;
          place-items: center;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: transparent;
          color: rgba(241, 239, 230, 0.72);
        }
        .still-search-panel--default .still-search-clear-one:hover {
          background: rgba(241, 239, 230, 0.1);
          color: var(--st-warm-paper);
        }
        .still-search-panel--default .still-search-guests select {
          display: block;
          width: 100%;
          min-width: 0;
          min-height: 48px;
          padding: 10px 28px 10px 38px;
          border: 1px solid rgba(241, 239, 230, 0.24);
          border-radius: 10px;
          background: rgba(241, 239, 230, 0.055);
          color: var(--st-warm-paper);
          font: 12px var(--st-sans);
          appearance: none;
        }
        .still-search-panel--default .still-search-guests option {
          color: #17211b;
          background: #fbfaf5;
        }
        .still-search-panel--default .still-search-submit {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          min-width: 0;
          min-height: 48px;
          padding: 11px 18px;
          border: 1px solid var(--st-volt-citron) !important;
          border-radius: 999px !important;
          background: var(--st-volt-citron) !important;
          color: #17211b !important;
          font: 600 9px/1.25 var(--st-mono) !important;
          letter-spacing: 0.1em;
          text-align: center;
          text-transform: uppercase;
          white-space: normal;
          box-shadow: none !important;
          transition: transform 0.18s ease, filter 0.18s ease;
        }
        .still-search-panel--default .still-search-submit:hover {
          transform: translateY(-1px);
          filter: brightness(0.96);
        }
        .still-search-panel--default .still-search-error {
          grid-column: 1 / -1;
          margin: 0;
          padding: 9px 12px;
          border: 1px solid rgba(228, 122, 95, 0.35);
          border-radius: 9px;
          background: rgba(228, 122, 95, 0.12);
          color: #f2b29f;
          font-size: 11px;
          line-height: 1.5;
        }
        .still-search-panel--default .still-search-clear-all {
          grid-column: 1 / -1;
          justify-self: end;
          min-height: 30px;
          padding: 3px 6px;
          border: 0;
          background: transparent;
          color: rgba(241, 239, 230, 0.68) !important;
          font: 9px var(--st-mono);
          letter-spacing: 0.1em;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .still-search-panel--default .still-search-clear-all:hover {
          color: var(--st-volt-citron) !important;
        }
        .react-datepicker-popper { z-index: 1100 !important; }
        .still-datepicker {
          overflow: hidden;
          border: 1px solid var(--st-line) !important;
          border-radius: 16px !important;
          background: var(--st-soft-surface) !important;
          color: var(--st-forest-ink) !important;
          font-family: var(--st-sans) !important;
          box-shadow: 0 18px 55px rgba(0, 0, 0, 0.2) !important;
        }
        .still-datepicker .react-datepicker__header {
          border-bottom: 1px solid var(--st-line) !important;
          background: var(--st-paper-muted) !important;
        }
        .still-datepicker :where(.react-datepicker__current-month, .react-datepicker-time__header, .react-datepicker-year-header) {
          color: var(--st-forest-ink) !important;
          font-family: var(--st-serif) !important;
          font-size: 16px;
          font-weight: 400;
        }
        .still-datepicker :where(.react-datepicker__day-name, .react-datepicker__day, .react-datepicker__time-name) {
          color: var(--st-forest-ink) !important;
        }
        .still-datepicker .react-datepicker__day--disabled {
          color: var(--st-muted-ink) !important;
          opacity: 0.38;
          cursor: not-allowed;
        }
        .still-datepicker .react-datepicker__day--outside-month {
          color: var(--st-muted-ink) !important;
          opacity: 0.55;
        }
        .still-datepicker :where(.react-datepicker__day--selected, .react-datepicker__day--keyboard-selected, .react-datepicker__day--in-range, .react-datepicker__day--in-selecting-range) {
          border-radius: 8px !important;
          background: var(--st-action-primary-bg) !important;
          color: var(--st-action-primary-fg) !important;
        }
        .still-datepicker .react-datepicker__day:hover {
          border-radius: 8px !important;
          background: var(--st-paper-muted) !important;
          color: var(--st-forest-ink) !important;
        }
        .still-datepicker :where(select, .react-datepicker__month-select, .react-datepicker__year-select) {
          border: 1px solid var(--st-line);
          border-radius: 7px;
          background: var(--st-soft-surface);
          color: var(--st-forest-ink);
        }
        @media (max-width: 1023px) {
          .still-search-panel--default {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .still-search-panel--default .still-search-guests { grid-column: 1; }
          .still-search-panel--default .still-search-submit { grid-column: 2; }
        }
        @media (max-width: 767px) {
          .still-search-panel--default {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            align-items: stretch;
            gap: 12px 10px !important;
            padding: 14px !important;
            border-radius: 16px !important;
            background: rgba(14, 21, 16, 0.76) !important;
            backdrop-filter: blur(18px);
          }
          .still-search-panel--default .still-search-field { min-width: 0; }
          .still-search-panel--default .still-search-field > label:not(.sr-only) { font-size: 8px !important; }
          .still-search-panel--default .react-datepicker-wrapper input {
            min-height: 46px !important;
            padding-left: 34px !important;
            padding-right: 27px !important;
            font-size: 11px !important;
          }
          .still-search-panel--default .still-search-field > svg {
            left: 9px !important;
            bottom: 15px;
            width: 14px;
            height: 14px;
          }
          .still-search-panel--default .still-search-clear-one {
            right: 2px;
            bottom: 7px;
            width: 25px;
            height: 25px;
          }
          .still-search-panel--default .still-search-guests,
          .still-search-panel--default .still-search-submit {
            grid-column: 1 / -1;
            width: 100%;
            justify-self: stretch;
          }
          .still-search-panel--default .still-search-guests select { min-height: 48px; }
          .still-search-panel--default .still-search-submit { min-height: 50px; }
          .react-datepicker__portal {
            position: fixed;
            z-index: 1200;
            inset: 0;
            display: flex;
            align-items: flex-end !important;
            justify-content: center;
            padding: 0 0 env(safe-area-inset-bottom);
            background: rgba(7, 12, 9, 0.62);
            backdrop-filter: blur(5px);
          }
          .react-datepicker__portal .still-datepicker {
            width: min(100%, 520px);
            max-width: 520px;
            margin: 0;
            border-radius: 22px 22px 0 0 !important;
            box-shadow: 0 -18px 54px rgba(0, 0, 0, 0.22) !important;
          }
          .react-datepicker__portal .react-datepicker__month-container { float: none; width: 100%; }
          .react-datepicker__portal .react-datepicker__month { margin: 10px 14px 14px; }
          .react-datepicker__portal .react-datepicker__day-name,
          .react-datepicker__portal .react-datepicker__day {
            width: 2.3rem;
            line-height: 2.3rem;
            margin: 0.12rem;
          }
        }
        @media (max-width: 380px) {
          .still-search-panel--default { gap: 10px 8px !important; padding: 12px !important; }
          .still-search-panel--default .react-datepicker-wrapper input { font-size: 10px !important; }
          .still-search-panel--default .still-search-submit { font-size: 8px !important; letter-spacing: 0.07em; }
          .react-datepicker__portal .react-datepicker__day-name,
          .react-datepicker__portal .react-datepicker__day {
            width: 2.05rem;
            line-height: 2.05rem;
            margin: 0.08rem;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .still-search-panel--default :where(button, input, select) { transition-duration: 0.01ms !important; }
          .react-datepicker__portal { backdrop-filter: none; }
        }
        .search { min-width: 0; width: 100%; }
      `}</style>
    </>
  );
}
