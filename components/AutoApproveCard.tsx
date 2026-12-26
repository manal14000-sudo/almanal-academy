"use client";

import { useCallback, useEffect, useState } from "react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function token() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function formatUntil(iso: string) {
  return new Intl.DateTimeFormat("ar-SA-u-nu-latn", {
    timeZone: "Asia/Riyadh",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function AutoApproveCard({ onChanged }: { onChanged?: () => void }) {
  const [until, setUntil] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const active = !!until && new Date(until).getTime() > Date.now();
  // «دائم» = تفعيل لمدة طويلة جدًا (50 سنة) حتى تضغطي «إيقاف الآن»
  const PERMANENT_HOURS = 24 * 365 * 50;
  const permanent =
    active && new Date(until as string).getTime() - Date.now() > 5 * 365 * 24 * 3600 * 1000;

  const call = useCallback(async (fn: string, body: object) => {
    const t = token();
    if (!supabaseUrl || !supabaseKey || !t) throw new Error("انتهت الجلسة، يُرجى تسجيل الدخول من جديد.");
    const r = await fetch(`${supabaseUrl}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${t}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const data = await r.json().catch(() => null);
    if (!r.ok) throw new Error(data?.message || "تعذّر تنفيذ العملية.");
    return data;
  }, []);

  const load = useCallback(async () => {
    const t = token();
    if (!supabaseUrl || !supabaseKey || !t) return;
    try {
      const r = await fetch(
        `${supabaseUrl}/rest/v1/academy_settings?select=auto_approve_until&limit=1`,
        { headers: { apikey: supabaseKey, Authorization: `Bearer ${t}` } }
      );
      const rows = await r.json();
      setUntil(rows?.[0]?.auto_approve_until ?? null);
    } catch {
      /* نتجاهل */
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setHours(h: number) {
    setBusy(true);
    setMsg("");
    try {
      const res = await call("set_auto_approve", { p_hours: h });
      setUntil(res ?? null);
      setMsg(
        h >= PERMANENT_HOURS
          ? "تم تفعيل القبول التلقائي بشكل دائم."
          : h > 0
          ? "تم تفعيل القبول التلقائي."
          : "تم إيقاف القبول التلقائي."
      );
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "حدث خطأ.");
    } finally {
      setBusy(false);
    }
  }

  async function approveAll() {
    if (!window.confirm("قبول كل الأعضاء المنتظرين الآن؟")) return;
    setBusy(true);
    setMsg("");
    try {
      const n = await call("approve_all_pending", {});
      setMsg(`تم قبول ${n} عضوًا.`);
      onChanged?.();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "حدث خطأ.");
    } finally {
      setBusy(false);
    }
  }

  const btn =
    "rounded-xl border border-[#cfe0dc] bg-white px-4 py-2.5 text-sm font-bold transition hover:bg-[#f2f7f6] disabled:opacity-60";

  return (
    <div
      className={`mb-6 rounded-2xl border p-5 ${
        active ? "border-[#bfe0cc] bg-[#edf6f1]" : "border-[#cfe0dc] bg-white"
      }`}
    >
      <p className="text-lg font-bold">
        {permanent ? "القبول التلقائي مفعّل دائمًا" : active ? "القبول التلقائي مفعّل" : "القبول التلقائي متوقف"}
      </p>
      <p className="mt-1 text-sm leading-7 text-[#4a6470]">
        {permanent
          ? "أي عضو جديد يدخل المنصة مباشرة، ويبقى ذلك حتى تضغطي «إيقاف الآن». التسجيل في البرامج وتأكيد الدفع يبقى بموافقتك."
          : active && until
          ? `أي عضو جديد يدخل مباشرة حتى ${formatUntil(until)}، وبعدها يرجع القبول اليدوي تلقائيًا.`
          : "الأعضاء الجدد ينتظرون موافقتك. يُرجى تفعيل القبول التلقائي لمدة محددة عند توقع تسجيلات كثيرة."}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {!active && (
          <>
            <button type="button" disabled={busy} onClick={() => setHours(24)} className={btn}>
              تفعيل يوم
            </button>
            <button type="button" disabled={busy} onClick={() => setHours(72)} className={btn}>
              تفعيل 3 أيام
            </button>
            <button type="button" disabled={busy} onClick={() => setHours(168)} className={btn}>
              تفعيل أسبوع
            </button>
            <button type="button" disabled={busy} onClick={() => setHours(PERMANENT_HOURS)} className={btn}>
              تفعيل دائم
            </button>
          </>
        )}
        {active && (
          <button type="button" disabled={busy} onClick={() => setHours(0)} className={btn}>
            إيقاف الآن
          </button>
        )}
        <button type="button" disabled={busy} onClick={approveAll} className={btn}>
          قبول كل المنتظرين الآن
        </button>
      </div>

      {msg && <p className="mt-3 text-sm font-bold text-[#2a6670]">{msg}</p>}
    </div>
  );
}
