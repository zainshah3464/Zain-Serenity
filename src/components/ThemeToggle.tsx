"use client";


import "./ThemeToggle.global.css";
import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import styles from "./ThemeToggle.module.css";

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = theme === "dark" ? "#0E1510" : "#F1EFE6";
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("light");
  const userInteracted = useRef(false);
  const dark = theme === "dark";

  useEffect(() => {
    const stored = window.localStorage.getItem("still-theme");
    const initial: Theme = stored === "dark" || stored === "light"
      ? stored
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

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
      if (event.key === "still-theme" && (event.newValue === "dark" || event.newValue === "light")) {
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
    userInteracted.current = true;
    const next: Theme = dark ? "light" : "dark";
    applyTheme(next);
    window.localStorage.setItem("still-theme", next);
    setTheme(next);
    window.dispatchEvent(new CustomEvent<Theme>("still-theme-change", { detail: next }));
  }

  return (
    <button
      type="button"
      className={styles.toggle + " still-theme-toggle " + className}
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark}
      data-theme-toggle
    >
      <span className="theme-sun" aria-hidden="true" />
      {dark ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
      <span>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}
