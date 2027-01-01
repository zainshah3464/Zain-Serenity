"use client";

import Image from "next/image";

export default function DashboardLoader() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Preparing property workspace"
      className="admin-workspace-loader"
    >
      <div className="admin-workspace-loader-content">
        <Image
          src="/brand/still-animated-loader-reverse.svg"
          alt="STILL — Zain's Serenity"
          width={600}
          height={150}
          priority
          unoptimized
          className="admin-workspace-loader-mark"
        />
        <p className="admin-workspace-loader-kicker">STILL / PROPERTY OPERATIONS</p>
        <h1>A calmer way to take care of every stay.</h1>
        <p className="admin-workspace-loader-copy">Preparing your private workspace…</p>
        <div className="admin-workspace-loader-progress" aria-hidden="true">
          <span />
        </div>
      </div>
      <style jsx>{`
        .admin-workspace-loader {
          display: grid;
          width: 100%;
          min-width: 0;
          min-height: clamp(460px, calc(100dvh - 150px), 760px);
          place-items: center;
          padding: clamp(24px, 5vw, 48px);
          overflow: hidden;
          border-radius: 18px;
          background: #0E1510;
          color: #F1EFE6;
          text-align: center;
        }
        .admin-workspace-loader-content {
          display: grid;
          width: min(100%, 520px);
          justify-items: center;
          gap: 0;
        }
        .admin-workspace-loader-mark {
          display: block;
          width: min(100%, 440px);
          height: auto;
          margin: 0 auto 28px;
        }
        .admin-workspace-loader-kicker {
          margin: 0;
          color: #D9FB62;
          font: 9px/1.5 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          letter-spacing: .2em;
          text-transform: uppercase;
        }
        .admin-workspace-loader h1 {
          max-width: 18ch;
          margin: 14px 0 0;
          color: #F1EFE6;
          font: 400 clamp(25px, 3.5vw, 38px)/1.1 Georgia, serif;
          letter-spacing: -.04em;
        }
        .admin-workspace-loader-copy {
          margin: 12px 0 0;
          color: #A8B2A4;
          font-size: 13px;
        }
        .admin-workspace-loader-progress {
          width: min(220px, 65vw);
          height: 2px;
          margin-top: 30px;
          overflow: hidden;
          background: rgba(241, 239, 230, .18);
        }
        .admin-workspace-loader-progress span {
          display: block;
          width: 42%;
          height: 100%;
          transform: translateX(-110%);
          background: #D9FB62;
          animation: admin-workspace-progress 1.5s ease-in-out infinite;
        }
        @keyframes admin-workspace-progress {
          to { transform: translateX(260%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .admin-workspace-loader-progress span { animation: none; transform: none; width: 100%; }
        }
      `}</style>
    </main>
  );
}
