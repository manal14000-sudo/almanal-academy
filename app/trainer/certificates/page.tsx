"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  Download,
  Eye,
  Filter,
  GraduationCap,
  Mail,
  Search,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";

type CertificateStatus =
  | "صادرة"
  | "بانتظار الإصدار"
  | "غير مؤهل";

type Certificate = {
  id: number;
  traineeName: string;
  email: string;
  courseName: string;
  issueDate: string;
  certificateNumber: string;
  status: CertificateStatus;
  attendancePercent: number;
  completionPercent: number;
};

const certificates: Certificate[] = [
  {
    id: 1,
    traineeName: "سارة محمد العتيبي",
    email: "sara@example.com",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    issueDate: "28 سبتمبر 2026",
    certificateNumber: "CERT-2026-001",
    status: "صادرة",
    attendancePercent: 100,
    completionPercent: 100,
  },
  {
    id: 2,
    traineeName: "نورة أحمد القحطاني",
    email: "noura@example.com",
    courseName: "استراتيجيات التدريب الحديثة",
    issueDate: "—",
    certificateNumber: "—",
    status: "بانتظار الإصدار",
    attendancePercent: 95,
    completionPercent: 100,
  },
  {
    id: 3,
    traineeName: "محمد عبدالله الشهري",
    email: "mohammed@example.com",
    courseName: "تصميم المحتوى التعليمي",
    issueDate: "—",
    certificateNumber: "—",
    status: "غير مؤهل",
    attendancePercent: 60,
    completionPercent: 80,
  },
  {
    id: 4,
    traineeName: "ريم عبدالله الزهراني",
    email: "reem@example.com",
    courseName: "مهارات الذكاء الاصطناعي للمدربين",
    issueDate: "27 سبتمبر 2026",
    certificateNumber: "CERT-2026-002",
    status: "صادرة",
    attendancePercent: 100,
    completionPercent: 100,
  },
];

export default function CertificatesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("الكل");
  const [courseFilter, setCourseFilter] =
    useState("الكل");

  const courses = useMemo(() => {
    return Array.from(
      new Set(
        certificates.map(
          (certificate) => certificate.courseName
        )
      )
    );
  }, []);

  const filteredCertificates = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    return certificates.filter((certificate) => {
      const matchesSearch =
        !normalizedSearch ||
        certificate.traineeName
          .toLowerCase()
          .includes(normalizedSearch) ||
        certificate.email
          .toLowerCase()
          .includes(normalizedSearch) ||
        certificate.courseName
          .toLowerCase()
          .includes(normalizedSearch) ||
        certificate.certificateNumber
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "الكل" ||
        certificate.status === statusFilter;

      const matchesCourse =
        courseFilter === "الكل" ||
        certificate.courseName === courseFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCourse
      );
    });
  }, [search, statusFilter, courseFilter]);

  const statistics = useMemo(() => {
    return {
      total: certificates.length,
      issued: certificates.filter(
        (item) => item.status === "صادرة"
      ).length,
      pending: certificates.filter(
        (item) => item.status === "بانتظار الإصدار"
      ).length,
      ineligible: certificates.filter(
        (item) => item.status === "غير مؤهل"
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
              الشهادات
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              متابعة أهلية المتدربين للشهادات وحالة
              إصدارها وأرقام الشهادات المرتبطة بالدورات.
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
            icon={<Award size={22} />}
          />

          <StatCard
            title="الشهادات الصادرة"
            value={statistics.issued}
            icon={<CheckCircle2 size={22} />}
          />

          <StatCard
            title="بانتظار الإصدار"
            value={statistics.pending}
            icon={<ShieldCheck size={22} />}
          />

          <StatCard
            title="غير مؤهل"
            value={statistics.ineligible}
            icon={<XCircle size={22} />}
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
                placeholder="ابحث بالاسم أو البريد أو الدورة أو رقم الشهادة..."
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
              <option value="الكل">
                جميع الدورات
              </option>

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
              <option value="الكل">
                كل الحالات
              </option>
              <option value="صادرة">
                صادرة
              </option>
              <option value="بانتظار الإصدار">
                بانتظار الإصدار
              </option>
              <option value="غير مؤهل">
                غير مؤهل
              </option>
            </select>
          </div>
        </section>

        {/* الجوال والآيباد */}
        <section className="space-y-4 lg:hidden">
          <div className="mb-2">
            <h2 className="text-xl font-bold">
              سجل الشهادات
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج:{" "}
              {filteredCertificates.length}
            </p>
          </div>

          {filteredCertificates.length === 0 ? (
            <EmptyState />
          ) : (
            filteredCertificates.map(
              (certificate) => (
                <article
                  key={certificate.id}
                  className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm"
                >
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">
                        {certificate.traineeName}
                      </h3>

                      <p className="mt-1 text-xs text-[#8a96a5]">
                        {certificate.certificateNumber}
                      </p>
                    </div>

                    <CertificateStatusBadge
                      value={certificate.status}
                    />
                  </div>

                  <div className="rounded-xl bg-[#faf8f4] p-4">
                    <p className="text-xs text-[#7c8898]">
                      الدورة
                    </p>

                    <p className="mt-1 font-bold leading-6">
                      {certificate.courseName}
                    </p>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <MiniInfo
                      label="الحضور"
                      value={`${certificate.attendancePercent}%`}
                    />

                    <MiniInfo
                      label="إكمال الدورة"
                      value={`${certificate.completionPercent}%`}
                    />

                    <MiniInfo
                      label="تاريخ الإصدار"
                      value={certificate.issueDate}
                    />

                    <MiniInfo
                      label="البريد الإلكتروني"
                      value={certificate.email}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee8df] pt-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#f5f3ef] px-3 py-1 text-xs font-bold text-[#6f7d8f]">
                      <CalendarDays size={13} />
                      {certificate.issueDate}
                    </span>

                    <Link
                      href={`/trainer/certificates/${certificate.id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 text-sm font-bold"
                    >
                      <Eye size={15} />
                      فتح السجل
                    </Link>
                  </div>
                </article>
              )
            )
          )}
        </section>

        {/* الكمبيوتر */}
        <section className="hidden overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm lg:block">
          <div className="border-b border-[#eee8df] px-6 py-5">
            <h2 className="text-xl font-bold">
              سجل الشهادات
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج:{" "}
              {filteredCertificates.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1350px]">
              <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                <tr>
                  <th className="px-5 py-4 text-right">
                    المتدرب
                  </th>

                  <th className="px-5 py-4 text-right">
                    البريد
                  </th>

                  <th className="px-5 py-4 text-right">
                    الدورة
                  </th>

                  <th className="px-5 py-4 text-right">
                    الحضور
                  </th>

                  <th className="px-5 py-4 text-right">
                    الإكمال
                  </th>

                  <th className="px-5 py-4 text-right">
                    رقم الشهادة
                  </th>

                  <th className="px-5 py-4 text-right">
                    تاريخ الإصدار
                  </th>

                  <th className="px-5 py-4 text-right">
                    الحالة
                  </th>

                  <th className="px-5 py-4 text-right">
                    الإجراء
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredCertificates.length ===
                0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-14 text-center text-[#7c8898]"
                    >
                      لا توجد شهادات مطابقة.
                    </td>
                  </tr>
                ) : (
                  filteredCertificates.map(
                    (certificate) => (
                      <tr
                        key={certificate.id}
                        className="border-t border-[#f0ebe3] text-sm"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                              <UserRound size={17} />
                            </div>

                            <span className="font-bold">
                              {certificate.traineeName}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Mail
                              size={13}
                              className="text-[#8a96a5]"
                            />

                            <span dir="ltr">
                              {certificate.email}
                            </span>
                          </div>
                        </td>

                        <td className="max-w-[270px] px-5 py-4 font-bold leading-6">
                          {certificate.courseName}
                        </td>

                        <td className="px-5 py-4 font-bold">
                          {
                            certificate.attendancePercent
                          }
                          %
                        </td>

                        <td className="px-5 py-4 font-bold">
                          {
                            certificate.completionPercent
                          }
                          %
                        </td>

                        <td className="px-5 py-4 font-mono text-xs">
                          {certificate.certificateNumber}
                        </td>

                        <td className="px-5 py-4">
                          {certificate.issueDate}
                        </td>

                        <td className="px-5 py-4">
                          <CertificateStatusBadge
                            value={
                              certificate.status
                            }
                          />
                        </td>

                        <td className="px-5 py-4">
                          <Link
                            href={`/trainer/certificates/${certificate.id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 font-bold transition hover:bg-[#faf7f1]"
                          >
                            <Eye size={15} />
                            فتح السجل
                          </Link>
                        </td>
                      </tr>
                    )
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* تنبيه */}
        <section className="mt-7 rounded-2xl border border-[#eadfcf] bg-[#fffaf2] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
              <GraduationCap size={20} />
            </div>

            <div>
              <h3 className="font-bold">
                ملاحظة حول إصدار الشهادات
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#6f7d8f]">
                بيانات هذه الصفحة ستكون مرتبطة لاحقًا
                ببيانات المتدربين والحضور وإكمال الدورة.
                كما يمكن استخدام البيانات لتجهيز ملف
                Excel المطلوب للجهة أو المعهد المسؤول عن
                إصدار الشهادات.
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

function CertificateStatusBadge({
  value,
}: {
  value: CertificateStatus;
}) {
  let className =
    "bg-[#f1f1f1] text-[#666]";

  if (value === "صادرة") {
    className =
      "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "بانتظار الإصدار") {
    className =
      "bg-[#fff4df] text-[#ad772c]";
  }

  if (value === "غير مؤهل") {
    className =
      "bg-[#fdecec] text-[#b94a4a]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function MiniInfo({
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

      <p className="mt-1 break-all text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white px-5 py-12 text-center shadow-sm">
      <Award
        size={34}
        className="mx-auto text-[#c7b7a1]"
      />

      <h3 className="mt-4 font-bold">
        لا توجد شهادات
      </h3>

      <p className="mt-2 text-sm text-[#7c8898]">
        لا توجد نتائج مطابقة لخيارات البحث الحالية.
      </p>
    </div>
  );
}
