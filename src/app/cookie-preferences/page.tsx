"use client";
import { useEffect, useState } from "react";
export default function CookiePreferencesPage() {
  const [saved, setSaved] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  useEffect(() => { setAnalytics(document.cookie.split("; ").some((item) => item === "analytics_consent=accepted")); }, []);
  function save() { try { document.cookie = `analytics_consent=${analytics ? "accepted" : "rejected"}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`; window.dispatchEvent(new Event("analytics-consent-change")); setSaved(true); } catch { setSaved(false); } }
  return <article className="cookie-preferences-page"><p className="text-sm font-semibold uppercase tracking-widest text-teal-700">Privacy controls</p><h1 className="mt-3 text-4xl font-bold text-slate-900">Cookie preferences</h1><p className="mt-4 leading-7 text-slate-600">Choose whether optional analytics cookies may be used. Essential application cookies required for sign-in and security cannot be disabled here.</p><label className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5"><input type="checkbox" checked={analytics} onChange={e=>setAnalytics(e.target.checked)} className="mt-1 h-4 w-4 accent-teal-700"/><span><strong className="block text-slate-900">Optional analytics</strong><span className="mt-1 block text-sm text-slate-600">Allow analytics measurement to help understand website usage.</span></span></label><button onClick={save} className="mt-6 rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800">Save preferences</button>{saved&&<p role="status" className="mt-3 text-sm text-teal-700">Your preference has been saved in this browser.</p>}</article>;
}
