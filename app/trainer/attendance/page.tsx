"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Filter,
  Search,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";

type AttendanceStatus =
  | "حاضر"
  | "غائب"
  | "متأخر"
  | "بعذر";

type AttendanceRecord = {
  id: number;
  traineeName: string;
  courseName: string;
  sessionName: string;
  date: string;
  checkInTime: string;
  status: AttendanceStatus;
  notes: string;
};

const attendanceRecords: AttendanceRecord[] = [
  {
    id: 1,
    traineeName: "سارة محمد العتيبي",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    sessionName: "اليوم التدريبي الأول",
    date: "5 أكتوبر 2026",
    checkInTime: "4:02 م",
    status: "حاضر",
    notes: "تم الحضور في الوقت المحدد.",
  },
  {
    id: 2,
    traineeName: "نورة أحمد القحطاني",
    courseName: "استراتيجيات التدريب الحديثة",
    sessionName: "اليوم التدريبي الأول",
    date: "10 أكتوبر 2026",
    checkInTime: "4:18 م",
    status: "متأخر",
    notes: "تأخر 18 دقيقة عن بداية اللقاء.",
  },
  {
    id: 3,
    traineeName: "محمد عبدالله الشهري",
    courseName: "تصميم المحتوى التعليمي",
    sessionName: "الوحدة الأولى",
    date: "11 أكتوبر 2026",
    checkInTime: "—",
    status: "غائب",
    notes: "لم يتم تسجيل حضور.",
  },
  {
    id: 4,
    traineeName: "ريم عبدالله الزهراني",
    courseName: "مهارات الذكاء الاصطناعي للمدربين",
    sessionName: "اليوم التدريبي الثاني",
    date: "12 أكتوبر 2026",
    checkInTime: "3:58 م",
    status: "حاضر",
    notes: "حضور كامل.",
  },
  {
    id: 5,
    traineeName: "خالد محمد الحربي",
    courseName: "التعلم المقلوب",
    sessionName: "الوحدة الثانية",
    date: "13 أكتوبر 2026",
    checkInTime: "—",
    status: "بعذر",
    notes: "تم تسجيل غياب بعذر.",
  },
];

export default function AttendancePage() {
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("الكل");
  const [statusFilter, setStatusFilter] = useState("الكل");

  const courses = useMemo(() => {
    return Array.from(
      new Set(attendanceRecords.map((item) => item.courseName))
    );
  }, []);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return attendanceRecords.filter((record) => {
      const matchesSearch =
        !normalizedSearch ||
        record.traineeName
          .toLowerCase()
          .includes(normalizedSearch) ||
        record.courseName
          .toLowerCase()
          .includes(normalizedSearch) ||
        record.sessionName
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesCourse =
        courseFilter === "الكل" ||
        record.courseName === courseFilter;

      const matchesStatus =
        statusFilter === "الكل" ||
        record.status === statusFilter;

      return matchesSearch && matchesCourse && matchesStatus;
    });
  }, [search, courseFilter, statusFilter]);

  const statistics = useMemo(() => {
    return {
      total: attendanceRecords.length,
      present: attendanceRecords.filter(
        (item) => item.status === "حاضر"
      ).length,
      absent: attendanceRecords.filter(
        (item) => item.status === "غائب"
      ).length,
      late: attendanceRecords.filter(
        (item) => item.status === "متأخر"
      ).length,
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
              الحضور
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-7 text-[#758397] sm:text-base">
              متابعة حضور المتدربين والمتدربات في اللقاءات
              التدريبية وتسجيل حالات الغياب والتأخير.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white transition hover:bg-[#173e61] sm:w-auto"
          >
            <Download size={18} />
            تصدير Excel
          </button>
        </div>

        {/* الإحصائيات */}
        <section className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="إجمالي السجلات"
            value={statistics.total}
            icon={<Users size={22} />}
          />

          <StatCard
            title="الحضور"
            value={statistics.present}
            icon={<CheckCircle2 size={22} />}
          />

          <StatCard
            title="الغياب"
            value={statistics.absent}
            icon={<XCircle size={22} />}
          />

          <StatCard
            title="التأخير"
            value={statistics.late}
            icon={<Clock3 size={22} />}
          />
        </section>

        {/* البحث والفلترة */}
        <section className="mb-7 rounded-2xl border border-[#eee3d3] bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#a8752e]">
            <Filter size={17} />
            البحث والفلترة
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr]">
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
                placeholder="ابحث باسم المتدرب أو الدورة أو اللقاء..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={courseFilter}
              onChange={(event) =>
                setCourseFilter(event.target.value)
              }
              className="input-style"
            >
              <option value="الكل">جميع الدورات</option>

              {courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="input-style"
            >
              <option value="الكل">كل الحالات</option>
              <option value="حاضر">حاضر</option>
              <option value="غائب">غائب</option>
              <option value="متأخر">متأخر</option>
              <option value="بعذر">بعذر</option>
            </select>
          </div>
        </section>

        {/* الجوال والآيباد */}
        <section className="space-y-4 lg:hidden">
          <div className="mb-2">
            <h2 className="text-xl font-bold">
              سجل الحضور
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredRecords.length}
            </p>
          </div>

          {filteredRecords.length === 0 ? (
            <EmptyState />
          ) : (
            filteredRecords.map((record) => (
              <article
                key={record.id}
                className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">
                      {record.traineeName}
                    </h3>

                    <p className="mt-1 text-xs text-[#8a96a5]">
                      {record.sessionName}
                    </p>
                  </div>

                  <AttendanceStatusBadge
                    value={record.status}
                  />
                </div>

                <div className="mb-4 rounded-xl bg-[#faf8f4] p-4">
                  <p className="text-xs text-[#7c8898]">
                    الدورة
                  </p>

                  <p className="mt-1 font-bold leading-6">
                    {record.courseName}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <MobileInfo
                    icon={<CalendarDays size={15} />}
                    label="التاريخ"
                    value={record.date}
                  />

                  <MobileInfo
                    icon={<Clock3 size={15} />}
                    label="وقت الدخول"
                    value={record.checkInTime}
                  />
                </div>

                <div className="mt-4 rounded-xl bg-[#faf8f4] p-4">
                  <p className="text-xs text-[#7c8898]">
                    الملاحظات
                  </p>

                  <p className="mt-2 text-sm font-bold leading-6">
                    {record.notes}
                  </p>
                </div>
              </article>
            ))
          )}
        </section>

        {/* الكمبيوتر */}
        <section className="hidden overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm lg:block">
          <div className="border-b border-[#eee8df] px-6 py-5">
            <h2 className="text-xl font-bold">
              سجل الحضور
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredRecords.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px]">
              <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                <tr>
                  <th className="px-5 py-4 text-right">
                    المتدرب
                  </th>

                  <th className="px-5 py-4 text-right">
                    الدورة
                  </th>

                  <th className="px-5 py-4 text-right">
                    اللقاء
                  </th>

                  <th className="px-5 py-4 text-right">
                    التاريخ
                  </th>

                  <th className="px-5 py-4 text-right">
                    وقت الدخول
                  </th>

                  <th className="px-5 py-4 text-right">
                    الحالة
                  </th>

                  <th className="px-5 py-4 text-right">
                    الملاحظات
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-14 text-center text-[#7c8898]"
                    >
                      لا توجد سجلات حضور مطابقة.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record) => (
                    <tr
                      key={record.id}
                      className="border-t border-[#f0ebe3] text-sm"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                            <UserRound size={17} />
                          </div>

                          <span className="font-bold">
                            {record.traineeName}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-[260px] px-5 py-4 font-bold leading-6">
                        {record.courseName}
                      </td>

                      <td className="px-5 py-4">
                        {record.sessionName}
                      </td>

                      <td className="px-5 py-4">
                        {record.date}
                      </td>

                      <td className="px-5 py-4">
                        {record.checkInTime}
                      </td>

                      <td className="px-5 py-4">
                        <AttendanceStatusBadge
                          value={record.status}
                        />
                      </td>

                      <td className="max-w-[300px] px-5 py-4 text-[#6f7d8f]">
                        {record.notes}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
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
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee5d8] bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
        <span className="text-xs leading-5 text-[#728196] sm:text-sm">
          {title}
        </span>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739] sm:h-11 sm:w-11">
          {icon}
        </span>
      </div>

      <div className="text-2xl font-bold sm:text-3xl">
        {value}
      </div>
    </div>
  );
}

function AttendanceStatusBadge({
  value,
}: {
  value: AttendanceStatus;
}) {
  let className = "bg-[#f1f1f1] text-[#666]";

  if (value === "حاضر") {
    className = "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "غائب") {
    className = "bg-[#fdecec] text-[#b94a4a]";
  }

  if (value === "متأخر") {
    className = "bg-[#fff4df] text-[#ad772c]";
  }

  if (value === "بعذر") {
    className = "bg-[#edf3fb] text-[#496d9b]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function MobileInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-3">
      <div className="mb-1 flex items-center gap-2 text-xs text-[#7c8898]">
        <span className="text-[#b88739]">
          {icon}
        </span>
        {label}
      </div>

      <p className="text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white px-5 py-12 text-center shadow-sm">
      <XCircle
        size={34}
        className="mx-auto text-[#c7b7a1]"
      />

      <h3 className="mt-4 font-bold">
        لا توجد سجلات حضور
      </h3>

      <p className="mt-2 text-sm text-[#7c8898]">
        لا توجد نتائج مطابقة لخيارات البحث الحالية.
      </p>
    </div>
  );
}
