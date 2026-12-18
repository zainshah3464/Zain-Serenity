"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { redirect, usePathname } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import { getStillSolaScreenId } from "@/lib/stillSolaRoutes";
 
// ──────────────────────────────────────
//  Ocean-themed Admin Loading Screen
// ──────────────────────────────────────
function AdminLoadingScreen({ screenId }: { screenId: ReturnType<typeof getStillSolaScreenId> }) { return <div className="admin-theme min-h-dvh w-full p-5 md:p-8" data-sola-route={screenId ?? undefined}><AdminPageSkeleton /></div>; }
// ──────────────────────────────────────
//  Main layout – with custom metadata for admin
// ──────────────────────────────────────
export default function PrivateAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const screenId = getStillSolaScreenId(pathname);
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (status === "loading") {
    return <AdminLoadingScreen screenId={screenId} />;
  }

  if (!session || session.user.role !== "admin") {
    redirect("/admin/login");
  }

  return (
    <>
      {/* ───── Custom metadata for Admin Panel ───── */}
      <title>Admin Panel | Zain&apos;s Serenity</title>
      <meta
        name="description"
        content="Admin dashboard for Zain's Serenity – manage bookings, users, gallery and more."
      />

      <div className="admin-theme flex h-dvh min-h-0" data-sola-route={screenId ?? undefined}>
        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="admin-workspace flex-1 flex min-w-0 min-h-0 flex-col overflow-hidden">
          <AdminTopbar
            user={session.user}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
          <main className="still-admin-main flex-1 min-w-0 min-h-0 overflow-y-auto">
            <DashboardEntryAnimation>
            {process.env.NEXT_PUBLIC_DEMO_READ_ONLY === "true" && <div role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">Read-only demonstration mode is active. Administrative changes are disabled.</div>}
            <div className="admin-reference-page" data-admin-workspace="true">
              <div className="admin-route admin-route-scope" data-admin-route={pathname}>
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