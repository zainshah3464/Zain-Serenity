import Image from "next/image";

export default function DashboardLoader() {
  return (
    <main role="status" aria-live="polite" aria-label="Preparing property workspace" className="still-admin-loading grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-lg text-center">
        <Image src="/brand/still-horizontal-reverse.svg" alt="Zain's Serenity" className="still-admin-loader mx-auto" width={360} height={90} unoptimized />
        <p className="still-admin-loading-kicker">STILL / PROPERTY OPERATIONS</p>
        <h1 className="still-admin-loading-title">A calmer way to take care of every stay.</h1>
        <p className="still-admin-loading-copy">Preparing your private workspace…</p>
        <div className="still-loading-track" aria-hidden="true"><span /></div>
      </div>
    </main>
  );
}
