"use client";

import "./BookingMessages.global.css";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { MessageCircle, Send, RefreshCw } from "lucide-react";
import styles from "./BookingMessages.module.css";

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
    <section className={styles.component + " still-booking-messages " + (admin ? "still-booking-messages--admin" : "still-booking-messages--guest")} aria-label="Booking conversation">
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
  );
}
