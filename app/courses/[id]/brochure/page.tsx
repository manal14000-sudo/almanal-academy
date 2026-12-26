"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  Download,
  Eye,
  FileText,
  ImageIcon,
  Loader2,
  Maximize2,
  X,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
  short_description: string | null;
  brochure_url: string | null;
  brochure_type: "image" | "pdf" | null;
  brochure_download_allowed: boolean;
  extra_brochures?: { url: string; type: "image" | "pdf" }[] | null;
};

export default function StudentCourseBrochurePage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const courseId = String(rawId || "");

  const [course, setCourse] =
    useState<Course | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [showLargePreview, setShowLargePreview] =
    useState(false);

  useEffect(() => {
    if (!courseId) return;

    loadCourse();
  }, [courseId]);

  async function loadCourse() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (
      !supabaseUrl ||
      !supabaseKey
    ) {
      setError(
        "تعذر تحميل بيانات الدورة."
      );

      setLoading(false);
      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}&status=eq.published&is_visible=eq.true&select=id,title,short_description,brochure_url,brochure_type,brochure_download_allowed,extra_brochures&limit=1`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${supabaseKey}`,
            },

            cache: "no-store",
          }
        );

      if (!response.ok) {
        throw new Error(
          "تعذر تحميل بيانات الدورة."
        );
      }

      const data: Course[] =
        await response.json();

      if (!data.length) {
        throw new Error(
          "الدورة غير موجودة أو غير متاحة."
        );
      }

      setCourse(data[0]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل البروشور."
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6]"
      >
        <div className="text-center text-[#1d3540]">
          <Loader2
            size={34}
            className="mx-auto animate-spin text-[#2a6670]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل البروشور...
          </p>
        </div>
      </main>
    );
  }

  if (!course) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f2f7f6] px-4 py-12 text-[#1d3540]"
      >
        <div className="mx-auto max-w-xl rounded-3xl border border-[#cfe0dc] bg-white p-7 text-center shadow-sm">
          <ImageIcon
            size={46}
            className="mx-auto text-[#2a6670]"
          />

          <h1 className="mt-5 text-2xl font-bold">
            تعذر فتح البروشور
          </h1>

          <p className="mt-3 leading-7 text-[#4a6470]">
            {error ||
              "الدورة غير متاحة حاليًا."}
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-[#1d3540] px-5 py-3 font-bold text-white"
          >
            العودة للرئيسية
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f2f7f6] text-[#1d3540]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mb-7">
          <Link
            href={`/courses/${courseId}`}
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى الدورة
          </Link>

          <p className="text-sm font-bold text-[#2a6670]">
            بروشور البرنامج
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl lg:text-4xl">
            {course.title}
          </h1>

          {course.short_description && (
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#4a6470] sm:text-base">
              {
                course.short_description
              }
            </p>
          )}
        </div>

        {!course.brochure_url && !(course.extra_brochures || []).length ? (
          <div className="rounded-3xl border border-dashed border-[#cfe0dc] bg-white px-6 py-16 text-center">
            <ImageIcon
              size={50}
              className="mx-auto text-[#d2b98f]"
            />

            <h2 className="mt-5 text-xl font-bold">
              لا يوجد بروشور لهذه الدورة حاليًا
            </h2>

            <p className="mt-2 text-sm leading-7 text-[#4a6470]">
              سيتم عرض البروشور هنا عند إضافته.
            </p>
          </div>
        ) : course.brochure_url ? (
          <section className="rounded-3xl border border-[#cfe0dc] bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  بروشور الدورة
                </h2>

                <p className="mt-1 text-sm text-[#4a6470]">
                  يمكنك مشاهدة البروشور بحجمه الكامل.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setShowLargePreview(
                      true
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d3540] px-4 py-3 text-sm font-bold text-white"
                >
                  <Maximize2
                    size={16}
                  />

                  تكبير
                </button>

                <a
                  href={
                    course.brochure_url
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2a6670] px-4 py-3 text-sm font-bold text-[#2a6670]"
                >
                  <Eye
                    size={16}
                  />

                  فتح
                </a>

                {course.brochure_download_allowed && (
                  <a
                    href={
                      course.brochure_url
                    }
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#cfe0dc] px-4 py-3 text-sm font-bold"
                  >
                    <Download
                      size={16}
                    />

                    تحميل
                  </a>
                )}
              </div>
            </div>

            {course.brochure_type ===
            "pdf" ? (
              <div className="overflow-hidden rounded-2xl border border-[#cfe0dc]">
                <iframe
                  src={
                    course.brochure_url
                  }
                  title={`بروشور ${course.title}`}
                  className="h-[70vh] min-h-[520px] w-full"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setShowLargePreview(
                    true
                  )
                }
                className="block w-full"
              >
                <img
                  src={
                    course.brochure_url
                  }
                  alt={`بروشور ${course.title}`}
                  className="mx-auto max-h-[850px] w-auto max-w-full rounded-2xl object-contain"
                />
              </button>
            )}

            <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#f2f7f6] p-4">
              {course.brochure_type ===
              "pdf" ? (
                <FileText
                  size={20}
                  className="mt-1 shrink-0 text-[#2a6670]"
                />
              ) : (
                <ImageIcon
                  size={20}
                  className="mt-1 shrink-0 text-[#2a6670]"
                />
              )}

              <div>
                <p className="font-bold">
                  بروشور البرنامج التدريبي
                </p>

                <p className="mt-1 text-sm leading-7 text-[#4a6470]">
                  الضغط على البروشور أو زر
                  التكبير لمشاهدته بصورة
                  أوضح.
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {(course.extra_brochures || []).map((b, i) => (
          <section
            key={b.url}
            className="mt-6 rounded-3xl border border-[#cfe0dc] bg-white p-4 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">
                بروشور {course.brochure_url ? i + 2 : i + 1}
              </h2>
              <div className="flex flex-wrap gap-2">
                <a
                  href={b.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2a6670] px-4 py-2.5 text-sm font-bold text-[#2a6670]"
                >
                  <Eye size={16} /> فتح
                </a>
                {course.brochure_download_allowed && (
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="inline-flex items-center gap-2 rounded-xl border border-[#cfe0dc] px-4 py-2.5 text-sm font-bold"
                  >
                    <Download size={16} /> تحميل
                  </a>
                )}
              </div>
            </div>
            {b.type === "pdf" ? (
              <div className="overflow-hidden rounded-2xl border border-[#cfe0dc]">
                <iframe
                  src={b.url}
                  title={`بروشور ${i + 2} ${course.title}`}
                  className="h-[70vh] min-h-[520px] w-full"
                />
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={b.url}
                alt={`بروشور ${i + 2} ${course.title}`}
                className="mx-auto max-h-[850px] w-auto max-w-full rounded-2xl object-contain"
              />
            )}
          </section>
        ))}
      </div>

      {showLargePreview &&
        course.brochure_url && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-5">
            <div className="relative h-full w-full max-w-6xl overflow-hidden rounded-2xl bg-white">
              <div className="absolute left-3 right-3 top-3 z-20 flex items-center justify-between gap-3 rounded-xl bg-white/95 p-3 shadow">
                <p className="truncate font-bold text-[#1d3540]">
                  {course.title}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setShowLargePreview(
                      false
                    )
                  }
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f2eee8] text-[#1d3540]"
                >
                  <X
                    size={20}
                  />
                </button>
              </div>

              {course.brochure_type ===
              "pdf" ? (
                <iframe
                  src={
                    course.brochure_url
                  }
                  title={`بروشور ${course.title}`}
                  className="h-full w-full pt-20"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center overflow-auto bg-[#f3f3f3] p-4 pt-24">
                  <img
                    src={
                      course.brochure_url
                    }
                    alt={`بروشور ${course.title}`}
                    className="max-h-none max-w-full object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        )}
    </main>
  );
}
