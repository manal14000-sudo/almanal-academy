"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  FileSpreadsheet,
  GraduationCap,
  Layers3,
  Loader2,
  PackageCheck,
  RefreshCw,
  UsersRound,
  Video,
} from "lucide-react";

import {
  useParams,
} from "next/navigation";

type Course = {
  id: string;
  title: string;
  short_description: string | null;
  training_type: string | null;
  status: string | null;
  registration_open: boolean | null;
  start_at: string | null;
  end_at: string | null;
  seats: number | null;
  image_url: string | null;
};

type CourseGroup = {
  id: string;
  course_id: string;
  group_number: number;
  name: string;
  status: string;
  registration_open: boolean;
};

type Registration = {
  id: string;
  course_id: string;
  group_id: string | null;
  status: string;
  payment_status: string | null;
};

type CoursePackage = {
  id: string;
  course_id: string;
  name: string;
  is_active: boolean;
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

function trainingTypeLabel(
  value: string | null
) {
  if (
    value === "live_remote"
  ) {
    return "متزامن عن بُعد";
  }

  if (
    value === "asynchronous"
  ) {
    return "غير متزامن عن بُعد";
  }

  if (
    value === "in_person"
  ) {
    return "حضوري";
  }

  return (
    value ||
    "غير محدد"
  );
}

export default function CourseManagementHubPage() {
  const params =
    useParams();

  const rawId =
    Array.isArray(
      params?.id
    )
      ? params.id[0]
      : params?.id;

  const courseId =
    String(
      rawId || ""
    );

  const [
    course,
    setCourse,
  ] =
    useState<Course | null>(
      null
    );

  const [
    groups,
    setGroups,
  ] =
    useState<CourseGroup[]>(
      []
    );

  const [
    registrations,
    setRegistrations,
  ] =
    useState<
      Registration[]
    >([]);

  const [
    packages,
    setPackages,
  ] =
    useState<
      CoursePackage[]
    >([]);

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

  useEffect(() => {
    if (!courseId) {
      return;
    }

    loadPage();
  }, [courseId]);

  async function loadPage(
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
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "تعذر التحقق من جلسة الدخول."
      );

      setLoading(false);
      setRefreshing(false);

      return;
    }

    try {
      const headers = {
        apikey:
          supabaseKey,

        Authorization:
          `Bearer ${accessToken}`,
      };

      const [
        courseResponse,
        groupsResponse,
        registrationsResponse,
        packagesResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
              courseId
            )}&select=id,title,short_description,training_type,status,registration_open,start_at,end_at,seats,image_url&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_groups?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,course_id,group_number,name,status,registration_open&order=group_number.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,course_id,group_id,status,payment_status`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_packages?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,course_id,name,is_active&order=sort_order.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (
        !courseResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات البرنامج."
        );
      }

      const courseData:
        Course[] =
        await courseResponse.json();

      if (
        !courseData.length
      ) {
        throw new Error(
          "البرنامج غير موجود."
        );
      }

      setCourse(
        courseData[0]
      );

      if (
        groupsResponse.ok
      ) {
        setGroups(
          await groupsResponse.json()
        );
      }

      if (
        registrationsResponse.ok
      ) {
        setRegistrations(
          await registrationsResponse.json()
        );
      }

      if (
        packagesResponse.ok
      ) {
        setPackages(
          await packagesResponse.json()
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل صفحة الإدارة."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const activeGroup =
    useMemo(() => {
      return (
        groups.find(
          (group) =>
            group.status ===
              "open" &&
            group.registration_open
        ) ||
        null
      );
    }, [
      groups,
    ]);

  const approvedRegistrations =
    useMemo(() => {
      return registrations.filter(
        (item) =>
          item.status ===
            "approved" &&
          item.payment_status ===
            "paid"
      ).length;
    }, [
      registrations,
    ]);

  const activePackages =
    useMemo(() => {
      return packages.filter(
        (item) =>
          item.is_active
      ).length;
    }, [
      packages,
    ]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6]"
      >
        <div className="text-center text-[#1d3540]">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-[#2a6670]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل إدارة البرنامج...
          </p>
        </div>
      </main>
    );
  }

  if (!course) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f2f7f6] px-4 py-12"
      >
        <div className="mx-auto max-w-xl rounded-3xl border border-[#cfe0dc] bg-white p-8 text-center shadow-sm">
          <GraduationCap
            size={44}
            className="mx-auto text-[#2a6670]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#1d3540]">
            تعذر فتح البرنامج
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#4a6470]">
            {error ||
              "البرنامج غير موجود."}
          </p>

          <Link
            href="/trainer"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1d3540] px-5 py-3 font-bold text-white"
          >
            <ArrowRight
              size={17}
            />

            العودة إلى لوحة المدربة
          </Link>
        </div>
      </main>
    );
  }

  const managementItems = [
    {
      title:
        "تعديل البرنامج",

      description:
        "تعديل معلومات البرنامج، التواريخ، السعر الأساسي، الصورة، والوصف.",

      href:
        `/trainer/courses/${courseId}/edit`,

      icon:
        Edit3,
    },

    {
      title:
        "إدارة الباقات",

      description:
        "إدارة الباقات البرونزية والفضية والذهبية والبلاتينية وأسعارها ومميزاتها.",

      href:
        `/trainer/courses/${courseId}/packages`,

      icon:
        PackageCheck,
    },

    {
      title:
        "إدارة المجموعات",

      description:
        "إغلاق التسجيل، فتح مجموعة جديدة، ومراجعة المجموعات السابقة.",

      href:
        `/trainer/courses/${courseId}/groups`,

      icon:
        Layers3,
    },

    {
      title:
        "المسجلون",

      description:
        "عرض طلبات التسجيل وحالات السداد والاعتماد.",

      href:
        `/trainer/registrations?course=${encodeURIComponent(
          courseId
        )}`,

      icon:
        UsersRound,
    },

    {
      title:
        "تصدير المسجلين Excel",

      description:
        "تحميل كشوف مستقلة حسب المجموعة والباقة.",

      href:
        `/trainer/courses/${courseId}/exports`,

      icon:
        FileSpreadsheet,
    },

    {
      title:
        "فتح المحتوى للمتدربات",

      description:
        "فتح التسجيلات أو الحقيبة التدريبية لأول عدد من المسجلات أو لباقة معينة داخل هذا البرنامج.",

      href:
        `/trainer/courses/${courseId}/access`,

      icon:
        PackageCheck,
    },

    {
      title:
        "محتوى البرنامج",

      description:
        "إضافة الملفات والروابط والمحتوى التدريبي وإدارة إتاحته.",

      href:
        `/trainer/courses/${courseId}/content`,

      icon:
        BookOpen,
    },

    {
      title:
        "الجلسات والبث المباشر",

      description:
        "إدارة الجلسات المباشرة وروابط الدخول والتذكيرات.",

      href:
        `/trainer/courses/${courseId}/sessions`,

      icon:
        Video,
    },
  ];

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f2f7f6] text-[#1d3540]"
    >
      <div className="mx-auto max-w-[1350px] px-4 py-7 sm:px-6 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى لوحة المدربة
            </Link>

            <p className="text-sm font-bold text-[#2a6670]">
              إدارة البرنامج
            </p>

            <h1 className="keep-colors mt-3 inline-block rounded-full bg-[#e3c27e] px-7 py-2.5 text-3xl font-bold text-[#1d3540] shadow-[0_10px_24px_-10px_rgba(227,194,126,0.9)] sm:text-4xl">
              {course.title}
            </h1>

            {course.short_description && (
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[#4a6470]">
                {
                  course.short_description
                }
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              loadPage(
                true
              )
            }
            disabled={
              refreshing
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#cfe0dc] bg-white px-4 py-3 text-sm font-bold shadow-sm disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            تحديث البيانات
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {/* ملخص البرنامج */}
        <section className="mb-7 overflow-hidden rounded-3xl border border-[#cfe0dc] bg-white shadow-sm">
          <div className="grid lg:grid-cols-[280px_1fr]">
            <div className="min-h-[220px] bg-[#ede7de]">
              {course.image_url ? (
                <img
                  src={
                    course.image_url
                  }
                  alt={
                    course.title
                  }
                  className="h-full min-h-[220px] w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[220px] items-center justify-center">
                  <GraduationCap
                    size={58}
                    className="text-[#2a6670]"
                  />
                </div>
              )}
            </div>

            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    activeGroup
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {activeGroup
                    ? "التسجيل مفتوح"
                    : "التسجيل مغلق"}
                </span>

                <span className="rounded-full bg-[#e6efed] px-3 py-1 text-xs font-bold text-[#2a6670]">
                  {trainingTypeLabel(
                    course.training_type
                  )}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <InfoBox
                  icon={
                    <CalendarDays
                      size={18}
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
                      size={18}
                    />
                  }
                  label="نهاية البرنامج"
                  value={formatDate(
                    course.end_at
                  )}
                />

                <InfoBox
                  icon={
                    <UsersRound
                      size={18}
                    />
                  }
                  label="المسجلون المعتمدون"
                  value={String(
                    approvedRegistrations
                  )}
                />

                <InfoBox
                  icon={
                    <PackageCheck
                      size={18}
                    />
                  }
                  label="الباقات المفعلة"
                  value={String(
                    activePackages
                  )}
                />
              </div>

              {activeGroup && (
                <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-4">
                  <p className="text-xs font-bold text-green-700">
                    المجموعة الحالية
                  </p>

                  <p className="mt-1 font-bold text-green-900">
                    {
                      activeGroup.name
                    }
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* أدوات الإدارة */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <ClipboardList
              size={21}
              className="text-[#2a6670]"
            />

            <h2 className="text-xl font-bold">
              أدوات إدارة البرنامج
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {managementItems.map(
              (
                item
              ) => {
                const Icon =
                  item.icon;

                return (
                  <Link
                    key={
                      item.title
                    }
                    href={
                      item.href
                    }
                    className="group rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#cfe0dc] hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e3efec] text-[#2a6670] transition group-hover:bg-[#1d3540] group-hover:text-white">
                        <Icon
                          size={22}
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold">
                          {
                            item.title
                          }
                        </h3>

                        <p className="mt-2 text-sm leading-7 text-[#4a6470]">
                          {
                            item.description
                          }
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              }
            )}
          </div>
        </section>

        {/* اختصارات */}
        <section className="mt-8 rounded-3xl border border-[#cfe0dc] bg-[#f2f7f6] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={22}
              className="mt-1 shrink-0 text-[#2a6670]"
            />

            <div>
              <h2 className="font-bold">
                إدارة البرنامج من مكان واحد
              </h2>

              <p className="mt-2 text-sm leading-7 text-[#4a6470]">
                يمكنك الآن إدارة الباقات والمجموعات والمسجلين والمحتوى والجلسات وتصدير ملفات Excel بدون البحث عن الروابط يدويًا.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/trainer/courses/${courseId}/groups`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1d3540] px-4 py-3 text-sm font-bold text-white"
            >
              <Layers3
                size={17}
              />

              إدارة المجموعات
            </Link>

            <Link
              href={`/trainer/courses/${courseId}/exports`}
              className="inline-flex items-center gap-2 rounded-xl border border-[#cfe0dc] bg-white px-4 py-3 text-sm font-bold text-[#2a6670]"
            >
              <Download
                size={17}
              />

              تصدير Excel
            </Link>
          </div>
        </section>
      </div>
    </main>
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
    <div className="rounded-2xl bg-[#f2f7f6] p-4">
      <div className="flex items-center gap-2 text-xs text-[#4a6470]">
        {icon}

        <span>
          {label}
        </span>
      </div>

      <p className="mt-2 font-bold">
        {value}
      </p>
    </div>
  );
}
