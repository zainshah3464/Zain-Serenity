"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
import { useEffect, useRef, useState } from "react";
import { CreditCard, RefreshCw, Plus, Search, X, Receipt } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Item = {
  booking: {
    _id: string;
    totalPrice: number;
    currency: string;
    status: string;
    checkIn: string;
    checkOut: string;
  };
  roomName: string;
  guest: { name: string; email: string } | null;
  payment: {
    amountDue: number;
    amountPaid: number;
    refundedAmount: number;
    currency: string;
    status: string;
    transactions: {
      _id: string;
      type: string;
      amount: number;
      method: string;
      reference?: string;
      recordedAt: string;
    }[];
  };
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function PaymentsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [methods, setMethods] = useState<Record<string, string>>({});
  const [type, setType] = useState<Record<string, string>>({});
  const submissionKeys = useRef(new Map<string, { signature: string; key: string }>());

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/admin/payments", { cache: "no-store" });
      if (!r.ok) throw new Error("Unable to load the payment ledger.");
      const data = await r.json();
      if (!Array.isArray(data)) {
        throw new Error("The payment service returned an invalid response.");
      }
      setItems(data);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load the payment ledger."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, []);

  async function record(id: string) {
    if (busy === id) return;
    setBusy(id);
    setError("");
    const payload = {
      bookingId: id,
      amount: amounts[id],
      method: methods[id] || "cash",
      type: type[id] || "payment",
    };
    const signature = JSON.stringify(payload);
    const storageKey = `still-payment-idempotency:${id}`;
    const existing = submissionKeys.current.get(id);
    let saved: { signature?: string; key?: string } | null = null;
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      saved = raw ? JSON.parse(raw) as { signature?: string; key?: string } : null;
    } catch {
      saved = null;
    }
    const key = existing?.signature === signature
      ? existing.key
      : saved?.signature === signature &&
          typeof saved.key === "string" &&
          /^[A-Za-z0-9_-]{16,100}$/.test(saved.key)
        ? saved.key
        : window.crypto.randomUUID();
    submissionKeys.current.set(id, { signature, key });
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify({ signature, key }));
    } catch {
      // The in-memory key continues to protect retry attempts in this page.
    }

    try {
      const r = await fetch("/api/admin/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": key,
        },
        body: JSON.stringify(payload),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Unable to record transaction.");
      submissionKeys.current.delete(id);
      try {
        window.sessionStorage.removeItem(storageKey);
      } catch {
        // Storage may be unavailable in a restricted browser context.
      }
      await load();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to record transaction."
      );
    } finally {
      setBusy("");
    }
  }

  const filteredItems = items.filter(
    (item) =>
      (statusFilter === "all" || item.payment.status === statusFilter) &&
      (
        item.roomName +
        " " +
        (item.guest?.name || "") +
        " " +
        (item.guest?.email || "") +
        " " +
        item.booking._id
      )
        .toLowerCase()
        .includes(search.trim().toLowerCase())
  );

  const statusOptions = Array.from(
    new Set(items.map((item) => item.payment.status))
  ).sort();

  const totalsByCurrency = items.reduce<
    Record<
      string,
      { paid: number; balance: number; refunded: number; records: number }
    >
  >((totals, item) => {
    const currency = item.payment.currency || item.booking.currency || "USD";
    const current = totals[currency] || {
      paid: 0,
      balance: 0,
      refunded: 0,
      records: 0,
    };
    current.paid += item.payment.amountPaid || 0;
    current.balance += Math.max(
      0,
      (item.payment.amountDue || 0) -
        (item.payment.amountPaid || 0) +
        (item.payment.refundedAmount || 0)
    );
    current.refunded += item.payment.refundedAmount || 0;
    current.records += 1;
    totals[currency] = current;
    return totals;
  }, {});

  /* ---------- Initial loading ---------- */
  if (loading && items.length === 0) return <AdminPageSkeleton />;

  /* ---------- Fatal error ---------- */
  if (error && !items.length) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Finance / Payments
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Payment ledger unavailable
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

  const isFiltering = statusFilter !== "all" || search.trim() !== "";

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Payments page
   ========================================================================== */

.page[data-sola-screen="admin-payments"].page[data-sola-screen="admin-payments"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-payments"].page[data-sola-screen="admin-payments"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-payments"].page[data-sola-screen="admin-payments"] button,
.page[data-sola-screen="admin-payments"].page[data-sola-screen="admin-payments"] input,
.page[data-sola-screen="admin-payments"].page[data-sola-screen="admin-payments"] select {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-payments"].page[data-sola-screen="admin-payments"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-payments"].page[data-sola-screen="admin-payments"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-payments: migrated page-specific rules from legacy global layers. */
.admin-theme .admin-route[data-sola-screen=admin-payments] article{min-width:0}
.admin-theme [data-admin-route="/admin/payments"] .admin-toolbar{display:flex;flex-wrap:wrap;gap:12px}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-payments mx-auto w-full max-w-[1480px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-payments"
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
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
              Offline payment ledger
            </p>
            <h1 className="mt-2 flex items-center gap-3 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              <CreditCard
                className="h-7 w-7 text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              Payments
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Record cash, bank or terminal transactions. This does not charge
              cards or initiate refunds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            aria-label="Refresh payment ledger"
            className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
              aria-hidden="true"
            />
          </button>
        </header>

        <AdminAtAGlance
          title="Ledger activity"
          description="Operational counts stay separate from money totals, which remain grouped by currency below."
          metrics={[
            { label: "Reservations tracked", value: items.length, detail: "Payment ledger records" },
            { label: "Visible after filters", value: filteredItems.length, detail: "Current search and status scope" },
            { label: "Transactions", value: items.reduce((total, item) => total + item.payment.transactions.length, 0), detail: "Recorded entries, not gateway settlements" },
            { label: "Currencies", value: Object.keys(totalsByCurrency).length, detail: "Kept separate to avoid invalid totals" },
          ]}
          breakdownTitle="Payment status"
          breakdown={statusOptions.map((status) => ({
            label: status.replaceAll("_", " "),
            value: items.filter((item) => item.payment.status === status).length,
          }))}
        />

        {/* Totals per currency */}
        {Object.keys(totalsByCurrency).length > 0 && (
          <section
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
            aria-label="Totals by currency"
          >
            {Object.entries(totalsByCurrency).map(([currency, total]) => (
              <article
                key={currency}
                className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--st-muted-ink)]">
                  {currency} ·{" "}
                  {total.records}{" "}
                  {total.records === 1 ? "reservation" : "reservations"}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                      Recorded payments
                    </p>
                    <p className="mt-1 font-serif text-lg leading-none tabular-nums text-[var(--st-forest-ink)]">
                      {total.paid.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                      Outstanding
                    </p>
                    <p className="mt-1 font-serif text-lg leading-none tabular-nums text-[var(--st-forest-ink)]">
                      {total.balance.toFixed(2)}
                    </p>
                  </div>
                  <div className="col-span-2 border-t border-[var(--st-line)] pt-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                      Recorded external refunds ·{" "}
                      <span className="tabular-nums text-[var(--st-forest-ink)]">
                        {total.refunded.toFixed(2)}
                      </span>
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* Toolbar */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <label htmlFor="payment-search" className="sr-only">
              Search payment records
            </label>
            <input
              id="payment-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guest, room, email or booking reference"
              className="w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] py-2.5 pl-9 pr-10 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[var(--st-muted-ink)] hover:bg-[var(--st-paper-muted)] hover:text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <label htmlFor="payment-status" className="sr-only">
            Filter payment status
          </label>
          <select
            id="payment-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
          >
            <option value="all">All payment statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {/* List */}
        {filteredItems.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <Receipt
              size={36}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              {items.length
                ? "No payment records match these filters"
                : "No eligible reservation records found"}
            </p>
            {items.length > 0 && isFiltering && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="mt-2 rounded-full border border-[var(--st-line)] px-4 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-4" role="list">
            {filteredItems.map((item) => {
              const id = item.booking._id;
              const due = Math.max(
                0,
                item.payment.amountDue -
                  item.payment.amountPaid +
                  item.payment.refundedAmount
              );
              const isBusy = busy === id;

              const stats: [string, number][] = [
                ["Amount due", item.payment.amountDue],
                ["Recorded paid", item.payment.amountPaid],
                ["Recorded refund", item.payment.refundedAmount],
                ["Balance", due],
              ];

              return (
                <li key={id}>
                  <article className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm">
                    {/* Header */}
                    <header className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]">
                          {item.roomName} · {item.guest?.name || "Guest"}
                        </h2>
                        <p className="mt-1 break-all text-xs text-[var(--st-muted-ink)]">
                          {item.guest?.email || "No email"} ·{" "}
                          <code className="font-mono">
                            #{id.slice(-8)}
                          </code>
                        </p>
                      </div>
                      <span className="rounded-full bg-[var(--st-paper-muted)] px-3 py-1 text-xs font-semibold capitalize text-[var(--st-forest-ink)]">
                        {item.payment.status.replaceAll("_", " ")}
                      </span>
                    </header>

                    {/* Amount tiles */}
                    <dl className="mt-4 grid gap-3 sm:grid-cols-4">
                      {stats.map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-3"
                        >
                          <dt className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                            {label}
                          </dt>
                          <dd className="mt-1 font-serif text-base tabular-nums text-[var(--st-forest-ink)]">
                            {Number(value).toFixed(2)}{" "}
                            <span className="text-xs text-[var(--st-muted-ink)]">
                              {item.payment.currency}
                            </span>
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* Record transaction form */}
                    <div className="mt-4 grid gap-2 md:grid-cols-[1fr_1fr_1fr_auto]">
                      <label className="block">
                        <span className="sr-only">
                          Transaction type for {item.guest?.name || "guest"}
                        </span>
                        <select
                          value={type[id] || "payment"}
                          onChange={(e) =>
                            setType((v) => ({ ...v, [id]: e.target.value }))
                          }
                          className="w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                        >
                          <option value="payment">Record payment</option>
                          <option value="refund">Record external refund</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="sr-only">
                          Amount for {item.guest?.name || "guest"}
                        </span>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={amounts[id] || ""}
                          onChange={(e) =>
                            setAmounts((v) => ({
                              ...v,
                              [id]: e.target.value,
                            }))
                          }
                          placeholder="Amount"
                          className="w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
                        />
                      </label>

                      <label className="block">
                        <span className="sr-only">
                          Payment method for {item.guest?.name || "guest"}
                        </span>
                        <select
                          value={methods[id] || "cash"}
                          onChange={(e) =>
                            setMethods((v) => ({ ...v, [id]: e.target.value }))
                          }
                          className="w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                        >
                          <option value="cash">Cash</option>
                          <option value="bank_transfer">Bank transfer</option>
                          <option value="card_terminal">
                            Card terminal (external)
                          </option>
                          <option value="other">Other</option>
                        </select>
                      </label>

                      <button
                        type="button"
                        disabled={isBusy || !amounts[id]}
                        onClick={() => void record(id)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--st-action-primary-bg)] px-4 py-2 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:opacity-50"
                      >
                        <Plus size={16} aria-hidden="true" />
                        {isBusy ? "Saving…" : "Record"}
                      </button>
                    </div>

                    {/* Transaction history */}
                    {item.payment.transactions?.length > 0 && (
                      <div className="mt-5 border-t border-[var(--st-line)] pt-4">
                        <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                          Transaction history
                        </h3>
                        <ul className="divide-y divide-[var(--st-line)]" role="list">
                          {item.payment.transactions.map((tx) => (
                            <li
                              key={tx._id}
                              className="flex flex-wrap justify-between gap-2 py-2 text-xs"
                            >
                              <span className="text-[var(--st-muted-ink)]">
                                <span className="capitalize font-medium text-[var(--st-forest-ink)]">
                                  {tx.type}
                                </span>{" "}
                                · {tx.method.replaceAll("_", " ")} ·{" "}
                                {tx.reference || "No reference"}
                              </span>
                              <span className="font-semibold tabular-nums text-[var(--st-forest-ink)]">
                                {tx.amount.toFixed(2)} {item.payment.currency}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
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