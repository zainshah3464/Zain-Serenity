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
  const itemsPerPage = isMobile ? 1 : 3;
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
  const gridClasses = "grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5";

  // Slide variants
  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
  };

  return (
    <div className="still-featured-rooms relative w-full overflow-hidden">
      <div className="section-head relative z-10">
        <div>
          <div className="eyebrow">03 / THE COLLECTION</div>
          <h2>Stay your way.<br /><em>Stay a little longer.</em></h2>
        </div>
        <p>Featured rooms are fetched from active featured Room records. These cards are visual placeholders; live names, photography, availability, rates and ratings come from the property database.</p>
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
          <div className="flex md:hidden items-center justify-between gap-3 mb-4">
            <button
              onClick={prevPage}
              disabled={activePage === 0}
              className="flex items-center gap-1 px-3 py-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:bg-white hover:scale-105 transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4 text-teal-600" />
              <span className="text-xs font-medium text-gray-700">Prev</span>
            </button>
            <span className="text-xs font-medium text-gray-500 tabular-nums">
              {activePage + 1} / {totalPages}
            </span>
            <button
              onClick={nextPage}
              disabled={activePage >= totalPages - 1}
              className="flex items-center gap-1 px-3 py-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:bg-white hover:scale-105 transition-all disabled:opacity-50 disabled:pointer-events-none"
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
              className="hidden md:flex absolute left-1 md:left-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-sm p-2 md:p-3 rounded-full shadow-lg hover:bg-white hover:scale-110 transition-all"
            >
              <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-teal-600" />
            </button>
          )}
          {activePage < totalPages - 1 && (
            <button
              onClick={nextPage}
              aria-label="Next rooms"
              className="hidden md:flex absolute right-1 md:right-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-sm p-2 md:p-3 rounded-full shadow-lg hover:bg-white hover:scale-110 transition-all"
            >
              <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-teal-600" />
            </button>
          )}

          {/* Modern Progress Bar + Page Indicator */}
          <div className="mt-8 flex items-center justify-center gap-4">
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
  );
}