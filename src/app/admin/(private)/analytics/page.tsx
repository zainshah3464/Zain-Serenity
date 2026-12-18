"use client";
import styles from "./page.module.css";
import { useCallback, useEffect, useState } from "react";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import Link from "next/link";
import { Activity, Eye, Users, MousePointerClick, RefreshCw } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Data = {
  summary: { events: number; pageViews: number; sessions: number; visitors: number; bookingStarts: number; bookingsCreated: number; engagementMs: number };
  daily: { date: string; pageViews: number; sessions: number }[];
  topPages: { path: string; views: number; visitors: number }[];
  referrers: { source: string; sessions: number }[];
  devices: { device: string; sessions: number }[];
  events: { eventName: string; count: number }[];
};

const panel = "sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 text-[var(--st-forest-ink)] shadow-sm";

export default function AnalyticsPage() {
  const [data, setData] = useState<Data | null>(null);
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/analytics?range=" + range, { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load analytics for this period.");
      const payload = await response.json();
      if (!payload || typeof payload !== "object" || !payload.summary || !Array.isArray(payload.daily)) {
        throw new Error("The analytics service returned an invalid response.");
      }
      setData(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load analytics for this period.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { const task = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(task); }, [load]);

  if (loading) return <AdminPageSkeleton />;
  if (error && !data) {
    return (
      <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8" role="alert">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">INSIGHTS / ANALYTICS</p>
        <h1 className="mt-3 text-3xl text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Analytics unavailable</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">{error}</p>
        <button type="button" onClick={() => void load()} className="mt-5 rounded-full bg-[var(--st-deep-forest)] px-5 py-3 text-sm font-semibold text-white">Try again</button>
      </section>
    );
  }

  const summary = data?.summary;
  const cards = [
    { label: "Unique visitors", value: summary?.visitors ?? 0, icon: Users },
    { label: "Sessions", value: summary?.sessions ?? 0, icon: Activity },
    { label: "Page views", value: summary?.pageViews ?? 0, icon: Eye },
    { label: "Booking starts", value: summary?.bookingStarts ?? 0, icon: MousePointerClick },
    { label: "Bookings created", value: summary?.bookingsCreated ?? 0, icon: Activity },
    { label: "Events captured", value: summary?.events ?? 0, icon: Activity },
  ];
  const conversion = summary?.bookingStarts ? (100 * summary.bookingsCreated / summary.bookingStarts).toFixed(1) : "0.0";

  return (
    <div className={`${styles.page} admin-route sola-page-analytics mx-auto w-full !max-w-[1480px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-analytics">
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error} <button type="button" onClick={() => void load()} className="ml-2 font-semibold underline">Retry</button></p>}
      <div className="admin-header flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--st-clay-coral)]">First-party measurement</p>
          <h1 className="mt-1 text-3xl font-normal text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Analytics</h1>
          <p className="mt-1 text-sm text-[var(--st-muted-ink)]">Consent-based sessions, visitor trends and booking conversion.</p>
        </div>
        <div className="admin-toolbar flex gap-2">
          <select value={range} onChange={event => setRange(event.target.value)} className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)] px-3 py-2 text-sm">
            <option value="7d">7 days</option><option value="30d">30 days</option><option value="90d">90 days</option><option value="all">12 months</option>
          </select>
          <button type="button" onClick={() => void load()} aria-label="Refresh analytics" className="rounded-xl border border-[var(--st-line)] text-[var(--st-forest-ink)] p-2"><RefreshCw size={18}/></button>
        </div>
      </div>
      <div className="metric-grid grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({label,value,icon:Icon}) => (
          <div key={label} className={`sola-panel ${panel}`}>
            <div className="flex items-center justify-between text-[var(--st-muted-ink)]"><span className="text-sm">{label}</span><Icon size={18} className="text-[var(--st-clay-coral)]"/></div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-[var(--st-forest-ink)]">{value.toLocaleString()}</p>
          </div>
        ))}
      </div>
      <div className={panel}>
        <div className="flex flex-wrap justify-between gap-2">
          <h2 className="font-semibold text-[var(--st-forest-ink)]">Traffic and engagement</h2>
          <p className="text-xs text-[var(--st-muted-ink)]">Average engagement: {Math.round((summary?.engagementMs || 0) / Math.max(1, summary?.pageViews || 1) / 1000)}s per page view · booking start conversion: {conversion}%</p>
        </div>
        <div className="chart-wrap mt-4 h-72">
          {data?.daily.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.daily}>
                <defs><linearGradient id="pageViews" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#D9FB62" stopOpacity={.28}/><stop offset="95%" stopColor="#D9FB62" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid stroke="var(--st-line)" strokeDasharray="3 3" vertical={false}/>
                <XAxis dataKey="date" tick={{fontSize:11,fill:"var(--st-muted-ink)"}}/><YAxis allowDecimals={false} tick={{fontSize:11,fill:"var(--st-muted-ink)"}}/><Tooltip contentStyle={{background:"var(--st-soft-surface)",border:"1px solid var(--st-line)",borderRadius:12,color:"var(--st-forest-ink)"}} labelStyle={{color:"var(--st-forest-ink)"}}/>
                <Area type="monotone" dataKey="pageViews" stroke="var(--st-forest-ink)" fill="url(#pageViews)"/>
                <Area type="monotone" dataKey="sessions" stroke="#E47A5F" fill="transparent"/>
              </AreaChart>
            </ResponsiveContainer>
          ) : <p className="pt-20 text-center text-sm text-[var(--st-muted-ink)]">No analytics data yet. First-party measurement records public visits only after a visitor opts in. Enable analytics consent in cookie preferences, then browse the public site to create real events. <Link href="/cookie-preferences" className="font-semibold underline underline-offset-4">Open cookie preferences</Link>.</p>}
        </div>
      </div>
      <div className="admin-grid grid gap-4 xl:grid-cols-2">
        <div className={panel}><h2 className="mb-3 font-semibold text-[var(--st-forest-ink)]">Top pages</h2>{data?.topPages.map(item=><div key={item.path} className="flex justify-between gap-4 border-b border-[var(--st-line)] py-3 text-sm"><span className="truncate">{item.path}</span><span className="font-semibold tabular-nums">{item.views} views</span></div>)}</div>
        <div className={panel}><h2 className="mb-3 font-semibold text-[var(--st-forest-ink)]">Traffic sources</h2>{data?.referrers.map(item=><div key={item.source} className="flex justify-between gap-4 border-b border-[var(--st-line)] py-3 text-sm"><span className="truncate">{item.source}</span><span className="font-semibold tabular-nums">{item.sessions} sessions</span></div>)}{(!data?.referrers.length)&&<p className="text-sm text-[var(--st-muted-ink)]">No referral source recorded.</p>}</div>
      </div>
      <div className="admin-grid grid gap-4 xl:grid-cols-2">
        <div className={panel}><h2 className="mb-3 font-semibold">Devices</h2>{data?.devices.map(item=><div key={item.device} className="flex justify-between border-b border-[var(--st-line)] py-3 text-sm"><span className="capitalize">{item.device}</span><span className="font-semibold">{item.sessions} sessions</span></div>)}</div>
        <div className={panel}><h2 className="mb-3 font-semibold">Event mix</h2>{data?.events.slice(0,10).map(item=><div key={item.eventName} className="flex justify-between border-b border-[var(--st-line)] py-3 text-sm"><span>{item.eventName.replaceAll("_"," ")}</span><span className="font-semibold">{item.count}</span></div>)}</div>
      </div>
      <p className="text-xs text-[var(--st-muted-ink)]">First-party analytics is enabled only after a visitor opts into analytics cookies. IP addresses are not stored in raw form; paths exclude query strings and private/admin areas. Visitor IDs are pseudonymous, not identities.</p>
    </div>
  );
}
