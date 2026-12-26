"use client";

import { useEffect, useState } from "react";
import {
  Download,
  MoreHorizontal,
  MoreVertical,
  PlusSquare,
  Share,
  X,
} from "lucide-react";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Platform = "ios" | "android" | "edge" | "chrome" | "other";

const HIDE_KEY = "aamaq_install_hidden_until";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;

  if (/iphone|ipad|ipod/i.test(ua) || iPadOs) return "ios";
  if (/android/i.test(ua)) return "android";
  if (/edg\//i.test(ua)) return "edge";
  if (/chrome\//i.test(ua)) return "chrome";
  return "other";
}

/*
  هل الصفحة مفتوحة من داخل تطبيق آخر (تليجرام، إنستقرام…) لا من متصفح؟
  هذه النوافذ لا تسمح بالتثبيت. متصفح تليجرام على بعض الآيفونات يطابق Safari
  تمامًا فلا يمكن تمييزه، ولذلك تذكر خطوات الآيفون نفسها هذه الحالة.
*/
function isInAppBrowser() {
  const ua = window.navigator.userAgent;
  const w = window as Window & { TelegramWebviewProxy?: unknown; TelegramWebview?: unknown };
  const ios = /iphone|ipad|ipod/i.test(ua);
  return (
    Boolean(w.TelegramWebviewProxy || w.TelegramWebview) ||
    /Telegram|Instagram|FBA[NV]|FB_IAB|WhatsApp|Snapchat|TikTok|musical_ly|BytedanceWebview|\bLine\/|Twitter|; wv\)/i.test(ua) ||
    (ios && !/safari\//i.test(ua))
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e3c27e] text-sm font-bold text-[#1d3540]">
        {n}
      </span>
      <span className="leading-7">{children}</span>
    </li>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <span className="mx-1 inline-flex items-center gap-1 rounded-lg border border-[#cfe0dc] bg-[#f2f7f6] px-2 py-0.5 align-middle text-sm font-bold">
      {children}
    </span>
  );
}

function Guide({ platform }: { platform: Platform }) {
  if (platform === "ios") {
    return (
      <ol className="space-y-3">
        <Step n={1}>
          فتح أعماق في متصفح <b>Safari</b> (من داخل تليجرام: فتح الرابط في Safari أولًا).
        </Step>
        <Step n={2}>
          الضغط على زر المشاركة <Key><Share size={16} /></Key> أسفل الشاشة (وفي الآيباد أعلاها).
        </Step>
        <Step n={3}>
          النزول للأسفل ثم اختيار <Key><PlusSquare size={16} /> إضافة إلى الشاشة الرئيسية</Key>
        </Step>
        <Step n={4}>الضغط على <Key>إضافة</Key> وتطلع أيقونة أعماق على شاشتك.</Step>
      </ol>
    );
  }

  if (platform === "android") {
    return (
      <ol className="space-y-3">
        <Step n={1}>
          الضغط على النقاط الثلاث <Key><MoreVertical size={16} /></Key> أعلى المتصفح.
        </Step>
        <Step n={2}>
          اختيار <Key>تثبيت التطبيق</Key> أو <Key>إضافة إلى الشاشة الرئيسية</Key>
        </Step>
        <Step n={3}>الضغط على <Key>تثبيت</Key> وتطلع أيقونة أعماق مع تطبيقاتك.</Step>
      </ol>
    );
  }

  if (platform === "edge") {
    return (
      <ol className="space-y-3">
        <Step n={1}>
          الضغط على النقاط الثلاث <Key><MoreHorizontal size={16} /></Key> أعلى يمين المتصفح.
        </Step>
        <Step n={2}>
          اختيار <Key>التطبيقات</Key> ثم <Key>تثبيت هذا الموقع كتطبيق</Key>
        </Step>
        <Step n={3}>الضغط على <Key>تثبيت</Key>، وتفتح أعماق في نافذة لحالها.</Step>
        <Step n={4}>
          للتثبيت في شريط المهام: الضغط على أيقونة أعماق في شريط المهام بالزر الأيمن واختيار
          <Key>تثبيت في شريط المهام</Key>
        </Step>
        <Step n={5}>
          لوضع أيقونة أعماق على سطح المكتب: كتابة <Key>edge://apps</Key> في شريط العنوان، ثم من النقاط الثلاث بجانب أعماق اختيار
          <Key>إنشاء اختصار على سطح المكتب</Key>
        </Step>
      </ol>
    );
  }

  return (
    <ol className="space-y-3">
      <Step n={1}>
        الضغط على النقاط الثلاث <Key><MoreVertical size={16} /></Key> أعلى يمين المتصفح.
      </Step>
      <Step n={2}>
        اختيار <Key>حفظ ومشاركة</Key> ثم <Key>تثبيت الصفحة كتطبيق</Key>
      </Step>
      <Step n={3}>الضغط على <Key>تثبيت</Key>، وتفتح أعماق في نافذة لحالها.</Step>
      <Step n={4}>
        للتثبيت في شريط المهام: الضغط على أيقونة أعماق في شريط المهام بالزر الأيمن واختيار
        <Key>تثبيت في شريط المهام</Key>
      </Step>
      <Step n={5}>
        لوضع أيقونة أعماق على سطح المكتب: كتابة <Key>chrome://apps</Key> في شريط العنوان، ثم الضغط على بالزر الأيمن على أعماق واختيار
        <Key>إنشاء اختصارات</Key> مع تحديد <Key>سطح المكتب</Key>
      </Step>
    </ol>
  );
}

/* زر عائم يتثبيت أعماق كتطبيق: بنقرة إذا سمح المتصفح، وإلا يعرض خطوات مصورة بسيطة */
export default function InstallAppButton() {
  const [visible, setVisible] = useState(false);
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [platform, setPlatform] = useState<Platform>("other");
  const [open, setOpen] = useState(false);
  const [inApp, setInApp] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (standalone) return;

    const hiddenUntil = Number(localStorage.getItem(HIDE_KEY) || 0);
    if (Date.now() < hiddenUntil) return;

    setPlatform(detectPlatform());
    setInApp(isInAppBrowser());
    setVisible(true);

    const w = window as Window & { __aamaqBip?: BIPEvent | null };
    const sync = () => setEvt(w.__aamaqBip || null);
    sync();
    window.addEventListener("aamaq-bip", sync);

    const onInstalled = () => setVisible(false);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("aamaq-bip", sync);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (!visible) return null;

  async function install() {
    if (evt) {
      await evt.prompt();
      const choice = await evt.userChoice.catch(() => null);
      (window as Window & { __aamaqBip?: BIPEvent | null }).__aamaqBip = null;
      setEvt(null);
      if (choice?.outcome === "accepted") setVisible(false);
      return;
    }

    setOpen(true);
  }

  function hide() {
    localStorage.setItem(HIDE_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    setVisible(false);
  }

  if (inApp) {
    const browser = platform === "ios" ? "Safari" : "Chrome";

    return (
      <div
        dir="rtl"
        role="region"
        aria-label="فتح أعماق في المتصفح"
        className="keep-colors fixed bottom-24 left-4 right-4 z-[55] max-w-sm rounded-3xl bg-[#1d3540] p-4 text-white shadow-[0_14px_30px_-12px_rgba(29,53,64,0.7)]"
      >
        <div className="flex items-center justify-between gap-2">
          <b className="text-[#e3c27e]">للتثبيت: فتح الرابط في المتصفح أولًا</b>
          <button
            type="button"
            onClick={hide}
            aria-label="إخفاء"
            className="rounded-full p-3 text-white/70 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
        <p className="mb-3 text-sm leading-7">
          أعماق مفتوحة الآن من داخل تطبيق آخر، ولا يمكن التثبيت منه. من قائمة ⋯ أو ⋮ أعلى الشاشة يتم اختيار «فتح في {browser}»، أو نسخ الرابط ولصقه في {browser}.
        </p>
        <button
          type="button"
          onClick={copyLink}
          className="min-h-11 w-full rounded-full bg-[#e3c27e] px-4 py-2 text-sm font-bold text-[#1d3540] transition hover:bg-[#d6b06a]"
        >
          {copied ? "نُسخ الرابط ✓" : "نسخ الرابط"}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="keep-colors fixed bottom-24 left-5 z-[55] flex items-center gap-1 rounded-full bg-[#1d3540] p-1 pl-2 text-white shadow-[0_14px_30px_-12px_rgba(29,53,64,0.7)]">
        <button
          type="button"
          onClick={install}
          className="inline-flex items-center gap-2 rounded-full bg-[#e3c27e] px-4 py-2 text-sm font-bold text-[#1d3540] transition hover:bg-[#d6b06a]"
        >
          <Download size={16} />
          تثبيت أعماق كتطبيق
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

      {open && (
        <div
          className="keep-colors fixed inset-0 z-[70] flex items-end justify-center bg-black/40 p-4 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            dir="rtl"
            className="w-full max-w-md rounded-3xl bg-white p-6 text-[#1d3540] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">تثبيت أعماق كتطبيق</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="إغلاق"
                className="rounded-full p-1.5 hover:bg-[#f2f7f6]"
              >
                <X size={18} />
              </button>
            </div>
            <Guide platform={platform} />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-6 w-full rounded-xl bg-[#1d3540] py-3 font-bold text-white"
            >
              تمام
            </button>
          </div>
        </div>
      )}
    </>
  );
}
