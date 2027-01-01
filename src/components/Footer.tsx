"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, useInView, Variants } from "framer-motion"; // ✅ Variants import karo
import { useRef } from "react";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";
// ---------- Custom SVG Icons (unchanged) ----------
function FacebookIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function InstagramIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

function TwitterIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}


export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  const [property, setProperty] = useState({ propertyName: "Zain’s Serenity", tagline: "Rooms, reservations and guest information, in one place.", description: "Explore room options, plan your dates and contact the property team through one connected guest journey.", address: "", contactPhone: "", contactEmail: "", facebookUrl: "", instagramUrl: "", xUrl: "" });
  useEffect(() => { const controller = new AbortController(); fetch("/api/property-settings", { cache: "no-store", signal: controller.signal }).then((response) => response.ok ? response.json() : null).then((data) => { if (data) setProperty((current) => ({ ...current, ...data })); }).catch(() => undefined); return () => controller.abort(); }, []);
  const socialLinks = [
    { icon: FacebookIcon, href: property.facebookUrl, label: "Facebook" },
    { icon: InstagramIcon, href: property.instagramUrl, label: "Instagram" },
    { icon: TwitterIcon, href: property.xUrl, label: "X" },
  ].filter((item) => typeof item.href === "string" && /^https:\/\//i.test(item.href));
  const footerRef = useRef<HTMLElement>(null);
  const isInView = useInView(footerRef, { once: true, margin: "-50px" });

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterBusy) return;
    setNewsletterBusy(true);
    setNewsletterMessage("");
    try {
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, consent: newsletterConsent }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to subscribe right now.");
      setSubscribed(true);
      trackAnalyticsEvent("newsletter_subscribed", { source: "footer" });
      setNewsletterMessage(data.message || "You are subscribed.");
      setEmail("");
      setNewsletterConsent(false);
    } catch (error) {
      setSubscribed(false);
      setNewsletterMessage(error instanceof Error ? error.message : "Unable to subscribe right now.");
    } finally { setNewsletterBusy(false); }
  };

  // ✅ Staggered fade‑in for columns – ab type-safe hai
  const columnVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
    }),
  };

  return (
    <>
      {(
    <motion.footer
      ref={footerRef}
      className={`footer min-w-0 isolate still-footer footer relative mt-auto overflow-hidden`}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
    >
      <div className="still-footer-rule" aria-hidden="true" />

      <div className="footer-grid wrap max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Brand */}
        <motion.div custom={0} variants={columnVariants}>
          <Image src="/brand/still-horizontal-reverse.svg" alt="Zain's Serenity — Hospitality / Stays" width={220} height={64} priority={false} className="still-footer-logo mb-5 h-auto w-[180px]" />
          <p className="still-footer-kicker">STAY · RELAX · ENJOY</p>
          <p className="still-demo-disclosure">Portfolio showcase · Property profile, imagery and sample content are illustrative until replaced with verified details.</p>
          <p className="text-gray-600 text-sm leading-relaxed">
            {property.description}
          </p>
          <p className="text-gray-500 text-xs mt-3 italic">
            {property.tagline}
          </p>
        </motion.div>

        {/* Quick links */}
        <motion.div className="footer-link-column" custom={1} variants={columnVariants}>
          <h5 className="font-semibold text-gray-800 mb-3">Quick Links</h5>
          <ul className="footer-links space-y-2 text-sm">
            {[
              { href: "/", label: "Home" },
              { href: "/rooms", label: "Rooms" },
              { href: "/about", label: "Our Story" },
              { href: "/gallery", label: "Gallery" },
              { href: "/contact", label: "Contact" },
              { href: "/my-bookings", label: "My Bookings" },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="footer-link">
                  {link.label}
                  <motion.span aria-hidden="true" className="footer-link-underline" />
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Legal links */}
        <motion.div className="footer-link-column" custom={2} variants={columnVariants}>
          <h5 className="font-semibold text-gray-800 mb-3">Legal</h5>
          <ul className="footer-links space-y-2 text-sm">
            {[
              { href: "/privacy", label: "Privacy Policy" },
              { href: "/terms", label: "Terms and Conditions" },
              { href: "/cookie-preferences", label: "Cookie Policy" },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="footer-link">
                  {link.label}
                  <motion.span aria-hidden="true" className="footer-link-underline" />
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Contact */}
        <motion.div className="footer-contact-column" custom={3} variants={columnVariants}>
          <h5 className="font-semibold text-gray-800 mb-3">Reach Us</h5>
          <div className="still-footer-contact-list space-y-3 text-sm text-gray-600">
            {property.address?.trim() && (
              <motion.a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address)}`}
                target="_blank"
                rel="noreferrer"
                className="still-footer-contact-link flex items-center gap-2 transition"
                whileHover={{ x: 4 }}
              >
                <MapPin size={16} aria-hidden="true" /> <span>{property.address}</span>
              </motion.a>
            )}
            {property.contactPhone?.trim() && (
              <motion.a
                href={`tel:${property.contactPhone.replace(/[^0-9+]/g, "")}`}
                className="still-footer-contact-link flex items-center gap-2 transition"
                whileHover={{ x: 4 }}
              >
                <Phone size={16} aria-hidden="true" /> <span>{property.contactPhone}</span>
              </motion.a>
            )}
            {property.contactEmail?.trim() && (
              <motion.a
                href={`mailto:${property.contactEmail}`}
                className="still-footer-contact-link flex items-center gap-2 transition"
                whileHover={{ x: 4 }}
              >
                <Mail size={16} aria-hidden="true" /> <span>{property.contactEmail}</span>
              </motion.a>
            )}
          </div>
        </motion.div>

        {/* Newsletter & Social */}
        <motion.div className="footer-newsletter-column" custom={4} variants={columnVariants}>
          <h5 className="font-semibold text-gray-800 mb-3">Stay Updated</h5>
          <form onSubmit={handleNewsletter} className="newsletter flex flex-wrap gap-2 mb-4">
            <input
              type="email"
              required
              placeholder="Your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-w-0 flex-1 bg-white/60 backdrop-blur-sm border border-white/80 rounded-xl px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-teal-500 transition-all"
            />
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              type="submit"
              className="still-newsletter-submit btn btn--volt btn--small p-2 rounded-xl transition shadow relative overflow-hidden"
            >
              {newsletterBusy ? <span className="text-xs">…</span> : <Send size={16} />}
              <motion.div
                className="absolute inset-0 bg-white/20 rounded-xl"
                initial={{ scale: 0, opacity: 0 }}
                whileTap={{ scale: 2, opacity: 0.3 }}
                transition={{ duration: 0.4 }}
              />
            </motion.button>
            <label className="w-full flex items-start gap-2 text-xs leading-5 text-gray-500">
              <input type="checkbox" required checked={newsletterConsent} onChange={(event) => setNewsletterConsent(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-teal-700" />
              <span>I agree to receive occasional property updates by email. I can unsubscribe at any time.</span>
            </label>
          </form>
          {newsletterMessage && (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
              aria-live="polite"
              className={`text-xs mb-2 ${subscribed ? "text-teal-600" : "text-rose-600"}`}
            >
              {newsletterMessage}
            </motion.p>
          )}

          {socialLinks.length > 0 && (
            <>
              <h5 className="font-semibold text-gray-800 mb-2 mt-4">Follow Us</h5>
              <div className="flex gap-3 text-teal-600">
                {socialLinks.map(({ icon: Icon, href, label }) => (
                  <motion.a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="hover:text-teal-800 transition bg-white/50 p-2 rounded-full"
                    whileHover={{ scale: 1.2, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    title={label}
                  >
                    <Icon size={18} />
                  </motion.a>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Copyright + Developer Credit */}
      <motion.div
        className="footer-bottom border-t border-white/60 py-6 px-4"
        initial={{ opacity: 0, y: 10 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p className="text-center md:text-left">
            &copy; {new Date().getFullYear()} {property.propertyName}. All rights reserved.
          </p>
          <p className="footer-credit">
            <span>Designed &amp; Developed by</span>
            <strong className="footer-author">Zain Shah</strong>
          </p>
          <a className="footer-credit-link" href="mailto:zainshahas110@gmail.com">zainshahas110@gmail.com</a>
          <a className="footer-credit-link" href="https://github.com/zainshah3464" target="_blank" rel="noreferrer">GitHub profile</a>
        </div>
      </motion.div>
    </motion.footer>
      )}
      <style jsx global>{`
.still-footer {
  width:100%;
  max-width:100%;
  min-width:0;
  overflow:clip;
  padding:clamp(46px,6vw,78px) 0 0;
  color:var(--st-warm-paper);
  background:var(--st-deep-forest);
}
.still-footer-rule {
  width:100%;
  height:2px;
  background:linear-gradient(90deg,var(--st-volt-citron) 0 18%,rgba(217,251,98,.16) 18% 100%);
}
.still-footer .footer-grid {
  display:grid;
  grid-template-columns:minmax(220px,1.4fr) repeat(4,minmax(0,1fr));
  align-items:start;
  gap:clamp(20px,2.8vw,42px);
  width:min(var(--max,1440px),calc(100% - 2 * var(--st-content-gutter,32px)));
  max-width:1440px;
  margin-inline:auto;
  padding:clamp(34px,4vw,54px) 0 clamp(40px,5vw,64px);
}
.still-footer .footer-grid>* { min-width:0; }
.still-footer .still-footer-logo { display:block; width:min(100%,190px); height:auto; }
.still-footer .still-footer-kicker {
  margin:22px 0 12px;
  color:var(--st-volt-citron);
  font:10px/1.5 var(--st-mono);
  letter-spacing:.2em;
}
.still-footer .still-demo-disclosure {
  max-width:38ch;
  margin:0 0 16px;
  color:rgba(241,239,230,.52);
  font:9px/1.7 var(--st-mono);
  letter-spacing:.035em;
}
.still-footer .footer-grid h5 {
  margin:6px 0 18px;
  color:var(--st-moss-mineral);
  font:10px/1.4 var(--st-mono);
  letter-spacing:.16em;
  text-transform:uppercase;
}
.still-footer .footer-grid p { color:rgba(241,239,230,.74); }
.still-footer .footer-links { display:grid; gap:8px; margin:0; padding:0; list-style:none; }
.still-footer .footer-link {
  position:relative;
  display:inline-flex;
  width:fit-content;
  max-width:100%;
  min-height:32px;
  align-items:center;
  color:rgba(241,239,230,.78);
  font-size:12px;
  line-height:1.55;
  transition:color .18s ease;
}
.still-footer .footer-link:hover,
.still-footer .footer-link:focus-visible { color:var(--st-volt-citron); }
.still-footer .footer-link-underline {
  position:absolute;
  right:0;
  bottom:3px;
  left:0;
  height:1px;
  transform:scaleX(0);
  transform-origin:left;
  background:var(--st-volt-citron);
  transition:transform .2s ease;
}
.still-footer .footer-link:hover .footer-link-underline,
.still-footer .footer-link:focus-visible .footer-link-underline { transform:scaleX(1); }
.still-footer .still-footer-contact-list { display:grid; gap:13px; min-width:0; }
.still-footer .still-footer-contact-link {
  display:flex;
  align-items:flex-start;
  gap:10px;
  min-width:0;
  color:rgba(241,239,230,.75);
  font-size:11px;
  line-height:1.65;
  overflow-wrap:anywhere;
  transition:color .18s ease,transform .18s ease;
}
.still-footer .still-footer-contact-link:hover { color:var(--st-volt-citron); transform:translateX(2px); }
.still-footer .still-footer-contact-link svg { flex:none; margin-top:2px; color:var(--st-volt-citron); }
.still-footer .still-footer-contact-link span { min-width:0; }
.still-footer .newsletter {
  display:grid;
  grid-template-columns:minmax(0,1fr) 44px;
  align-items:start;
  gap:10px;
  margin:8px 0 14px;
  padding:0 0 12px;
  border-bottom:1px solid rgba(241,239,230,.2);
}
.still-footer .newsletter input {
  min-width:0;
  min-height:44px;
  width:100%;
  padding:10px 12px;
  border:1px solid rgba(241,239,230,.22);
  border-radius:10px;
  background:rgba(241,239,230,.06);
  color:var(--st-warm-paper);
  font-size:12px;
}
.still-footer .newsletter input::placeholder { color:rgba(241,239,230,.48); }
.still-footer .newsletter input:focus-visible { border-color:var(--st-volt-citron); outline:2px solid rgba(217,251,98,.24); outline-offset:2px; }
.still-footer .newsletter button {
  display:grid;
  place-items:center;
  width:44px;
  height:44px;
  min-height:44px;
  border:1px solid var(--st-volt-citron);
  border-radius:50%;
  background:var(--st-volt-citron);
  color:var(--st-deep-forest);
}
.still-footer .newsletter button:hover { filter:brightness(.96); transform:translateY(-1px); }
.still-footer .newsletter label {
  grid-column:1/-1;
  display:flex;
  align-items:flex-start;
  gap:9px;
  color:rgba(241,239,230,.66);
  font-size:10px;
  line-height:1.6;
}
.still-footer .newsletter label input { width:16px; height:16px; min-height:16px; margin-top:1px; padding:0; accent-color:var(--st-volt-citron); }
.still-footer .footer-bottom {
  border-top:1px solid rgba(241,239,230,.14);
  background:rgba(0,0,0,.12);
  padding:18px var(--st-content-gutter,32px);
}
.still-footer .footer-bottom>div {
  display:flex;
  width:min(100%,1440px);
  align-items:center;
  justify-content:space-between;
  gap:18px;
  margin-inline:auto;
}
.still-footer .footer-bottom p {
  margin:0;
  color:rgba(241,239,230,.54);
  font:9px/1.7 var(--st-mono);
  letter-spacing:.1em;
  text-transform:uppercase;
}
.still-footer .footer-credit {
  display:flex;
  flex-wrap:wrap;
  justify-content:flex-end;
  align-items:baseline;
  gap:7px;
  margin:0;
  color:rgba(241,239,230,.64);
  font:10px/1.6 var(--st-mono);
  letter-spacing:.06em;
  text-align:right;
}
.still-footer .footer-credit .footer-author {
  color:var(--st-warm-paper);
  font-weight:600;
}
.still-footer .footer-credit-link{color:rgba(241,239,230,.72);font:9px/1.7 var(--st-mono);letter-spacing:.1em;text-transform:uppercase;text-decoration:underline;text-decoration-color:var(--st-volt-citron);text-underline-offset:4px}
.still-footer .footer-credit-link:hover{color:var(--st-volt-citron)}
.still-footer :where(a,button) { -webkit-tap-highlight-color:transparent; }
@media(max-width:1180px) {
  .still-footer .footer-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .still-footer .footer-grid>:first-child { grid-column:1/-1; }
}
@media(max-width:767px) {
  .still-footer { padding-top:42px; }
  .still-footer .footer-grid {
    width:calc(100% - 36px);
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:28px 20px;
    padding-block:30px 40px;
  }
  .still-footer .footer-grid>:first-child { grid-column:1/-1; }
  .still-footer .footer-bottom { padding:18px; }
  .still-footer .footer-bottom>div { flex-direction:column; text-align:center; gap:9px; }
  .still-footer .footer-credit { justify-content:center; text-align:center; }
}
@media(max-width:420px) {
  .still-footer .footer-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:24px 14px; }
  .still-footer .footer-grid>:first-child,
  .still-footer .footer-grid>:nth-child(4),
  .still-footer .footer-grid>:nth-child(5) { grid-column:1/-1; }
  .still-footer .footer-bottom p { max-width:34ch; }
}
@media(prefers-reduced-motion:reduce) {
  .still-footer :where(*,*::before,*::after) { transition-duration:.01ms!important; animation-duration:.01ms!important; }
}
`}</style>
    </>
  );
}