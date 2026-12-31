"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { redirect, usePathname } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import "@/app/admin/admin-shell.css";
import { getStillSolaScreenId } from "@/lib/stillSolaRoutes";

/* ------------------------------------------------------------------ */
/*  Admin loading screen                                               */
/* ------------------------------------------------------------------ */

function AdminLoadingScreen({
  screenId,
}: {
  screenId: ReturnType<typeof getStillSolaScreenId>;
}) {
  return (
    <>
      <div
        className="still-admin-preloader admin-theme"
        data-sola-loading-route={screenId ?? undefined}
        role="status"
        aria-live="polite"
        aria-label="Preparing the secure property workspace"
      >
        <div className="still-admin-preloader-mark">
          <Image
            src="/brand/still-animated-loader-horizontal.svg"
            alt="Zain's Serenity"
            width={600}
            height={150}
            priority
            unoptimized
            className="still-admin-loader-light"
          />
          <Image
            src="/brand/still-animated-loader-reverse.svg"
            alt=""
            aria-hidden="true"
            width={600}
            height={150}
            priority
            unoptimized
            className="still-admin-loader-dark"
          />
        </div>
        <p>PREPARING THE PROPERTY WORKSPACE</p>
        <style jsx>{`
          .still-admin-preloader{
            display:grid;
            min-height:100dvh;
            width:100%;
            place-content:center;
            justify-items:center;
            gap:20px;
            padding:24px;
            overflow:hidden;
            background:var(--st-warm-paper);
            color:var(--st-muted-ink);
          }
          .still-admin-preloader-mark{width:min(520px,78vw);max-width:100%}
          .still-admin-preloader-mark :global(img){display:block;width:100%;height:auto}
          .still-admin-preloader-mark :global(img.still-admin-loader-dark){display:none}
          .still-admin-preloader>p{
            margin:0;
            color:var(--st-muted-ink);
            font:8px/1.5 var(--st-mono);
            letter-spacing:.19em;
            text-align:center;
          }
          :global(html[data-theme="dark"]) .still-admin-preloader-mark :global(img.still-admin-loader-light){display:none}
          :global(html[data-theme="dark"]) .still-admin-preloader-mark :global(img.still-admin-loader-dark){display:block}
          @media(max-width:480px){
            .still-admin-preloader-mark{width:min(440px,88vw)}
            .still-admin-preloader>p{font-size:7px;letter-spacing:.14em}
          }
        `}</style>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Layout                                                             */
/* ------------------------------------------------------------------ */

export default function PrivateAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const screenId = getStillSolaScreenId(pathname);
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const toggleSidebar = useCallback(() => setSidebarOpen((open) => !open), []);

  /* ---------- Loading ---------- */
  if (status === "loading") {
    return <AdminLoadingScreen screenId={screenId} />;
  }

  /* ---------- Auth guard ---------- */
  if (!session || session.user.role !== "admin") {
    redirect("/admin/login");
  }

  const isReadOnlyDemo =
    process.env.NEXT_PUBLIC_DEMO_READ_ONLY === "true";

  return (
    <>
      <title>Admin Panel | Zain&apos;s Serenity</title>
      <meta
        name="description"
        content="Admin dashboard for Zain's Serenity – manage bookings, users, gallery and more."
      />

      <div
        className="admin-theme flex h-dvh min-h-0"
        data-sola-route={screenId ?? undefined}
      >
        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={closeSidebar}
        />

        <div className="admin-workspace flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <AdminTopbar
            user={session.user}
            onToggleSidebar={toggleSidebar}
          />

          <main className="still-admin-main min-h-0 min-w-0 flex-1 overflow-y-auto">
              {isReadOnlyDemo && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-5 flex items-start gap-3 rounded-xl border border-[var(--st-clay-coral)]/40 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
                >
                  <span
                    className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--st-clay-coral)]"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">
                    <strong className="font-semibold">
                      Read-only demonstration mode.
                    </strong>{" "}
                    Administrative changes are disabled for this session.
                  </p>
                </div>
              )}

              <div
                className="admin-reference-page"
                data-admin-workspace="true"
              >
                <div
                  className="admin-route admin-route-scope"
                  data-admin-route={pathname}
                >
                  {children}
                </div>
              </div>
          </main>
        </div>
      </div>
    </>
  );
}