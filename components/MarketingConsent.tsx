"use client";

import { useEffect, useState } from "react";
import { BellRing, Loader2 } from "lucide-react";

export const MARKETING_CONSENT_TEXT =
  "أوافق على أن تصلني أحدث البرامج التدريبية والعروض من أكاديمية أعماق عبر الواتساب والبريد الإلكتروني، ويمكنني إيقاف ذلك في أي وقت من حسابي.";

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

/** مربع الموافقة (غير مفعّل مسبقًا) */
export function MarketingConsentCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#eadfce] bg-[#faf8f4] p-4">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-[#b88739]"
      />
      <span className="text-sm leading-7 text-[#4a5a6e]">
        {MARKETING_CONSENT_TEXT}{" "}
        <span className="text-xs text-[#8a96a5]">(اختياري)</span>
      </span>
    </label>
  );
}

/** حفظ القرار في قاعدة البيانات */
export async function saveMarketingConsent(consent: boolean) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const token = getToken();
  if (!base || !key || !token) throw new Error("انتهت جلسة تسجيل الدخول.");
  const res = await fetch(`${base}/rest/v1/rpc/set_my_marketing_consent`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_consent: consent }),
  });
  if (!res.ok) throw new Error("تعذر حفظ التفضيل.");
}

/** بطاقة في حساب المتدربة لتغيير القرار في أي وقت */
export function MarketingConsentCard() {
  const [value, setValue] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const token = getToken();
        if (!base || !key || !token) return;
        const res = await fetch(
          `${base}/rest/v1/profiles?select=marketing_consent&limit=1`,
          { headers: { apikey: key, Authorization: `Bearer ${token}` }, cache: "no-store" }
        );
        if (!res.ok) return;
        const rows = await res.json();
        setValue(Boolean(rows?.[0]?.marketing_consent));
      } catch {
        /* لا شيء */
      }
    })();
  }, []);

  async function toggle(next: boolean) {
    setSaving(true);
    setError("");
    try {
      await saveMarketingConsent(next);
      setValue(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر الحفظ.");
    } finally {
      setSaving(false);
    }
  }

  if (value === null) return null;

  return (
    <section className="mt-8 rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          <BellRing size={20} />
        </span>
        <div className="flex-1">
          <h3 className="font-bold text-[#102f4c]">تفضيلات الرسائل</h3>
          <p className="mt-1 text-sm leading-7 text-[#657487]">
            {value
              ? "أنتِ مشتركة في وصول أحدث البرامج والعروض عبر الواتساب والبريد."
              : "لن تصلك رسائل دعائية. فعّليها لتصلك أحدث البرامج والعروض."}
          </p>
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
        <button
          onClick={() => toggle(!value)}
          disabled={saving}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-60 ${
            value
              ? "border border-[#eadfce] text-[#4a5a6e]"
              : "bg-[#102f4c] text-white"
          }`}
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          {value ? "إيقاف" : "تفعيل"}
        </button>
      </div>
    </section>
  );
}
