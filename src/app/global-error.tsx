"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application boundary:", error);
    try {
      const savedTheme = window.localStorage.getItem("still-theme");
      document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "light";
    } catch {
      document.documentElement.dataset.theme = "light";
    }
  }, [error]);

  return (
    <html lang="en" data-theme="light">
      <body>
        <main className="still-global-error">
          <section className="still-global-error-card">
            <Image src="/brand/still-horizontal.svg" alt="Zain's Serenity" width={184} height={48} priority unoptimized />
            <p className="still-global-error-kicker">STILL / RECOVERY</p>
            <span className="still-global-error-icon"><AlertTriangle size={22} /></span>
            <h1>The experience paused unexpectedly.</h1>
            <p>We couldn&apos;t render the requested experience. Your reservation and account information have not been removed. Retry the page or return to the property website.</p>
            <button type="button" onClick={reset}><RefreshCw size={15} /> RETRY EXPERIENCE</button>
            <Link href="/">RETURN TO PROPERTY</Link>
            {error.digest && <small>REFERENCE / {error.digest}</small>}
          </section>
        </main>
        <style>{`
          :root{color-scheme:light;--bg:#F1EFE6;--surface:#FBFAF5;--ink:#17211B;--muted:#58635A;--line:#D9DED3;--accent:#D9FB62;--coral:#E47A5F}
          html[data-theme="dark"]{color-scheme:dark;--bg:#111913;--surface:#17221B;--ink:#F1EFE6;--muted:#B6C0B3;--line:#344338;--accent:#D9FB62;--coral:#E47A5F}
          *{box-sizing:border-box}html,body{margin:0;min-width:320px;min-height:100%;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
          .still-global-error{display:grid;min-height:100svh;place-items:center;padding:28px;background:var(--bg)}
          .still-global-error-card{display:grid;justify-items:start;gap:17px;width:min(100%,660px);padding:clamp(24px,5vw,48px);border:1px solid var(--line);border-radius:22px;background:var(--surface);box-shadow:0 20px 60px rgba(0,0,0,.1)}
          .still-global-error-card img{display:block;width:min(184px,60vw);height:auto}
          .still-global-error-kicker{margin:8px 0 0;color:var(--coral);font:8px ui-monospace,monospace;letter-spacing:.17em}
          .still-global-error-icon{display:grid;width:46px;height:46px;place-items:center;border:1px solid var(--line);border-radius:13px;color:var(--coral)}
          .still-global-error-card h1{margin:0;color:var(--ink);font:400 clamp(34px,5vw,52px)/1.02 Georgia,serif;letter-spacing:-.04em}
          .still-global-error-card p:not(.still-global-error-kicker){max-width:54ch;margin:0;color:var(--muted);font-size:13px;line-height:1.8}
          .still-global-error-card button,.still-global-error-card a{display:inline-flex;min-height:44px;align-items:center;justify-content:center;gap:8px;padding:11px 16px;border:1px solid var(--ink);border-radius:999px;background:var(--ink);color:#D9FB62;font:600 8px ui-monospace,monospace;letter-spacing:.09em;text-decoration:none}
          .still-global-error-card a{border-color:var(--line);background:transparent;color:var(--ink)}
          .still-global-error-card small{color:var(--muted);font:8px ui-monospace,monospace;letter-spacing:.12em}
          @media(max-width:480px){.still-global-error{padding:16px}.still-global-error-card{border-radius:16px}}
          @media(prefers-reduced-motion:reduce){*{transition-duration:.01ms!important;animation-duration:.01ms!important}}
        `}</style>
      </body>
    </html>
  );
}
