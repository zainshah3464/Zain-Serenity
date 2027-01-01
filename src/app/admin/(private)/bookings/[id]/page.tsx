"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  CalendarDays,
  Users,
  User,
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  Receipt,
} from "lucide-react";
import { formatStayDate } from "@/lib/formatStayDate";
import { formatCurrency } from "@/lib/formatCurrency";
import { StatusBadge } from "@/components/admin/DashboardComponents";
import BookingMessages from "@/components/BookingMessages";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Data = {
  booking: {
    _id: string;
    userId: string;
    roomId: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    children: number;
    specialRequests: string;
    totalPrice: number;
    subtotal: number;
    taxAmount: number;
    taxRate: number;
    currency: string;
    status: string;
    createdAt: string;
    addOns: { name: string; price: number }[];
  };
  room: { name: string; price: number; status: string } | null;
  guest: {
    name: string;
    email: string;
    isVerified: boolean;
    createdAt: string;
  } | null;
  payment: {
    amountDue: number;
    amountPaid: number;
    refundedAmount: number;
    currency: string;
    status: string;
    transactions: {
      type: string;
      amount: number;
      method: string;
      recordedAt: string;
      reference: string;
    }[];
  } | null;
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function AdminBookingDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/bookings/" + encodeURIComponent(params.id), {
      cache: "no-store",
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Unable to load booking.");
        if (active) setData(d);
      })
      .catch((e) => {
        if (active) {
          setError(
            e instanceof Error ? e.message : "Unable to load booking."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  /* ---------- Loading ---------- */
  if (loading) return <AdminPageSkeleton />;

  /* ---------- Error ---------- */
  if (error || !data) {
    return (
      <DashboardEntryAnimation>
        <div
          className={`page min-w-0 isolate mx-auto w-full max-w-3xl space-y-4 px-4 py-10 sm:px-7 lg:px-10`}
        >
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to bookings
          </Link>
          <div
            role="alert"
            className="rounded-2xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 p-5 text-sm text-[var(--st-forest-ink)]"
          >
            <p className="font-semibold">Reservation unavailable</p>
            <p className="mt-1">
              {error || "The booking record could not be loaded."}
            </p>
          </div>
        </div>
      </DashboardEntryAnimation>
    );
  }

  const { booking, guest, room, payment } = data;
  const currency = booking.currency || "USD";
  const paymentCurrency = payment?.currency || currency;
  const subtotal = booking.subtotal ?? booking.totalPrice;

  return (
    <>
      {(
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-booking-detail mx-auto w-full max-w-[1480px] space-y-8 px-4 py-7 sm:px-7 lg:px-10`}
        data-sola-screen="admin-booking-detail"
      >
        {/* Breadcrumb */}
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--st-forest-ink)] transition hover:text-[var(--st-clay-coral)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Bookings
        </Link>

        {/* Header */}
        <header className="admin-header flex flex-wrap items-start justify-between gap-4 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">
              Operations record
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Reservation detail
            </h1>
            <p className="mt-1 break-all text-xs text-[var(--st-muted-ink)]">
              Reference <code className="font-mono">{booking._id}</code>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={`/api/bookings/${booking._id}/invoice`}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--st-action-primary-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
            >
              <Download size={16} aria-hidden="true" />
              Invoice PDF
            </a>
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              <CreditCard size={16} aria-hidden="true" />
              Payments
            </Link>
          </div>
        </header>

        {/* Content grid */}
        <div className="admin-grid grid gap-4 xl:grid-cols-3">
          {/* Stay + price snapshot */}
          <section className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm xl:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]">
                {room?.name || "Archived room"}
              </h2>
              <StatusBadge status={booking.status} />
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <CalendarDays
                  size={18}
                  className="mt-0.5 shrink-0 text-[var(--st-clay-coral)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                    Stay dates
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--st-forest-ink)]">
                    {formatStayDate(booking.checkIn)} –{" "}
                    {formatStayDate(booking.checkOut)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users
                  size={18}
                  className="mt-0.5 shrink-0 text-[var(--st-clay-coral)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                    Party
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--st-forest-ink)]">
                    {booking.guests} adults
                    {booking.children ? ` · ${booking.children} children` : ""}
                  </p>
                </div>
              </div>
            </div>

            {booking.specialRequests && (
              <div className="mt-5 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 p-4">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                  <MessageSquare size={12} aria-hidden="true" />
                  Special requests
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--st-forest-ink)]">
                  {booking.specialRequests}
                </p>
              </div>
            )}

            {/* Price snapshot */}
            <div className="mt-6 border-t border-[var(--st-line)] pt-4">
              <h3 className="flex items-center gap-2 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]">
                <Receipt
                  size={16}
                  className="text-[var(--st-clay-coral)]"
                  aria-hidden="true"
                />
                Price snapshot
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                {booking.addOns?.length ? (
                  <>
                    {booking.addOns.map((addOn, i) => (
                      <div
                        key={`${addOn.name}-${i}`}
                        className="flex justify-between text-[var(--st-muted-ink)]"
                      >
                        <dt>{addOn.name}</dt>
                        <dd className="tabular-nums">
                          {formatCurrency(addOn.price, currency)}
                        </dd>
                      </div>
                    ))}
                    <div className="flex justify-between">
                      <dt className="text-[var(--st-muted-ink)]">Subtotal</dt>
                      <dd className="tabular-nums text-[var(--st-forest-ink)]">
                        {formatCurrency(subtotal, currency)}
                      </dd>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between">
                    <dt className="text-[var(--st-muted-ink)]">Subtotal</dt>
                    <dd className="tabular-nums text-[var(--st-forest-ink)]">
                      {formatCurrency(subtotal, currency)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-[var(--st-muted-ink)]">
                    Tax ({booking.taxRate || 0}%)
                  </dt>
                  <dd className="tabular-nums text-[var(--st-forest-ink)]">
                    {formatCurrency(booking.taxAmount || 0, currency)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[var(--st-line)] pt-3 font-serif text-lg text-[var(--st-forest-ink)]">
                  <dt>Total</dt>
                  <dd className="tabular-nums">
                    {formatCurrency(booking.totalPrice, currency)}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Guest + payment ledger */}
          <section className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]">
              <User
                size={16}
                className="text-[var(--st-clay-coral)]"
                aria-hidden="true"
              />
              Guest
            </h2>
            <p className="mt-4 font-semibold text-[var(--st-forest-ink)]">
              {guest?.name || "Guest record unavailable"}
            </p>
            <p className="mt-1 break-all text-sm text-[var(--st-muted-ink)]">
              {guest?.email || "—"}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--st-muted-ink)]">
              {guest?.isVerified ? (
                <>
                  <CheckCircle2
                    size={14}
                    className="text-[var(--st-forest-ink)] dark:text-[#D9FB62]"
                    aria-hidden="true"
                  />
                  Account verified
                </>
              ) : (
                <>
                  <XCircle
                    size={14}
                    className="text-[var(--st-clay-coral)]"
                    aria-hidden="true"
                  />
                  Account not verified
                </>
              )}
            </p>

            <div className="mt-5 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                Payment ledger
              </p>
              <p className="mt-1 font-serif text-lg capitalize text-[var(--st-forest-ink)]">
                {payment?.status || "unpaid"}
              </p>
              <dl className="mt-2 space-y-1 text-xs text-[var(--st-muted-ink)]">
                <div className="flex justify-between">
                  <dt>Paid</dt>
                  <dd className="tabular-nums">
                    {formatCurrency(payment?.amountPaid || 0, paymentCurrency)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Refunded</dt>
                  <dd className="tabular-nums">
                    {formatCurrency(
                      payment?.refundedAmount || 0,
                      paymentCurrency
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Due</dt>
                  <dd className="tabular-nums">
                    {formatCurrency(payment?.amountDue || 0, paymentCurrency)}
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </div>

        {/* Messages */}
        <BookingMessages bookingId={booking._id} admin />

        {/* Footer note */}
        <p className="flex items-start gap-2 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 px-4 py-3 text-xs leading-relaxed text-[var(--st-muted-ink)]">
          <Clock
            size={14}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          Messages, staff actions and payment entries are scoped to this
          reservation. Refunds are external amounts recorded by staff, not
          processor-issued refunds.
        </p>
      </div>
    </DashboardEntryAnimation>
      )}
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Booking detail page
   ========================================================================== */

.page[data-sola-screen="admin-booking-detail"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-booking-detail"] .admin-grid {
  align-items: start;
}

.page[data-sola-screen="admin-booking-detail"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-booking-detail"] button,
.page[data-sola-screen="admin-booking-detail"] a {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-booking-detail"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-booking-detail"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-booking-detail: migrated page-specific rules from legacy global layers. */
@media(max-width:767px){.admin-theme [data-admin-route="/admin/bookings/[id]"] .admin-grid{grid-template-columns:minmax(0,1fr)}}
`}</style>
    </>
  );
}