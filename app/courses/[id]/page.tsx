"use client";

import { BrandMark } from "@/components/brand-mark";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Loader2,
  MonitorPlay,
  ShieldCheck,
  Target,
  Users,
  WalletCards,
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

  provider_name: string | null;
  accreditation_number: string | null;

  objectives: string | null;
  target_audience: string | null;
  course_topics: string | null;

  training_hours: number | null;
  training_days: number | null;
  schedule_note?: string | null;

  start_at: string | null;
  end_at: string | null;

  meeting_url: string | null;

  certificate_enabled: boolean | null;
  certificate_issuer: string | null;
  certificate_notes: string | null;

  allow_recordings: boolean | null;
  allow_materials: boolean | null;

  contact_whatsapp: string | null;
  contact_email: string | null;

  registration_open: boolean | null;
  is_visible: boolean | null;
  status: string | null;

  brochure_url?: string | null;
};

import { arabicDays, formatDateRangeDual } from "@/lib/dates";

function formatDate(
  value: string | null
) {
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
    ).format(
      new Date(value)
    );
  } catch {
    return "يحدد لاحقًا";
  }
}

function formatDateTime(
  value: string | null
) {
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
        hour: "numeric",
        minute: "2-digit",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return "يحدد لاحقًا";
  }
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

  if (
    value === "asynchronous"
  ) {
    return "غير متزامن";
  }

  return "يحدد لاحقًا";
}

function splitText(
  value: string | null
) {
  if (!value) {
    return [];
  }

  return value
    .split(/\r?\n|•|،(?=\s*)/)
    .map(
      (item) =>
        item.trim()
    )
    .filter(Boolean);
}

function getAccessToken() {
  if (
    typeof window ===
    "undefined"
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

function clearAuthSession() {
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

  localStorage.removeItem(
    "academy_user"
  );

  sessionStorage.removeItem(
    "academy_access_token"
  );

  sessionStorage.removeItem(
    "academy_refresh_token"
  );

  sessionStorage.removeItem(
    "academy_user"
  );
}

export default function CourseDetailsPage() {
  const params =
    useParams();

  const courseId =
    useMemo(() => {
      const rawId =
        params?.id;

      if (
        Array.isArray(rawId)
      ) {
        return (
          rawId[0] || ""
        );
      }

      return typeof rawId ===
        "string"
        ? rawId
        : "";
    }, [params]);

  const [
    course,
    setCourse,
  ] =
    useState<Course | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    error,
    setError,
  ] =
    useState("");

  const [
    checkingRegistration,
    setCheckingRegistration,
  ] =
    useState(false);

  useEffect(() => {
    if (!courseId) {
      return;
    }

    loadCourse();
  }, [courseId]);

  async function loadCourse() {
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
        "تعذر تحميل بيانات البرنامج."
      );

      setLoading(false);

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}&select=*&limit=1`,
          {
            headers: {
              apikey:
                supabaseKey,
            },

            cache:
              "no-store",
          }
        );

      if (
        !response.ok
      ) {
        throw new Error(
          "تعذر تحميل تفاصيل البرنامج."
        );
      }

      const data:
        Course[] =
        await response.json();

      if (!data[0]) {
        throw new Error(
          "البرنامج غير موجود أو غير متاح."
        );
      }

      setCourse(
        data[0]
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل البرنامج."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleRegistrationClick() {
    if (!course) {
      return;
    }

    setCheckingRegistration(
      true
    );

    const registerPath =
      `/courses/${course.id}/register`;

    try {
      const accessToken =
        getAccessToken();

      /*
        لا توجد جلسة دخول:
        نحفظ البرنامج ثم نرسل
        الزائر إلى تسجيل الدخول.
      */
      if (!accessToken) {
        localStorage.setItem(
          "academy_return_to",
          registerPath
        );

        window.location.href =
          `/login?next=${encodeURIComponent(
            registerPath
          )}`;

        return;
      }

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
        window.location.href =
          registerPath;

        return;
      }

      /*
        نتأكد أن الجلسة ما زالت صالحة.
      */
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,
            },

            cache:
              "no-store",
          }
        );

      /*
        الجلسة سليمة:
        يدخل مباشرة إلى تسجيل البرنامج.
      */
      if (
        userResponse.ok
      ) {
        localStorage.removeItem(
          "academy_return_to"
        );

        sessionStorage.removeItem(
          "academy_return_to"
        );

        window.location.href =
          registerPath;

        return;
      }

      /*
        الجلسة قديمة أو منتهية:
        ننظفها ونحفظ البرنامج
        ثم نطلب تسجيل الدخول.
      */
      clearAuthSession();

      localStorage.setItem(
        "academy_return_to",
        registerPath
      );

      window.location.href =
        `/login?next=${encodeURIComponent(
          registerPath
        )}`;
    } catch {
      /*
        إذا تعذر التحقق من الجلسة
        لا نفقد البرنامج المختار.
      */
      localStorage.setItem(
        "academy_return_to",
        registerPath
      );

      window.location.href =
        `/login?next=${encodeURIComponent(
          registerPath
        )}`;
    } finally {
      setCheckingRegistration(
        false
      );
    }
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef] text-[#102f4c]"
      >
        <div className="text-center">
          <Loader2
            size={38}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل تفاصيل البرنامج...
          </p>
        </div>
      </main>
    );
  }

  if (
    error ||
    !course
  ) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef] px-4 text-[#102f4c]"
      >
        <div className="w-full max-w-xl rounded-3xl border border-[#eee3d3] bg-white p-8 text-center shadow-sm">
          <BookOpen
            size={45}
            className="mx-auto text-[#b88739]"
          />

          <h1 className="mt-5 text-2xl font-bold">
            تعذر فتح البرنامج
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            {error ||
              "البرنامج غير موجود أو غير متاح حاليًا."}
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
          >
            <ArrowRight
              size={17}
            />

            العودة للرئيسية
          </Link>
        </div>
      </main>
    );
  }

  const objectives =
    splitText(
      course.objectives
    );

  const topics =
    splitText(
      course.course_topics
    );

  const targetAudience =
    splitText(
      course.target_audience
    );

  const price =
    course.price &&
    course.price > 0
      ? `${course.price} ر.س`
      : "مجاني";

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      {/* رأس الموقع */}
      <header className="border-b border-[#eee3d3] bg-white">
        <div className="mx-auto flex max-w-[1450px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <BrandMark size={44} />

            <div>
              <p className="font-bold">
                أكاديمية أعماق
              </p>

              <p className="text-[11px] text-[#9b7a47]">
                للتدريب والتطوير
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden rounded-xl border border-[#ddd2c3] bg-white px-4 py-2.5 text-sm font-bold sm:block"
            >
              الرئيسية
            </Link>

            <Link
              href="/login"
              className="rounded-xl bg-[#102f4c] px-4 py-2.5 text-sm font-bold text-white"
            >
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </header>

      {/* صورة البرنامج */}
      <section className="bg-[#123552]">
        <div className="mx-auto max-w-[1450px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#e6c791]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى البرامج
          </Link>

          <div className="grid overflow-hidden rounded-[32px] border border-white/10 bg-[#102f4c] shadow-xl lg:grid-cols-[1fr_1.05fr]">
            {/* المعلومات */}
            <div className="order-2 flex flex-col justify-center p-6 text-white sm:p-8 lg:order-1 lg:p-12">
              <div className="flex flex-wrap gap-2">
                {course.category && (
                  <span className="rounded-full bg-[#b88739] px-3 py-1.5 text-xs font-bold text-white">
                    {
                      course.category
                    }
                  </span>
                )}

                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white/90">
                  {getTrainingTypeLabel(
                    course.training_type
                  )}
                </span>

                {course.certificate_enabled && (
                  <span className="rounded-full border border-green-300/20 bg-green-400/10 px-3 py-1.5 text-xs font-bold text-green-100">
                    شهادة متاحة
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-3xl font-bold leading-[1.45] sm:text-4xl lg:text-5xl">
                {
                  course.title
                }
              </h1>

              {course.short_description && (
                <p className="mt-5 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
                  {
                    course.short_description
                  }
                </p>
              )}

              {(course.brochure_url ||
                ((course as { extra_brochures?: unknown[] | null })
                  .extra_brochures || []).length > 0) && (
                <Link
                  href={`/courses/${course.id}/brochure`}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  📄 عرض بروشور البرنامج
                </Link>
              )}

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <HeroInfo
                  icon={
                    <CalendarDays
                      size={18}
                    />
                  }
                  label="موعد الدورة"
                  value={formatDateRangeDual(
                    course.start_at,
                    course.end_at
                  )}
                />

                <HeroInfo
                  icon={
                    <Clock3
                      size={18}
                    />
                  }
                  label="عدد الساعات"
                  value={
                    course.training_hours
                      ? `${course.training_hours} ساعة تدريبية`
                      : "يحدد لاحقًا"
                  }
                />

                {course.schedule_note && (
                  <SideInfo
                    label="أيام إقامة البرنامج"
                    value={course.schedule_note}
                  />
                )}

                <HeroInfo
                  icon={
                    <MonitorPlay
                      size={18}
                    />
                  }
                  label="نوع التدريب"
                  value={getTrainingTypeLabel(
                    course.training_type
                  )}
                />

                <HeroInfo
                  icon={
                    <WalletCards
                      size={18}
                    />
                  }
                  label="رسوم البرنامج"
                  value={
                    price
                  }
                />
              </div>
            </div>

            {/* الصورة */}
            <div className="order-1 min-h-[280px] overflow-hidden bg-[#173e61] lg:order-2 lg:min-h-[540px]">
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
                <div className="relative flex h-full min-h-[320px] items-center justify-center overflow-hidden text-white">
                  <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full border-[45px] border-white/5" />

                  <GraduationCap
                    size={80}
                    className="relative text-[#e7c78f]"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* المحتوى */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto grid max-w-[1450px] gap-7 px-4 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-10">
          {/* المحتوى الرئيسي */}
          <div className="space-y-6">
            {course.description && (
              <ContentSection
                icon={
                  <BookOpen
                    size={22}
                  />
                }
                title="نبذة عن البرنامج"
              >
                <p className="whitespace-pre-line leading-8 text-[#66768a]">
                  {
                    course.description
                  }
                </p>
              </ContentSection>
            )}

            {objectives.length >
              0 && (
              <ContentSection
                icon={
                  <Target
                    size={22}
                  />
                }
                title="أهداف البرنامج"
              >
                <BulletList
                  items={
                    objectives
                  }
                />
              </ContentSection>
            )}

            {topics.length >
              0 && (
              <ContentSection
                icon={
                  <FileText
                    size={22}
                  />
                }
                title="محاور البرنامج"
              >
                <BulletList
                  items={
                    topics
                  }
                />
              </ContentSection>
            )}

            {targetAudience.length >
              0 && (
              <ContentSection
                icon={
                  <Users
                    size={22}
                  />
                }
                title="الفئة المستهدفة"
              >
                <BulletList
                  items={
                    targetAudience
                  }
                />
              </ContentSection>
            )}

            {(course.provider_name ||
              course.accreditation_number) && (
              <ContentSection
                icon={
                  <ShieldCheck
                    size={22}
                  />
                }
                title="الجهة التدريبية والاعتماد"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  {course.provider_name && (
                    <InfoBox
                      title="الجهة المقدمة"
                      value={
                        course.provider_name
                      }
                    />
                  )}

                  {course.accreditation_number && (
                    <InfoBox
                      title="رقم الاعتماد"
                      value={
                        course.accreditation_number
                      }
                    />
                  )}
                </div>
              </ContentSection>
            )}

            {course.certificate_enabled && (
              <ContentSection
                icon={
                  <Award
                    size={22}
                  />
                }
                title="الشهادة"
              >
                <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={21}
                      className="mt-1 shrink-0 text-green-700"
                    />

                    <div>
                      <p className="font-bold text-green-800">
                        البرنامج يشمل شهادة
                      </p>

                      {course.certificate_issuer && (
                        <p className="mt-2 text-sm leading-7 text-green-800/80">
                          جهة إصدار الشهادة:{" "}
                          <strong>
                            {
                              course.certificate_issuer
                            }
                          </strong>
                        </p>
                      )}

                      {course.certificate_notes && (
                        <p className="mt-2 whitespace-pre-line text-sm leading-7 text-green-800/80">
                          {
                            course.certificate_notes
                          }
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </ContentSection>
            )}

            {(course.allow_materials ||
              course.allow_recordings) && (
              <ContentSection
                icon={
                  <GraduationCap
                    size={22}
                  />
                }
                title="ما يتضمنه البرنامج"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  {course.allow_materials && (
                    <FeatureCard
                      title="مواد تدريبية"
                      description="يتضمن البرنامج ملفات أو مواد تدريبية بحسب محتوى الدورة."
                    />
                  )}

                  {course.allow_recordings && (
                    <FeatureCard
                      title="تسجيلات"
                      description="قد تتوفر تسجيلات للقاءات حسب إعداد البرنامج."
                    />
                  )}
                </div>
              </ContentSection>
            )}
          </div>

          {/* البطاقة الجانبية */}
          <aside>
            <div className="sticky top-6 rounded-3xl border border-[#eadfce] bg-white p-5 shadow-sm sm:p-6">
              <p className="text-sm font-bold text-[#a8752e]">
                التسجيل في البرنامج
              </p>

              <p className="mt-2 text-3xl font-bold">
                {price}
              </p>

              <div className="mt-6 space-y-4">
                <SideInfo
                  label="بداية البرنامج"
                  value={formatDateTime(
                    course.start_at
                  )}
                />

                <SideInfo
                  label="نهاية البرنامج"
                  value={formatDateTime(
                    course.end_at
                  )}
                />

                <SideInfo
                  label="عدد الساعات"
                  value={
                    course.training_hours
                      ? `${course.training_hours} ساعة`
                      : "يحدد لاحقًا"
                  }
                />

                <SideInfo
                  label="عدد الأيام"
                  value={
                    course.training_days
                      ? arabicDays(Number(course.training_days))
                      : "يحدد لاحقًا"
                  }
                />

                <SideInfo
                  label="نوع التدريب"
                  value={getTrainingTypeLabel(
                    course.training_type
                  )}
                />

                <SideInfo
                  label="المقاعد"
                  value={
                    course.seats
                      ? `${course.seats} مقعد`
                      : "مفتوحة"
                  }
                />
              </div>

              <div className="my-6 h-px bg-[#eee3d3]" />

              {course.registration_open ? (
                <button
                  type="button"
                  onClick={
                    handleRegistrationClick
                  }
                  disabled={
                    checkingRegistration
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b88739] px-5 py-3.5 font-bold text-white transition hover:bg-[#a8752e] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {checkingRegistration ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />

                      جاري التحقق...
                    </>
                  ) : (
                    <>
                      التسجيل في البرنامج

                      <ArrowLeft
                        size={17}
                      />
                    </>
                  )}
                </button>
              ) : (
                <div className="rounded-xl bg-[#f3f4f6] px-5 py-3.5 text-center font-bold text-[#66768a]">
                  التسجيل مغلق حاليًا
                </div>
              )}

              <p className="mt-4 text-center text-xs leading-6 text-[#8a96a5]">
                يمكنك الاطلاع على تفاصيل
                البرنامج كاملة قبل إنشاء
                الحساب أو تسجيل الدخول.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <footer className="border-t border-[#e7ddcf] bg-white">
        <div className="mx-auto flex max-w-[1450px] flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <div>
            <p className="font-bold">
              أكاديمية أعماق
            </p>

            <p className="mt-1 text-xs text-[#8390a0]">
              للتدريب والتطوير
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى الصفحة الرئيسية
          </Link>
        </div>
      </footer>
    </main>
  );
}

function HeroInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-2 text-[#e7c78f]">
        {icon}

        <span className="text-xs font-bold">
          {label}
        </span>
      </div>

      <p className="mt-2 text-sm font-bold text-white">
        {value}
      </p>
    </div>
  );
}

function ContentSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </div>

        <h2 className="text-xl font-bold">
          {title}
        </h2>
      </div>

      {children}
    </section>
  );
}

function BulletList({
  items,
}: {
  items: string[];
}) {
  return (
    <div className="space-y-3">
      {items.map(
        (
          item,
          index
        ) => (
          <div
            key={`${item}-${index}`}
            className="flex items-start gap-3 rounded-2xl bg-[#faf8f4] px-4 py-3"
          >
            <CheckCircle2
              size={18}
              className="mt-1 shrink-0 text-[#b88739]"
            />

            <p className="leading-7 text-[#66768a]">
              {item}
            </p>
          </div>
        )
      )}
    </div>
  );
}

function InfoBox({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-[#faf8f4] p-4">
      <p className="text-xs font-bold text-[#9a7b51]">
        {title}
      </p>

      <p className="mt-2 font-bold">
        {value}
      </p>
    </div>
  );
}

function FeatureCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-[#faf8f4] p-5">
      <CheckCircle2
        size={20}
        className="text-[#b88739]"
      />

      <h3 className="mt-3 font-bold">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-7 text-[#758397]">
        {description}
      </p>
    </div>
  );
}

function SideInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm text-[#7c8898]">
        {label}
      </span>

      <span className="text-left text-sm font-bold">
        {value}
      </span>
    </div>
  );
}
