"use client";

import { useState, useCallback, useRef } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import RoomCard from "./RoomCard";



interface RoomData {
  _id: string;
  name: string;
  price: number;
  discount?: number;
  image: string;
  isNew?: boolean;
  isFeatured?: boolean;
  rating?: number;
}

export default function FeaturedRoomsCarousel({ rooms }: { rooms: RoomData[] }) {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isTablet = useMediaQuery("(min-width: 768px) and (max-width: 1023px)");
  const itemsPerPage = isMobile ? 1 : isTablet ? 2 : 3;
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(0);
  const touchStartX = useRef<number | null>(null);

  // Chunk rooms into pages
  const chunks = useCallback(() => {
    const result: RoomData[][] = [];
    for (let i = 0; i < rooms.length; i += itemsPerPage) {
      result.push(rooms.slice(i, i + itemsPerPage));
    }
    return result;
  }, [rooms, itemsPerPage]);

  const pages = chunks();
  const totalPages = pages.length;
  const activePage = Math.min(currentPage, Math.max(0, totalPages - 1));
  const showStatic = rooms.length <= itemsPerPage;

  const goToPage = (pageIndex: number) => {
    if (pageIndex < 0 || pageIndex >= totalPages) return;
    setDirection(pageIndex > activePage ? 1 : -1);
    setCurrentPage(pageIndex);
  };

  const nextPage = () => goToPage(activePage + 1);
  const prevPage = () => goToPage(activePage - 1);

  // Touch swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.touches[0].clientX;
    if (Math.abs(diff) > 60) {
      if (diff > 0) {
        nextPage();
      } else {
        prevPage();
      }
      touchStartX.current = null;
    }
  };

  const handleTouchEnd = () => {
    touchStartX.current = null;
  };

  // Grid classes: mobile 1 col, desktop 3 cols
  const gridClasses = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5";

  // Slide variants
  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
  };

  return (
    <>
    <div className="still-featured-rooms relative w-full overflow-hidden">
      <div className="section-head relative z-10">
        <div>
          <div className="eyebrow">03 / THE COLLECTION</div>
          <h2>Stay your way.<br /><em>Stay a little longer.</em></h2>
        </div>
        <p>Selected rooms from the active property collection. Room details, photography, availability and nightly rates are taken from the current property records.</p>
      </div>

      {showStatic ? (
        /* Static grid (no carousel) */
        <div className={`${gridClasses} room-cards relative z-10`}>
          {rooms.map((room, idx) => (
            <RoomCard key={room._id} room={room} index={idx} />
          ))}
        </div>
      ) : (
        /* Carousel with slides */
        <div
          className="relative z-10 overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Mobile controls - above cards */}
          <div className="flex md:hidden items-center justify-between gap-3 mb-4" aria-label="Featured room navigation">
            <button
              type="button"
              aria-label="Previous featured rooms"
              onClick={prevPage}
              disabled={activePage === 0}
              className="still-featured-control flex items-center gap-1 px-3 py-2 rounded-full transition-all disabled:opacity-45 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4 text-teal-600" />
              <span className="text-xs font-medium text-gray-700">Prev</span>
            </button>
            <span className="still-featured-page-count text-xs tabular-nums" aria-live="polite">
              {activePage + 1} / {totalPages}
            </span>
            <button
              type="button"
              aria-label="Next featured rooms"
              onClick={nextPage}
              disabled={activePage >= totalPages - 1}
              className="still-featured-control flex items-center gap-1 px-3 py-2 rounded-full transition-all disabled:opacity-45 disabled:pointer-events-none"
            >
              <span className="text-xs font-medium text-gray-700">Next</span>
              <ChevronRight className="w-4 h-4 text-teal-600" />
            </button>
          </div>

          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={activePage}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.25 },
              }}
              className={`${gridClasses} room-cards w-full`}
            >
              {pages[activePage].map((room, idx) => (
                <RoomCard key={room._id} room={room} index={idx} />
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Arrows - desktop only */}
          {activePage > 0 && (
            <button
              onClick={prevPage}
              aria-label="Previous rooms"
              className="still-featured-arrow hidden md:flex absolute left-1 md:left-4 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full transition-all"
            >
              <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-teal-600" />
            </button>
          )}
          {activePage < totalPages - 1 && (
            <button
              onClick={nextPage}
              aria-label="Next rooms"
              className="still-featured-arrow hidden md:flex absolute right-1 md:right-4 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full transition-all"
            >
              <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-teal-600" />
            </button>
          )}

          {/* Modern Progress Bar + Page Indicator */}
          <div className="still-featured-progress mt-8 flex items-center justify-center gap-4" aria-label={"Page " + (activePage + 1) + " of " + totalPages}>
            <span className="hidden md:inline text-xs font-medium text-gray-500 tabular-nums">
              {currentPage + 1} / {totalPages}
            </span>
            <div className="relative w-40 md:w-56 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full"
                animate={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
            <span className="hidden md:inline text-xs text-gray-400">
              {totalPages} pages
            </span>
          </div>
        </div>
      )}
    </div>
      <style jsx>{`
.still-featured-rooms{min-width:0;overflow:visible}
.still-featured-rooms .section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:28px;margin:0 0 28px}
.still-featured-rooms .section-head h2{font:400 clamp(36px,4.6vw,62px)/.98 var(--st-serif);letter-spacing:-.055em}
.still-featured-rooms .section-head h2 em{color:var(--st-clay-coral);font-weight:400}
.still-featured-rooms .section-head>p{max-width:440px;margin:0;color:var(--st-muted-ink);font-size:12px;line-height:1.8}
.still-featured-rooms .room-cards{align-items:stretch;min-width:0}
.still-featured-rooms .still-featured-control,.still-featured-rooms .still-featured-arrow{border:1px solid var(--st-line);background:var(--st-soft-surface);color:var(--st-forest-ink);box-shadow:var(--st-shadow-sm)}
.still-featured-rooms .still-featured-control:not(:disabled):hover,.still-featured-rooms .still-featured-arrow:hover{border-color:var(--st-moss-mineral);background:var(--st-paper-muted);transform:translateY(-1px)}
.still-featured-rooms .still-featured-page-count{color:var(--st-muted-ink);font:9px var(--st-mono);letter-spacing:.1em}
.still-featured-rooms .still-featured-progress>div{background:var(--st-line)}
.still-featured-rooms .still-featured-progress>div>div{background:var(--st-clay-coral)}
@media(max-width:767px){.still-featured-rooms .section-head{display:grid;gap:10px;margin-bottom:18px}.still-featured-rooms .section-head>p{max-width:56ch}}
@media(prefers-reduced-motion:reduce){.still-featured-rooms :where(button,a){transition-duration:.01ms!important}}
`}</style>
    </>
  );
}
