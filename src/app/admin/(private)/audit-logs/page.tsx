"use client";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Log = {
  _id: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
  actor?: { name?: string; email?: string } | null;
};
type Pagination = { page: number; limit: number; total: number; pages: number; hasNext: boolean; hasPrevious: boolean };

export default function AuditPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 30, total: 0, pages: 0, hasNext: false, hasPrevious: false });
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (page: number, search: string, signal?: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "30" });
      if (search) params.set("q", search);
      const response = await fetch("/api/admin/audit-logs?" + params.toString(), { cache: "no-store", signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load audit history.");
      setLogs(data.logs || []);
      setPagination(data.pagination || { page, limit: 30, total: 0, pages: 0, hasNext: false, hasPrevious: false });
    } catch (cause) {
      if (cause instanceof Error && cause.name === "AbortError") return;
      setError(cause instanceof Error ? cause.message : "Unable to load audit history.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const task = window.setTimeout(() => void load(pagination.page, appliedQuery, controller.signal), 0);
    return () => { window.clearTimeout(task); controller.abort(); };
  }, [load, pagination.page, appliedQuery]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPagination((current) => ({ ...current, page: 1 }));
    setAppliedQuery(query.trim());
  }

  if (loading) return <AdminPageSkeleton />;
  return (
    <div className="admin-route admin-content-flow mx-auto max-w-6xl space-y-6" data-sola-screen="admin-audit-logs">
      <header className="admin-header">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-700">Security & accountability</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Activity history</h1>
        <p className="mt-2 text-sm text-slate-500">A chronological, searchable record of sensitive administrative changes.</p>
      </header>

      <form onSubmit={submitSearch} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <label htmlFor="audit-search" className="sr-only">Search activity</label>
        <input id="audit-search" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={80} placeholder="Search action, record, or summary…" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100" />
        <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700">Search activity</button>
      </form>

      {error && <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      <section className="table-wrap admin-panel overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <p className="text-sm font-medium text-slate-700">Recorded activity</p>
          <p className="text-xs text-slate-500">{pagination.total.toLocaleString()} total events</p>
        </div>
        {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading activity…</p> : logs.length ? (
          <div className="divide-y divide-slate-100">
            {logs.map((log) => (
              <article key={log._id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">{log.summary}</p>
                  <p className="mt-1 break-all text-xs text-slate-500">{log.actor?.name || log.actor?.email || "Administrator"} · {log.action} · {log.entityType} #{log.entityId}</p>
                </div>
                <time className="shrink-0 text-xs text-slate-500">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(log.createdAt))}</time>
              </article>
            ))}
          </div>
        ) : <p className="p-8 text-center text-sm text-slate-500">{appliedQuery ? "No activity matches this search." : "No recorded admin activity yet. New supported changes will appear here."}</p>}
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Page {pagination.page} of {Math.max(1, pagination.pages)}</p>
          <div className="flex gap-2">
            <button type="button" disabled={!pagination.hasPrevious || loading} onClick={() => setPagination((current) => ({ ...current, page: Math.max(1, current.page - 1) }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
            <button type="button" disabled={!pagination.hasNext || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}
