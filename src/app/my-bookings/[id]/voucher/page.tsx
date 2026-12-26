import "./voucher.global.css";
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
import styles from "./voucher.module.css";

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
    <div className={`${styles.page} booking-voucher still-voucher-page page-shell min-h-screen px-4 py-10 print:bg-white print:p-0`} data-sola-screen="voucher">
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
  );
}
