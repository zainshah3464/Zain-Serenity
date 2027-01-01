"use client";

import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  Upload,
  DollarSign,
  Users,
  List,
  FileText,
  Star,
  Sparkles,
  ArrowLeft,
  Save,
  Image as ImageIcon,
  Loader2,
  Plus,
  Info,
  BedDouble,
  Eye,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const AMENITIES_LIST = [
  "WiFi",
  "TV",
  "Mini Bar",
  "Air Conditioning",
  "Mountain View",
  "Balcony",
  "Bathtub",
  "Coffee Maker",
  "Free Parking",
  "Room Service",
];

const VIEW_OPTIONS = [
  "Balcony",
  "Terrace",
  "City view",
  "Mountain view",
  "Garden",
  "Pool",
  "Custom...",
];

const STEP_LABELS = ["Basic info", "Images & amenities", "Settings"];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function NewRoom() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [currency, setCurrency] = useState("USD");

  useEffect(() => {
    let active = true;
    fetch("/api/property-settings", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((settings) => {
        if (active && settings?.currency) {
          setCurrency(String(settings.currency).toUpperCase());
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    capacity: "2",
    amenities: [] as string[],
    status: "active",
    isFeatured: false,
    isNewRoom: true,
    roomType: "standard",
    bedType: "queen",
    size: "",
    discount: "",
    view: "",
    customView: "",
  });

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [searchAmenity, setSearchAmenity] = useState("");
  const [customAmenity, setCustomAmenity] = useState("");

  /* ---------- Blob URL lifecycle ---------- */

  // Revoke previews on unmount
  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- File handling ---------- */

  const handleFileChange = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;
    const newFiles = Array.from(selectedFiles);
    setFiles((prev) => [...prev, ...newFiles]);
    const newPreviews = newFiles.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeFile = (index: number) => {
    const url = previews[index];
    if (url) URL.revokeObjectURL(url);
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  /* ---------- Amenities ---------- */

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const addCustomAmenity = () => {
    const trimmed = customAmenity.trim();
    if (!trimmed) return;
    if (form.amenities.includes(trimmed)) {
      setCustomAmenity("");
      return;
    }
    setForm((prev) => ({
      ...prev,
      amenities: [...prev.amenities, trimmed],
    }));
    setCustomAmenity("");
  };

  /* ---------- Drag & drop ---------- */

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files);
    }
  };

  /* ---------- Submit ---------- */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.description || !form.price) {
      setError("Name, description and price are required.");
      setStep(1);
      return;
    }
    if (files.length === 0) {
      setError("Please add at least one room image.");
      setStep(1);
      return;
    }

    setUploading(true);
    const imageUrls: string[] = [];

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) throw new Error("Image upload failed");
        const data = await res.json();
        imageUrls.push(data.url);
      }

      const finalView = form.view === "Custom..." ? form.customView : form.view;

      const roomData = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        capacity: Number(form.capacity),
        amenities: form.amenities,
        image: imageUrls[0],
        images: imageUrls,
        status: form.status,
        isFeatured: form.isFeatured,
        isNewRoom: form.isNewRoom,
        roomType: form.roomType,
        bedType: form.bedType,
        size: form.size,
        discount: form.discount ? Number(form.discount) : undefined,
        view: finalView,
      };

      const res = await fetch("/api/admin/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(roomData),
      });

      if (res.ok) {
        router.push("/admin/rooms?success=room_created");
      } else {
        const errData = await res.json();
        setError(errData.error || "Failed to create room");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setUploading(false);
    }
  };

  const filteredAmenities = AMENITIES_LIST.filter((a) =>
    a.toLowerCase().includes(searchAmenity.toLowerCase())
  );

  const inputClass =
    "w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-3 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40";
  const labelClass =
    "flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]";

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — New room form
   ========================================================================== */

.page[data-sola-screen="admin-room-new"].page[data-sola-screen="admin-room-new"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-room-new"].page[data-sola-screen="admin-room-new"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-room-new"].page[data-sola-screen="admin-room-new"] button,
.page[data-sola-screen="admin-room-new"].page[data-sola-screen="admin-room-new"] input,
.page[data-sola-screen="admin-room-new"].page[data-sola-screen="admin-room-new"] select,
.page[data-sola-screen="admin-room-new"].page[data-sola-screen="admin-room-new"] textarea {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-room-new"].page[data-sola-screen="admin-room-new"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-room-new"].page[data-sola-screen="admin-room-new"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-room-new: migrated page-specific rules from legacy global layers. */
.admin-theme [data-admin-route="/admin/rooms/new"] .admin-route{max-width:1240px}
.admin-theme [data-admin-route="/admin/rooms/new"] form{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(260px,.8fr);align-items:start;gap:18px}
.admin-theme [data-admin-route="/admin/rooms/new"] form>section{min-width:0}
@media(max-width:767px){.admin-theme [data-admin-route="/admin/rooms/new"] form{display:flex;flex-direction:column}}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-room-create mx-auto w-full max-w-[1180px] space-y-8 px-4 py-7 sm:px-7 lg:px-10`}
        data-sola-screen="admin-room-new"
      >
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Header */}
          <header className="admin-header flex items-start gap-4 border-b border-[var(--st-line)] pb-5">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">
                Property / Rooms
              </p>
              <h1 className="mt-1 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
                Add new room
              </h1>
              <p className="mt-1 text-sm text-[var(--st-muted-ink)]">
                Fill in the details to create a new room listing.
              </p>
            </div>
          </header>

          {/* Step indicator */}
          <nav
            className="flex flex-wrap items-center gap-2"
            aria-label="Form progress"
          >
            {[1, 2, 3].map((s) => {
              const active = step === s;
              const complete = step > s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStep(s)}
                  aria-current={active ? "step" : undefined}
                  className={[
                    "grid h-9 w-9 place-items-center rounded-full text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                    active
                      ? "bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                      : complete
                        ? "bg-[var(--st-forest-ink)]/20 text-[var(--st-forest-ink)]"
                        : "bg-[var(--st-paper-muted)] text-[var(--st-muted-ink)]",
                  ].join(" ")}
                >
                  {s}
                </button>
              );
            })}
            <span className="ml-2 text-sm font-medium text-[var(--st-forest-ink)]">
              Step {step} of 3 · {STEP_LABELS[step - 1]}
            </span>
          </nav>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
                >
                  <Info
                    size={16}
                    className="mt-0.5 shrink-0 text-[var(--st-clay-coral)]"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step 1: Basic info */}
            {step === 1 && (
              <motion.section
                key="step1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6"
              >
                <h2 className="flex items-center gap-2 font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]">
                  <FileText
                    size={18}
                    className="text-[var(--st-clay-coral)]"
                    aria-hidden="true"
                  />
                  Basic information
                </h2>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="room-name" className={labelClass}>
                      <BedDouble size={14} aria-hidden="true" />
                      Room name
                    </label>
                    <input
                      id="room-name"
                      type="text"
                      required
                      placeholder="e.g. Deluxe Mountain Suite"
                      className={`${inputClass} mt-2`}
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label htmlFor="room-price" className={labelClass}>
                      <DollarSign size={14} aria-hidden="true" />
                      Price per night ({currency})
                    </label>
                    <input
                      id="room-price"
                      type="number"
                      required
                      placeholder="199"
                      className={`${inputClass} mt-2`}
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="room-description" className={labelClass}>
                    <FileText size={14} aria-hidden="true" />
                    Description
                  </label>
                  <textarea
                    id="room-description"
                    required
                    rows={4}
                    placeholder="Describe the room, view, and unique features…"
                    className={`${inputClass} mt-2 resize-none`}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label htmlFor="room-view" className={labelClass}>
                    <Eye size={14} aria-hidden="true" />
                    View
                  </label>
                  <select
                    id="room-view"
                    value={form.view}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val !== "Custom...") {
                        setForm({ ...form, view: val, customView: "" });
                      } else {
                        setForm({ ...form, view: val });
                      }
                    }}
                    className={`${inputClass} mt-2`}
                  >
                    <option value="">None</option>
                    {VIEW_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {form.view === "Custom..." && (
                    <input
                      type="text"
                      placeholder="Enter custom view"
                      value={form.customView}
                      onChange={(e) =>
                        setForm({ ...form, customView: e.target.value })
                      }
                      aria-label="Custom view"
                      className={`${inputClass} mt-2`}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div>
                    <label htmlFor="room-capacity" className={labelClass}>
                      <Users size={14} aria-hidden="true" />
                      Capacity
                    </label>
                    <select
                      id="room-capacity"
                      value={form.capacity}
                      onChange={(e) =>
                        setForm({ ...form, capacity: e.target.value })
                      }
                      className={`${inputClass} mt-2`}
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} {n > 1 ? "guests" : "guest"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="room-type" className={labelClass}>
                      Room type
                    </label>
                    <select
                      id="room-type"
                      value={form.roomType}
                      onChange={(e) =>
                        setForm({ ...form, roomType: e.target.value })
                      }
                      className={`${inputClass} mt-2`}
                    >
                      <option value="standard">Standard</option>
                      <option value="deluxe">Deluxe</option>
                      <option value="suite">Suite</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="room-bed-type" className={labelClass}>
                      Bed type
                    </label>
                    <select
                      id="room-bed-type"
                      value={form.bedType}
                      onChange={(e) =>
                        setForm({ ...form, bedType: e.target.value })
                      }
                      className={`${inputClass} mt-2`}
                    >
                      <option value="single">Single</option>
                      <option value="double">Double</option>
                      <option value="queen">Queen</option>
                      <option value="king">King</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="room-size" className={labelClass}>
                      Size (sq. ft.)
                    </label>
                    <input
                      id="room-size"
                      type="text"
                      placeholder="350"
                      className={`${inputClass} mt-2`}
                      value={form.size}
                      onChange={(e) =>
                        setForm({ ...form, size: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="room-discount" className={labelClass}>
                    Discount (% off)
                  </label>
                  <input
                    id="room-discount"
                    type="number"
                    placeholder="10"
                    min="0"
                    max="100"
                    className={`${inputClass} mt-2 md:w-48`}
                    value={form.discount}
                    onChange={(e) =>
                      setForm({ ...form, discount: e.target.value })
                    }
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-xl bg-[var(--st-action-primary-bg)] px-6 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
                  >
                    Next step →
                  </button>
                </div>
              </motion.section>
            )}

            {/* Step 2: Images & amenities */}
            {step === 2 && (
              <motion.section
                key="step2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6"
              >
                <h2 className="flex items-center gap-2 font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]">
                  <ImageIcon
                    size={18}
                    className="text-[var(--st-clay-coral)]"
                    aria-hidden="true"
                  />
                  Images &amp; amenities
                </h2>

                {/* Image upload */}
                <div>
                  <label className={labelClass}>
                    Room images
                    <span className="ml-1 font-normal text-[var(--st-muted-ink)]">
                      (first image is main)
                    </span>
                  </label>

                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={[
                      "relative mt-2 flex h-40 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed transition",
                      dragOver
                        ? "border-[var(--st-forest-ink)] bg-[var(--st-paper-muted)]"
                        : "border-[var(--st-line)] bg-[var(--st-soft-surface)]/60 hover:border-[var(--st-forest-ink)]/40",
                    ].join(" ")}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="absolute inset-0 cursor-pointer opacity-0"
                      onChange={(e) => handleFileChange(e.target.files)}
                      aria-label="Upload room images"
                    />
                    <Upload
                      size={24}
                      className="text-[var(--st-muted-ink)]"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-sm text-[var(--st-muted-ink)]">
                      <span className="font-medium text-[var(--st-forest-ink)]">
                        Click to upload
                      </span>{" "}
                      or drag and drop
                    </p>
                    <p className="mt-1 text-xs text-[var(--st-muted-ink)]">
                      PNG, JPG, WEBP (max 5MB each)
                    </p>
                  </div>
                </div>

                {/* Previews */}
                <AnimatePresence>
                  {previews.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid grid-cols-3 gap-3 sm:grid-cols-4"
                    >
                      {previews.map((url, idx) => (
                        <motion.div
                          key={url}
                          initial={{ scale: 0.9 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0.9 }}
                          className="group relative aspect-square overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]"
                        >
                          <Image
                            src={url}
                            alt={`Preview ${idx + 1}`}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 33vw, 180px"
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/30" />
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            aria-label={`Remove image ${idx + 1}`}
                            className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-[var(--st-status-danger-bg)] text-[var(--st-status-danger-fg)] border border-[var(--st-line)] opacity-0 shadow transition focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] group-hover:opacity-100"
                          >
                            <X size={13} aria-hidden="true" />
                          </button>
                          {idx === 0 && (
                            <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[var(--st-action-primary-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--st-action-primary-fg)]">
                              Main
                            </span>
                          )}
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Amenities */}
                <div>
                  <label htmlFor="amenity-search" className={labelClass}>
                    <List size={14} aria-hidden="true" />
                    Amenities
                  </label>

                  <input
                    id="amenity-search"
                    type="text"
                    placeholder="Search amenities…"
                    value={searchAmenity}
                    onChange={(e) => setSearchAmenity(e.target.value)}
                    className={`${inputClass} mt-2`}
                  />

                  <div className="mt-3 flex flex-wrap gap-2">
                    {filteredAmenities.map((amenity) => {
                      const selected = form.amenities.includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => toggleAmenity(amenity)}
                          aria-pressed={selected}
                          className={[
                            "rounded-full border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                            selected
                              ? "border-transparent bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                              : "border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)]",
                          ].join(" ")}
                        >
                          {selected ? "✓" : "+"} {amenity}
                        </button>
                      );
                    })}
                    {filteredAmenities.length === 0 && (
                      <p className="w-full py-2 text-sm text-[var(--st-muted-ink)]">
                        No matching amenities. You can still add a custom one
                        below.
                      </p>
                    )}
                  </div>

                  {/* Custom amenity — now controlled by state (no DOM query) */}
                  <div className="mt-3 flex gap-2">
                    <label htmlFor="custom-amenity" className="sr-only">
                      Add custom amenity
                    </label>
                    <input
                      id="custom-amenity"
                      type="text"
                      placeholder="Add custom amenity…"
                      value={customAmenity}
                      onChange={(e) => setCustomAmenity(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomAmenity();
                        }
                      }}
                      className={`${inputClass} flex-1`}
                    />
                    <button
                      type="button"
                      onClick={addCustomAmenity}
                      disabled={customAmenity.trim() === ""}
                      aria-label="Add custom amenity"
                      className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-40"
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="flex justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-3 text-sm font-medium text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="rounded-xl bg-[var(--st-action-primary-bg)] px-6 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
                  >
                    Next step →
                  </button>
                </div>
              </motion.section>
            )}

            {/* Step 3: Settings & submit */}
            {step === 3 && (
              <motion.section
                key="step3"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6"
              >
                <h2 className="flex items-center gap-2 font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]">
                  <Info
                    size={18}
                    className="text-[var(--st-clay-coral)]"
                    aria-hidden="true"
                  />
                  Room settings &amp; publish
                </h2>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label htmlFor="room-status" className={labelClass}>
                      Status
                    </label>
                    <select
                      id="room-status"
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value })
                      }
                      className={`${inputClass} mt-2`}
                    >
                      <option value="active">Active — visible to guests</option>
                      <option value="inactive">Inactive — hidden</option>
                      <option value="maintenance">
                        Maintenance — visible but not bookable
                      </option>
                    </select>
                  </div>

                  <div>
                    <span className={labelClass}>Quick flags</span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <label
                        className={[
                          "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm transition focus-within:ring-2 focus-within:ring-[var(--st-volt-citron)]",
                          form.isFeatured
                            ? "border-[var(--st-forest-ink)] bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                            : "border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)]",
                        ].join(" ")}
                      >
                        <input
                          type="checkbox"
                          checked={form.isFeatured}
                          onChange={(e) =>
                            setForm({ ...form, isFeatured: e.target.checked })
                          }
                          className="sr-only"
                        />
                        <Star size={14} aria-hidden="true" />
                        Featured
                      </label>

                      <label
                        className={[
                          "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm transition focus-within:ring-2 focus-within:ring-[var(--st-volt-citron)]",
                          form.isNewRoom
                            ? "border-[var(--st-forest-ink)] bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                            : "border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)]",
                        ].join(" ")}
                      >
                        <input
                          type="checkbox"
                          checked={form.isNewRoom}
                          onChange={(e) =>
                            setForm({ ...form, isNewRoom: e.target.checked })
                          }
                          className="sr-only"
                        />
                        <Sparkles size={14} aria-hidden="true" />
                        Mark as new
                      </label>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 p-5">
                  <h3 className="font-serif text-base tracking-[-0.02em] text-[var(--st-forest-ink)]">
                    Room summary
                  </h3>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--st-muted-ink)]">Name</dt>
                      <dd className="truncate font-medium text-[var(--st-forest-ink)]">
                        {form.name || "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--st-muted-ink)]">Type</dt>
                      <dd className="text-[var(--st-forest-ink)]">
                        {form.roomType} · {form.bedType}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--st-muted-ink)]">Price</dt>
                      <dd className="text-[var(--st-forest-ink)]">
                        {formatCurrency(Number(form.price) || 0, currency)}/night
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--st-muted-ink)]">View</dt>
                      <dd className="text-[var(--st-forest-ink)]">
                        {form.view === "Custom..."
                          ? form.customView || "—"
                          : form.view || "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--st-muted-ink)]">Images</dt>
                      <dd className="text-[var(--st-forest-ink)]">
                        {previews.length} selected
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--st-muted-ink)]">Amenities</dt>
                      <dd className="truncate text-[var(--st-forest-ink)]">
                        {form.amenities.length > 0
                          ? form.amenities.join(", ")
                          : "None"}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-3 text-sm font-medium text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--st-action-primary-bg)] px-8 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Save size={18} aria-hidden="true" />
                    )}
                    {uploading ? "Creating room…" : "Create room"}
                  </button>
                </div>
              </motion.section>
            )}
          </form>
        </div>
      </div>
    </DashboardEntryAnimation>
    </>
  );
}