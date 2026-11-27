"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Lock, Save, UserRound } from "lucide-react";
import { MarketingConsentCard } from "@/components/MarketingConsent";

const qualifications = [
  ["primary", "ابتدائي"],
  ["middle", "متوسط"],
  ["secondary", "ثانوي"],
  ["diploma", "دبلوم"],
  ["bachelor", "بكالوريوس"],
  ["master", "ماجستير"],
  ["phd", "دكتوراه"],
];

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function normalizePhone(v: string) {
  const d = v
    .replace(/[٠-٩]/g, (x) => String("٠١٢٣٤٥٦٧٨٩".indexOf(x)))
    .replace(/\D/g, "");
  if (d.startsWith("966") && d.length === 12) return "0" + d.slice(3);
  if (d.startsWith("00966") && d.length === 14) return "0" + d.slice(5);
  if (d.length === 9 && d.startsWith("5")) return "0" + d;
  return d;
}

export default function AccountPage() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [email, setEmail] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [qualification, setQualification] = useState("");
  const [employer, setEmployer] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  function headers() {
    return {
      apikey: key || "",
      Authorization: `Bearer ${getToken() || ""}`,
      "Content-Type": "application/json",
    };
  }

  useEffect(() => {
    (async () => {
      if (!base || !key || !getToken()) {
        window.location.href = "/login?next=/student/account";
        return;
      }
      try {
        // مزامنة البريد مع حساب الدخول (بعد تأكيد تغييره)
        await fetch(`${base}/rest/v1/rpc/sync_my_email`, {
          method: "POST",
          headers: headers(),
          body: "{}",
        }).catch(() => null);

        const u = await fetch(`${base}/auth/v1/user`, { headers: headers() });
        if (u.status === 401) {
          window.location.href = "/login?next=/student/account";
          return;
        }
        const user = u.ok ? await u.json() : null;
        setAuthEmail(user?.email || "");

        const r = await fetch(
          `${base}/rest/v1/profiles?select=full_name,national_id,email,phone,birth_date,qualification,employer&limit=1`,
          { headers: headers(), cache: "no-store" }
        );
        const rows = r.ok ? await r.json() : [];
        const p = rows[0];
        if (p) {
          setFullName(p.full_name || "");
          setNationalId(p.national_id || "");
          setEmail(p.email || user?.email || "");
          setPhone(p.phone || "");
          setBirthDate(p.birth_date || "");
          setQualification(p.qualification || "");
          setEmployer(p.employer || "");
        }
      } catch {
        setErr("تعذر تحميل بياناتك.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    setErr("");
    setMsg("");
    const ph = normalizePhone(phone);
    if (!/^05\d{8}$/.test(ph)) {
      setErr("رقم الجوال يجب أن يكون سعوديًا بصيغة 05xxxxxxxx.");
      return;
    }
    if (!birthDate) {
      setErr("أدخلي تاريخ الميلاد.");
      return;
    }
    const em = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(em)) {
      setErr("البريد الإلكتروني غير صحيح.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${base}/rest/v1/rpc/update_my_details`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          p_phone: ph,
          p_birth_date: birthDate,
          p_qualification: qualification || null,
          p_employer: employer.trim() || null,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.message || "تعذر حفظ البيانات.");
      }
      setPhone(ph);

      let note = "تم حفظ بياناتك.";
      if (em !== authEmail.toLowerCase()) {
        const er = await fetch(`${base}/auth/v1/user`, {
          method: "PUT",
          headers: headers(),
          body: JSON.stringify({ email: em }),
        });
        if (!er.ok) {
          const j = await er.json().catch(() => null);
          throw new Error(
            j?.msg || j?.message || "تم حفظ بياناتك، لكن تعذر طلب تغيير البريد."
          );
        }
        note =
          "تم حفظ بياناتك. أرسلنا رسالة تأكيد إلى البريد الجديد، افتحيها واضغطي الرابط ليتغير البريد.";
        setEmail(authEmail);
      }
      setMsg(note);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "حدث خطأ.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link
          href="/student"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#9d6d2a]"
        >
          <ArrowRight size={16} /> العودة إلى حسابي
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1e6d3] text-[#b88739]">
            <UserRound size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">بياناتي</h1>
            <p className="text-sm text-[#657487]">
              حدّثي جوالك وبريدك وبياناتك الشخصية متى احتجتِ.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-[#657487]">
            <Loader2 className="animate-spin" size={18} /> جاري التحميل...
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-[#eadfce] bg-white p-5 shadow-sm">
              <div className="mb-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#657487]">
                    <Lock size={12} /> الاسم
                  </label>
                  <input value={fullName} disabled className="input-style w-full opacity-70" />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#657487]">
                    <Lock size={12} /> رقم الهوية
                  </label>
                  <input
                    value={nationalId}
                    disabled
                    dir="ltr"
                    className="input-style w-full text-right opacity-70"
                  />
                </div>
                <p className="text-xs leading-6 text-[#8a96a5] sm:col-span-2">
                  الاسم ورقم الهوية يُستخدمان في الشهادات وسجل المعهد، فلا يتغيران من هنا. للتصحيح
                  تواصلي مع المدربة.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#657487]">رقم الجوال</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    inputMode="tel"
                    dir="ltr"
                    placeholder="05xxxxxxxx"
                    className="input-style w-full text-right"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#657487]">
                    البريد الإلكتروني
                  </label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    dir="ltr"
                    className="input-style w-full text-right"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#657487]">
                    تاريخ الميلاد
                  </label>
                  <input
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    type="date"
                    className="input-style w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#657487]">
                    المؤهل العلمي
                  </label>
                  <select
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="input-style w-full"
                  >
                    <option value="">اختاري</option>
                    {qualifications.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#657487]">
                    جهة العمل (اختياري)
                  </label>
                  <input
                    value={employer}
                    onChange={(e) => setEmployer(e.target.value)}
                    className="input-style w-full"
                  />
                </div>
              </div>

              {err && (
                <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">
                  {err}
                </p>
              )}
              {msg && (
                <p className="mt-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-bold leading-7 text-green-800">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> {msg}
                </p>
              )}

              <button
                onClick={save}
                disabled={saving}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-6 py-3 text-sm font-bold text-white disabled:opacity-60"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                حفظ التعديلات
              </button>
            </div>

            <div className="mt-5">
              <MarketingConsentCard />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
