"use client";

import { useCallback, useState } from "react";
import { useSession } from "next-auth/react";
import { redirect, usePathname } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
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
    <div
      className="admin-theme min-h-dvh w-full p-5 md:p-8"
      data-sola-loading-route={screenId ?? undefined}
    >
      <AdminPageSkeleton />
    </div>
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
            <DashboardEntryAnimation>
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
            </DashboardEntryAnimation>
          </main>
        </div>
      </div>
    </>
  );
}