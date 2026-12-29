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
  useEffect(() => {
    const task = window.setTimeout(() => void refresh(), 0);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 15_000);
    const onVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(task);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);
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
  return (
    <>
      <style jsx>{`.still-booking-messages{
  display:grid;
  gap:16px;
  min-width:0;
  padding:clamp(16px,2vw,24px);
  border:1px solid var(--st-line);
  border-radius:22px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 12px 34px rgba(23,33,27,.055);
}
.still-booking-messages-header{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:14px;
  min-width:0;
}
.still-booking-messages-kicker{
  margin:0 0 7px;
  color:var(--st-muted-ink);
  font:8px/1.4 var(--st-mono);
  letter-spacing:.16em;
}
.still-booking-messages-title{
  display:flex;
  align-items:center;
  gap:9px;
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(22px,2.4vw,28px)/1.1 Georgia,serif;
  letter-spacing:-.035em;
}
.still-booking-messages-title svg{ flex:none;color:var(--st-clay-coral); }
.still-booking-messages-copy{ margin:7px 0 0;color:var(--st-muted-ink);font-size:12px;line-height:1.65; }
.still-booking-messages-refresh{
  display:grid;
  place-items:center;
  flex:none;
  width:42px;
  height:42px;
  border:1px solid var(--st-line);
  border-radius:50%;
  background:var(--st-warm-paper);
  color:var(--st-forest-ink);
  transition:background .18s,border-color .18s,transform .18s;
}
.still-booking-messages-refresh:hover{ background:var(--st-paper-muted);border-color:var(--st-moss-mineral);transform:translateY(-1px); }
.still-booking-messages-feed{
  display:grid;
  align-content:start;
  gap:11px;
  width:100%;
  min-width:0;
  min-height:150px;
  max-height:min(420px,58vh);
  overflow:auto;
  overscroll-behavior:contain;
  padding:clamp(12px,2vw,18px);
  border:1px solid var(--st-line);
  border-radius:15px;
  background:var(--st-paper-muted);
}
.still-booking-messages-empty{ align-self:center;margin:0;padding:32px 12px;text-align:center;color:var(--st-muted-ink);font-size:12px; }
.still-booking-message{
  width:fit-content;
  max-width:min(86%,680px);
  min-width:0;
  padding:12px 14px;
  border:1px solid var(--st-line);
  border-radius:15px 15px 15px 5px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 3px 12px rgba(23,33,27,.035);
}
.still-booking-message[data-own="true"]{
  justify-self:end;
  border-color:var(--st-action-primary-border);
  border-radius:15px 15px 5px 15px;
  background:var(--st-action-primary-bg);
  color:var(--st-action-primary-fg);
}
.still-booking-message-sender{
  margin:0 0 6px;
  color:var(--st-clay-coral);
  font:8px/1.4 var(--st-mono);
  letter-spacing:.12em;
  text-transform:uppercase;
}
.still-booking-message[data-own="true"] .still-booking-message-sender{ color:var(--st-action-primary-fg); }
.still-booking-message-copy{
  margin:0;
  color:inherit;
  font-size:13px;
  line-height:1.65;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
}
.still-booking-message-time{
  display:block;
  margin-top:8px;
  color:inherit;
  opacity:.68;
  font:9px/1.4 var(--st-mono);
  text-align:right;
}
.still-booking-message-composer{
  display:grid;
  grid-template-columns:minmax(0,1fr) auto;
  align-items:stretch;
  gap:9px;
  min-width:0;
}
.still-booking-message-input{
  width:100%;
  min-width:0;
  min-height:48px;
  padding:12px 15px;
  border:1px solid var(--st-line);
  border-radius:12px;
  background:var(--st-warm-paper);
  color:var(--st-forest-ink);
  font:13px/1.4 var(--st-sans);
  outline:none;
}
.still-booking-message-input::placeholder{ color:var(--st-muted-ink);opacity:.78; }
.still-booking-message-input:focus{ border-color:var(--st-moss-mineral);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-volt-citron) 35%,transparent); }
.still-booking-message-send{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  min-width:104px;
  min-height:48px;
  padding:11px 16px;
  border:1px solid var(--st-action-primary-border);
  border-radius:999px;
  background:var(--st-action-primary-bg);
  color:var(--st-action-primary-fg);
  font-size:11px;
  font-weight:700;
  letter-spacing:.06em;
  transition:filter .18s,transform .18s;
}
.still-booking-message-send:hover:not(:disabled){ filter:brightness(.97);transform:translateY(-1px); }
.still-booking-message-send:disabled{ cursor:not-allowed;opacity:.48; }
.still-booking-message-error{ margin:0;color:var(--st-clay-coral);font-size:12px;line-height:1.5; }
:global(html[data-theme="dark"]) .still-booking-messages{ box-shadow:0 14px 34px rgba(0,0,0,.18); }
:global(html[data-theme="dark"]) .still-booking-message-input{ background:var(--st-input-bg); }
@media (max-width:560px){.still-booking-messages{ gap:13px;padding:15px;border-radius:17px; }
.still-booking-messages-header{ gap:9px; }
.still-booking-messages-title{ font-size:22px; }
.still-booking-messages-copy{ max-width:34ch; }
.still-booking-messages-refresh{ width:40px;height:40px; }
.still-booking-messages-feed{ max-height:52vh;padding:10px; }
.still-booking-message{ max-width:94%;padding:10px 12px; }
.still-booking-message-copy{ font-size:12px; }
.still-booking-message-composer{ grid-template-columns:minmax(0,1fr); }
.still-booking-message-send{ width:100%; }}
.still-booking-messages{min-width:0;color:var(--text,#17211B)}
.still-booking-messages-feed{display:grid;gap:12px;min-width:0}
.still-booking-message{min-width:0;max-width:min(88%,680px);overflow-wrap:anywhere}
.still-booking-message-meta{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:7px}
.still-booking-message-time{color:var(--sub,#58635A);font-size:10px;line-height:1.4}
.still-booking-message-read{color:var(--sub,#58635A);font-size:9px;font-weight:750;letter-spacing:.08em;text-transform:uppercase}
.still-booking-message[data-own="true"] .still-booking-message-read{color:var(--coral,#E47A5F)}
:global(html[data-theme="dark"]) .still-booking-message-time{color:var(--st-muted-ink)}
:global(html[data-theme="dark"]) .still-booking-message-read{color:var(--st-volt-citron)}
@media(max-width:480px){.still-booking-message{max-width:96%}}
.still-booking-message-read.is-unread{color:var(--coral,#E47A5F);font-weight:850}
:global(html[data-theme="dark"]) .still-booking-message-read.is-unread{color:var(--st-clay-coral)}


.component{min-width:0}
`}</style>
    <section className={"component min-w-0 isolate" + " still-booking-messages " + (admin ? "still-booking-messages--admin" : "still-booking-messages--guest")} aria-label="Booking conversation">
      <header className="still-booking-messages-header">
        <div className="min-w-0">
          <p className="still-booking-messages-kicker">GUEST / PROPERTY TEAM</p>
          <h2 className="still-booking-messages-title"><MessageCircle size={18} aria-hidden="true" /> Booking conversation</h2>
          <p className="still-booking-messages-copy">Private messages between the guest and property team.</p>
        </div>
        <button type="button" onClick={() => void refresh()} className="still-booking-messages-refresh" aria-label="Refresh messages" title="Refresh messages">
          <RefreshCw size={16} aria-hidden="true" />
        </button>
      </header>

      <div className="still-booking-messages-feed" aria-live="polite" aria-relevant="additions text">
        {messages.length === 0 && <p className="still-booking-messages-empty">No messages yet. Start the conversation.</p>}
        {messages.map((item) => {
          const own = admin ? item.senderRole === "admin" : item.senderRole === "customer";
          return (
            <article key={item._id} className="still-booking-message" data-own={own ? "true" : "false"}>
              <p className="still-booking-message-sender">{item.senderRole === "admin" ? "Property team" : "Guest"}</p>
              <p className="still-booking-message-copy">{item.message}</p>
              <div className="still-booking-message-meta"><time className="still-booking-message-time" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time><span className={"still-booking-message-read" + (!own && !item.readAt ? " is-unread" : "")} aria-label={own ? (item.readAt ? "Read by the other participant" : "Sent, not yet read") : (item.readAt ? "Read" : "Unread")}>{own ? (item.readAt ? "Read" : "Sent") : (item.readAt ? "Read" : "Unread")}</span></div>
            </article>
          );
        })}
      </div>

      <form onSubmit={send} className="still-booking-message-composer">
        <label className="sr-only" htmlFor={"message-" + bookingId}>Write a message</label>
        <input
          id={"message-" + bookingId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={2000}
          placeholder="Write a message…"
          autoComplete="off"
          className="still-booking-message-input"
        />
        <button type="submit" disabled={busy || !draft.trim()} className="still-booking-message-send">
          <Send size={16} aria-hidden="true" />
          <span>{busy ? "Sending…" : "Send"}</span>
        </button>
      </form>
      {error && <p role="alert" className="still-booking-message-error">{error}</p>}
    </section>
    </>
  );
}
