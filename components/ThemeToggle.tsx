"use client";

import { useEffect, useState } from "react";

const KEY = "academy_theme";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(KEY, next ? "dark" : "light");
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "التبديل إلى المظهر النهاري" : "التبديل إلى المظهر الليلي"}
      title={dark ? "المظهر النهاري" : "المظهر الليلي"}
      className="theme-toggle fixed bottom-4 right-4 z-[60] flex items-center gap-2 rounded-full border border-[#cfe0dc] bg-white px-4 py-2.5 text-sm font-bold text-[#1d3540] shadow-lg"
    >
      <span aria-hidden>{dark ? "☀️" : "🌙"}</span>
      {dark ? "نهاري" : "ليلي"}
    </button>
  );
}
