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
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        callbackUrl: "/admin",
        redirect: false,
      });
      if (result?.error || !result?.ok) {
        setError(result?.error || "Unable to sign in. Check your details and try again.");
        return;
      }
      router.replace(result.url || "/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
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
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(error)}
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
              aria-invalid={Boolean(error)}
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
                role="alert"
                aria-live="assertive"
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
.still-admin-auth{
  --ops-bg:#F1EFE6;
  --ops-paper:#FBFAF5;
  --ops-ink:#17211B;
  --ops-muted:#58635A;
  --ops-line:#D9DED3;
  position:relative;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  width:100%;
  min-width:0;
  min-height:100svh;
  padding:86px 16px 42px;
  background:radial-gradient(circle at 15% 15%,rgba(168,178,164,.32),transparent 34%),var(--ops-bg);
  color:var(--ops-ink);
}
:global(html[data-theme="dark"]) .still-admin-auth{
  --ops-bg:#111913;
  --ops-paper:#17221B;
  --ops-ink:#F1EFE6;
  --ops-muted:#B6C0B3;
  --ops-line:#344338;
  background:radial-gradient(circle at 15% 15%,rgba(55,78,61,.48),transparent 34%),var(--ops-bg);
}
.still-admin-auth-theme{position:absolute;top:22px;right:clamp(16px,4vw,40px);z-index:2}
.still-admin-auth .still-admin-auth-card{
  width:min(100%,520px)!important;
  border:1px solid var(--ops-line);
  border-radius:8px!important;
  background:var(--ops-paper)!important;
  color:var(--ops-ink);
  box-shadow:0 28px 80px rgba(20,35,25,.12)!important;
  padding:clamp(24px,4vw,42px)!important;
}
:global(html[data-theme="dark"]) .still-admin-auth .still-admin-auth-card{box-shadow:0 28px 80px rgba(0,0,0,.28)!important}
.still-admin-auth .still-auth-eyebrow{margin:0 0 12px;color:var(--ops-muted);font:9px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.17em}
.still-admin-auth .still-auth-title{margin:0;color:var(--ops-ink);font:400 clamp(36px,5vw,52px)/1.02 Georgia,serif;letter-spacing:-.06em}
.still-admin-auth .still-auth-description{margin:12px auto 0;max-width:42ch;color:var(--ops-muted);font-size:13px;line-height:1.7}
.still-admin-auth form{display:grid;gap:18px}
.still-admin-auth form .relative.group{position:relative;min-width:0}
.still-admin-auth .still-admin-auth-input{
  display:block;
  width:100%;
  min-width:0;
  min-height:52px;
  border:1px solid var(--ops-line);
  border-radius:12px;
  background:var(--ops-bg);
  color:var(--ops-ink);
  font:14px/1.4 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  outline:none;
  transition:border-color .18s ease,box-shadow .18s ease;
}
.still-admin-auth .still-admin-auth-input:focus-visible{
  border-color:#A8B2A4;
  box-shadow:0 0 0 3px rgba(217,251,98,.24);
}
.still-admin-auth .still-admin-auth-input[aria-invalid="true"]{border-color:#E47A5F}
.still-admin-auth form label{z-index:1;line-height:1.2}
.still-admin-auth form svg{pointer-events:none}
.still-admin-auth form button{min-height:48px}
.still-admin-auth .still-admin-auth-submit{
  border:1px solid #D9FB62;
  background:#D9FB62;
  color:#17211B;
  font:700 10px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;
  letter-spacing:.12em;
  text-transform:uppercase;
  cursor:pointer;
}
.still-admin-auth .still-admin-auth-submit:hover:not(:disabled){filter:brightness(.96);transform:translateY(-1px)}
.still-admin-auth .still-admin-auth-submit:disabled{cursor:wait;opacity:.6}
.still-admin-auth .still-admin-auth-foot{margin:24px 0 0;text-align:center;font-size:11px;color:var(--ops-muted)}
.still-admin-auth .still-admin-auth-foot a{color:var(--ops-ink);text-decoration:underline;text-decoration-color:#E47A5F;text-underline-offset:4px}
.still-admin-auth .still-admin-auth-foot a:focus-visible{outline:2px solid #E47A5F;outline-offset:3px}
.still-admin-auth .bg-red-50{background:rgba(228,122,95,.12);border-color:rgba(228,122,95,.35);color:var(--ops-ink)}
@media(max-width:480px){
  .still-admin-auth{padding:78px 14px 28px}
  .still-admin-auth .still-admin-auth-card{padding:24px 20px!important}
  .still-admin-auth-theme{top:16px;right:14px}
}
@media(prefers-reduced-motion:reduce){
  .still-admin-auth .still-admin-auth-input,.still-admin-auth .still-admin-auth-submit{transition:none}
}
`}</style>
    </>
  );
}