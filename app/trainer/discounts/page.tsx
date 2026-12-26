"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Loader2, Plus, RefreshCw, Tag, Trash2 } from "lucide-react";

type Course = { id: string; title: string };

type DiscountCode = {
  id: string;
  code: string;
  course_id: string | null;
  amount: number;
  max_uses: number | null;
  expires_at: string | null;
  is_active: boolean;
  note: string | null;
  created_at: string;
};

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function randomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export default function DiscountsPage() {
  const [codes, setCodes] = useState<DiscountCode[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [used, setUsed] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [code, setCode] = useState(randomCode());
  const [courseId, setCourseId] = useState("");
  const [amount, setAmount] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expires, setExpires] = useState("");
  const [note, setNote] = useState("");

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const api = useCallback(
    async (path: string, init?: RequestInit) => {
      const token = getToken();
      if (!base || !key || !token) {
        throw new Error("انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول من جديد.");
      }
      const res = await fetch(`${base}/rest/v1/${path}`, {
        ...init,
        headers: {
          apikey: key,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          ...(init?.headers || {}),
        },
        cache: "no-store",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg: string = body?.message || "تعذر تنفيذ العملية.";
        if (msg.includes("duplicate") || msg.includes("discount_codes_code_uq")) {
          throw new Error("هذا الكود مستخدم مسبقًا، يُرجى اختيار كود آخر.");
        }
        throw new Error(msg);
      }
      if (res.status === 204) return null;
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    },
    [base, key]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [c, cs, regs] = await Promise.all([
        api("discount_codes?select=*&order=created_at.desc"),
        api("courses?select=id,title&order=created_at.desc"),
        api(
          "course_registrations?select=discount_code_id,registration_status&discount_code_id=not.is.null"
        ),
      ]);
      setCodes(c || []);
      setCourses(cs || []);
      const map: Record<string, number> = {};
      (regs || []).forEach((r: { discount_code_id: string; registration_status: string }) => {
        if (["rejected", "cancelled"].includes(r.registration_status)) return;
        map[r.discount_code_id] = (map[r.discount_code_id] || 0) + 1;
      });
      setUsed(map);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر تحميل البيانات.");
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const cleaned = code.trim().toUpperCase();
    const amt = Number(amount);
    if (!cleaned) return setError("إدخال الكود.");
    if (!amt || amt <= 0) return setError("إدخال مبلغ الخصم بالريال.");
    setSaving(true);
    try {
      await api("discount_codes", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          code: cleaned,
          course_id: courseId || null,
          amount: amt,
          max_uses: maxUses ? Number(maxUses) : null,
          expires_at: expires ? new Date(`${expires}T23:59:59`).toISOString() : null,
          note: note.trim() || null,
        }),
      });
      setMessage(`تم إنشاء الكود ${cleaned}`);
      setCode(randomCode());
      setAmount("");
      setMaxUses("");
      setExpires("");
      setNote("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر إنشاء الكود.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item: DiscountCode) {
    setError("");
    try {
      await api(`discount_codes?id=eq.${item.id}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ is_active: !item.is_active }),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر التحديث.");
    }
  }

  async function remove(item: DiscountCode) {
    if (
      !window.confirm(
        `حذف الكود ${item.code}؟ التسجيلات السابقة التي استخدمته تبقى كما هي.`
      )
    )
      return;
    setError("");
    try {
      await api(`discount_codes?id=eq.${item.id}`, {
        method: "DELETE",
        headers: { Prefer: "return=minimal" },
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر الحذف.");
    }
  }

  const courseName = (id: string | null) =>
    id ? courses.find((c) => c.id === id)?.title || "دورة" : "كل الدورات";

  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] text-[#1d3540]">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link
          href="/trainer"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
        >
          <ArrowRight size={16} /> العودة إلى لوحة المدربة
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3efec] text-[#2a6670]">
            <Tag size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">أكواد الخصم</h1>
            <p className="text-sm text-[#4a6470]">
              تحديد مبلغ الخصم وعدد المتدربين المستفيدين (مثل أول 30 متدربًا) لتحفيز التسجيل المبكر.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-bold text-green-700">
            {message}
          </div>
        )}

        <form
          onSubmit={create}
          className="mb-8 grid gap-4 rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <div>
            <label className="mb-2 block text-sm font-bold">الكود</label>
            <div className="flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                dir="ltr"
                className="input-style flex-1"
              />
              <button
                type="button"
                onClick={() => setCode(randomCode())}
                className="rounded-xl border border-[#cfe0dc] px-3"
                title="كود عشوائي"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold">تنطبق على</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="input-style"
            >
              <option value="">كل الدورات</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold">مبلغ الخصم (ر.س) *</label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-style"
              placeholder="50"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold">
              عدد المتدربين المستفيدين (تركه فارغًا لغير محدود)
            </label>
            <input
              type="number"
              min="1"
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              className="input-style"
              placeholder="30"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold">تاريخ الانتهاء (اختياري)</label>
            <input
              type="date"
              value={expires}
              onChange={(e) => setExpires(e.target.value)}
              className="input-style"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold">ملاحظة داخلية (اختياري)</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="input-style"
              placeholder="مثل: عرض التسجيل المبكر"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1d3540] px-6 py-3 font-bold text-white disabled:opacity-60"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
              إنشاء الكود
            </button>
          </div>
        </form>

        <h2 className="mb-3 text-lg font-extrabold">الأكواد الحالية</h2>

        {loading ? (
          <div className="flex items-center gap-2 text-[#4a6470]">
            <Loader2 className="animate-spin" size={18} /> جاري التحميل...
          </div>
        ) : codes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfe0dc] bg-white p-8 text-center text-[#4a6470]">
            لا توجد أكواد بعد.
          </div>
        ) : (
          <div className="grid gap-3">
            {codes.map((item) => {
              const count = used[item.id] || 0;
              const expired = item.expires_at && new Date(item.expires_at) < new Date();
              const full = item.max_uses !== null && count >= item.max_uses;
              const state = !item.is_active
                ? "متوقف"
                : expired
                ? "منتهي"
                : full
                ? "اكتملت الكمية"
                : "فعّال";
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm"
                >
                  <div>
                    <p className="font-mono text-xl font-extrabold tracking-wider" dir="ltr">
                      {item.code}
                    </p>
                    <p className="mt-1 text-sm text-[#4a6470]">
                      خصم {Number(item.amount).toLocaleString()} ر.س — {courseName(item.course_id)}
                    </p>
                    {item.note && <p className="mt-1 text-xs text-[#5d7682]">{item.note}</p>}
                  </div>

                  <div className="text-sm">
                    <p>
                      الاستخدام: <b>{count}</b>
                      {item.max_uses !== null ? ` / ${item.max_uses}` : " (غير محدود)"}
                    </p>
                    {item.expires_at && (
                      <p className="text-xs text-[#4a6470]">
                        ينتهي {new Date(item.expires_at).toLocaleDateString("ar-SA")}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        state === "فعّال"
                          ? "bg-green-50 text-green-700"
                          : "bg-[#f1ece2] text-[#8a6a35]"
                      }`}
                    >
                      {state}
                    </span>
                    <button
                      onClick={() => toggle(item)}
                      className="rounded-xl border border-[#cfe0dc] px-3 py-2 text-xs font-bold"
                    >
                      {item.is_active ? "إيقاف" : "تفعيل"}
                    </button>
                    <button
                      onClick={() => remove(item)}
                      className="rounded-xl border border-red-200 p-2 text-red-600"
                      title="حذف"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
