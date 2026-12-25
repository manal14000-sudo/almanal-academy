"use client";

import PushSetup from "@/components/PushSetup";
import Link from "next/link";
import CalendarPopButton from "@/components/CalendarPopButton";
import SiteCredit from "@/components/SiteCredit";
import { BrandMark } from "@/components/brand-mark";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CourseCover from "@/components/CourseCover";

import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  Gift,
  Tag,
  Star,
  Megaphone,
  Presentation,
  GraduationCap,
  Home,
  ImageIcon,
  LayoutDashboard,
  Library,
  LogOut,
  Medal,
  Plus,
  Settings,
  Target,
  Trophy,
  Users,
  Video,
  WalletCards,
} from "lucide-react";

type DashCourse = {
  id: string;
  title: string;
  training_type: string;
  status: string;
  price: number | null;
  training_hours: number | null;
  start_at: string | null;
  end_at: string | null;
  image_url: string | null;
};

type DashReg = {
  id: string;
  course_id: string;
  trainee_id: string;
  payment_status: string | null;
  registration_status?: string | null;
  created_at: string | null;
};

function trainingTypeLabel(type: string) {
  if (type === "in_person") return "حضوري";
  if (type === "asynchronous") return "غير متزامن";
  return "متزامن";
}

function courseProgress(c: DashCourse) {
  if (!c.start_at || !c.end_at) return 0;
  const s = new Date(c.start_at).getTime();
  const e = new Date(c.end_at).getTime();
  const n = Date.now();
  if (n <= s) return 0;
  if (n >= e) return 100;
  return Math.round(((n - s) / (e - s)) * 100);
}

function getDashToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

const menuItems = [
  {
    label: "الرئيسية",
    href: "/trainer",
    icon: Home,
    active: true,
  },
  {
    label: "الدورات",
    href: "/trainer/courses",
    icon: BookOpen,
  },
  {
    label: "إنشاء دورة",
    href: "/trainer/courses/new",
    icon: Plus,
  },
  {
    label: "المتدربون",
    href: "/trainer/trainees",
    icon: Users,
  },
  {
    label: "التسجيلات",
    href: "/trainer/registrations",
    icon: ClipboardList,
  },
  {
    label: "المدفوعات",
    href: "/trainer/payments",
    icon: WalletCards,
  },
  {
    label: "الجمهور والحملات",
    href: "/trainer/campaigns",
    icon: Megaphone,
  },
  {
    label: "تقييمات الدورات",
    href: "/trainer/evaluations",
    icon: Star,
  },
  {
    label: "أكواد الخصم",
    href: "/trainer/discounts",
    icon: Tag,
  },
  {
    label: "المحتوى التدريبي",
    href: "/trainer/content",
    icon: Video,
  },
  {
    label: "الملفات والحقائب",
    href: "/trainer/materials",
    icon: Library,
  },
  {
    label: "الاحتياج التدريبي",
    href: "/trainer/training-needs",
    icon: Target,
  },
  {
    label: "الإعلانات",
    href: "/trainer/ads",
    icon: Presentation,
  },
  {
    label: "المجالات التدريبية",
    href: "/trainer/training-categories",
    icon: ImageIcon,
  },
  {
    label: "البرامج المقترحة والتصويت",
    href: "/trainer/proposed-programs",
    icon: BarChart3,
  },
  {
    label: "النقاط والمكافآت",
    href: "/trainer/rewards",
    icon: Gift,
  },
  {
    label: "السحوبات",
    href: "/trainer/rewards/draws",
    icon: Trophy,
  },
  {
    label: "سجل الفائزين",
    href: "/trainer/rewards/winners",
    icon: FileSpreadsheet,
  },
  {
    label: "التقارير",
    href: "/trainer/reports",
    icon: FileText,
  },
  {
    label: "الإعدادات",
    href: "/trainer/settings",
    icon: Settings,
  },
];

/* التاريخ الميلادي */
function formatGregorianDate(date: Date) {
  return new Intl.DateTimeFormat(
    "ar-SA-u-ca-gregory-nu-latn",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(date);
}

/* التاريخ الهجري - تقويم أم القرى */
function formatHijriDate(date: Date) {
  return new Intl.DateTimeFormat(
    "ar-SA-u-ca-islamic-umalqura-nu-latn",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(date);
}

export default function TrainerPage() {
  const router = useRouter();

  const [dashCourses, setDashCourses] = useState<DashCourse[]>([]);
  const [dashRegs, setDashRegs] = useState<DashReg[]>([]);
  const [pendingMemberships, setPendingMemberships] = useState(0);
  const [bellOpen, setBellOpen] = useState(false);
  const [dashNames, setDashNames] = useState<Record<string, string>>({});
  const [dashLoading, setDashLoading] = useState(true);
  const [liveToast, setLiveToast] = useState("");
  const prevInboxRef = useRef<number | null>(null);

  useEffect(() => {
    async function loadDash() {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const token = getDashToken();

      if (!url || !key || !token) {
        setDashLoading(false);
        return;
      }

      const headers = {
        apikey: key,
        Authorization: `Bearer ${token}`,
      };

      try {
        fetch(`${url}/rest/v1/membership_requests?status=eq.pending&select=id`, { headers })
          .then((r) => (r.ok ? r.json() : []))
          .then((rows: unknown[]) => setPendingMemberships(rows.length))
          .catch(() => {});

        const [cRes, rRes] = await Promise.all([
          fetch(
            `${url}/rest/v1/courses?select=id,title,training_type,status,price,training_hours,start_at,end_at,image_url&order=start_at.desc.nullslast`,
            { headers }
          ),
          fetch(
            `${url}/rest/v1/course_registrations?select=id,course_id,trainee_id,payment_status,registration_status,created_at&order=created_at.desc`,
            { headers }
          ),
        ]);

        const cRows: DashCourse[] = cRes.ok ? await cRes.json() : [];
        const rRows: DashReg[] = rRes.ok ? await rRes.json() : [];

        setDashCourses(cRows);
        setDashRegs(rRows);

        const inbox = rRows.filter(
          (r) =>
            r.payment_status === "receipt_uploaded" ||
            (r.registration_status &&
              !["approved", "rejected", "cancelled"].includes(r.registration_status))
        ).length;
        if (prevInboxRef.current !== null && inbox > prevInboxRef.current) {
          setLiveToast("🔔 وصل تسجيل أو إيصال جديد");
          window.setTimeout(() => setLiveToast(""), 8000);
        }
        prevInboxRef.current = inbox;

        const ids = Array.from(
          new Set(rRows.slice(0, 5).map((r) => r.trainee_id))
        );

        if (ids.length > 0) {
          const pRes = await fetch(
            `${url}/rest/v1/profiles?id=in.(${ids.join(",")})&select=id,full_name`,
            { headers }
          );

          if (pRes.ok) {
            const pRows: { id: string; full_name: string | null }[] =
              await pRes.json();

            setDashNames(
              Object.fromEntries(
                pRows.map((p) => [p.id, p.full_name || "—"])
              )
            );
          }
        }
      } catch {
        // تبقى اللوحة فارغة بدل عرض بيانات خاطئة
      } finally {
        setDashLoading(false);
      }
    }

    loadDash();

    // تحديث لحظي: كل 20 ثانية وعند العودة للصفحة
    const iv = window.setInterval(loadDash, 20000);
    const onVis = () => {
      if (document.visibilityState === "visible") loadDash();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", loadDash);
    return () => {
      window.clearInterval(iv);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", loadDash);
    };
  }, []);

  const receiptsWaiting = dashRegs.filter((r) => r.payment_status === "receipt_uploaded").length;
  const regsToReview = dashRegs.filter(
    (r) =>
      r.payment_status !== "receipt_uploaded" &&
      r.registration_status &&
      !["approved", "rejected", "cancelled"].includes(r.registration_status)
  ).length;
  const alertItems = [
    { n: receiptsWaiting, label: "إيصال سداد ينتظر الاعتماد", href: "/trainer/registrations" },
    { n: regsToReview, label: "تسجيل يحتاج مراجعة", href: "/trainer/registrations" },
    { n: pendingMemberships, label: "طلب عضوية جديد", href: "/trainer/memberships" },
  ].filter((a) => a.n > 0);
  const alertTotal = alertItems.reduce((a, b) => a + b.n, 0);

  const nowMs = Date.now();
  const publishedCourses = dashCourses.filter(
    (c) => c.status === "published"
  );
  const currentCourses = publishedCourses.filter(
    (c) =>
      c.start_at &&
      c.end_at &&
      new Date(c.start_at).getTime() <= nowMs &&
      new Date(c.end_at).getTime() >= nowMs
  );
  const upcomingCourses = publishedCourses.filter(
    (c) => c.start_at && new Date(c.start_at).getTime() > nowMs
  );
  const featuredCourses = [
    ...currentCourses,
    ...upcomingCourses.reverse(),
  ].slice(0, 3);
  const traineeCount = new Set(dashRegs.map((r) => r.trainee_id)).size;
  const regCountByCourse = dashRegs.reduce<Record<string, number>>(
    (acc, r) => {
      acc[r.course_id] = (acc[r.course_id] || 0) + 1;
      return acc;
    },
    {}
  );

  const stats = [
    {
      title: "إجمالي المتدربين",
      value: traineeCount.toLocaleString("en-US"),
      subtitle: "متدرب ومتدربة مسجلين",
      icon: Users,
    },
    {
      title: "الدورات الحالية",
      value: String(currentCourses.length),
      subtitle: "دورات نشطة الآن",
      icon: BookOpen,
    },
    {
      title: "الدورات القادمة",
      value: String(upcomingCourses.length),
      subtitle: "مجدولة قريبًا",
      icon: CalendarDays,
    },
    {
      title: "الخبرة التدريبية",
      value: "20+",
      subtitle: "أكثر من 20 عامًا",
      icon: Medal,
    },
  ];

  const [gregorianDate, setGregorianDate] =
    useState("");

  const [hijriDate, setHijriDate] =
    useState("");

  useEffect(() => {
    function updateDates() {
      const now = new Date();

      setGregorianDate(
        formatGregorianDate(now)
      );

      setHijriDate(
        formatHijriDate(now)
      );
    }

    updateDates();

    const interval =
      window.setInterval(
        updateDates,
        60 * 1000
      );

    return () => {
      window.clearInterval(
        interval
      );
    };
  }, []);

  function handleLogout() {
    const clearAuthStorage = (
      storage: Storage
    ) => {
      const keysToRemove: string[] =
        [];

      for (
        let index = 0;
        index < storage.length;
        index += 1
      ) {
        const key =
          storage.key(index);

        if (!key) continue;

        if (
          key.startsWith("academy_") ||
          (key.startsWith("sb-") &&
            key.includes("auth-token"))
        ) {
          keysToRemove.push(key);
        }
      }

      keysToRemove.forEach(
        (key) =>
          storage.removeItem(key)
      );
    };

    clearAuthStorage(
      localStorage
    );

    clearAuthStorage(
      sessionStorage
    );

    router.replace("/login");
    router.refresh();
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f2f7f6] text-[#1d3540]"
    >
      <div className="flex min-h-screen">
        {/* القائمة الجانبية */}
        <aside className="hidden w-72 shrink-0 border-l border-[#cfe0dc] bg-white lg:block">
          <div className="flex min-h-screen flex-col">
            {/* شعار الأكاديمية */}
            <div className="flex h-28 items-center border-b border-[#cfe0dc] px-7">
              <div className="flex items-center gap-3">
                <BrandMark size={48} />

                <div>
                  <h1 className="text-xl font-bold">
                    أعماق
                  </h1>

                  <p className="text-xs text-[#2a6670]">
                    للتدريب والتطوير
                  </p>
                </div>
              </div>
            </div>

            {/* روابط القائمة */}
            <nav className="flex-1 space-y-2 p-5">
              {menuItems.map(
                (item) => {
                  const Icon =
                    item.icon;

                  return (
                    <Link
                      href={
                        item.href
                      }
                      key={
                        item.label
                      }
                      className={`flex w-full items-center gap-4 rounded-xl px-4 py-3 text-right transition ${
                        item.active
                          ? "bg-[#e3efec] font-bold text-[#a46f26]"
                          : "text-[#40556b] hover:bg-[#f2f7f6]"
                      }`}
                    >
                      <Icon
                        size={19}
                        strokeWidth={
                          1.8
                        }
                      />

                      <span>
                        {
                          item.label
                        }
                      </span>
                    </Link>
                  );
                }
              )}
            </nav>

            {/* تسجيل الخروج */}
            <div className="px-5 pb-2">
              <button
                type="button"
                onClick={
                  handleLogout
                }
                className="flex w-full items-center gap-4 rounded-xl border border-red-100 px-4 py-3 text-right font-bold text-red-600 transition hover:bg-red-50"
              >
                <LogOut
                  size={19}
                  strokeWidth={1.8}
                />

                <span>
                  تسجيل الخروج
                </span>
              </button>
            </div>

            {/* المساعدة */}
            <div className="m-5 rounded-2xl bg-[#1d3540] p-5 text-white">
              <div className="mb-2 text-lg font-bold">
                تحتاجين إلى مساعدة؟
              </div>

              <p className="mb-4 text-sm leading-6 text-white/70">
                فريق الدعم متاح لمساعدتك في إدارة الدورات والمتدربين.
              </p>

              <button className="w-full rounded-xl bg-[#2a6670] px-4 py-2.5 font-semibold transition hover:bg-[#a9782f]">
                تواصلي معنا
              </button>
            </div>
          </div>
          <SiteCredit className="px-5 pb-5 text-center text-[#5b6b78]" />
        </aside>

        {/* محتوى الصفحة */}
        <section className="min-w-0 flex-1">
          {/* الشريط العلوي */}
          <header className="flex min-h-28 items-center justify-between border-b border-[#cfe0dc] bg-white px-6 py-3 lg:h-28 lg:py-0 lg:px-10">
            <div>
              <p className="mb-1 text-sm text-[#718096]">
                لوحة المدرب
              </p>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#2a6670]">
                    الميلادي
                  </span>

                  <span className="font-bold">
                    {gregorianDate ||
                      "جاري تحميل التاريخ..."}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#2a6670]">
                    الهجري
                  </span>

                  <span className="text-sm font-bold text-[#4a6470]">
                    {hijriDate ||
                      "جاري تحميل التاريخ..."}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CalendarPopButton />
              <div className="relative">
                <button
                  onClick={() => setBellOpen((o) => !o)}
                  aria-label="التنبيهات"
                  className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#e4dacb] bg-white"
                >
                  <Bell
                    size={19}
                    strokeWidth={1.8}
                  />
                  {alertTotal > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                      {alertTotal}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute left-0 top-14 z-40 w-72 rounded-2xl border border-[#cfe0dc] bg-white p-3 shadow-xl">
                    <p className="mb-2 px-2 text-sm font-extrabold">التنبيهات</p>
                    {alertItems.length === 0 ? (
                      <p className="px-2 py-4 text-center text-sm text-[#4a6470]">لا توجد تنبيهات جديدة 🌸</p>
                    ) : (
                      alertItems.map((a) => (
                        <Link
                          key={a.label}
                          href={a.href}
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm font-bold hover:bg-[#f2f7f6]"
                        >
                          <span>{a.label}</span>
                          <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-red-600">{a.n}</span>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 rounded-full bg-[#f2f7f6] py-1.5 pl-4 pr-1.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2a6670] font-bold text-white">
                  م
                </div>

                <div className="hidden sm:block">
                  <div className="text-sm font-bold">
                    أ. منال النمري
                  </div>

                  <div className="text-xs text-[#4a6470]">
                    مدربة
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="تسجيل الخروج"
                  title="تسجيل الخروج"
                  className="keep-colors flex h-10 w-10 items-center justify-center rounded-full bg-[#e3c27e] text-[#1d3540] shadow-[0_6px_16px_-8px_rgba(227,194,126,0.9)] transition hover:scale-105 hover:bg-[#d6b06a]"
                >
                  <LogOut size={18} strokeWidth={2} />
                </button>
              </div>
            </div>
          </header>

          <div className="p-6 lg:p-10">
            {/* الترحيب */}
            {liveToast && (
              <div className="fixed left-4 top-4 z-50 rounded-2xl bg-[#22404c] px-5 py-3 text-sm font-bold text-white shadow-xl">
                {liveToast}
              </div>
            )}

            <PushSetup />

            <section className="relative mb-8 overflow-hidden rounded-3xl bg-[#22404c] p-8 text-white shadow-sm lg:p-10">
              <div className="absolute -left-12 -top-24 h-72 w-72 rounded-full border-[48px] border-white/5" />

              <div className="absolute -bottom-24 right-32 h-52 w-52 rounded-full bg-[#2a6670]/10 blur-2xl" />

              <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="mb-2 text-sm font-medium text-[#e3c27e]">
                    مرحبًا بعودتك
                  </p>

                  <h2 className="mb-3 text-3xl font-bold lg:text-4xl">
                    أ. منال النمري
                  </h2>

                  <p className="max-w-2xl leading-8 text-white/75">
                    من هنا يمكنك إدارة الدورات التدريبية، ومتابعة
                    المتدربين والتسجيلات والمدفوعات والمحتوى التدريبي
                    من مكان واحد.
                  </p>
                </div>

                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/10">
                  <LayoutDashboard
                    size={42}
                    strokeWidth={1.4}
                  />
                </div>
              </div>
            </section>

            {/* الإحصائيات */}
            <section className="mb-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map(
                (stat) => {
                  const Icon =
                    stat.icon;

                  return (
                    <div
                      key={
                        stat.title
                      }
                      className="rounded-2xl border border-[#cfe0dc] bg-white p-6 shadow-sm"
                    >
                      <div className="mb-5 flex items-center justify-between">
                        <span className="text-sm text-[#4a6470]">
                          {
                            stat.title
                          }
                        </span>

                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
                          <Icon
                            size={
                              22
                            }
                            strokeWidth={
                              1.7
                            }
                          />
                        </span>
                      </div>

                      <div className="text-3xl font-bold">
                        {
                          stat.value
                        }
                      </div>

                      <p className="mt-2 text-xs text-[#4a6470]">
                        {
                          stat.subtitle
                        }
                      </p>
                    </div>
                  );
                }
              )}
            </section>

            {/* عنوان الدورات الحالية */}
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  الدورات الحالية
                </h2>

                <p className="mt-1 text-sm text-[#4a6470]">
                  متابعة الدورات التدريبية النشطة
                </p>
              </div>

              <Link
                href="/trainer/courses"
                className="flex items-center gap-2 rounded-xl border border-[#2a6670] px-4 py-2 text-sm font-bold text-[#9c6a28] transition hover:bg-[#f2f7f6]"
              >
                عرض جميع الدورات

                <ChevronLeft
                  size={16}
                />
              </Link>
            </div>

            {/* بطاقات الدورات */}
            {dashLoading ? (
              <div className="mb-10 rounded-2xl border border-[#cfe0dc] bg-white p-10 text-center text-sm text-[#4a6470]">
                جاري تحميل الدورات...
              </div>
            ) : featuredCourses.length === 0 ? (
              <div className="mb-10 rounded-2xl border border-dashed border-[#e4dacb] bg-white p-10 text-center text-sm text-[#4a6470]">
                لا توجد دورات حالية أو قادمة منشورة الآن.
              </div>
            ) : (
              <section className="mb-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {featuredCourses.map((course) => {
                  const type = trainingTypeLabel(course.training_type);
                  const progress = courseProgress(course);
                  const isCurrent = currentCourses.some(
                    (c) => c.id === course.id
                  );

                  return (
                    <article
                      key={course.id}
                      className="overflow-hidden rounded-2xl border border-[#cfe0dc] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="relative aspect-[16/9] bg-[#e6efed]">
                        <CourseCover
                          src={course.image_url}
                          title={course.title}
                        />

                        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#1d3540] shadow-sm">
                          {type}
                        </span>

                        <span
                          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${
                            isCurrent
                              ? "bg-[#eaf6ef] text-[#377d59]"
                              : "bg-[#eef4ff] text-[#37689d]"
                          }`}
                        >
                          {isCurrent ? "جارية" : "قادمة"}
                        </span>
                      </div>

                      <div className="p-6">
                        <h3 className="mb-4 min-h-14 text-lg font-bold leading-7">
                          {course.title}
                        </h3>

                        <div className="mb-5 flex gap-5 text-sm text-[#6d7a89]">
                          <span className="flex items-center gap-1.5">
                            <Users size={15} />
                            {regCountByCourse[course.id] || 0} متدرب
                          </span>

                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={15} />
                            {course.training_hours ?? "—"} ساعة
                          </span>
                        </div>

                        {isCurrent && (
                          <>
                            <div className="mb-2 flex justify-between text-xs">
                              <span>التقدم</span>
                              <span className="font-bold">{progress}%</span>
                            </div>

                            <div className="mb-6 h-2 overflow-hidden rounded-full bg-[#e6efed]">
                              <div
                                className="h-full rounded-full bg-[#2a6670]"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </>
                        )}

                        <div
                          className={`grid grid-cols-2 gap-3 ${
                            isCurrent ? "" : "mt-6"
                          }`}
                        >
                          <Link
                            href={`/trainer/courses/${course.id}/manage`}
                            className="flex items-center justify-center rounded-xl bg-[#1d3540] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#2a4d5a]"
                          >
                            إدارة الدورة
                          </Link>

                          <Link
                            href="/trainer/trainees"
                            className="flex items-center justify-center rounded-xl border border-[#cfe0dc] px-4 py-3 text-sm font-bold transition hover:bg-[#f2f7f6]"
                          >
                            المتدربون
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            {/* آخر التسجيلات */}
            <section className="overflow-hidden rounded-2xl border border-[#cfe0dc] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#e6efed] px-6 py-5">
                <div>
                  <h2 className="text-xl font-bold">
                    آخر التسجيلات
                  </h2>

                  <p className="mt-1 text-sm text-[#4a6470]">
                    أحدث المتدربين المسجلين في الدورات
                  </p>
                </div>

                <Link
                  href="/trainer/registrations"
                  className="flex items-center gap-1 text-sm font-bold text-[#2a6670]"
                >
                  عرض الكل

                  <ChevronLeft
                    size={
                      15
                    }
                  />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px]">
                  <thead className="bg-[#f2f7f6] text-sm text-[#4a6470]">
                    <tr>
                      <th className="px-6 py-4 text-right">
                        المتدرب
                      </th>

                      <th className="px-6 py-4 text-right">
                        الدورة
                      </th>

                      <th className="px-6 py-4 text-right">
                        نوع التدريب
                      </th>

                      <th className="px-6 py-4 text-right">
                        الرسوم
                      </th>

                      <th className="px-6 py-4 text-right">
                        الحالة
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {dashRegs.slice(0, 5).map((item) => {
                      const course = dashCourses.find(
                        (c) => c.id === item.course_id
                      );
                      const paid = item.payment_status === "paid";

                      return (
                        <tr
                          key={item.id}
                          className="border-t border-[#e6efed]"
                        >
                          <td className="px-6 py-4 font-bold">
                            {dashNames[item.trainee_id] || "—"}
                          </td>

                          <td className="px-6 py-4">
                            {course?.title || "—"}
                          </td>

                          <td className="px-6 py-4 text-[#68788a]">
                            {course
                              ? trainingTypeLabel(course.training_type)
                              : "—"}
                          </td>

                          <td className="px-6 py-4">
                            {course?.price
                              ? `${Number(course.price).toLocaleString("en-US")} ريال`
                              : "مجانية"}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                paid
                                  ? "bg-[#eaf6ef] text-[#3d875f]"
                                  : "bg-[#e3efec] text-[#2a6670]"
                              }`}
                            >
                              {paid ? "مسدد" : "بانتظار المراجعة"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}

                    {!dashLoading && dashRegs.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-8 text-center text-sm text-[#4a6470]"
                        >
                          لا توجد تسجيلات بعد.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
