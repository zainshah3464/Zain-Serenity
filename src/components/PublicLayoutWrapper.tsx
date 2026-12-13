"use client";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import PWARegistration from "./PWARegistration";

export default function PublicLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");
  const isHomePage = pathname === "/"; // ✅ added missing definition
  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <PWARegistration />
      <Navbar />
      
       <main className={`still-public-main flex-1 ${isHomePage ? "" : "still-interior-main pt-16 md:pt-20"}`}>
        {children}
      </main>
      <Footer />
    </>
  );
}