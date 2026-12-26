"use client";

import "@/app/shared/auth.global.css";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Send, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import styles from "./recovery.module.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(data.message || "Check your email for the reset link.");
      setError("");
    } else {
      setError(data.error);
      setMessage("");
    }
    setLoading(false);
  };

  return (
    <div className={`${styles.page} still-auth-page still-auth-recovery auth-wrap page-shell min-h-screen flex flex-col items-center justify-center py-12 px-4`} data-sola-screen="forgot-password">
              <Link href="/" className="still-auth-brand" aria-label="Zain Serenity home">
          <span className="still-auth-brand-symbol"><Image src="/brand/still-pwa-icon.svg" alt="" width={48} height={48} /></span>
          <span><strong>Zain&apos;s Serenity</strong><small>STILL · HOSPITALITY / STAYS</small></span>
        </Link>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="still-auth-card auth-card w-full max-w-md rounded-3xl p-8"
      >
        <Link href="/login" className="inline-flex items-center gap-1 text-sm text-teal-600 hover:text-teal-800 mb-4 transition">
          <ArrowLeft size={16} /> Back to login
        </Link>
        <p className="eyebrow">GUEST ACCOUNT / RECOVERY</p>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">One step back in.</h1>
        <p className="text-gray-500 mb-6">Enter the email associated with your guest account to request a secure password reset link.</p>

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-xl mb-4"
            >
               {message}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative group">
            <label
              className={`absolute left-10 transition-all duration-200 pointer-events-none ${
                focused || email
                  ? "-top-3 text-xs text-teal-600 bg-white/80 px-1 rounded"
                  : "top-1/2 -translate-y-1/2 text-gray-400"
              }`}
            >
              Email address
            </label>
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-600 w-5 h-5" />
            <input
              type="email"
              required
              value={email}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3.5 bg-white/80 border border-gray-200 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 text-gray-700"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition shadow-md"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <Send size={18} />}
            {loading ? "Sending..." : "Send Reset Link"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}