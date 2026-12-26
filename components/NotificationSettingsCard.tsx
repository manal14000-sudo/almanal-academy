"use client";

import { useEffect, useState } from "react";
import { BellRing, CheckCircle2, Loader2, Save } from "lucide-react";

type Row = {
  email: string | null;
  notify_registration: boolean;
  notify_receipt: boolean;
  notify_membership: boolean;
};

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

export default function NotificationSettingsCard() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  const [row, setRow] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const headers = () => ({
    apikey: key,
    Authorization: `Bearer ${getToken() || ""}`,
    "Content-Type": "application/json",
  });

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(
          `${base}/rest/v1/trainer_notification_settings?id=eq.1&select=email,notify_registration,notify_receipt,notify_membership`,
          { headers: headers(), cache: "no-store" }
        );
        const j: Row[] = r.ok ? await r.json() : [];
        setRow(
          j[0] || {
            email: "",
            notify_registration: true,
            notify_receipt: true,
            notify_membership: true,
          }
        );
      } catch {
        setErr("تعذر تحميل إعدادات التنبيهات.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    if (!row) return;
    setErr("");
    setMsg("");
    const email = (row.email || "").trim().toLowerCase();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      setErr("البريد الإلكتروني غير صحيح.");
      return;
    }
    setSaving(true);
    try {
      const r = await fetch(`${base}/rest/v1/trainer_notification_settings?id=eq.1`, {
        method: "PATCH",
        headers: { ...headers(), Prefer: "return=minimal" },
        body: JSON.stringify({
          email: email || null,
          notify_registration: row.notify_registration,
          notify_receipt: row.notify_receipt,
          notify_membership: row.notify_membership,
        }),
      });
      if (!r.ok) throw new Error();
      setMsg("تم حفظ إعدادات التنبيهات.");
    } catch {
      setErr("تعذر الحفظ. يُرجى المحاولة مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  const toggles: [keyof Row, string][] = [
    ["notify_receipt", "رفع إيصال سداد ينتظر الاعتماد"],
    ["notify_registration", "تسجيل متدربة جديدة في دورة"],
    ["notify_membership", "طلب عضوية جديد"],
  ];

  return (
    <section className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
          <BellRing size={21} />
        </span>
        <div>
          <h2 className="text-lg font-bold">تنبيهات المدربة</h2>
          <p className="text-sm text-[#4a6470]">يصلك إيميل فوري عند حدوث أي من الأحداث التالية.</p>
        </div>
      </div>

      {loading || !row ? (
        <Loader2 className="animate-spin" />
      ) : (
        <div className="space-y-4">
          <label className="block text-sm font-bold">
            بريد استقبال التنبيهات
            <input
              dir="ltr"
              value={row.email || ""}
              onChange={(e) => setRow({ ...row, email: e.target.value })}
              placeholder="name@example.com"
              className="mt-1 w-full rounded-xl border border-[#cfe0dc] px-3 py-2.5 text-sm outline-none focus:border-[#2a6670]"
            />
            <span className="mt-1 block text-xs font-normal text-[#4a6470]">
              يمكن تغييره في أي وقت. يُرجى تركه فارغًا لإيقاف كل التنبيهات.
            </span>
          </label>

          <div className="space-y-2">
            {toggles.map(([k, label]) => (
              <label key={k} className="flex items-center gap-3 rounded-xl bg-[#f2f7f6] px-4 py-3 text-sm font-bold">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={row[k] as boolean}
                  onChange={(e) => setRow({ ...row, [k]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>

          {err && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
          {msg && (
            <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 size={16} /> {msg}
            </p>
          )}

          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2a6670] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            حفظ التنبيهات
          </button>
        </div>
      )}
    </section>
  );
}
