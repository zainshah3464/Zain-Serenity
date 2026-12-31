"use client";

import { useEffect, useState } from "react";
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

function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dark";
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  // Keep the server render and the first browser render identical.
  // The saved/bootstrap theme is applied after hydration in the effect below.
  const [theme, setTheme] = useState<Theme>("light");
  const dark = theme === "dark";

  useEffect(() => {
    let initialTheme: Theme = "light";
    const bootstrapped = document.documentElement.dataset.theme;
    let stored: string | null = null;

    try {
      stored = window.localStorage.getItem("still-theme");
    } catch {
      stored = null;
    }

    if (isTheme(bootstrapped)) {
      initialTheme = bootstrapped;
    } else if (isTheme(stored)) {
      initialTheme = stored;
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      initialTheme = "dark";
    }

    applyTheme(initialTheme);
    setTheme(initialTheme);

    const syncTheme = (event: Event) => {
      const requested = (event as CustomEvent<Theme>).detail;
      if (!isTheme(requested)) return;
      applyTheme(requested);
      setTheme(requested);
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key !== "still-theme" || !isTheme(event.newValue)) return;
      applyTheme(event.newValue);
      setTheme(event.newValue);
    };

    window.addEventListener("still-theme-change", syncTheme);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("still-theme-change", syncTheme);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function toggle() {
    const next: Theme = dark ? "light" : "dark";
    applyTheme(next);

    try {
      window.localStorage.setItem("still-theme", next);
    } catch {
      // Theme switching still works for this page when storage is unavailable.
    }

    setTheme(next);
    window.dispatchEvent(new CustomEvent<Theme>("still-theme-change", { detail: next }));
  }

  return (
    <>
      <button
        type="button"
        className={`min-w-0 still-theme-toggle ${className}`.trim()}
        onClick={toggle}
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        aria-pressed={dark}
        data-theme-toggle
      >
        <span className="theme-sun" aria-hidden="true" />
        {dark ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
        <span>{dark ? "Light" : "Dark"}</span>
      </button>

      <style jsx>{`
        .still-theme-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid var(--st-line);
          border-radius: 999px;
          padding: 8px 12px;
          color: var(--st-forest-ink);
          background: var(--st-soft-surface);
          font: 10px/1 var(--st-mono);
          letter-spacing: 0.09em;
          text-transform: uppercase;
          transition: background 0.2s, border-color 0.2s, transform 0.2s;
          isolation: isolate;
          touch-action: manipulation;
        }
        .still-theme-toggle:hover {
          border-color: var(--st-clay-coral);
          transform: translateY(-1px);
        }
        .still-theme-toggle .theme-sun {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--st-volt-citron);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--st-volt-citron) 24%, transparent);
        }
        :global(html[data-theme="dark"]) .still-theme-toggle {
          background: var(--st-deep-forest-2);
          color: var(--st-forest-ink);
          border-color: var(--st-line);
        }
        :global(.still-navbar) .still-theme-toggle-hero {
          color: #f0f0e7;
          background: rgba(14, 21, 16, 0.58);
          border-color: rgba(240, 240, 231, 0.24);
          backdrop-filter: blur(14px);
        }
        :global(.still-navbar) .still-theme-toggle-hero:hover { border-color: var(--st-volt-citron); }
        :global(.still-navbar) .still-theme-toggle-mobile { padding: 8px 10px; gap: 6px; }
        :global(.admin-theme) .still-theme-toggle { flex-shrink: 0; }
        @media (max-width: 520px) {
          .still-theme-toggle-admin { min-width: 36px; padding: 8px; }
          .still-theme-toggle-admin > span:last-child { display: none; }
        }
        @media (max-width: 640px) {
          :global(.admin-theme .still-topbar [data-theme-toggle]) > span:not(.theme-sun) { display: none; }
          :global(.admin-theme .still-topbar [data-theme-toggle]) .theme-sun { display: none; }
          :global(.admin-theme .still-topbar .still-admin-theme-control) > span:not(.theme-sun) { display: none; }
        }
        :global(.site-header .header-actions) .still-theme-toggle { min-height: 38px; white-space: nowrap; }
        @media (max-width: 767px) {
          :global(.site-header .header-actions) .still-theme-toggle { min-height: 38px; padding: 8px 10px; font-size: 9px; }
        }
        @media (max-width: 380px) {
          :global(.site-header .header-actions) .still-theme-toggle {
            width: 38px;
            min-width: 38px;
            padding: 8px;
            gap: 0;
          }
          :global(.site-header .header-actions) .still-theme-toggle > span:last-child { display: none; }
        }
      `}</style>
    </>
  );
}
