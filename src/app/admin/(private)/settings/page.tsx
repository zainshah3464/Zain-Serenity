"use client";
import styles from "./page.module.css";
import { useEffect, useState } from "react";
import { Plus, Save, Trash2, Settings2 } from "lucide-react";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";

type AddOn = { id: string; name: string; description: string; price: number; pricingType: "per_booking" | "per_night" | "per_guest_per_night"; active: boolean };
type Settings = { propertyName: string; tagline: string; description: string; heroTitle: string; heroDescription: string; address: string; contactPhone: string; contactEmail: string; facebookUrl: string; instagramUrl: string; xUrl: string; taxRate: number; currency: string; timezone: string; checkInTime: string; checkOutTime: string; arrivalInstructions: string; cancellationPolicy: string; aboutTitle: string; aboutIntroduction: string; aboutMilestones: { year: string; event: string }[]; addOns: AddOn[] };
const initial: Settings = { propertyName: "", tagline: "", description: "", heroTitle: "", heroDescription: "", address: "", contactPhone: "", contactEmail: "", facebookUrl: "", instagramUrl: "", xUrl: "", taxRate: 0, currency: "USD", timezone: "UTC", checkInTime: "15:00", checkOutTime: "11:00", arrivalInstructions: "", cancellationPolicy: "", aboutTitle: "", aboutIntroduction: "", aboutMilestones: [], addOns: [] };
const field = "mt-2 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-3 text-sm text-[var(--st-forest-ink)] outline-none transition focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/30";
export default function PropertySettingsPage() {
  const [settings, setSettings] = useState<Settings>(initial);
  const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [error, setError] = useState(""), [success, setSuccess] = useState("");
  useEffect(() => {
    fetch("/api/property-settings", { cache: "no-store" }).then(async (r) => { if (!r.ok) throw new Error("Unable to load property settings."); return r.json(); })
      .then((data) => { setSettings({ ...initial, ...data, addOns: Array.isArray(data.addOns) ? data.addOns : [] }); setSettingsLoaded(true); })
      .catch((e) => setError(e.message || "Unable to load property settings.")).finally(() => setLoading(false));
  }, []);
  function update<K extends keyof Settings>(key: K, value: Settings[K]) { setSettings((current) => ({ ...current, [key]: value })); }
  function updateAddOn(index: number, patch: Partial<AddOn>) { update("addOns", settings.addOns.map((item, i) => i === index ? { ...item, ...patch } : item)); }
  function addAddOn() { update("addOns", [...settings.addOns, { id: crypto.randomUUID(), name: "", description: "", price: 0, pricingType: "per_booking", active: true }]); }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!settingsLoaded) { setError("Settings have not loaded successfully. Refresh before saving to avoid overwriting property configuration."); return; }
    setSaving(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/admin/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to save settings.");
      setSettings({ ...initial, ...data, addOns: data.addOns || [] }); setSuccess("Property settings saved.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to save settings."); }
    finally { setSaving(false); }
  }
  if (loading) return <AdminPageSkeleton />;
  return <div className={`${styles.page} admin-route sola-page-settings mx-auto w-full !max-w-[1280px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-settings">
    <header className="admin-header"><p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--st-forest-ink)]">Property configuration</p><h1 className="mt-2 flex items-center gap-3 text-3xl font-normal text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]"><Settings2 className="text-[var(--st-clay-coral)]"/> Property Settings</h1><p className="mt-2 text-sm text-[var(--st-muted-ink)]">Control checkout pricing, optional services and guest arrival information for this property.</p></header>
    {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
    {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</p>}
    <form onSubmit={save} className="space-y-6">
      <section className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6">
        <h2 className="font-semibold text-[var(--st-forest-ink)]">Opening film scene</h2><p className="mt-1 text-sm text-[var(--st-muted-ink)]">These fields update the small scene title and description beside the fixed STILL headline. They do not replace the main homepage headline.</p>
        <div className="mt-5 grid gap-4">
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">Opening scene title<input className={field} required maxLength={100} value={settings.heroTitle} onChange={(e) => update("heroTitle", e.target.value)}/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">Opening scene description<textarea className={field} rows={3} maxLength={240} value={settings.heroDescription} onChange={(e) => update("heroDescription", e.target.value)}/></label>
        </div>
      </section>
      <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6">
        <h2 className="font-semibold text-[var(--st-forest-ink)]">Property profile & contact</h2><p className="mt-1 text-sm text-[var(--st-muted-ink)]">These details are shown in the public-site footer and contact area.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">Property name<input className={field} maxLength={80} required value={settings.propertyName} onChange={(e) => update("propertyName", e.target.value)}/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">Tagline<input className={field} maxLength={140} value={settings.tagline} onChange={(e) => update("tagline", e.target.value)}/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">Contact email<input className={field} type="email" maxLength={254} value={settings.contactEmail} onChange={(e) => update("contactEmail", e.target.value)}/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">Contact phone<input className={field} maxLength={50} value={settings.contactPhone} onChange={(e) => update("contactPhone", e.target.value)}/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">Facebook profile URL<input className={field} type="url" maxLength={500} value={settings.facebookUrl} onChange={(e) => update("facebookUrl", e.target.value)} placeholder="https://facebook.com/your-property"/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">Instagram profile URL<input className={field} type="url" maxLength={500} value={settings.instagramUrl} onChange={(e) => update("instagramUrl", e.target.value)} placeholder="https://instagram.com/your-property"/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)]">X profile URL<input className={field} type="url" maxLength={500} value={settings.xUrl} onChange={(e) => update("xUrl", e.target.value)} placeholder="https://x.com/your-property"/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)] sm:col-span-2">Property description<textarea className={field} rows={3} maxLength={500} value={settings.description} onChange={(e) => update("description", e.target.value)}/></label>
          <label className="text-sm font-medium text-[var(--st-forest-ink)] sm:col-span-2">Address<input className={field} maxLength={240} value={settings.address} onChange={(e) => update("address", e.target.value)}/></label>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6"><h2 className="font-semibold text-[var(--st-forest-ink)]">About page content</h2><p className="mt-1 text-sm text-[var(--st-muted-ink)]">Manage the introduction and timeline shown on the public About page.</p><div className="mt-5 space-y-4"><label className="block text-sm font-medium text-[var(--st-forest-ink)]">About heading<input className={field} maxLength={100} value={settings.aboutTitle} onChange={e=>update("aboutTitle",e.target.value)}/></label><label className="block text-sm font-medium text-[var(--st-forest-ink)]">About introduction<textarea className={field} rows={4} maxLength={1200} value={settings.aboutIntroduction} onChange={e=>update("aboutIntroduction",e.target.value)}/></label><div className="flex items-center justify-between"><span className="text-sm font-medium text-[var(--st-forest-ink)]">Journey timeline</span><button type="button" disabled={settings.aboutMilestones.length>=15} onClick={()=>update("aboutMilestones",[...settings.aboutMilestones,{year:String(new Date().getFullYear()),event:""}])} className="rounded-lg border border-[var(--st-line)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] disabled:opacity-40">Add milestone</button></div>{settings.aboutMilestones.map((item,index)=><div key={index} className="grid gap-3 rounded-xl border border-[var(--st-line)] p-3 sm:grid-cols-[120px_1fr_auto]"><input aria-label="Milestone year" className={field} maxLength={12} value={item.year} onChange={e=>update("aboutMilestones",settings.aboutMilestones.map((m,i)=>i===index?{...m,year:e.target.value}:m))}/><input aria-label="Milestone description" className={field} maxLength={240} value={item.event} onChange={e=>update("aboutMilestones",settings.aboutMilestones.map((m,i)=>i===index?{...m,event:e.target.value}:m))}/><button type="button" onClick={()=>update("aboutMilestones",settings.aboutMilestones.filter((_,i)=>i!==index))} className="text-xs font-semibold text-rose-700">Remove</button></div>)}</div></section>
      <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6"><h2 className="font-semibold text-[var(--st-forest-ink)]">Pricing & tax</h2><p className="mt-1 text-sm text-[var(--st-muted-ink)]">The server recalculates every reservation using these values.</p><div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-[var(--st-forest-ink)]">Tax / fee rate (%)<input className={field} type="number" min="0" max="100" step="0.01" value={settings.taxRate} onChange={(e) => update("taxRate", Number(e.target.value))}/></label>
        <label className="text-sm font-medium text-[var(--st-forest-ink)]">Currency (ISO 4217)<input className={field} maxLength={3} value={settings.currency} onChange={(e) => update("currency", e.target.value.toUpperCase())}/></label>
        <label className="text-sm font-medium text-[var(--st-forest-ink)]">Property time zone (IANA)<input className={field} maxLength={80} value={settings.timezone} onChange={(e) => update("timezone", e.target.value)} placeholder="e.g. Indian/Mauritius"/></label>
      </div></section>
      <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6"><h2 className="font-semibold text-[var(--st-forest-ink)]">Arrival & cancellation</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-[var(--st-forest-ink)]">Check-in time<input className={field} type="time" value={settings.checkInTime} onChange={(e) => update("checkInTime", e.target.value)}/></label>
        <label className="text-sm font-medium text-[var(--st-forest-ink)]">Check-out time<input className={field} type="time" value={settings.checkOutTime} onChange={(e) => update("checkOutTime", e.target.value)}/></label>
      </div><label className="mt-4 block text-sm font-medium text-[var(--st-forest-ink)]">Arrival instructions<textarea className={field} rows={4} maxLength={2000} value={settings.arrivalInstructions} onChange={(e) => update("arrivalInstructions", e.target.value)} placeholder="Parking, reception, access code hand-off, directions and contact details…"/></label>
      <label className="mt-4 block text-sm font-medium text-[var(--st-forest-ink)]">Cancellation policy<textarea className={field} rows={3} maxLength={1000} value={settings.cancellationPolicy} onChange={(e) => update("cancellationPolicy", e.target.value)}/></label></section>
      <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6"><div className="admin-toolbar flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-[var(--st-forest-ink)]">Optional add-on services</h2><p className="mt-1 text-sm text-[var(--st-muted-ink)]">Breakfast, airport transfer, parking or other paid extras.</p></div><button type="button" onClick={addAddOn} disabled={settings.addOns.length >= 20} className="inline-flex items-center gap-2 rounded-xl border border-[var(--st-line)] px-3 py-2 text-sm font-semibold text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)] disabled:opacity-40"><Plus size={16}/> Add service</button></div>
        <div className="mt-5 space-y-4">{settings.addOns.map((item, index) => <article key={item.id} className="grid gap-3 rounded-xl border border-[var(--st-line)] p-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-[var(--st-muted-ink)]">Service name<input className={field} maxLength={80} value={item.name} onChange={(e) => updateAddOn(index, { name: e.target.value })}/></label>
          <label className="text-xs font-semibold text-[var(--st-muted-ink)]">Price<input className={field} type="number" min="0" step="0.01" value={item.price} onChange={(e) => updateAddOn(index, { price: Number(e.target.value) })}/></label>
          <label className="text-xs font-semibold text-[var(--st-muted-ink)]">Description<input className={field} maxLength={240} value={item.description} onChange={(e) => updateAddOn(index, { description: e.target.value })}/></label>
          <label className="text-xs font-semibold text-[var(--st-muted-ink)]">Pricing rule<select className={field} value={item.pricingType} onChange={(e) => updateAddOn(index, { pricingType: e.target.value as AddOn["pricingType"] })}><option value="per_booking">Per booking</option><option value="per_night">Per night</option><option value="per_guest_per_night">Per guest / night</option></select></label>
          <div className="flex items-center justify-between sm:col-span-2"><label className="flex items-center gap-2 text-sm text-[var(--st-forest-ink)]"><input type="checkbox" checked={item.active} onChange={(e) => updateAddOn(index, { active: e.target.checked })}/> Available at checkout</label><button type="button" onClick={() => update("addOns", settings.addOns.filter((_, i) => i !== index))} className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900"><Trash2 size={14}/> Remove</button></div>
        </article>)}{settings.addOns.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-[var(--st-muted-ink)]">No add-on services configured yet.</p>}</div>
      </section>
      <div className="admin-actions flex justify-end"><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--st-forest-ink)] to-[var(--st-deep-forest)] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:opacity-50"><Save size={16}/>{saving ? "Saving…" : "Save property settings"}</button></div>
    </form>
  </div>;
}
