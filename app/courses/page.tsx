"use client";

import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import CourseCountdown from "@/components/CourseCountdown";
import CourseCover from "@/components/CourseCover";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  Loader2,
  Search,
  Users,
  Video,
  MapPin,
  MonitorPlay,
} from "lucide-react";

type TrainingType =
  | "live_remote"
  | "in_person"
  | "asynchronous";

type Course = {
  id: string;
  title: string;
  category: string | null;
  short_description: string | null;
  training_type: TrainingType;
  price: number | string | null;
  seats: number | null;
  image_url: string | null;
  training_hours: number | string | null;
  training_days: number | null;
  schedule_note: string | null;
  start_at: string | null;
  end_at: string | null;
  certificate_enabled: boolean;
  created_at?: string | null;
  is_featured?: boolean | null;
  registration_open: boolean;
  is_visible: boolean;
  status: string;
};

import { arabicDays, formatDateRangeDual } from "@/lib/dates";

function formatDate(value: string | null) {
  if (!value) {
    return "غير محدد";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    ).format(new Date(value));
  } catch {
    return "غير محدد";
  }
}

function formatPrice(
  value: number | string | null
) {
  const price = Number(value || 0);

  if (price === 0) {
    return "مجانية";
  }

  return `${price.toLocaleString("en-US")} ر.س`;
}

function trainingTypeLabel(
  value: TrainingType
) {
  if (value === "live_remote") {
    return "عن بُعد مباشر";
  }

  if (value === "in_person") {
    return "حضوري";
  }

  return "غير متزامن";
}

function TrainingTypeIcon({
  value,
}: {
  value: TrainingType;
}) {
  if (value === "live_remote") {
    return <Video size={17} />;
  }

  if (value === "in_person") {
    return <MapPin size={17} />;
  }

  return <MonitorPlay size={17} />;
}

export default function CoursesPage() {
  const [courses, setCourses] =
    useState<Course[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [typeFilter, setTypeFilter] =
    useState("all");

  const [myRegs, setMyRegs] = useState<Record<string, string>>({});
  const [openRows, setOpenRows] = useState<Record<number, boolean>>({});
  const [cols, setCols] = useState(3);
  useEffect(() => {
    const calc = () =>
      setCols(window.innerWidth >= 1280 ? 3 : window.innerWidth >= 768 ? 2 : 1);
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  useEffect(() => {
    loadCourses();
    loadMyRegs();
  }, []);

  async function loadMyRegs() {
    try {
      const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
      const token =
        localStorage.getItem("academy_access_token") ||
        sessionStorage.getItem("academy_access_token");
      if (!base || !token) return;
      const headers = { apikey: key, Authorization: `Bearer ${token}` };
      const u = await fetch(`${base}/auth/v1/user`, { headers, cache: "no-store" });
      if (!u.ok) return;
      const user = await u.json();
      const r = await fetch(
        `${base}/rest/v1/course_registrations?trainee_id=eq.${user.id}&select=course_id,registration_status`,
        { headers, cache: "no-store" }
      );
      if (!r.ok) return;
      const rows: { course_id: string; registration_status: string | null }[] =
        await r.json();
      const m: Record<string, string> = {};
      for (const x of rows) {
        if (["rejected", "cancelled"].includes(x.registration_status || "")) continue;
        m[x.course_id] = x.registration_status || "pending";
      }
      setMyRegs(m);
    } catch {
      /* الزائرة غير المسجلة: لا شيء */
    }
  }

  async function loadCourses() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env
        .NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env
        .NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (
      !supabaseUrl ||
      !supabaseKey
    ) {
      setError(
        "تعذر الاتصال بالمنصة."
      );

      setLoading(false);

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?status=eq.published&is_visible=eq.true&registration_open=eq.true&select=id,title,category,short_description,training_type,price,seats,image_url,training_hours,training_days,schedule_note,start_at,end_at,certificate_enabled,registration_open,is_visible,status,created_at,is_featured&order=start_at.asc.nullslast`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${supabaseKey}`,
            },

            cache:
              "no-store",
          }
        );

      if (!response.ok) {
        throw new Error(
          "تعذر تحميل الدورات المتاحة."
        );
      }

      const data: Course[] =
        await response.json();

      setCourses(data);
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

  const filteredCourses =
    useMemo(() => {
      const normalizedSearch =
        search
          .trim()
          .toLowerCase();

      return courses.filter(
        (course) => {
          const matchesSearch =
            !normalizedSearch ||
            course.title
              .toLowerCase()
              .includes(
                normalizedSearch
              ) ||
            String(
              course.category ||
                ""
            )
              .toLowerCase()
              .includes(
                normalizedSearch
              ) ||
            String(
              course.short_description ||
                ""
            )
              .toLowerCase()
              .includes(
                normalizedSearch
              );

          const matchesType =
            typeFilter ===
              "all" ||
            course.training_type ===
              typeFilter;

          return (
            matchesSearch &&
            matchesType
          );
        }
      );
    }, [
      courses,
      search,
      typeFilter,
    ]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6]"
      >
        <div className="text-center">
          <Loader2
            size={40}
            className="mx-auto animate-spin text-[#2a6670]"
          />

          <p className="mt-4 font-bold text-[#1d3540]">
            جاري تحميل الدورات...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f2f7f6] text-[#1d3540]"
    >
      {/* الرأس */}
      <header className="border-b border-[#cfe0dc] bg-white">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <Link
            href="/student"
            className="flex items-center gap-3"
          >
            <BrandMark size={48} />

            <span>
              <span className="block text-lg font-bold">
                أعماق
              </span>

              <span className="text-xs text-[#2a6670]">
                للتدريب والتطوير
              </span>
            </span>
          </Link>

          <Link
            href="/student"
            className="inline-flex items-center gap-2 rounded-xl border border-[#e4d8c7] px-4 py-2.5 text-sm font-bold text-[#2a6670]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى حسابي
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-10">
        {/* العنوان */}
        <section className="rounded-3xl bg-[#22404c] p-6 text-white sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-bold text-[#e3c27e]">
              أعماق
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              الدورات المتاحة
            </h1>

            <p className="mt-4 leading-8 text-white/75">
              استعراض البرامج التدريبية
              المتاحة حاليًا، والاطلاع على
              تفاصيل كل دورة ثم تسجيل في
              البرنامج المناسب لك.
            </p>
          </div>
        </section>

        {/* البحث والفلاتر */}
        <section className="mt-6 rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
            <div className="relative">
              <Search
                size={19}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4a6470]"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="البحث باسم الدورة..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(
                  event.target.value
                )
              }
              className="input-style"
            >
              <option value="all">
                جميع أنواع التدريب
              </option>

              <option value="live_remote">
                عن بُعد مباشر
              </option>

              <option value="asynchronous">
                غير متزامن
              </option>

              <option value="in_person">
                حضوري
              </option>
            </select>
          </div>
        </section>

        {/* رسالة خطأ */}
        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {/* عدد الدورات */}
        <section className="mt-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">
              البرامج المتاحة الآن
            </h2>

            <p className="mt-1 text-sm text-[#4a6470]">
              {filteredCourses.length} دورة
              متاحة للتسجيل
            </p>
          </div>
        </section>

        {/* لا توجد دورات */}
        {!filteredCourses.length ? (
          <section className="mt-5 rounded-3xl border border-[#cfe0dc] bg-white p-10 text-center shadow-sm">
            <BookOpen
              size={55}
              className="mx-auto text-[#c7aa78]"
            />

            <h3 className="mt-5 text-xl font-bold">
              لا توجد دورات متاحة حاليًا
            </h3>

            <p className="mt-3 text-sm leading-7 text-[#4a6470]">
              سيتم عرض الدورات هنا فور
              نشرها وفتح التسجيل فيها.
            </p>
          </section>
        ) : (
          <section className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course, idx) => {
              const row = Math.floor(idx / cols);
              return (
                <CourseCard
                  key={course.id}
                  course={course}
                  myStatus={myRegs[course.id]}
                  open={!!openRows[row]}
                  onToggle={() =>
                    setOpenRows((prev) => ({ ...prev, [row]: !prev[row] }))
                  }
                />
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

function CourseCard({
  course,
  myStatus,
  open,
  onToggle,
}: {
  course: Course;
  myStatus?: string;
  open: boolean;
  onToggle: () => void;
}) {
  const registered = !!myStatus;
  const isNew =
    !!course.created_at &&
    Date.now() - new Date(course.created_at).getTime() < 14 * 86400000;
  const approved = myStatus === "approved";
  return (
    <article
      className={`overflow-hidden ${
        registered ? "ring-2 ring-[#34825d]/40 " : ""
      } rounded-3xl border border-[#cfe0dc] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
    >
      {registered && (
        <div className="bg-[#34825d] px-4 py-2 text-center text-sm font-bold text-white">
          ✓ التسجيل في هذا البرنامج مكتمل
          {approved ? "" : " (بانتظار الاعتماد)"}
        </div>
      )}
      {/* الصورة */}
      <div className="relative aspect-[16/9] bg-[#e6efed]">
        <CourseCover
          src={course.image_url}
          title={course.title}
        />

        <span className="absolute right-3 top-3 z-20 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#1d3540] shadow-sm">
          <TrainingTypeIcon
            value={
              course.training_type
            }
          />

          {trainingTypeLabel(
            course.training_type
          )}
        </span>

        {(isNew || course.is_featured) && (
          <div className="absolute bottom-3 right-3 z-20 flex gap-2">
            {isNew && (
              <span className="rounded-full bg-[#1d3540] px-3 py-1.5 text-xs font-extrabold text-white shadow-md">
                جديد
              </span>
            )}
            {course.is_featured && (
              <span className="rounded-full bg-gradient-to-l from-[#2a6670] to-[#d9a94f] px-3 py-1.5 text-xs font-extrabold text-white shadow-md">
                ✨ مميز
              </span>
            )}
          </div>
        )}


      </div>

      {/* المحتوى */}
      <div className="p-5">
        {course.category && (
          <p className="text-xs font-bold text-[#2a6670]">
            {course.category}
          </p>
        )}

        <h3 className="mt-2 text-xl font-bold leading-8">
          {course.title}
        </h3>

        {course.short_description && (
          <p className="mt-2 line-clamp-2 text-sm leading-7 text-[#4a6470]">
            {
              course.short_description
            }
          </p>
        )}

            <button
              type="button"
              onClick={onToggle}
              aria-expanded={open}
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
            >
              {open ? "إخفاء التفاصيل ▲" : "إظهار التفاصيل ▼"}
            </button>

            {open && (
        <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-[#4a6470]">
          <Info
            icon={
              <CalendarDays
                size={16}
              />
            }
            value={formatDateRangeDual(
              course.start_at,
              course.end_at,
              "غير محدد"
            )}
          />

          <Info
            icon={
              <Clock3
                size={16}
              />
            }
            value={
              course.training_hours
                ? `${course.training_hours} ساعة`
                : "الساعات غير محددة"
            }
          />

          <Info
            icon={
              <Users
                size={16}
              />
            }
            value={
              course.seats
                ? `${course.seats} مقعد`
                : "مقاعد غير محدودة"
            }
          />

          <Info
            icon={
              <GraduationCap
                size={16}
              />
            }
            value={
              course.training_days
                ? arabicDays(Number(course.training_days))
                : "المدة غير محددة"
            }
          />

          {course.schedule_note && (
            <Info
              icon={
                <CalendarDays
                  size={16}
                />
              }
              value={course.schedule_note}
            />
          )}
        </div>
            )}

        <CourseCountdown start={course.start_at} end={course.end_at} />

        <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#f2f7f6] p-4">
          <div>
            <p className="text-xs text-[#4a6470]">
              رسوم الدورة
            </p>

            <p className="mt-1 text-xl font-bold text-[#2a6670]">
              {formatPrice(
                course.price
              )}
            </p>
          </div>

          <span className="rounded-full bg-[#eaf6ef] px-3 py-1.5 text-xs font-bold text-[#34825d]">
            {registered ? "مسجّلة" : "التسجيل مفتوح"}
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Link
            href={`/courses/${course.id}`}
            className="flex min-h-12 items-center justify-center rounded-xl border border-[#cfe0dc] px-4 py-3 text-sm font-bold text-[#1d3540]"
          >
            التفاصيل
          </Link>

          {registered ? (
            <Link
              href="/student"
              className="flex min-h-12 items-center justify-center rounded-xl bg-[#34825d] px-4 py-3 text-sm font-bold text-white"
            >
              فتح لوحتي
            </Link>
          ) : (
            <Link
              href={`/courses/${course.id}/register`}
              className="flex min-h-12 items-center justify-center rounded-xl bg-[#1d3540] px-4 py-3 text-sm font-bold text-white"
            >
              التسجيل الآن
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

function Info({
  icon,
  value,
}: {
  icon: React.ReactNode;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 shrink-0 text-[#2a6670]">
        {icon}
      </span>

      <span className="leading-6">
        {value}
      </span>
    </div>
  );
}
