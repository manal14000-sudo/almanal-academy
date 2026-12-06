"use client";

import { MarketingConsentCard } from "@/components/MarketingConsent";

import Link from "next/link";
import { formatDateRangeDual } from "@/lib/dates";
import CourseCountdown from "@/components/CourseCountdown";
import PushSetup from "@/components/PushSetup";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  FileText,
  Gift,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Medal,
  PlayCircle,
  Star,
  Target,
  UserRound,
  Video,
  Vote,
} from "lucide-react";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  membership_status: string | null;
  profile_completed: boolean | null;

  /*
    سنضيف لاحقًا:
    training_record_number
    loyalty_points
    loyalty_stars
  */
};

type Registration = {
  id: string;
  course_id: string;
  trainee_id: string;
  package_id: string | null;

  registration_status:
    | "pending_payment"
    | "payment_uploaded"
    | "under_review"
    | "approved"
    | "rejected"
    | "cancelled";

  payment_status:
    | "unpaid"
    | "receipt_uploaded"
    | "paid"
    | "rejected"
    | "refunded";

  amount_due: number | string | null;

  created_at: string;
};

type Course = {
  id: string;
  title: string;

  short_description: string | null;

  training_type:
    | "live_remote"
    | "in_person"
    | "asynchronous";

  image_url: string | null;

  start_at: string | null;
  end_at: string | null;

  training_hours: number | string | null;

  certificate_enabled: boolean;

  status:
    | "draft"
    | "published"
    | "archived";

  is_visible: boolean;
};

type ProgressItem = {
  id: string;
  registration_id: string;
  content_item_id: string;
  progress_percent: number | string | null;
  completed: boolean;
};

type Notification = {
  id: string;
  title: string;
  message: string;
  action_url: string | null;
  is_read: boolean;
  created_at: string;
};

type LiveSession = {
  id: string;
  course_id: string;
  title: string;
  meeting_url: string | null;
  status: string;
  starts_at: string | null;
  ends_at: string | null;
};

type LoyaltySummary = {
  total_points: number;
  stars: number;
  max_stars: number;
  points_per_star: number;
  reward_threshold: number;
  reward_eligible: boolean;
  points_to_next_star: number;
  points_to_reward: number;
};

type StudentCourse = {
  registration: Registration;
  course: Course;
  progress: number;
};

function getAccessToken() {
  if (
    typeof window === "undefined"
  ) {
    return null;
  }

  return (
    localStorage.getItem(
      "academy_access_token"
    ) ||
    sessionStorage.getItem(
      "academy_access_token"
    )
  );
}

function getTrainingTypeLabel(
  value: Course["training_type"]
) {
  if (
    value === "live_remote"
  ) {
    return "عن بُعد مباشر";
  }

  if (
    value === "in_person"
  ) {
    return "حضوري";
  }

  return "غير متزامن";
}

function formatDate(
  value: string | null
) {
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
    ).format(
      new Date(value)
    );
  } catch {
    return "غير محدد";
  }
}

function formatTime(
  value: string | null
) {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA",
      {
        hour: "numeric",
        minute: "2-digit",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return "";
  }
}

function registrationStatusLabel(
  registration: Registration
) {
  if (
    registration.registration_status ===
      "approved" &&
    registration.payment_status ===
      "paid"
  ) {
    return "مفعلة";
  }

  if (
    registration.payment_status ===
    "receipt_uploaded"
  ) {
    return "الإيصال قيد المراجعة";
  }

  if (
    registration.registration_status ===
    "under_review"
  ) {
    return "قيد المراجعة";
  }

  if (
    registration.registration_status ===
    "rejected"
  ) {
    return "مرفوضة";
  }

  if (
    registration.registration_status ===
    "cancelled"
  ) {
    return "ملغاة";
  }

  return "بانتظار السداد";
}

function isCourseAccessible(
  registration: Registration
) {
  return (
    registration.registration_status ===
      "approved" &&
    registration.payment_status ===
      "paid"
  );
}

function calculateCourseProgress(
  registrationId: string,
  progressItems: ProgressItem[]
) {
  const items =
    progressItems.filter(
      (item) =>
        item.registration_id ===
        registrationId
    );

  if (!items.length) {
    return 0;
  }

  const total =
    items.reduce(
      (sum, item) =>
        sum +
        Number(
          item.progress_percent ||
            0
        ),
      0
    );

  return Math.round(
    total / items.length
  );
}

export default function StudentDashboardPage() {
  const router =
    useRouter();

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const [
    profile,
    setProfile,
  ] =
    useState<Profile | null>(
      null
    );

  const [
    registrations,
    setRegistrations,
  ] = useState<
    Registration[]
  >([]);

  const [
    courses,
    setCourses,
  ] =
    useState<Course[]>([]);

  const [
    progressItems,
    setProgressItems,
  ] = useState<
    ProgressItem[]
  >([]);

  const [
    notifications,
    setNotifications,
  ] = useState<
    Notification[]
  >([]);

  const [
    liveSessions,
    setLiveSessions,
  ] = useState<
    LiveSession[]
  >([]);

  const [
    loyaltySummary,
    setLoyaltySummary,
  ] = useState<LoyaltySummary | null>(
    null
  );

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env
        .NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env
        .NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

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

    if (!accessToken) {
      router.replace(
        "/login"
      );

      return;
    }

    const headers = {
      apikey:
        supabaseKey,

      Authorization:
        `Bearer ${accessToken}`,
    };

    try {
      /*
        1 ـ معرفة المستخدم الحالي
      */
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        !userResponse.ok
      ) {
        clearSession();

        router.replace(
          "/login"
        );

        return;
      }

      const user =
        await userResponse.json();

      const userId =
        user.id as string;

      /*
        2 ـ الملف الشخصي
      */
      const profileResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(
            userId
          )}&select=id,full_name,email,phone,role,membership_status,profile_completed&limit=1`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        !profileResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات الحساب."
        );
      }

      const profileData: Profile[] =
        await profileResponse.json();

      if (
        profileData.length
      ) {
        setProfile(
          profileData[0]
        );
      }

      /*
        3 ـ تسجيلات المتدربة
      */
      const registrationsResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_registrations?trainee_id=eq.${encodeURIComponent(
            userId
          )}&select=*&order=created_at.desc`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        !registrationsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل تسجيلات الدورات."
        );
      }

      const registrationData: Registration[] =
        await registrationsResponse.json();

      setRegistrations(
        registrationData
      );

      /*
        4 ـ التقدم
      */
      const progressResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/trainee_content_progress?trainee_id=eq.${encodeURIComponent(
            userId
          )}&select=id,registration_id,content_item_id,progress_percent,completed`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        progressResponse.ok
      ) {
        const progressData: ProgressItem[] =
          await progressResponse.json();

        setProgressItems(
          progressData
        );
      }

      /*
        5 ـ الإشعارات
      */
      const notificationsResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/notifications?user_id=eq.${encodeURIComponent(
            userId
          )}&select=id,title,message,action_url,is_read,created_at&order=created_at.desc&limit=8`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        notificationsResponse.ok
      ) {
        const notificationsData: Notification[] =
          await notificationsResponse.json();

        setNotifications(
          notificationsData
        );
      }

      /*
        6 ـ النقاط والمكافآت
      */
      const loyaltyResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/get_my_loyalty_summary`,
          {
            method: "POST",
            headers: {
              ...headers,
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({}),
            cache: "no-store",
          }
        );

      if (
        loyaltyResponse.ok
      ) {
        const loyaltyData =
          await loyaltyResponse.json();

        const loyaltyRow =
          Array.isArray(
            loyaltyData
          )
            ? loyaltyData[0]
            : loyaltyData;

        if (loyaltyRow) {
          setLoyaltySummary(
            loyaltyRow
          );
        }
      }

      /*
        إذا لم توجد تسجيلات،
        فلا داعي لتحميل الدورات والجلسات.
      */
      if (
        !registrationData.length
      ) {
        setCourses([]);
        setLiveSessions([]);
        return;
      }

      const courseIds =
        Array.from(
          new Set(
            registrationData.map(
              (item) =>
                item.course_id
            )
          )
        );

      /*
        7 ـ بيانات الدورات
      */
      const encodedIds =
        courseIds
          .map(
            (id) =>
              `"${id}"`
          )
          .join(",");

      const coursesResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=in.(${encodeURIComponent(
            encodedIds
          )})&select=id,title,short_description,training_type,image_url,start_at,end_at,training_hours,certificate_enabled,status,is_visible`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        !coursesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات الدورات."
        );
      }

      const coursesData: Course[] =
        await coursesResponse.json();

      setCourses(
        coursesData
      );

      /*
        8 ـ اللقاءات المباشرة المفتوحة الآن
      */
      const approvedCourseIds =
        registrationData
          .filter(
            (registration) =>
              isCourseAccessible(
                registration
              )
          )
          .map(
            (registration) =>
              registration.course_id
          );

      if (
        approvedCourseIds.length
      ) {
        const liveEncodedIds =
          Array.from(
            new Set(
              approvedCourseIds
            )
          )
            .map(
              (id) =>
                `"${id}"`
            )
            .join(",");

        const sessionsResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/rpc/my_live_sessions`,
            {
              method: "POST",
              headers: { ...headers, "content-type": "application/json" },
              body: "{}",
              cache: "no-store",
            }
          );

        if (
          sessionsResponse.ok
        ) {
          const sessionsData: LiveSession[] =
            await sessionsResponse.json();

          setLiveSessions(
            sessionsData
          );
        }
      } else {
        setLiveSessions([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل لوحة المتدربة."
      );
    } finally {
      setLoading(false);
    }
  }

  function clearSession() {
    if (
      typeof window ===
      "undefined"
    ) {
      return;
    }

    localStorage.removeItem(
      "academy_access_token"
    );

    localStorage.removeItem(
      "academy_refresh_token"
    );

    sessionStorage.removeItem(
      "academy_access_token"
    );

    sessionStorage.removeItem(
      "academy_refresh_token"
    );
  }

  function handleLogout() {
    clearSession();

    router.push(
      "/login"
    );
  }

  const studentCourses =
    useMemo<
      StudentCourse[]
    >(() => {
      return registrations
        .map(
          (
            registration
          ) => {
            const course =
              courses.find(
                (item) =>
                  item.id ===
                  registration.course_id
              );

            if (!course) {
              return null;
            }

            return {
              registration,
              course,
              progress:
                calculateCourseProgress(
                  registration.id,
                  progressItems
                ),
            };
          }
        )
        .filter(
          (
            item
          ): item is StudentCourse =>
            Boolean(item)
        );
    }, [
      registrations,
      courses,
      progressItems,
    ]);

  const activeCourses =
    studentCourses.filter(
      (item) =>
        isCourseAccessible(
          item.registration
        )
    );

  const pendingCourses =
    studentCourses.filter(
      (item) =>
        !isCourseAccessible(
          item.registration
        )
    );

  const unreadNotifications =
    notifications.filter(
      (item) =>
        !item.is_read
    ).length;

  const totalHours =
    activeCourses.reduce(
      (
        total,
        item
      ) =>
        total +
        Number(
          item.course
            .training_hours ||
            0
        ),
      0
    );

  const completedCourses =
    activeCourses.filter(
      (item) =>
        item.progress >= 100
    ).length;

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef]"
      >
        <div className="text-center text-[#102f4c]">
          <Loader2
            size={38}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل حسابك...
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
      {/* رأس الصفحة */}
      <header className="border-b border-[#eadfce] bg-white">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <Link
            href="/student"
            className="flex items-center gap-3"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#b88739] text-white">
              <BookOpen
                size={25}
              />
            </span>

            <span>
              <span className="block text-lg font-bold">
                أكاديمية أعماق
              </span>

              <span className="text-xs text-[#a77936]">
                للتدريب والتطوير
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/student"
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#e7ddd0] bg-white"
            >
              <Bell
                size={19}
              />

              {unreadNotifications >
                0 && (
                <span className="absolute -left-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={
                handleLogout
              }
              className="flex h-11 items-center gap-2 rounded-xl border border-[#e7ddd0] px-3 text-sm font-bold text-[#657487]"
            >
              <LogOut
                size={17}
              />

              <span className="hidden sm:inline">
                تسجيل الخروج
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* شريط التبويبات */}
      <nav className="border-b border-[#eadfce] bg-white">
        <div className="mx-auto max-w-[1500px] overflow-x-auto px-4 sm:px-6 lg:px-10">
          <div className="flex min-w-max items-center gap-1 py-3">
            <Link
              href="/student"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#102f4c] px-4 py-2.5 text-sm font-bold text-white"
            >
              <Home size={17} />
              الرئيسية
            </Link>

            <Link
              href="/student#my-courses"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#53677b] transition hover:bg-[#faf6ef] hover:text-[#a8752e]"
            >
              <BookOpen size={17} />
              دوراتي
            </Link>

            <Link
              href="/student/training-needs"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#53677b] transition hover:bg-[#faf6ef] hover:text-[#a8752e]"
            >
              <Target size={17} />
              الاحتياج التدريبي
            </Link>

            <Link
              href="/student/proposed-programs"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#53677b] transition hover:bg-[#faf6ef] hover:text-[#a8752e]"
            >
              <Vote size={17} />
              البرامج المقترحة والتصويت
            </Link>

            <Link
              href="/student/rewards"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#53677b] transition hover:bg-[#faf6ef] hover:text-[#a8752e]"
            >
              <Gift size={17} />
              نقاطي ومكافآتي
            </Link>

            <Link
              href="/student#training-record"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#53677b] transition hover:bg-[#faf6ef] hover:text-[#a8752e]"
            >
              <FileText size={17} />
              السجل التدريبي
            </Link>

            <Link
              href="/student/evaluations"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#53677b] transition hover:bg-[#faf6ef] hover:text-[#a8752e]"
            >
              <Star size={17} />
              تقييم الدورات
            </Link>

            <Link
              href="/student/account"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#53677b] transition hover:bg-[#faf6ef] hover:text-[#a8752e]"
            >
              <UserRound size={17} />
              بياناتي
            </Link>

            <Link
              href="/student#certificates"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#53677b] transition hover:bg-[#faf6ef] hover:text-[#a8752e]"
            >
              <Award size={17} />
              الشهادات
            </Link>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-10">
        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {/* الترحيب */}
        <section className="relative overflow-hidden rounded-3xl bg-[#123552] p-6 text-white shadow-sm sm:p-8 lg:p-10">
          <div className="absolute -left-16 -top-20 h-72 w-72 rounded-full border-[45px] border-white/5" />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-bold text-[#e6c791]">
                مرحبًا بك
              </p>

              <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                {profile?.full_name ||
                  "متدرب الأكاديمية"}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
                من هنا يمكنك متابعة دوراتك، محتواك التدريبي،
                اللقاءات المباشرة، تقدمك والإشعارات الخاصة بك.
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

        <div className="mt-6">
          <PushSetup />
        </div>

        <LiveFloatingBadge courses={courses} />

        {/* الإحصائيات */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={
              <BookOpen
                size={22}
              />
            }
            title="دوراتي"
            value={String(
              activeCourses.length
            )}
            subtitle="دورات مفعلة"
          />

          <StatCard
            icon={
              <Clock3
                size={22}
              />
            }
            title="الساعات التدريبية"
            value={String(
              totalHours
            )}
            subtitle="ساعة تدريبية"
          />

          <StatCard
            icon={
              <CheckCircle2
                size={22}
              />
            }
            title="الدورات المكتملة"
            value={String(
              completedCourses
            )}
            subtitle="حسب تقدم المحتوى"
          />

          <StatCard
            icon={
              <Star
                size={22}
              />
            }
            title="النقاط"
            value={String(
              loyaltySummary?.total_points ??
                0
            )}
            subtitle={
              loyaltySummary
                ? `${loyaltySummary.stars} من ${loyaltySummary.max_stars} نجوم`
                : "برنامج الولاء"
            }
          />
        </section>

        {/* السجل والشهادات والنقاط */}
        <section
          id="training-record"
          className="mt-6 grid scroll-mt-28 gap-4 lg:grid-cols-3"
        >
          <div className="rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
                <UserRound
                  size={24}
                />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm text-[#758397]">
                  السجل التدريبي
                </p>

                <h2 className="mt-1 text-xl font-bold">
                  سيتم تفعيل رقم السجل قريبًا
                </h2>

                <p className="mt-2 text-sm leading-7 text-[#758397]">
                  سيكون لك رقم سجل تدريبي ثابت مرتبط بحسابك
                  ويحفظ جميع دوراتك عبر السنوات.
                </p>
              </div>
            </div>
          </div>

          <div
            id="certificates"
            className="scroll-mt-28 rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
                <Award
                  size={24}
                />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm text-[#758397]">
                  الشهادات
                </p>

                <h2 className="mt-1 text-xl font-bold">
                  شهاداتك التدريبية
                </h2>

                <p className="mt-2 text-sm leading-7 text-[#758397]">
                  ستظهر هنا الشهادات المستحقة للدورات بعد استكمال متطلبات الإصدار والاعتماد.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
                <Medal
                  size={24}
                />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm text-[#758397]">
                  النجوم والمكافآت
                </p>

                <div className="mt-2 flex gap-1 text-2xl">
                  {Array.from({
                    length:
                      loyaltySummary?.max_stars ??
                      5,
                  }).map(
                    (_, index) => (
                      <Star
                        key={index}
                        size={24}
                        className={
                          index <
                          (loyaltySummary?.stars ??
                            0)
                            ? "fill-[#e5bb76] text-[#b88739]"
                            : "text-[#d8d1c5]"
                        }
                      />
                    )
                  )}
                </div>

                <p className="mt-2 text-sm leading-7 text-[#758397]">
                  رصيدك الحالي{" "}
                  <strong className="text-[#102f4c]">
                    {loyaltySummary?.total_points ??
                      0}{" "}
                    نقطة
                  </strong>
                  . تابعي تقدمك في النجوم والمكافآت ونتائج السحوبات.
                </p>

                <Link
                  href="/student/rewards"
                  className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#102f4c] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#173e61]"
                >
                  <Gift size={16} />
                  نقاطي ومكافآتي
                  <ChevronLeft size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* دوراتي */}
        <section
          id="my-courses"
          className="mt-8 scroll-mt-28"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                دوراتي
              </h2>

              <p className="mt-1 text-sm text-[#758397]">
                الدورات التي تم اعتماد تسجيلك فيها.
              </p>
            </div>

            <Link
              href="/courses"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#173e61]"
            >
              <BookOpen size={17} />
              استعراض الدورات المتاحة
            </Link>
          </div>

          {!activeCourses.length ? (
            <div className="rounded-3xl border border-[#eee3d3] bg-white p-10 text-center shadow-sm">
              <BookOpen
                size={52}
                className="mx-auto text-[#c5a56f]"
              />

              <h3 className="mt-4 text-xl font-bold">
                لا توجد دورات مفعلة حتى الآن
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#758397]">
                عند اعتماد تسجيلك وسداد الدورة ستظهر هنا تلقائيًا.
              </p>

              <Link
                href="/courses"
                className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#173e61]"
              >
                <BookOpen size={17} />
                استعراض الدورات المتاحة
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {activeCourses.map(
                ({
                  course,
                  registration,
                  progress,
                }) => (
                  <StudentCourseCard
                    key={
                      registration.id
                    }
                    course={
                      course
                    }
                    progress={
                      progress
                    }
                    registration={
                      registration
                    }
                  />
                )
              )}
            </div>
          )}
        </section>

        {/* التسجيلات المعلقة */}
        {pendingCourses.length >
          0 && (
          <section className="mt-9">
            <div className="mb-5">
              <h2 className="text-xl font-bold">
                تسجيلات بانتظار الإجراء
              </h2>

              <p className="mt-1 text-sm text-[#758397]">
                طلبات التسجيل التي لم يتم تفعيلها بعد.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {pendingCourses.map(
                ({
                  course,
                  registration,
                }) => (
                  <div
                    key={
                      registration.id
                    }
                    className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm"
                  >
                    <p className="text-xs font-bold text-[#b88739]">
                      {getTrainingTypeLabel(
                        course.training_type
                      )}
                    </p>

                    <h3 className="mt-2 font-bold">
                      {
                        course.title
                      }
                    </h3>

                    <div className="mt-4 rounded-xl bg-[#fff7e8] px-4 py-3 text-sm font-bold text-[#9a6a24]">
                      {registrationStatusLabel(
                        registration
                      )}
                    </div>

                    <Link
                      href={`/courses/${course.id}`}
                      className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#a8752e]"
                    >
                      عرض تفاصيل الدورة

                      <ChevronLeft
                        size={16}
                      />
                    </Link>
                  </div>
                )
              )}
            </div>
          </section>
        )}

        {/* الإشعارات */}
        <section className="mt-9 rounded-3xl border border-[#eee3d3] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#eee8df] px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-xl font-bold">
                آخر الإشعارات
              </h2>

              <p className="mt-1 text-sm text-[#758397]">
                تنبيهات الدورات واللقاءات والتسجيل.
              </p>
            </div>

            <Bell
              size={22}
              className="text-[#b88739]"
            />
          </div>

          {!notifications.length ? (
            <div className="p-8 text-center text-sm text-[#758397]">
              لا توجد إشعارات حاليًا.
            </div>
          ) : (
            <div>
              {notifications.map(
                (
                  notification
                ) => (
                  <div
                    key={
                      notification.id
                    }
                    className="border-b border-[#f1ece5] px-5 py-5 last:border-b-0 sm:px-6"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                          notification.is_read
                            ? "bg-[#d3d7db]"
                            : "bg-[#b88739]"
                        }`}
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold">
                          {
                            notification.title
                          }
                        </h3>

                        <p className="mt-1 text-sm leading-7 text-[#657487]">
                          {
                            notification.message
                          }
                        </p>

                        <p className="mt-2 text-xs text-[#9aa4af]">
                          {formatDate(
                            notification.created_at
                          )}
                          {" · "}
                          {formatTime(
                            notification.created_at
                          )}
                        </p>

                        {notification.action_url && (
                          <Link
                            href={
                              notification.action_url
                            }
                            className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#a8752e]"
                          >
                            فتح

                            <ChevronLeft
                              size={15}
                            />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </section>

        <MarketingConsentCard />
      </div>
    </main>
  );
}

function StatCard({
  icon,
  title,
  value,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#758397]">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold">
            {value}
          </p>

          <p className="mt-2 text-xs text-[#8a96a5]">
            {subtitle}
          </p>
        </div>

        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>
      </div>
    </div>
  );
}

function StudentCourseCard({
  course,
  registration,
  progress,
}: {
  course: Course;
  registration: Registration;
  progress: number;
}) {
  return (
    <article className="overflow-hidden rounded-3xl border border-[#eee3d3] bg-white shadow-sm">
      <div className="relative aspect-[16/9] bg-[#f0ebe3]">
        {course.image_url ? (
          <img
            src={
              course.image_url
            }
            alt={
              course.title
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <BookOpen
              size={48}
              className="text-[#c7aa78]"
            />
          </div>
        )}

        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#102f4c] shadow-sm">
          {getTrainingTypeLabel(
            course.training_type
          )}
        </span>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold leading-7">
          {course.title}
        </h3>

        {course.short_description && (
          <p className="mt-2 line-clamp-2 text-sm leading-7 text-[#758397]">
            {
              course.short_description
            }
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-3 text-xs text-[#657487] sm:grid-cols-2">
          <div className="flex items-center gap-2 sm:col-span-2">
            <CalendarDays
              size={15}
              className="text-[#b88739]"
            />

            {formatDateRangeDual(
              course.start_at,
              course.end_at,
              "—"
            )}
          </div>

          <div className="flex items-center gap-2">
            <Clock3
              size={15}
              className="text-[#b88739]"
            />

            {course.training_hours
              ? `${course.training_hours} ساعة`
              : "—"}
          </div>
        </div>

        <CourseCountdown start={course.start_at} end={course.end_at} />

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span>
              نسبة الإنجاز
            </span>

            <span className="font-bold text-[#a8752e]">
              {progress}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[#eee8df]">
            <div
              className="h-full rounded-full bg-[#b88739]"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(
                    0,
                    progress
                  )
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Link
            href={`/courses/${course.id}/content`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 text-sm font-bold text-white"
          >
            <PlayCircle
              size={17}
            />

            متابعة الدورة
          </Link>

          <Link
            href={`/courses/${course.id}`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#ded5c7] px-4 py-3 text-sm font-bold"
          >
            التفاصيل
          </Link>
        </div>

        {course.certificate_enabled &&
          progress >= 100 && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 text-sm font-bold text-[#34825d]">
              <CheckCircle2
                size={17}
              />

              مكتملة — مؤهلة لمراجعة الشهادة
            </div>
          )}

        <input
          type="hidden"
          value={
            registration.id
          }
          readOnly
        />
      </div>
    </article>
  );
}


function LiveFloatingBadge({ courses }: { courses: Course[] }) {
  const [now, setNow] = useState(() => Date.now());
  const [sessions, setSessions] = useState<LiveSession[]>([]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
    async function refresh() {
      const token =
        localStorage.getItem("academy_access_token") ||
        sessionStorage.getItem("academy_access_token");
      if (!base || !token) return;
      try {
        const r = await fetch(`${base}/rest/v1/rpc/my_live_sessions`, {
          method: "POST",
          headers: {
            apikey: key,
            Authorization: `Bearer ${token}`,
            "content-type": "application/json",
          },
          body: "{}",
          cache: "no-store",
        });
        if (r.ok) setSessions(await r.json());
      } catch {
        /* تجاهل */
      }
    }
    void refresh();
    const iv = setInterval(refresh, 30000);
    const onVis = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(iv);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  if (!sessions.length) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex max-w-[calc(100vw-2rem)] flex-col gap-3" dir="rtl">
      {sessions.map((s) => {
        const start = s.starts_at ? new Date(s.starts_at).getTime() : 0;
        const isLive = s.status === "live" || (start > 0 && now >= start);
        const left = Math.max(0, Math.floor((start - now) / 1000));
        const mm = String(Math.floor(left / 60)).padStart(2, "0");
        const ss = String(left % 60).padStart(2, "0");
        const course = courses.find((c) => c.id === s.course_id);
        return (
          <div
            key={s.id}
            className={`w-72 rounded-2xl border p-4 shadow-xl ${
              isLive ? "border-red-300 bg-white" : "border-amber-300 bg-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                {isLive && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                )}
                <span
                  className={`relative inline-flex h-3 w-3 rounded-full ${
                    isLive ? "bg-red-600" : "bg-amber-500"
                  }`}
                />
              </span>
              <b className={isLive ? "text-red-700" : "text-amber-700"}>
                {isLive ? "بثّ مباشر الآن" : `يبدأ بعد ${mm}:${ss}`}
              </b>
            </div>
            <p className="mt-2 text-sm font-bold text-[#102f4c]">
              {course?.title || "الدورة"}
            </p>
            <p className="text-xs text-[#657487]">{s.title}</p>
            {s.meeting_url && isLive ? (
              <a
                href={s.meeting_url}
                target="_blank"
                rel="noreferrer"
                className={`mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-xl px-4 text-sm font-bold text-white ${
                  isLive ? "bg-red-600" : "bg-[#b88739]"
                }`}
              >
                🔴 انضمي للقاعة الآن
              </a>
            ) : (
              <p className="mt-3 text-xs text-[#8a96a5]">
                🔒 رابط الدخول يظهر عند بدء اللقاء.
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
