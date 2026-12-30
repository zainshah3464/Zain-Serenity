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
    queueMicrotask(() => {
      if (!controller.signal.aborted) void fetchImages("featured", controller.signal);
    });
    return () => controller.abort();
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
    <>
      {(
    <div className={`page min-w-0 isolate page-shell still-gallery-page gallery-section min-h-screen py-16`} data-sola-screen="gallery">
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
              className={"still-gallery-filter chip" + (activeCategory === tab ? " active" : "")}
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
            className="still-gallery-empty-state"
          >
            <span className="still-gallery-empty-icon"><ImageIcon size={24} aria-hidden="true" /></span>
            <p className="still-gallery-empty-copy">No images have been added to this collection yet.</p>
            <p className="still-gallery-empty-note">Explore the active rooms while the property gallery is being prepared.</p>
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
                    className="gallery-tile still-gallery-tile relative w-full h-48 md:h-56 overflow-hidden group"
                    onClick={() => setSelectedImage(img.url)}
                  >
                    <Image
                      src={img.url}
                      alt={img.caption || "Gallery image"}
                      fill
                      className="still-gallery-tile-image object-cover"
                    />
                    {img.caption && (
                      <div className="still-gallery-tile-caption absolute bottom-0 inset-x-0 p-3">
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
              <div className="still-gallery-pagination flex justify-center items-center gap-6 mt-16">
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
            className="still-gallery-lightbox fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery image preview"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              transition={{ type: "spring", damping: 20 }}
              className="still-gallery-lightbox-frame relative max-w-5xl w-full max-h-[90vh] overflow-hidden"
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
      )}
      <style jsx global>{`
.still-gallery-page{
  width:100%;
  min-width:0;
  min-height:100svh;
  padding:calc(var(--header,86px) + clamp(30px,4.5vw,58px)) 0 clamp(58px,7vw,92px);
  background:var(--st-warm-paper);
  color:var(--st-forest-ink);
}
.still-gallery-page .still-gallery-inner{
  width:min(100% - 2 * var(--st-content-gutter,32px),1440px);
  max-width:1440px;
  min-width:0;
  margin-inline:auto;
}
.still-gallery-page-top{
  display:grid;
  grid-template-columns:minmax(0,1fr) auto;
  align-items:end;
  gap:24px clamp(20px,5vw,64px);
  margin:0 0 32px;
  padding:0;
}
.still-gallery-page-top>div{display:grid;justify-items:start;gap:13px;min-width:0}
.still-gallery-page-top>.eyebrow{margin:0}
.still-gallery-page .still-gallery-title{
  display:block;
  max-width:920px;
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(44px,6.5vw,82px)/.94 var(--st-serif);
  letter-spacing:-.06em;
  text-wrap:balance;
}
.still-gallery-page .still-gallery-title em{color:var(--st-clay-coral);font-weight:400}
.still-gallery-page .still-gallery-intro{
  display:block;
  max-width:58ch;
  margin:0;
  color:var(--st-muted-ink);
  font:400 13px/1.8 var(--st-sans);
}
.still-gallery-page .still-gallery-count{
  align-self:end;
  max-width:22ch;
  padding-bottom:5px;
  color:var(--st-muted-ink);
  font:8px/1.6 var(--st-mono);
  letter-spacing:.13em;
  text-align:right;
}
.still-gallery-page .gallery-filter-row{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:8px;
  margin:0 0 26px;
}
.still-gallery-page .still-gallery-filter{
  flex:0 0 auto;
  min-height:36px;
  padding:8px 13px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-soft-surface);
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.1em;
  text-transform:uppercase;
  transition:background .18s ease,border-color .18s ease,color .18s ease,transform .18s ease;
}
.still-gallery-page .still-gallery-filter:hover{border-color:var(--st-moss-mineral);color:var(--st-forest-ink)}
.still-gallery-page .still-gallery-filter.active{
  border-color:var(--st-action-primary-border);
  background:var(--st-action-primary-bg);
  color:var(--st-action-primary-fg);
}
.still-gallery-page .gallery-bento{
  display:grid;
  grid-template-columns:minmax(0,1.16fr) repeat(2,minmax(0,.84fr));
  grid-auto-rows:clamp(185px,18vw,245px);
  gap:12px;
  min-width:0;
}
.still-gallery-page .gallery-bento>*{
  position:relative;
  display:block;
  min-width:0;
  min-height:0;
  overflow:hidden;
  padding:0;
  border:1px solid var(--st-line);
  border-radius:16px;
  background:var(--st-paper-muted);
  text-align:left;
}
.still-gallery-page .gallery-bento>:first-child{grid-row:span 2;min-height:0}
.still-gallery-page .gallery-bento>:nth-child(4){grid-column:3;grid-row:2}
.still-gallery-page .gallery-bento button{cursor:zoom-in}
.still-gallery-page .still-gallery-tile-image{object-fit:cover;transition:transform .65s cubic-bezier(.2,.72,.2,1)}
.still-gallery-page .gallery-bento button:hover .still-gallery-tile-image{transform:scale(1.035)}
.still-gallery-page .gallery-bento button:focus-visible{outline:2px solid var(--st-clay-coral);outline-offset:4px}
.still-gallery-page .still-gallery-tile-caption{
  display:block;
  padding:clamp(12px,2vw,18px);
  background:linear-gradient(0deg,rgba(14,21,16,.78),rgba(14,21,16,0));
}
.still-gallery-page .still-gallery-tile-caption p{
  margin:0;
  color:#F1EFE6;
  font:500 12px/1.45 var(--st-sans);
  white-space:normal;
  overflow-wrap:anywhere;
}
.still-gallery-page .still-gallery-skeleton-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.still-gallery-page .still-gallery-skeleton-card{
  min-width:0;
  padding:10px;
  border:1px solid var(--st-line);
  border-radius:16px;
  background:var(--st-soft-surface);
}
.still-gallery-page .still-gallery-skeleton-card span{display:block;position:relative;overflow:hidden;border-radius:8px;background:var(--st-paper-muted)}
.still-gallery-page .still-gallery-skeleton-card .media{width:100%;aspect-ratio:1.12}
.still-gallery-page .still-gallery-skeleton-card .line{width:58%;height:8px;margin:12px 0 0;border-radius:99px}
.still-gallery-page .still-gallery-skeleton-card .line.wide{width:80%;height:11px;margin-top:15px}
.still-gallery-page .still-gallery-skeleton-card span:after{
  content:"";position:absolute;inset:0;transform:translateX(-100%);
  background:linear-gradient(90deg,transparent,rgba(217,251,98,.15),transparent);
  animation:still-gallery-sheen 1.8s ease-in-out infinite;
}
@keyframes still-gallery-sheen{to{transform:translateX(100%)}}
.still-gallery-page .still-gallery-state,
.still-gallery-page .still-gallery-empty-state{
  display:grid;
  justify-items:start;
  gap:12px;
  padding:clamp(24px,4vw,46px);
  border:1px solid var(--st-line);
  border-radius:18px;
  background:var(--st-soft-surface);
}
.still-gallery-page .still-gallery-state h2{margin:0;color:var(--st-forest-ink);font:400 clamp(30px,4vw,44px)/1.05 var(--st-serif)}
.still-gallery-page .still-gallery-state p:not(.eyebrow){max-width:58ch;color:var(--st-muted-ink);font-size:13px;line-height:1.8}
.still-gallery-page .still-gallery-empty-icon{display:grid;width:46px;height:46px;place-items:center;border:1px solid var(--st-line);border-radius:50%;background:var(--st-paper-muted);color:var(--st-clay-coral)}
.still-gallery-page .still-gallery-empty-copy{margin:0;color:var(--st-forest-ink);font:400 25px/1.15 var(--st-serif)}
.still-gallery-page .still-gallery-empty-note{max-width:55ch;color:var(--st-muted-ink);font-size:12px;line-height:1.8}
.still-gallery-page .still-gallery-empty-link{display:inline-flex;min-height:44px;align-items:center;gap:8px;color:var(--st-forest-ink);font:8px var(--st-mono);letter-spacing:.1em}
.still-gallery-page .still-gallery-empty-link:hover{color:var(--st-clay-coral)}
.still-gallery-page .still-gallery-pagination{display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap;margin-top:38px}
.still-gallery-page .still-gallery-pagination>span{padding:9px 14px;border:1px solid var(--st-line);border-radius:999px;background:var(--st-soft-surface);color:var(--st-muted-ink);font:9px var(--st-mono)}
.still-gallery-page .still-gallery-lightbox{
  position:fixed;
  z-index:1200;
  inset:0;
  padding:clamp(12px,3vw,32px);
  background:rgba(7,12,9,.88);
  backdrop-filter:blur(14px);
}
.still-gallery-page .still-gallery-lightbox-frame{
  position:relative;
  width:min(100%,1200px);
  max-width:1200px;
  max-height:min(90svh,1000px);
  overflow:hidden;
  border:1px solid rgba(241,239,230,.22);
  border-radius:16px;
  background:#0E1510;
}
.still-gallery-page .still-gallery-lightbox-frame>img{display:block;width:100%;max-height:86svh;object-fit:contain}
.still-gallery-page .still-gallery-lightbox-close{
  position:absolute;top:12px;right:12px;z-index:2;
  display:grid;width:42px;height:42px;place-items:center;
  border:1px solid rgba(241,239,230,.36);border-radius:50%;
  background:rgba(14,21,16,.78);color:#F1EFE6;
}
.still-gallery-page .still-gallery-lightbox-close:hover{background:var(--st-volt-citron);color:#17211B}
@media(max-width:1023px){
  .still-gallery-page .still-gallery-inner{width:calc(100% - 48px)}
  .still-gallery-page-top{grid-template-columns:minmax(0,1fr);gap:12px}
  .still-gallery-page .still-gallery-count{text-align:left;max-width:none}
  .still-gallery-page .gallery-bento{grid-auto-rows:clamp(170px,22vw,220px)}
}
@media(max-width:767px){
  .still-gallery-page{padding-top:calc(var(--header,68px) + 30px)}
  .still-gallery-page .still-gallery-inner{width:calc(100% - 36px)}
  .still-gallery-page-top{display:grid;gap:11px;margin-bottom:24px}
  .still-gallery-page .still-gallery-title{font-size:clamp(42px,10.8vw,62px);line-height:.96}
  .still-gallery-page .still-gallery-intro{max-width:52ch;font-size:12px;line-height:1.8}
  .still-gallery-page .gallery-filter-row{display:flex;flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain;padding:2px 2px 9px;margin-inline:-2px;scrollbar-width:thin}
  .still-gallery-page .gallery-filter-row .chip{flex:0 0 auto}
  .still-gallery-page .gallery-bento{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:clamp(145px,24vw,190px);gap:9px}
  .still-gallery-page .gallery-bento>:first-child{grid-row:span 2}
  .still-gallery-page .gallery-bento>:nth-child(4){grid-column:2;grid-row:2/4}
  .still-gallery-page .still-gallery-skeleton-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
}
@media(max-width:420px){
  .still-gallery-page .gallery-bento{grid-auto-rows:clamp(132px,40vw,165px)}
  .still-gallery-page .still-gallery-tile-caption p{font-size:10px}
  .still-gallery-page .still-gallery-lightbox-frame{max-height:86svh}
}
@media(prefers-reduced-motion:reduce){
  .still-gallery-page :where(button,a,img){transition-duration:.01ms!important}
  .still-gallery-page .still-gallery-skeleton-card span:after{animation:none!important;transform:none!important}
  .still-gallery-page .gallery-bento button:hover .still-gallery-tile-image{transform:none}
}
`}</style>
    </>
  );
}