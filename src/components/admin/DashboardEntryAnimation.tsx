"use client";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function DashboardEntryAnimation({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.2, 0.72, 0.2, 1] }}
      className="min-w-0"
    >
      {children}
    </motion.div>
  );
}
