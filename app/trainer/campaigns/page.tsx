"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Loader2,
  Mail,
  MessageCircle,
  Megaphone,
  Search,
  Users,
} from "lucide-react";
import { buildXlsx } from "@/lib/xlsx-lite";

type Profile = {
  id: string;
  full_name: string | null;
  first_name: string | null;
  email: string | null;
  phone: string | null;
  marketing_consent: boolean | null;
};
type Reg = { trainee_id: string; course_id: string; registration_status: string | null };
type Course = { id: string; title: string };

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function toWhatsappNumber(phone: string | null) {
  if (!phone) return null;
  let digits = phone
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("966")) {
    /* جاهز */
  } else if (digits.startsWith("05") && digits.length === 10) {
    digits = "966" + digits.slice(1);
  } else if (digits.startsWith("5") && digits.length === 9) {
    digits = "966" + digits;
  }
  return digits.length >= 9 ? digits : null;
}

const DEFAULT_MESSAGE =
  "السلام عليكم ورحمة الله وبركاته 🌸\n" +
  "أهلًا {الاسم}، يسعدنا إعلامك بدورتنا الجديدة:\n" +
  "📌 اكتبي هنا اسم الدورة وموعدها\n\n" +
  "التفاصيل والتسجيل:\n" +
  "https://aamaq-academy.vercel.app/courses\n\n" +
  "منال النمري\nأكاديمية أعماق للتدريب والتطوير\n" +
  "لإيقاف وصول الرسائل: ردّي بكلمة «إيقاف».";

export default function CampaignsPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [regs, setRegs] = useState<Reg[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [inCourse, setInCourse] = useState("");
  const [notInCourse, setNotInCourse] = useState("");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState("");
  const [subject, setSubject] = useState("برنامج تدريبي جديد من أكاديمية أعماق");
  const [mailBusy, setMailBusy] = useState(false);
  const [mailResult, setMailResult] = useState("");
  const [excluded, setExcluded] = useState<Record<string, boolean>>({});
  const [includeAll, setIncludeAll] = useState(false);

  useEffect(() => {
    (async () => {
      const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const token = getToken();
      if (!base || !key || !token) {
        setError("انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول من جديد.");
        setLoading(false);
        return;
      }
      const headers = { apikey: key, Authorization: `Bearer ${token}` };
      try {
        const [p, r, c] = await Promise.all([
          fetch(
            `${base}/rest/v1/profiles?role=eq.trainee&select=id,full_name,first_name,email,phone,marketing_consent&order=full_name.asc`,
            { headers, cache: "no-store" }
          ),
          fetch(
            `${base}/rest/v1/course_registrations?select=trainee_id,course_id,registration_status`,
            { headers, cache: "no-store" }
          ),
          fetch(`${base}/rest/v1/courses?select=id,title&order=created_at.desc`, {
            headers,
            cache: "no-store",
          }),
        ]);
        if (!p.ok) throw new Error("تعذر تحميل المتدربات.");
        setProfiles(await p.json());
        setRegs(r.ok ? await r.json() : []);
        setCourses(c.ok ? await c.json() : []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "حدث خطأ.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const consenting = useMemo(
    () => profiles.filter((p) => p.marketing_consent),
    [profiles]
  );

  const baseList = includeAll && inCourse ? profiles : consenting;

  const filtered = useMemo(() => {
    const q = search.trim();
    const active = (r: Reg) =>
      !["rejected", "cancelled"].includes(r.registration_status || "");
    return baseList.filter((p) => {
      if (
        q &&
        !(p.full_name || "").includes(q) &&
        !(p.phone || "").includes(q) &&
        !(p.email || "").includes(q)
      )
        return false;
      if (inCourse && !regs.some((r) => r.trainee_id === p.id && r.course_id === inCourse && active(r)))
        return false;
      if (notInCourse && regs.some((r) => r.trainee_id === p.id && r.course_id === notInCourse && active(r)))
        return false;
      return true;
    });
  }, [baseList, regs, search, inCourse, notInCourse]);

  const audience = useMemo(
    () => filtered.filter((p) => !excluded[p.id]),
    [filtered, excluded]
  );
  const withPhone = audience.filter((p) => toWhatsappNumber(p.phone));
  const withEmail = audience.filter((p) => p.email);

  function firstName(p: Profile) {
    return p.first_name || (p.full_name || "").trim().split(/\s+/)[0] || "";
  }

  async function copy(kind: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      /* النسخ غير متاح */
    }
  }

  async function sendEmails(test: boolean) {
    if (
      !test &&
      !window.confirm(
        `سيُرسل البريد إلى ${withEmail.length} متدربة. متأكدة؟`
      )
    )
      return;
    setMailBusy(true);
    setMailResult("");
    try {
      const res = await fetch("/api/campaigns/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${getToken() || ""}`,
        },
        body: JSON.stringify({
          subject,
          message,
          test,
          courseMode: includeAll && !!inCourse,
          ids: withEmail.map((p) => p.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر الإرسال.");
      setMailResult(
        test
          ? "أُرسلت رسالة تجربة إلى بريدك."
          : `تم إرسال ${data.sent} من ${data.total}${data.failed ? ` (فشل ${data.failed})` : ""}.`
      );
    } catch (e) {
      setMailResult(e instanceof Error ? e.message : "حدث خطأ.");
    } finally {
      setMailBusy(false);
    }
  }

  function exportExcel() {
    const blob = buildXlsx(
      "الجمهور",
      ["الاسم", "الجوال", "البريد الإلكتروني"],
      audience.map((p) => [p.full_name || "", p.phone || "", p.email || ""]),
      [30, 18, 34]
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "جمهور الحملات.xlsx";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const sentCount = audience.filter((p) => sent[p.id]).length;

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link
          href="/trainer"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#9d6d2a]"
        >
          <ArrowRight size={16} /> العودة إلى لوحة المدربة
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1e6d3] text-[#b88739]">
            <Megaphone size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">الجمهور والحملات</h1>
            <p className="text-sm text-[#657487]">
              أرسلي أحدث البرامج للمتدربات اللاتي وافقن على استقبال العروض فقط.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 text-[#657487]">
            <Loader2 className="animate-spin" size={18} /> جاري التحميل...
          </div>
        ) : (
          <>
            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              {[
                ["كل المتدربات", profiles.length],
                ["وافقن على العروض", consenting.length],
                ["الجمهور الحالي (بعد الفلاتر)", audience.length],
              ].map(([label, value]) => (
                <div
                  key={label as string}
                  className="rounded-2xl border border-[#eee5d8] bg-white p-4 shadow-sm"
                >
                  <p className="text-xs text-[#728196]">{label}</p>
                  <p className="mt-1 text-3xl font-extrabold">{value}</p>
                </div>
              ))}
            </div>

            {profiles.length - consenting.length > 0 && (
              <p className="mb-5 flex items-center gap-2 text-xs text-[#657487]">
                <Users size={14} />
                {profiles.length - consenting.length} متدربة لم توافق على استقبال العروض ولا
                تظهر هنا.
              </p>
            )}

            <div className="mb-5 grid gap-3 rounded-2xl border border-[#eadfce] bg-white p-4 shadow-sm sm:grid-cols-3">
              <div className="relative">
                <Search
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9aa5b3]"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="بحث بالاسم أو الجوال أو البريد"
                  className="input-style pr-9"
                />
              </div>
              <select
                value={inCourse}
                onChange={(e) => setInCourse(e.target.value)}
                className="input-style"
              >
                <option value="">مسجّلات في أي دورة</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    مسجّلات في: {c.title}
                  </option>
                ))}
              </select>
              <select
                value={notInCourse}
                onChange={(e) => setNotInCourse(e.target.value)}
                className="input-style"
              >
                <option value="">بدون استثناء</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    غير مسجّلات في: {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-5 rounded-2xl border border-[#eadfce] bg-white p-4 shadow-sm">
              <label className="mb-3 flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={includeAll && !!inCourse}
                  disabled={!inCourse}
                  onChange={(e) => setIncludeAll(e.target.checked)}
                  className="mt-1"
                />
                <span>
                  <b>رسالة لمتدربات البرنامج المختار</b> (تشمل كل المسجّلات حتى من لم توافق على
                  العروض). اختاري البرنامج من القائمة أعلاه أولًا.
                </span>
              </label>
              <label className="mb-2 block text-sm font-bold">
                نص الحملة{" "}
                <span className="text-xs font-normal text-[#657487]">
                  (استخدمي {"{الاسم}"} ليُستبدل باسم كل متدربة)
                </span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={9}
                className="input-style w-full leading-7"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={exportExcel}
                  disabled={!audience.length}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#eadfce] px-4 py-2.5 text-sm font-bold disabled:opacity-50"
                >
                  <Download size={16} /> تصدير Excel ({audience.length})
                </button>
                <button
                  onClick={() =>
                    copy("emails", withEmail.map((p) => p.email).join(", "))
                  }
                  disabled={!withEmail.length}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#eadfce] px-4 py-2.5 text-sm font-bold disabled:opacity-50"
                >
                  {copied === "emails" ? <Check size={16} /> : <Mail size={16} />}
                  نسخ الإيميلات للإرسال المخفي ({withEmail.length})
                </button>
                <button
                  onClick={() =>
                    copy(
                      "phones",
                      withPhone.map((p) => toWhatsappNumber(p.phone)).join("\n")
                    )
                  }
                  disabled={!withPhone.length}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#eadfce] px-4 py-2.5 text-sm font-bold disabled:opacity-50"
                >
                  {copied === "phones" ? <Check size={16} /> : <Copy size={16} />}
                  نسخ الأرقام ({withPhone.length})
                </button>
              </div>
              <div className="mt-4 rounded-xl bg-[#faf8f4] p-3">
                <label className="mb-1 block text-xs font-bold text-[#657487]">
                  إرسال بالبريد الإلكتروني (يُضاف رابط إيقاف الاستقبال تلقائيًا)
                </label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="عنوان الرسالة"
                  className="input-style mb-2 w-full"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => sendEmails(true)}
                    disabled={mailBusy}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#b88739] px-4 py-2.5 text-sm font-bold text-[#9d6d2a] disabled:opacity-50"
                  >
                    {mailBusy ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                    تجربة على بريدي
                  </button>
                  <button
                    onClick={() => sendEmails(false)}
                    disabled={mailBusy || !withEmail.length}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                  >
                    <Mail size={16} /> إرسال لـ {withEmail.length} متدربة
                  </button>
                </div>
                {mailResult && (
                  <p className="mt-2 text-xs font-bold text-[#102f4c]">{mailResult}</p>
                )}
              </div>
              <p className="mt-3 text-xs leading-6 text-[#8a96a5]">
                عند إرسال البريد الجماعي ضعي الإيميلات في خانة «نسخة مخفية (Bcc)» حتى لا ترى
                المتدربات عناوين بعضهن.
              </p>
            </div>

            <div className="mb-3 flex flex-wrap items-center gap-3 rounded-2xl border border-[#eadfce] bg-white p-3 text-sm">
              <b>
                المحدَّدات للإرسال: {audience.length} من {filtered.length}
              </b>
              <button
                onClick={() => setExcluded({})}
                className="rounded-lg border border-[#eadfce] px-3 py-1 font-bold"
              >
                تحديد الكل
              </button>
              <button
                onClick={() =>
                  setExcluded(Object.fromEntries(filtered.map((p) => [p.id, true])))
                }
                className="rounded-lg border border-[#eadfce] px-3 py-1 font-bold"
              >
                إلغاء تحديد الكل
              </button>
            </div>

            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">المتدربات وإرسال واتساب</h2>
              <span className="text-xs text-[#657487]">
                أُرسل: {sentCount} / {withPhone.length}
              </span>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#eadfce] bg-white p-8 text-center text-[#657487]">
                {consenting.length === 0
                  ? "لا توجد متدربات وافقن على العروض بعد. تظهر هنا من تفعّل الموافقة عند إكمال ملفها أو من حسابها."
                  : "لا توجد نتائج مطابقة للفلاتر."}
              </div>
            ) : (
              <div className="grid gap-2">
                {filtered.map((p) => {
                  const wa = toWhatsappNumber(p.phone);
                  return (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eadfce] bg-white p-3 shadow-sm"
                    >
                      <label className="flex cursor-pointer items-center gap-3">
                        <input
                          type="checkbox"
                          checked={!excluded[p.id]}
                          onChange={(e) =>
                            setExcluded((x) => ({ ...x, [p.id]: !e.target.checked }))
                          }
                        />
                      <div>
                        <p className="font-bold">{p.full_name || "—"}</p>
                        <p className="text-xs text-[#657487]" dir="ltr" style={{ textAlign: "right" }}>
                          {p.phone || "بدون جوال"} {p.email ? ` · ${p.email}` : ""}
                        </p>
                      </div>
                      </label>
                      {wa ? (
                        <a
                          href={`https://wa.me/${wa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            navigator.clipboard
                              ?.writeText(message.replace(/\{الاسم\}/g, firstName(p)))
                              .catch(() => {});
                            setSent((s) => ({ ...s, [p.id]: true }));
                          }}
                          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${
                            sent[p.id]
                              ? "border border-green-300 bg-green-50 text-green-800"
                              : "bg-[#25D366] text-white"
                          }`}
                        >
                          {sent[p.id] ? <Check size={16} /> : <MessageCircle size={16} />}
                          {sent[p.id] ? "تم النسخ والفتح" : "نسخ الرسالة وفتح المحادثة"}
                        </a>
                      ) : (
                        <span className="text-xs text-[#9aa5b3]">لا يوجد رقم صالح</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
