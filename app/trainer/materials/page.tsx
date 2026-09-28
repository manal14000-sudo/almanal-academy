"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  Download,
  Eye,
  FileArchive,
  FileText,
  Filter,
  FolderOpen,
  GraduationCap,
  Plus,
  Search,
  UploadCloud,
} from "lucide-react";

type MaterialType =
  | "حقيبة تدريبية"
  | "ملف PDF"
  | "نموذج"
  | "ملف مضغوط";

type MaterialStatus = "متاح" | "مسودة";

type MaterialItem = {
  id: number;
  title: string;
  courseName: string;
  materialType: MaterialType;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  status: MaterialStatus;
  description: string;
};

const materials: MaterialItem[] = [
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
  },
];

export default function MaterialsPage() {
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("الكل");
  const [typeFilter, setTypeFilter] = useState("الكل");
  const [statusFilter, setStatusFilter] = useState("الكل");

  const courses = useMemo(() => {
    return Array.from(
      new Set(materials.map((item) => item.courseName))
    );
  }, []);

  const filteredMaterials = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return materials.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.courseName.toLowerCase().includes(normalizedSearch) ||
        item.fileName.toLowerCase().includes(normalizedSearch);

      const matchesCourse =
        courseFilter === "الكل" ||
        item.courseName === courseFilter;

      const matchesType =
        typeFilter === "الكل" ||
        item.materialType === typeFilter;

      const matchesStatus =
        statusFilter === "الكل" ||
        item.status === statusFilter;

      return (
        matchesSearch &&
        matchesCourse &&
        matchesType &&
        matchesStatus
      );
    });
  }, [search, courseFilter, typeFilter, statusFilter]);

  const statistics = useMemo(() => {
    return {
      total: materials.length,
      kits: materials.filter(
        (item) => item.materialType === "حقيبة تدريبية"
      ).length,
      available: materials.filter(
        (item) => item.status === "متاح"
      ).length,
      drafts: materials.filter(
        (item) => item.status === "مسودة"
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
              الملفات والحقائب التدريبية
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              إدارة الحقائب التدريبية والملفات والنماذج
              والمواد القابلة للتحميل الخاصة بكل دورة.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white transition hover:bg-[#173e61] sm:w-auto"
          >
            <Plus size={18} />
            إضافة ملف
          </button>
        </div>

        {/* الإحصائيات */}
        <section className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="إجمالي الملفات"
            value={statistics.total}
            icon={<FolderOpen size={22} />}
          />

          <StatCard
            title="الحقائب التدريبية"
            value={statistics.kits}
            icon={<BookOpenCheck size={22} />}
          />

          <StatCard
            title="الملفات المتاحة"
            value={statistics.available}
            icon={<Download size={22} />}
          />

          <StatCard
            title="المسودات"
            value={statistics.drafts}
            icon={<UploadCloud size={22} />}
          />
        </section>

        {/* البحث والفلترة */}
        <section className="mb-7 rounded-2xl border border-[#eee3d3] bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#a8752e]">
            <Filter size={17} />
            البحث والفلترة
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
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
                placeholder="ابحث بعنوان الملف أو الدورة أو اسم الملف..."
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
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
              className="input-style"
            >
              <option value="الكل">كل أنواع الملفات</option>
              <option value="حقيبة تدريبية">
                حقيبة تدريبية
              </option>
              <option value="ملف PDF">ملف PDF</option>
              <option value="نموذج">نموذج</option>
              <option value="ملف مضغوط">
                ملف مضغوط
              </option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="input-style"
            >
              <option value="الكل">كل الحالات</option>
              <option value="متاح">متاح</option>
              <option value="مسودة">مسودة</option>
            </select>
          </div>
        </section>

        {/* الجوال والآيباد */}
        <section className="space-y-4 lg:hidden">
          <div className="mb-2">
            <h2 className="text-xl font-bold">
              مكتبة الملفات
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredMaterials.length}
            </p>
          </div>

          {filteredMaterials.length === 0 ? (
            <EmptyState />
          ) : (
            filteredMaterials.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                      <MaterialIcon type={item.materialType} />
                    </div>

                    <div>
                      <h3 className="font-bold leading-6">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-[#7c8898]">
                        {item.fileName}
                      </p>
                    </div>
                  </div>

                  <StatusBadge value={item.status} />
                </div>

                <div className="rounded-xl bg-[#faf8f4] p-4">
                  <p className="text-xs text-[#7c8898]">
                    الدورة
                  </p>

                  <p className="mt-1 font-bold leading-6">
                    {item.courseName}
                  </p>
                </div>

                <p className="mt-4 text-sm leading-7 text-[#6f7d8f]">
                  {item.description}
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <MiniInfo
                    label="نوع الملف"
                    value={item.materialType}
                  />

                  <MiniInfo
                    label="حجم الملف"
                    value={item.fileSize}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee8df] pt-4">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#f5f3ef] px-3 py-1 text-xs font-bold text-[#6f7d8f]">
                    <CalendarDays size={13} />
                    {item.uploadedAt}
                  </span>

                  <Link
                    href={`/trainer/materials/${item.id}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 text-sm font-bold"
                  >
                    <Eye size={15} />
                    فتح الملف
                  </Link>
                </div>
              </article>
            ))
          )}
        </section>

        {/* الكمبيوتر */}
        <section className="hidden overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm lg:block">
          <div className="border-b border-[#eee8df] px-6 py-5">
            <h2 className="text-xl font-bold">
              مكتبة الملفات والحقائب
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredMaterials.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px]">
              <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                <tr>
                  <th className="px-5 py-4 text-right">
                    الملف
                  </th>

                  <th className="px-5 py-4 text-right">
                    الدورة
                  </th>

                  <th className="px-5 py-4 text-right">
                    النوع
                  </th>

                  <th className="px-5 py-4 text-right">
                    الحجم
                  </th>

                  <th className="px-5 py-4 text-right">
                    تاريخ الإضافة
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
                {filteredMaterials.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-14 text-center text-[#7c8898]"
                    >
                      لا توجد ملفات مطابقة.
                    </td>
                  </tr>
                ) : (
                  filteredMaterials.map((item) => (
                    <tr
                      key={item.id}
                      className="border-t border-[#f0ebe3] text-sm"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                            <MaterialIcon
                              type={item.materialType}
                            />
                          </div>

                          <div>
                            <p className="font-bold">
                              {item.title}
                            </p>

                            <p className="mt-1 text-xs text-[#7c8898]">
                              {item.fileName}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-[280px] px-5 py-4 font-bold leading-6">
                        {item.courseName}
                      </td>

                      <td className="px-5 py-4">
                        <MaterialTypeBadge
                          value={item.materialType}
                        />
                      </td>

                      <td className="px-5 py-4">
                        {item.fileSize}
                      </td>

                      <td className="px-5 py-4">
                        {item.uploadedAt}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={item.status} />
                      </td>

                      <td className="px-5 py-4">
                        <Link
                          href={`/trainer/materials/${item.id}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 font-bold transition hover:bg-[#faf7f1]"
                        >
                          <Eye size={15} />
                          فتح الملف
                        </Link>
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

function MaterialIcon({
  type,
}: {
  type: MaterialType;
}) {
  if (type === "حقيبة تدريبية") {
    return <GraduationCap size={19} />;
  }

  if (type === "ملف مضغوط") {
    return <FileArchive size={19} />;
  }

  return <FileText size={19} />;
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

      <p className="mt-1 text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white px-5 py-12 text-center shadow-sm">
      <FolderOpen
        size={34}
        className="mx-auto text-[#c7b7a1]"
      />

      <h3 className="mt-4 font-bold">
        لا توجد ملفات
      </h3>

      <p className="mt-2 text-sm text-[#7c8898]">
        لا توجد نتائج مطابقة لخيارات البحث الحالية.
      </p>
    </div>
  );
}
