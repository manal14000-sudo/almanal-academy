"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  GraduationCap,
  Loader2,
  Search,
  Star,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";
import { buildXlsx } from "@/lib/xlsx-lite";

type Period = "month" | "3months" | "year" | "all";
type Reg = {
  id: string;
  course_id: string;
  trainee_id: string;
  registration_status: string | null;
  payment_status: string | null;
  amount_due: number | null;
  created_at: string | null;
};
type Crs = { id: string; title: string; certificate_enabled: boolean | null };
type Ev = { course_id: string; rating_overall: number };

const PERIODS: { key: Period; label: string }[] = [
  { key: "month", label: "هذا الشهر" },
  { key: "3months", label: "آخر 3 أشهر" },
  { key: "year", label: "هذا العام" },
  { key: "all", label: "الكل" },
];

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function sinceDate(p: Period) {
  const d = new Date();
  if (p === "month") return new Date(d.getFullYear(), d.getMonth(), 1);
  if (p === "3months") return new Date(d.getFullYear(), d.getMonth() - 2, 1);
  if (p === "year") return new Date(d.getFullYear(), 0, 1);
  return null;
}

const money = (n: number) => `${n.toLocaleString("en-US")} ر.س`;

export default function ReportsPage() {
  const [regs, setRegs] = useState<Reg[]>([]);
  const [courses, setCourses] = useState<Crs[]>([]);
  const [evs, setEvs] = useState<Ev[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<Period>("all");

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
    const token = getToken();
    if (!token) {
      window.location.href = "/login";
      return;
    }
    const headers = { apikey: key, Authorization: `Bearer ${token}` };
    (async () => {
      try {
        const [r, c, e] = await Promise.all([
          fetch(
            `${base}/rest/v1/course_registrations?select=id,course_id,trainee_id,registration_status,payment_status,amount_due,created_at`,
            { headers, cache: "no-store" }
          ),
          fetch(`${base}/rest/v1/courses?select=id,title,certificate_enabled&order=created_at.desc`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${base}/rest/v1/course_evaluations?select=course_id,rating_overall`, {
            headers,
            cache: "no-store",
          }),
        ]);
        if (r.status === 401) throw new Error("انتهت الجلسة. سجلي الدخول مرة أخرى.");
        if (!r.ok || !c.ok) throw new Error("تعذر تحميل التقارير.");
        setRegs(await r.json());
        setCourses(await c.json());
        setEvs(e.ok ? await e.json() : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "حدث خطأ.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const rows = useMemo(() => {
    const since = sinceDate(period);
    const term = search.trim().toLowerCase();
    const inPeriod = regs.filter(
      (r) => !since || (r.created_at && new Date(r.created_at) >= since)
    );
    return courses
      .filter((c) => !term || c.title.toLowerCase().includes(term))
      .map((c) => {
        const rs = inPeriod.filter((r) => r.course_id === c.id);
        const approved = rs.filter((r) => r.registration_status === "approved");
        const paid = rs.filter((r) => r.payment_status === "paid");
        const eligible = approved.filter((r) => r.payment_status === "paid");
        const ratings = evs.filter((e) => e.course_id === c.id).map((e) => e.rating_overall);
        return {
          id: c.id,
          title: c.title,
          regs: rs.length,
          approved: approved.length,
          paid: paid.length,
          revenue: paid.reduce((a, r) => a + (r.amount_due || 0), 0),
          certs: c.certificate_enabled ? eligible.length : 0,
          rating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
          ratingCount: ratings.length,
        };
      })
      .filter((x) => x.regs > 0 || period === "all");
  }, [regs, courses, evs, period, search]);

  const totals = useMemo(() => {
    const since = sinceDate(period);
    const inPeriod = regs.filter(
      (r) => !since || (r.created_at && new Date(r.created_at) >= since)
    );
    return {
      trainees: new Set(inPeriod.map((r) => r.trainee_id)).size,
      regs: inPeriod.length,
      approved: inPeriod.filter((r) => r.registration_status === "approved").length,
      revenue: inPeriod
        .filter((r) => r.payment_status === "paid")
        .reduce((a, r) => a + (r.amount_due || 0), 0),
      certs: rows.reduce((a, r) => a + r.certs, 0),
      rating: (() => {
        const v = evs.map((e) => e.rating_overall);
        return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
      })(),
    };
  }, [regs, evs, rows, period]);

  function exportExcel() {
    const blob = buildXlsx(
      "تقرير الدورات",
      ["الدورة", "التسجيلات", "المعتمدة", "المسددة", "الإيرادات (ر.س)", "الشهادات المستحقة", "متوسط التقييم", "عدد التقييمات"],
      rows.map((r) => [
        r.title,
        String(r.regs),
        String(r.approved),
        String(r.paid),
        String(r.revenue),
        String(r.certs),
        r.rating === null ? "" : r.rating.toFixed(1),
        String(r.ratingCount),
      ]),
      [40, 12, 12, 12, 16, 18, 14, 14]
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "تقرير الدورات.xlsx";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const stats = [
    { t: "المتدربات", v: String(totals.trainees), i: <Users size={22} /> },
    { t: "التسجيلات", v: String(totals.regs), i: <UserRound size={22} /> },
    { t: "المعتمدة", v: String(totals.approved), i: <CheckCircle2 size={22} /> },
    { t: "الإيرادات", v: money(totals.revenue), i: <WalletCards size={22} /> },
    { t: "الشهادات المستحقة", v: String(totals.certs), i: <Award size={22} /> },
    {
      t: "متوسط التقييم",
      v: totals.rating === null ? "—" : `${totals.rating.toFixed(1)} / 5`,
      i: <Star size={22} />,
    },
  ];

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-[1300px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        <Link
          href="/trainer"
          className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
        >
          <ArrowRight size={16} /> العودة إلى لوحة المدربة
        </Link>

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">التقارير</h1>
            <p className="mt-2 text-sm text-[#758397]">
              أرقام حقيقية من التسجيلات والمدفوعات والتقييمات. الفترة تُحسب بتاريخ التسجيل.
            </p>
          </div>
          <button
            onClick={exportExcel}
            disabled={loading || rows.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#b88739] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            <Download size={16} /> تصدير Excel
          </button>
        </div>

        <div className="mb-5 flex flex-wrap gap-3 rounded-2xl border border-[#eee3d3] bg-white p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search size={16} className="absolute right-3 top-3 text-[#9a8f7e]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحثي باسم الدورة"
              className="w-full rounded-xl border border-[#e6dccb] py-2.5 pr-9 pl-3 text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`rounded-xl px-4 py-2.5 text-sm font-bold ${
                  period === p.key
                    ? "bg-[#102f4c] text-white"
                    : "border border-[#e6dccb] text-[#637286]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" />
          </div>
        ) : error ? (
          <p className="rounded-2xl bg-rose-50 p-4 text-rose-700">{error}</p>
        ) : (
          <>
            <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-6">
              {stats.map((s) => (
                <div key={s.t} className="rounded-2xl border border-[#eee5d8] bg-white p-4 shadow-sm">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#728196]">{s.t}</span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                      {s.i}
                    </span>
                  </div>
                  <div className="text-xl font-bold">{s.v}</div>
                </div>
              ))}
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm">
              <div className="border-b border-[#eee8df] px-5 py-4">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <BarChart3 size={18} /> تقرير الدورات
                </h2>
                <p className="mt-1 text-sm text-[#7c8898]">عدد الدورات: {rows.length}</p>
              </div>
              {rows.length === 0 ? (
                <p className="p-10 text-center text-[#7c8898]">لا توجد بيانات في هذه الفترة.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-sm">
                    <thead className="bg-[#faf8f4] text-[#637286]">
                      <tr className="text-right">
                        <th className="p-3">الدورة</th>
                        <th className="p-3">التسجيلات</th>
                        <th className="p-3">المعتمدة</th>
                        <th className="p-3">المسددة</th>
                        <th className="p-3">الإيرادات</th>
                        <th className="p-3">الشهادات</th>
                        <th className="p-3">التقييم</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id} className="border-t border-[#f0ebe3]">
                          <td className="p-3 font-bold">
                            <span className="inline-flex items-center gap-2">
                              <GraduationCap size={16} className="text-[#b88739]" />
                              {r.title}
                            </span>
                          </td>
                          <td className="p-3 font-bold">{r.regs}</td>
                          <td className="p-3">{r.approved}</td>
                          <td className="p-3">{r.paid}</td>
                          <td className="p-3 font-bold">
                            {r.revenue === 0 ? "—" : money(r.revenue)}
                          </td>
                          <td className="p-3">{r.certs}</td>
                          <td className="p-3">
                            {r.rating === null
                              ? "—"
                              : `${r.rating.toFixed(1)} (${r.ratingCount})`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <p className="mt-4 text-xs leading-6 text-[#8a96a5]">
              ملاحظة: الشهادات المستحقة = تسجيلات معتمدة ومسددة في دورات الشهادة فيها مفعّلة.
              نسب الحضور غير معروضة لأن الحضور لم يُربط بقاعدة البيانات بعد.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
