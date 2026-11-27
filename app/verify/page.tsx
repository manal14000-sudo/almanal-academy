"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Loader2, Search, ShieldX } from "lucide-react";

type Result = {
  name: string;
  course: string;
  hours: number | null;
  start_at: string | null;
  end_at: string | null;
  number: string;
};

function fmt(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function Inner() {
  const initial = useSearchParams().get("c") || "";
  const [code, setCode] = useState(initial);
  const [state, setState] = useState<"idle" | "loading" | "valid" | "invalid" | "error">("idle");
  const [res, setRes] = useState<Result | null>(null);

  async function check(value: string) {
    const v = value.trim();
    if (!v) return;
    setState("loading");
    try {
      const r = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/verify_certificate`,
        {
          method: "POST",
          headers: {
            apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ p_code: v }),
        }
      );
      if (!r.ok) throw new Error();
      const data: Result | null = await r.json();
      if (data) {
        setRes(data);
        setState("valid");
      } else {
        setRes(null);
        setState("invalid");
      }
    } catch {
      setState("error");
    }
  }

  useEffect(() => {
    if (initial) check(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#f8f5ef] p-5 text-[#102f4c]">
      <div className="w-full max-w-lg rounded-3xl border border-[#eadfce] bg-white p-7 shadow-sm">
        <h1 className="text-center text-2xl font-extrabold">أكاديمية أعماق</h1>
        <p className="mt-1 text-center text-sm text-[#657487]">التحقق من صحة الشهادة</p>

        <form
          className="mt-6 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            check(code);
          }}
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="رقم الشهادة مثل AA-1A2B3C4D"
            dir="ltr"
            className="min-w-0 flex-1 rounded-xl border border-[#e6dccb] px-3 py-3 text-sm outline-none focus:border-[#b88739]"
          />
          <button
            type="submit"
            disabled={state === "loading"}
            className="inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {state === "loading" ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            تحقق
          </button>
        </form>

        {state === "valid" && res && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-2 font-extrabold text-emerald-700">
              <BadgeCheck size={22} /> شهادة صحيحة
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-[#657487]">المتدربة</dt>
                <dd className="font-bold">{res.name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#657487]">البرنامج</dt>
                <dd className="font-bold">{res.course}</dd>
              </div>
              {res.hours ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-[#657487]">الساعات</dt>
                  <dd className="font-bold">{res.hours} ساعة</dd>
                </div>
              ) : null}
              {res.end_at || res.start_at ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-[#657487]">التاريخ</dt>
                  <dd className="font-bold" dir="ltr">
                    {fmt(res.start_at)}
                    {res.start_at && res.end_at ? " - " : ""}
                    {fmt(res.end_at)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3">
                <dt className="text-[#657487]">رقم الشهادة</dt>
                <dd className="font-bold" dir="ltr">{res.number}</dd>
              </div>
            </dl>
          </div>
        )}

        {state === "invalid" && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-700">
            <div className="flex items-center gap-2 font-extrabold">
              <ShieldX size={22} /> لم نجد شهادة بهذا الرقم
            </div>
            <p className="mt-2 text-sm">تأكدي من كتابة الرقم كما في الشهادة، أو تواصلي مع الأكاديمية.</p>
          </div>
        )}

        {state === "error" && (
          <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            تعذر التحقق الآن. حاولي مرة أخرى بعد قليل.
          </p>
        )}
      </div>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
