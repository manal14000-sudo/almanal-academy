"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Download, GraduationCap, Loader2, Search } from "lucide-react";
import { certificateNumber, downloadCertificate } from "@/lib/certificate-pdf";

type Course = {
  id: string;
  title: string;
  training_hours: number | null;
  start_at: string | null;
  end_at: string | null;
  training_days: number | null;
  certificate_enabled: boolean | null;
};

type Row = {
  registrationId: string;
  traineeId: string;
  name: string;
  recordNo: string;
};

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

export default function CertificatesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRows, setLoadingRows] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const api = useCallback(
    async (path: string) => {
      const token = getToken();
      if (!base || !key || !token) {
        throw new Error("انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول من جديد.");
      }
      const res = await fetch(`${base}/rest/v1/${path}`, {
        headers: { apikey: key, Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) throw new Error("تعذر تحميل البيانات.");
      return res.json();
    },
    [base, key]
  );

  useEffect(() => {
    (async () => {
      try {
        const data: Course[] = await api(
          "courses?select=id,title,training_hours,training_days,start_at,end_at,certificate_enabled&order=created_at.desc"
        );
        setCourses(data || []);
        if (data?.length) setCourseId(data[0].id);
      } catch (e) {
        setError(e instanceof Error ? e.message : "حدث خطأ.");
      } finally {
        setLoading(false);
      }
    })();
  }, [api]);

  useEffect(() => {
    if (!courseId) return;
    (async () => {
      setLoadingRows(true);
      setError("");
      try {
        const regs: { id: string; trainee_id: string }[] = await api(
          `course_registrations?select=id,trainee_id&course_id=eq.${courseId}&registration_status=eq.approved&payment_status=eq.paid`
        );
        let profiles: {
          id: string;
          full_name: string | null;
          training_record_number: string | null;
        }[] = [];
        if (regs.length) {
          const ids = regs.map((r) => r.trainee_id).join(",");
          profiles = await api(
            `profiles?select=id,full_name,training_record_number&id=in.(${ids})`
          );
        }
        const map = new Map(profiles.map((p) => [p.id, p]));
        setRows(
          regs
            .map((r) => ({
              registrationId: r.id,
              traineeId: r.trainee_id,
              name: map.get(r.trainee_id)?.full_name || "—",
              recordNo: map.get(r.trainee_id)?.training_record_number || "",
            }))
            .sort((a, b) => a.name.localeCompare(b.name, "ar"))
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "حدث خطأ.");
      } finally {
        setLoadingRows(false);
      }
    })();
  }, [courseId, api]);

  const course = courses.find((c) => c.id === courseId);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return rows;
    return rows.filter((r) => r.name.includes(q) || r.recordNo.includes(q));
  }, [rows, query]);

  function make(row: Row) {
    if (!course) return;
    downloadCertificate(
      {
        traineeName: row.name,
        courseTitle: course.title,
        hours: course.training_hours,
        startDate: course.start_at,
        endDate: course.end_at,
        days: course.training_days,
        certificateNo: certificateNumber(row.registrationId),
      },
      `شهادة - ${row.name} - ${course.title}.pdf`
    );
  }

  async function downloadOne(row: Row) {
    setBusy(row.registrationId);
    await new Promise((r) => setTimeout(r, 30));
    make(row);
    setBusy(null);
  }

  async function downloadAll() {
    setBusy("all");
    for (const row of filtered) {
      make(row);
      await new Promise((r) => setTimeout(r, 700));
    }
    setBusy(null);
  }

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
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">الشهادات</h1>
            <p className="text-sm text-[#657487]">
              تُصدر الشهادة باسم المتدربة تلقائيًا بصيغة PDF للمعتمدات والمسددات في الدورة.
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
            <div className="mb-4 grid gap-3 rounded-2xl border border-[#eadfce] bg-white p-4 shadow-sm sm:grid-cols-[1fr_1fr_auto]">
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

              <div className="relative">
                <Search
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9aa5b3]"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="بحث بالاسم أو رقم السجل"
                  className="input-style pr-9"
                />
              </div>

              <button
                onClick={downloadAll}
                disabled={!filtered.length || busy !== null}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
              >
                {busy === "all" ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Download size={16} />
                )}
                تحميل الكل ({filtered.length})
              </button>
            </div>

            {course && course.certificate_enabled === false && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                ملاحظة: خيار «الشهادة» غير مفعّل لهذه الدورة في إعداداتها، لذا لن تظهر الشهادة للمتدربات
                في حساباتهن حتى تفعّليه. ما زال بإمكانك تحميلها من هنا.
              </div>
            )}

            {course && !course.end_at && !course.start_at && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                لم تُحدد تواريخ الدورة (من/إلى)، فسيُكتب في الشهادة تاريخ اليوم. حدديها من تعديل الدورة.
              </div>
            )}

            {loadingRows ? (
              <div className="flex items-center gap-2 text-[#657487]">
                <Loader2 className="animate-spin" size={18} /> جاري التحميل...
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#eadfce] bg-white p-8 text-center text-[#657487]">
                لا توجد متدربات معتمدات ومسددات في هذه الدورة بعد.
              </div>
            ) : (
              <div className="grid gap-3">
                {filtered.map((row) => (
                  <div
                    key={row.registrationId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eadfce] bg-white p-4 shadow-sm"
                  >
                    <div>
                      <p className="font-bold">{row.name}</p>
                      <p className="mt-1 text-xs text-[#657487]" dir="ltr" style={{ textAlign: "right" }}>
                        {row.recordNo ? `${row.recordNo} · ` : ""}
                        {certificateNumber(row.registrationId)}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadOne(row)}
                      disabled={busy !== null}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#b88739] px-4 py-2 text-sm font-bold text-[#9d6d2a] disabled:opacity-50"
                    >
                      {busy === row.registrationId ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Download size={16} />
                      )}
                      تحميل الشهادة
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
