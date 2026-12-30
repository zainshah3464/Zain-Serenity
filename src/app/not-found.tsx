import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="still-not-found" aria-labelledby="not-found-title">
      <section className="still-not-found-content">
        <p className="eyebrow">STILL / NOT FOUND</p>
        <div className="still-not-found-number" aria-hidden="true">404</div>
        <div className="still-not-found-copy">
          <h1 id="not-found-title">This page took a different turn.</h1>
          <p>The address may have changed, or the page may no longer be here. Let’s get you back to the stay.</p>
          <Link href="/" className="btn btn--volt">
            <Compass size={16} aria-hidden="true" /> RETURN HOME <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <style jsx>{`
        .still-not-found{
          display:grid;
          min-height:calc(100svh - var(--header,86px));
          place-items:center;
          padding:clamp(34px,7vw,88px) var(--st-content-gutter);
          overflow:clip;
          background:var(--st-warm-paper);
          color:var(--st-forest-ink);
        }
        .still-not-found-content{
          display:grid;
          grid-template-columns:minmax(0,1.1fr) minmax(260px,.9fr);
          align-items:center;
          gap:clamp(24px,5vw,76px);
          width:min(100%,1120px);
          min-width:0;
          padding:clamp(24px,4vw,54px);
          border:1px solid var(--st-line);
          border-radius:22px;
          background:var(--st-soft-surface);
          box-shadow:var(--st-shadow-sm);
        }
        .still-not-found-content>.eyebrow{grid-column:1/-1;color:var(--st-clay-coral)}
        .still-not-found-number{
          color:var(--st-forest-ink);
          font:400 clamp(100px,19vw,220px)/.72 var(--st-serif);
          letter-spacing:-.09em;
          text-shadow:10px 10px 0 var(--st-paper-muted);
        }
        .still-not-found-copy{display:grid;justify-items:start;gap:17px;min-width:0}
        .still-not-found-copy h1{
          margin:0;
          color:var(--st-forest-ink);
          font:400 clamp(34px,4.2vw,52px)/1.02 var(--st-serif);
          letter-spacing:-.05em;
          text-wrap:balance;
        }
        .still-not-found-copy p{max-width:42ch;margin:0;color:var(--st-muted-ink);font-size:13px;line-height:1.8}
        .still-not-found-copy .btn{min-height:46px;display:inline-flex;align-items:center;gap:9px}
        @media(max-width:720px){
          .still-not-found{padding:36px 18px}
          .still-not-found-content{grid-template-columns:minmax(0,1fr);gap:20px;padding:24px;border-radius:16px}
          .still-not-found-number{font-size:clamp(100px,34vw,160px);line-height:.82}
        }
        @media(prefers-reduced-motion:reduce){
          .still-not-found :where(a,button){transition-duration:.01ms!important}
        }
      `}</style>
    </section>
  );
}
