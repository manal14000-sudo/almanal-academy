"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  Mail,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";

type CertificateStatus =
  | "صادرة"
  | "بانتظار الإصدار"
  | "غير مؤهل";

type CertificateDetails = {
  id: number;
  traineeName: string;
  email: string;
  phone: string;
  nationalId: string;
  courseName: string;
  attendancePercent: number;
  completionPercent: number;
  certificateNumber: string;
  issueDate: string;
  status: CertificateStatus;
  issuer: string;
  notes: string;
};

const certificates: CertificateDetails[] = [
  {
    id: 1,
    traineeName: "سارة محمد العتيبي",
    email: "sara@example.com",
    phone: "0551234567",
    nationalId: "10******45",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    attendancePercent: 100,
    completionPercent: 100,
    certificateNumber: "CERT-2026-001",
    issueDate: "28 سبتمبر 2026",
    status: "صادرة",
    issuer: "المعهد التدريبي",
    notes: "تم استلام بيانات الشهادة واعتمادها.",
  },
  {
    id: 2,
    traineeName: "نورة أحمد القحطاني",
    email: "noura@example.com",
    phone: "0509876543",
    nationalId: "10******67",
    courseName: "استراتيجيات التدريب الحديثة",
    attendancePercent: 95,
    completionPercent: 100,
    certificateNumber: "—",
    issueDate: "—",
    status: "بانتظار الإصدار",
    issuer: "المعهد التدريبي",
    notes: "تم استكمال متطلبات الدورة وبانتظار إصدار الشهادة.",
  },
  {
    id: 3,
    traineeName: "محمد عبدالله الشهري",
    email: "mohammed@example.com",
    phone: "0535554321",
    nationalId: "10******21",
    courseName: "تصميم المحتوى التعليمي",
    attendancePercent: 60,
    completionPercent: 80,
    certificateNumber: "—",
    issueDate: "—",
    status: "غير مؤهل",
    issuer: "المعهد التدريبي",
    notes: "لم يتم استيفاء متطلبات الحضور والإكمال حتى الآن.",
  },
  {
    id: 4,
    traineeName: "ريم عبدالله الزهراني",
    email: "reem@example.com",
    phone: "0567890123",
    nationalId: "10******89",
    courseName: "مهارات الذكاء الاصطناعي للمدربين",
    attendancePercent: 100,
    completionPercent: 100,
    certificateNumber: "CERT-2026-002",
    issueDate: "27 سبتمبر 2026",
    status: "صادرة",
    issuer: "المعهد التدريبي",
    notes: "تم إصدار الشهادة وربطها بسجل المتدربة.",
  },
];

export default function CertificateDetailsPage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const certificateId = Number(rawId);

  const certificate =
    certificates.find(
      (item) => item.id === certificateId
    ) ?? certificates[0];

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer/certificates"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى الشهادات
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              تفاصيل الشهادة
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              مراجعة أهلية المتدرب وبيانات الشهادة وحالة
              الإصدار المرتبطة بالدورة التدريبية.
            </p>
          </div>

          <CertificateStatusBadge
            value={certificate.status}
          />
        </div>

        {/* بطاقة المتدرب */}
        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#f4eadb] text-[#b88739] sm:h-20 sm:w-20 sm:rounded-3xl">
                <Award size={34} />
              </div>

              <div>
                <h2 className="text-xl font-bold sm:text-2xl">
                  {certificate.traineeName}
                </h2>

                <p className="mt-2 text-sm text-[#758397]">
                  {certificate.courseName}
                </p>

                {certificate.certificateNumber !== "—" && (
                  <p className="mt-2 text-xs font-bold text-[#a8752e]">
                    {certificate.certificateNumber}
                  </p>
                )}
              </div>
            </div>

            {certificate.status === "صادرة" && (
              <button
                type="button"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white sm:w-auto"
              >
                <Download size={18} />
                تنزيل الشهادة
              </button>
            )}
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* الرئيسي */}
          <section className="space-y-6">
            {/* بيانات المتدرب */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<UserRound size={20} />}
                title="بيانات المتدرب"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="الاسم"
                  value={certificate.traineeName}
                  icon={<UserRound size={15} />}
                />

                <InfoItem
                  label="البريد الإلكتروني"
                  value={certificate.email}
                  icon={<Mail size={15} />}
                />

                <InfoItem
                  label="رقم الجوال"
                  value={certificate.phone}
                />

                <InfoItem
                  label="رقم الهوية"
                  value={certificate.nationalId}
                />
              </div>
            </div>

            {/* بيانات الدورة */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<GraduationCap size={20} />}
                title="بيانات الدورة والأهلية"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="اسم الدورة"
                  value={certificate.courseName}
                />

                <InfoItem
                  label="نسبة الحضور"
                  value={`${certificate.attendancePercent}%`}
                />

                <InfoItem
                  label="نسبة الإكمال"
                  value={`${certificate.completionPercent}%`}
                />

                <InfoItem
                  label="حالة الأهلية"
                  value={
                    certificate.status === "غير مؤهل"
                      ? "غير مؤهل حاليًا"
                      : "مستوفٍ للمتطلبات"
                  }
                />
              </div>
            </div>

            {/* بيانات الشهادة */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<ShieldCheck size={20} />}
                title="بيانات الشهادة"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="حالة الشهادة"
                  value={certificate.status}
                />

                <InfoItem
                  label="رقم الشهادة"
                  value={certificate.certificateNumber}
                />

                <InfoItem
                  label="تاريخ الإصدار"
                  value={certificate.issueDate}
                  icon={<CalendarDays size={15} />}
                />

                <InfoItem
                  label="جهة الإصدار"
                  value={certificate.issuer}
                />
              </div>
            </div>

            {/* الملاحظات */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<FileText size={20} />}
                title="ملاحظات الشهادة"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-5 text-sm leading-8 text-[#657487]">
                {certificate.notes}
              </div>
            </div>
          </section>

          {/* الجانب */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                حالة السجل
              </h3>

              <div className="mt-5 rounded-xl bg-[#faf8f4] p-5 text-center">
                <CertificateStatusBadge
                  value={certificate.status}
                />

                <p className="mt-3 text-sm leading-6 text-[#758397]">
                  {getStatusDescription(certificate.status)}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                ملخص الأهلية
              </h3>

              <div className="mt-5 space-y-4">
                <SummaryRow
                  label="الحضور"
                  value={`${certificate.attendancePercent}%`}
                />

                <SummaryRow
                  label="إكمال الدورة"
                  value={`${certificate.completionPercent}%`}
                />

                <SummaryRow
                  label="الحالة"
                  value={certificate.status}
                />

                <SummaryRow
                  label="جهة الإصدار"
                  value={certificate.issuer}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 text-lg font-bold">
                إجراءات الشهادة
              </h3>

              {certificate.status ===
                "بانتظار الإصدار" && (
                <button
                  type="button"
                  className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 font-bold text-[#3d875f]"
                >
                  <CheckCircle2 size={18} />
                  تسجيل إصدار الشهادة
                </button>
              )}

              {certificate.status === "صادرة" && (
                <button
                  type="button"
                  className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 font-bold text-white"
                >
                  <Download size={18} />
                  تنزيل الشهادة
                </button>
              )}

              {certificate.status === "غير مؤهل" && (
                <div className="mb-3 flex items-start gap-2 rounded-xl bg-[#fdecec] p-4 text-sm font-bold leading-6 text-[#b94a4a]">
                  <XCircle
                    size={18}
                    className="mt-1 shrink-0"
                  />
                  لم يستوفِ المتدرب متطلبات الشهادة حتى الآن.
                </div>
              )}

              <button
                type="button"
                className="w-full rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a]"
              >
                تحديث بيانات الشهادة
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function SectionHeader({
  icon,
  title,
}: {
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </span>

      <h2 className="text-lg font-bold sm:text-xl">
        {title}
      </h2>
    </div>
  );
}

function InfoItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <p className="mb-2 text-xs text-[#7c8898]">
        {label}
      </p>

      <div className="flex items-center gap-2 font-bold">
        {icon && (
          <span className="shrink-0 text-[#b88739]">
            {icon}
          </span>
        )}

        <span className="break-all">
          {value}
        </span>
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f0ebe3] pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-[#7c8898]">
        {label}
      </span>

      <span className="text-left text-sm font-bold">
        {value}
      </span>
    </div>
  );
}

function CertificateStatusBadge({
  value,
}: {
  value: CertificateStatus;
}) {
  let className = "bg-[#f1f1f1] text-[#666]";

  if (value === "صادرة") {
    className = "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "بانتظار الإصدار") {
    className = "bg-[#fff4df] text-[#ad772c]";
  }

  if (value === "غير مؤهل") {
    className = "bg-[#fdecec] text-[#b94a4a]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function getStatusDescription(
  status: CertificateStatus
) {
  if (status === "صادرة") {
    return "تم تسجيل إصدار الشهادة وربط بياناتها بسجل المتدرب.";
  }

  if (status === "بانتظار الإصدار") {
    return "المتدرب مستوفٍ للمتطلبات والشهادة بانتظار الإصدار من الجهة المعتمدة.";
  }

  return "لم يستوفِ المتدرب متطلبات الشهادة حتى الآن.";
}
