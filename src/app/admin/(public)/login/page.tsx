"use client";
import { signIn, useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") {
      if (session?.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    }
  }, [status, session, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (result?.error) {
      setError(result.error);
      setTimeout(() => setError(""), 5000);
    }
  };

  if (status === "loading") {
    return (
      <div className={`page min-w-0 isolate still-admin-auth min-h-screen flex items-center justify-center p-5`} data-sola-loading-route="admin-login">
        <div className="still-admin-auth-card w-full max-w-md" role="status" aria-busy="true" aria-label="Preparing secure admin sign in">
          <span className="still-auth-skeleton still-auth-skeleton-kicker" />
          <span className="still-auth-skeleton still-auth-skeleton-title" />
          <span className="still-auth-skeleton still-auth-skeleton-copy" />
          <span className="still-auth-skeleton still-auth-skeleton-field" />
          <span className="still-auth-skeleton still-auth-skeleton-field" />
          <span className="still-auth-skeleton still-auth-skeleton-action" />
          <span className="sr-only">Preparing admin sign in…</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {(
    <div className={`page min-w-0 isolate still-admin-auth min-h-screen flex items-center justify-center py-12 px-4`} data-sola-screen="admin-login" data-sola-route="admin-login">
      <div className="still-admin-auth-theme"><ThemeToggle /></div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="still-admin-auth-card w-full max-w-md"
      >
        <div className="text-center mb-6">
          <p className="still-auth-eyebrow">STILL / PROPERTY OPERATIONS</p><h1 className="still-auth-title font-serif tracking-[-0.04em]">Welcome back.</h1>
          <p className="still-auth-description">Sign in to manage reservations, rooms and guest operations.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative group">
            <label
              htmlFor="admin-email"
              className={`absolute left-10 transition-all duration-200 pointer-events-none ${
                focusedField === "email" || email
                  ? "-top-3 text-xs text-[var(--st-clay-coral)] bg-[var(--st-soft-surface)]/90 px-1 rounded"
                  : "top-1/2 -translate-y-1/2 text-gray-400"
              }`}
            >
              Admin Email
            </label>
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-clay-coral)] w-5 h-5" />
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onFocus={() => setFocusedField("email")}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => setEmail(e.target.value)}
              className="still-admin-auth-input w-full pl-10 pr-4 py-3.5 rounded-xl"
            />
          </div>

          <div className="relative group">
            <label
              htmlFor="admin-password"
              className={`absolute left-10 transition-all duration-200 pointer-events-none ${
                focusedField === "password" || password
                  ? "-top-3 text-xs text-[var(--st-clay-coral)] bg-[var(--st-soft-surface)]/90 px-1 rounded"
                  : "top-1/2 -translate-y-1/2 text-gray-400"
              }`}
            >
              Password
            </label>
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-clay-coral)] w-5 h-5" />
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onFocus={() => setFocusedField("password")}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => setPassword(e.target.value)}
              className="still-admin-auth-input w-full pl-10 pr-12 py-3.5 rounded-xl"
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[var(--st-clay-coral)]"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </motion.button>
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
            className="still-admin-auth-submit w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : null}
            {loading ? "Signing in..." : "Sign In"}
          </motion.button>
        </form>
      <p className="still-admin-auth-foot"><Link href="/">Return to the guest website <span aria-hidden="true">↗</span></Link></p>
      </motion.div>
    </div>
      )}
      <style jsx>{`
.still-admin-auth{--ops-bg:#f4f2ec;--ops-paper:#fffefa;--ops-ink:#202923;--ops-line:#e4e5dc}
html[data-theme="dark"] .still-admin-auth{--ops-bg:#121a16;--ops-paper:#1b2720;--ops-ink:#edf1e9;--ops-line:#344238}
.still-admin-auth{min-width:0;width:100%}
.still-admin-auth{min-height:100svh;background:radial-gradient(circle at 15% 15%,#dce7d5,transparent 34%),var(--ops-bg);color:var(--ops-ink)}.still-admin-auth .still-admin-auth-card{width:min(100%,520px)!important;border:1px solid var(--ops-line);border-radius:5px!important;background:var(--ops-paper)!important;box-shadow:0 28px 80px rgba(20,35,25,.12)!important;padding:clamp(24px,4vw,42px)!important}.still-admin-auth .still-auth-title{letter-spacing:-.06em}.still-admin-auth input,.still-admin-auth button{min-height:48px}@media(max-width:480px){.still-admin-auth{padding-inline:14px}.still-admin-auth .still-admin-auth-card{padding:22px!important}}

html[data-theme="dark"] .still-admin-auth{background:radial-gradient(circle at 15% 15%,#263c30,transparent 34%),var(--ops-bg)}
`}</style>
    </>
  );
}