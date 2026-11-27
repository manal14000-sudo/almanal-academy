"use client";

import {
  certificateNumber,
  downloadCertificate,
} from "@/lib/certificate-pdf";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Hash,
  Loader2,
  Medal,
  PlayCircle,
  RefreshCw,
  UserRound,
  XCircle,
} from "lucide-react";

import {
  useRouter,
} from "next/navigation";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  training_record_number: string | null;
};

type Registration = {
  id: string;
  course_id: string;
  trainee_id: string;
  package_id: string | null;

  status:
    | "pending_payment"
    | "payment_uploaded"
    | "under_review"
    | "approved"
    | "rejected"
    | "cancelled"
    | string;

  payment_status:
    | "unpaid"
    | "receipt_uploaded"
    | "paid"
    | "rejected"
    | "refunded"
    | string
    | null;

  created_at: string;
};

type Course = {
  id: string;
  title: string;
  short_description: string | null;

  training_type:
    | "live_remote"
    | "in_person"
    | "asynchronous"
    | string;

  image_url: string | null;

  start_at: string | null;
  training_days: number | null;
  end_at: string | null;

  training_hours:
    | number
    | string
    | null;

  certificate_enabled: boolean;

  status:
    | "draft"
    | "published"
    | "archived"
    | string;

  is_visible: boolean;
};

type ProgressItem = {
  id: string;
  registration_id: string;
  content_item_id: string;
  progress_percent:
    | number
    | string
    | null;
  completed: boolean;
};

type TrainingRecordItem = {
  registration: Registration;
  course: Course;
  progress: number;
};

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

function getTrainingTypeLabel(
  value: string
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

  return (
    value ||
    "غير محدد"
  );
}

function calculateProgress(
  registrationId: string,
  progressItems: ProgressItem[]
) {
  const items =
    progressItems.filter(
      (item) =>
        item.registration_id ===
        registrationId
    );

  if (
    items.length === 0
  ) {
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

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(
        total /
          items.length
      )
    )
  );
}

function isAccessible(
  registration: Registration
) {
  return (
    registration.status ===
      "approved" &&
    registration.payment_status ===
      "paid"
  );
}

function registrationStatus(
  registration: Registration
) {
  if (
    isAccessible(
      registration
    )
  ) {
    return {
      label:
        "مسجل ومعتمد",
      tone:
        "green" as const,
    };
  }

  if (
    registration.status ===
      "under_review" ||
    registration.status ===
      "payment_uploaded" ||
    registration.payment_status ===
      "receipt_uploaded"
  ) {
    return {
      label:
        "قيد المراجعة",
      tone:
        "gold" as const,
    };
  }

  if (
    registration.status ===
      "rejected" ||
    registration.payment_status ===
      "rejected"
  ) {
    return {
      label:
        "مرفوض",
      tone:
        "red" as const,
    };
  }

  if (
    registration.status ===
    "cancelled"
  ) {
    return {
      label:
        "ملغي",
      tone:
        "gray" as const,
    };
  }

  return {
    label:
      "بانتظار السداد",
    tone:
      "gold" as const,
  };
}

export default function TrainingRecordPage() {
  const router =
    useRouter();

  const [
    profile,
    setProfile,
  ] =
    useState<Profile | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    refreshing,
    setRefreshing,
  ] =
    useState(false);

  const [
    error,
    setError,
  ] =
    useState("");

  const [
    registrations,
    setRegistrations,
  ] =
    useState<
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
  ] =
    useState<
      ProgressItem[]
    >([]);

  useEffect(() => {
    loadRecord();
  }, []);

  async function loadRecord(
    refresh = false
  ) {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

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
      setRefreshing(false);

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
        التحقق من المستخدم الحالي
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
        String(
          user.id || ""
        );

      if (!userId) {
        throw new Error(
          "تعذر التعرف على الحساب."
        );
      }

      /*
        تحميل بيانات المتدرب
        ورقم السجل التدريبي
      */
      const profileResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(
            userId
          )}&select=id,full_name,email,training_record_number&limit=1`,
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
          "تعذر تحميل بيانات المتدرب."
        );
      }

      const profileData:
        Profile[] =
        await profileResponse.json();

      setProfile(
        profileData[0] ||
          null
      );

      /*
        تحميل تسجيلات المتدرب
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
          "تعذر تحميل السجل التدريبي."
        );
      }

      const registrationData:
        Registration[] =
        await registrationsResponse.json();

      setRegistrations(
        registrationData
      );

      /*
        تحميل التقدم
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
        const progressData:
          ProgressItem[] =
          await progressResponse.json();

        setProgressItems(
          progressData
        );
      } else {
        setProgressItems(
          []
        );
      }

      if (
        registrationData.length ===
        0
      ) {
        setCourses(
          []
        );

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

      const ids =
        courseIds
          .map(
            (id) =>
              `"${id}"`
          )
          .join(",");

      /*
        تحميل بيانات البرامج
      */
      const coursesResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=in.(${encodeURIComponent(
            ids
          )})&select=id,title,short_description,training_type,image_url,start_at,end_at,training_hours,training_days,certificate_enabled,status,is_visible`,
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
          "تعذر تحميل بيانات البرامج."
        );
      }

      const coursesData:
        Course[] =
        await coursesResponse.json();

      setCourses(
        coursesData
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل السجل التدريبي."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const recordItems =
    useMemo<
      TrainingRecordItem[]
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
                calculateProgress(
                  registration.id,
                  progressItems
                ),
            };
          }
        )
        .filter(
          (
            item
          ): item is TrainingRecordItem =>
            Boolean(item)
        );
    }, [
      registrations,
      courses,
      progressItems,
    ]);

  const approvedItems =
    useMemo(
      () =>
        recordItems.filter(
          (item) =>
            isAccessible(
              item.registration
            )
        ),
      [recordItems]
    );

  const completedCount =
    useMemo(
      () =>
        approvedItems.filter(
          (item) =>
            item.progress >=
            100
        ).length,
      [approvedItems]
    );

  const totalHours =
    useMemo(
      () =>
        approvedItems.reduce(
          (sum, item) =>
            sum +
            Number(
              item.course
                .training_hours ||
                0
            ),
          0
        ),
      [approvedItems]
    );

  const certificateEligibleCount =
    useMemo(
      () =>
        approvedItems.filter(
          (item) =>
            item.course
              .certificate_enabled &&
            item.progress >=
              100
        ).length,
      [approvedItems]
    );

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef]"
      >
        <div className="text-center text-[#102f4c]">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل السجل التدريبي...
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
      <div className="mx-auto max-w-[1350px] px-4 py-7 sm:px-6 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/student"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى لوحة المتدرب
            </Link>

            <p className="text-sm font-bold text-[#b88739]">
              أكاديمية أعماق
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              السجل التدريبي
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#758397]">
              سجل البرامج التدريبية وحالة الإنجاز والساعات والشهادات.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              loadRecord(
                true
              )
            }
            disabled={
              refreshing
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ded5c7] bg-white px-4 py-3 text-sm font-bold shadow-sm disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            تحديث السجل
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {/* بطاقة هوية السجل التدريبي */}
        <div className="mb-7 overflow-hidden rounded-3xl border border-[#e7dbc9] bg-white shadow-sm">
          <div className="grid lg:grid-cols-[1fr_300px]">
            <div className="p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
                  <UserRound
                    size={27}
                  />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#b88739]">
                    المتدرب
                  </p>

                  <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                    {profile?.full_name ||
                      "المتدرب"}
                  </h2>

                  {profile?.email && (
                    <p className="mt-2 text-sm text-[#758397]">
                      {
                        profile.email
                      }
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center border-t border-[#eee3d3] bg-[#102f4c] p-6 text-white lg:border-r lg:border-t-0">
              <div className="flex items-center gap-2 text-[#d7b575]">
                <Hash
                  size={18}
                />

                <p className="text-sm font-bold">
                  رقم السجل التدريبي
                </p>
              </div>

              <p
                dir="ltr"
                className="mt-3 text-3xl font-bold tracking-wider"
              >
                {profile?.training_record_number ||
                  "—"}
              </p>

              <p className="mt-2 text-xs leading-6 text-white/65">
                رقم دائم خاص بالسجل التدريبي داخل الأكاديمية
              </p>
            </div>
          </div>
        </div>

        {/* الإحصائيات */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={
              <BookOpen
                size={22}
              />
            }
            label="البرامج المعتمدة"
            value={String(
              approvedItems.length
            )}
          />

          <StatCard
            icon={
              <CheckCircle2
                size={22}
              />
            }
            label="المكتملة"
            value={String(
              completedCount
            )}
          />

          <StatCard
            icon={
              <Clock3
                size={22}
              />
            }
            label="الساعات التدريبية"
            value={String(
              totalHours
            )}
          />

          <StatCard
            icon={
              <Award
                size={22}
              />
            }
            label="شهادات مستحقة"
            value={String(
              certificateEligibleCount
            )}
          />
        </div>

        {recordItems.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-10 text-center shadow-sm">
            <GraduationCap
              size={50}
              className="mx-auto text-[#b88739]"
            />

            <h2 className="mt-5 text-xl font-bold">
              لا يوجد سجل تدريبي حتى الآن
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-[#758397]">
              عند التسجيل في أحد البرامج سيظهر هنا تلقائيًا مع حالة التسجيل والتقدم.
            </p>

            <Link
              href="/courses"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
            >
              استعراض البرامج
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {recordItems.map(
              (item) => (
                <TrainingRecordCard
                  traineeName={
                    profile?.full_name ||
                    ""
                  }
                  key={
                    item.registration
                      .id
                  }
                  item={
                    item
                  }
                />
              )
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function TrainingRecordCard({
  item,
  traineeName,
}: {
  item: TrainingRecordItem;
  traineeName: string;
}) {
  const {
    registration,
    course,
    progress,
  } = item;

  const accessible =
    isAccessible(
      registration
    );

  const status =
    registrationStatus(
      registration
    );

  const certificateReady =
    accessible &&
    course.certificate_enabled &&
    progress >= 100;

  return (
    <article className="overflow-hidden rounded-3xl border border-[#eee3d3] bg-white shadow-sm">
      <div className="grid lg:grid-cols-[250px_1fr]">
        <div className="min-h-[190px] bg-[#ede7de]">
          {course.image_url ? (
            <img
              src={
                course.image_url
              }
              alt={
                course.title
              }
              className="h-full min-h-[190px] w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[190px] items-center justify-center">
              <GraduationCap
                size={52}
                className="text-[#b88739]"
              />
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={
                    status.label
                  }
                  tone={
                    status.tone
                  }
                />

                <span className="rounded-full bg-[#f4efe7] px-3 py-1 text-xs font-bold text-[#8b6b36]">
                  {getTrainingTypeLabel(
                    course.training_type
                  )}
                </span>
              </div>

              <h2 className="mt-3 text-xl font-bold sm:text-2xl">
                {
                  course.title
                }
              </h2>

              {course.short_description && (
                <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397]">
                  {
                    course.short_description
                  }
                </p>
              )}
            </div>

            <div className="shrink-0 rounded-2xl bg-[#faf8f4] px-5 py-4 text-center">
              <p className="text-xs text-[#7c8898]">
                نسبة الإنجاز
              </p>

              <p className="mt-1 text-2xl font-bold">
                {progress}%
              </p>
            </div>
          </div>

          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-[#ece7df]">
            <div
              className="h-full rounded-full bg-[#b88739] transition-all"
              style={{
                width:
                  `${progress}%`,
              }}
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <InfoBox
              icon={
                <CalendarDays
                  size={17}
                />
              }
              label="بداية البرنامج"
              value={formatDate(
                course.start_at
              )}
            />

            <InfoBox
              icon={
                <CalendarDays
                  size={17}
                />
              }
              label="نهاية البرنامج"
              value={formatDate(
                course.end_at
              )}
            />

            <InfoBox
              icon={
                <Clock3
                  size={17}
                />
              }
              label="الساعات"
              value={
                course.training_hours
                  ? `${Number(
                      course.training_hours
                    )} ساعة`
                  : "غير محدد"
              }
            />

            <InfoBox
              icon={
                <FileText
                  size={17}
                />
              }
              label="تاريخ التسجيل"
              value={formatDate(
                registration.created_at
              )}
            />
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-[#f0ebe3] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {course.certificate_enabled ? (
                certificateReady ? (
                  <div className="flex items-center gap-2 font-bold text-green-700">
                    <Medal
                      size={18}
                    />

                    مستحق للشهادة

                    <button
                      type="button"
                      onClick={() =>
                        downloadCertificate(
                          {
                            traineeName,
                            courseTitle:
                              course.title,
                            hours:
                              course.training_hours
                                ? Number(
                                    course.training_hours
                                  )
                                : null,
                            startDate:
                              course.start_at,
                            endDate:
                              course.end_at,
                            days:
                              course.training_days
                                ? Number(
                                    course.training_days
                                  )
                                : null,
                            certificateNo:
                              certificateNumber(
                                registration.id
                              ),
                          },
                          `شهادة - ${course.title}.pdf`
                        )
                      }
                      className="mr-3 rounded-lg border border-green-300 bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800"
                    >
                      تحميل الشهادة PDF
                    </button>
                  </div>
                ) : accessible ? (
                  <div className="flex items-center gap-2 text-sm font-bold text-[#a8752e]">
                    <Award
                      size={18}
                    />

                    الشهادة متاحة بعد إكمال البرنامج
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-[#8a96a5]">
                    <Award
                      size={18}
                    />

                    الشهادة مرتبطة باعتماد التسجيل
                  </div>
                )
              ) : (
                <div className="text-sm text-[#8a96a5]">
                  لا توجد شهادة لهذا البرنامج
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={`/courses/${course.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ded5c7] px-4 py-2.5 text-sm font-bold"
              >
                تفاصيل البرنامج
              </Link>

              {accessible && (
                <Link
                  href={`/courses/${course.id}/content`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <PlayCircle
                    size={17}
                  />

                  {progress > 0
                    ? "استكمال البرنامج"
                    : "بدء البرنامج"}
                </Link>
              )}

              {!accessible &&
                registration.status !==
                  "cancelled" && (
                  <Link
                    href={`/courses/${course.id}/register`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f7eddf] px-4 py-2.5 text-sm font-bold text-[#9d6d2a]"
                  >
                    متابعة التسجيل
                  </Link>
                )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone:
    | "green"
    | "gold"
    | "red"
    | "gray";
}) {
  const className =
    tone === "green"
      ? "bg-green-50 text-green-700"
      : tone === "red"
        ? "bg-red-50 text-red-700"
        : tone === "gray"
          ? "bg-gray-100 text-gray-600"
          : "bg-[#fff3df] text-[#a8752e]";

  const Icon =
    tone === "green"
      ? CheckCircle2
      : tone === "red"
        ? XCircle
        : Clock3;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      <Icon
        size={14}
      />

      {label}
    </span>
  );
}

function InfoBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <div className="flex items-center gap-2 text-xs text-[#7c8898]">
        {icon}

        {label}
      </div>

      <p className="mt-2 text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#758397]">
            {label}
          </p>

          <p className="mt-2 text-3xl font-bold">
            {value}
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </div>
      </div>
    </div>
  );
}
