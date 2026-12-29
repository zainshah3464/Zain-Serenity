"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import { useEffect, useState } from "react";
import {
  Download,
  FileBarChart,
  RefreshCw,
  Users,
  Activity,
  Eye,
  Inbox,
  Receipt,
  CalendarCheck,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Reports = {
  period: string;
  bookingStatuses: { _id: string; count: number }[];
  revenueByCurrency: { _id: string; bookings: number; total: number }[];
  payments: { _id: string; count: number; paid: number; refunded: number }[];
  traffic: { pageViews: number; sessions: number; visitors: number };
  newEnquiries: number;
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function ReportsPage() {
  const [data, setData] = useState<Reports | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/admin/reports", { cache: "no-store" });
      if (!r.ok) throw new Error("Unable to load property reports.");
      setData(await r.json());
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load property reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, []);

  /* ---------- Initial loading ---------- */
  if (loading && !data) return <AdminPageSkeleton />;

  /* ---------- Fatal error ---------- */
  if (error && !data) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">
            Insights / Reports
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Reports unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-5 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
          >
            Try again
          </button>
        </section>
      </DashboardEntryAnimation>
    );
  }

  const metrics = [
    {
      label: "Visitors",
      value: data?.traffic.visitors ?? 0,
      icon: Users,
    },
    {
      label: "Sessions",
      value: data?.traffic.sessions ?? 0,
      icon: Activity,
    },
    {
      label: "Page views",
      value: data?.traffic.pageViews ?? 0,
      icon: Eye,
    },
    {
      label: "New enquiries",
      value: data?.newEnquiries ?? 0,
      icon: Inbox,
    },
  ];

  return (
    <>
      {(
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-reports mx-auto w-full max-w-[1480px] space-y-8 px-4 py-7 sm:px-7 lg:px-10`}
        data-sola-screen="admin-reports"
      >
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() => void load()}
              className="ml-2 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Retry
            </button>
          </p>
        )}

        {/* Header */}
        <header className="admin-header flex flex-wrap items-end justify-between gap-3 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">
              Management intelligence
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Reports
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              30-day operating summary with CSV export.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              aria-label="Refresh reports"
              className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
                aria-hidden="true"
              />
            </button>

            <a
              href="/api/admin/reports?format=csv"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--st-action-primary-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
            >
              <Download size={16} aria-hidden="true" />
              Export CSV
            </a>
          </div>
        </header>

        {/* Metric cards */}
        <section
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Traffic and enquiry metrics"
        >
          {metrics.map(({ label, value, icon: Icon }) => (
            <article
              key={label}
              className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--st-muted-ink)]">
                  {label}
                </p>
                <span
                  className="grid h-9 w-9 place-items-center rounded-full bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                  aria-hidden="true"
                >
                  <Icon size={16} />
                </span>
              </div>
              <p className="mt-3 font-serif text-3xl leading-none tabular-nums tracking-[-0.03em] text-[var(--st-forest-ink)]">
                {value.toLocaleString()}
              </p>
            </article>
          ))}
        </section>

        {/* Two-up tables */}
        <div className="grid gap-4 xl:grid-cols-2">
          <section
            className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm"
            aria-labelledby="booking-statuses-heading"
          >
            <div className="mb-3 flex items-center gap-2">
              <CalendarCheck
                size={16}
                className="text-[var(--st-clay-coral)]"
                aria-hidden="true"
              />
              <h2
                id="booking-statuses-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Booking status summary
              </h2>
            </div>
            {data?.bookingStatuses.length ? (
              <ul className="divide-y divide-[var(--st-line)]" role="list">
                {data.bookingStatuses.map((item) => (
                  <li
                    key={item._id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <span className="capitalize text-[var(--st-forest-ink)]">
                      {item._id.replaceAll("_", " ")}
                    </span>
                    <span className="font-semibold tabular-nums text-[var(--st-forest-ink)]">
                      {item.count}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--st-muted-ink)]">
                No bookings in the last 30 days.
              </p>
            )}
          </section>

          <section
            className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm"
            aria-labelledby="revenue-heading"
          >
            <div className="mb-3 flex items-center gap-2">
              <FileBarChart
                size={16}
                className="text-[var(--st-clay-coral)]"
                aria-hidden="true"
              />
              <h2
                id="revenue-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Confirmed reservation value
              </h2>
            </div>
            {data?.revenueByCurrency.length ? (
              <ul className="divide-y divide-[var(--st-line)]" role="list">
                {data.revenueByCurrency.map((item) => (
                  <li
                    key={item._id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <span className="text-[var(--st-forest-ink)]">
                      {item.bookings}{" "}
                      {item.bookings === 1 ? "booking" : "bookings"} ·{" "}
                      <span className="font-mono text-xs">{item._id}</span>
                    </span>
                    <span className="font-semibold tabular-nums text-[var(--st-forest-ink)]">
                      {item.total.toLocaleString(undefined, {
                        maximumFractionDigits: 2,
                      })}{" "}
                      {item._id}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--st-muted-ink)]">
                No confirmed reservations in this period.
              </p>
            )}
          </section>
        </div>

        {/* Payment ledger summary */}
        <section
          className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm"
          aria-labelledby="payments-heading"
        >
          <div className="mb-3 flex items-center gap-2">
            <Receipt
              size={16}
              className="text-[var(--st-clay-coral)]"
              aria-hidden="true"
            />
            <h2
              id="payments-heading"
              className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
            >
              Recorded payment ledger
            </h2>
          </div>
          {data?.payments.length ? (
            <>
              <ul className="divide-y divide-[var(--st-line)]" role="list">
                {data.payments.map((item) => (
                  <li
                    key={item._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <span className="capitalize text-[var(--st-forest-ink)]">
                      {item._id.replaceAll("_", " ")}
                    </span>
                    <span className="text-xs text-[var(--st-muted-ink)]">
                      {item.count}{" "}
                      {item.count === 1 ? "ledger" : "ledgers"}
                    </span>
                    <span className="font-semibold tabular-nums text-[var(--st-forest-ink)]">
                      Paid {item.paid.toFixed(2)} · refunded{" "}
                      {item.refunded.toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 px-4 py-2 text-xs leading-relaxed text-[var(--st-muted-ink)]">
                Payment values are manually recorded offline amounts. They do
                not indicate gateway settlement or initiate refunds.
              </p>
            </>
          ) : (
            <p className="text-sm text-[var(--st-muted-ink)]">
              No recorded payment ledger entries in this period.
            </p>
          )}
        </section>
      </div>
    </DashboardEntryAnimation>
      )}
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Reports page
   ========================================================================== */

.page[data-sola-screen="admin-reports"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-reports"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-reports"] button,
.page[data-sola-screen="admin-reports"] a {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-reports"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-reports"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-reports: migrated page-specific rules from legacy global layers. */
[data-sola-screen="admin-reports"] .admin-panel,[data-sola-screen="admin-reports"] .rounded-2xl{background:var(--panel,#FBFAF5)!important;border-color:var(--border,#D9DED3)!important;color:var(--text,#17211B)!important}
[data-sola-screen="admin-reports"] .bg-white{background:var(--panel,#FBFAF5)!important}
[data-sola-screen="admin-reports"] .bg-slate-50{background:var(--panel-2,#E8E7DC)!important}
[data-sola-screen="admin-reports"] :where(th,td,p,h1,h2,span,b){color:var(--text,#17211B)}
[data-sola-screen="admin-reports"] .text-slate-500{color:var(--sub,#58635A)!important}
[data-sola-screen="admin-reports"] .border-slate-100{border-color:var(--border,#D9DED3)!important}
[data-sola-screen="admin-reports"] .border-cyan-100{border-color:var(--border,#D9DED3)!important}
.admin-theme [data-admin-route="/admin/reports"] .recharts-responsive-container{min-width:0;max-width:100%}
`}</style>
    </>
  );
}