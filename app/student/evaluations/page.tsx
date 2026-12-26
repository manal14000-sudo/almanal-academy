"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Star } from "lucide-react";
import { evalSections } from "@/lib/evaluation-questions";

type Item = {
  course_id: string;
  title: string;
  end_at: string | null;
  evaluated: boolean;
  guest_trainer_name: string | null;
  has_training_bag: boolean | null;
};

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function Stars({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-bold">{label}</span>
      <div className="flex gap-1" dir="ltr">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-label={`${n} من 5`}
            className="p-0.5"
          >
            <Star
              size={26}
              className={n <= value ? "fill-[#2a6670] text-[#2a6670]" : "text-[#d8cdb9]"}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function EvalForm({ item, onDone }: { item: Item; onDone: () => void }) {
  const [overall, setOverall] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const sections = evalSections({
    guestTrainer: item.guest_trainer_name,
    hasBag: item.has_training_bag,
  });
  const [recommend, setRecommend] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit() {
    if (!overall) {
      setErr("اختيار تقييمك العام للدورة أولًا.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const res = await fetch(`${base}/rest/v1/rpc/submit_course_evaluation`, {
        method: "POST",
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          Authorization: `Bearer ${getToken() || ""}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          p_course_id: item.course_id,
          p_overall: overall,
          p_answers: Object.fromEntries(Object.entries(answers).filter(([, v]) => v > 0)),
          p_recommend: recommend,
          p_comment: comment,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.message || "تعذر إرسال التقييم.");
      }
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "حدث خطأ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 grid gap-3 border-t border-[#f0e8da] pt-4">
      <p className="text-xs leading-6 text-[#4a6470]">
        تقييم كل بند من 1 إلى 5 نجوم. يُرجى ترك البند بدون تقييم إذا لا ينطبق عليك.
      </p>

      {sections.map((sec) => (
        <div key={sec.id} className="rounded-xl bg-[#f2f7f6] p-3">
          <h3 className="mb-2 text-sm font-extrabold text-[#2a6670]">{sec.title}</h3>
          <div className="grid gap-2">
            {sec.questions.map((q) => (
              <Stars
                key={q.key}
                label={q.text}
                value={answers[q.key] || 0}
                onChange={(n) =>
                  setAnswers((a) => ({ ...a, [q.key]: a[q.key] === n ? 0 : n }))
                }
              />
            ))}
          </div>
        </div>
      ))}

      <div className="rounded-xl border border-[#2a6670]/40 p-3">
        <Stars value={overall} onChange={setOverall} label="التقييم العام للدورة *" />
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-bold">هل الدورة تستحق الترشيح لغيرك؟</span>
        <div className="flex gap-2">
          {[
            [true, "نعم"],
            [false, "لا"],
          ].map(([v, l]) => (
            <button
              key={String(l)}
              type="button"
              onClick={() => setRecommend(v as boolean)}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold ${
                recommend === v
                  ? "border-[#1d3540] bg-[#1d3540] text-white"
                  : "border-[#cfe0dc] bg-[#f2f7f6]"
              }`}
            >
              {l as string}
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={4}
        placeholder="ما الذي أعجبك؟ وما اقتراحاتك للتحسين؟ (اختياري)"
        className="input-style w-full leading-7"
      />

      {err && <p className="text-sm font-bold text-red-700">{err}</p>}

      <button
        onClick={submit}
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d3540] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        {item.evaluated ? "تحديث التقييم" : "إرسال التقييم"}
      </button>
    </div>
  );
}

export default function StudentEvaluationsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);
  const [thanks, setThanks] = useState(false);

  async function load() {
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const token = getToken();
    if (!base || !token) {
      window.location.href = "/login?next=/student/evaluations";
      return;
    }
    const res = await fetch(`${base}/rest/v1/rpc/my_evaluable_courses`, {
      method: "POST",
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    if (res.status === 401) {
      window.location.href = "/login?next=/student/evaluations";
      return;
    }
    setItems(res.ok ? await res.json() : []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] text-[#1d3540]">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link
          href="/student"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
        >
          <ArrowRight size={16} /> العودة إلى حسابي
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3efec] text-[#2a6670]">
            <Star size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">تقييم الدورات</h1>
            <p className="text-sm text-[#4a6470]">رأيك يطوّر برامجنا القادمة، وهو يصل للمدربة.</p>
          </div>
        </div>

        {thanks && (
          <p className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-bold text-green-800">
            <CheckCircle2 size={18} /> شكرًا لك، وصل تقييمك.
          </p>
        )}

        {loading ? (
          <div className="flex items-center gap-2 text-[#4a6470]">
            <Loader2 className="animate-spin" size={18} /> جاري التحميل...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfe0dc] bg-white p-8 text-center leading-8 text-[#4a6470]">
            لا توجد دورات متاحة للتقييم الآن. يفتح التقييم بعد انتهاء الدورة المسجّلة لك.
          </div>
        ) : (
          <div className="grid gap-3">
            {items.map((it) => (
              <div
                key={it.course_id}
                className="rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold">{it.title}</p>
                  {it.evaluated && open !== it.course_id ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-green-700">
                      <CheckCircle2 size={14} /> تم التقييم
                    </span>
                  ) : null}
                  <button
                    onClick={() => setOpen(open === it.course_id ? null : it.course_id)}
                    className="rounded-xl border border-[#2a6670] px-4 py-2 text-sm font-bold text-[#2a6670]"
                  >
                    {open === it.course_id ? "إغلاق" : it.evaluated ? "تعديل تقييمي" : "تقييم الدورة"}
                  </button>
                </div>
                {open === it.course_id && (
                  <EvalForm
                    item={it}
                    onDone={() => {
                      setOpen(null);
                      setThanks(true);
                      load();
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
