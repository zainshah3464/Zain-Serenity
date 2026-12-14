"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ImageIcon } from "lucide-react";

interface GalleryImage {
  _id: string;
  url: string;
  caption?: string;
  category: string;
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("featured");
  const [loadError, setLoadError] = useState("");
  const limit = 12;

  const fetchImages = useCallback(async (category: string, signal?: AbortSignal) => {
    setLoading(true);
    setLoadError("");
    const url = category === "all" ? "/api/gallery" : `/api/gallery?category=${category}`;
    try {
      const response = await fetch(url, { cache: "no-store", signal });
      if (!response.ok) throw new Error("The gallery could not be loaded. Please try again.");
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("The gallery response was not valid.");
      const sorted = category === "all"
        ? [...data].sort((a, b) => Number(b.category === "featured") - Number(a.category === "featured"))
        : data;
      setImages(sorted as GalleryImage[]);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setImages([]);
      setLoadError(error instanceof Error ? error.message : "The gallery could not be loaded.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const task = window.setTimeout(() => {
      void fetchImages("featured", controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(task);
      controller.abort();
    };
  }, [fetchImages]);

  useEffect(() => {
    if (!selectedImage) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedImage]);

  const handleTabChange = (tab: string) => {
    setActiveCategory(tab);
    setPage(1);
    void fetchImages(tab);
  };

  const totalPages = Math.ceil(images.length / limit);
  const paginatedImages = images.slice((page - 1) * limit, page * limit);

  return (
    <div className="page-shell still-gallery-page gallery-section min-h-screen py-16" data-sola-screen="gallery">
      <div className="still-gallery-inner wrap max-w-7xl mx-auto px-4">
        <header className="page-top still-gallery-page-top">
          <div>
            <p className="eyebrow">VISUAL JOURNAL / THE PROPERTY</p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="still-gallery-title"
            >
              A closer look<br />at the <em>details.</em>
            </motion.h1>
            <p className="still-gallery-intro">Explore the rooms, shared spaces and small details that shape the property experience.</p>
          </div>
          <span className="still-gallery-count">{images.length.toString().padStart(2, "0")} / IMAGES IN THIS VIEW</span>
        </header>

        <div className="filter-row gallery-filter-row flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter gallery by category">
          {["featured", "all", "rooms", "bathroom", "exterior", "amenities", "pool", "other"].map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              aria-pressed={activeCategory === tab}
              className={`still-gallery-filter chip px-4 py-2 rounded-full text-sm font-medium transition ${
                activeCategory === tab
                  ? "active bg-teal-500 text-white shadow-md"
                  : "bg-white/70 text-gray-600 hover:bg-teal-50 border border-gray-200"
              }`}
            >
              {tab === "all" ? "All" : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="still-gallery-skeleton-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" role="status" aria-label="Loading gallery images" aria-busy="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <div className="still-gallery-skeleton-card" key={i}>
                <span className="media" />
                <span className="line wide" />
                <span className="line" />
              </div>
            ))}
            <span className="sr-only">Loading property gallery…</span>
          </div>
        ) : loadError ? (
          <div className="still-gallery-state" role="alert">
            <p className="eyebrow">GALLERY / TEMPORARILY UNAVAILABLE</p>
            <h2>The images could not be loaded.</h2>
            <p>{loadError}</p>
            <button type="button" className="btn btn--volt" onClick={() => void fetchImages(activeCategory)}>TRY AGAIN <ChevronRight size={14} /></button>
          </div>
        ) : images.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white/50 backdrop-blur-lg rounded-3xl border border-white/80"
          >
            <ImageIcon className="w-12 h-12 text-teal-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No images have been added to this collection yet.</p>
            <p className="mt-2 text-sm text-gray-500">Explore the active rooms while the property gallery is being prepared.</p>
            <Link href="/rooms" className="still-gallery-empty-link">EXPLORE THE ROOMS <ChevronRight size={14} aria-hidden="true" /></Link>
          </motion.div>
        ) : (
          <>
            <motion.div
              className="gallery-bento grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
              }}
            >
              <AnimatePresence mode="wait">
                {paginatedImages.map((img) => (
                  <motion.button
                    type="button"
                    key={img._id}
                    aria-label={img.caption ? "Open gallery image: " + img.caption : "Open gallery image"}
                    variants={{
                      hidden: { opacity: 0, scale: 0.9 },
                      visible: { opacity: 1, scale: 1 }
                    }}
                    whileHover={{ scale: 1.03 }}
                    className="gallery-tile relative w-full h-48 md:h-56 rounded-2xl overflow-hidden bg-white/60 backdrop-blur-lg border border-white/80 shadow-sm hover:shadow-lg transition-shadow cursor-pointer group"
                    onClick={() => setSelectedImage(img.url)}
                  >
                    <Image
                      src={img.url}
                      alt={img.caption || "Gallery image"}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {img.caption && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent p-3">
                        <p className="text-white text-sm font-medium truncate">
                          {img.caption}
                        </p>
                      </div>
                    )}
                  </motion.button>
                ))}
              </AnimatePresence>
            </motion.div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-6 mt-16">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  aria-label="Previous gallery page"
                  className="btn btn--outline btn--small rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={20} />
                </motion.button>
                <span className="bg-white/60 backdrop-blur-lg px-5 py-2 rounded-full text-sm font-medium text-gray-600 shadow">
                  {page} / {totalPages}
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  aria-label="Next gallery page"
                  className="btn btn--outline btn--small rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={20} />
                </motion.button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              transition={{ type: "spring", damping: 20 }}
              className="relative max-w-5xl w-full max-h-[90vh] rounded-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={selectedImage}
                alt="Gallery preview"
                width={1200}
                height={800}
                className="w-full h-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                aria-label="Close gallery image"
                className="still-gallery-lightbox-close absolute top-4 right-4"
              >
                <X size={22} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}