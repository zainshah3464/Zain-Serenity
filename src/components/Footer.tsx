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

function GitHubIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.418-1.305.762-1.604-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z"/>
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

      <div className="footer-grid wrap max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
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

        {/* Quick Links */}
        <motion.div custom={1} variants={columnVariants}>
          <h5 className="font-semibold text-gray-800 mb-3">Explore</h5>
          <ul className="footer-links space-y-2 text-sm">
            {[
              { href: "/rooms", label: "Rooms & Suites" },
              { href: "/gallery", label: "Gallery" },
              { href: "/about", label: "Our Story" },
              { href: "/contact", label: "Contact" },
              { href: "/privacy", label: "Privacy" },
              { href: "/terms", label: "Terms" },
              { href: "/cookie-preferences", label: "Cookie preferences" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="relative inline-block text-gray-600 hover:text-teal-600 transition group"
                >
                  {link.label}
                  <motion.span
                    className="absolute left-0 bottom-0 h-[1px] bg-teal-500 w-0 group-hover:w-full transition-all duration-300"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Contact */}
        <motion.div custom={2} variants={columnVariants}>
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
        <motion.div custom={3} variants={columnVariants}>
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
          <div className="footer-credit">
            <span>Designed &amp; built by</span>
            <a href="https://github.com/ceylivo" target="_blank" rel="noopener noreferrer" className="footer-studio">Ceylivo Studio</a>
            <div className="flex items-center gap-2 ml-2">
              {[
                { icon: GitHubIcon, href: "https://github.com/ceylivo", label: "GitHub" },
                { icon: Mail, href: "mailto:hello.ceylivo@gmail.com", label: "Email" },
              ].map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target={label !== "Email" ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-teal-600 transition p-1"
                  whileHover={{ scale: 1.2, y: -1 }}
                  whileTap={{ scale: 0.9 }}
                  title={label}
                >
                  <Icon size={16} />
                </motion.a>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.footer>
      )}
      <style jsx global>{`.still-footer{ background:var(--st-deep-forest)!important;color:#F0F0E7!important;border-top:0!important;padding-bottom:0; }
.still-footer-rule{ height:2px;width:100%;background:linear-gradient(90deg,var(--st-volt-citron) 0 18%,rgba(217,251,98,.16) 18% 100%); }
.still-footer-logo{ width:min(100%,220px);height:auto;display:block; }
.still-footer-kicker{ color:var(--st-volt-citron)!important;font:10px/1.5 var(--st-mono)!important;letter-spacing:.2em; }
.still-footer :where(h5){ color:#F0F0E7!important;letter-spacing:.01em; }
.still-footer :where(p,li,a){ color:#C0C9BC; }
.still-footer a:hover{ color:var(--st-volt-citron)!important; }
.still-footer .border-t{ border-color:rgba(240,240,231,.15)!important; }
.still-footer .text-gray-800,.still-footer .text-gray-700{ color:#F0F0E7!important; }
.still-footer .text-gray-600,.still-footer .text-gray-500{ color:#C0C9BC!important; }
.still-footer .text-teal-600,.still-footer .text-teal-700{ color:var(--st-volt-citron)!important; }
.still-footer .bg-teal-600,.still-footer .bg-teal-700{ background:var(--st-volt-citron)!important;color:#17211B!important; }
.still-footer .still-newsletter-input{ background:#1B261F!important;border-color:rgba(240,240,231,.18)!important;color:#F0F0E7!important; }
.still-footer .still-newsletter-submit{ background:var(--st-volt-citron)!important;color:#17211B!important; }
.still-demo-disclosure{ margin-top:18px;color:rgba(240,240,231,.56)!important;font:9px/1.7 var(--st-mono)!important;letter-spacing:.04em;max-width:340px; }
.footer-grid{display:grid;grid-template-columns:1.45fr .7fr .9fr 1fr;gap:40px;padding-bottom:55px}
.footer-links{display:grid;gap:11px}
.footer-links a{font-size:12px;color:var(--paper);opacity:.78}
.footer-links a:hover{color:var(--volt);opacity:1}
.footer-bottom{border-top:1px solid rgba(168,178,164,.2);padding-top:22px;display:flex;justify-content:space-between;gap:20px;color:#A8B2A4;font:9px var(--mono);letter-spacing:.07em;text-transform:uppercase}
.footer .newsletter{display:flex;border-bottom:1px solid rgba(241,239,230,.38);padding:10px 0;margin-top:10px}
.footer .newsletter input{background:none;border:0;outline:0;color:var(--paper);width:100%;font-size:12px}
.footer .newsletter button{border:0;background:none;color:var(--volt);font-weight:700}
@media(max-width:1150px){.footer-grid{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.footer-grid{grid-template-columns:1fr 1fr;gap:28px 20px}
.footer-bottom{display:block;line-height:2.2}}
@media(max-width:980px){.still-footer .max-w-7xl{grid-template-columns:1.2fr 1fr;gap:28px}}
@media(max-width:767px){.still-footer{padding-top:58px!important}
.still-footer .max-w-7xl{width:calc(100% - 36px);grid-template-columns:1fr 1fr;gap:26px 18px}
.still-footer .max-w-7xl>div:first-child{grid-column:1/-1}
.still-footer>div:last-child>div{width:calc(100% - 36px);flex-direction:column;align-items:flex-start}}
@media(max-width:480px){.still-footer .max-w-7xl{grid-template-columns:1fr}
.still-footer .max-w-7xl>div:first-child{grid-column:auto}}
@media print{body:has(.booking-voucher) .still-footer{display:none!important}}
.still-footer-contact-list{ min-width:0; }
.still-footer-contact-link{ min-width:0; color:rgba(240,240,231,.72)!important; font-size:11px; line-height:1.65; overflow-wrap:anywhere; }
.still-footer-contact-link:hover{ color:var(--st-volt-citron)!important; }
.still-footer-contact-link svg{ flex:none; color:var(--st-volt-citron)!important; }
.still-footer-contact-link span{ min-width:0; }
.still-footer.footer{ background:var(--deep)!important; color:var(--paper)!important; padding:76px 0 26px; }
.still-footer.footer .footer-grid{ width:min(var(--max,1440px),calc(100% - 64px)); padding-top:0; padding-bottom:55px; }
.still-footer.footer h5{ margin:5px 0 18px; color:var(--moss)!important; font:10px var(--mono); letter-spacing:.15em; text-transform:uppercase; }
.still-footer.footer .footer-links{ display:grid; gap:11px; }
.still-footer.footer .footer-links a{ color:var(--paper)!important; opacity:.78; font-size:12px; }
.still-footer.footer .footer-links a:hover{ color:var(--volt)!important; opacity:1; }
.still-footer.footer .footer-bottom{ border-color:rgba(168,178,164,.2)!important; color:var(--moss)!important; }
.still-footer.footer .footer-bottom > div{ width:min(var(--max,1440px),calc(100% - 64px)); margin-inline:auto; }
.still-footer.footer :where(.text-gray-500,.text-gray-600,.text-gray-400){ color:var(--moss)!important; }
.still-footer.footer :where(.text-gray-800){ color:var(--paper)!important; }
.still-footer.footer :where(.text-teal-600,.text-teal-700,.text-teal-800){ color:var(--coral)!important; }
.still-footer.footer .newsletter{ display:flex; flex-wrap:wrap; border-bottom:1px solid rgba(241,239,230,.38); padding:10px 0; margin-top:10px; }
.still-footer.footer .newsletter input{ flex:1 1 150px; min-width:0; border:0!important; border-radius:0!important; background:transparent!important; color:var(--paper)!important; box-shadow:none!important; }
.still-footer.footer .newsletter input::placeholder{ color:var(--moss)!important; }
.still-footer.footer .newsletter button{ min-height:38px; color:var(--forest)!important; background:var(--volt)!important; border:1px solid var(--volt)!important; border-radius:999px!important; }
.still-footer.footer .newsletter button:hover{ color:var(--volt)!important; background:var(--forest)!important; border-color:var(--forest)!important; }
.still-footer.footer .newsletter label{ color:var(--moss)!important; }
@media(max-width:767px){.still-footer.footer .footer-grid,.still-footer.footer .footer-bottom > div{ width:calc(100% - 36px); }
.still-footer.footer .footer-grid{ grid-template-columns:1fr 1fr; gap:30px 22px; }}
@media(max-width:480px){.still-footer.footer .footer-grid{ grid-template-columns:1fr; gap:26px; }}
.still-footer.footer{background:var(--deep)!important;color:var(--paper)!important;padding:clamp(48px,6vw,78px) 0 24px}
.still-footer .footer-grid{width:min(var(--max,1440px),calc(100% - 64px));padding:0 0 48px;grid-template-columns:minmax(220px,1.35fr) repeat(3,minmax(0,1fr));gap:clamp(22px,3.6vw,48px)}
.still-footer .footer-grid>*{min-width:0}
.still-footer .footer-grid h5{color:var(--moss)!important;font:9px var(--mono);letter-spacing:.16em;text-transform:uppercase}
.still-footer .footer-grid :where(.text-gray-500,.text-gray-600,.text-gray-400){color:var(--moss)!important}
.still-footer .footer-grid .text-gray-800{color:var(--paper)!important}
.still-footer .footer-links a{color:var(--paper)!important;opacity:.78}
.still-footer .footer-links a:hover{color:var(--volt)!important;opacity:1}
.still-footer .footer-bottom{border-color:rgba(168,178,164,.2)!important;color:var(--moss)!important}
.still-footer .footer-bottom>div{width:min(var(--max,1440px),calc(100% - 64px));margin-inline:auto}
.still-footer .newsletter{display:flex;flex-wrap:wrap;gap:9px;border-bottom:1px solid rgba(241,239,230,.35);padding:8px 0}
.still-footer .newsletter input{min-width:0;flex:1 1 140px;background:transparent!important;color:var(--paper)!important;border:0!important;box-shadow:none!important}
.still-footer .newsletter input::placeholder{color:var(--moss)!important}
.still-footer .newsletter label{color:var(--moss)!important}
@media(max-width:767px){.still-footer .footer-grid{width:calc(100% - 36px);grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 18px}
.still-footer .footer-grid>:first-child{grid-column:1/-1}
.still-footer .footer-bottom>div{width:calc(100% - 36px)}}
@media(max-width:480px){.still-footer .footer-grid{grid-template-columns:minmax(0,1fr)}
.still-footer .footer-grid>:first-child{grid-column:auto}}
:where(.btn--volt,.still-booking-submit,.still-about-primary-link,.still-newsletter-submit,.still-rooms-date-search button[type=submit],.still-search-panel button[type=submit]){background:var(--volt,#D9FB62)!important;background-image:none!important;color:var(--forest,#17211B)!important;border:1px solid var(--volt,#D9FB62)!important;font-weight:700;box-shadow:none}
:where(.btn--volt,.still-booking-submit,.still-about-primary-link,.still-newsletter-submit,.still-rooms-date-search button[type=submit],.still-search-panel button[type=submit]):hover{background:var(--volt,#D9FB62)!important;color:var(--forest,#17211B)!important;border-color:var(--volt,#D9FB62)!important;filter:brightness(.96)}
.still-footer.footer{width:100%;max-width:100%;overflow:hidden;background:#0E1510!important;color:#F1EFE6!important}
.still-footer .footer-grid{width:calc(100% - (var(--st-ux-gutter)*2))!important;max-width:2200px!important;margin-inline:auto;display:grid!important;grid-template-columns:minmax(240px,1.4fr) repeat(3,minmax(160px,1fr))!important;gap:clamp(22px,3vw,52px)!important;padding-block:clamp(38px,5vw,68px)!important}
.still-footer .footer-grid>*{min-width:0}
.still-footer :where(h5){color:#D9FB62!important;font-size:10px;letter-spacing:.14em}
.still-footer :where(p,li,a,small,label){color:#CBD2C8}
.still-footer :where(.text-gray-600,.text-gray-500,.text-gray-400){color:#B6C0B3!important}
.still-footer .footer-links a{display:inline-flex;align-items:center;min-height:30px}
.still-footer .still-footer-contact-list{display:grid;gap:12px}
.still-footer .still-footer-contact-link{align-items:flex-start;min-width:0;line-height:1.6}
.still-footer .newsletter{align-items:stretch}
.still-footer .newsletter input{min-height:46px;min-width:0;background:rgba(241,239,230,.08)!important;border:1px solid rgba(241,239,230,.26)!important;color:#F1EFE6!important}
.still-footer .newsletter input::placeholder{color:#A8B2A4!important}
.still-footer .newsletter button{min-width:46px;min-height:46px}
.still-footer .footer-bottom{border-color:rgba(241,239,230,.16)!important;padding:20px var(--st-ux-gutter)!important;background:#0A100C}
.still-footer .footer-bottom>div{width:100%;max-width:2200px!important;margin-inline:auto;display:flex;align-items:center;justify-content:space-between;gap:18px}
.still-footer .footer-bottom p{margin:0;line-height:1.6}
.still-footer .footer-credit{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;color:#B6C0B3!important;text-align:center}
.still-footer .footer-credit .footer-author{color:#F1EFE6!important;font-weight:700}
.still-footer .footer-credit .footer-studio{color:#D9FB62!important;font-weight:700}
.still-footer .footer-credit .footer-credit-separator{color:#829083}
@media(max-width:767px){.still-footer .footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:26px 18px!important}
.still-footer .footer-grid>:first-child,.still-footer .footer-grid>:last-child{grid-column:1/-1}
.still-footer .footer-bottom>div{flex-direction:column;text-align:center}
.still-footer .footer-credit{flex-wrap:wrap}}
@media(max-width:420px){.still-footer .footer-grid{grid-template-columns:minmax(0,1fr)!important}
.still-footer .footer-grid>:first-child,.still-footer .footer-grid>:last-child{grid-column:auto}
.still-footer .footer-bottom{padding:18px 12px!important}}
.still-footer .footer-grid,.still-footer .footer-bottom>div{ max-width:none !important; }
.still-footer .footer-grid{ grid-template-columns:minmax(260px,1.4fr) repeat(3,minmax(180px,1fr)) !important; }
.still-footer{overflow:clip!important}
.still-footer .footer-grid{grid-template-columns:minmax(0,1.35fr) repeat(3,minmax(0,1fr))!important;gap:clamp(18px,2.5vw,38px)!important}
.still-footer .footer-grid>*{min-width:0;max-width:100%}
.still-footer .footer-grid :where(p,a,li,small,span){overflow-wrap:anywhere}
.still-footer .still-footer-logo{max-width:min(100%,190px);height:auto}
.still-footer .newsletter{display:grid!important;grid-template-columns:minmax(0,1fr) 46px;align-items:start}
.still-footer .newsletter input{width:100%;min-width:0}
.still-footer .newsletter button{width:46px;min-width:46px}
.still-footer .footer-bottom>div{min-width:0;flex-wrap:wrap}
.still-footer .footer-bottom p{max-width:100%;overflow-wrap:anywhere}
.still-footer .footer-credit{max-width:100%;line-height:1.7}
.still-footer .footer-credit .footer-author,.still-footer .footer-credit .footer-studio{white-space:normal}
@media(max-width:767px){.still-footer .footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:24px 16px!important;padding-block:32px!important}
.still-footer .footer-grid>:first-child,.still-footer .footer-grid>:last-child{grid-column:1/-1}
.still-footer .footer-bottom{padding:18px 14px!important}
.still-footer .footer-bottom>div{flex-direction:column;align-items:center;text-align:center;gap:12px}
.still-footer .footer-credit{justify-content:center}}
@media(max-width:420px){.still-footer .footer-grid{grid-template-columns:minmax(0,1fr)!important}
.still-footer .footer-grid>:first-child,.still-footer .footer-grid>:last-child{grid-column:auto}}


.footer{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}