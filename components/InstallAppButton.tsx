"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const HIDE_KEY = "aamaq_install_hidden_until";

/* زر عائم يثبّت أعماق كتطبيق بنقرة، يظهر فقط إذا سمح المتصفح بالتثبيت */
export default function InstallAppButton() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (standalone) {
      return;
    }

    const hiddenUntil = Number(localStorage.getItem(HIDE_KEY) || 0);

    function onBip(e: Event) {
      e.preventDefault();

      if (Date.now() > hiddenUntil) {
        setEvt(e as BIPEvent);
      }
    }

    function onInstalled() {
      setEvt(null);
    }

    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!evt) {
    return null;
  }

  async function install() {
    if (!evt) {
      return;
    }

    await evt.prompt();
    await evt.userChoice.catch(() => null);
    setEvt(null);
  }

  function hide() {
    localStorage.setItem(HIDE_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    setEvt(null);
  }

  return (
    <div className="keep-colors fixed bottom-24 left-5 z-[55] flex items-center gap-1 rounded-full bg-[#1d3540] p-1 pl-2 text-white shadow-[0_14px_30px_-12px_rgba(29,53,64,0.7)]">
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-full bg-[#e3c27e] px-4 py-2 text-sm font-bold text-[#1d3540] transition hover:bg-[#d6b06a]"
      >
        <Download size={16} />
        ثبّت أعماق كتطبيق
      </button>
      <button
        type="button"
        onClick={hide}
        aria-label="إخفاء"
        className="rounded-full p-1.5 text-white/70 hover:text-white"
      >
        <X size={15} />
      </button>
    </div>
  );
}
