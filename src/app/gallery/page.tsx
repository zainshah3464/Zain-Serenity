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
      <style jsx global>{`.still-gallery-page{
  background:var(--st-warm-paper)!important;
  color:var(--st-forest-ink)!important;
  width:100%;
  min-width:0;
  
}
.still-gallery-page{ padding:clamp(38px,6vw,76px) 0!important; }
.still-gallery-page h1{ font:400 clamp(42px,6vw,72px)/.98 var(--st-serif)!important; letter-spacing:-.055em; color:var(--st-forest-ink)!important; margin-bottom:28px!important; }
.still-gallery-page h1 span{ color:var(--st-clay-coral)!important; }
.still-gallery-page :where(button){ min-height:40px; transition:background .2s,border-color .2s,color .2s,transform .2s; }
.still-gallery-page :where(button:not(:disabled):hover){ transform:translateY(-1px); }
.still-gallery-page :where(.grid > .group, .grid > div[class*="rounded-2xl"]){ border-color:var(--st-line)!important; }
.still-gallery-page :where(.bg-white\\/40,.bg-white\\/50,.bg-white\\/60,.bg-white\\/70){ background:var(--st-soft-surface)!important; border-color:var(--st-line)!important; }
html[data-theme="dark"] .still-gallery-page :where(.text-gray-900,.text-gray-800,.text-gray-700,.text-gray-600){ color:var(--st-forest-ink)!important; }
@media(max-width:640px){.still-gallery-page{ padding-top:34px!important; }
.still-gallery-page .grid{ gap:10px; }
.still-gallery-page .grid > div[class*="h-48"],.still-gallery-page .grid > div[class*="h-56"]{ height:clamp(140px,42vw,220px); }}
.still-gallery-page :where(.text-teal-600,.text-teal-700){ color:var(--st-clay-coral)!important; }
.still-gallery-page :where(.bg-teal-500,.bg-teal-600){ background:var(--st-deep-forest)!important; }
.still-gallery-page :where(.border-white\\/80,.border-white\\/60){ border-color:var(--st-line)!important; }
.still-gallery-page :where(.text-gray-500,.text-gray-600){ color:var(--st-muted-ink)!important; }
.still-gallery-page .still-gallery-filter{ flex:none; }
.still-gallery-page .still-gallery-filter:focus-visible{ outline:2px solid var(--st-clay-coral); outline-offset:3px; }
@media(max-width:640px){.still-gallery-page .still-gallery-header h1{ font-size:clamp(42px,12vw,58px)!important; }
.still-gallery-page .flex.flex-wrap.gap-2.mb-8{ flex-wrap:nowrap; overflow-x:auto; padding:2px 2px 9px; margin-inline:-2px; scrollbar-width:thin; }}
.still-gallery-page .still-gallery-inner{ width:min(var(--max,1440px),calc(100% - 64px)); }
.still-gallery-page .page-top{ margin-bottom:32px; color:var(--text); font:400 clamp(46px,6vw,76px)/.95 var(--display); letter-spacing:-.055em; }
.still-gallery-page .page-top span{ color:var(--coral)!important; }
.still-gallery-page .gallery-filter-row{ margin-bottom:30px; }
.still-gallery-page .gallery-bento{ grid-template-columns:1.15fr .85fr .85fr; grid-auto-rows:230px; gap:12px; }
.still-gallery-page .gallery-tile{ display:block; border:1px solid var(--border); padding:0; text-align:left; background:var(--panel-2); }
.still-gallery-page .gallery-tile:first-child{ grid-row:span 2; min-height:472px; }
.still-gallery-page .gallery-tile:nth-child(4){ grid-column:3; grid-row:2; }
.still-gallery-page .gallery-tile:focus-visible{ outline:2px solid var(--coral); outline-offset:4px; }
@media(max-width:767px){.still-gallery-page .still-gallery-inner{ width:calc(100% - 36px); }
.still-gallery-page .gallery-bento{ grid-template-columns:1fr 1fr; grid-auto-rows:165px; gap:9px; }
.still-gallery-page .gallery-tile:first-child{ grid-row:span 2; min-height:339px; }
.still-gallery-page .gallery-tile:nth-child(4){ grid-column:2; grid-row:2/4; }}
@media(max-width:420px){.still-gallery-page .gallery-bento{ grid-auto-rows:140px; }
.still-gallery-page .gallery-tile:first-child{ min-height:289px; }}
.still-gallery-page{ width: 100%; min-width: 0; }
.still-gallery-page .still-gallery-inner{ width: min(var(--max), calc(100% - 64px)); }
.still-gallery-page .gallery-grid,.still-gallery-page .grid{ min-width: 0; }
.still-gallery-page :where(.gallery-tile, .group){ min-width: 0; }
.still-gallery-page img{ width: 100%; height: 100%; object-fit: cover; }
.still-gallery-page :where(button){ touch-action: manipulation; }
@media (max-width: 767px){.still-gallery-page .still-gallery-inner{ width: calc(100% - 36px); }
.still-gallery-page .gallery-bento{ grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 160px; gap: 9px; }
.still-gallery-page .gallery-tile:first-child{ grid-row: span 2; min-height: 329px; }}
@media (max-width: 420px){.still-gallery-page .gallery-bento{ grid-auto-rows: 135px; }
.still-gallery-page .gallery-tile:first-child{ min-height: 279px; }}
.still-gallery-page{width:100%;min-width:0}
.still-gallery-page .still-gallery-inner{width:min(var(--max,1440px),calc(100% - 64px));max-width:var(--max,1440px)}
.still-gallery-page-top{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:28px}
.still-gallery-page .gallery-filter-row{margin:16px 0 26px}
.still-gallery-page .gallery-filter-row .chip{flex:0 0 auto}
.still-gallery-page .gallery-bento{grid-template-columns:1.16fr .84fr .84fr;grid-auto-rows:230px;gap:12px}
.still-gallery-page .gallery-bento>*{min-width:0;min-height:0;border:1px solid var(--border)!important;border-radius:16px;background:var(--panel-2)}
.still-gallery-page .gallery-bento>:first-child{grid-row:span 2;min-height:472px}
.still-gallery-page .gallery-bento>:nth-child(4){grid-column:3;grid-row:2}
.still-gallery-page .gallery-bento button{padding:0}
.still-gallery-page .gallery-bento img{object-fit:cover;transition:transform .7s cubic-bezier(.2,.7,.2,1)}
.still-gallery-page .gallery-bento button:hover img{transform:scale(1.045)}
.still-gallery-page .still-gallery-state{display:grid;justify-items:start;gap:12px;padding:clamp(28px,5vw,56px);border:1px solid var(--border);border-radius:var(--radius-xl);background:var(--panel)}
.still-gallery-page .still-gallery-state h2{font:400 clamp(30px,4vw,44px)/1.05 var(--display);color:var(--text)}
.still-gallery-page .still-gallery-state p:not(.eyebrow){color:var(--sub);max-width:560px;font-size:13px;line-height:1.85}
.still-gallery-page .still-gallery-pagination{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:14px}
.still-gallery-page .still-gallery-pagination>span{color:var(--muted);font:9px var(--mono)}
.still-gallery-page .still-gallery-skeleton-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
.still-gallery-page .still-gallery-skeleton-card{border:1px solid var(--border);border-radius:16px;padding:10px;background:var(--panel)}
.still-gallery-page .still-gallery-skeleton-card .media{display:block;aspect-ratio:1.1;border-radius:11px;background:var(--panel-2)}
.still-gallery-page .still-gallery-skeleton-card .line{display:block;width:58%;height:8px;margin:10px 0 0;border-radius:99px;background:var(--panel-2)}
.still-gallery-page .still-gallery-skeleton-card .line.wide{width:80%}
@media(max-width:767px){.still-gallery-page .still-gallery-inner{width:calc(100% - 36px)}
.still-gallery-page .still-gallery-inner{width:calc(100% - 36px)}
.still-gallery-page-top{display:block}
.still-gallery-page .gallery-bento{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:155px;gap:9px}
.still-gallery-page .gallery-bento>:first-child{grid-row:span 2;min-height:319px}
.still-gallery-page .gallery-bento>:nth-child(4){grid-column:2;grid-row:2/4}}
@media(max-width:480px){.still-gallery-page .gallery-bento{grid-auto-rows:132px}
.still-gallery-page .gallery-bento>:first-child{min-height:273px}}
.still-interior-main .still-gallery-page{padding:calc(var(--header,68px) + 34px) 0 76px}
.still-gallery-page .still-gallery-inner{ width:min(1440px,calc(100% - 64px)); }
.still-gallery-page .still-gallery-title{ margin:12px 0; }
.still-gallery-page .still-gallery-title em{ color:var(--st-clay-coral); }
.still-gallery-page .gallery-filter-row .chip{ border:1px solid var(--st-line);background:var(--st-soft-surface);color:var(--st-forest-ink); }
.still-gallery-page .gallery-filter-row .chip[aria-pressed=true],.still-gallery-page .gallery-filter-row .chip.active{ background:var(--st-forest-ink);border-color:var(--st-forest-ink);color:var(--st-warm-paper); }
.still-gallery-page .gallery-bento{ grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:clamp(160px,17vw,230px);gap:12px; }
.still-gallery-page .gallery-bento>*{ min-width:0;overflow:hidden;border-radius:18px;border:1px solid var(--st-line);background:var(--st-paper-muted); }
.still-gallery-page .gallery-bento img{ width:100%;height:100%;object-fit:cover;transition:transform .7s cubic-bezier(.2,.72,.2,1); }
.still-gallery-page .gallery-bento>*:hover img{ transform:scale(1.04); }
@media(max-width:900px){.still-gallery-page .gallery-bento{ grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:190px; }}
@media(max-width:767px){.still-gallery-page .still-gallery-inner{ width:calc(100% - 32px); }
.still-gallery-page .gallery-bento{ grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:155px;gap:9px; }
.still-gallery-page .gallery-bento>*:first-child{ grid-row:span 2; }}
@media(max-width:420px){.still-gallery-page .gallery-bento{ grid-auto-rows:130px; }
.still-gallery-page .gallery-bento>*:first-child{ grid-row:span 2; }}
@media(prefers-reduced-motion:reduce){.still-gallery-page .gallery-bento img{ transition:none!important; }
.still-gallery-page .gallery-bento>*:hover img{ transform:none!important; }}
.still-gallery-page .still-gallery-filter{
  min-height:36px;padding:8px 14px;border:1px solid var(--st-line);
  border-radius:999px;background:var(--st-soft-surface);color:var(--st-muted-ink);
  font:9px var(--st-mono);letter-spacing:.08em;text-transform:uppercase;
  transition:background .18s,border-color .18s,color .18s,transform .18s;
}
.still-gallery-page .still-gallery-filter:hover{ border-color:var(--st-moss-mineral);background:var(--st-paper-muted);color:var(--st-forest-ink); }
.still-gallery-page .still-gallery-filter[aria-pressed=true]{
  border-color:var(--st-forest-ink);background:var(--st-forest-ink);color:var(--st-warm-paper);
}
.still-gallery-page .still-gallery-empty-state{
  display:grid;justify-items:center;gap:12px;padding:clamp(42px,7vw,76px) 20px;
  border:1px solid var(--st-line);border-radius:22px;background:var(--st-soft-surface);
  text-align:center;box-shadow:0 12px 34px rgba(23,33,27,.045);
}
.still-gallery-page .still-gallery-empty-icon{
  display:grid;place-items:center;width:58px;height:58px;border:1px solid var(--st-line);
  border-radius:50%;background:var(--st-paper-muted);color:var(--st-clay-coral);
}
.still-gallery-page .still-gallery-empty-copy{ margin:0;color:var(--st-forest-ink);font:400 23px/1.15 var(--st-serif); }
.still-gallery-page .still-gallery-empty-note{ margin:0;color:var(--st-muted-ink);font-size:11px;line-height:1.65; }
.still-gallery-page .still-gallery-tile{
  min-width:0;min-height:170px;border:1px solid var(--st-line);border-radius:17px;
  background:var(--st-paper-muted);box-shadow:0 5px 17px rgba(23,33,27,.04);
  cursor:zoom-in;transition:border-color .2s,box-shadow .2s;
}
.still-gallery-page .still-gallery-tile:hover{ border-color:var(--st-moss-mineral);box-shadow:0 16px 38px rgba(23,33,27,.11); }
.still-gallery-page .still-gallery-tile:focus-visible{ outline:3px solid var(--st-clay-coral);outline-offset:3px; }
.still-gallery-page .still-gallery-tile-image{ transition:transform .65s cubic-bezier(.2,.72,.2,1); }
.still-gallery-page .still-gallery-tile:hover .still-gallery-tile-image{ transform:scale(1.045); }
.still-gallery-page .still-gallery-tile-caption{
  background:linear-gradient(0deg,rgba(14,21,16,.86),rgba(14,21,16,.0));
  color:#F1EFE6;text-align:left;
}
.still-gallery-page .still-gallery-tile-caption p{ margin:0;color:inherit;font-size:10px;letter-spacing:.025em; }
.still-gallery-page .still-gallery-pagination{ padding-top:8px; }
.still-gallery-page .still-gallery-lightbox{
  background:rgba(8,14,10,.88);backdrop-filter:blur(12px);
}
.still-gallery-page .still-gallery-lightbox-frame{
  width:min(1080px,100%);max-height:88vh;border:1px solid rgba(240,240,231,.2);
  border-radius:18px;background:#0E1510;box-shadow:0 30px 100px rgba(0,0,0,.45);
}
.still-gallery-page .still-gallery-lightbox-frame img{ width:100%;max-height:88vh;object-fit:contain; }
@media(max-width:600px){.still-gallery-page .still-gallery-page-top{ display:grid;gap:14px; }
.still-gallery-page .still-gallery-count{ justify-self:start; }
.still-gallery-page .still-gallery-tile{ min-height:130px;border-radius:12px; }
.still-gallery-page .still-gallery-lightbox{ padding:12px; }
.still-gallery-page .still-gallery-lightbox-frame{ border-radius:12px; }}
@media(prefers-reduced-motion:reduce){.still-gallery-page .still-gallery-tile-image{ transition:none!important; }
.still-gallery-page .still-gallery-tile:hover .still-gallery-tile-image{ transform:none; }}
.still-interior-main .still-gallery-page{
  padding-top:calc(var(--header,86px) + clamp(48px,6vw,76px))!important;
  padding-bottom:clamp(64px,7vw,90px);
}
.still-gallery-page .still-gallery-page-top{
  display:flex;align-items:flex-end;justify-content:space-between;
  gap:26px;margin:0 0 30px;
}
.still-gallery-page .still-gallery-page-top>div{ min-width:0; }
.still-gallery-page .still-gallery-page-top .eyebrow{ margin:0 0 12px; }
.still-gallery-page .still-gallery-title{
  max-width:900px;margin:0 0 15px;
  font:400 clamp(50px,6.4vw,86px)/.91 var(--st-serif)!important;
  letter-spacing:-.065em;
}
.still-gallery-page .still-gallery-intro{
  max-width:590px;margin:0;color:var(--st-muted-ink);
  font-size:12px;line-height:1.8;
}
.still-gallery-page .still-gallery-count{
  flex:none;margin:0 0 4px;padding:7px 0 7px 16px;
  border-left:1px solid var(--st-line);color:var(--st-muted-ink);
  font:8px var(--st-mono);letter-spacing:.15em;
}
@media(max-width:760px){.still-interior-main .still-gallery-page{
    padding-top:calc(var(--header,68px) + 36px)!important;
  }
.still-gallery-page .still-gallery-page-top{ display:block; }
.still-gallery-page .still-gallery-count{
    display:inline-block;margin:14px 0 0;padding:0;border:0;
  }
.still-gallery-page .still-gallery-title{ font-size:clamp(42px,10vw,64px)!important; }}
.still-gallery-page .still-gallery-page-top>div:first-child{
  flex:1 1 auto;
  width:100%;
  max-width:900px;
  min-width:min(0px,100%);
}
.still-gallery-page .still-gallery-page-top .still-gallery-title{
  display:block;
  width:100%;
  max-width:900px;
}
.still-gallery-page .still-gallery-page-top .still-gallery-intro{
  display:block!important;
  width:min(590px,100%)!important;
  max-width:590px!important;
  min-width:0;
  margin:0;
  white-space:normal;
  overflow-wrap:normal;
  line-height:1.8!important;
}
.still-gallery-page .still-gallery-page-top .still-gallery-count{
  flex:0 0 auto;
  width:max-content;
  max-width:100%;
  white-space:nowrap;
}
@media(max-width:760px){.still-gallery-page .still-gallery-page-top>div:first-child{
    width:100%;
    max-width:none;
  }
.still-gallery-page .still-gallery-page-top .still-gallery-intro{
    width:min(590px,100%)!important;
  }}
.still-gallery-page{min-width:0;max-width:100%}
.still-gallery-page .still-gallery-page-top{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:clamp(16px,3vw,38px)!important}
.still-gallery-page .still-gallery-page-top>div{min-width:0;max-width:900px}
.still-gallery-page .still-gallery-intro{display:block!important;position:relative!important;clear:both;max-width:680px;margin:18px 0 0!important;font-size:clamp(13px,.95vw,16px)!important;line-height:1.85!important;white-space:normal!important;overflow-wrap:normal!important}
.still-gallery-page .still-gallery-count{align-self:end;max-width:240px;line-height:1.6;text-align:right}
.still-gallery-page .gallery-bento{align-items:stretch}
.still-gallery-page .still-gallery-tile{min-height:190px;border-radius:15px!important}
.still-gallery-page .still-gallery-filter{min-height:40px;padding:9px 14px;border-radius:999px}
.still-gallery-page .still-gallery-lightbox-frame{border:1px solid rgba(255,255,255,.2);border-radius:18px;background:#101711}
.still-gallery-page .still-gallery-lightbox-frame img{max-height:84vh;object-fit:contain}
@media(max-width:767px){.still-gallery-page .still-gallery-page-top{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}
.still-gallery-page .still-gallery-page-top .still-gallery-intro{margin-top:14px!important;max-width:100%}
.still-gallery-page .still-gallery-count{text-align:left;max-width:none}}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.page{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}