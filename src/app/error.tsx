"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application route boundary:", error);
  }, [error]);

  return (
    <main className="still-error-page" aria-labelledby="still-error-title">
      <section className="still-error-card">
        <p className="eyebrow">STILL / SOMETHING INTERRUPTED</p>
        <span className="still-error-icon"><AlertTriangle size={23} aria-hidden="true" /></span>
        <h1 id="still-error-title">We couldn&apos;t complete that step.</h1>
        <p>The page is still here, but something prevented it from loading correctly. You can retry, or return to the property home page.</p>
        <div className="still-error-actions">
          <button type="button" onClick={reset} className="still-error-retry"><RefreshCw size={15} aria-hidden="true" /> TRY AGAIN</button>
          <Link href="/" className="still-error-home"><ArrowLeft size={15} aria-hidden="true" /> RETURN HOME</Link>
        </div>
        {error.digest && <p className="still-error-reference">REFERENCE / {error.digest}</p>}
      </section>
      <style jsx>{`
        .still-error-page{
          display:grid;
          min-height:calc(100svh - var(--header,86px));
          place-items:center;
          padding:clamp(30px,6vw,72px) var(--st-content-gutter);
          background:var(--st-warm-paper);
          color:var(--st-forest-ink);
        }
        .still-error-card{
          display:grid;
          justify-items:start;
          gap:16px;
          width:min(100%,680px);
          padding:clamp(24px,4.5vw,48px);
          border:1px solid var(--st-line);
          border-radius:20px;
          background:var(--st-soft-surface);
          box-shadow:var(--st-shadow-sm);
        }
        .still-error-card>.eyebrow{margin:0;color:var(--st-clay-coral)}
        .still-error-icon{display:grid;width:48px;height:48px;place-items:center;border:1px solid color-mix(in srgb,var(--st-clay-coral) 35%,var(--st-line));border-radius:14px;background:color-mix(in srgb,var(--st-clay-coral) 9%,var(--st-soft-surface));color:var(--st-clay-coral)}
        .still-error-card h1{margin:0;color:var(--st-forest-ink);font:400 clamp(35px,5vw,54px)/1 var(--st-serif);letter-spacing:-.05em}
        .still-error-card>p:not(.eyebrow){max-width:54ch;margin:0;color:var(--st-muted-ink);font-size:13px;line-height:1.8}
        .still-error-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:5px}
        .still-error-retry,.still-error-home{display:inline-flex;min-height:44px;align-items:center;justify-content:center;gap:8px;padding:11px 16px;border:1px solid var(--st-action-primary-border);border-radius:999px;background:var(--st-action-primary-bg);color:var(--st-action-primary-fg);font:600 8px var(--st-mono);letter-spacing:.1em}
        .still-error-home{border-color:var(--st-line);background:transparent;color:var(--st-forest-ink)}
        .still-error-retry:hover,.still-error-home:hover{transform:translateY(-1px)}
        .still-error-reference{font:8px var(--st-mono)!important;letter-spacing:.12em}
        :global(html[data-theme="dark"]) .still-error-icon{background:color-mix(in srgb,var(--st-clay-coral) 12%,var(--st-soft-surface))}
        @media(max-width:520px){.still-error-actions{display:grid;width:100%}.still-error-actions>*{width:100%}}
        @media(prefers-reduced-motion:reduce){.still-error-actions>*{transition-duration:.01ms!important}}
      `}</style>
    </main>
  );
}
