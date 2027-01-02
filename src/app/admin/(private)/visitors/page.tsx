"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  Users,
  Eye,
  Activity,
  ArrowUpRight,
  Clock3,
  MousePointerClick,
  Globe2,
} from "lucide-react";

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

type MixItem = { label: string; count: number; percent: number };

function formatDuration(milliseconds: number): string {
  const seconds = Math.max(0, Math.round(milliseconds / 1000));
  if (seconds < 60) return seconds + "s";
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return remainder ? minutes + "m " + remainder + "s" : minutes + "m";
}

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Unknown";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getDeviceCategory(device: string): "Mobile" | "Tablet" | "Desktop" | "Other" {
  const normalized = (device || "").toLowerCase();
  if (normalized.includes("mobile") || normalized.includes("phone")) return "Mobile";
  if (normalized.includes("tablet")) return "Tablet";
  if (normalized.includes("desktop") || normalized.includes("computer")) return "Desktop";
  return "Other";
}

function getReferrerLabel(referrer: string): string {
  if (!referrer) return "Direct / unknown";
  try {
    return new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return referrer === "direct" ? "Direct / unknown" : referrer;
  }
}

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

  const insights = useMemo(() => {
    const sessions = items.length;
    const visitors = new Set(items.map((item) => item.visitorId)).size;
    const pageViews = items.reduce((total, item) => total + item.pageViews, 0);
    const engagementMs = items.reduce((total, item) => total + item.engagementMs, 0);
    const averagePages = sessions ? pageViews / sessions : 0;
    const averageEngagement = sessions ? engagementMs / sessions : 0;
    const deviceCounts = new Map<string, number>();
    const pageCounts = new Map<string, number>();
    const referrerCounts = new Map<string, number>();

    items.forEach((item) => {
      const device = getDeviceCategory(item.device);
      deviceCounts.set(device, (deviceCounts.get(device) || 0) + 1);
      const page = item.entryPage || "Unknown entry page";
      pageCounts.set(page, (pageCounts.get(page) || 0) + 1);
      const referrer = getReferrerLabel(item.referrer);
      referrerCounts.set(referrer, (referrerCounts.get(referrer) || 0) + 1);
    });

    const toMix = (entries: Map<string, number>, limit = 4): MixItem[] =>
      Array.from(entries.entries())
        .map(([label, count]) => ({
          label,
          count,
          percent: sessions ? Math.round((count / sessions) * 100) : 0,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);

    const devices = ["Mobile", "Desktop", "Tablet", "Other"].map((label) => {
      const count = deviceCounts.get(label) || 0;
      return { label, count, percent: sessions ? Math.round((count / sessions) * 100) : 0 };
    });

    return {
      sessions, visitors, pageViews, averagePages, averageEngagement, devices,
      entryPages: toMix(pageCounts),
      referrers: toMix(referrerCounts, 3),
    };
  }, [items]);

  if (loading && items.length === 0) return <AdminPageSkeleton />;

  const metrics = [
    { label: "Unique visitors", value: insights.visitors, note: "Pseudonymous visitor IDs", icon: Users, accent: "text-[var(--st-coral-ink)]" },
    { label: "Sessions", value: insights.sessions, note: "In the selected period", icon: Activity, accent: "text-[var(--st-forest-ink)]" },
    { label: "Page views", value: insights.pageViews, note: "Recorded page-view events", icon: Eye, accent: "text-[var(--st-coral-ink)]" },
    { label: "Avg. engagement", value: formatDuration(insights.averageEngagement), note: "Recorded time per session", icon: Clock3, accent: "text-[var(--st-forest-ink)]" },
  ];

  const deviceIcons = { Mobile: Smartphone, Tablet, Desktop: Monitor, Other: Globe2 };

  return (
    <DashboardEntryAnimation>
      <div className="page admin-route sola-page-visitors mx-auto w-full max-w-[1480px] min-w-0 space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-4" data-sola-screen="admin-visitors">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--st-line)] pb-4">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[.17em] text-[var(--st-coral-ink)]">Insights / First-party measurement</p>
            <h1 className="mt-2 font-serif text-[clamp(2.1rem,4vw,3.25rem)] leading-[.98] tracking-[-.05em] text-[var(--st-forest-ink)]">
              Visitors <em className="font-normal text-[var(--st-coral-ink)]">& sessions.</em>
            </h1>
            <p className="mt-2 max-w-[62ch] text-xs leading-6 text-[var(--st-muted-ink)]">
              A privacy-conscious view of consented, pseudonymous activity. Raw IP addresses and account identities are not exposed.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <label htmlFor="visitors-range" className="sr-only">Visitor reporting period</label>
            <select id="visitors-range" value={range} onChange={(event) => setRange(event.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border border-[var(--st-input-border)] bg-[var(--st-input-bg)] px-3 text-xs font-medium text-[var(--st-input-fg)] outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] sm:min-w-[148px] sm:flex-none">
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <button type="button" onClick={() => void load()} disabled={loading} aria-label="Refresh visitors" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:border-[var(--st-moss-mineral)] hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:cursor-wait disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} aria-hidden="true" />
            </button>
          </div>
        </header>

        {error && (
          <section role="alert" aria-live="assertive" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--st-clay-coral)]/35 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-xs text-[var(--st-forest-ink)]">
            <div className="min-w-0"><h2 className="font-semibold">Visitor sessions unavailable</h2><p className="mt-1">{error}</p></div>
            <button type="button" onClick={() => void load()} className="font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]">Retry</button>
          </section>
        )}

        <section className="grid grid-cols-2 gap-2.5 xl:grid-cols-4" aria-label="Visitor summary">
          {metrics.map(({ label, value, note, icon: Icon, accent }, index) => (
            <article key={label} className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3.5 shadow-[var(--st-shadow-sm)] sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-[9px] font-semibold uppercase tracking-[.12em] text-[var(--st-muted-ink)]">{label}</p>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--st-paper-muted)]">
                  <Icon size={15} className={accent} strokeWidth={1.8} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 break-words font-serif text-[clamp(22px,3vw,30px)] leading-none tracking-[-.03em] text-[var(--st-forest-ink)] tabular-nums">
                {typeof value === "number" ? value.toLocaleString() : value}
              </p>
              <p className="mt-2 text-[9px] leading-4 text-[var(--st-muted-ink)]">{note}</p>
              {index === 2 && <p className="mt-1 text-[9px] font-medium text-[var(--st-coral-ink)]">{insights.averagePages.toFixed(1)} views / session</p>}
            </article>
          ))}
        </section>

        <section className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3" aria-label="Visitor breakdown">
          <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Device profile</p>
                <h2 className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Where sessions happen</h2>
              </div>
              <span className="font-mono text-[9px] text-[var(--st-muted-ink)]">{insights.sessions} sessions</span>
            </div>
            <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--st-paper-muted)]" role="img" aria-label="Device distribution">
              {insights.devices.map((item) => (
                <span key={item.label} title={item.label + ": " + item.count} className={item.label === "Mobile" ? "h-full bg-[var(--st-coral-ink)]" : item.label === "Desktop" ? "h-full bg-[var(--st-forest-ink)]" : item.label === "Tablet" ? "h-full bg-[var(--st-moss-mineral)]" : "h-full bg-[var(--st-muted-ink)]"} style={{ width: item.percent + "%" }} />
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              {insights.devices.map((item) => {
                const DeviceIcon = deviceIcons[item.label as keyof typeof deviceIcons];
                return (
                  <div key={item.label} className="flex min-w-0 items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]">
                      <DeviceIcon size={15} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-medium text-[var(--st-forest-ink)]">{item.label}</span>
                      <span className="block text-[9px] text-[var(--st-muted-ink)]">{item.count} · {item.percent}%</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Entry pages</p>
                <h2 className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Where visits begin</h2>
              </div>
              <MousePointerClick size={17} className="text-[var(--st-coral-ink)]" aria-hidden="true" />
            </div>
            {insights.entryPages.length ? (
              <div className="mt-4 space-y-3">
                {insights.entryPages.map((item) => (
                  <div key={item.label} className="min-w-0">
                    <div className="flex items-center justify-between gap-3 text-[10px]">
                      <span className="min-w-0 flex-1 truncate font-medium text-[var(--st-forest-ink)]" title={item.label}>{item.label}</span>
                      <span className="shrink-0 font-mono text-[9px] text-[var(--st-muted-ink)]">{item.count} · {item.percent}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--st-paper-muted)]">
                      <span className="block h-full rounded-full bg-[var(--st-coral-ink)] transition-[width] duration-500" style={{ width: item.percent + "%" }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed border-[var(--st-line)] px-3 py-6 text-center text-xs text-[var(--st-muted-ink)]">
                Entry-page insights appear after consented sessions are recorded.
              </p>
            )}
          </article>

          <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
            <div className="flex items-end justify-between gap-3">
              <div><p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Acquisition</p><h2 className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Where visitors come from</h2></div>
              <Globe2 size={17} className="text-[var(--st-coral-ink)]" aria-hidden="true" />
            </div>
            {insights.referrers.length ? (
              <div className="mt-4 space-y-3">
                {insights.referrers.map((item) => (
                  <div key={item.label} className="min-w-0">
                    <div className="flex items-center justify-between gap-3 text-[10px]"><span className="min-w-0 flex-1 truncate font-medium text-[var(--st-forest-ink)]" title={item.label}>{item.label}</span><span className="shrink-0 font-mono text-[9px] text-[var(--st-muted-ink)]">{item.count} · {item.percent}%</span></div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--st-paper-muted)]"><span className="block h-full rounded-full bg-[var(--st-moss-mineral)] transition-[width] duration-500" style={{ width: item.percent + "%" }} /></div>
                  </div>
                ))}
              </div>
            ) : <p className="mt-5 rounded-xl border border-dashed border-[var(--st-line)] px-3 py-6 text-center text-xs text-[var(--st-muted-ink)]">Referral information will appear as consented sessions are recorded.</p>}
          </article>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-[var(--st-shadow-sm)]" aria-labelledby="sessions-heading">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--st-line)] bg-[var(--st-paper-muted)]/45 px-4 py-3.5 sm:px-5">
            <div>
              <p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Session register</p>
              <h2 id="sessions-heading" className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Recent sessions</h2>
              <p className="mt-1 text-[9px] leading-4 text-[var(--st-muted-ink)]">Random identifiers · Device context · Engagement</p>
            </div>
            {loading && items.length > 0 && (
              <span className="inline-flex items-center gap-2 text-[9px] text-[var(--st-muted-ink)]" role="status">
                <RefreshCw size={12} className="animate-spin" aria-hidden="true" /> Refreshing
              </span>
            )}
          </header>

          {items.length > 0 ? (
            <>
              <div className="grid gap-2 p-3 md:hidden">
                {items.map((item) => {
                  const category = getDeviceCategory(item.device);
                  const DeviceIcon = deviceIcons[category];
                  return (
                    <article key={item.sessionId} className="min-w-0 rounded-xl border border-[var(--st-line)] bg-[var(--st-warm-paper)] p-3">
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold text-[var(--st-forest-ink)]">{item.visitorId.slice(0, 10)}…</p>
                          <p className="mt-1 font-mono text-[8px] text-[var(--st-muted-ink)]">SESSION / {item.sessionId.slice(0, 10)}…</p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-2 py-1 text-[9px] font-medium text-[var(--st-forest-ink)]">
                          <DeviceIcon size={12} className="text-[var(--st-coral-ink)]" aria-hidden="true" /> {category}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 border-y border-[var(--st-line)] py-2.5">
                        <div><p className="text-[8px] uppercase tracking-[.1em] text-[var(--st-muted-ink)]">Pages</p><p className="mt-1 text-sm font-semibold tabular-nums text-[var(--st-forest-ink)]">{item.pageViews}</p></div>
                        <div><p className="text-[8px] uppercase tracking-[.1em] text-[var(--st-muted-ink)]">Engaged</p><p className="mt-1 text-sm font-semibold tabular-nums text-[var(--st-forest-ink)]">{formatDuration(item.engagementMs)}</p></div>
                        <div><p className="text-[8px] uppercase tracking-[.1em] text-[var(--st-muted-ink)]">Last seen</p><p className="mt-1 text-[10px] font-medium tabular-nums text-[var(--st-forest-ink)]">{formatTimestamp(item.lastSeenAt)}</p></div>
                      </div>
                      <div className="mt-2 flex min-w-0 items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 truncate text-[10px] text-[var(--st-forest-ink)]" title={item.entryPage}>{item.entryPage || "Unknown entry page"}</p>
                        <p className="shrink-0 text-right text-[8px] text-[var(--st-muted-ink)]">{item.browser} · {item.operatingSystem}</p>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <caption className="sr-only">Visitor sessions with device, entry page, engagement and last seen time.</caption>
                  <thead className="bg-[var(--st-paper-muted)]/55 text-[9px] uppercase tracking-[.12em] text-[var(--st-muted-ink)]">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">Visitor / session</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Device</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Entry page</th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold">Pages</th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold">Engagement</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Last seen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => {
                      const category = getDeviceCategory(item.device);
                      const DeviceIcon = deviceIcons[category];
                      return (
                        <tr key={item.sessionId} className="border-t border-[var(--st-line)] align-top transition-colors hover:bg-[var(--st-paper-muted)]/35">
                          <td className="px-4 py-3">
                            <span className="block font-mono text-[10px] font-semibold text-[var(--st-forest-ink)]">{item.visitorId.slice(0, 10)}…</span>
                            <span className="mt-1 block font-mono text-[9px] text-[var(--st-muted-ink)]">{item.sessionId.slice(0, 10)}…</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-2 text-[var(--st-forest-ink)]"><DeviceIcon size={14} className="text-[var(--st-coral-ink)]" aria-hidden="true" /><span>{category}</span></span>
                            <span className="mt-1 block text-[9px] text-[var(--st-muted-ink)]">{item.browser} · {item.operatingSystem}</span>
                          </td>
                          <td className="max-w-[240px] truncate px-4 py-3 text-[var(--st-forest-ink)]" title={item.entryPage}>{item.entryPage || "Unknown entry page"}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--st-forest-ink)]">{item.pageViews}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--st-forest-ink)]">{formatDuration(item.engagementMs)}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-[10px] text-[var(--st-muted-ink)]"><time dateTime={item.lastSeenAt}>{formatTimestamp(item.lastSeenAt)}</time></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 px-5 py-12 text-center sm:py-16" role="status">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]"><Activity size={22} aria-hidden="true" /></span>
              <p className="font-serif text-xl tracking-[-.025em] text-[var(--st-forest-ink)]">No visitor sessions yet</p>
              <p className="max-w-lg text-xs leading-6 text-[var(--st-muted-ink)]">
                Visitor measurement is optional and begins only after a guest accepts analytics cookies. Open the public site, accept analytics, then browse a few pages. New sessions will appear after events are saved.
              </p>
              <Link href="/cookie-preferences" className="mt-1 inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--st-line)] bg-[var(--st-warm-paper)] px-4 py-2 text-[10px] font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]">
                Review cookie preferences <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[9px] text-[var(--st-muted-ink)]">
          <span>Average pages per session: {insights.averagePages.toFixed(1)}</span>
          <span>Top referrers: {insights.referrers.length ? insights.referrers.map((item) => item.label).join(" · ") : "Not recorded"}</span>
        </div>
      </div>
    </DashboardEntryAnimation>
  );
}
