"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  FolderOpen,
  GraduationCap,
  Pencil,
  Trash2,
} from "lucide-react";

type MaterialType =
  | "حقيبة تدريبية"
  | "ملف PDF"
  | "نموذج"
  | "ملف مضغوط";

type MaterialStatus = "متاح" | "مسودة";

type MaterialDetails = {
  id: number;
  title: string;
  courseName: string;
  materialType: MaterialType;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  status: MaterialStatus;
  description: string;
  fileUrl: string;
  createdAt: string;
};

const materials: MaterialDetails[] = [
  {
    id: 1,
    title: "الحقيبة التدريبية الكاملة",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    materialType: "حقيبة تدريبية",
    fileName: "ai-education-training-kit.pdf",
    fileSize: "8.4 MB",
    uploadedAt: "28 سبتمبر 2026",
    status: "متاح",
    description:
      "الحقيبة التدريبية الأساسية للدورة وتشمل المحتوى والأمثلة والتطبيقات.",
    fileUrl: "#",
    createdAt: "28 سبتمبر 2026 - 8:30 م",
  },
  {
    id: 2,
    title: "دليل المتدرب",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    materialType: "ملف PDF",
    fileName: "trainee-guide.pdf",
    fileSize: "3.1 MB",
    uploadedAt: "28 سبتمبر 2026",
    status: "متاح",
    description:
      "دليل مختصر للمتدرب يتضمن خطوات الاستفادة من محتوى الدورة.",
    fileUrl: "#",
    createdAt: "28 سبتمبر 2026 - 8:50 م",
  },
  {
    id: 3,
    title: "نموذج تقييم النشاط",
    courseName: "استراتيجيات التدريب الحديثة",
    materialType: "نموذج",
    fileName: "activity-evaluation.pdf",
    fileSize: "1.2 MB",
    uploadedAt: "27 سبتمبر 2026",
    status: "متاح",
    description:
      "نموذج يستخدم لتقييم الأنشطة التدريبية في الدورة.",
    fileUrl: "#",
    createdAt: "27 سبتمبر 2026 - 6:10 م",
  },
  {
    id: 4,
    title: "ملفات التطبيقات العملية",
    courseName: "تصميم المحتوى التعليمي",
    materialType: "ملف مضغوط",
    fileName: "practical-files.zip",
    fileSize: "24.7 MB",
    uploadedAt: "26 سبتمبر 2026",
    status: "متاح",
    description:
      "مجموعة الملفات والأمثلة المستخدمة أثناء التطبيق العملي.",
    fileUrl: "#",
    createdAt: "26 سبتمبر 2026 - 5:15 م",
  },
  {
    id: 5,
    title: "الحقيبة المحدثة",
    courseName: "مهارات الذكاء الاصطناعي للمدربين",
    materialType: "حقيبة تدريبية",
    fileName: "ai-trainers-kit-v2.pdf",
    fileSize: "10.6 MB",
    uploadedAt: "—",
    status: "مسودة",
    description:
      "نسخة محدثة من الحقيبة التدريبية لم يتم إتاحتها للمتدربين بعد.",
    fileUrl: "#",
    createdAt: "28 سبتمبر 2026 - 11:15 م",
  },
];

export default function MaterialDetailsPage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const materialId = Number(rawId);

  const material =
    materials.find((item) => item.id === materialId) ??
    materials[0];

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer/materials"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى الملفات والحقائب
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              تفاصيل الملف
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              مراجعة بيانات الملف أو الحقيبة التدريبية والدورة المرتبطة بها.
            </p>
          </div>

          <StatusBadge value={material.status} />
        </div>

        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#f4eadb] text-[#b88739] sm:h-20 sm:w-20 sm:rounded-3xl">
                <MaterialIcon
                  type={material.materialType}
                  size={34}
                />
              </div>

              <div>
                <MaterialTypeBadge value={material.materialType} />

                <h2 className="mt-3 text-xl font-bold sm:text-2xl">
                  {material.title}
                </h2>

                <p className="mt-2 text-sm text-[#758397]">
                  {material.fileName}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d8cbb9] px-4 py-3 text-sm font-bold"
              >
                <Pencil size={16} />
                تعديل البيانات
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
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<FolderOpen size={20} />}
                title="بيانات الملف"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="عنوان الملف"
                  value={material.title}
                />

                <InfoItem
                  label="نوع الملف"
                  value={material.materialType}
                />

                <InfoItem
                  label="اسم الملف"
                  value={material.fileName}
                  icon={<FileText size={15} />}
                />

                <InfoItem
                  label="حجم الملف"
                  value={material.fileSize}
                />

                <InfoItem
                  label="تاريخ الإضافة"
                  value={material.uploadedAt}
                  icon={<CalendarDays size={15} />}
                />

                <InfoItem
                  label="تاريخ الإنشاء"
                  value={material.createdAt}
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
                  {material.courseName}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<BookOpenCheck size={20} />}
                title="وصف الملف"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-5 text-sm leading-8 text-[#657487]">
                {material.description}
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<Download size={20} />}
                title="تحميل الملف"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-bold">
                      {material.fileName}
                    </p>

                    <p className="mt-1 text-sm text-[#7c8898]">
                      الحجم: {material.fileSize}
                    </p>
                  </div>

                  <a
                    href={material.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white"
                  >
                    <ExternalLink size={16} />
                    فتح الملف
                  </a>
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                حالة الإتاحة
              </h3>

              <div className="mt-5 rounded-xl bg-[#faf8f4] p-5 text-center">
                <StatusBadge value={material.status} />

                <p className="mt-3 text-sm leading-6 text-[#758397]">
                  {material.status === "متاح"
                    ? "هذا الملف متاح للمتدربين المسجلين في الدورة."
                    : "هذا الملف ما زال مسودة وغير متاح للمتدربين."}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                ملخص الملف
              </h3>

              <div className="mt-5 space-y-4">
                <SummaryRow
                  label="النوع"
                  value={material.materialType}
                />

                <SummaryRow
                  label="الحجم"
                  value={material.fileSize}
                />

                <SummaryRow
                  label="تاريخ الإضافة"
                  value={material.uploadedAt}
                />

                <SummaryRow
                  label="الحالة"
                  value={material.status}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 text-lg font-bold">
                إجراءات الملف
              </h3>

              {material.status === "مسودة" ? (
                <button
                  type="button"
                  className="w-full rounded-xl bg-[#eaf6ef] px-4 py-3 font-bold text-[#3d875f]"
                >
                  إتاحة للمتدربين
                </button>
              ) : (
                <button
                  type="button"
                  className="w-full rounded-xl border border-[#ded5c7] px-4 py-3 font-bold"
                >
                  إخفاء الملف مؤقتًا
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

function MaterialIcon({
  type,
  size = 20,
}: {
  type: MaterialType;
  size?: number;
}) {
  if (type === "حقيبة تدريبية") {
    return <GraduationCap size={size} />;
  }

  if (type === "ملف مضغوط") {
    return <FileArchive size={size} />;
  }

  return <FileText size={size} />;
}

function MaterialTypeBadge({
  value,
}: {
  value: MaterialType;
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
  value: MaterialStatus;
}) {
  const className =
    value === "متاح"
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
