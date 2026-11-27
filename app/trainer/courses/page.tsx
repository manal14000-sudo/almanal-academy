"use client";

import Link from "next/link";
import CourseCover from "@/components/CourseCover";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Filter,
  GraduationCap,
  Loader2,
  Plus,
  Search,
  Users,
  Video,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
  training_type: string;
  status: "draft" | "published" | "archived";
  price: number;
  training_hours: number | null;
  start_at: string | null;
  end_at: string | null;
  created_at: string;
  image_url?: string | null;
};

type Registration = {
  id: string;
  course_id: string;
};

function getAccessToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function getTrainingTypeLabel(type: string) {
  switch (type) {
    case "live_remote":
      return "متزامن";

    case "in_person":
      return "حضوري";

    case "asynchronous":
      return "غير متزامن";

    case "synchronous":
      return "متزامن";

    default:
      return type || "غير محدد";
  }
}

function formatDate(value: string | null) {
  if (!value) {
    return "غير محدد";
  }

  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function getCourseDisplayStatus(course: Course) {
  if (course.status === "archived") {
    return "مكتملة";
  }

  const now = new Date();

  if (course.start_at) {
    const start = new Date(course.start_at);

    if (start > now) {
      return "قادمة";
    }
  }

  if (course.end_at) {
    const end = new Date(course.end_at);

    if (end < now) {
      return "مكتملة";
    }
  }

  return "حالية";
}

export default function CoursesPage() {
  const [courses, setCourses] =
    useState<Course[]>([]);

  const [registrations, setRegistrations] =
    useState<Registration[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [typeFilter, setTypeFilter] =
    useState("all");

  const [statusFilter, setStatusFilter] =
    useState("all");

  useEffect(() => {
    loadCourses();
  }, []);

  async function loadCourses() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "تعذر الوصول إلى الحساب. يرجى تسجيل الدخول من جديد."
      );

      setLoading(false);
      return;
    }

    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${accessToken}`,
    };

    try {
      const [
        coursesResponse,
        registrationsResponse,
      ] = await Promise.all([
        fetch(
          `${supabaseUrl}/rest/v1/courses?select=id,title,training_type,status,price,training_hours,start_at,end_at,created_at,image_url&order=created_at.desc`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/course_registrations?select=id,course_id`,
          {
            headers,
            cache: "no-store",
          }
        ),
      ]);

      if (!coursesResponse.ok) {
        throw new Error(
          "تعذر تحميل الدورات."
        );
      }

      const coursesData: Course[] =
        await coursesResponse.json();

      setCourses(coursesData);

      if (registrationsResponse.ok) {
        const registrationsData: Registration[] =
          await registrationsResponse.json();

        setRegistrations(
          registrationsData
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل الدورات."
      );
    } finally {
      setLoading(false);
    }
  }

  const coursesWithStats = useMemo(() => {
    return courses.map((course) => {
      const trainees =
        registrations.filter(
          (registration) =>
            registration.course_id ===
            course.id
        ).length;

      return {
        ...course,
        trainees,
        displayStatus:
          getCourseDisplayStatus(course),
      };
    });
  }, [courses, registrations]);

  const filteredCourses = useMemo(() => {
    return coursesWithStats.filter(
      (course) => {
        const matchesSearch =
          course.title
            .toLowerCase()
            .includes(
              search
                .trim()
                .toLowerCase()
            );

        const trainingType =
          getTrainingTypeLabel(
            course.training_type
          );

        const matchesType =
          typeFilter === "all" ||
          trainingType === typeFilter;

        const matchesStatus =
          statusFilter === "all" ||
          course.displayStatus ===
            statusFilter;

        return (
          matchesSearch &&
          matchesType &&
          matchesStatus
        );
      }
    );
  }, [
    coursesWithStats,
    search,
    typeFilter,
    statusFilter,
  ]);

  const stats = useMemo(() => {
    return {
      total:
        coursesWithStats.length,

      current:
        coursesWithStats.filter(
          (course) =>
            course.displayStatus ===
            "حالية"
        ).length,

      upcoming:
        coursesWithStats.filter(
          (course) =>
            course.displayStatus ===
            "قادمة"
        ).length,

      completed:
        coursesWithStats.filter(
          (course) =>
            course.displayStatus ===
            "مكتملة"
        ).length,
    };
  }, [coursesWithStats]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef]"
      >
        <div className="text-center text-[#102f4c]">
          <Loader2
            size={34}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل الدورات...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1500px] px-5 py-8 lg:px-10">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى لوحة المدرب
            </Link>

            <h1 className="text-3xl font-bold lg:text-4xl">
              الدورات التدريبية
            </h1>

            <p className="mt-2 text-[#758397]">
              إدارة جميع الدورات
              المتزامنة وغير المتزامنة
              من مكان واحد.
            </p>
          </div>

          <Link
            href="/trainer/courses/new"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-6 py-3 font-bold text-white"
          >
            <Plus
              size={19}
            />

            إنشاء دورة جديدة
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="إجمالي الدورات"
            value={String(
              stats.total
            )}
            icon={
              <BookOpen
                size={22}
              />
            }
          />

          <StatCard
            title="الدورات الحالية"
            value={String(
              stats.current
            )}
            icon={
              <Video
                size={22}
              />
            }
          />

          <StatCard
            title="الدورات القادمة"
            value={String(
              stats.upcoming
            )}
            icon={
              <CalendarDays
                size={22}
              />
            }
          />

          <StatCard
            title="الدورات المكتملة"
            value={String(
              stats.completed
            )}
            icon={
              <CheckCircle2
                size={22}
              />
            }
          />
        </section>

        <section className="mb-7 rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="البحث باسم الدورة..."
                className="w-full rounded-xl border border-[#e7ded0] bg-[#fcfbf8] py-3 pl-4 pr-12 outline-none focus:border-[#b88739]"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(
                  event.target.value
                )
              }
              className="rounded-xl border border-[#e7ded0] bg-white px-5 py-3 outline-none"
            >
              <option value="all">
                جميع أنواع التدريب
              </option>

              <option value="متزامن">
                متزامن
              </option>

              <option value="غير متزامن">
                غير متزامن
              </option>

              <option value="حضوري">
                حضوري
              </option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              className="rounded-xl border border-[#e7ded0] bg-white px-5 py-3 outline-none"
            >
              <option value="all">
                جميع الحالات
              </option>

              <option value="حالية">
                حالية
              </option>

              <option value="قادمة">
                قادمة
              </option>

              <option value="مكتملة">
                مكتملة
              </option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setTypeFilter(
                  "all"
                );
                setStatusFilter(
                  "all"
                );
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#b88739] px-5 py-3 font-bold text-[#9d6d2a]"
            >
              <Filter
                size={17}
              />

              إعادة التصفية
            </button>
          </div>
        </section>

        <div className="mb-5">
          <h2 className="text-2xl font-bold">
            جميع الدورات
          </h2>

          <p className="mt-1 text-sm text-[#7c8898]">
            {filteredCourses.length} دورة تدريبية
          </p>
        </div>

        {filteredCourses.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#d9ccb9] bg-white px-6 py-16 text-center">
            <BookOpen
              size={44}
              className="mx-auto text-[#b88739]"
            />

            <h2 className="mt-5 text-xl font-bold">
              لا توجد دورات مطابقة
            </h2>

            <p className="mt-2 text-sm text-[#7c8898]">
              جرّبي تغيير البحث أو
              التصفية.
            </p>
          </div>
        ) : (
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map(
              (course) => {
                const type =
                  getTrainingTypeLabel(
                    course.training_type
                  );

                return (
                  <article
                    key={
                      course.id
                    }
                    className="overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm"
                  >
                    <div className="aspect-[16/9] w-full bg-[#f0ebe3]">
                      <CourseCover
                        src={course.image_url}
                        title={course.title}
                      />
                    </div>

                    <div className="p-6">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            course.displayStatus ===
                            "حالية"
                              ? "bg-[#eaf6ef] text-[#377d59]"
                              : course.displayStatus ===
                                "قادمة"
                              ? "bg-[#eef4ff] text-[#37689d]"
                              : "bg-[#f1f1f1] text-[#666]"
                          }`}
                        >
                          {
                            course.displayStatus
                          }
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            type ===
                            "متزامن"
                              ? "bg-[#fff2e2] text-[#aa7029]"
                              : type ===
                                "حضوري"
                              ? "bg-[#f5ebff] text-[#7a4d9d]"
                              : "bg-[#edf6f1] text-[#34825d]"
                          }`}
                        >
                          {type}
                        </span>
                      </div>

                      <h3 className="mb-6 min-h-14 text-xl font-bold leading-8">
                        {
                          course.title
                        }
                      </h3>

                      <div className="mb-6 grid grid-cols-2 gap-4 text-sm text-[#6d7a89]">
                        <div className="flex items-center gap-2">
                          <Users
                            size={16}
                          />

                          {
                            course.trainees
                          }{" "}
                          متدرب
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock3
                            size={16}
                          />

                          {course.training_hours
                            ? `${course.training_hours} ساعة`
                            : "الساعات غير محددة"}
                        </div>

                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={16}
                          />

                          {formatDate(
                            course.start_at
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <GraduationCap
                            size={16}
                          />

                          {Number(
                            course.price
                          ) === 0
                            ? "مجانية"
                            : `${Number(
                                course.price
                              ).toLocaleString()} ريال`}
                        </div>
                      </div>

                      <div className="mb-5 rounded-xl bg-[#faf7f1] px-4 py-3">
                        <div className="flex justify-between gap-4 text-xs text-[#758397]">
                          <span>
                            تاريخ البداية
                          </span>

                          <span className="text-left font-bold text-[#102f4c]">
                            {formatDate(
                              course.start_at
                            )}
                          </span>
                        </div>

                        <div className="mt-2 flex justify-between gap-4 text-xs text-[#758397]">
                          <span>
                            تاريخ النهاية
                          </span>

                          <span className="text-left font-bold text-[#102f4c]">
                            {course.training_type ===
                              "asynchronous" &&
                            !course.end_at
                              ? "دائم"
                              : formatDate(
                                  course.end_at
                                )}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Link
                          href={`/trainer/courses/${course.id}`}
                          className="rounded-xl bg-[#102f4c] px-4 py-3 text-center text-sm font-bold text-white"
                        >
                          إدارة الدورة
                        </Link>

                        <Link
                          href={`/courses/${course.id}`}
                          className="flex items-center justify-center gap-2 rounded-xl border border-[#ded5c7] px-4 py-3 text-sm font-bold"
                        >
                          <Eye
                            size={16}
                          />

                          التفاصيل
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              }
            )}
          </section>
        )}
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
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee5d8] bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-[#728196]">
          {title}
        </span>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>
      </div>

      <div className="text-3xl font-bold">
        {value}
      </div>
    </div>
  );
}
