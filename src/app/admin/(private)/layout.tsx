"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { motion } from "framer-motion";
 
// ──────────────────────────────────────
//  Ocean-themed Admin Loading Screen
// ──────────────────────────────────────
function AdminLoadingScreen() {
  return (
    <main className="still-admin-loading min-h-screen grid place-items-center px-5">
      <motion.div
        className="w-full max-w-xl flex flex-col items-center text-center"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .55, ease: "easeOut" }}
      >
        <img
          src="/brand/still-animated-loader-reverse.svg"
          alt="Zain's Serenity"
          className="still-admin-loader"
        />
        <p className="still-admin-loading-kicker">STILL / PROPERTY OPERATIONS</p>
        <h1 className="still-admin-loading-title">A calmer way to take care of every stay.</h1>
        <p className="still-admin-loading-copy">Preparing your private workspace…</p>
        <div className="still-loading-track" aria-hidden="true">
          <motion.span
            initial={{ scaleX: .08 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.7, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
          />
        </div>
      </motion.div>
    </main>
  );
}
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
            {process.env.NEXT_PUBLIC_DEMO_READ_ONLY === "true" && <div role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">Read-only demonstration mode is active. Administrative changes are disabled.</div>}
            {children}
          </main>
        </div>
      </div>
    </>
  );
}