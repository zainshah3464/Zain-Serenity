"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
import { useEffect, useState } from "react";
import {
  Plus,
  Save,
  Trash2,
  Settings2,
  Building2,
  FileText,
  Calculator,
  Clock,
  Package,
  Info,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types & defaults                                                   */
/* ------------------------------------------------------------------ */

type AddOn = {
  id: string;
  name: string;
  description: string;
  price: number;
  pricingType: "per_booking" | "per_night" | "per_guest_per_night";
  active: boolean;
};

type Settings = {
  propertyName: string;
  tagline: string;
  description: string;
  heroTitle: string;
  heroDescription: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  facebookUrl: string;
  instagramUrl: string;
  xUrl: string;
  taxRate: number;
  currency: string;
  timezone: string;
  checkInTime: string;
  checkOutTime: string;
  arrivalInstructions: string;
  cancellationPolicy: string;
  aboutTitle: string;
  aboutIntroduction: string;
  aboutMilestones: { year: string; event: string }[];
  addOns: AddOn[];
};

const initial: Settings = {
  propertyName: "",
  tagline: "",
  description: "",
  heroTitle: "",
  heroDescription: "",
  address: "",
  contactPhone: "",
  contactEmail: "",
  facebookUrl: "",
  instagramUrl: "",
  xUrl: "",
  taxRate: 0,
  currency: "USD",
  timezone: "UTC",
  checkInTime: "15:00",
  checkOutTime: "11:00",
  arrivalInstructions: "",
  cancellationPolicy: "",
  aboutTitle: "",
  aboutIntroduction: "",
  aboutMilestones: [],
  addOns: [],
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] outline-none transition placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40";

const labelClass = "block";

const labelSpanClass =
  "text-xs font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]";

const sectionClass =
  "rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6";

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function PropertySettingsPage() {
  const [settings, setSettings] = useState<Settings>(initial);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/property-settings", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Unable to load property settings.");
        return r.json();
      })
      .then((data) => {
        setSettings({
          ...initial,
          ...data,
          addOns: Array.isArray(data.addOns) ? data.addOns : [],
        });
        setSettingsLoaded(true);
      })
      .catch((e) =>
        setError(e.message || "Unable to load property settings.")
      )
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function updateAddOn(index: number, patch: Partial<AddOn>) {
    update(
      "addOns",
      settings.addOns.map((item, i) =>
        i === index ? { ...item, ...patch } : item
      )
    );
  }

  function addAddOn() {
    update("addOns", [
      ...settings.addOns,
      {
        id: crypto.randomUUID(),
        name: "",
        description: "",
        price: 0,
        pricingType: "per_booking",
        active: true,
      },
    ]);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!settingsLoaded) {
      setError(
        "Settings have not loaded successfully. Refresh before saving to avoid overwriting property configuration."
      );
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to save settings.");
      }
      setSettings({
        ...initial,
        ...data,
        addOns: data.addOns || [],
      });
      setSuccess("Property settings saved.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  /* ---------- Initial loading ---------- */
  if (loading && !settingsLoaded) return <AdminPageSkeleton />;

  return (
    <>
      {(
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-settings mx-auto w-full max-w-[1280px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-settings"
      >
        {/* Header */}
        <header className="admin-header border-b border-[var(--st-line)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Property configuration
          </p>
          <h1 className="mt-2 flex items-center gap-3 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
            <Settings2
              className="h-7 w-7 text-[var(--st-coral-ink)]"
              aria-hidden="true"
            />
            Property settings
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
            Control checkout pricing, optional services and guest arrival
            information for this property.
          </p>
        </header>

        {/* Feedback */}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}
          </p>
        )}
        {success && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--st-volt-citron)]/50 bg-[var(--st-volt-citron)]/25 px-4 py-3 text-sm text-[#17211B]"
          >
            {success}
          </p>
        )}

        <AdminAtAGlance
          title="Property readiness"
          description="A fast configuration check based on the settings currently loaded into this editor."
          metrics={[
            { label: "Property identity", value: settings.propertyName.trim() ? "Set" : "Missing", detail: settings.propertyName.trim() ? settings.propertyName : "Add a property name", tone: settings.propertyName.trim() ? "positive" : "attention" },
            { label: "Guest contact", value: settings.contactEmail.trim() || settings.contactPhone.trim() ? "Available" : "Missing", detail: "Email or phone contact", tone: settings.contactEmail.trim() || settings.contactPhone.trim() ? "positive" : "attention" },
            { label: "Active add-ons", value: settings.addOns.filter((item) => item.active).length, detail: settings.addOns.length + " optional services configured" },
            { label: "About milestones", value: settings.aboutMilestones.length, detail: "Published story timeline entries" },
          ]}
          breakdownTitle="Optional service availability"
          breakdown={[
            { label: "Active", value: settings.addOns.filter((item) => item.active).length },
            { label: "Paused", value: settings.addOns.filter((item) => !item.active).length },
          ]}
        />

        <form onSubmit={save} className="space-y-6">
          {/* Opening film scene */}
          <section className={sectionClass} aria-labelledby="hero-heading">
            <h2
              id="hero-heading"
              className="flex items-center gap-2 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
            >
              <Info
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              Opening film scene
            </h2>
            <p className="mt-1 text-sm text-[var(--st-muted-ink)]">
              These fields update the small scene title and description beside
              the fixed STILL headline. They do not replace the main homepage
              headline.
            </p>
            <div className="mt-5 grid gap-4">
              <label className={labelClass}>
                <span className={labelSpanClass}>Opening scene title</span>
                <input
                  className={inputClass}
                  required
                  maxLength={100}
                  value={settings.heroTitle}
                  onChange={(e) => update("heroTitle", e.target.value)}
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>
                  Opening scene description
                </span>
                <textarea
                  className={inputClass}
                  rows={3}
                  maxLength={240}
                  value={settings.heroDescription}
                  onChange={(e) => update("heroDescription", e.target.value)}
                />
              </label>
            </div>
          </section>

          {/* Property profile & contact */}
          <section className={sectionClass} aria-labelledby="profile-heading">
            <h2
              id="profile-heading"
              className="flex items-center gap-2 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
            >
              <Building2
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              Property profile &amp; contact
            </h2>
            <p className="mt-1 text-sm text-[var(--st-muted-ink)]">
              These details are shown in the public-site footer and contact
              area.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                <span className={labelSpanClass}>Property name</span>
                <input
                  className={inputClass}
                  maxLength={80}
                  required
                  value={settings.propertyName}
                  onChange={(e) => update("propertyName", e.target.value)}
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>Tagline</span>
                <input
                  className={inputClass}
                  maxLength={140}
                  value={settings.tagline}
                  onChange={(e) => update("tagline", e.target.value)}
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>Contact email</span>
                <input
                  className={inputClass}
                  type="email"
                  maxLength={254}
                  value={settings.contactEmail}
                  onChange={(e) => update("contactEmail", e.target.value)}
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>Contact phone</span>
                <input
                  className={inputClass}
                  maxLength={50}
                  value={settings.contactPhone}
                  onChange={(e) => update("contactPhone", e.target.value)}
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>Facebook profile URL</span>
                <input
                  className={inputClass}
                  type="url"
                  maxLength={500}
                  value={settings.facebookUrl}
                  onChange={(e) => update("facebookUrl", e.target.value)}
                  placeholder="https://facebook.com/your-property"
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>Instagram profile URL</span>
                <input
                  className={inputClass}
                  type="url"
                  maxLength={500}
                  value={settings.instagramUrl}
                  onChange={(e) => update("instagramUrl", e.target.value)}
                  placeholder="https://instagram.com/your-property"
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>X profile URL</span>
                <input
                  className={inputClass}
                  type="url"
                  maxLength={500}
                  value={settings.xUrl}
                  onChange={(e) => update("xUrl", e.target.value)}
                  placeholder="https://x.com/your-property"
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                <span className={labelSpanClass}>Property description</span>
                <textarea
                  className={inputClass}
                  rows={3}
                  maxLength={500}
                  value={settings.description}
                  onChange={(e) => update("description", e.target.value)}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                <span className={labelSpanClass}>Address</span>
                <input
                  className={inputClass}
                  maxLength={240}
                  value={settings.address}
                  onChange={(e) => update("address", e.target.value)}
                />
              </label>
            </div>
          </section>

          {/* About page content */}
          <section className={sectionClass} aria-labelledby="about-heading">
            <h2
              id="about-heading"
              className="flex items-center gap-2 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
            >
              <FileText
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              About page content
            </h2>
            <p className="mt-1 text-sm text-[var(--st-muted-ink)]">
              Manage the introduction and timeline shown on the public About
              page.
            </p>

            <div className="mt-5 space-y-4">
              <label className={labelClass}>
                <span className={labelSpanClass}>About heading</span>
                <input
                  className={inputClass}
                  maxLength={100}
                  value={settings.aboutTitle}
                  onChange={(e) => update("aboutTitle", e.target.value)}
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>About introduction</span>
                <textarea
                  className={inputClass}
                  rows={4}
                  maxLength={1200}
                  value={settings.aboutIntroduction}
                  onChange={(e) =>
                    update("aboutIntroduction", e.target.value)
                  }
                />
              </label>

              <div className="flex items-center justify-between gap-3 pt-2">
                <span className={labelSpanClass}>Journey timeline</span>
                <button
                  type="button"
                  disabled={settings.aboutMilestones.length >= 15}
                  onClick={() =>
                    update("aboutMilestones", [
                      ...settings.aboutMilestones,
                      { year: String(new Date().getFullYear()), event: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-40"
                >
                  <Plus size={12} aria-hidden="true" />
                  Add milestone
                </button>
              </div>

              {settings.aboutMilestones.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--st-line)] p-6 text-center text-sm text-[var(--st-muted-ink)]">
                  No milestones yet.
                </p>
              ) : (
                <ul className="space-y-3" role="list">
                  {settings.aboutMilestones.map((item, index) => (
                    <li
                      key={index}
                      className="grid gap-3 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-3 sm:grid-cols-[120px_1fr_auto] sm:items-center"
                    >
                      <label className="sr-only" htmlFor={`milestone-year-${index}`}>
                        Milestone year
                      </label>
                      <input
                        id={`milestone-year-${index}`}
                        className={inputClass}
                        maxLength={12}
                        placeholder="Year"
                        value={item.year}
                        onChange={(e) =>
                          update(
                            "aboutMilestones",
                            settings.aboutMilestones.map((m, i) =>
                              i === index
                                ? { ...m, year: e.target.value }
                                : m
                            )
                          )
                        }
                      />
                      <label className="sr-only" htmlFor={`milestone-event-${index}`}>
                        Milestone description
                      </label>
                      <input
                        id={`milestone-event-${index}`}
                        className={inputClass}
                        maxLength={240}
                        placeholder="Event description"
                        value={item.event}
                        onChange={(e) =>
                          update(
                            "aboutMilestones",
                            settings.aboutMilestones.map((m, i) =>
                              i === index
                                ? { ...m, event: e.target.value }
                                : m
                            )
                          )
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            "aboutMilestones",
                            settings.aboutMilestones.filter(
                              (_, i) => i !== index
                            )
                          )
                        }
                        aria-label={`Remove milestone ${index + 1}`}
                        className="grid h-9 w-9 place-items-center justify-self-end rounded-full text-[var(--st-coral-ink)] transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)]"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Pricing & tax */}
          <section className={sectionClass} aria-labelledby="pricing-heading">
            <h2
              id="pricing-heading"
              className="flex items-center gap-2 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
            >
              <Calculator
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              Pricing &amp; tax
            </h2>
            <p className="mt-1 text-sm text-[var(--st-muted-ink)]">
              The server recalculates every reservation using these values.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                <span className={labelSpanClass}>Tax / fee rate (%)</span>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={settings.taxRate}
                  onChange={(e) =>
                    update("taxRate", Number(e.target.value))
                  }
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>Currency (ISO 4217)</span>
                <input
                  className={inputClass}
                  maxLength={3}
                  value={settings.currency}
                  onChange={(e) =>
                    update("currency", e.target.value.toUpperCase())
                  }
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                <span className={labelSpanClass}>
                  Property time zone (IANA)
                </span>
                <input
                  className={inputClass}
                  maxLength={80}
                  value={settings.timezone}
                  onChange={(e) => update("timezone", e.target.value)}
                  placeholder="e.g. Indian/Mauritius"
                />
              </label>
            </div>
          </section>

          {/* Arrival & cancellation */}
          <section className={sectionClass} aria-labelledby="arrival-heading">
            <h2
              id="arrival-heading"
              className="flex items-center gap-2 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
            >
              <Clock
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              Arrival &amp; cancellation
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                <span className={labelSpanClass}>Check-in time</span>
                <input
                  className={inputClass}
                  type="time"
                  value={settings.checkInTime}
                  onChange={(e) => update("checkInTime", e.target.value)}
                />
              </label>
              <label className={labelClass}>
                <span className={labelSpanClass}>Check-out time</span>
                <input
                  className={inputClass}
                  type="time"
                  value={settings.checkOutTime}
                  onChange={(e) => update("checkOutTime", e.target.value)}
                />
              </label>
            </div>
            <label className={`${labelClass} mt-4`}>
              <span className={labelSpanClass}>Arrival instructions</span>
              <textarea
                className={inputClass}
                rows={4}
                maxLength={2000}
                value={settings.arrivalInstructions}
                onChange={(e) =>
                  update("arrivalInstructions", e.target.value)
                }
                placeholder="Parking, reception, access code hand-off, directions and contact details…"
              />
            </label>
            <label className={`${labelClass} mt-4`}>
              <span className={labelSpanClass}>Cancellation policy</span>
              <textarea
                className={inputClass}
                rows={3}
                maxLength={1000}
                value={settings.cancellationPolicy}
                onChange={(e) =>
                  update("cancellationPolicy", e.target.value)
                }
              />
            </label>
          </section>

          {/* Add-ons */}
          <section className={sectionClass} aria-labelledby="addons-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="addons-heading"
                  className="flex items-center gap-2 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
                >
                  <Package
                    size={16}
                    className="text-[var(--st-coral-ink)]"
                    aria-hidden="true"
                  />
                  Optional add-on services
                </h2>
                <p className="mt-1 text-sm text-[var(--st-muted-ink)]">
                  Breakfast, airport transfer, parking or other paid extras.
                </p>
              </div>
              <button
                type="button"
                onClick={addAddOn}
                disabled={settings.addOns.length >= 20}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-40"
              >
                <Plus size={14} aria-hidden="true" />
                Add service
              </button>
            </div>

            {settings.addOns.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed border-[var(--st-line)] p-8 text-center text-sm text-[var(--st-muted-ink)]">
                No add-on services configured yet.
              </p>
            ) : (
              <ul className="mt-5 space-y-4" role="list">
                {settings.addOns.map((item, index) => (
                  <li
                    key={item.id}
                    className="grid gap-3 rounded-2xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-4 sm:grid-cols-2"
                  >
                    <label className={labelClass}>
                      <span className={labelSpanClass}>Service name</span>
                      <input
                        className={inputClass}
                        maxLength={80}
                        value={item.name}
                        onChange={(e) =>
                          updateAddOn(index, { name: e.target.value })
                        }
                      />
                    </label>
                    <label className={labelClass}>
                      <span className={labelSpanClass}>Price</span>
                      <input
                        className={inputClass}
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.price}
                        onChange={(e) =>
                          updateAddOn(index, {
                            price: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label className={`${labelClass} sm:col-span-2`}>
                      <span className={labelSpanClass}>Description</span>
                      <input
                        className={inputClass}
                        maxLength={240}
                        value={item.description}
                        onChange={(e) =>
                          updateAddOn(index, { description: e.target.value })
                        }
                      />
                    </label>
                    <label className={`${labelClass} sm:col-span-2`}>
                      <span className={labelSpanClass}>Pricing rule</span>
                      <select
                        className={inputClass}
                        value={item.pricingType}
                        onChange={(e) =>
                          updateAddOn(index, {
                            pricingType: e.target
                              .value as AddOn["pricingType"],
                          })
                        }
                      >
                        <option value="per_booking">Per booking</option>
                        <option value="per_night">Per night</option>
                        <option value="per_guest_per_night">
                          Per guest / night
                        </option>
                      </select>
                    </label>

                    <div className="flex items-center justify-between gap-3 sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--st-forest-ink)]">
                        <input
                          type="checkbox"
                          checked={item.active}
                          onChange={(e) =>
                            updateAddOn(index, { active: e.target.checked })
                          }
                          className="h-4 w-4 rounded border-[var(--st-line)] accent-[var(--st-forest-ink)]"
                        />
                        Available at checkout
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            "addOns",
                            settings.addOns.filter((_, i) => i !== index)
                          )
                        }
                        aria-label={`Remove ${item.name || "add-on"}`}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--st-coral-ink)] transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)]"
                      >
                        <Trash2 size={12} aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || !settingsLoaded}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--st-action-primary-bg)] px-6 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:opacity-50"
            >
              <Save size={16} aria-hidden="true" />
              {saving ? "Saving…" : "Save property settings"}
            </button>
          </div>
        </form>
      </div>
    </DashboardEntryAnimation>
      )}
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Property settings page
   ========================================================================== */

.page[data-sola-screen="admin-settings"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-settings"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-settings"] button,
.page[data-sola-screen="admin-settings"] input,
.page[data-sola-screen="admin-settings"] select,
.page[data-sola-screen="admin-settings"] textarea {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-settings"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-settings"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-settings: migrated page-specific rules from legacy global layers. */
.admin-theme .admin-route[data-sola-screen=admin-settings] form{max-width:1120px}
.admin-theme .admin-route[data-sola-screen=admin-settings] form>section{scroll-margin-top:90px}
.admin-theme [data-admin-route="/admin/settings"] form{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.admin-theme [data-admin-route="/admin/settings"] form>section{padding:clamp(18px,2vw,28px)!important}
@media(max-width:767px){.admin-theme [data-admin-route="/admin/settings"] form{grid-template-columns:minmax(0,1fr)}}
`}</style>
    </>
  );
}