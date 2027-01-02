"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarX,
  Check,
  RefreshCw,
  X,
  Info,
  User as UserIcon,
  Mail,
  Clock,
} from "lucide-react";
import { formatCurrency } from "@/lib/formatCurrency";
import { formatStayDate } from "@/lib/formatStayDate";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type RequestItem = {
  _id: string;
  roomName: string;
  guest?: { name?: string; email?: string };
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  currency?: string;
  cancellationRequest: { reason: string; requestedAt: string };
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function CancellationRequestsPage() {
  const [items, setItems] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ageReferenceTime, setAgeReferenceTime] = useState(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/cancellations", {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to load requests.");
      }
      setAgeReferenceTime(Date.now());
      setItems(Array.isArray(data) ? data : []);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to load requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const task = window.setTimeout(() => void refresh(), 0);
  return () => window.clearTimeout(task);
  }, [refresh]);

  async function decide(id: string, decision: "approve" | "reject") {
    const selected = items.find((item) => item._id === id);
    const guestLabel =
      selected?.guest?.name || selected?.roomName || "this booking";
    const action =
      decision === "approve"
        ? "approve this request and cancel the reservation"
        : "decline this cancellation request";

    if (
      !window.confirm(
        `Are you sure you want to ${action} for ${guestLabel}? This does not issue a payment refund.`
      )
    ) {
      return;
    }

    setBusy(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/cancellations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to review request.");
      }

      setItems((current) => current.filter((item) => item._id !== id));
      setNotice(
        decision === "approve"
          ? "Cancellation approved; reservation is now cancelled."
          : "Cancellation request declined."
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to review request."
      );
    } finally {
      setBusy("");
    }
  }

  const requestAgeBreakdown = [
    {
      label: "Last 24 hours",
      value: items.filter((item) => ageReferenceTime > 0 && ageReferenceTime - new Date(item.cancellationRequest.requestedAt).getTime() <= 86_400_000).length,
    },
    {
      label: "1–7 days",
      value: items.filter((item) => {
        const age = ageReferenceTime - new Date(item.cancellationRequest.requestedAt).getTime();
        return ageReferenceTime > 0 && age > 86_400_000 && age <= 7 * 86_400_000;
      }).length,
    },
    {
      label: "Over 7 days",
      value: items.filter((item) => ageReferenceTime > 0 && ageReferenceTime - new Date(item.cancellationRequest.requestedAt).getTime() > 7 * 86_400_000).length,
    },
  ];

  if (loading && items.length === 0) return <AdminPageSkeleton />;

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Cancellation requests page
   Minimal module. Layout is handled by Tailwind + tokens in the component.
   ========================================================================== */

.page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

/* Editorial accent for the header, matching the rest of the admin */
.page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] .admin-header {
  border-left: 3px solid var(--st-clay-coral, #e47a5f);
  padding-left: 18px;
}

/* Panels: keep the blueprint’s restrained radius + flat shadow */
.page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] .sola-panel {
  border-left: 3px solid var(--st-clay-coral, #e47a5f);
  border-radius: 18px;
  background: var(--st-soft-surface, #fbfaf5);
  box-shadow: none;
}

/* Alert surfaces stay quiet, not neon */
.page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] [role="alert"] {
  border-radius: 12px;
}

/* Minimum hit target for buttons */
.page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] button {
  min-height: 42px;
}

/* Accessibility */
.page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] {
  color: #f0f0e7;
}

[data-theme="dark"] .page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] .sola-panel {
  background: #17221b;
  border-color: #344338;
  border-left-color: var(--st-clay-coral, #e47a5f);
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-cancellations"].page[data-sola-screen="admin-cancellations"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-cancellations: migrated page-specific rules from legacy global layers. */
.admin-theme .admin-route[data-sola-screen=admin-cancellations] article{min-width:0}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-cancellations mx-auto w-full max-w-[1320px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-cancellations"
      >
        {/* ------------------------------------------------------------ */}
        {/* Header                                                        */}
        {/* ------------------------------------------------------------ */}
        <header className="admin-header flex flex-wrap items-end justify-between gap-3 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
              Guest service
            </p>
            <h1 className="mt-2 flex items-center gap-3 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              <CalendarX
                className="h-7 w-7 text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              Cancellation requests
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Review guest requests before changing reservation status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            aria-label="Refresh cancellation requests"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
              aria-hidden="true"
            />
            Refresh
          </button>
        </header>

        {/* ------------------------------------------------------------ */}
        {/* Feedback banners                                              */}
        {/* ------------------------------------------------------------ */}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}
          </p>
        )}

        {notice && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--st-volt-citron)]/50 bg-[var(--st-volt-citron)]/25 px-4 py-3 text-sm text-[#17211B]"
          >
            {notice}
          </p>
        )}

        {/* Refund warning — contract-critical copy, keep verbatim */}
        <aside
          role="note"
          className="flex items-start gap-3 rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm leading-relaxed text-[var(--st-forest-ink)]"
        >
          <Info
            size={18}
            className="mt-0.5 shrink-0 text-[var(--st-coral-ink)]"
            aria-hidden="true"
          />
          <p>
            Approving a request cancels the reservation and notifies the guest.
            It does not issue a payment refund. If the booking was prepaid,
            process the refund with the payment provider and reconcile it
            separately.
          </p>
        </aside>

        {/* ------------------------------------------------------------ */}
        <AdminAtAGlance
          title="Cancellation queue"
          description="Every record shown here is awaiting an explicit approval or decline decision."
          metrics={[
            { label: "Requests waiting", value: items.length, detail: "Open cancellation requests", tone: items.length ? "attention" : "positive" },
            { label: "Latest request", value: items.length ? new Date(items[0].cancellationRequest.requestedAt).toLocaleDateString() : "—", detail: "Most recent request date" },
            { label: "Unique rooms", value: new Set(items.map((item) => item.roomName)).size, detail: "Rooms represented in this queue" },
            { label: "Guest contacts", value: items.filter((item) => Boolean(item.guest?.email)).length, detail: "Requests with an email contact" },
          ]}
          breakdownTitle="Request age"
          breakdown={requestAgeBreakdown}
        />

        {/* Request list                                                  */}
        {/* ------------------------------------------------------------ */}
        {items.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <CalendarX
              size={36}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              No pending cancellation requests
            </p>
            <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
              New guest requests will appear here.
            </p>
          </div>
        ) : (
          <ul className="space-y-4" role="list">
            {items.map((item) => {
              const isBusy = busy === item._id;
              const guestName = item.guest?.name || "Guest";
              const guestEmail = item.guest?.email || "No email";

              return (
                <li key={item._id}>
                  <article
                    className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-sm"
                    aria-labelledby={`cancel-${item._id}-title`}
                  >
                    {/* Top row */}
                    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--st-line)] px-5 py-4">
                      <div className="min-w-0">
                        <h2
                          id={`cancel-${item._id}-title`}
                          className="font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]"
                        >
                          {item.roomName}
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--st-muted-ink)]">
                          <span className="inline-flex items-center gap-1.5">
                            <UserIcon size={13} aria-hidden="true" />
                            <span className="font-medium text-[var(--st-forest-ink)]">
                              {guestName}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Mail size={13} aria-hidden="true" />
                            <span className="truncate">{guestEmail}</span>
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs text-[var(--st-muted-ink)]">
                          {formatStayDate(item.checkIn)} –{" "}
                          {formatStayDate(item.checkOut)}{" "}
                          <span aria-hidden="true">·</span>{" "}
                          <span className="font-semibold text-[var(--st-forest-ink)]">
                            {formatCurrency(
                              item.totalPrice,
                              item.currency || "USD"
                            )}
                          </span>
                        </p>
                      </div>

                      <span className="shrink-0 rounded-full bg-[var(--st-clay-coral)]/15 px-3 py-1 text-xs font-semibold text-[var(--st-coral-ink)]">
                        Awaiting review
                      </span>
                    </header>

                    {/* Reason */}
                    <div className="px-5 py-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--st-muted-ink)]">
                        Guest reason
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--st-forest-ink)]">
                        {item.cancellationRequest.reason}
                      </p>

                      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--st-muted-ink)]">
                        <Clock size={13} aria-hidden="true" />
                        Requested{" "}
                        {new Date(
                          item.cancellationRequest.requestedAt
                        ).toLocaleString()}
                      </p>
                    </div>

                    {/* Actions */}
                    <footer className="flex flex-wrap justify-end gap-2 border-t border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 px-5 py-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void decide(item._id, "reject")}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--st-coral-ink)] transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)] disabled:opacity-50"
                      >
                        <X size={16} aria-hidden="true" />
                        Decline
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void decide(item._id, "approve")}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--st-action-primary-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:opacity-50"
                      >
                        <Check size={16} aria-hidden="true" />
                        Approve cancellation
                      </button>
                    </footer>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </DashboardEntryAnimation>
    </>
  );
}