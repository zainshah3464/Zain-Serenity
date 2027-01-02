"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";

import { useCallback, useEffect, useState } from "react";
import {
  Mail,
  RefreshCw,
  Search,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type EmailLog = {
  _id: string;
  recipients: string[];
  subject: string;
  template: string;
  status: string;
  errorCode?: string;
  errorSummary?: string;
  bookingId?: string;
  createdAt: string;
  sentAt?: string;
  messageId?: string;
};

/* ------------------------------------------------------------------ */
/*  Status badge                                                       */
/* ------------------------------------------------------------------ */

function StatusBadge({ status }: { status: string }) {
  const tone = status === "sent"
    ? {
        bg: "color-mix(in srgb, var(--st-volt-citron) 45%, transparent)",
        fg: "var(--st-forest-ink)",
        icon: <CheckCircle2 size={13} aria-hidden="true" />,
        label: "Sent",
      }
    : status === "failed"
      ? {
          bg: "color-mix(in srgb, var(--st-clay-coral) 20%, transparent)",
          fg: "var(--st-clay-coral)",
          icon: <XCircle size={13} aria-hidden="true" />,
          label: "Failed",
        }
      : {
          bg: "var(--st-paper-muted)",
          fg: "var(--st-muted-ink)",
          icon: <Clock size={13} aria-hidden="true" />,
          label: "Sending",
        };

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none"
      style={{ backgroundColor: tone.bg, color: tone.fg }}
      aria-label={`Delivery status: ${tone.label}`}
    >
      {tone.icon}
      {tone.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function EmailsPage() {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const p = new URLSearchParams({ status, q });
      const r = await fetch("/api/admin/emails?" + p.toString(), {
        cache: "no-store",
      });
      if (!r.ok) throw new Error("Unable to load email activity.");
      const d = await r.json();
      if (!Array.isArray(d.logs)) {
        throw new Error("The email activity service returned an invalid response.");
      }
      setLogs(d.logs);
      setCounts(d.counts || {});
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to load email activity."
      );
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, [load]);

  /* First load only */
  if (loading && logs.length === 0) return <AdminPageSkeleton />;

  if (error && !logs.length) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Operations / Email
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Email activity unavailable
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

  const statusKeys = ["sent", "failed", "sending"] as const;
  const totalTracked = statusKeys.reduce((total, key) => total + (counts[key] || 0), 0);
  const deliveryRate = totalTracked ? Math.round(((counts.sent || 0) / totalTracked) * 100) : 0;
  const statusCards = [
    { label: "Tracked messages", value: totalTracked, note: "Delivery records", icon: Mail },
    { label: "Sent", value: counts.sent || 0, note: "Reported as delivered", icon: CheckCircle2 },
    { label: "Failed", value: counts.failed || 0, note: "Require delivery review", icon: XCircle },
    { label: "Sending", value: counts.sending || 0, note: "Pending or in progress", icon: Clock },
  ];

  return (
    <>
      {(
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-emails mx-auto w-full max-w-[1480px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-emails"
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
        <header className="admin-header border-b border-[var(--st-line)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Delivery observability
          </p>
          <h1 className="mt-2 flex items-center gap-3 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
            <Mail
              className="h-7 w-7 text-[var(--st-coral-ink)]"
              aria-hidden="true"
            />
            Email activity
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
            Transactional messages recorded by the delivery helper. Message
            bodies are never stored.
          </p>
        </header>

        {/* Status counts */}
        <section className="grid grid-cols-2 gap-2.5 xl:grid-cols-4" aria-label="Email delivery summary">
          {statusCards.map(({ label, value, note, icon: Icon }) => (
            <article key={label} className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3.5 shadow-[var(--st-shadow-sm)] sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-[9px] font-semibold uppercase tracking-[.12em] text-[var(--st-muted-ink)]">{label}</p>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]"><Icon size={15} aria-hidden="true" /></span>
              </div>
              <p className="mt-3 font-serif text-[clamp(22px,3vw,30px)] leading-none tabular-nums text-[var(--st-forest-ink)]">{value.toLocaleString()}</p>
              <p className="mt-2 text-[9px] leading-4 text-[var(--st-muted-ink)]">{note}</p>
            </article>
          ))}
        </section>
        <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/45 px-4 py-3.5 sm:px-5" aria-label="Delivery health">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="font-mono text-[8px] font-semibold uppercase tracking-[.14em] text-[var(--st-muted-ink)]">Delivery health</p><p className="mt-1 text-xs text-[var(--st-forest-ink)]">Sent messages / tracked messages</p></div>
            <p className="font-serif text-2xl tabular-nums text-[var(--st-forest-ink)]">{deliveryRate}%</p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--st-line)]"><span className="block h-full rounded-full bg-[var(--st-moss-mineral)] transition-[width] duration-500" style={{ width: deliveryRate + "%" }} /></div>
        </section>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex min-w-0 flex-1 items-center">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <label htmlFor="email-search" className="sr-only">
              Search email activity
            </label>
            <input
              id="email-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search recipient or subject"
              className="min-w-0 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] py-2.5 pl-9 pr-10 text-sm text-[var(--st-forest-ink)] outline-none transition placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear search"
                className="absolute right-2 grid h-7 w-7 place-items-center rounded-full text-[var(--st-muted-ink)] transition hover:bg-[var(--st-paper-muted)] hover:text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <label htmlFor="email-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="email-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
          >
            <option value="all">All messages</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
            <option value="sending">Sending</option>
          </select>

          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            aria-label="Refresh email activity"
            className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Log list */}
        {logs.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <Mail
              size={36}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              No matching email records
            </p>
            <p className="max-w-md text-sm text-[var(--st-muted-ink)]">
              This page tracks messages sent through the tracked delivery
              helper.
            </p>
          </div>
        ) : (
          <ul className="space-y-3" role="list">
            {logs.map((item) => (
              <li key={item._id}>
                <article className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm">
                  <header className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="min-w-0 flex-1 break-words font-semibold text-[var(--st-forest-ink)]">
                      {item.subject}
                    </h2>
                    <StatusBadge status={item.status} />
                  </header>

                  <p className="mt-2 break-all text-sm text-[var(--st-muted-ink)]">
                    <span className="font-medium text-[var(--st-forest-ink)]">
                      To:
                    </span>{" "}
                    {item.recipients.join(", ")}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--st-muted-ink)]">
                    <span>
                      <span className="font-mono text-[10px] uppercase tracking-wide text-[var(--st-forest-ink)]">
                        {item.template}
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={item.createdAt}>
                      {new Date(item.createdAt).toLocaleString()}
                    </time>
                    {item.bookingId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[10px]">
                          Booking #{item.bookingId.slice(-8)}
                        </span>
                      </>
                    )}
                  </div>

                  {item.status === "failed" && item.errorCode && (
                    <div
                      className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 p-3 text-sm text-[var(--st-forest-ink)]"
                      role="note"
                    >
                      <AlertTriangle
                        size={16}
                        className="mt-0.5 shrink-0 text-[var(--st-coral-ink)]"
                        aria-hidden="true"
                      />
                      <p className="leading-relaxed">
                        <span className="font-semibold">{item.errorCode}:</span>{" "}
                        {item.errorSummary}
                      </p>
                    </div>
                  )}
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardEntryAnimation>
      )}
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Email activity page
   ========================================================================== */

.page[data-sola-screen="admin-emails"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-emails"] .admin-header {
  border-bottom: 1px solid var(--st-line, #d8d6cb);
  padding-bottom: 18px;
}

.page[data-sola-screen="admin-emails"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-emails"] button,
.page[data-sola-screen="admin-emails"] select,
.page[data-sola-screen="admin-emails"] input {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-emails"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-emails"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-emails: migrated page-specific rules from legacy global layers. */
.admin-theme [data-admin-route="/admin/emails"] .admin-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
`}</style>
    </>
  );
}