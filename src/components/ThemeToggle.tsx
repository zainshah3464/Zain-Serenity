"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    (document.head || document.documentElement).appendChild(meta);
  }
  meta.setAttribute("content", theme === "dark" ? "#0E1510" : "#F1EFE6");
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const userInteracted = useRef(false);
  const dark = theme === "dark";
  const ready = theme !== null;

  useEffect(() => {
    const bootstrapped = document.documentElement.dataset.theme;
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem("still-theme");
    } catch {
      stored = null;
    }
    const initial: Theme =
      bootstrapped === "dark" || bootstrapped === "light"
        ? bootstrapped
        : stored === "dark" || stored === "light"
          ? stored
          : window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";

    if (!userInteracted.current) {
      applyTheme(initial);
      setTheme(initial);
    }

    const syncTheme = (event: Event) => {
      const requested = (event as CustomEvent<Theme>).detail;
      if (requested === "dark" || requested === "light") {
        applyTheme(requested);
        setTheme(requested);
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === "still-theme" &&
        (event.newValue === "dark" || event.newValue === "light")
      ) {
        applyTheme(event.newValue);
        setTheme(event.newValue);
      }
    };

    window.addEventListener("still-theme-change", syncTheme);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("still-theme-change", syncTheme);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function toggle() {
    if (theme === null) return;
    userInteracted.current = true;
    const next: Theme = dark ? "light" : "dark";
    applyTheme(next);
    window.localStorage.setItem("still-theme", next);
    setTheme(next);
    window.dispatchEvent(
      new CustomEvent<Theme>("still-theme-change", { detail: next })
    );
  }

  return (
    <>
      <button
        type="button"
        className={"toggle min-w-0" + " still-theme-toggle " + className}
        onClick={toggle}
        disabled={!ready}
        aria-busy={!ready}
        aria-label={
          !ready
            ? "Theme control loading"
            : dark
              ? "Switch to light theme"
              : "Switch to dark theme"
        }
        aria-pressed={ready ? dark : undefined}
        data-theme-toggle
      >
        <span className="theme-sun" aria-hidden="true" />
        {ready ? (
          dark ? (
            <Sun size={13} aria-hidden="true" />
          ) : (
            <Moon size={13} aria-hidden="true" />
          )
        ) : null}
        <span>{ready ? (dark ? "Light" : "Dark") : "Theme"}</span>
      </button>
      <style jsx global>{`
        .still-theme-toggle{
          display:inline-flex; align-items:center; gap:8px; justify-content:center;
          border:1px solid var(--st-line); border-radius:999px; padding:8px 12px;
          color:var(--st-forest-ink); background:var(--st-soft-surface);
          font:10px/1 var(--st-mono); letter-spacing:.09em; text-transform:uppercase;
          transition:background .2s,border-color .2s,transform .2s;
        }
        .still-theme-toggle:disabled{opacity:.6;cursor:wait}
        .still-theme-toggle:hover{ border-color:var(--st-clay-coral); transform:translateY(-1px); }
        .still-theme-toggle .theme-sun{ width:7px;height:7px;border-radius:50%;background:var(--st-volt-citron);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-volt-citron) 24%,transparent); }
        html[data-theme="dark"] .still-theme-toggle{ background:var(--st-deep-forest-2); color:var(--st-forest-ink); border-color:var(--st-line); }
        .still-navbar .still-theme-toggle-hero{ color:#F0F0E7;background:rgba(14,21,16,.58);border-color:rgba(240,240,231,.24);backdrop-filter:blur(14px); }
        .still-navbar .still-theme-toggle-hero:hover{ border-color:var(--st-volt-citron); }
        .still-navbar .still-theme-toggle-mobile{ padding:8px 10px;gap:6px; }
        .admin-theme .still-theme-toggle{ flex-shrink:0; }
        @media(max-width:520px){.still-theme-toggle-admin{ min-width:36px;padding:8px; }
        .still-theme-toggle-admin > span:last-child{ display:none; }}
        @media(max-width:640px){.admin-theme .still-topbar [data-theme-toggle] > span:not(.theme-sun){ display:none; }
        .admin-theme .still-topbar [data-theme-toggle] .theme-sun{ display:none; }}
        @media(max-width:640px){.admin-theme .still-topbar .still-admin-theme-control > span:not(.theme-sun){ display:none; }}
        html[data-theme="dark"] .still-theme-toggle{background:#223129!important;color:#F1EFE6!important;border-color:#465449!important}
        .site-header .header-actions .still-theme-toggle{min-height:38px;white-space:nowrap}
        @media(max-width:767px){.site-header .header-actions .still-theme-toggle{min-height:38px;padding:8px 10px;font-size:9px}}
        @media(max-width:380px){.site-header .header-actions .still-theme-toggle{width:38px;min-width:38px;padding:8px;gap:0}
        .site-header .header-actions .still-theme-toggle>span:last-child{display:none}}

        .toggle{isolation:isolate;touch-action:manipulation}
      `}</style>
    </>
  );
}