"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface DashboardEntryAnimationProps { children: React.ReactNode; }

/** A quiet brand-led transition into the live admin workspace. */
export default function DashboardEntryAnimation({ children }: DashboardEntryAnimationProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 520);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <AnimatePresence>
        {!ready && (
          <motion.div
            className="still-entry-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: .38, ease: "easeOut" }}
            aria-label="Preparing property workspace"
          >
            <motion.img
              src="/brand/still-animated-loader-reverse.svg"
              alt="Zain's Serenity"
              className="still-entry-mark"
              initial={{ opacity: .7, scale: .98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: .5 }}
            />
            <span>PROPERTY OPERATIONS</span>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 10 }}
        transition={{ duration: .42, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </>
  );
}
