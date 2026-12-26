"use client";

import "./ReviewForm.global.css";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Send, LogIn, Loader2, UserRound, PenLine } from "lucide-react";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";
import styles from "./ReviewForm.module.css";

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
        className={styles.component + " still-review-login-prompt"}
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      className={styles.component + " still-review-form"}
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
          <div className="still-review-rating-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <motion.button
                key={star}
                type="button"
                whileHover={{ scale: 1.25, rotate: [0, -10, 10, 0] }}
                whileTap={{ scale: 0.8 }}
                onClick={() => setRating(star)}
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
            placeholder="Share your experience..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="still-review-textarea"
            required
          />
          {/* Character count (UI only, no max enforced) */}
          <span className="still-review-char-count">
            {comment.length}
          </span>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={submitting}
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
  );
}