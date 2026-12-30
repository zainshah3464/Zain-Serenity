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
  taxRate?: number;
  addOns?: { id: string; name: string; price: number; pricingType: string; quantity: number; total: number }[];
  payment?: {
    amountDue: number;
    amountPaid: number;
    refundedAmount: number;
    status: string;
    currency: string;
    transactions?: { type: "payment" | "refund"; amount: number; method: string; reference?: string; recordedAt: string }[];
  };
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
  const amountDue = booking.payment?.amountDue ?? booking.totalPrice;
  const outstandingBalance = Math.max(0, amountDue - amountPaid + refunded);
  const addOnTotal = (booking.addOns || []).reduce((sum, item) => sum + (Number.isFinite(item.total) ? item.total : 0), 0);
  const roomSubtotal = Math.max(0, (booking.subtotal ?? Math.max(0, booking.totalPrice - (booking.taxAmount || 0))) - addOnTotal);
  const nights = Math.max(1, Math.round((new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / 86_400_000));
  const statusTone = booking.status === "checked_out"
    ? "completed"
    : ["confirmed", "checked_in"].includes(booking.status)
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
                <div><CalendarDays size={17} /><span><small>YOUR STAY / {nights} NIGHTS</small><strong>{formatStayDate(booking.checkIn)} – {formatStayDate(booking.checkOut)}</strong></span></div>
                <div><Users size={17} /><span><small>GUESTS</small><strong>{booking.guests} adults{booking.children ? " · " + booking.children + " children" : ""}</strong></span></div>
                <div><Clock3 size={17} /><span><small>RESERVED ON</small><strong>{new Date(booking.createdAt).toLocaleDateString()}</strong></span></div>
                <div><ReceiptText size={17} /><span><small>LEDGER STATUS</small><strong>{(booking.payment?.status || "unpaid").replaceAll("_", " ")}</strong></span></div>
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
            <div className="still-price-line"><span>Accommodation · {nights} nights</span><strong>{formatCurrency(roomSubtotal, currency)}</strong></div>
            {(booking.addOns || []).map((item) => (
              <div className="still-price-line still-price-addon" key={item.id}>
                <span>{item.name}<small>{item.quantity} × {formatCurrency(item.price, currency)}</small></span>
                <strong>{formatCurrency(item.total, currency)}</strong>
              </div>
            ))}
            <div className="still-price-line"><span>Subtotal</span><strong>{formatCurrency(booking.subtotal ?? booking.totalPrice, currency)}</strong></div>
            <div className="still-price-line"><span>Taxes{booking.taxRate ? " · " + booking.taxRate + "%" : ""}</span><strong>{formatCurrency(booking.taxAmount || 0, currency)}</strong></div>
            <div className="still-price-line still-price-total"><span>Reservation total</span><strong>{formatCurrency(booking.totalPrice, currency)}</strong></div>
            <div className="still-payment-snapshot">
              <div><span>Recorded payments</span><strong>{formatCurrency(amountPaid, currency)}</strong></div>
              <div><span>Recorded refunds</span><strong>{formatCurrency(refunded, currency)}</strong></div>
              <div className="still-payment-balance"><span>Outstanding balance</span><strong>{formatCurrency(outstandingBalance, currency)}</strong></div>
            </div>
            {(booking.payment?.transactions || []).length > 0 && (
              <div className="still-payment-history">
                <p className="eyebrow">LEDGER ENTRIES</p>
                {(booking.payment?.transactions || []).map((entry, index) => (
                  <div className="still-payment-history-row" key={entry.reference || entry.recordedAt + "-" + index}>
                    <span><strong>{entry.type === "refund" ? "Refund recorded" : "Payment recorded"}</strong><small>{entry.method.replaceAll("_", " ")} · {new Date(entry.recordedAt).toLocaleDateString()}</small></span>
                    <strong className={entry.type === "refund" ? "is-refund" : ""}>{entry.type === "refund" ? "−" : "+"}{formatCurrency(entry.amount, currency)}</strong>
                  </div>
                ))}
              </div>
            )}
            <div className="still-booking-document-actions">
              <a href={"/api/bookings/" + booking._id + "/invoice"} className="btn btn--volt"><Download size={15} /> DOWNLOAD INVOICE</a>
              {["confirmed", "checked_in", "checked_out"].includes(booking.status) && (
                <a href={"/my-bookings/" + booking._id + "/voucher"} target="_blank" rel="noreferrer" className="btn btn--outline">VIEW VOUCHER <ArrowLeft size={14} /></a>
              )}
            </div>
            <p className="still-payment-disclaimer">Payment figures reflect entries manually recorded in the property ledger. They are not processor settlement or bank reconciliation confirmation.</p>
          </aside>
        </div>
      </div>
    </div>
      )}
      <style jsx global>{`
.still-guest-booking-detail{
  width:100%;
  min-width:0;
  max-width:100%;
  min-height:100svh;
  padding:calc(var(--header,86px) + clamp(30px,4.5vw,60px)) 0 clamp(54px,6vw,82px);
  isolation:isolate;
  background:var(--st-warm-paper);
  color:var(--st-forest-ink);
}
.still-guest-booking-detail .still-guest-booking-inner{
  width:min(calc(100% - 2 * var(--st-content-gutter,32px)),1200px);
  max-width:1200px;
  min-width:0;
  margin-inline:auto;
}
.still-guest-booking-detail .still-guest-booking-back{
  display:inline-flex;
  align-items:center;
  gap:9px;
  min-height:38px;
  margin-bottom:28px;
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.12em;
  text-decoration:underline;
  text-decoration-color:var(--st-line);
  text-underline-offset:5px;
}
.still-guest-booking-detail .still-guest-booking-back:hover{color:var(--st-clay-coral)}
.still-guest-booking-detail .still-guest-booking-heading{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  gap:24px;
  margin:0 0 27px;
  padding:0 0 25px;
  border-bottom:1px solid var(--st-line);
}
.still-guest-booking-detail .still-guest-booking-heading>div{display:grid;gap:11px;min-width:0}
.still-guest-booking-detail .still-guest-booking-heading .eyebrow{margin:0;color:var(--st-clay-coral)}
.still-guest-booking-detail .still-guest-booking-heading h1{
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(48px,6.2vw,78px)/.92 var(--st-serif);
  letter-spacing:-.06em;
}
.still-guest-booking-detail .still-guest-booking-heading h1 em{color:var(--st-clay-coral);font-weight:400}
.still-guest-booking-detail .still-guest-booking-reference{margin:0;color:var(--st-muted-ink);font:8px var(--st-mono);letter-spacing:.14em}
.still-guest-booking-detail .still-booking-status{
  display:inline-flex;
  flex:none;
  align-items:center;
  justify-content:center;
  min-height:33px;
  max-width:180px;
  padding:8px 12px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-paper-muted);
  color:var(--st-forest-ink);
  font:8px var(--st-mono);
  letter-spacing:.09em;
  text-align:center;
  text-transform:uppercase;
}
.still-guest-booking-detail .still-booking-status.checked{border-color:#B6C8B4;background:#EDF4EA;color:#31533A}
.still-guest-booking-detail .still-booking-status.completed{border-color:#A8B2A4;background:#E7ECE5;color:#314136}
.still-guest-booking-detail .still-booking-status.cancelled{border-color:#E7B8A9;background:#FBEEE9;color:#8A3829}
.still-guest-booking-detail .still-booking-status.pending{border-color:#C7D4A3;background:#F1F5DF;color:#46522A}
.still-guest-booking-detail .still-guest-booking-grid{
  display:grid;
  grid-template-columns:minmax(0,1.55fr) minmax(280px,.8fr);
  align-items:start;
  gap:18px;
  min-width:0;
}
.still-guest-booking-detail .still-guest-booking-primary{display:grid;gap:18px;min-width:0}
.still-guest-booking-detail .still-guest-booking-card,
.still-guest-booking-detail .still-guest-booking-summary{
  min-width:0;
  padding:clamp(20px,2.5vw,30px);
  border:1px solid var(--st-line);
  border-radius:19px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:var(--st-shadow-sm);
}
.still-guest-booking-detail .still-guest-booking-card>.eyebrow,
.still-guest-booking-detail .still-guest-booking-summary>.eyebrow{margin:0;color:var(--st-clay-coral)}
.still-guest-booking-detail .still-guest-booking-card h2,
.still-guest-booking-detail .still-guest-booking-summary h2{
  margin:9px 0 0;
  color:var(--st-forest-ink);
  font:400 clamp(26px,3vw,36px)/1.05 var(--st-serif);
  letter-spacing:-.04em;
}
.still-guest-booking-detail .still-booking-facts{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:17px 22px;
  margin-top:25px;
  padding-top:21px;
  border-top:1px solid var(--st-line);
}
.still-guest-booking-detail .still-booking-facts>div{display:flex;align-items:flex-start;gap:11px;min-width:0}
.still-guest-booking-detail .still-booking-facts>div>svg{flex:none;margin-top:2px;color:var(--st-clay-coral)}
.still-guest-booking-detail .still-booking-facts>div>span{display:grid;gap:5px;min-width:0}
.still-guest-booking-detail .still-booking-facts small{color:var(--st-muted-ink);font:7px var(--st-mono);letter-spacing:.12em}
.still-guest-booking-detail .still-booking-facts strong{color:var(--st-forest-ink);font-size:11px;font-weight:550;line-height:1.6;overflow-wrap:anywhere}
.still-guest-booking-detail .still-booking-note{
  display:grid;
  gap:8px;
  margin-top:18px;
  padding:15px 16px;
  border:1px solid var(--st-line);
  border-radius:12px;
  background:var(--st-paper-muted);
}
.still-guest-booking-detail .still-booking-note .eyebrow{margin:0;color:var(--st-clay-coral)}
.still-guest-booking-detail .still-booking-note>p:not(.eyebrow){margin:0;color:var(--st-forest-ink);font-size:11px;line-height:1.75;overflow-wrap:anywhere}
.still-guest-booking-detail .still-booking-note small{color:var(--st-muted-ink);font-size:9px}
.still-guest-booking-detail .still-booking-note--notice{border-color:color-mix(in srgb,var(--st-clay-coral) 28%,var(--st-line));background:color-mix(in srgb,var(--st-clay-coral) 8%,var(--st-soft-surface))}
.still-guest-booking-detail .still-guest-booking-summary{position:sticky;top:94px}
.still-guest-booking-detail .still-price-line{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
  padding:12px 0;
  border-bottom:1px solid var(--st-line);
  color:var(--st-muted-ink);
  font-size:10px;
  line-height:1.5;
}
.still-guest-booking-detail .still-price-line>span{display:grid;gap:4px;min-width:0}
.still-guest-booking-detail .still-price-line small{color:var(--st-muted-ink);font-size:8px}
.still-guest-booking-detail .still-price-line>strong{flex:none;color:var(--st-forest-ink);font-size:10px;font-weight:600;font-variant-numeric:tabular-nums}
.still-guest-booking-detail .still-price-addon{padding-left:10px;border-left:2px solid var(--st-moss-mineral)}
.still-guest-booking-detail .still-price-total{align-items:center;padding:16px 0;border-bottom:0;color:var(--st-forest-ink);font-weight:600}
.still-guest-booking-detail .still-price-total>strong{color:var(--st-forest-ink);font:400 26px/1 var(--st-serif)}
.still-guest-booking-detail .still-payment-snapshot{
  display:grid;
  gap:10px;
  margin-top:13px;
  padding:15px;
  border:1px solid var(--st-line);
  border-radius:12px;
  background:var(--st-paper-muted);
}
.still-guest-booking-detail .still-payment-snapshot>div{display:flex;justify-content:space-between;align-items:center;gap:10px;color:var(--st-muted-ink);font-size:9px}
.still-guest-booking-detail .still-payment-snapshot strong{color:var(--st-forest-ink);font-size:10px;font-weight:650;font-variant-numeric:tabular-nums}
.still-guest-booking-detail .still-payment-snapshot .still-payment-balance{padding-top:10px;border-top:1px solid var(--st-line);color:var(--st-forest-ink)}
.still-guest-booking-detail .still-payment-snapshot .still-payment-balance strong{font-size:13px}
.still-guest-booking-detail .still-payment-history{display:grid;gap:0;margin-top:17px}
.still-guest-booking-detail .still-payment-history>.eyebrow{margin:0 0 6px;color:var(--st-clay-coral)}
.still-guest-booking-detail .still-payment-history-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--st-line)}
.still-guest-booking-detail .still-payment-history-row>span{display:grid;gap:4px;min-width:0}
.still-guest-booking-detail .still-payment-history-row>span strong{color:var(--st-forest-ink);font-size:9px;font-weight:600}
.still-guest-booking-detail .still-payment-history-row small{color:var(--st-muted-ink);font-size:8px;overflow-wrap:anywhere}
.still-guest-booking-detail .still-payment-history-row>strong{flex:none;color:#426348;font-size:9px;font-variant-numeric:tabular-nums}
.still-guest-booking-detail .still-payment-history-row>strong.is-refund{color:var(--st-clay-coral)}
.still-guest-booking-detail .still-booking-document-actions{display:grid;gap:9px;margin-top:19px}
.still-guest-booking-detail .still-booking-document-actions .btn{
  display:inline-flex;
  min-height:45px;
  align-items:center;
  justify-content:center;
  gap:9px;
  padding:11px 14px;
  border-radius:999px;
  font:8px var(--st-mono);
  font-weight:600;
  letter-spacing:.09em;
  text-align:center;
}
.still-guest-booking-detail .still-booking-document-actions .btn--volt{background:var(--st-volt-citron);color:#17211B;border:1px solid var(--st-volt-citron)}
.still-guest-booking-detail .still-booking-document-actions .btn--outline{background:transparent;color:var(--st-forest-ink);border:1px solid var(--st-line)}
.still-guest-booking-detail .still-booking-document-actions .btn:hover{transform:translateY(-1px);filter:brightness(.97)}
.still-guest-booking-detail .still-payment-disclaimer{margin:14px 0 0;color:var(--st-muted-ink);font-size:8px;line-height:1.7}
.still-guest-booking-detail .still-guest-booking-state{
  display:grid;justify-items:start;gap:13px;width:min(calc(100% - 36px),620px);
  margin:70px auto;padding:clamp(24px,4vw,42px);
  border:1px solid var(--st-line);border-radius:18px;background:var(--st-soft-surface);
}
.still-guest-booking-detail .still-guest-booking-state>.eyebrow{margin:0;color:var(--st-clay-coral)}
.still-guest-booking-detail .still-guest-booking-state h1{margin:0;color:var(--st-forest-ink);font:400 clamp(34px,5vw,52px)/1 var(--st-serif)}
.still-guest-booking-detail .still-guest-booking-state [role=alert]{margin:0;color:var(--st-muted-ink);font-size:12px;line-height:1.7}
.still-booking-detail-skeleton{
  display:grid;gap:16px;width:min(calc(100% - 36px),1180px);min-height:360px;margin:60px auto;padding:26px;
  border:1px solid var(--st-line);border-radius:18px;background:var(--st-soft-surface);
}
.still-booking-detail-skeleton>span,.still-booking-detail-skeleton>i,.still-booking-detail-skeleton>div>i{
  display:block;min-height:12px;border-radius:6px;background:var(--st-paper-muted);
  background-image:linear-gradient(100deg,transparent 20%,rgba(217,251,98,.14) 45%,transparent 70%);
  background-size:220% 100%;animation:still-booking-detail-shimmer 1.5s ease-in-out infinite;
}
.still-booking-detail-skeleton>span:first-child{width:180px;height:10px}
.still-booking-detail-skeleton>span:nth-child(2){width:min(420px,80%);height:44px}
.still-booking-detail-skeleton>span:nth-child(3){width:160px;height:10px}
.still-booking-detail-skeleton>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:10px}
.still-booking-detail-skeleton>div>i{height:64px}
.still-booking-detail-skeleton>i{height:110px}
.still-booking-detail-skeleton>i:last-of-type{height:70px;width:70%}
@keyframes still-booking-detail-shimmer{to{background-position:-220% 0}}
html[data-theme="dark"] .still-guest-booking-detail .still-booking-status.checked{border-color:#425746;background:#1A2A20;color:#C4DCC6}
html[data-theme="dark"] .still-guest-booking-detail .still-booking-status.completed{border-color:#425746;background:#1C2921;color:#BACBBC}
html[data-theme="dark"] .still-guest-booking-detail .still-booking-status.cancelled{border-color:#624139;background:#2C1D19;color:#F1B9A8}
html[data-theme="dark"] .still-guest-booking-detail .still-booking-status.pending{border-color:#59643A;background:#27301D;color:#D9E7A0}
html[data-theme="dark"] .still-guest-booking-detail .still-payment-history-row>strong{color:#B6D0A8}
@media(max-width:980px){
  .still-guest-booking-detail .still-guest-booking-grid{grid-template-columns:minmax(0,1fr)}
  .still-guest-booking-detail .still-guest-booking-summary{position:static}
}
@media(max-width:640px){
  .still-guest-booking-detail .still-guest-booking-inner{width:calc(100% - 32px)}
  .still-guest-booking-detail .still-guest-booking-heading{align-items:flex-start;flex-direction:column;gap:16px}
  .still-guest-booking-detail .still-booking-facts{grid-template-columns:minmax(0,1fr);gap:13px}
  .still-guest-booking-detail .still-guest-booking-card,.still-guest-booking-detail .still-guest-booking-summary{padding:19px}
  .still-booking-detail-skeleton{grid-template-columns:minmax(0,1fr);padding:18px}
  .still-booking-detail-skeleton>div{grid-template-columns:minmax(0,1fr)}
}
@media(prefers-reduced-motion:reduce){
  .still-guest-booking-detail :where(a,button){transition-duration:.01ms!important}
  .still-booking-detail-skeleton>span,.still-booking-detail-skeleton>i,.still-booking-detail-skeleton>div>i{animation:none!important}
}
`}</style>
    </>
  );
}
