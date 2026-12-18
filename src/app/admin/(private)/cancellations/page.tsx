"use client";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import { useCallback, useEffect, useState } from "react";
import { CalendarX, Check, RefreshCw, X } from "lucide-react";
import { formatCurrency } from "@/lib/formatCurrency";
import { formatStayDate } from "@/lib/formatStayDate";

type RequestItem = { _id: string; roomName: string; guest?: { name?: string; email?: string }; checkIn: string; checkOut: string; totalPrice: number; currency?: string; cancellationRequest: { reason: string; requestedAt: string } };
export default function CancellationRequestsPage() {
  const [items, setItems] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState("");
  const [error, setError] = useState(""), [notice, setNotice] = useState("");
  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try { const response = await fetch("/api/admin/cancellations", { cache: "no-store" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to load requests."); setItems(Array.isArray(data) ? data : []); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to load requests."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const task = window.setTimeout(() => void refresh(), 0); return () => window.clearTimeout(task); }, [refresh]);
  async function decide(id: string, decision: "approve" | "reject") {
    const selected = items.find((item) => item._id === id);
    const action = decision === "approve" ? "approve this request and cancel the reservation" : "decline this cancellation request";
    if (!window.confirm("Are you sure you want to " + action + " for " + (selected?.guest?.name || selected?.roomName || "this booking") + "? This does not issue a payment refund.")) return;
    setBusy(id); setError(""); setNotice("");
    try { const response = await fetch("/api/admin/cancellations", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, decision }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to review request."); setItems((current) => current.filter((item) => item._id !== id)); setNotice(decision === "approve" ? "Cancellation approved; reservation is now cancelled." : "Cancellation request declined."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to review request."); }
    finally { setBusy(""); }
  }
  if(loading)return <AdminPageSkeleton />; return <div className="admin-route admin-content-flow mx-auto max-w-6xl space-y-6" data-sola-screen="admin-cancellations">
    <header className="admin-header flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-800">Guest service</p><h1 className="mt-2 flex items-center gap-3 text-3xl font-semibold text-slate-900"><CalendarX className="text-cyan-700"/> Cancellation Requests</h1><p className="mt-2 text-sm text-slate-500">Review guest requests before changing reservation status.</p></div><button onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-white px-4 py-2.5 text-sm font-semibold text-cyan-800 hover:bg-cyan-50 disabled:opacity-50"><RefreshCw size={16} className={loading ? "animate-spin" : ""}/> Refresh</button></header>
    {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
    <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">Approving a request cancels the reservation and notifies the guest. It does not issue a payment refund. If the booking was prepaid, process the refund with the payment provider and reconcile it separately.</p>
    {loading ? <div className="rounded-2xl border border-cyan-100 bg-white p-10 text-center text-sm text-slate-500">Loading requests…</div> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><CalendarX className="mx-auto text-slate-300" size={32}/><p className="mt-3 font-semibold text-slate-700">No pending cancellation requests</p><p className="mt-1 text-sm text-slate-500">New guest requests will appear here.</p></div> : <div className="space-y-4">{items.map((item) => <article key={item._id} className="admin-panel rounded-2xl border border-cyan-100 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-slate-900">{item.roomName}</h2><p className="mt-1 text-sm text-slate-500">{item.guest?.name || "Guest"} · {item.guest?.email || "No email"}</p><p className="mt-1 text-xs text-slate-500">{formatStayDate(item.checkIn)} – {formatStayDate(item.checkOut)} · {formatCurrency(item.totalPrice, item.currency || "USD")}</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Awaiting review</span></div><div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Guest reason</p><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{item.cancellationRequest.reason}</p><p className="mt-2 text-xs text-slate-400">Requested {new Date(item.cancellationRequest.requestedAt).toLocaleString()}</p></div><div className="mt-4 flex justify-end gap-2"><button disabled={busy === item._id} onClick={() => void decide(item._id, "reject")} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"><X size={16}/> Decline</button><button disabled={busy === item._id} onClick={() => void decide(item._id, "approve")} className="inline-flex items-center gap-2 rounded-xl bg-cyan-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-900 disabled:opacity-50"><Check size={16}/> Approve cancellation</button></div></article>)}</div>}
  </div>;
}
