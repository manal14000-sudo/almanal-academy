"use client";

import { BrandMark } from "@/components/brand-mark";
import AdsShowcase from "@/components/AdsShowcase";
import GoldenTradingPromo from "@/components/GoldenTradingPromo";
import Link from "next/link";
import SiteCredit from "@/components/SiteCredit";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  Loader2,
  LogIn,
  MonitorPlay,
  Search,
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

import { formatDateRange, formatHijriRange } from "@/lib/dates";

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

  const scrollTo = (id: string) =>
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth" });

  return (
    <main dir="rtl" className="aamaq-home min-h-screen bg-[var(--s1)] text-[var(--ink)]">
      {/* رأس الموقع */}
      <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--s1)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <BrandMark size={46} />
            <div>
              <p className="dive-title text-lg">أعماق</p>
              <p className="text-[12px] text-[var(--mut)]">للتدريب والتطوير</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-[15px] font-bold lg:flex">
            <Link href="/" className="text-[var(--accent)]">الرئيسية</Link>
            <button type="button" onClick={() => scrollTo("fields")}>المجالات التدريبية</button>
            <button type="button" onClick={() => scrollTo("training-programs")}>البرامج التدريبية</button>
            <Link href="/courses">جميع الدورات</Link>
            <Link href="/calendar">التقويم الدراسي</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2.5 text-sm font-bold sm:flex"
            >
              <LogIn size={16} />
              تسجيل الدخول
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-2 rounded-full bg-[var(--btn)] px-4 py-2.5 text-sm font-bold text-[var(--btn-ink)]"
            >
              <UserPlus size={16} />
              إنشاء حساب
            </Link>
          </div>
        </div>
      </header>

      {/* السطح */}
      <section className="relative overflow-hidden">
        <div className="relative mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-10 px-4 pb-24 pt-16 sm:px-6 lg:px-10 lg:pt-24">
          <div className="min-w-0 flex-[1_1_520px]">
            <span className="dive-depth">تعلّم • تطوير • انطلاق</span>
            <h1 className="dive-title mt-3 text-4xl leading-[1.35] sm:text-5xl lg:text-6xl">
              كلما تعمّقت
              <br />
              وجدت أكثر
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[var(--mut)] sm:text-lg">
              برامج تدريبية حضورية وعن بُعد في التعليم والتقنية والتطوير
              المهني وتطوير الذات. ننزل معًا خطوة بخطوة: من فكرة إلى مهارة،
              ومن مهارة إلى أثر.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollTo("training-programs")}
              className="inline-flex items-center gap-3 rounded-full bg-[var(--gold)] px-7 py-4 text-lg font-bold text-[var(--gold-ink)]"
            >
              بدء الغوص
              <ArrowDown size={20} />
            </button>
            <button
              type="button"
              onClick={() => scrollTo("fields")}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-6 py-4 font-bold"
            >
              مجالاتنا التدريبية
            </button>
          </div>
        </div>
        <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-12 w-full">
          <path d="M0 40 Q120 10 240 40 T480 40 T720 40 T960 40 T1200 40 T1440 40 V80 H0Z" fill="var(--s2)" />
        </svg>
      </section>

      {/* ١٠ م: المجالات */}
      <section id="fields" className="scroll-mt-24 bg-[var(--s2)] py-14 sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="dive-depth">مجالاتنا التدريبية</span>
              <h2 className="dive-title mt-2 text-3xl sm:text-4xl">اختيار المجال الذي يناسبك</h2>
            </div>
            <button
              type="button"
              onClick={() => chooseCategory("all")}
              className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)]"
            >
              عرض جميع البرامج
              <ArrowLeft size={17} />
            </button>
          </div>

          {loading ? (
            <div className="flex min-h-[220px] items-center justify-center">
              <Loader2 size={34} className="animate-spin text-[var(--accent)]" />
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--line)] bg-[var(--card)] px-6 py-14 text-center">
              <GraduationCap size={42} className="mx-auto text-[var(--accent)]" />
              <h3 className="mt-4 text-xl font-bold">تعذر تحميل المجالات التدريبية</h3>
              <p className="mt-2 text-sm text-[var(--mut)]">التحقق من إعدادات المجالات في لوحة المدربة.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category.id}
                  onClick={() => chooseCategory(category.slug)}
                  className="dive-card group overflow-hidden rounded-[22px] bg-[var(--card)] text-right"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[var(--s3)]">
                    {category.image_url ? (
                      <img
                        src={category.image_url}
                        alt={category.title}
                        className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[var(--gold)]">
                        <GraduationCap size={40} />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="min-h-[56px] text-lg font-bold leading-7">{category.title}</h3>
                    {category.description && (
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--mut)]">{category.description}</p>
                    )}
                    <div className="mt-4 flex items-center gap-2 text-sm font-bold text-[var(--accent)]">
                      استعراض البرامج
                      <ArrowLeft size={16} className="transition group-hover:-translate-x-1" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ٣٠ م: البرامج */}
      <section id="training-programs" className="scroll-mt-24 bg-[var(--s3)] py-14 text-[var(--s3-ink)] sm:py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="dive-depth text-[var(--s3-mut)]">البرامج التدريبية</span>
              <h2 className="dive-title mt-2 text-3xl sm:text-4xl">البرامج والدورات القادمة</h2>
              <p className="mt-3 text-[var(--s3-mut)]">
                فتح البرنامج للاطلاع على الأهداف والمحاور والمواعيد والرسوم.
              </p>
            </div>
            <div className="relative w-full lg:max-w-sm">
              <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--mut)]" />
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="البحث عن برنامج تدريبي..."
                aria-label="البحث عن برنامج تدريبي"
                className="w-full rounded-full border border-[var(--line)] bg-[var(--card)] py-3 pl-4 pr-11 text-[var(--ink)] outline-none placeholder:text-[var(--mut)] focus:border-[var(--gold)]"
              />
            </div>
          </div>

          <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
            {[{ id: "all", slug: "all", title: "جميع البرامج" }, ...categories].map((category) => (
              <button
                type="button"
                key={category.id}
                onClick={() => setSelectedCategory(category.slug)}
                className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition ${
                  selectedCategory === category.slug
                    ? "bg-[var(--gold)] text-[var(--gold-ink)]"
                    : "border border-[var(--s3-line)] text-[var(--s3-ink)]"
                }`}
              >
                {category.title}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex min-h-[260px] items-center justify-center">
              <div className="text-center">
                <Loader2 size={34} className="mx-auto animate-spin text-[var(--gold)]" />
                <p className="mt-4 font-bold">جاري تحميل البرامج...</p>
              </div>
            </div>
          ) : featuredCourses.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--s3-line)] px-6 py-16 text-center">
              <BookOpen size={44} className="mx-auto text-[var(--gold)]" />
              <h3 className="mt-5 text-xl font-bold">لا توجد برامج منشورة في هذا المجال حاليًا</h3>
              <p className="mt-2 text-sm leading-7 text-[var(--s3-mut)]">ستظهر هنا البرامج التي يتم نشرها من لوحة المدربة.</p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}

          {filteredCourses.length > 6 && (
            <div className="mt-10 text-center">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-6 py-3.5 font-bold text-[var(--gold-ink)]"
              >
                عرض جميع الدورات
                <ArrowLeft size={17} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <AdsShowcase />

      <GoldenTradingPromo />

      {/* ٥٠ م: كيف تبدأ + التذييل */}
      <section className="bg-[var(--s4)] text-[var(--s4-ink)]">
        <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-14 sm:px-6 sm:pt-16 lg:px-10">
          <span className="dive-depth text-[var(--s4-mut)]">التسجيل سهل</span>
          <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <h2 className="dive-title text-3xl leading-[1.4]">
                استكشف أولًا،
                <br />
                والتسجيل عند العثور على البرنامج المناسب
              </h2>
              <p className="mt-4 max-w-xl leading-8 text-[var(--s4-mut)]">
                لا تحتاج إلى حساب لمشاهدة البرامج وتفاصيلها. التسجيل مطلوب فقط
                عند الرغبة في الالتحاق ببرنامج.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <StepCard number="1" title="استكشف" description="اختيار المجال والبرنامج المناسب." />
              <StepCard number="2" title="اطّلع على التفاصيل" description="الأهداف والمحاور والتاريخ والرسوم." />
              <StepCard number="3" title="تسجيل" description="إنشاء حسابك وإكمال تسجيلك في البرنامج." />
            </div>
          </div>

          <footer className="mt-14 flex flex-col flex-wrap gap-6 border-t border-[var(--s4-line)] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <BrandMark size={44} />
              <div>
                <p className="dive-title">أعماق</p>
                <p className="text-xs text-[var(--s4-mut)]">للتدريب والتطوير</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-5 text-sm font-bold text-[var(--s4-mut)]">
              <Link href="/courses">الدورات</Link>
              <Link href="/calendar">التقويم الدراسي</Link>
              <Link href="/gifts">هديتي</Link>
              <Link href="/login">تسجيل الدخول</Link>
              <Link href="/register">إنشاء حساب</Link>
            </div>
            <SiteCredit className="w-full text-center text-[var(--s4-mut)] sm:order-last sm:basis-full" />
          </footer>
        </div>
      </section>
    </main>
  );
}

function CourseCard({ course }: { course: Course }) {
  const hijri = formatHijriRange(course.start_at, course.end_at);
  return (
    <article className="dive-card group overflow-hidden rounded-[26px] bg-[var(--card)] text-[var(--ink)]">
      <div className="grid min-h-[300px] sm:grid-cols-[1.25fr_.75fr]">
        <div className="order-2 flex flex-col p-5 sm:order-1 sm:p-6">
          <div className="mb-3 flex flex-wrap gap-2">
            {course.category && (
              <span className="rounded-full bg-[var(--chip)] px-3 py-1 text-xs font-bold text-[var(--chip-ink)]">
                {course.category}
              </span>
            )}
            <span className="rounded-full bg-[var(--s2)] px-3 py-1 text-xs font-bold">
              {getTrainingTypeLabel(course.training_type)}
            </span>
          </div>

          <h3 className="dive-title text-xl leading-8 sm:text-2xl">{course.title}</h3>

          {course.short_description && (
            <p className="mt-3 line-clamp-2 text-sm leading-7 text-[var(--mut)]">{course.short_description}</p>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-[var(--date-h)] p-3">
              <p className="text-xs text-[var(--mut)]">هجري</p>
              <p className="mt-1 text-sm font-bold leading-6">{hijri || "يحدد لاحقًا"}</p>
            </div>
            <div className="rounded-2xl bg-[var(--date-g)] p-3">
              <p className="text-xs text-[var(--mut)]">ميلادي</p>
              <p className="mt-1 text-sm font-bold leading-6">{formatDateRange(course.start_at, course.end_at)}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            {course.schedule_note && <CourseInfo icon={<CalendarDays size={16} />} text={course.schedule_note} />}
            <CourseInfo
              icon={<Clock3 size={16} />}
              text={course.training_hours ? `${course.training_hours} ساعة تدريبية` : "الساعات تحدد لاحقًا"}
            />
            <CourseInfo icon={<MonitorPlay size={16} />} text={getTrainingTypeLabel(course.training_type)} />
            <CourseInfo
              icon={<Users size={16} />}
              text={course.seats ? `${course.seats} مقعد` : "المقاعد مفتوحة"}
            />
          </div>

          <div className="mt-auto flex items-end justify-between gap-4 pt-6">
            <div>
              <p className="text-xs text-[var(--mut)]">رسوم البرنامج</p>
              <p className="mt-1 text-xl font-bold text-[var(--accent)]">
                {course.price && course.price > 0 ? `${course.price} ر.س` : "مجاني"}
              </p>
            </div>
            <Link
              href={`/courses/${course.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--btn)] px-5 py-3 text-sm font-bold text-[var(--btn-ink)]"
            >
              التفاصيل
              <ArrowLeft size={16} />
            </Link>
          </div>
        </div>

        <div className="order-1 min-h-[220px] overflow-hidden bg-[var(--s4)] sm:order-2 sm:min-h-full">
          {course.image_url ? (
            <img
              src={course.image_url}
              alt={course.title}
              className="h-full min-h-[220px] w-full object-contain transition duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full min-h-[220px] items-center justify-center text-[var(--gold)]">
              <GraduationCap size={40} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function CourseInfo({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-start gap-2 text-[var(--mut)]">
      <span className="mt-1 shrink-0 text-[var(--accent)]">{icon}</span>
      <span className="leading-6">{text}</span>
    </div>
  );
}

function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="rounded-[22px] bg-[var(--s4-card)] p-5">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--gold)] font-bold text-[var(--gold-ink)]">
        {number}
      </div>
      <h3 className="mt-4 font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--s4-mut)]">{description}</p>
    </div>
  );
}
