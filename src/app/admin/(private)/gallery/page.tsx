"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Upload,
  X,
  Loader2,
  Trash2,
  Edit3,
  Check,
  AlertTriangle,
  Image as ImageIcon,
  Star,
  Images,
  RefreshCw,
} from "lucide-react";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

interface GalleryImage {
  _id: string;
  url: string;
  caption?: string;
  category: string;
  createdAt: string;
}

const CATEGORIES = [
  "featured",
  "rooms",
  "bathroom",
  "exterior",
  "amenities",
  "pool",
  "other",
] as const;

const categoryTones: Record<string, { bg: string; fg: string }> = {
  featured: {
    bg: "var(--st-volt-citron)",
    fg: "var(--st-forest-ink)",
  },
  rooms: {
    bg: "var(--st-paper-muted)",
    fg: "var(--st-forest-ink)",
  },
  bathroom: {
    bg: "var(--st-forest-ink)",
    fg: "var(--st-volt-citron)",
  },
  exterior: {
    bg: "var(--st-moss-mineral)",
    fg: "var(--st-forest-ink)",
  },
  amenities: {
    bg: "color-mix(in srgb, var(--st-clay-coral) 20%, transparent)",
    fg: "var(--st-clay-coral)",
  },
  pool: {
    bg: "var(--st-paper-muted)",
    fg: "var(--st-clay-coral)",
  },
  other: {
    bg: "var(--st-paper-muted)",
    fg: "var(--st-muted-ink)",
  },
};

const getCategoryTone = (category: string) =>
  categoryTones[category] ?? categoryTones.other;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function AdminGallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState<string>("other");
  const [uploading, setUploading] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const editInputRef = useRef<HTMLInputElement>(null);
  const deleteDialogRef = useRef<HTMLDivElement>(null);

  /* ---------- Stats ---------- */
  const stats = useMemo(() => {
    const total = images.length;
    const featured = images.filter((i) => i.category === "featured").length;
    const rooms = images.filter((i) => i.category === "rooms").length;
    return { total, featured, rooms };
  }, [images]);

  const filteredImages = useMemo(() => {
    if (!filterCategory) return images;
    return images.filter((i) => i.category === filterCategory);
  }, [images, filterCategory]);

  /* ---------- Fetch ---------- */
  const fetchImages = async () => {
    setRefreshing(true);
    setLoadError("");
    try {
      const res = await fetch("/api/admin/gallery", { cache: "no-store" });
      if (!res.ok) throw new Error("Unable to load the media library.");
      const data = await res.json();
      if (!Array.isArray(data)) {
        throw new Error("The media library returned an invalid response.");
      }
      setImages(data);
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Unable to load the media library.";
      setLoadError(message);
      console.error("Failed to fetch images:", cause);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const task = window.setTimeout(() => void fetchImages(), 0);
    return () => window.clearTimeout(task);
  }, []);

  /* ---------- Focus edit input ---------- */
  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingId]);

  /* ---------- Revoke object URLs on unmount or change ---------- */
  useEffect(() => {
    return () => {
      if (filePreview) URL.revokeObjectURL(filePreview);
    };
  }, [filePreview]);

  /* ---------- Escape closes delete dialog ---------- */
  useEffect(() => {
    if (!deleteTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleteLoading) {
        setDeleteTarget(null);
        setDeleteError("");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      deleteDialogRef.current?.querySelector<HTMLElement>("button")?.focus();
    }, 0);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer);
    };
  }, [deleteTarget, deleteLoading]);

  /* ---------- File selection ---------- */
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFile(selected);
    if (selected) {
      setFilePreview(URL.createObjectURL(selected));
    } else {
      setFilePreview(null);
    }
  };

  const clearFileSelection = () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFile(null);
    setFilePreview(null);
    const input = document.getElementById("file-upload") as HTMLInputElement | null;
    if (input) input.value = "";
  };

  /* ---------- Upload ---------- */
  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setLoadError("");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("caption", caption);
    formData.append("category", category);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        setFile(null);
        if (filePreview) URL.revokeObjectURL(filePreview);
        setFilePreview(null);
        setCaption("");
        setCategory("other");
        const fileInput = document.getElementById("file-upload") as HTMLInputElement | null;
        if (fileInput) fileInput.value = "";
        await fetchImages();
      } else {
        const result = await res.json().catch(() => ({}));
        setLoadError(
          result.error || "Upload failed. Check the file and try again."
        );
      }
    } catch {
      setLoadError("Network error while uploading. Please retry.");
    } finally {
      setUploading(false);
    }
  };

  /* ---------- Delete ---------- */
  const handleDeleteConfirm = async () => {
    if (!deleteTarget || deleteLoading) return;
    const targetId = deleteTarget;
    setDeleteLoading(true);
    setDeleteError("");
    try {
      const response = await fetch(`/api/admin/gallery/${targetId}`, { method: "DELETE" });
      let payload: { error?: unknown } = {};
      try {
        const parsed: unknown = await response.json();
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          payload = parsed as { error?: unknown };
        }
      } catch {
        // Non-JSON failures use the status fallback below.
      }
      if (!response.ok) {
        throw new Error(
          typeof payload.error === "string"
            ? payload.error
            : `Unable to delete this image (HTTP ${response.status}). Please retry.`,
        );
      }
      setImages((current) => current.filter((image) => image._id !== targetId));
      setDeleteTarget(null);
      setDeleteError("");
    } catch (cause) {
      setDeleteError(
        cause instanceof Error
          ? cause.message
          : "The image could not be deleted. Check your connection and retry.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  /* ---------- Category change ---------- */
  const handleCategoryChange = async (id: string, newCategory: string) => {
    const res = await fetch(`/api/admin/gallery/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: newCategory }),
    });
    if (res.ok) await fetchImages();
    else setLoadError("Unable to update the media category. Please retry.");
  };

  /* ---------- Caption editing ---------- */
  const startEditingCaption = (img: GalleryImage) => {
    setEditingId(img._id);
    setEditCaption(img.caption || "");
  };

  const saveCaption = async (id: string) => {
    if (editCaption.trim() === "") return;
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: editCaption }),
      });
      if (res.ok) {
        setEditingId(null);
        await fetchImages();
      } else {
        setLoadError("Unable to save the image caption. Please retry.");
      }
    } catch {
      setLoadError("Network error while saving the caption. Please retry.");
    }
  };

  /* ---------- Initial loading ---------- */
  if (images.length === 0 && refreshing) return <AdminPageSkeleton />;

  /* ---------- Fatal error ---------- */
  if (images.length === 0 && loadError) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Property / Media library
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Gallery unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => void fetchImages()}
            className="mt-5 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
          >
            Try again
          </button>
        </section>
      </DashboardEntryAnimation>
    );
  }

  const deleteTargetImage = deleteTarget
    ? images.find((i) => i._id === deleteTarget)
    : null;

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Gallery page
   ========================================================================== */

.page[data-sola-screen="admin-gallery"].page[data-sola-screen="admin-gallery"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-gallery"].page[data-sola-screen="admin-gallery"] img {
  object-fit: cover;
}

.page[data-sola-screen="admin-gallery"].page[data-sola-screen="admin-gallery"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-gallery"].page[data-sola-screen="admin-gallery"] button,
.page[data-sola-screen="admin-gallery"].page[data-sola-screen="admin-gallery"] input,
.page[data-sola-screen="admin-gallery"].page[data-sola-screen="admin-gallery"] select {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-gallery"].page[data-sola-screen="admin-gallery"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-gallery"].page[data-sola-screen="admin-gallery"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-gallery: migrated page-specific rules from legacy global layers. */
.admin-theme .admin-route[data-sola-screen=admin-gallery] .gallery-grid,.admin-theme .admin-route[data-sola-screen=admin-gallery] .grid{min-width:0}
.admin-theme [data-admin-route="/admin/gallery"] .admin-card-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:14px}
.admin-theme [data-admin-route="/admin/gallery"] :where(img){aspect-ratio:4/3;object-fit:cover}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-gallery mx-auto w-full max-w-[1560px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-gallery"
      >
        {loadError && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {loadError}{" "}
            <button
              type="button"
              onClick={() => void fetchImages()}
              className="ml-2 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Retry
            </button>
          </p>
        )}

        {/* Header */}


                <header className="admin-header flex flex-wrap items-end justify-between gap-4 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
              Property / Media library
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Gallery management
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Upload, organise and showcase your property’s best moments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2">
              <ImageIcon
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                  Total
                </p>
                <p className="font-serif text-base leading-none text-[var(--st-forest-ink)]">
                  {stats.total}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2">
              <Star
                size={16}
                className="text-[var(--st-forest-ink)] dark:text-[#D9FB62]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                  Featured
                </p>
                <p className="font-serif text-base leading-none text-[var(--st-forest-ink)]">
                  {stats.featured}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2">
              <Images
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                  Rooms
                </p>
                <p className="font-serif text-base leading-none text-[var(--st-forest-ink)]">
                  {stats.rooms}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void fetchImages()}
              disabled={refreshing}
              aria-label="Refresh gallery"
              className="grid h-10 w-10 place-items-center rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
                aria-hidden="true"
              />
            </button>
          </div>
        </header>

        <AdminAtAGlance
          title="Media library"
          description="Asset counts reflect the images currently stored in this property gallery."
          metrics={[
            { label: "Total assets", value: stats.total, detail: "Images in the media library" },
            { label: "Featured", value: stats.featured, detail: "Highlighted for discovery" },
            { label: "Room imagery", value: stats.rooms, detail: "Attached to room presentation" },
            { label: "Other categories", value: Math.max(0, stats.total - stats.featured - stats.rooms), detail: "Amenities, exterior and more" },
          ]}
          breakdownTitle="Gallery categories"
          breakdown={CATEGORIES.map((category) => ({
            label: category.charAt(0).toUpperCase() + category.slice(1),
            value: images.filter((image) => image.category === category).length,
          }))}
        />

        {/* Upload card */}
        <section
          className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-sm"
          aria-labelledby="upload-heading"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 px-5 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <Upload
                size={18}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <h2
                id="upload-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Add new image
              </h2>
            </div>
            <span className="rounded-full bg-[var(--st-paper-muted)] px-3 py-1 text-xs font-medium text-[var(--st-muted-ink)]">
              PNG, JPG or WEBP · max 10MB
            </span>
          </header>

          <div className="p-4 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row">
              {/* File picker */}
              <div className="flex-1">
                <span className="block text-xs font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                  Choose image
                </span>
                <label
                  htmlFor="file-upload"
                  className="relative mt-1.5 flex min-h-[140px] cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)]/60 p-3 transition hover:border-[var(--st-forest-ink)]/40"
                >
                  {filePreview ? (
                    <div className="relative h-32 w-full overflow-hidden rounded-lg">
                      <Image
                        src={filePreview}
                        alt="Selected image preview"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          clearFileSelection();
                        }}
                        aria-label="Remove selected file"
                        className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-[var(--st-status-danger-bg)] border border-[var(--st-line)] text-[var(--st-status-danger-fg)] shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-[var(--st-muted-ink)]">
                      <Upload size={28} aria-hidden="true" />
                      <span className="mt-2 text-sm font-medium">
                        Click to browse
                      </span>
                      <span className="text-xs">or drag and drop</span>
                    </div>
                  )}
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleFileSelect}
                  />
                </label>
              </div>

              {/* Caption + category */}
              <div className="flex-1 space-y-3">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                    Caption (optional)
                  </span>
                  <input
                    type="text"
                    placeholder="e.g. Ocean view suite"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] placeholder:text-[var(--st-muted-ink)] outline-none focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                    Category
                  </span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] outline-none focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c.charAt(0).toUpperCase() + c.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Upload button */}
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => void handleUpload()}
                  disabled={!file || uploading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--st-action-primary-bg)] px-6 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:cursor-not-allowed disabled:opacity-50 lg:w-auto"
                >
                  {uploading ? (
                    <>
                      <Loader2
                        className="animate-spin"
                        size={16}
                        aria-hidden="true"
                      />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <Upload size={16} aria-hidden="true" />
                      Upload image
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Category filter */}
        <div className="overflow-x-auto">
          <div
            className="flex gap-2 pb-1"
            role="tablist"
            aria-label="Filter gallery by category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!filterCategory}
              onClick={() => setFilterCategory(null)}
              className={[
                "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                !filterCategory
                  ? "bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                  : "border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)]",
              ].join(" ")}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filterCategory === cat}
                onClick={() => setFilterCategory(cat)}
                className={[
                  "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                  filterCategory === cat
                    ? "bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                    : "border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)]",
                ].join(" ")}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Image grid */}
        {filteredImages.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <ImageIcon
              size={36}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              No images in this view
            </p>
            <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
              {filterCategory
                ? "Try a different category, or clear the filter to see the full library."
                : "Upload the first image above to get started."}
            </p>
          </div>
        ) : (
          <ul
            className="admin-card-grid grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:gap-4"
            role="list"
          >
            <AnimatePresence mode="popLayout">
              {filteredImages.map((img) => {
                const tone = getCategoryTone(img.category);
                return (
                  <motion.li
                    key={img._id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                    className="group relative overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-sm"
                  >
                    <div className="relative h-40 w-full sm:h-44">
                      <Image
                        src={img.url}
                        alt={img.caption || "Gallery image"}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"
                        aria-hidden="true"
                      />
                      <span
                        className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize shadow-sm"
                        style={{ backgroundColor: tone.bg, color: tone.fg }}
                      >
                        {img.category}
                      </span>

                      <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => startEditingCaption(img)}
                          aria-label={`Edit caption for ${img.caption || "image"}`}
                          className="grid h-7 w-7 place-items-center rounded-full bg-[var(--st-soft-surface)]/90 text-[var(--st-forest-ink)] shadow backdrop-blur transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                        >
                          <Edit3 size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setDeleteTarget(img._id);
                          }}
                          aria-label={`Delete ${img.caption || "image"}`}
                          className="grid h-7 w-7 place-items-center rounded-full bg-[var(--st-soft-surface)]/90 text-[var(--st-coral-ink)] shadow backdrop-blur transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)]"
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 p-3">
                      {editingId === img._id ? (
                        <div className="flex items-center gap-1">
                          <label htmlFor={`caption-${img._id}`} className="sr-only">
                            Edit caption
                          </label>
                          <input
                            id={`caption-${img._id}`}
                            ref={editInputRef}
                            type="text"
                            value={editCaption}
                            onChange={(e) => setEditCaption(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") void saveCaption(img._id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="flex-1 rounded-md border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-2 py-1 text-xs text-[var(--st-forest-ink)] outline-none focus:border-[var(--st-forest-ink)] focus:ring-1 focus:ring-[var(--st-volt-citron)]/40"
                          />
                          <button
                            type="button"
                            onClick={() => void saveCaption(img._id)}
                            aria-label="Save caption"
                            className="grid h-6 w-6 place-items-center rounded-md text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                          >
                            <Check size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel edit"
                            className="grid h-6 w-6 place-items-center rounded-md text-[var(--st-muted-ink)] hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                          >
                            <X size={13} aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <p className="truncate text-xs font-medium text-[var(--st-forest-ink)]">
                          {img.caption || (
                            <span className="italic text-[var(--st-muted-ink)]">
                              No caption
                            </span>
                          )}
                        </p>
                      )}

                      <label className="block">
                        <span className="sr-only">
                          Category for {img.caption || "image"}
                        </span>
                        <select
                          value={img.category}
                          onChange={(e) =>
                            void handleCategoryChange(img._id, e.target.value)
                          }
                          className="w-full rounded-md border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-2 py-1.5 text-xs text-[var(--st-forest-ink)] outline-none focus:border-[var(--st-forest-ink)] focus:ring-1 focus:ring-[var(--st-volt-citron)]/40"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c.charAt(0).toUpperCase() + c.slice(1)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}

        {/* Delete confirmation dialog */}
        <AnimatePresence>
          {deleteTarget && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
              role="presentation"
              onClick={() => {
                if (!deleteLoading) {
                  setDeleteTarget(null);
                  setDeleteError("");
                }
              }}
            >
              <motion.div
                ref={deleteDialogRef}
                initial={{ scale: 0.95, y: 16 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 16 }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-dialog-title"
                aria-describedby="delete-dialog-description"
                className="w-full max-w-sm rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="grid h-10 w-10 place-items-center rounded-full bg-[var(--st-clay-coral)]/15 text-[var(--st-coral-ink)]"
                    aria-hidden="true"
                  >
                    <AlertTriangle size={20} />
                  </span>
                  <h3
                    id="delete-dialog-title"
                    className="font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]"
                  >
                    Delete image?
                  </h3>
                </div>
                <p
                  id="delete-dialog-description"
                  className="mt-4 text-sm leading-relaxed text-[var(--st-muted-ink)]"
                >
                  {deleteTargetImage?.caption
                    ? `"${deleteTargetImage.caption}" will be permanently removed.`
                    : "This image will be permanently removed."}{" "}
                  This action cannot be undone.
                </p>
                {deleteError && (
                  <p role="alert" className="mt-3 rounded-lg border border-[var(--st-clay-coral)]/40 bg-[var(--st-clay-coral)]/10 px-3 py-2 text-sm text-[var(--st-forest-ink)]">
                    {deleteError}
                  </p>
                )}
                <div className="mt-6 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteTarget(null);
                      setDeleteError("");
                    }}
                    disabled={deleteLoading}
                    className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2 text-sm font-medium text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteConfirm()}
                    disabled={deleteLoading}
                    className="rounded-xl bg-[var(--st-status-danger-bg)] border border-[var(--st-line)] px-4 py-2 text-sm font-semibold text-[var(--st-status-danger-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
                  >
                    {deleteLoading ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardEntryAnimation>
    </>
  );
}