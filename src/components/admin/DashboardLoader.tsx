"use client";

import { motion } from "framer-motion";

export default function DashboardLoader() {
  return (
    <div className="still-dashboard-loader min-h-[420px] rounded-3xl border flex flex-col items-center justify-center px-6 text-center">
      <motion.img
        src="/brand/still-animated-loader-horizontal.svg"
        alt=""
        aria-hidden="true"
        className="still-dashboard-loader-mark"
        initial={{ opacity: .65, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .55, ease: "easeOut" }}
      />
      <p className="still-dashboard-loader-label">STILL / PERFORMANCE</p>
      <p className="still-dashboard-loader-copy">Preparing your property overview…</p>
      <div className="still-dashboard-loader-track" aria-hidden="true"><motion.span animate={{ x:["-100%","180%"] }} transition={{ duration:1.5, repeat:Infinity, ease:"easeInOut" }}/></div>
    </div>
  );
}
