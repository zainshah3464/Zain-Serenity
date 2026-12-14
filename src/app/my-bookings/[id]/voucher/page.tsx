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
    <div className="booking-voucher page-shell min-h-screen px-4 py-10 print:bg-white print:p-0">
      <div className="wrap voucher-actions mx-auto mb-5 flex max-w-3xl items-center justify-between print:hidden">
        <Link href="/my-bookings" className="text-sm font-medium text-teal-800 hover:underline">← Back to my bookings</Link>
        <PrintButton />
      </div>
      <article className="voucher mx-auto max-w-3xl overflow-hidden rounded-3xl bg-white shadow-xl print:rounded-none print:shadow-none">
        <header className="voucher-head bg-gradient-to-r from-teal-950 via-teal-800 to-emerald-700 px-8 py-10 text-white sm:px-12">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-teal-100">Reservation voucher</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Zain&apos;s Serenity</h1>
          <p className="mt-2 text-sm text-teal-100">Guest booking voucher · Demonstration property</p>
        </header>
        <div className="voucher-body grid gap-8 p-8 sm:grid-cols-[1fr_180px] sm:p-12">
          <section>
            <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">Booking reference</p>
            <p className="voucher-ref mt-1 font-mono text-2xl font-bold tracking-wider text-stone-900">{bookingReference}</p>
            <h2 className="mt-8 text-2xl font-semibold text-stone-900">{room.name}</h2>
            <div className="mt-5 grid grid-cols-2 gap-5">
              <div><p className="text-xs uppercase tracking-wider text-stone-500">Check-in</p><p className="mt-1 font-semibold text-stone-900">{formatDate(booking.checkIn)}</p></div>
              <div><p className="text-xs uppercase tracking-wider text-stone-500">Check-out</p><p className="mt-1 font-semibold text-stone-900">{formatDate(booking.checkOut)}</p></div>
              <div><p className="text-xs uppercase tracking-wider text-stone-500">Guests</p><p className="mt-1 font-semibold text-stone-900">{booking.guests} adults{booking.children ? `, ${booking.children} children` : ""}</p></div>
              <div><p className="text-xs uppercase tracking-wider text-stone-500">Length of stay</p><p className="mt-1 font-semibold text-stone-900">{nights} night{nights === 1 ? "" : "s"}</p></div>
            </div>
          </section>
          {room.image ? <Image src={room.image} alt={room.name} width={960} height={540} unoptimized className="h-36 w-full rounded-2xl object-cover sm:h-40" /> : null}
        </div>
        <div className="mx-8 border-t border-dashed border-stone-300 sm:mx-12" />
        <footer className="voucher-lines flex flex-col gap-3 px-8 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-12">
          <div><p className="text-xs uppercase tracking-wider text-stone-500">Reservation total</p><p className="mt-1 text-2xl font-bold text-teal-800">{formatCurrency(Number(booking.totalPrice), booking.currency || "USD")}</p></div>
          <p className="max-w-sm text-xs leading-relaxed text-stone-500">Please present this voucher at arrival. This is a demonstration template; replace contact and arrival instructions with verified property details before a live client launch.</p>
        </footer>
      </article>
      <style>{`@media print { @page { size: A4; margin: 12mm; } body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }`}</style>
    </div>
  );
}
