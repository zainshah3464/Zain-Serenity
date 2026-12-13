"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import DashboardLoader from "@/components/admin/DashboardLoader";
import { useMediaQuery } from "@/hooks/useMediaQuery";
 
// ──────────────────────────────────────
//  Ocean-themed Admin Loading Screen
// ──────────────────────────────────────
function AdminLoadingScreen() { return <DashboardLoader />; }
// ──────────────────────────────────────
//  Main layout – with custom metadata for admin
// ──────────────────────────────────────
export default function PrivateAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  useEffect(() => {
    if (isDesktop) setSidebarOpen(true);
    else setSidebarOpen(false);
  }, [isDesktop]);

  if (status === "loading") {
    return <AdminLoadingScreen />;
  }

  if (!session || session.user.role !== "admin") {
    redirect("/admin/login");
  }

  return (
    <>
      {/* ───── Custom metadata for Admin Panel ───── */}
      <title>Admin Panel | Zain's Serenity</title>
      <meta
        name="description"
        content="Admin dashboard for Zain's Serenity – manage bookings, users, gallery and more."
      />

      <div className="admin-theme flex h-screen">
        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <AdminTopbar
            user={session.user}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
          <main className="still-admin-main flex-1 overflow-y-auto p-4 md:p-8">
            <DashboardEntryAnimation>
            {process.env.NEXT_PUBLIC_DEMO_READ_ONLY === "true" && <div role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">Read-only demonstration mode is active. Administrative changes are disabled.</div>}
            {children}
            </DashboardEntryAnimation>
          </main>
        </div>
      </div>
    </>
  );
}