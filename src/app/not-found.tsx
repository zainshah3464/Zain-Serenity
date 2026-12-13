"use client";
import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <main className="grid min-h-[82vh] place-items-center overflow-hidden bg-[var(--st-warm-paper)] px-5 py-20 text-[var(--st-forest-ink)]">
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.2, 0.72, 0.2, 1] }}
        className="relative w-full max-w-3xl text-center"
      >
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-0 size-[min(78vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--st-line)]" />
        <p className="still-mono relative text-[10px] text-[var(--st-muted-ink)]">STILL / NOT FOUND</p>
        <h1 className="still-display relative mt-5 text-[clamp(7rem,24vw,15rem)] leading-[.78] tracking-[-.09em]">404</h1>
        <div className="relative mx-auto mt-9 max-w-lg">
          <h2 className="still-display text-3xl sm:text-4xl">This page took a different turn.</h2>
          <p className="mt-4 text-sm leading-7 text-[var(--st-muted-ink)]">
            The address may have changed, or the page may no longer be here. Let’s get you back to the stay.
          </p>
          <Link href="/" className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--st-forest-ink)] px-7 text-xs font-semibold uppercase tracking-[.12em] text-[var(--st-warm-paper)] transition hover:-translate-y-0.5 hover:opacity-90">
            <Compass size={16} aria-hidden="true" />
            Return home
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </motion.section>
    </main>
  );
}
