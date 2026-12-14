"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { MessageCircle, Send, RefreshCw } from "lucide-react";

type Message = { _id: string; senderRole: "admin" | "customer"; message: string; createdAt: string; readAt?: string };
export default function BookingMessages({ bookingId, admin = false }: { bookingId: string; admin?: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/bookings/" + encodeURIComponent(bookingId) + "/messages", { cache: "no-store" });
      const data = await response.json();
      if (response.ok) setMessages(Array.isArray(data.messages) ? data.messages : []);
      else setError(data.error || "Unable to load conversation.");
    } catch { setError("Unable to load conversation."); }
  }, [bookingId]);
  useEffect(() => { const task = window.setTimeout(() => void refresh(), 0); return () => window.clearTimeout(task); }, [refresh]);
  async function send(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/bookings/" + encodeURIComponent(bookingId) + "/messages", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: draft }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Message could not be sent.");
      setDraft(""); await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Message could not be sent."); }
    finally { setBusy(false); }
  }
  return <section className="rounded-2xl border border-cyan-100 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900"><MessageCircle size={18} className="text-cyan-700"/> Booking conversation</h2><p className="mt-1 text-sm text-slate-500">Private messages between the guest and property team.</p></div><button onClick={() => void refresh()} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" aria-label="Refresh messages"><RefreshCw size={16}/></button></div>
    <div className="mt-4 max-h-96 space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-3" aria-live="polite">
      {messages.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No messages yet. Start the conversation.</p>}
      {messages.map((item) => <div key={item._id} className={"max-w-[88%] rounded-2xl px-4 py-3 text-sm " + ((admin ? item.senderRole === "admin" : item.senderRole === "customer") ? "ml-auto bg-cyan-700 text-white" : "bg-white text-slate-800 shadow-sm")}>
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide opacity-70">{item.senderRole === "admin" ? "Property team" : "Guest"}</p><p className="whitespace-pre-wrap break-words">{item.message}</p><time className="mt-2 block text-right text-[10px] opacity-65">{new Date(item.createdAt).toLocaleString()}</time>
      </div>)}
    </div>
    <form onSubmit={send} className="mt-3 flex gap-2"><label className="sr-only" htmlFor={"message-" + bookingId}>Write a message</label><input id={"message-" + bookingId} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder="Write a message…" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"/><button disabled={busy || !draft.trim()} className="inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-3 text-sm font-semibold text-white hover:bg-cyan-800 disabled:opacity-50"><Send size={16}/><span className="hidden sm:inline">{busy ? "Sending…" : "Send"}</span></button></form>
    {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
  </section>;
}
