"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Loader2, Star, ThumbsUp } from "lucide-react";
import { evalSections } from "@/lib/evaluation-questions";

type Course = {
  id: string;
  title: string;
  end_at: string | null;
  evaluation_open: boolean | null;
  guest_trainer_name: string | null;
  has_training_bag: boolean | null;
};
type Ev = {
  course_id: string;
  rating_overall: number;
  answers: Record<string, number> | null;
  would_recommend: boolean | null;
  comment: string | null;
  created_at: string;
};

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function avg(list: (number | null)[]) {
  const v = list.filter((x): x is number => typeof x === "number");
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

function Bar({ label, value }: { label: string; value: number | null }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-bold">{label}</span>
        <span className="font-extrabold">{value === null ? "—" : value.toFixed(1)} / 5</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-[#e3efec]">
        <div
          className="h-full rounded-full bg-[#2a6670]"
          style={{ width: `${value === null ? 0 : (value / 5) * 100}%` }}
        />
      </div>
    </div>
  );
}

export default function TrainerEvaluationsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [evs, setEvs] = useState<Ev[]>([]);
  const [courseId, setCourseId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toggling, setToggling] = useState(false);

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  function headers() {
    return {
      apikey: key || "",
      Authorization: `Bearer ${getToken() || ""}`,
      "Content-Type": "application/json",
    };
  }

  useEffect(() => {
    (async () => {
      try {
        const [c, e] = await Promise.all([
          fetch(`${base}/rest/v1/courses?select=id,title,end_at,evaluation_open,guest_trainer_name,has_training_bag&order=created_at.desc`, {
            headers: headers(),
            cache: "no-store",
          }),
          fetch(
            `${base}/rest/v1/course_evaluations?select=course_id,rating_overall,answers,would_recommend,comment,created_at&order=created_at.desc`,
            { headers: headers(), cache: "no-store" }
          ),
        ]);
        if (!c.ok) throw new Error("تعذر تحميل الدورات.");
        const cs: Course[] = await c.json();
        setCourses(cs);
        setEvs(e.ok ? await e.json() : []);
        if (cs[0]) setCourseId(cs[0].id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "حدث خطأ.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const course = courses.find((c) => c.id === courseId);
  const list = useMemo(() => evs.filter((e) => e.course_id === courseId), [evs, courseId]);

  const ended = !!course?.end_at && new Date(course.end_at).getTime() <= Date.now();
  const isOpen = ended || !!course?.evaluation_open;

  async function toggleOpen() {
    if (!course) return;
    setToggling(true);
    try {
      const res = await fetch(`${base}/rest/v1/courses?id=eq.${course.id}`, {
        method: "PATCH",
        headers: { ...headers(), Prefer: "return=minimal" },
        body: JSON.stringify({ evaluation_open: !course.evaluation_open }),
      });
      if (!res.ok) throw new Error("تعذر تغيير حالة التقييم.");
      setCourses((cs) =>
        cs.map((c) => (c.id === course.id ? { ...c, evaluation_open: !c.evaluation_open } : c))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ.");
    } finally {
      setToggling(false);
    }
  }

  const rec = list.filter((e) => e.would_recommend !== null);
  const recPct = rec.length
    ? Math.round((rec.filter((e) => e.would_recommend).length / rec.length) * 100)
    : null;

  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] text-[#1d3540]">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Link
          href="/trainer"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
        >
          <ArrowRight size={16} /> العودة إلى لوحة المدربة
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3efec] text-[#2a6670]">
            <Star size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">تقييمات الدورات</h1>
            <p className="text-sm text-[#4a6470]">
              آراء المتدربات بعد الدورة. التعليقات تظهر بدون أسماء.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 text-[#4a6470]">
            <Loader2 className="animate-spin" size={18} /> جاري التحميل...
          </div>
        ) : (
          <>
            <div className="mb-4 grid gap-3 rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto]">
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="input-style"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <button
                onClick={toggleOpen}
                disabled={toggling || ended}
                className="rounded-xl border border-[#2a6670] px-4 py-2.5 text-sm font-bold text-[#2a6670] disabled:opacity-50"
              >
                {ended
                  ? "مفتوح (انتهت الدورة)"
                  : course?.evaluation_open
                  ? "إغلاق التقييم"
                  : "فتح التقييم الآن"}
              </button>
            </div>

            <p className="mb-4 text-xs text-[#4a6470]">
              حالة التقييم: {isOpen ? "مفتوح للمتدربات المعتمدات والمسددات" : "مغلق، يفتح تلقائيًا عند انتهاء الدورة أو يدويًا بالزر"}.
            </p>

            {list.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#cfe0dc] bg-white p-8 text-center text-[#4a6470]">
                لا توجد تقييمات لهذه الدورة بعد.
              </div>
            ) : (
              <>
                <div className="mb-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm">
                    <p className="text-xs text-[#4a6470]">عدد التقييمات</p>
                    <p className="mt-1 text-3xl font-extrabold">{list.length}</p>
                  </div>
                  <div className="rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm">
                    <p className="text-xs text-[#4a6470]">التقييم العام</p>
                    <p className="mt-1 text-3xl font-extrabold">
                      {avg(list.map((e) => e.rating_overall))?.toFixed(1)}
                      <span className="text-base font-bold text-[#4a6470]"> / 5</span>
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm">
                    <p className="flex items-center gap-1 text-xs text-[#4a6470]">
                      <ThumbsUp size={12} /> يرشّحن الدورة
                    </p>
                    <p className="mt-1 text-3xl font-extrabold">{recPct === null ? "—" : `${recPct}%`}</p>
                  </div>
                </div>

                {evalSections({
                  guestTrainer: course?.guest_trainer_name,
                  hasBag: course?.has_training_bag,
                }).map((sec) => {
                  const secAvg = avg(
                    list.flatMap((e) => sec.questions.map((q) => e.answers?.[q.key] ?? null))
                  );
                  return (
                    <div
                      key={sec.id}
                      className="mb-4 grid gap-3 rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between border-b border-[#f0e8da] pb-2">
                        <h3 className="font-extrabold text-[#2a6670]">{sec.title}</h3>
                        <span className="text-sm font-extrabold">
                          {secAvg === null ? "—" : secAvg.toFixed(1)} / 5
                        </span>
                      </div>
                      {sec.questions.map((q) => (
                        <Bar
                          key={q.key}
                          label={q.text}
                          value={avg(list.map((e) => e.answers?.[q.key] ?? null))}
                        />
                      ))}
                    </div>
                  );
                })}

                <h2 className="mb-2 text-lg font-extrabold">التعليقات</h2>
                <div className="grid gap-2">
                  {list.filter((e) => e.comment).length === 0 ? (
                    <p className="text-sm text-[#4a6470]">لا توجد تعليقات مكتوبة.</p>
                  ) : (
                    list
                      .filter((e) => e.comment)
                      .map((e, i) => (
                        <div
                          key={i}
                          className="rounded-2xl border border-[#cfe0dc] bg-white p-4 leading-8 shadow-sm"
                        >
                          <p className="mb-1 text-xs font-bold text-[#2a6670]">
                            {"★".repeat(e.rating_overall)}
                          </p>
                          {e.comment}
                        </div>
                      ))
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
