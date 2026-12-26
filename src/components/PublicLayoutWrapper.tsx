"use client";

import "./PublicLayoutWrapper.global.css";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import PWARegistration from "./PWARegistration";
import { getStillSolaScreenId } from "@/lib/stillSolaRoutes";
import styles from "./PublicLayoutWrapper.module.css";

export default function PublicLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");
  const isHomePage = pathname === "/";
  const screenId = getStillSolaScreenId(pathname);
  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <PWARegistration />
      <Navbar />
      
       <main className={`${styles.layout} still-public-main flex-1 ${isHomePage ? "" : "still-interior-main"}`} data-sola-route={screenId ?? undefined}>
        {children}
      </main>
      <Footer />
    </>
  );
}