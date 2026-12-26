"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, Download, Smartphone } from "lucide-react";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function b64ToUint8(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

function authHeaders() {
  return {
    apikey: anon,
    Authorization: `Bearer ${getToken() || ""}`,
    "content-type": "application/json",
  };
}

async function saveSubscription(sub: PushSubscription) {
  const j = sub.toJSON();
  const uRes = await fetch(`${base}/auth/v1/user`, { headers: authHeaders() });
  if (!uRes.ok) return false;
  const user = await uRes.json();
  const r = await fetch(`${base}/rest/v1/push_subscriptions?on_conflict=endpoint`, {
    method: "POST",
    headers: { ...authHeaders(), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: user.id,
      endpoint: j.endpoint,
      p256dh: j.keys?.p256dh,
      auth: j.keys?.auth,
    }),
  });
  return r.ok;
}

async function clearBadgeAndMarkRead() {
  try {
    if ("clearAppBadge" in navigator) await (navigator as Navigator & { clearAppBadge: () => Promise<void> }).clearAppBadge();
    await fetch(`${base}/rest/v1/rpc/mark_notifications_read`, {
      method: "POST",
      headers: authHeaders(),
      body: "{}",
    });
  } catch {
    /* تجاهل */
  }
}

export default function PushSetup() {
  const [supported, setSupported] = useState(true);
  const [perm, setPerm] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [installEvt, setInstallEvt] = useState<BIPEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const ok =
      "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    const sa =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setStandalone(sa);
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    setSupported(ok);
    if (ok) {
      setPerm(Notification.permission);
      navigator.serviceWorker.ready
        .then((reg) => reg.pushManager.getSubscription())
        .then(async (s) => {
          if (s) {
            setSubscribed(true);
            await saveSubscription(s);
          }
        })
        .catch(() => {});
    }
    void clearBadgeAndMarkRead();

    const w = window as Window & { __aamaqBip?: BIPEvent | null };
    const onBip = () => setInstallEvt(w.__aamaqBip || null);
    onBip();
    window.addEventListener("aamaq-bip", onBip);
    const onVis = () => {
      if (document.visibilityState === "visible") void clearBadgeAndMarkRead();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("aamaq-bip", onBip);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  async function enable() {
    setBusy(true);
    setMsg("");
    try {
      const permission = await Notification.requestPermission();
      setPerm(permission);
      if (permission !== "granted") {
        setMsg("لم يتم السماح بالإشعارات. يمكنك السماح بها من إعدادات المتصفح.");
        return;
      }
      const keyRes = await fetch(`${base}/rest/v1/rpc/push_public_key`, {
        method: "POST",
        headers: { apikey: anon, "content-type": "application/json" },
        body: "{}",
      });
      const publicKey: string = await keyRes.json();
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      const sub =
        existing ||
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: b64ToUint8(publicKey),
        }));
      const ok = await saveSubscription(sub);
      setSubscribed(ok);
      setMsg(ok ? "تم تفعيل الإشعارات على هذا الجهاز ✓" : "تعذر حفظ الاشتراك.");
    } catch {
      setMsg("تعذر تفعيل الإشعارات على هذا الجهاز.");
    } finally {
      setBusy(false);
    }
  }

  async function install() {
    if (!installEvt) return;
    await installEvt.prompt();
    setInstallEvt(null);
  }

  if (subscribed && perm === "granted" && (standalone || !installEvt)) {
    return (
      <div className="mb-4 flex items-center gap-2 rounded-2xl border border-[#d6eadf] bg-[#eaf6ef] px-4 py-3 text-sm font-bold text-[#34825d]">
        <BellRing size={18} /> الإشعارات مفعّلة على هذا الجهاز
      </div>
    );
  }

  return (
    <div className="mb-4 rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
          <Smartphone size={22} />
        </div>
        <div className="min-w-[200px] flex-1">
          <p className="font-bold text-[#1d3540]">تحويل الموقع إلى تطبيق واستقبال الإشعارات</p>
          <p className="text-xs text-[#4a6470]">
            تنبيه بموعد اللقاء المباشر، واعتماد تسجيلك، وجديد البرامج — يصلك حتى والموقع مغلق،
            مع رقم على أيقونة التطبيق.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {installEvt && !standalone && (
            <button
              onClick={install}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2a6670] px-4 py-2.5 text-sm font-bold text-[#2a6670]"
            >
              <Download size={16} /> تثبيت التطبيق
            </button>
          )}
          {supported && perm !== "denied" && !subscribed && (
            <button
              onClick={enable}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1d3540] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
            >
              <Bell size={16} /> تفعيل الإشعارات
            </button>
          )}
        </div>
      </div>
      {isIos && !standalone && (
        <p className="mt-3 rounded-xl bg-[#f2f7f6] p-3 text-xs leading-6 text-[#4a6470]">
          على الآيفون أو الآيباد: فتح الموقع من Safari، ثم الضغط على زر المشاركة ثم «إضافة إلى
          الشاشة الرئيسية»، وبعدها فتح التطبيق من الأيقونة وتفعيل الإشعارات.
        </p>
      )}
      {!supported && !isIos && (
        <p className="mt-3 text-xs text-[#4a6470]">هذا المتصفح لا يدعم الإشعارات.</p>
      )}
      {perm === "denied" && (
        <p className="mt-3 text-xs text-[#b4413a]">
          الإشعارات محظورة لهذا الموقع. يُرجى تفعيلها من إعدادات المتصفح ثم إعادة تحميل الصفحة.
        </p>
      )}
      {msg && <p className="mt-2 text-xs font-bold text-[#1d3540]">{msg}</p>}
    </div>
  );
}
