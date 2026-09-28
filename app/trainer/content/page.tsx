"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Download,
  Eye,
  FileText,
  Filter,
  FolderOpen,
  GraduationCap,
  Link2,
  Plus,
  Search,
  Video,
} from "lucide-react";

type ContentType =
  | "تسجيل Zoom"
  | "ملف PDF"
  | "رابط خارجي"
  | "نشاط تدريبي";

type ContentStatus = "منشور" | "مسودة";

type TrainingContent = {
  id: number;
  title: string;
  courseName: string;
  contentType: ContentType;
  sectionName: string;
  publishedAt: string;
  status: ContentStatus;
  description: string;
};

const contentItems: TrainingContent[] = [
  {
    id: 1,
    title: "تسجيل اللقاء الأول",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    contentType: "تسجيل Zoom",
    sectionName: "اليوم التدريبي الأول",
    publishedAt: "28 سبتمبر 2026",
    status: "منشور",
    description:
      "تسجيل اللقاء الأول ويشمل مقدمة الدورة والتطبيقات الأساسية.",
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
  },
];

export default function ContentPage() {
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("الكل");
  const [typeFilter, setTypeFilter] = useState("الكل");
  const [statusFilter, setStatusFilter] = useState("الكل");

  const courses = useMemo(() => {
    return Array.from(
      new Set(contentItems.map((item) => item.courseName))
    );
  }, []);

  const filteredContent = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return contentItems.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.courseName.toLowerCase().includes(normalizedSearch) ||
        item.sectionName.toLowerCase().includes(normalizedSearch);

      const matchesCourse =
        courseFilter === "الكل" ||
        item.courseName === courseFilter;

      const matchesType =
        typeFilter === "الكل" ||
        item.contentType === typeFilter;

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
      total: contentItems.length,
      videos: contentItems.filter(
        (item) => item.contentType === "تسجيل Zoom"
      ).length,
      files: contentItems.filter(
        (item) => item.contentType === "ملف PDF"
      ).length,
      published: contentItems.filter(
        (item) => item.status === "منشور"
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
              المحتوى التدريبي
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              إدارة تسجيلات اللقاءات، ملفات PDF، الأنشطة،
              والروابط التعليمية الخاصة بكل دورة.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white transition hover:bg-[#173e61] sm:w-auto"
          >
            <Plus size={18} />
            إضافة محتوى
          </button>
        </div>

        {/* الإحصائيات */}
        <section className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="إجمالي المحتوى"
            value={statistics.total}
            icon={<BookOpen size={22} />}
          />

          <StatCard
            title="تسجيلات Zoom"
            value={statistics.videos}
            icon={<Video size={22} />}
          />

          <StatCard
            title="ملفات PDF"
            value={statistics.files}
            icon={<FileText size={22} />}
          />

          <StatCard
            title="المحتوى المنشور"
            value={statistics.published}
            icon={<FolderOpen size={22} />}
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
                placeholder="ابحث بعنوان المحتوى أو الدورة أو القسم..."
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
              <option value="الكل">كل أنواع المحتوى</option>
              <option value="تسجيل Zoom">
                تسجيل Zoom
              </option>
              <option value="ملف PDF">ملف PDF</option>
              <option value="رابط خارجي">
                رابط خارجي
              </option>
              <option value="نشاط تدريبي">
                نشاط تدريبي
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
              <option value="منشور">منشور</option>
              <option value="مسودة">مسودة</option>
            </select>
          </div>
        </section>

        {/* الجوال والآيباد */}
        <section className="space-y-4 lg:hidden">
          <div className="mb-2">
            <h2 className="text-xl font-bold">
              مكتبة المحتوى
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredContent.length}
            </p>
          </div>

          {filteredContent.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                    <ContentIcon type={item.contentType} />
                  </div>

                  <div>
                    <h3 className="font-bold leading-6">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs text-[#7c8898]">
                      {item.sectionName}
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

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee8df] pt-4">
                <div className="flex flex-wrap gap-2">
                  <ContentTypeBadge value={item.contentType} />

                  <span className="inline-flex items-center gap-2 rounded-full bg-[#f5f3ef] px-3 py-1 text-xs font-bold text-[#6f7d8f]">
                    <CalendarDays size={13} />
                    {item.publishedAt}
                  </span>
                </div>

                <Link
                  href={`/trainer/content/${item.id}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 text-sm font-bold"
                >
                  <Eye size={15} />
                  فتح المحتوى
                </Link>
              </div>
            </article>
          ))}
        </section>

        {/* الكمبيوتر */}
        <section className="hidden overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm lg:block">
          <div className="border-b border-[#eee8df] px-6 py-5">
            <h2 className="text-xl font-bold">
              مكتبة المحتوى
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredContent.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px]">
              <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                <tr>
                  <th className="px-5 py-4 text-right">
                    المحتوى
                  </th>

                  <th className="px-5 py-4 text-right">
                    الدورة
                  </th>

                  <th className="px-5 py-4 text-right">
                    القسم
                  </th>

                  <th className="px-5 py-4 text-right">
                    النوع
                  </th>

                  <th className="px-5 py-4 text-right">
                    تاريخ النشر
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
                {filteredContent.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-[#f0ebe3] text-sm"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                          <ContentIcon type={item.contentType} />
                        </div>

                        <div>
                          <p className="font-bold">
                            {item.title}
                          </p>

                          <p className="mt-1 max-w-[260px] text-xs leading-5 text-[#7c8898]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="max-w-[260px] px-5 py-4 font-bold leading-6">
                      {item.courseName}
                    </td>

                    <td className="px-5 py-4">
                      {item.sectionName}
                    </td>

                    <td className="px-5 py-4">
                      <ContentTypeBadge
                        value={item.contentType}
                      />
                    </td>

                    <td className="px-5 py-4">
                      {item.publishedAt}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge value={item.status} />
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        href={`/trainer/content/${item.id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 font-bold transition hover:bg-[#faf7f1]"
                      >
                        <Eye size={15} />
                        فتح المحتوى
                      </Link>
                    </td>
                  </tr>
                ))}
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

function ContentIcon({
  type,
}: {
  type: ContentType;
}) {
  if (type === "تسجيل Zoom") {
    return <Video size={19} />;
  }

  if (type === "ملف PDF") {
    return <FileText size={19} />;
  }

  if (type === "رابط خارجي") {
    return <Link2 size={19} />;
  }

  return <GraduationCap size={19} />;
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
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}
