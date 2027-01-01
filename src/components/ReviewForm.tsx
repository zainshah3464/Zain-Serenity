"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Send, LogIn, Loader2, UserRound, PenLine } from "lucide-react";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";
/* ─────────────────────────────────────
   ReviewForm – Enhanced UI/UX
   (logic untouched)
   ───────────────────────────────────── */
export default function ReviewForm({ roomId }: { roomId: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  // ─── Login prompt (same logic, better UI) ───
  if (!session?.user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={"component min-w-0" + " still-review-login-prompt"}
      >
        <div className="still-review-login-icon">
          <LogIn className="still-review-login-icon-mark" size={22} />
        </div>
        <p className="still-review-login-copy">
          Please{" "}
          <Link
            href={`/login?callbackUrl=/rooms/${roomId}`}
            className="still-review-login-link"
          >
            login
          </Link>{" "}
          to leave a review.
        </p>
      </motion.div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setMessage("Please select a rating.");
      setMessageType("error");
      setTimeout(() => setMessage(""), 3000);
      return;
    }
    setSubmitting(true);
    setMessage("");
    setMessageType("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, rating, comment }),
      });
      if (res.ok) {
        trackAnalyticsEvent("custom", { source: "room_review_submitted", roomId });
        setMessage("Review submitted. It will appear after the property team approves it. Thank you!");
        setMessageType("success");
        setComment("");
        setRating(0);
        router.refresh();
      } else {
        const data = await res.json();
        setMessage(data.error || "Failed to submit review");
        setMessageType("error");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
      setMessageType("error");
    } finally {
      setSubmitting(false);
      setTimeout(() => setMessage(""), 4000);
    }
  };

  // Rating label helper (UI only)
  const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];
  const activeLabel = ratingLabels[hoverRating || rating] || "";

  return (
    <>
      {(
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      className={"component min-w-0" + " still-review-form"}
    >
      {/* Decorative gradient top bar */}
      <div className="still-review-form-rule" />

      {/* Header */}
      <div className="still-review-form-header">
        <div>
          <h3 className="still-review-form-title">
            <Star className="still-review-form-title-icon" size={18} aria-hidden="true" />
            Leave a Review
          </h3>
          <p className="still-review-form-description">
            Share your thoughts about this room
          </p>
        </div>

        {/* User badge (if name/email available) */}
        {session.user?.name && (
          <div className="still-review-form-guest">
            <UserRound size={14} className="still-review-form-guest-icon" aria-hidden="true" />
            <span className="still-review-form-guest-name">
              {session.user.name}
            </span>
          </div>
        )}
      </div>

      {/* Message */}
      <AnimatePresence mode="wait">
        {message && (
          <motion.p
            key={message}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            role={messageType === "error" ? "alert" : "status"}
            aria-live={messageType === "error" ? "assertive" : "polite"}
            className={`still-review-feedback ${
              messageType === "success"
                ? "is-success"
                : "is-error"
            }`}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="still-review-form-fields">
        {/* Rating Stars */}
        <div className="still-review-rating-row">
          <span className="still-review-rating-caption">
            Rating:
          </span>
          <div className="still-review-rating-stars" role="group" aria-label="Select a rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <motion.button
                key={star}
                type="button"
                whileHover={{ scale: 1.25, rotate: [0, -10, 10, 0] }}
                whileTap={{ scale: 0.8 }}
                onClick={() => setRating(star)}
                aria-pressed={rating === star}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className={`still-review-star ${
                  star <= (hoverRating || rating)
                    ? "is-active"
                    : "is-inactive"
                }`}
                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
              >
                ★
              </motion.button>
            ))}
          </div>

          {/* Rating label / count */}
          <AnimatePresence mode="wait">
            {activeLabel && (
              <motion.span
                key={activeLabel}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 5 }}
                className="still-review-rating-label-pill"
              >
                {activeLabel}
                {rating > 0 && hoverRating === 0 && ` · ${rating}/5`}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Textarea with subtle icon and character count */}
        <div className="still-review-textarea-wrap">
          <PenLine
            size={16}
            className="still-review-textarea-icon"
          />
          <textarea
            rows={3}
            maxLength={2000}
            placeholder="Share your experience..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="still-review-textarea"
            aria-label="Your review"
            required
          />
          {/* Character count (UI only, no max enforced) */}
          <span className="still-review-char-count">
            {comment.length} / 2,000
          </span>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="still-review-submit"
        >
          {submitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Send size={16} />
          )}
          {submitting ? "Submitting..." : "Submit Review"}
        </motion.button>
      </form>
    </motion.div>
      )}
      <style jsx global>{`.still-review-login-prompt,.still-review-form{
  position:relative;
  min-width:0;
  overflow:hidden;
  border:1px solid var(--st-line);
  border-radius:22px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 12px 34px rgba(23,33,27,.055);
}
.still-review-login-prompt{
  display:grid;
  justify-items:center;
  gap:12px;
  margin-top:18px;
  padding:clamp(22px,4vw,34px);
  text-align:center;
}
.still-review-login-icon{
  display:grid;
  place-items:center;
  width:52px;
  height:52px;
  border:1px solid var(--st-line);
  border-radius:50%;
  background:var(--st-paper-muted);
  color:var(--st-forest-ink);
}
.still-review-login-icon-mark{ color:var(--st-clay-coral); }
.still-review-login-copy{ max-width:48ch;margin:0;color:var(--st-muted-ink);font-size:13px;line-height:1.7; }
.still-review-login-link{ color:var(--st-forest-ink);font-weight:700;text-decoration:underline;text-decoration-color:var(--st-clay-coral);text-underline-offset:4px; }
.still-review-form{ margin-top:18px;padding:clamp(18px,3vw,30px); }
.still-review-form-rule{ position:absolute;inset:0 0 auto;height:3px;background:var(--st-volt-citron); }
.still-review-form-header{ display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:23px; }
.still-review-form-title{ display:flex;align-items:center;gap:9px;margin:0;color:var(--st-forest-ink);font:400 clamp(21px,2.4vw,27px)/1.1 Georgia,serif; }
.still-review-form-title-icon{ color:var(--st-clay-coral);fill:color-mix(in srgb,var(--st-clay-coral) 22%,transparent); }
.still-review-form-description{ margin:7px 0 0;color:var(--st-muted-ink);font-size:12px;line-height:1.6; }
.still-review-form-guest{ display:flex;align-items:center;gap:8px;max-width:190px;padding:8px 11px;border:1px solid var(--st-line);border-radius:999px;background:var(--st-warm-paper); }
.still-review-form-guest-icon{ flex:none;color:var(--st-clay-coral); }
.still-review-form-guest-name{ overflow:hidden;color:var(--st-muted-ink);font-size:10px;font-weight:600;text-overflow:ellipsis;white-space:nowrap; }
.still-review-form-fields{ display:grid;gap:19px; }
html[data-theme="dark"] .still-review-login-prompt,html[data-theme="dark"] .still-review-form{ box-shadow:0 14px 34px rgba(0,0,0,.18); }
.still-review-feedback{margin:0 0 18px;padding:12px 14px;border:1px solid var(--st-line);border-radius:12px;font-size:12px;line-height:1.65}
.still-review-feedback.is-success{border-color:color-mix(in srgb,#526C52 35%,var(--st-line));background:color-mix(in srgb,#A8B2A4 20%,var(--st-soft-surface));color:var(--st-forest-ink)}
.still-review-feedback.is-error{border-color:color-mix(in srgb,var(--st-clay-coral) 45%,var(--st-line));background:color-mix(in srgb,var(--st-clay-coral) 12%,var(--st-soft-surface));color:var(--st-forest-ink)}
.still-review-rating-row{display:flex;min-width:0;align-items:center;flex-wrap:wrap;gap:10px 14px}
.still-review-rating-caption{color:var(--st-muted-ink);font-size:12px;font-weight:650}
.still-review-rating-stars{display:inline-flex;align-items:center;gap:6px}
.still-review-star{display:grid;place-items:center;width:42px;height:42px;padding:0;border:1px solid var(--st-line);border-radius:12px;background:var(--st-paper-muted);color:var(--st-muted-ink);font:600 25px/1 system-ui,sans-serif;cursor:pointer;transition:background .18s ease,border-color .18s ease,color .18s ease,transform .18s ease}
.still-review-star.is-active{border-color:var(--st-forest-ink);background:var(--st-volt-citron);color:#17211B}
.still-review-star.is-inactive:hover{border-color:var(--st-clay-coral);color:var(--st-forest-ink)}
.still-review-star:focus-visible,.still-review-submit:focus-visible{outline:2px solid var(--st-clay-coral);outline-offset:3px}
.still-review-rating-label-pill{display:inline-flex;min-height:28px;align-items:center;padding:5px 10px;border:1px solid var(--st-line);border-radius:999px;background:var(--st-soft-surface);color:var(--st-forest-ink);font:9px/1.2 var(--st-mono);letter-spacing:.06em;text-transform:uppercase}
.still-review-textarea-wrap{position:relative;min-width:0}
.still-review-textarea-icon{position:absolute;top:17px;left:15px;z-index:1;color:var(--st-muted-ink);pointer-events:none}
.still-review-textarea{display:block;width:100%;min-width:0;min-height:124px;resize:vertical;padding:14px 15px 34px 43px;border:1px solid var(--st-input-border);border-radius:14px;background:var(--st-input-bg);color:var(--st-input-fg);font:13px/1.7 var(--st-sans);outline:none;transition:border-color .18s ease,box-shadow .18s ease}
.still-review-textarea::placeholder{color:var(--st-muted-ink);opacity:.78}
.still-review-textarea:focus-visible{border-color:var(--st-clay-coral);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-clay-coral) 18%,transparent)}
.still-review-char-count{position:absolute;right:13px;bottom:10px;color:var(--st-muted-ink);font:9px/1.4 var(--st-mono);letter-spacing:.04em;pointer-events:none}
.still-review-submit{display:inline-flex;min-height:48px;min-width:164px;align-items:center;justify-content:center;gap:9px;padding:12px 20px;border:1px solid var(--st-action-primary-border);border-radius:999px;background:var(--st-action-primary-bg);color:var(--st-action-primary-fg);font:650 10px/1.2 var(--st-mono);letter-spacing:.1em;text-transform:uppercase;cursor:pointer;transition:transform .18s ease,filter .18s ease,opacity .18s ease}
.still-review-submit:hover:not(:disabled){transform:translateY(-1px);filter:brightness(1.04)}
.still-review-submit:disabled{cursor:wait;opacity:.62}
@media(max-width:560px){.still-review-form-header{flex-direction:column}.still-review-rating-row{align-items:flex-start}.still-review-rating-stars{gap:5px}.still-review-star{width:40px;height:40px}}
@media(prefers-reduced-motion:reduce){.still-review-star,.still-review-submit,.still-review-textarea{transition:none}}
.component{min-width:0}
`}</style>
    </>
  );
}