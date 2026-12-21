"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  Maximize2,
  PlayCircle,
  X,
} from "lucide-react";

export type PlayerItem = {
  id: string;
  title: string;
  completed: boolean;
};

type Props = {
  open: boolean;
  title: string;
  url: string;
  loading?: boolean;
  currentId: string | null;
  playlist: PlayerItem[];
  watermark: string;
  completing?: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  onToggleComplete: (id: string) => void;
};

type Source =
  | { kind: "iframe"; src: string }
  | { kind: "file"; src: string }
  | { kind: "external"; src: string };

/** يحدد طريقة تشغيل الرابط داخل الموقع. */
export function resolveVideoSource(rawUrl: string): Source {
  const url = (rawUrl || "").trim();
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0];
      if (id) return { kind: "iframe", src: ytEmbed(id) };
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const parts = u.pathname.split("/").filter(Boolean);
      let id = u.searchParams.get("v") || "";
      if (!id && ["embed", "shorts", "live"].includes(parts[0])) id = parts[1] || "";
      if (id) return { kind: "iframe", src: ytEmbed(id) };
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const parts = u.pathname.split("/").filter(Boolean);
      const id = parts.find((p) => /^\d+$/.test(p));
      const hash = u.searchParams.get("h") || parts.find((p) => /^[a-f0-9]{8,}$/i.test(p) && !/^\d+$/.test(p)) || "";
      if (id) {
        return {
          kind: "iframe",
          src: `https://player.vimeo.com/video/${id}?dnt=1&title=0&byline=0&portrait=0${hash ? `&h=${hash}` : ""}`,
        };
      }
    }
    if (host === "drive.google.com") {
      const m = u.pathname.match(/\/file\/d\/([^/]+)/);
      const id = m?.[1] || u.searchParams.get("id");
      if (id) return { kind: "iframe", src: `https://drive.google.com/file/d/${id}/preview` };
    }
    if (/\.(mp4|webm|mov)(\?|$)/i.test(url) || u.pathname.includes("/storage/v1/")) {
      return { kind: "file", src: url };
    }
  } catch {
    /* ignore */
  }
  return { kind: "external", src: url };
}

function ytEmbed(id: string) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
    id
  )}?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&fs=0&disablekb=0`;
}

export function isPlayableInSite(rawUrl: string) {
  const s = resolveVideoSource(rawUrl);
  return s.kind === "iframe" || s.kind === "file";
}

export default function SecureVideoPlayer({
  open,
  title,
  url,
  loading,
  currentId,
  playlist,
  watermark,
  completing,
  onClose,
  onSelect,
  onToggleComplete,
}: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [blackout, setBlackout] = useState(false);
  const [pos, setPos] = useState({ top: 20, left: 20 });
  const blackoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const source = useMemo(() => resolveVideoSource(url), [url]);
  const current = playlist.find((p) => p.id === currentId) || null;

  const flash = useCallback((ms = 3500) => {
    setBlackout(true);
    if (blackoutTimer.current) clearTimeout(blackoutTimer.current);
    blackoutTimer.current = setTimeout(() => setBlackout(false), ms);
  }, []);

  // حماية: إخفاء الفيديو عند ترك التبويب، أو محاولة التصوير/الطباعة
  useEffect(() => {
    if (!open) return;

    function onVisibility() {
      if (document.hidden) setBlackout(true);
      else flash(600);
    }
    function onKey(e: KeyboardEvent) {
      const k = e.key;
      const combo =
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        ["3", "4", "5", "s", "S"].includes(k);
      if (k === "PrintScreen" || k === "Snapshot" || combo || (e.metaKey && e.shiftKey)) {
        flash(4000);
        try {
          navigator.clipboard?.writeText("");
        } catch {
          /* ignore */
        }
      }
      if ((e.ctrlKey || e.metaKey) && ["p", "P", "s", "S"].includes(k)) {
        e.preventDefault();
        flash(2500);
      }
    }
    function onBeforePrint() {
      flash(4000);
    }

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("keyup", onKey, true);
    window.addEventListener("beforeprint", onBeforePrint);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("keyup", onKey, true);
      window.removeEventListener("beforeprint", onBeforePrint);
    };
  }, [open, flash]);

  // العلامة المائية تتنقل بين أماكن مختلفة
  useEffect(() => {
    if (!open) return;
    const move = () =>
      setPos({
        top: 8 + Math.random() * 70,
        left: 5 + Math.random() * 55,
      });
    move();
    const t = setInterval(move, 12000);
    return () => clearInterval(t);
  }, [open]);

  // منع التمرير خلف النافذة
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  function goFullscreen() {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else el.requestFullscreen?.().catch(() => {});
  }

  if (!open) return null;

  return (
    <div
      dir="rtl"
      className="secure-player fixed inset-0 z-[70] flex flex-col bg-[#0b1623] text-white"
      onContextMenu={(e) => e.preventDefault()}
    >
      <style>{`@media print { .secure-player { display: none !important; } }`}</style>

      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <p className="truncate font-bold">{title}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row-reverse">
        <div className="flex min-h-0 flex-1 flex-col p-3 sm:p-5">
          <div
            ref={wrapRef}
            className="relative mx-auto aspect-video w-full max-w-5xl overflow-hidden rounded-2xl bg-black select-none"
          >
            {loading ? (
              <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="animate-spin" size={34} />
              </div>
            ) : source.kind === "iframe" ? (
              <iframe
                key={source.src}
                src={source.src}
                title={title}
                allow="autoplay; encrypted-media; clipboard-write"
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full border-0"
              />
            ) : source.kind === "file" ? (
              <video
                key={source.src}
                src={source.src}
                controls
                playsInline
                controlsList="nodownload noremoteplayback nofullscreen"
                disablePictureInPicture
                onContextMenu={(e) => e.preventDefault()}
                className="h-full w-full"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="font-bold">هذا الرابط لا يمكن تشغيله داخل الموقع.</p>
                <a
                  href={source.src}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2a6670] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <ExternalLink size={16} /> فتح الرابط
                </a>
              </div>
            )}

            {/* علامة مائية باسم المتدربة */}
            {!loading && watermark && (
              <div
                aria-hidden
                className="pointer-events-none absolute z-10 rounded-md bg-black/10 px-2 py-1 text-[11px] font-bold text-white/45 transition-all duration-1000 sm:text-xs"
                style={{ top: `${pos.top}%`, left: `${pos.left}%` }}
              >
                {watermark}
              </div>
            )}

            {/* شاشة سوداء عند محاولة التصوير أو ترك الصفحة */}
            {blackout && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black text-center text-sm font-bold text-white/70">
                المحتوى محمي ولا يمكن تصويره
              </div>
            )}
          </div>

          <div className="mx-auto mt-4 flex w-full max-w-5xl flex-wrap items-center gap-2">
            {current && (
              <button
                type="button"
                disabled={completing}
                onClick={() => onToggleComplete(current.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-60 ${
                  current.completed
                    ? "bg-green-600 text-white"
                    : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {completing ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : current.completed ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Circle size={16} />
                )}
                {current.completed ? "مكتملة" : "تحديد كمكتملة"}
              </button>
            )}

            {source.kind === "iframe" && (
              <button
                type="button"
                onClick={goFullscreen}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold hover:bg-white/20"
              >
                <Maximize2 size={16} /> ملء الشاشة
              </button>
            )}
          </div>
        </div>

        {playlist.length > 1 && (
          <aside className="max-h-[38vh] w-full shrink-0 overflow-y-auto border-t border-white/10 p-3 lg:max-h-none lg:w-80 lg:border-t-0 lg:border-r">
            <p className="mb-2 px-2 text-sm font-bold text-white/70">
              فيديوهات البرنامج
            </p>
            <ul className="space-y-1.5">
              {playlist.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(p.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm ${
                      p.id === currentId
                        ? "bg-[#2a6670] font-bold text-white"
                        : "bg-white/5 text-white/85 hover:bg-white/10"
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/25 text-xs">
                      {p.completed ? (
                        <CheckCircle2 size={14} className="text-green-300" />
                      ) : p.id === currentId ? (
                        <PlayCircle size={14} />
                      ) : (
                        i + 1
                      )}
                    </span>
                    <span className="line-clamp-2">{p.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}
