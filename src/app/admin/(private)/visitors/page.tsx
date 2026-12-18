"use client";

import styles from "./page.module.css";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Monitor, Smartphone, Tablet, RefreshCw, Users, Eye, Activity } from "lucide-react";

type Session = {
  sessionId: string;
  visitorId: string;
  startedAt: string;
  lastSeenAt: string;
  entryPage: string;
  pages: string[];
  referrer: string;
  device: string;
  browser: string;
  operatingSystem: string;
  pageViews: number;
  engagementMs: number;
};

export default function VisitorsPage() {
  const [items, setItems] = useState<Session[]>([]);
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/visitors?range=" + range, { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load visitor sessions.");
      const data = await response.json();
      if (!Array.isArray(data.sessions)) throw new Error("The visitor service returned an invalid response.");
      setItems(data.sessions);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load visitor sessions.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, [load]);

  const summary = useMemo(() => ({
    sessions: items.length,
    visitors: new Set(items.map((item) => item.visitorId)).size,
    pageViews: items.reduce((total, item) => total + item.pageViews, 0),
  }), [items]);

  if (loading && !items.length) return <AdminPageSkeleton />;

  return (
    <div className={`${styles.page} admin-route sola-page-visitors mx-auto w-full !max-w-[1480px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-visitors">
      {error && <section role="alert" aria-live="assertive" className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"><h2 className="font-semibold">Visitor sessions unavailable</h2><p className="mt-1">{error}</p><button type="button" onClick={() => void load()} className="mt-2 font-semibold underline underline-offset-4">Retry</button></section>}
      <header className="admin-header flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--st-clay-coral)]">Session explorer / first-party insights</p>
          <h1 className="mt-1 text-3xl font-normal text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Visitors</h1>
          <p className="mt-1 text-sm text-[var(--st-muted-ink)]">Recent pseudonymous sessions. No raw IP addresses or account identities are exposed here.</p>
        </div>
        <div className="flex items-center gap-2">
          <select aria-label="Visitor reporting period" value={range} onChange={(event) => setRange(event.target.value)} className="min-h-11 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 text-sm text-[var(--st-forest-ink)]">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button type="button" onClick={() => void load()} aria-label="Refresh visitors" className="min-h-11 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 text-[var(--st-forest-ink)]"><RefreshCw size={17}/></button>
        </div>
      </header>

      <div className="metric-grid grid gap-3 sm:grid-cols-3">
        {[
          { label: "Unique visitors", value: summary.visitors, Icon: Users },
          { label: "Sessions", value: summary.sessions, Icon: Activity },
          { label: "Page views", value: summary.pageViews, Icon: Eye },
        ].map(({ label, value, Icon }) => (
          <article key={label} className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5">
            <div className="flex items-center justify-between gap-3 text-[var(--st-muted-ink)]"><span className="text-sm">{label}</span><Icon size={18}/></div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-[var(--st-forest-ink)]">{value.toLocaleString()}</p>
          </article>
        ))}
      </div>

      <section className="table-wrap overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--st-line)] px-4 py-4">
          <div><h2 className="font-semibold">Recent sessions</h2><p className="mt-1 text-xs text-[var(--st-muted-ink)]">Visitor identifiers are random and cannot identify a person.</p></div>
          {loading && <span className="text-xs text-[var(--st-muted-ink)]">Refreshing…</span>}
        </div>
        {items.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-[760px] w-full text-left text-sm">
              <thead className="bg-[var(--st-paper-muted)] text-xs uppercase tracking-wide text-[var(--st-muted-ink)]">
                <tr>{["Visitor / session", "Device", "Entry page", "Pages viewed", "Engagement", "Last seen"].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const DeviceIcon = item.device === "mobile" ? Smartphone : item.device === "tablet" ? Tablet : Monitor;
                  return (
                    <tr key={item.sessionId} className="border-t border-[var(--st-line)] align-top">
                      <td className="px-4 py-3"><span className="block font-mono text-xs">{item.visitorId.slice(0, 8)}…</span><span className="mt-1 block text-[10px] text-[var(--st-muted-ink)]">{item.sessionId.slice(0, 8)}…</span></td>
                      <td className="px-4 py-3"><span className="flex items-center gap-2"><DeviceIcon size={16}/><span className="capitalize">{item.device}</span></span><span className="mt-1 block text-xs text-[var(--st-muted-ink)]">{item.browser} · {item.operatingSystem}</span></td>
                      <td className="max-w-56 truncate px-4 py-3" title={item.entryPage}>{item.entryPage}</td>
                      <td className="px-4 py-3 tabular-nums">{item.pageViews}</td>
                      <td className="px-4 py-3 tabular-nums">{Math.round(item.engagementMs / 1000)}s</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-[var(--st-muted-ink)]">{new Date(item.lastSeenAt).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <Activity size={26} className="mx-auto text-[var(--st-muted-ink)]" aria-hidden="true"/>
            <h2 className="mt-3 font-semibold text-[var(--st-forest-ink)]">No visitor sessions recorded yet</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[var(--st-muted-ink)]">Visitor measurement is optional and starts only after a guest accepts analytics cookies. Open the public site, choose “Accept analytics”, then browse a few pages. New sessions will appear here after the event is saved.</p>
            <Link href="/cookie-preferences" className="mt-4 inline-flex text-sm font-semibold underline underline-offset-4">Review cookie preferences</Link>
          </div>
        )}
      </section>
    </div>
  );
}
