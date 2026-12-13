"use client";
import { motion, useReducedMotion } from "framer-motion";

export default function DashboardLoader() {
  const reduceMotion = useReducedMotion();
  return (
    <main role="status" aria-live="polite" aria-label="Preparing property workspace" className="still-admin-loading grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-lg text-center">
        <img src="/brand/still-animated-loader-reverse.svg" alt="Zain's Serenity" className="still-admin-loader mx-auto" />
        <p className="still-admin-loading-kicker mt-8">STILL / PROPERTY OPERATIONS</p>
        <h1 className="still-admin-loading-title">A calmer way to take care of every stay.</h1>
        <p className="still-admin-loading-copy">Preparing your private workspace…</p>
        <div className="still-loading-track mt-8" aria-hidden="true">
          <motion.span
            initial={{ scaleX: 0.08 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.6, ease: "easeInOut", repeat: reduceMotion ? 0 : Infinity, repeatType: "reverse" }}
          />
        </div>
      </div>
      <span className="sr-only">Loading admin workspace…</span>
    </main>
  );
}
