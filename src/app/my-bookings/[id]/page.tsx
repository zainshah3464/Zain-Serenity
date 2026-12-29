"use client";


import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Users, Download, Clock3, ReceiptText } from "lucide-react";
import { formatStayDate } from "@/lib/formatStayDate";
import { formatCurrency } from "@/lib/formatCurrency";
import BookingMessages from "@/components/BookingMessages";
type Booking = {
  _id: string;
  roomId: string;
  roomName?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  children?: number;
  specialRequests?: string;
  totalPrice: number;
  currency?: string;
  status: string;
  createdAt: string;
  subtotal?: number;
  taxAmount?: number;
  cancellationRequest?: { status: string; reason: string; requestedAt: string };
  payment?: { amountPaid: number; refundedAmount: number; status: string; currency: string };
};

export default function GuestBookingDetailPage() {
  const params = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/bookings/" + encodeURIComponent(params.id), { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load reservation.");
        if (!data.booking) throw new Error("Reservation not found.");
        setBooking({ ...data.booking, payment: data.payment });
      })
      .catch((cause) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Unable to load reservation.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [params.id]);

  if (loading) {
    return (
      <div className="reservation-detail-skeleton still-booking-detail-skeleton" role="status" aria-busy="true" aria-label="Loading reservation">
        <span /><span /><span /><div><i /><i /></div><i /><i />
        <span className="sr-only">Loading reservation…</span>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className={`page min-w-0 isolate page-shell still-guest-booking-detail`} data-sola-screen="guest-booking-detail">
        <div className="still-guest-booking-state">
          <p className="eyebrow">GUEST SPACE / RESERVATION</p>
          <h1>We couldn&apos;t find this stay.</h1>
          <p role="alert">{error || "Reservation not found."}</p>
          <Link href="/my-bookings" className="btn btn--volt"><ArrowLeft size={15} /> MY BOOKINGS</Link>
        </div>
      </div>
    );
  }

  const currency = booking.currency || booking.payment?.currency || "USD";
  const reference = booking._id.slice(-8).toUpperCase();
  const amountPaid = booking.payment?.amountPaid || 0;
  const refunded = booking.payment?.refundedAmount || 0;
  const statusTone = ["confirmed", "checked_in", "checked_out"].includes(booking.status)
    ? "checked"
    : ["cancelled", "expired", "no_show"].includes(booking.status) ? "cancelled" : "pending";

  return (
    <>
      {(
    <div className="page-shell still-guest-booking-detail" data-sola-screen="guest-booking-detail">
      <div className="still-guest-booking-inner">
        <Link href="/my-bookings" className="still-guest-booking-back">
          <ArrowLeft size={15} aria-hidden="true" /> ALL RESERVATIONS
        </Link>

        <header className="still-guest-booking-heading">
          <div>
            <p className="eyebrow">GUEST SPACE / RESERVATION DETAIL</p>
            <h1>Your reservation<br /><em>details.</em></h1>
            <p className="still-guest-booking-reference">REFERENCE / {reference}</p>
          </div>
          <span className={"still-booking-status status " + statusTone}>
            {booking.status.replaceAll("_", " ")}
          </span>
        </header>

        <div className="still-guest-booking-grid">
          <div className="still-guest-booking-primary">
            <section className="still-guest-booking-card">
              <p className="eyebrow">THE SELECTED ROOM</p>
              <h2>{booking.roomName || "Room reservation"}</h2>
              <div className="still-booking-facts">
                <div><CalendarDays size={17} /><span><small>YOUR STAY</small><strong>{formatStayDate(booking.checkIn)} – {formatStayDate(booking.checkOut)}</strong></span></div>
                <div><Users size={17} /><span><small>GUESTS</small><strong>{booking.guests} adults{booking.children ? " · " + booking.children + " children" : ""}</strong></span></div>
                <div><Clock3 size={17} /><span><small>RESERVED ON</small><strong>{new Date(booking.createdAt).toLocaleDateString()}</strong></span></div>
                <div><ReceiptText size={17} /><span><small>PAYMENT STATUS</small><strong>{booking.payment?.status || "Unpaid / not recorded"}</strong></span></div>
              </div>
              {booking.specialRequests && (
                <div className="still-booking-note">
                  <p className="eyebrow">SPECIAL REQUESTS</p>
                  <p>{booking.specialRequests}</p>
                </div>
              )}
              {booking.cancellationRequest && (
                <div className="still-booking-note still-booking-note--notice">
                  <p className="eyebrow">CANCELLATION REQUEST / {booking.cancellationRequest.status.toUpperCase()}</p>
                  <p>{booking.cancellationRequest.reason}</p>
                  <small>Requested {new Date(booking.cancellationRequest.requestedAt).toLocaleString()}</small>
                </div>
              )}
            </section>

            <BookingMessages bookingId={booking._id} />
          </div>

          <aside className="still-guest-booking-summary">
            <p className="eyebrow">RESERVATION / PRICE SNAPSHOT</p>
            <h2>Price breakdown.</h2>
            <div className="still-price-line"><span>Room subtotal</span><strong>{formatCurrency(booking.subtotal ?? booking.totalPrice, currency)}</strong></div>
            <div className="still-price-line"><span>Taxes &amp; fees</span><strong>{formatCurrency(booking.taxAmount || 0, currency)}</strong></div>
            <div className="still-price-line still-price-total"><span>Reservation total</span><strong>{formatCurrency(booking.totalPrice, currency)}</strong></div>
            <div className="still-payment-snapshot">
              <div><span>Recorded paid</span><strong>{formatCurrency(amountPaid, currency)}</strong></div>
              <div><span>Recorded refunded</span><strong>{formatCurrency(refunded, currency)}</strong></div>
            </div>
            <div className="still-booking-document-actions">
              <a href={"/api/bookings/" + booking._id + "/invoice"} className="btn btn--volt"><Download size={15} /> DOWNLOAD INVOICE</a>
              {["confirmed", "checked_in", "checked_out"].includes(booking.status) && (
                <a href={"/my-bookings/" + booking._id + "/voucher"} target="_blank" rel="noreferrer" className="btn btn--outline">VIEW VOUCHER <ArrowLeft size={14} /></a>
              )}
            </div>
            <p className="still-payment-disclaimer">The invoice reflects booking pricing and manually recorded payment entries. It is not a card processor receipt or settlement confirmation.</p>
          </aside>
        </div>
      </div>
    </div>
      )}
      <style jsx global>{`.still-guest-booking-detail{width:min(100%,1100px);max-width:1100px;padding:clamp(34px,5vw,64px) 20px!important;color:var(--st-forest-ink)}
.still-guest-booking-detail h1,.still-guest-booking-detail h2{color:var(--st-forest-ink)!important;font-family:var(--st-serif)!important;font-weight:400!important;letter-spacing:-.04em}
.still-guest-booking-detail>header>div>p:first-child{color:var(--st-clay-coral)!important}
.still-guest-booking-detail :where(.bg-white,.bg-slate-50,.bg-cyan-50,.bg-rose-50,.bg-amber-50){background:var(--st-soft-surface)!important;border-color:var(--st-line)!important}
.still-guest-booking-detail :where(.text-slate-900,.text-slate-800,.text-slate-700,.text-slate-600,.text-slate-500,.text-cyan-700,.text-cyan-800){color:var(--st-muted-ink)!important}
.still-guest-booking-detail :where(.text-rose-700,.text-amber-900){color:var(--st-forest-ink)!important}
.still-guest-booking-detail :where(.border-cyan-100,.border-cyan-200,.border-slate-100,.border-slate-200){border-color:var(--st-line)!important}
.still-guest-booking-detail :where(.bg-cyan-700,.bg-cyan-800){background:var(--st-deep-forest)!important;color:var(--st-warm-paper)!important}
.still-guest-booking-detail :where(a){text-underline-offset:3px}
.still-guest-booking-detail :where(a:focus-visible,button:focus-visible){outline:2px solid var(--st-clay-coral);outline-offset:3px}
html[data-theme="dark"] .still-guest-booking-detail{background:var(--st-warm-paper)!important;color:var(--st-forest-ink)}
html[data-theme="dark"] .still-guest-booking-detail :where(.bg-white,.bg-slate-50,.bg-cyan-50,.bg-rose-50,.bg-amber-50){background:var(--st-soft-surface)!important}
html[data-theme="dark"] .still-guest-booking-detail :where(.text-slate-900,.text-slate-800,.text-slate-700,.text-slate-600,.text-slate-500,.text-cyan-700,.text-cyan-800){color:var(--st-muted-ink)!important}
@media(max-width:640px){.still-guest-booking-detail{width:100%;padding:34px 16px!important}}
.still-interior-main .still-guest-booking-detail{
  padding:calc(var(--header,86px) + 30px) 20px 64px!important;
}
@media(max-width:640px){.still-interior-main .still-guest-booking-detail{ padding:calc(var(--header,86px) + 24px) 16px 34px!important; }}
.still-guest-booking-detail{ width: 100%; min-width: 0; color: var(--text); }
.still-guest-booking-detail{ max-width: 1100px; }
.still-guest-booking-detail :where(section, article, div){ min-width: 0; }
.still-guest-booking-detail .spec-grid{ align-items: start; }
.still-guest-booking-detail :where(a, button){ overflow-wrap: anywhere; }
.still-guest-booking-detail .booking-messages{ min-width: 0; }
@media (max-width: 767px){.still-guest-booking-detail{ padding: calc(var(--header) + 24px) 16px 42px !important; }
.still-guest-booking-detail .spec-grid{ grid-template-columns: minmax(0, 1fr); }}
.still-guest-booking-detail{width:100%;min-width:0}
.still-interior-main .still-guest-booking-detail{padding:calc(var(--header,68px) + 26px) 0 76px!important}
.still-guest-booking-detail .still-guest-booking-inner{ width:min(1200px,calc(100% - 64px)); }
.still-guest-booking-detail .still-guest-booking-heading h1{ font:400 clamp(46px,6vw,78px)/.94 var(--st-serif)!important;letter-spacing:-.06em; }
.still-guest-booking-detail .still-guest-booking-card{ border:1px solid var(--st-line)!important;border-radius:20px!important;background:var(--st-soft-surface)!important; }
@media(max-width:767px){.still-guest-booking-detail .still-guest-booking-inner{ width:calc(100% - 32px); }}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.still-guest-booking-detail{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}
