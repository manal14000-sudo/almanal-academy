"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Download,
  Filter,
  GraduationCap,
  Search,
  TrendingUp,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";

type ReportPeriod =
  | "هذا الشهر"
  | "آخر 3 أشهر"
  | "هذا العام"
  | "الكل";

type CourseReport = {
  id: number;
  courseName: string;
  registrations: number;
  attendanceRate: number;
  completionRate: number;
  issuedCertificates: number;
  revenue: number;
};

const courseReports: CourseReport[] = [
  {
    id: 1,
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    registrations: 36,
    attendanceRate: 96,
    completionRate: 94,
    issuedCertificates: 31,
    revenue: 10800,
  },
  {
    id: 2,
    courseName: "استراتيجيات التدريب الحديثة",
    registrations: 24,
    attendanceRate: 91,
    completionRate: 88,
    issuedCertificates: 20,
    revenue: 10800,
  },
  {
    id: 3,
    courseName: "تصميم المحتوى التعليمي",
    registrations: 18,
    attendanceRate: 84,
    completionRate: 81,
    issuedCertificates: 14,
    revenue: 3600,
  },
  {
    id: 4,
    courseName: "مهارات الذكاء الاصطناعي للمدربين",
    registrations: 42,
    attendanceRate: 98,
    completionRate: 96,
    issuedCertificates: 39,
    revenue: 0,
  },
];

export default function ReportsPage() {
  const [search, setSearch] = useState("");
  const [period, setPeriod] =
    useState<ReportPeriod>("هذا الشهر");

  const filteredReports = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return courseReports.filter((report) => {
      return (
        !normalizedSearch ||
        report.courseName
          .toLowerCase()
          .includes(normalizedSearch)
      );
    });
  }, [search]);

  const summary = useMemo(() => {
    return {
      trainees: 86,
      registrations: 120,
      revenue: 25200,
      attendanceRate: 93,
      certificates: 104,
      activeCourses: 4,
    };
  }, []);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1550px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى لوحة المدرب
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              التقارير
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              نظرة شاملة على أداء الدورات والتسجيلات
              والحضور والإيرادات والشهادات.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white transition hover:bg-[#173e61] sm:w-auto"
          >
            <Download size={18} />
            تصدير التقرير
          </button>
        </div>

        {/* فلترة الفترة */}
        <section className="mb-7 rounded-2xl border border-[#eee3d3] bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#a8752e]">
            <Filter size={17} />
            فترة التقرير
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr] xl:grid-cols-[2fr_1fr]">
            <div className="relative">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="ابحث باسم الدورة..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={period}
              onChange={(event) =>
                setPeriod(
                  event.target.value as ReportPeriod
                )
              }
              className="input-style"
            >
              <option value="هذا الشهر">
                هذا الشهر
              </option>
              <option value="آخر 3 أشهر">
                آخر 3 أشهر
              </option>
              <option value="هذا العام">
                هذا العام
              </option>
              <option value="الكل">
                جميع الفترات
              </option>
            </select>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#faf8f4] px-4 py-3 text-sm font-bold text-[#657487]">
            <CalendarDays size={16} className="text-[#b88739]" />
            التقرير الحالي: {period}
          </div>
        </section>

        {/* الإحصائيات */}
        <section className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-6">
          <StatCard
            title="المتدربون"
            value={summary.trainees}
            icon={<Users size={22} />}
          />

          <StatCard
            title="التسجيلات"
            value={summary.registrations}
            icon={<UserRound size={22} />}
          />

          <StatCard
            title="الإيرادات"
            value={`${summary.revenue.toLocaleString()} ر.س`}
            icon={<WalletCards size={22} />}
          />

          <StatCard
            title="متوسط الحضور"
            value={`${summary.attendanceRate}%`}
            icon={<CheckCircle2 size={22} />}
          />

          <StatCard
            title="الشهادات"
            value={summary.certificates}
            icon={<Award size={22} />}
          />

          <StatCard
            title="الدورات"
            value={summary.activeCourses}
            icon={<GraduationCap size={22} />}
          />
        </section>

        {/* مؤشرات سريعة */}
        <section className="mb-7 grid gap-4 md:grid-cols-3">
          <InsightCard
            title="نسبة الحضور العامة"
            value="93%"
            note="متوسط الحضور في جميع الدورات"
            icon={<CheckCircle2 size={22} />}
          />

          <InsightCard
            title="نسبة إكمال الدورات"
            value="90%"
            note="متوسط الإكمال حسب السجلات الحالية"
            icon={<TrendingUp size={22} />}
          />

          <InsightCard
            title="الشهادات الصادرة"
            value="104"
            note="إجمالي الشهادات المسجلة في الفترة"
            icon={<Award size={22} />}
          />
        </section>

        {/* تقرير الدورات - الجوال والآيباد */}
        <section className="space-y-4 lg:hidden">
          <div className="mb-2">
            <h2 className="text-xl font-bold">
              تقرير الدورات
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredReports.length}
            </p>
          </div>

          {filteredReports.map((report) => (
            <article
              key={report.id}
              className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  <BarChart3 size={19} />
                </div>

                <div>
                  <h3 className="font-bold leading-6">
                    {report.courseName}
                  </h3>

                  <p className="mt-1 text-xs text-[#7c8898]">
                    تقرير أداء الدورة
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <MiniStat
                  label="التسجيلات"
                  value={String(report.registrations)}
                />

                <MiniStat
                  label="الحضور"
                  value={`${report.attendanceRate}%`}
                />

                <MiniStat
                  label="الإكمال"
                  value={`${report.completionRate}%`}
                />

                <MiniStat
                  label="الشهادات"
                  value={String(
                    report.issuedCertificates
                  )}
                />
              </div>

              <div className="mt-4 rounded-xl bg-[#faf8f4] p-4">
                <p className="text-xs text-[#7c8898]">
                  الإيرادات
                </p>

                <p className="mt-1 text-lg font-bold">
                  {report.revenue === 0
                    ? "دورة مجانية"
                    : `${report.revenue.toLocaleString()} ر.س`}
                </p>
              </div>
            </article>
          ))}
        </section>

        {/* تقرير الدورات - الكمبيوتر */}
        <section className="hidden overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm lg:block">
          <div className="border-b border-[#eee8df] px-6 py-5">
            <h2 className="text-xl font-bold">
              تقرير أداء الدورات
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredReports.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px]">
              <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                <tr>
                  <th className="px-5 py-4 text-right">
                    الدورة
                  </th>

                  <th className="px-5 py-4 text-right">
                    التسجيلات
                  </th>

                  <th className="px-5 py-4 text-right">
                    نسبة الحضور
                  </th>

                  <th className="px-5 py-4 text-right">
                    نسبة الإكمال
                  </th>

                  <th className="px-5 py-4 text-right">
                    الشهادات
                  </th>

                  <th className="px-5 py-4 text-right">
                    الإيرادات
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    className="border-t border-[#f0ebe3] text-sm"
                  >
                    <td className="max-w-[320px] px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                          <GraduationCap size={18} />
                        </div>

                        <span className="font-bold leading-6">
                          {report.courseName}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 font-bold">
                      {report.registrations}
                    </td>

                    <td className="px-5 py-4">
                      <RateBadge
                        value={report.attendanceRate}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <RateBadge
                        value={report.completionRate}
                      />
                    </td>

                    <td className="px-5 py-4 font-bold">
                      {report.issuedCertificates}
                    </td>

                    <td className="px-5 py-4 font-bold">
                      {report.revenue === 0
                        ? "مجاني"
                        : `${report.revenue.toLocaleString()} ر.س`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ملاحظة */}
        <section className="mt-7 rounded-2xl border border-[#eadfcf] bg-[#fffaf2] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
              <Download size={19} />
            </div>

            <div>
              <h3 className="font-bold">
                تصدير التقارير
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#6f7d8f]">
                سنربط هذه الصفحة لاحقًا ببيانات Supabase
                الحقيقية، وعندها سيصبح تصدير Excel فعليًا
                ويشمل بيانات المتدربين والتسجيلات والحضور
                والمدفوعات والشهادات حسب الفترة المحددة.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee5d8] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs leading-5 text-[#728196]">
          {title}
        </span>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>
      </div>

      <div className="text-xl font-bold sm:text-2xl">
        {value}
      </div>
    </div>
  );
}

function InsightCard({
  title,
  value,
  note,
  icon,
}: {
  title: string;
  value: string;
  note: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#7c8898]">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold">
            {value}
          </p>

          <p className="mt-2 text-xs leading-6 text-[#8a96a5]">
            {note}
          </p>
        </div>

        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-3">
      <p className="text-xs text-[#7c8898]">
        {label}
      </p>

      <p className="mt-1 text-lg font-bold">
        {value}
      </p>
    </div>
  );
}

function RateBadge({
  value,
}: {
  value: number;
}) {
  let className = "bg-[#fdecec] text-[#b94a4a]";

  if (value >= 90) {
    className = "bg-[#eaf6ef] text-[#3d875f]";
  } else if (value >= 75) {
    className = "bg-[#fff4df] text-[#ad772c]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}%
    </span>
  );
}
