"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  Link2,
  Pencil,
  Trash2,
  Video,
} from "lucide-react";

type ContentType =
  | "تسجيل Zoom"
  | "ملف PDF"
  | "رابط خارجي"
  | "نشاط تدريبي";

type ContentStatus = "منشور" | "مسودة";

type ContentDetails = {
  id: number;
  title: string;
  courseName: string;
  contentType: ContentType;
  sectionName: string;
  publishedAt: string;
  status: ContentStatus;
  description: string;
  resourceUrl: string;
  duration?: string;
  createdAt: string;
};

const contents: ContentDetails[] = [
  {
    id: 1,
    title: "تسجيل اللقاء الأول",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    contentType: "تسجيل Zoom",
    sectionName: "اليوم التدريبي الأول",
    publishedAt: "28 سبتمبر 2026",
    status: "منشور",
    description:
      "تسجيل اللقاء الأول ويشمل مقدمة الدورة والتطبيقات الأساسية للذكاء الاصطناعي في التعليم.",
    resourceUrl: "https://zoom.us/",
    duration: "1 ساعة و45 دقيقة",
    createdAt: "28 سبتمبر 2026 - 9:30 م",
  },
  {
    id: 2,
    title: "الحقيبة التدريبية",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    contentType: "ملف PDF",
    sectionName: "المواد التدريبية",
    publishedAt: "28 سبتمبر 2026",
    status: "منشور",
    description:
      "نسخة PDF من الحقيبة التدريبية الخاصة بالدورة.",
    resourceUrl: "#",
    createdAt: "28 سبتمبر 2026 - 8:15 م",
  },
  {
    id: 3,
    title: "نشاط اليوم الأول",
    courseName: "استراتيجيات التدريب الحديثة",
    contentType: "نشاط تدريبي",
    sectionName: "الأنشطة",
    publishedAt: "27 سبتمبر 2026",
    status: "منشور",
    description:
      "نشاط تطبيقي لقياس فهم المتدربين للمحتوى التدريبي.",
    resourceUrl: "#",
    createdAt: "27 سبتمبر 2026 - 6:20 م",
  },
  {
    id: 4,
    title: "مراجع إضافية",
    courseName: "تصميم المحتوى التعليمي",
    contentType: "رابط خارجي",
    sectionName: "المراجع",
    publishedAt: "26 سبتمبر 2026",
    status: "منشور",
    description:
      "مجموعة روابط ومراجع مساندة للمحتوى التدريبي.",
    resourceUrl: "https://example.com/",
    createdAt: "26 سبتمبر 2026 - 4:40 م",
  },
  {
    id: 5,
    title: "تسجيل اللقاء الثاني",
    courseName: "مهارات الذكاء الاصطناعي للمدربين",
    contentType: "تسجيل Zoom",
    sectionName: "اليوم التدريبي الثاني",
    publishedAt: "—",
    status: "مسودة",
    description:
      "تسجيل اللقاء الثاني، لم يتم نشره للمتدربين حتى الآن.",
    resourceUrl: "https://zoom.us/",
    duration: "1 ساعة و30 دقيقة",
    createdAt: "28 سبتمبر 2026 - 11:00 م",
  },
];

export default function ContentDetailsPage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const contentId = Number(rawId);

  const content =
    contents.find((item) => item.id === contentId) ??
    contents[0];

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
              href="/trainer/content"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى المحتوى
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              تفاصيل المحتوى
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              مراجعة بيانات المحتوى التدريبي وحالته والرابط
              المرتبط به.
            </p>
          </div>

          <StatusBadge value={content.status} />
        </div>

        {/* بطاقة المحتوى */}
        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#f4eadb] text-[#b88739] sm:h-20 sm:w-20 sm:rounded-3xl">
                <ContentIcon type={content.contentType} size={34} />
              </div>

              <div>
                <ContentTypeBadge value={content.contentType} />

                <h2 className="mt-3 text-xl font-bold sm:text-2xl">
                  {content.title}
                </h2>

                <p className="mt-2 text-sm text-[#758397]">
                  {content.sectionName}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d8cbb9] px-4 py-3 text-sm font-bold"
              >
                <Pencil size={16} />
                تعديل المحتوى
              </button>

              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#f0caca] px-4 py-3 text-sm font-bold text-[#b94a4a]"
              >
                <Trash2 size={16} />
                حذف
              </button>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* الرئيسي */}
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<BookOpen size={20} />}
                title="بيانات المحتوى"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="عنوان المحتوى"
                  value={content.title}
                />

                <InfoItem
                  label="نوع المحتوى"
                  value={content.contentType}
                />

                <InfoItem
                  label="القسم"
                  value={content.sectionName}
                />

                <InfoItem
                  label="تاريخ النشر"
                  value={content.publishedAt}
                  icon={<CalendarDays size={15} />}
                />

                {content.duration && (
                  <InfoItem
                    label="مدة التسجيل"
                    value={content.duration}
                    icon={<Video size={15} />}
                  />
                )}

                <InfoItem
                  label="تاريخ الإضافة"
                  value={content.createdAt}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<GraduationCap size={20} />}
                title="الدورة المرتبطة"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-5">
                <p className="text-xs text-[#7c8898]">
                  اسم الدورة
                </p>

                <p className="mt-2 text-lg font-bold leading-7">
                  {content.courseName}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<FileText size={20} />}
                title="وصف المحتوى"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-5 text-sm leading-8 text-[#657487]">
                {content.description}
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<Link2 size={20} />}
                title="الرابط أو الملف"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-4">
                <p className="mb-3 break-all text-sm font-bold text-[#657487]">
                  {content.resourceUrl}
                </p>

                <a
                  href={content.resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#102f4c] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <ExternalLink size={16} />
                  فتح المحتوى
                </a>
              </div>
            </div>
          </section>

          {/* الجانب */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                حالة النشر
              </h3>

              <div className="mt-5 rounded-xl bg-[#faf8f4] p-5 text-center">
                <StatusBadge value={content.status} />

                <p className="mt-3 text-sm leading-6 text-[#758397]">
                  {content.status === "منشور"
                    ? "هذا المحتوى ظاهر للمتدربين المسجلين في الدورة."
                    : "هذا المحتوى ما زال مسودة ولا يظهر للمتدربين."}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                ملخص المحتوى
              </h3>

              <div className="mt-5 space-y-4">
                <SummaryRow
                  label="النوع"
                  value={content.contentType}
                />

                <SummaryRow
                  label="القسم"
                  value={content.sectionName}
                />

                <SummaryRow
                  label="النشر"
                  value={content.publishedAt}
                />

                {content.duration && (
                  <SummaryRow
                    label="المدة"
                    value={content.duration}
                  />
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 text-lg font-bold">
                إجراءات المحتوى
              </h3>

              {content.status === "مسودة" ? (
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 font-bold text-[#3d875f]"
                >
                  <CheckCircle2 size={18} />
                  نشر للمتدربين
                </button>
              ) : (
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#ded5c7] px-4 py-3 font-bold"
                >
                  إخفاء المحتوى مؤقتًا
                </button>
              )}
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

        <span className="break-all">{value}</span>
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

function ContentIcon({
  type,
  size = 20,
}: {
  type: ContentType;
  size?: number;
}) {
  if (type === "تسجيل Zoom") {
    return <Video size={size} />;
  }

  if (type === "ملف PDF") {
    return <FileText size={size} />;
  }

  if (type === "رابط خارجي") {
    return <Link2 size={size} />;
  }

  return <GraduationCap size={size} />;
}

function ContentTypeBadge({
  value,
}: {
  value: ContentType;
}) {
  return (
    <span className="inline-flex rounded-full bg-[#f4eadb] px-3 py-1 text-xs font-bold text-[#9d6d2a]">
      {value}
    </span>
  );
}

function StatusBadge({
  value,
}: {
  value: ContentStatus;
}) {
  const className =
    value === "منشور"
      ? "bg-[#eaf6ef] text-[#3d875f]"
      : "bg-[#fff4df] text-[#ad772c]";

  return (
    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-bold ${className}`}
    >
      {value}
    </span>
  );
}
