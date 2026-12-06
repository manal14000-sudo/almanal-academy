"use client";

import { BrandMark } from "@/components/brand-mark";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  Loader2,
  LogIn,
  MonitorPlay,
  Search,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
  category: string | null;
  short_description: string | null;
  description: string | null;
  training_type:
    | "live_remote"
    | "in_person"
    | "asynchronous"
    | null;
  price: number | null;
  seats: number | null;
  image_url: string | null;
  training_hours: number | null;
  training_days: number | null;
  schedule_note: string | null;
  start_at: string | null;
  end_at: string | null;
  certificate_enabled: boolean | null;
  registration_open: boolean | null;
  is_visible: boolean | null;
  status: string | null;
};

type TrainingCategory = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  trading: [
    "تداول",
    "الأسواق المالية",
    "السوق المالي",
    "التحليل الفني",
    "أسهم",
    "الأسهم",
    "أوبشن",
    "استثمار",
  ],

  "self-development": [
    "تطوير الذات",
    "ذات",
    "مهارات شخصية",
    "تنمية ذاتية",
  ],

  "professional-development": [
    "التطوير المهني",
    "مهني",
    "التدريب",
    "إدارة",
    "قيادة",
    "جودة",
    "مشاريع",
  ],

  technology: [
    "الحاسب",
    "حاسب",
    "تقنية",
    "التقنية",
    "الذكاء الاصطناعي",
    "ذكاء اصطناعي",
    "برمجة",
    "التصميم",
    "رقمي",
  ],

  education: [
    "التعليم",
    "تعليم",
    "تربوي",
    "تربوية",
    "تقنيات التعليم",
    "التدريس",
    "معلمين",
    "معلمات",
  ],
};

import { formatDateRangeDual } from "@/lib/dates";

function formatDate(value: string | null) {
  if (!value) {
    return "يحدد لاحقًا";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    ).format(new Date(value));
  } catch {
    return "يحدد لاحقًا";
  }
}

function getTrainingTypeLabel(
  type: Course["training_type"]
) {
  if (type === "live_remote") {
    return "عن بُعد مباشر";
  }

  if (type === "in_person") {
    return "حضوري";
  }

  if (type === "asynchronous") {
    return "غير متزامن";
  }

  return "يحدد لاحقًا";
}

function courseMatchesCategory(
  course: Course,
  category: TrainingCategory
) {
  const keywords =
    CATEGORY_KEYWORDS[category.slug] || [
      category.title,
    ];

  const text = [
    course.title,
    course.category || "",
    course.short_description || "",
    course.description || "",
  ]
    .join(" ")
    .toLowerCase();

  return keywords.some((keyword) =>
    text.includes(keyword.toLowerCase())
  );
}

export default function HomePage() {
  const [courses, setCourses] = useState<Course[]>([]);

  const [categories, setCategories] = useState<
    TrainingCategory[]
  >([]);

  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] =
    useState("all");

  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    loadHomeData();
  }, []);

  async function loadHomeData() {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      setLoading(false);
      return;
    }

    try {
      const [
        coursesResponse,
        categoriesResponse,
      ] = await Promise.all([
        fetch(
          `${supabaseUrl}/rest/v1/courses?select=id,title,category,short_description,description,training_type,price,seats,image_url,training_hours,training_days,schedule_note,start_at,end_at,certificate_enabled,registration_open,is_visible,status&is_visible=eq.true&status=eq.published&order=start_at.asc.nullslast`,
          {
            headers: {
              apikey: supabaseKey,
            },
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/training_categories?select=id,slug,title,description,image_url,sort_order,is_active&is_active=eq.true&order=sort_order.asc`,
          {
            headers: {
              apikey: supabaseKey,
            },
            cache: "no-store",
          }
        ),
      ]);

      if (coursesResponse.ok) {
        const coursesData: Course[] =
          await coursesResponse.json();

        setCourses(coursesData);
      } else {
        setCourses([]);
      }

      if (categoriesResponse.ok) {
        const categoriesData: TrainingCategory[] =
          await categoriesResponse.json();

        setCategories(categoriesData);
      } else {
        setCategories([]);
      }
    } catch {
      setCourses([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }

  const filteredCourses = useMemo(() => {
    let result = [...courses];

    if (selectedCategory !== "all") {
      const category = categories.find(
        (item) =>
          item.slug === selectedCategory
      );

      if (category) {
        result = result.filter((course) =>
          courseMatchesCategory(
            course,
            category
          )
        );
      }
    }

    if (searchText.trim()) {
      const text =
        searchText
          .trim()
          .toLowerCase();

      result = result.filter((course) => {
        const searchable = [
          course.title,
          course.category || "",
          course.short_description || "",
          course.description || "",
        ]
          .join(" ")
          .toLowerCase();

        return searchable.includes(text);
      });
    }

    return result;
  }, [
    courses,
    categories,
    selectedCategory,
    searchText,
  ]);

  const featuredCourses =
    filteredCourses.slice(0, 6);

  function chooseCategory(
    categorySlug: string
  ) {
    setSelectedCategory(
      categorySlug
    );

    window.setTimeout(() => {
      document
        .getElementById(
          "training-programs"
        )
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 50);
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      {/* رأس الموقع */}
      <header className="sticky top-0 z-50 border-b border-[#eee3d3] bg-[#f8f5ef]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <BrandMark size={44} />

            <div>
              <p className="font-bold text-[#102f4c]">
                أكاديمية أعماق
              </p>

              <p className="text-[11px] text-[#9b7a47]">
                للتدريب والتطوير
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-bold lg:flex">
            <Link
              href="/"
              className="text-[#b88739]"
            >
              الرئيسية
            </Link>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById(
                    "fields"
                  )
                  ?.scrollIntoView({
                    behavior:
                      "smooth",
                  })
              }
              className="transition hover:text-[#b88739]"
            >
              المجالات التدريبية
            </button>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById(
                    "training-programs"
                  )
                  ?.scrollIntoView({
                    behavior:
                      "smooth",
                  })
              }
              className="transition hover:text-[#b88739]"
            >
              البرامج التدريبية
            </button>

            <Link
              href="/courses"
              className="transition hover:text-[#b88739]"
            >
              جميع الدورات
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-xl border border-[#ddd2c3] bg-white px-4 py-2.5 text-sm font-bold sm:flex"
            >
              <LogIn size={16} />
              تسجيل الدخول
            </Link>

            <Link
              href="/register"
              className="flex items-center gap-2 rounded-xl bg-[#102f4c] px-4 py-2.5 text-sm font-bold text-white"
            >
              <UserPlus size={16} />
              إنشاء حساب
            </Link>
          </div>
        </div>
      </header>

      {/* البانر الرئيسي */}
      <section className="relative overflow-hidden bg-[#123552] text-white">
        <div className="absolute -left-24 -top-32 h-96 w-96 rounded-full border-[60px] border-white/5" />

        <div className="absolute -bottom-32 right-[10%] h-96 w-96 rounded-full bg-[#b88739]/15 blur-3xl" />

        <div className="relative mx-auto grid min-h-[560px] max-w-[1500px] items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:px-10 lg:py-20">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-bold text-[#f0d6a5]">
              <Sparkles size={16} />
              تعلم • طوّر • انطلق
            </div>

            <h1 className="max-w-4xl text-4xl font-bold leading-[1.45] sm:text-5xl lg:text-6xl">
              برامج تدريبية
              <span className="text-[#e6c791]">
                {" "}
                تصنع فرقًا
              </span>
              <br />
              في مسارك
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
              استكشف البرامج التدريبية في
              التداول، وتطوير الذات، والتطوير
              المهني، والتقنية والذكاء
              الاصطناعي، والتعليم.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById(
                      "training-programs"
                    )
                    ?.scrollIntoView({
                      behavior:
                        "smooth",
                    })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#b88739] px-6 py-3.5 font-bold text-white transition hover:bg-[#a8752e]"
              >
                استعرض البرامج
                <ArrowLeft
                  size={18}
                />
              </button>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById(
                      "fields"
                    )
                    ?.scrollIntoView({
                      behavior:
                        "smooth",
                    })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 font-bold text-white transition hover:bg-white/10"
              >
                مجالاتنا التدريبية
              </button>
            </div>
          </div>

          {/* صور من المجالات المرفوعة */}
          <div className="hidden lg:block">
            {categories.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {categories
                  .slice(0, 4)
                  .map(
                    (
                      category,
                      index
                    ) => (
                      <button
                        type="button"
                        key={
                          category.id
                        }
                        onClick={() =>
                          chooseCategory(
                            category.slug
                          )
                        }
                        className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 text-right shadow-xl ${
                          index ===
                          0
                            ? "translate-y-7"
                            : ""
                        } ${
                          index ===
                          3
                            ? "-translate-y-7"
                            : ""
                        }`}
                      >
                        {category.image_url ? (
                          <img
                            src={
                              category.image_url
                            }
                            alt={
                              category.title
                            }
                            className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex aspect-[16/10] items-center justify-center text-[#e7c78f]">
                            <GraduationCap
                              size={
                                34
                              }
                            />
                          </div>
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-[#102f4c]/85 via-[#102f4c]/10 to-transparent" />

                        <p className="absolute bottom-3 right-4 left-4 text-sm font-bold text-white">
                          {
                            category.title
                          }
                        </p>
                      </button>
                    )
                  )}
              </div>
            ) : (
              <div className="relative mx-auto h-[420px] max-w-[500px]">
                <div className="absolute inset-12 rounded-[48px] border border-white/10 bg-white/5 backdrop-blur" />

                <div className="absolute right-0 top-12 w-[260px] rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#b88739]">
                    <GraduationCap
                      size={29}
                    />
                  </div>

                  <p className="mt-5 text-xl font-bold">
                    تعلم بمرونة
                  </p>

                  <p className="mt-2 text-sm leading-7 text-white/70">
                    حضوري، عن بُعد مباشر، أو
                    محتوى تدريبي غير متزامن.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* المجالات */}
      <section
        id="fields"
        className="scroll-mt-24 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-bold text-[#b88739]">
                مجالاتنا التدريبية
              </p>

              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                اختر المجال الذي يناسبك
              </h2>

              <p className="mt-3 max-w-2xl leading-7 text-[#758397]">
                استعرض البرامج حسب المجال، ثم
                اطلع على تفاصيل البرنامج قبل
                التسجيل.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                chooseCategory(
                  "all"
                )
              }
              className="inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              عرض جميع البرامج
              <ArrowLeft
                size={17}
              />
            </button>
          </div>

          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center">
              <Loader2
                size={34}
                className="animate-spin text-[#b88739]"
              />
            </div>
          ) : categories.length ===
            0 ? (
            <div className="rounded-3xl border border-dashed border-[#d8cbb9] bg-white px-6 py-14 text-center">
              <GraduationCap
                size={42}
                className="mx-auto text-[#b88739]"
              />

              <h3 className="mt-4 text-xl font-bold">
                تعذر تحميل المجالات
                التدريبية
              </h3>

              <p className="mt-2 text-sm text-[#758397]">
                تحققي من إعدادات المجالات في لوحة
                المدربة.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
              {categories.map(
                (category) => (
                  <button
                    type="button"
                    key={
                      category.id
                    }
                    onClick={() =>
                      chooseCategory(
                        category.slug
                      )
                    }
                    className="group overflow-hidden rounded-3xl border border-[#eee3d3] bg-white text-right shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {/* الصورة الحقيقية للمجال */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#123552]">
                      {category.image_url ? (
                        <img
                          src={
                            category.image_url
                          }
                          alt={
                            category.title
                          }
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#e7c78f]">
                          <GraduationCap
                            size={
                              40
                            }
                          />
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-bold text-[#b88739]">
                        مجال تدريبي
                      </p>

                      <h3 className="mt-2 min-h-[56px] text-lg font-bold leading-7">
                        {
                          category.title
                        }
                      </h3>

                      {category.description && (
                        <p className="mt-3 min-h-[72px] text-sm leading-6 text-[#758397]">
                          {
                            category.description
                          }
                        </p>
                      )}

                      <div className="mt-5 flex items-center gap-2 text-sm font-bold text-[#a8752e]">
                        استعرض البرامج

                        <ArrowLeft
                          size={16}
                          className="transition group-hover:-translate-x-1"
                        />
                      </div>
                    </div>
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </section>

      {/* البرامج */}
      <section
        id="training-programs"
        className="scroll-mt-24 border-y border-[#eee3d3] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10">
          <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-bold text-[#b88739]">
                البرامج التدريبية
              </p>

              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                البرامج والدورات القادمة
              </h2>

              <p className="mt-3 text-[#758397]">
                اختر البرنامج ثم افتح التفاصيل
                للاطلاع على الأهداف والمحاور
                والرسوم ومعلومات التسجيل.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#a8752e]"
              />

              <input
                value={
                  searchText
                }
                onChange={(
                  event
                ) =>
                  setSearchText(
                    event.target
                      .value
                  )
                }
                placeholder="ابحث عن برنامج تدريبي..."
                className="w-full rounded-xl border border-[#e5dacb] bg-[#faf8f4] py-3 pr-11 pl-4 outline-none transition focus:border-[#b88739]"
              />
            </div>
          </div>

          {/* فلاتر المجالات */}
          <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() =>
                setSelectedCategory(
                  "all"
                )
              }
              className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition ${
                selectedCategory ===
                "all"
                  ? "bg-[#102f4c] text-white"
                  : "border border-[#e6ddd0] bg-[#faf8f4] text-[#657487]"
              }`}
            >
              جميع البرامج
            </button>

            {categories.map(
              (category) => (
                <button
                  type="button"
                  key={
                    category.id
                  }
                  onClick={() =>
                    setSelectedCategory(
                      category.slug
                    )
                  }
                  className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition ${
                    selectedCategory ===
                    category.slug
                      ? "bg-[#102f4c] text-white"
                      : "border border-[#e6ddd0] bg-[#faf8f4] text-[#657487]"
                  }`}
                >
                  {
                    category.title
                  }
                </button>
              )
            )}
          </div>

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="text-center">
                <Loader2
                  size={34}
                  className="mx-auto animate-spin text-[#b88739]"
                />

                <p className="mt-4 font-bold">
                  جاري تحميل البرامج...
                </p>
              </div>
            </div>
          ) : featuredCourses.length ===
            0 ? (
            <div className="rounded-3xl border border-dashed border-[#d8cbb9] bg-[#faf8f4] px-6 py-16 text-center">
              <BookOpen
                size={44}
                className="mx-auto text-[#b88739]"
              />

              <h3 className="mt-5 text-xl font-bold">
                لا توجد برامج منشورة في هذا
                المجال حاليًا
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#758397]">
                ستظهر هنا البرامج التي يتم نشرها
                من لوحة المدربة.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {featuredCourses.map(
                (course) => (
                  <CourseCard
                    key={
                      course.id
                    }
                    course={
                      course
                    }
                  />
                )
              )}
            </div>
          )}

          {filteredCourses.length >
            6 && (
            <div className="mt-10 text-center">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-6 py-3.5 font-bold text-white"
              >
                عرض جميع الدورات
                <ArrowLeft
                  size={17}
                />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* كيف تبدأ */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10">
          <div className="rounded-[32px] bg-[#123552] px-5 py-10 text-white sm:px-8 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
              <div>
                <span className="text-sm font-bold text-[#e7c78f]">
                  التسجيل سهل
                </span>

                <h2 className="mt-3 text-3xl font-bold leading-[1.4]">
                  استكشف أولًا،
                  <br />
                  وسجّل عندما تجد البرنامج
                  المناسب
                </h2>

                <p className="mt-4 max-w-xl leading-8 text-white/70">
                  لا تحتاج إلى إنشاء حساب لمشاهدة
                  البرامج وتفاصيلها. التسجيل مطلوب
                  فقط عندما ترغب في الالتحاق
                  ببرنامج.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <StepCard
                  number="1"
                  title="استكشف"
                  description="اختر المجال والبرنامج المناسب."
                />

                <StepCard
                  number="2"
                  title="اطلع على التفاصيل"
                  description="راجع الأهداف والمحاور والتاريخ والرسوم."
                />

                <StepCard
                  number="3"
                  title="سجّل"
                  description="أنشئ حسابك وأكمل تسجيلك في البرنامج."
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* التذييل */}
      <footer className="border-t border-[#e7ddcf] bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <BrandMark size={44} />

              <div>
                <p className="font-bold">
                  أكاديمية أعماق
                </p>

                <p className="text-xs text-[#8390a0]">
                  للتدريب والتطوير
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm font-bold text-[#657487]">
              <Link href="/courses">
                الدورات
              </Link>

              <Link href="/login">
                تسجيل الدخول
              </Link>

              <Link href="/register">
                إنشاء حساب
              </Link>
            </div>
          </div>

          <p className="mt-8 border-t border-[#eee3d3] pt-6 text-center text-xs text-[#929ba7]">
            أكاديمية أعماق للتدريب والتطوير
          </p>
        </div>
      </footer>
    </main>
  );
}

function CourseCard({
  course,
}: {
  course: Course;
}) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-[#eee3d3] bg-[#faf8f4] shadow-sm transition hover:shadow-md">
      <div className="grid min-h-[300px] sm:grid-cols-[1.25fr_.75fr]">
        {/* المعلومات */}
        <div className="order-2 flex flex-col p-5 sm:order-1 sm:p-6">
          <div className="mb-3 flex flex-wrap gap-2">
            {course.category && (
              <span className="rounded-full bg-[#f4eadb] px-3 py-1 text-xs font-bold text-[#a8752e]">
                {
                  course.category
                }
              </span>
            )}

            <span className="rounded-full bg-[#eaf0f5] px-3 py-1 text-xs font-bold text-[#123552]">
              {getTrainingTypeLabel(
                course.training_type
              )}
            </span>

            {course.certificate_enabled && (
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                شهادة
              </span>
            )}
          </div>

          <h3 className="text-xl font-bold leading-8 sm:text-2xl">
            {
              course.title
            }
          </h3>

          {course.short_description && (
            <p className="mt-3 line-clamp-2 text-sm leading-7 text-[#758397]">
              {
                course.short_description
              }
            </p>
          )}

          <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <CourseInfo
              icon={
                <CalendarDays
                  size={16}
                />
              }
              text={formatDateRangeDual(
                course.start_at,
                course.end_at
              )}
            />

            {course.schedule_note && (
              <CourseInfo
                icon={
                  <CalendarDays
                    size={16}
                  />
                }
                text={course.schedule_note}
              />
            )}

            <CourseInfo
              icon={
                <Clock3
                  size={16}
                />
              }
              text={
                course.training_hours
                  ? `${course.training_hours} ساعة تدريبية`
                  : "الساعات تحدد لاحقًا"
              }
            />

            <CourseInfo
              icon={
                <MonitorPlay
                  size={16}
                />
              }
              text={getTrainingTypeLabel(
                course.training_type
              )}
            />

            <CourseInfo
              icon={
                <Users
                  size={16}
                />
              }
              text={
                course.seats
                  ? `${course.seats} مقعد`
                  : "المقاعد مفتوحة"
              }
            />
          </div>

          <div className="mt-auto flex items-end justify-between gap-4 pt-6">
            <div>
              <p className="text-xs text-[#8793a2]">
                رسوم البرنامج
              </p>

              <p className="mt-1 text-xl font-bold text-[#a8752e]">
                {course.price &&
                course.price > 0
                  ? `${course.price} ر.س`
                  : "مجاني"}
              </p>
            </div>

            <Link
              href={`/courses/${course.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 text-sm font-bold text-white"
            >
              التفاصيل
              <ArrowLeft
                size={16}
              />
            </Link>
          </div>
        </div>

        {/* صورة الدورة */}
        <div className="order-1 min-h-[220px] overflow-hidden bg-[#123552] sm:order-2 sm:min-h-full">
          {course.image_url ? (
            <img
              src={
                course.image_url
              }
              alt={
                course.title
              }
              className="h-full min-h-[220px] w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="relative flex h-full min-h-[220px] items-center justify-center overflow-hidden bg-[#123552] text-white">
              <div className="absolute -left-12 -top-12 h-40 w-40 rounded-full border-[30px] border-white/5" />

              <div className="absolute -bottom-16 -right-12 h-44 w-44 rounded-full bg-[#b88739]/20 blur-xl" />

              <div className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-[#e7c78f]">
                  <GraduationCap
                    size={32}
                  />
                </div>

                <p className="mt-4 px-4 text-sm font-bold text-white/80">
                  أكاديمية أعماق
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function CourseInfo({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div className="flex items-center gap-2 text-[#68778a]">
      <span className="text-[#b88739]">
        {icon}
      </span>

      <span>
        {text}
      </span>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b88739] font-bold">
        {number}
      </div>

      <h3 className="mt-4 font-bold">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-white/65">
        {description}
      </p>
    </div>
  );
}
