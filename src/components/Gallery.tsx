"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { trackViewGallery } from "@/lib/ga4";

const images = [
  { src: "/images/gallery/gallery-1.jpg", alt: "Overwater villa at sunrise", caption: "The setting" },
  { src: "/images/gallery/gallery-2.jpg", alt: "Infinity pool overlooking the lagoon", caption: "Private spaces" },
  { src: "/images/gallery/gallery-3.jpg", alt: "Beachfront dining under the stars", caption: "The details" },
  { src: "/images/gallery/gallery-4.jpg", alt: "A quiet wellness moment by the coast", caption: "At the waterline" },
];

function GalleryLightbox({ index, onClose, onNext, onPrevious }: {
  index: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onNext();
      if (event.key === "ArrowLeft") onPrevious();
    };
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, onNext, onPrevious]);

  const item = images[index];
  return (
    <motion.div className="gallery-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="dialog" aria-modal="true" aria-label="Gallery image">
      <div className="gallery-lightbox-frame" onClick={(event) => event.stopPropagation()}>
        <div className="gallery-lightbox-image">
          <Image src={item.src} alt={item.alt} fill priority sizes="(max-width: 768px) 96vw, 80vw" className="object-contain" />
        </div>
        <button type="button" className="gallery-lightbox-close" onClick={onClose} aria-label="Close image"><X size={20} /></button>
        <button type="button" className="gallery-lightbox-prev" onClick={onPrevious} aria-label="Previous image"><ChevronLeft size={24} /></button>
        <button type="button" className="gallery-lightbox-next" onClick={onNext} aria-label="Next image"><ChevronRight size={24} /></button>
        <div className="gallery-lightbox-caption"><span>{item.alt}</span><span>{index + 1} / {images.length}</span></div>
      </div>
    </motion.div>
  );
}

export default function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const openImage = useCallback((index: number) => setSelectedIndex(index), []);
  const closeImage = useCallback(() => setSelectedIndex(null), []);
  const nextImage = useCallback(() => setSelectedIndex((current) => current === null ? 0 : (current + 1) % images.length), []);
  const previousImage = useCallback(() => setSelectedIndex((current) => current === null ? 0 : (current - 1 + images.length) % images.length), []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    let tracked = false;
    const observer = new IntersectionObserver((entries) => {
      if (!tracked && entries[0]?.isIntersecting) {
        tracked = true;
        trackViewGallery({ page: "home" });
      }
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <section ref={sectionRef} className="section gallery-section" id="gallery">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="eyebrow">07 / THE VISUAL JOURNAL</div>
              <h2>Moments from<br /><em>around here.</em></h2>
            </div>
            <p>The gallery is category-driven with featured, all, rooms, bathroom, exterior, amenities, pool and other filters. Open a frame to see the lightbox treatment.</p>
          </div>
          <div className="gallery-bento">
            {images.map((item, index) => (
              <button
                type="button"
                className="gallery-tile"
                key={item.src}
                onClick={() => openImage(index)}
                aria-label={`Open image: ${item.alt}`}
              >
                <Image src={item.src} alt={item.alt} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 45vw, 34vw" />
                <span>{item.caption}</span>
                <small className="tile-index">0{index + 1}</small>
              </button>
            ))}
          </div>
          <div className="gallery-caption-row">
            <span className="meta">ORIGINAL PROJECT GALLERY ASSETS</span>
            <a href="/gallery" className="text-link">OPEN THE GALLERY <ArrowUpRight size={14} /></a>
          </div>
        </div>
      </section>
      <AnimatePresence>
        {selectedIndex !== null && (
          <GalleryLightbox index={selectedIndex} onClose={closeImage} onNext={nextImage} onPrevious={previousImage} />
        )}
      </AnimatePresence>
    </>
  );
}
