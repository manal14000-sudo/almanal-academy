"use client";

import { useEffect, useRef, useState } from "react";

const SOUND_KEY = "almanal-sound"; // "off" = مكتوم
const VOLUME = 0.5; // من 0 إلى 1

const REVEAL_SELECTOR = [
  "main section > div > *",
  "section > div > div > [class*='rounded-3xl']",
  "section [class*='rounded-3xl'][class*='border']",
  "section [class*='rounded-2xl'][class*='border']",
].join(",");

const HOVER_SELECTOR = "a[href], button, [role='button'], .group";

export function UiEffects() {
  const ctxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      mutedRef.current = localStorage.getItem(SOUND_KEY) === "off";
    } catch {}
    setMuted(mutedRef.current);

    /* ---------- الصوت: نغمات مولّدة بالكود بدون ملفات ---------- */
    const getCtx = () => {
      if (!ctxRef.current) {
        const C =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!C) return null;
        ctxRef.current = new C();
      }
      if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
      return ctxRef.current;
    };

    const tone = (
      f: number,
      at: number,
      dur: number,
      type: OscillatorType,
      vol: number,
      slideTo?: number
    ) => {
      if (mutedRef.current) return;
      const c = getCtx();
      if (!c) return;
      const t = c.currentTime + at;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * VOLUME, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.03);
    };

    const sounds = {
      hover: () => tone(1500, 0, 0.045, "sine", 0.02),
      click: () => tone(720, 0, 0.09, "triangle", 0.09, 430),
      link: () => {
        tone(520, 0, 0.11, "sine", 0.08);
        tone(784, 0.06, 0.15, "sine", 0.07);
      },
      pearl: () =>
        [1568, 2093, 2637, 3136].forEach((f, i) =>
          tone(f, i * 0.07, 0.4, "sine", 0.035)
        ),
      success: () =>
        [523, 659, 784, 1047].forEach((f, i) =>
          tone(f, i * 0.09, 0.28, "sine", 0.09)
        ),
    };

    let lastHover = 0;
    let lastPearl = 0;
    const onOver = (e: PointerEvent) => {
      const mark = (e.target as Element).closest?.(".brand-mark");
      if (mark && !mark.contains(e.relatedTarget as Node)) {
        const now = performance.now();
        if (now - lastPearl > 900) {
          lastPearl = now;
          sounds.pearl();
          mark.classList.remove("is-glint");
          void (mark as SVGElement).getBoundingClientRect();
          mark.classList.add("is-glint");
          window.setTimeout(() => mark.classList.remove("is-glint"), 1200);
        }
      }
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element).closest?.(HOVER_SELECTOR);
      if (!el || el.contains(e.relatedTarget as Node)) return;
      const now = performance.now();
      if (now - lastHover < 110) return;
      lastHover = now;
      sounds.hover();
    };

    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      if (t.closest?.(".ui-sound-toggle")) return;
      const el = t.closest?.("a[href], button, [role='button']") as
        | HTMLElement
        | null;
      if (!el || (el as HTMLButtonElement).disabled) return;

      const isSubmit =
        el.tagName === "BUTTON" && (el as HTMLButtonElement).type === "submit";
      if (isSubmit) sounds.success();
      else if (el.tagName === "A") sounds.link();
      else sounds.click();

      // تأثير الموجة عند الضغط
      const r = el.getBoundingClientRect();
      const s = Math.max(r.width, r.height) * 2;
      const cs = getComputedStyle(el);
      if (cs.position === "static") el.style.position = "relative";
      el.classList.add("ui-ripple-host");
      const span = document.createElement("span");
      span.className = "ui-ripple";
      span.style.width = span.style.height = `${s}px`;
      span.style.left = `${e.clientX - r.left - s / 2}px`;
      span.style.top = `${e.clientY - r.top - s / 2}px`;
      el.appendChild(span);
      window.setTimeout(() => span.remove(), 650);
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerdown", onDown);

    /* ---------- شريط تقدم التمرير ---------- */
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        const p = max > 0 ? h.scrollTop / max : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        document.documentElement.toggleAttribute(
          "data-scrolled",
          h.scrollTop > 12
        );
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- الظهور التدريجي عند التمرير ---------- */
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    let timer: number | undefined;

    if (!reduce && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            const el = en.target as HTMLElement;
            io?.unobserve(el);
            el.dataset.r = "1";
            // بعد انتهاء الحركة نرجع للتنسيق الأصلي حتى لا نتعارض مع hover
            window.setTimeout(() => {
              delete el.dataset.r;
              el.style.removeProperty("--r-i");
            }, 1000);
          }),
        { threshold: 0.06, rootMargin: "0px 0px -6% 0px" }
      );

      const scan = () => {
        let i = 0;
        document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
          if (el.dataset.r || el.dataset.rSeen) return;
          if (el.closest("header, nav, footer")) return;
          el.dataset.rSeen = "1";
          el.dataset.r = "0";
          el.style.setProperty("--r-i", String(i++ % 6));
          io!.observe(el);
        });
      };
      scan();
      mo = new MutationObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(scan, 120);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      mo?.disconnect();
      io?.disconnect();
    };
  }, []);

  const toggle = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    try {
      localStorage.setItem(SOUND_KEY, next ? "off" : "on");
    } catch {}
  };

  return (
    <>
      <div className="ui-progress" aria-hidden="true">
        <div ref={barRef} className="ui-progress-bar" />
      </div>

      <button
        type="button"
        className="ui-sound-toggle"
        aria-pressed={muted}
        aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
        title={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
        onClick={toggle}
      >
        {muted ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <path d="m22 9-6 6M16 9l6 6" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
          </svg>
        )}
      </button>
    </>
  );
}
