"use client";

import Image from "next/image";

export default function DashboardLoader() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Preparing property workspace"
      className="still-admin-preloader"
    >
      <div className="still-admin-preloader-content">
        <div className="still-admin-preloader-logo" aria-hidden="true">
          <Image
            src="/brand/still-horizontal-light.svg"
            alt=""
            width={1200}
            height={300}
            priority
            unoptimized
            className="still-admin-loader-light"
          />
          <Image
            src="/brand/still-horizontal-reverse.svg"
            alt=""
            width={1200}
            height={300}
            priority
            unoptimized
            className="still-admin-loader-dark"
          />
          <span className="still-admin-preloader-orbit" aria-hidden="true" />
        </div>

        <p className="still-admin-preloader-kicker">STILL / PROPERTY OPERATIONS</p>
        <h1 className="still-admin-preloader-heading">Preparing your workspace</h1>
        <p className="still-admin-preloader-copy">
          Bringing reservations, rooms and guest operations together.
        </p>

        <div className="still-admin-preloader-indicator" aria-hidden="true">
          <span />
        </div>
        <span className="sr-only">Loading administrator session…</span>
      </div>
    </main>
  );
}
