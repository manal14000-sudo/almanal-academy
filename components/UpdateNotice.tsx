"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

const BUILT_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "dev";
const CHECK_EVERY_MS = 60_000;

export default function UpdateNotice() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (BUILT_VERSION === "dev") {
      return;
    }

    let stopped = false;

    async function check() {
      if (stopped || document.visibilityState !== "visible") {
        return;
      }

      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        const data = await res.json();

        if (data?.version && data.version !== "dev" && data.version !== BUILT_VERSION) {
          setReady(true);
        }
      } catch {
        /* تجاهل أخطاء الشبكة */
      }
    }

    check();
    const timer = window.setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);

    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);

  async function refresh() {
    try {
      const reg = await navigator.serviceWorker?.getRegistration?.();
      await reg?.update();
    } catch {
      /* لا شيء */
    }

    window.location.reload();
  }

  if (!ready) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={refresh}
      className="keep-colors fixed bottom-5 left-1/2 z-[60] inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#e3c27e] px-5 py-3 text-sm font-bold text-[#1d3540] shadow-[0_14px_30px_-10px_rgba(29,53,64,0.55)] transition hover:bg-[#d6b06a]"
    >
      <RefreshCw size={17} className="animate-spin [animation-duration:3s]" />
      يوجد تحديث جديد للموقع، الضغط هنا للتحديث
    </button>
  );
}
