import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import PrintButton from "@/components/PrintButton";
import dbConnect from "@/lib/dbConnect";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Booking from "@/models/Booking";
import { formatCurrency } from "@/lib/formatCurrency";
import Room from "@/models/Room";
export const dynamic = "force-dynamic";

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  }).format(new Date(value));
}

export default async function BookingVoucherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) notFound();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await dbConnect();

  const booking = await Booking.findOne({ _id: id, userId: session.user.id }).lean();
  if (!booking || !["confirmed", "checked_in", "checked_out"].includes(booking.status)) notFound();
  const room = await Room.findById(booking.roomId).select("name image").lean();
  if (!room) notFound();

  const nights = Math.max(1, Math.round(
    (new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / 86_400_000
  ));
  const bookingReference = booking._id.toString().slice(-8).toUpperCase();

  return (
    <>
      <style>{`.still-voucher-page{ background:var(--st-warm-paper); }
.still-voucher-page .still-voucher-actions{ width:min(100%,900px); }
.still-voucher-page .still-voucher-back{
  display:inline-flex;align-items:center;gap:8px;
  color:var(--st-forest-ink);font-size:10px;font-weight:700;
  text-decoration:underline;text-decoration-color:var(--st-clay-coral);text-underline-offset:4px;
}
.still-voucher-page .still-voucher-document{
  width:min(100%,900px);
  border:1px solid var(--st-line);
  border-radius:22px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 20px 55px rgba(23,33,27,.085);
}
.still-voucher-page .voucher-head{
  padding:clamp(26px,5vw,48px)!important;
  border:0;
  background:var(--st-deep-forest)!important;
  color:var(--st-warm-paper)!important;
}
.still-voucher-page .still-voucher-eyebrow{ color:var(--st-moss-mineral); }
.still-voucher-page .still-voucher-property-title{
  margin:12px 0 9px;
  color:#F0F0E7;
  font:400 clamp(34px,5vw,48px)/1 var(--st-serif);
  letter-spacing:-.045em;
}
.still-voucher-page .still-voucher-property-note{ margin:0;color:#A8B2A4;font-size:11px; }
.still-voucher-page .still-voucher-body{ padding:clamp(24px,4vw,48px)!important; }
.still-voucher-page .still-voucher-field-label{
  margin:0;
  color:var(--st-muted-ink);
  font:8px/1.4 var(--st-mono);
  letter-spacing:.12em;
  text-transform:uppercase;
}
.still-voucher-page .still-voucher-reference{
  margin:7px 0 0;
  color:var(--st-forest-ink);
  font:400 clamp(24px,3.2vw,36px)/1 var(--st-mono);
  letter-spacing:.1em;
  overflow-wrap:anywhere;
}
.still-voucher-page .still-voucher-room-title{
  margin:30px 0 0;
  color:var(--st-forest-ink);
  font:400 clamp(25px,3vw,34px)/1.05 var(--st-serif);
  letter-spacing:-.04em;
}
.still-voucher-page .still-voucher-facts{ gap:20px 26px; }
.still-voucher-page .still-voucher-field-value{
  margin:6px 0 0;
  color:var(--st-forest-ink);
  font-size:12px;
  font-weight:650;
  line-height:1.55;
}
.still-voucher-page .still-voucher-body img{
  width:100%;height:100%;min-height:160px;max-height:220px;
  border:1px solid var(--st-line);border-radius:15px;object-fit:cover;
}
.still-voucher-page .still-voucher-divider{ border-color:var(--st-line); }
.still-voucher-page .still-voucher-footer{
  padding:25px clamp(24px,4vw,48px)!important;
  border:0;
  background:var(--st-paper-muted);
}
.still-voucher-page .still-voucher-total{
  margin:7px 0 0;
  color:var(--st-forest-ink);
  font:400 clamp(27px,3.2vw,36px)/1 var(--st-serif);
  letter-spacing:-.035em;
}
.still-voucher-page .still-voucher-instructions{
  margin:0;
  color:var(--st-muted-ink);
  font-size:10px;
  line-height:1.7;
}
html[data-theme="dark"] .still-voucher-page .still-voucher-document{
  border-color:var(--st-line);background:var(--st-soft-surface);color:var(--st-forest-ink);
}
html[data-theme="dark"] .still-voucher-page .still-voucher-footer{ background:var(--st-paper-muted); }
@media (max-width:600px){.still-voucher-page{ padding:20px 12px; }
.still-voucher-page .still-voucher-document{ border-radius:15px; }
.still-voucher-page .voucher-body{ padding:20px!important; }
.still-voucher-page .still-voucher-facts{ gap:14px 12px; }
.still-voucher-page .still-voucher-footer{ padding:20px!important; }
.still-voucher-page .still-voucher-instructions{ max-width:none; }}
@media print{.still-voucher-page{ padding:0!important;background:#fff!important; }
.still-voucher-page .still-voucher-document{ width:100%;max-width:none;border:0;border-radius:0;box-shadow:none; }
.still-voucher-page .voucher-head{ break-inside:avoid; }
.still-voucher-page .still-voucher-body{ break-inside:avoid; }
.still-voucher-page .still-voucher-footer{ break-inside:avoid; }}
.still-voucher-page .still-voucher-print{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  min-height:44px;padding:10px 18px;border:1px solid var(--st-action-primary-border);
  border-radius:999px;background:var(--st-action-primary-bg);color:var(--st-action-primary-fg);
  font:600 9px var(--st-mono);letter-spacing:.1em;text-transform:uppercase;
  transition:transform .18s,background .18s,border-color .18s,color .18s;
}
.still-voucher-page .still-voucher-print:hover{
  transform:translateY(-1px);
  background:var(--st-action-primary-hover-bg);
  border-color:var(--st-action-primary-hover-bg);
  color:var(--st-action-primary-hover-fg);
}
.still-voucher-page .still-voucher-print:active{transform:translateY(0)}
.still-voucher-page .still-voucher-print:focus-visible{ outline:3px solid var(--st-clay-coral);outline-offset:3px; }
@media print{.still-voucher-page .still-voucher-print{ display:none!important; }}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.still-voucher-page{min-width:0;isolation:isolate}
`}</style>
    <div className={`page min-w-0 isolate booking-voucher still-voucher-page page-shell min-h-screen px-4 py-10 print:bg-white print:p-0`} data-sola-screen="voucher">
      <div className="still-voucher-actions mx-auto mb-5 flex max-w-3xl items-center justify-between print:hidden">
        <Link href="/my-bookings" className="still-voucher-back">← Back to my bookings</Link>
        <PrintButton />
      </div>
      <article className="voucher still-voucher still-voucher-document mx-auto max-w-3xl overflow-hidden print:rounded-none print:shadow-none">
        <header className="voucher-head">
          <p className="still-voucher-eyebrow eyebrow">GUEST DOCUMENT / CONFIRMED RESERVATION</p>
          <h1 className="still-voucher-property-title mt-3">Zain&apos;s Serenity</h1>
          <p className="still-voucher-property-note">Guest booking voucher · Demonstration property</p>
        </header>
        <div className="voucher-body still-voucher-body grid gap-8 p-8 sm:grid-cols-[1fr_180px] sm:p-12">
          <section>
            <p className="still-voucher-field-label">Booking reference</p>
            <p className="voucher-ref still-voucher-reference mt-1 font-mono text-2xl font-bold tracking-wider">{bookingReference}</p>
            <h2 className="still-voucher-room-title mt-8">{room.name}</h2>
            <div className="still-voucher-facts mt-5 grid grid-cols-2 gap-5">
              <div><p className="still-voucher-field-label">Check-in</p><p className="still-voucher-field-value mt-1">{formatDate(booking.checkIn)}</p></div>
              <div><p className="still-voucher-field-label">Check-out</p><p className="still-voucher-field-value mt-1">{formatDate(booking.checkOut)}</p></div>
              <div><p className="still-voucher-field-label">Guests</p><p className="still-voucher-field-value mt-1">{booking.guests} adults{booking.children ? `, ${booking.children} children` : ""}</p></div>
              <div><p className="still-voucher-field-label">Length of stay</p><p className="still-voucher-field-value mt-1">{nights} night{nights === 1 ? "" : "s"}</p></div>
            </div>
          </section>
          {room.image ? <Image src={room.image} alt={room.name} width={960} height={540} unoptimized className="h-36 w-full rounded-2xl object-cover sm:h-40" /> : null}
        </div>
        <div className="still-voucher-divider mx-8 border-t border-dashed sm:mx-12" />
        <footer className="voucher-lines still-voucher-footer flex flex-col gap-3 px-8 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-12">
          <div><p className="still-voucher-field-label">Reservation total</p><p className="still-voucher-total mt-1">{formatCurrency(Number(booking.totalPrice), booking.currency || "USD")}</p></div>
          <p className="still-voucher-instructions max-w-sm text-xs leading-relaxed">Please present this voucher at arrival. This is a demonstration template; replace contact and arrival instructions with verified property details before a live client launch.</p>
        </footer>
      </article>
      <style>{`@media print { @page { size: A4; margin: 12mm; } body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }`}</style>
    </div>
    </>
  );
}
