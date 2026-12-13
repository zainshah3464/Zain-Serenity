"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const stored = window.localStorage.getItem("still-theme");
    const initial = stored === "dark";
    document.documentElement.dataset.theme = initial ? "dark" : "light";
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = initial ? "#0E1510" : "#F1EFE6";
    setDark(initial);
  }, []);
  function toggle() {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = next ? "#0E1510" : "#F1EFE6";
    window.localStorage.setItem("still-theme", next ? "dark" : "light");
    setDark(next);
  }
  return (
    <button type="button" className={`still-theme-toggle ${className}`} onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} aria-pressed={dark}>
      <span className="theme-sun" aria-hidden="true" />
      {dark ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
      <span>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}
