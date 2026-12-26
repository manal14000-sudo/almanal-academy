"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  Filter,
  Loader2,
  Mail,
  Phone,
  Search,
  UserRound,
  Users,
  Video,
  Laptop2,
  WalletCards,
  XCircle,
} from "lucide-react";

type RegistrationRow = {
  id: string;
  course_id: string;
  trainee_id: string;
  registration_status: string;
  payment_status: string;
  amount_due: number | string | null;
  created_at: string;
};

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
};

type CourseRow = {
  id: string;
  title: string;
  training_type:
    | "live_remote"
    | "in_person"
    | "asynchronous";
  start_at: string | null;
};

type ViewRegistration = {
  id: string;
  traineeName: string;
  email: string;
  phone: string;
  courseName: string;
  trainingType:
    | "حضوري مباشر"
    | "عن بُعد مباشر"
    | "غير متزامن";
  registrationDate: string;
  courseStartDate: string;
  paymentStatus: string;
  amount: number;
  status: string;
};

function getAccessToken() {
  if (typeof window === "undefined") {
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
    return "متاح مباشرة";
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

function trainingTypeLabel(
  value: CourseRow["training_type"]
) {
  if (value === "live_remote") {
    return "عن بُعد مباشر" as const;
  }

  if (value === "in_person") {
    return "حضوري مباشر" as const;
  }

  return "غير متزامن" as const;
}

function registrationStatusLabel(
  value: string
) {
  if (value === "approved") {
    return "مؤكد";
  }

  if (
    value === "cancelled" ||
    value === "rejected"
  ) {
    return "ملغي";
  }

  return "بانتظار التأكيد";
}

function paymentStatusLabel(
  value: string,
  amount: number
) {
  if (amount === 0) {
    return "مجاني";
  }

  if (value === "paid") {
    return "مسدد";
  }

  if (
    value ===
    "receipt_uploaded"
  ) {
    return "الإيصال مرفوع";
  }

  if (value === "rejected") {
    return "مرفوض";
  }

  if (value === "refunded") {
    return "مسترد";
  }

  return "غير مسدد";
}

export default function RegistrationsPage() {
  const [
    registrations,
    setRegistrations,
  ] =
    useState<
      ViewRegistration[]
    >([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [
    courseFilter,
    setCourseFilter,
  ] = useState("الكل");

  const [
    typeFilter,
    setTypeFilter,
  ] = useState("الكل");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("الكل");

  useEffect(() => {
    loadRegistrations();
  }, []);

  async function loadRegistrations() {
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
        "إعدادات Supabase غير مكتملة."
      );
      setLoading(false);
      return;
    }

    if (!accessToken) {
      window.location.href =
        "/login";
      return;
    }

    const headers = {
      apikey: supabaseKey,
      Authorization:
        `Bearer ${accessToken}`,
    };

    try {
      const registrationsResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_registrations?select=id,course_id,trainee_id,registration_status,payment_status,amount_due,created_at&order=created_at.desc`,
          {
            headers,
            cache: "no-store",
          }
        );

      if (
        registrationsResponse.status ===
        401
      ) {
        throw new Error(
          "انتهت جلسة تسجيل الدخول. يُرجى تسجيل الدخول مرة أخرى."
        );
      }

      if (
        !registrationsResponse.ok
      ) {
        const result =
          await registrationsResponse
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر تحميل التسجيلات."
        );
      }

      const registrationRows:
        RegistrationRow[] =
        await registrationsResponse.json();

      if (
        !registrationRows.length
      ) {
        setRegistrations([]);
        return;
      }

      const traineeIds =
        Array.from(
          new Set(
            registrationRows.map(
              (item) =>
                item.trainee_id
            )
          )
        );

      const courseIds =
        Array.from(
          new Set(
            registrationRows.map(
              (item) =>
                item.course_id
            )
          )
        );

      const encodedTrainees =
        traineeIds
          .map(
            (id) =>
              `"${id}"`
          )
          .join(",");

      const encodedCourses =
        courseIds
          .map(
            (id) =>
              `"${id}"`
          )
          .join(",");

      const [
        profilesResponse,
        coursesResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/profiles?id=in.(${encodeURIComponent(
              encodedTrainees
            )})&select=id,full_name,email,phone`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/courses?id=in.(${encodeURIComponent(
              encodedCourses
            )})&select=id,title,training_type,start_at`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (
        !profilesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات المتدربين."
        );
      }

      if (
        !coursesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات الدورات."
        );
      }

      const profiles:
        ProfileRow[] =
        await profilesResponse.json();

      const courses:
        CourseRow[] =
        await coursesResponse.json();

      const rows:
        ViewRegistration[] =
        registrationRows.map(
          (
            registration
          ) => {
            const profile =
              profiles.find(
                (item) =>
                  item.id ===
                  registration.trainee_id
              );

            const course =
              courses.find(
                (item) =>
                  item.id ===
                  registration.course_id
              );

            const amount =
              Number(
                registration.amount_due ||
                  0
              );

            return {
              id:
                registration.id,

              traineeName:
                profile?.full_name ||
                "متدرب بدون اسم",

              email:
                profile?.email ||
                "—",

              phone:
                profile?.phone ||
                "—",

              courseName:
                course?.title ||
                "دورة غير معروفة",

              trainingType:
                course
                  ? trainingTypeLabel(
                      course.training_type
                    )
                  : "غير متزامن",

              registrationDate:
                formatDate(
                  registration.created_at
                ),

              courseStartDate:
                formatDate(
                  course?.start_at ||
                    null
                ),

              paymentStatus:
                paymentStatusLabel(
                  registration.payment_status,
                  amount
                ),

              amount,

              status:
                registrationStatusLabel(
                  registration.registration_status
                ),
            };
          }
        );

      setRegistrations(
        rows
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل التسجيلات."
      );
    } finally {
      setLoading(false);
    }
  }

  const courseNames =
    useMemo(
      () =>
        Array.from(
          new Set(
            registrations.map(
              (item) =>
                item.courseName
            )
          )
        ),
      [registrations]
    );

  const filteredRegistrations =
    useMemo(() => {
      const q =
        search
          .trim()
          .toLowerCase();

      return registrations.filter(
        (item) => {
          const matchesSearch =
            !q ||
            item.traineeName
              .toLowerCase()
              .includes(q) ||
            item.email
              .toLowerCase()
              .includes(q) ||
            item.phone
              .toLowerCase()
              .includes(q) ||
            item.courseName
              .toLowerCase()
              .includes(q);

          const matchesCourse =
            courseFilter ===
              "الكل" ||
            item.courseName ===
              courseFilter;

          const matchesType =
            typeFilter ===
              "الكل" ||
            item.trainingType ===
              typeFilter;

          const matchesStatus =
            statusFilter ===
              "الكل" ||
            item.status ===
              statusFilter;

          return (
            matchesSearch &&
            matchesCourse &&
            matchesType &&
            matchesStatus
          );
        }
      );
    }, [
      registrations,
      search,
      courseFilter,
      typeFilter,
      statusFilter,
    ]);

  const statistics =
    useMemo(
      () => ({
        total:
          registrations.length,

        confirmed:
          registrations.filter(
            (item) =>
              item.status ===
              "مؤكد"
          ).length,

        pending:
          registrations.filter(
            (item) =>
              item.status ===
              "بانتظار التأكيد"
          ).length,

        paid:
          registrations.filter(
            (item) =>
              item.paymentStatus ===
              "مسدد"
          ).length,
      }),
      [registrations]
    );

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6]"
      >
        <div className="text-center text-[#1d3540]">
          <Loader2
            size={38}
            className="mx-auto animate-spin text-[#2a6670]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل التسجيلات...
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
      <div className="mx-auto max-w-[1550px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        <div className="mb-7">
          <Link
            href="/trainer"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى لوحة المدرب
          </Link>

          <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
            التسجيلات
          </h1>

          <p className="mt-2 text-sm leading-7 text-[#4a6470] sm:text-base">
            متابعة تسجيل المتدربين والمتدربات
            في الدورات وحالة التسجيل والسداد.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        <section className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="إجمالي التسجيلات"
            value={
              statistics.total
            }
            icon={
              <Users
                size={22}
              />
            }
          />

          <StatCard
            title="التسجيلات المؤكدة"
            value={
              statistics.confirmed
            }
            icon={
              <CheckCircle2
                size={22}
              />
            }
          />

          <StatCard
            title="بانتظار التأكيد"
            value={
              statistics.pending
            }
            icon={
              <Clock3
                size={22}
              />
            }
          />

          <StatCard
            title="التسجيلات المسددة"
            value={
              statistics.paid
            }
            icon={
              <WalletCards
                size={22}
              />
            }
          />
        </section>

        <section className="mb-7 rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#2a6670]">
            <Filter
              size={17}
            />

            البحث والفلترة
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
            <div className="relative">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4a6470]"
              />

              <input
                value={search}
                onChange={(
                  event
                ) =>
                  setSearch(
                    event.target
                      .value
                  )
                }
                placeholder="البحث بالاسم أو البريد أو الجوال أو اسم الدورة..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={
                courseFilter
              }
              onChange={(
                event
              ) =>
                setCourseFilter(
                  event.target
                    .value
                )
              }
              className="input-style"
            >
              <option value="الكل">
                جميع الدورات
              </option>

              {courseNames.map(
                (course) => (
                  <option
                    key={course}
                    value={course}
                  >
                    {course}
                  </option>
                )
              )}
            </select>

            <select
              value={
                typeFilter
              }
              onChange={(
                event
              ) =>
                setTypeFilter(
                  event.target
                    .value
                )
              }
              className="input-style"
            >
              <option value="الكل">
                كل أنواع التدريب
              </option>

              <option value="حضوري مباشر">
                حضوري مباشر
              </option>

              <option value="عن بُعد مباشر">
                عن بُعد مباشر
              </option>

              <option value="غير متزامن">
                غير متزامن
              </option>
            </select>

            <select
              value={
                statusFilter
              }
              onChange={(
                event
              ) =>
                setStatusFilter(
                  event.target
                    .value
                )
              }
              className="input-style"
            >
              <option value="الكل">
                كل الحالات
              </option>

              <option value="مؤكد">
                مؤكد
              </option>

              <option value="بانتظار التأكيد">
                بانتظار التأكيد
              </option>

              <option value="ملغي">
                ملغي
              </option>
            </select>
          </div>
        </section>

        <section className="space-y-4 lg:hidden">
          <h2 className="text-xl font-bold">
            سجل التسجيلات
          </h2>

          <p className="text-sm text-[#4a6470]">
            عدد النتائج:{" "}
            {
              filteredRegistrations.length
            }
          </p>

          {!filteredRegistrations.length ? (
            <EmptyState />
          ) : (
            filteredRegistrations.map(
              (
                registration
              ) => (
                <article
                  key={
                    registration.id
                  }
                  className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold">
                        {
                          registration.traineeName
                        }
                      </h3>

                      <p className="mt-1 text-xs text-[#4a6470]">
                        {
                          registration.courseName
                        }
                      </p>
                    </div>

                    <RegistrationStatus
                      value={
                        registration.status
                      }
                    />
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <MobileInfo
                      icon={
                        <Mail
                          size={15}
                        />
                      }
                      label="البريد"
                      value={
                        registration.email
                      }
                    />

                    <MobileInfo
                      icon={
                        <Phone
                          size={15}
                        />
                      }
                      label="الجوال"
                      value={
                        registration.phone
                      }
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#e6efed] pt-4">
                    <PaymentStatusBadge
                      value={
                        registration.paymentStatus
                      }
                    />

                    <Link
                      href={`/trainer/registrations/${registration.id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#cfe0dc] px-3 py-2 text-sm font-bold"
                    >
                      <Eye
                        size={15}
                      />

                      فتح التسجيل
                    </Link>
                  </div>
                </article>
              )
            )
          )}
        </section>

        <section className="hidden overflow-hidden rounded-2xl border border-[#cfe0dc] bg-white shadow-sm lg:block">
          <div className="border-b border-[#e6efed] px-6 py-5">
            <h2 className="text-xl font-bold">
              سجل التسجيلات
            </h2>

            <p className="mt-1 text-sm text-[#4a6470]">
              عدد النتائج:{" "}
              {
                filteredRegistrations.length
              }
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px]">
              <thead className="bg-[#f2f7f6] text-sm text-[#4a6470]">
                <tr>
                  <th className="px-5 py-4 text-right">
                    المتدرب
                  </th>

                  <th className="px-5 py-4 text-right">
                    التواصل
                  </th>

                  <th className="px-5 py-4 text-right">
                    الدورة
                  </th>

                  <th className="px-5 py-4 text-right">
                    نوع التدريب
                  </th>

                  <th className="px-5 py-4 text-right">
                    تاريخ التسجيل
                  </th>

                  <th className="px-5 py-4 text-right">
                    السداد
                  </th>

                  <th className="px-5 py-4 text-right">
                    المبلغ
                  </th>

                  <th className="px-5 py-4 text-right">
                    الحالة
                  </th>

                  <th className="px-5 py-4 text-right">
                    الإجراء
                  </th>
                </tr>
              </thead>

              <tbody>
                {!filteredRegistrations.length ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-14 text-center text-[#4a6470]"
                    >
                      لا توجد تسجيلات مطابقة.
                    </td>
                  </tr>
                ) : (
                  filteredRegistrations.map(
                    (
                      registration
                    ) => (
                      <tr
                        key={
                          registration.id
                        }
                        className="border-t border-[#e6efed] text-sm"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
                              <UserRound
                                size={17}
                              />
                            </span>

                            <span className="font-bold">
                              {
                                registration.traineeName
                              }
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="space-y-1">
                            <div dir="ltr">
                              {
                                registration.email
                              }
                            </div>

                            <div dir="ltr">
                              {
                                registration.phone
                              }
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-bold">
                          {
                            registration.courseName
                          }
                        </td>

                        <td className="px-5 py-4">
                          <TrainingTypeBadge
                            value={
                              registration.trainingType
                            }
                          />
                        </td>

                        <td className="px-5 py-4">
                          {
                            registration.registrationDate
                          }
                        </td>

                        <td className="px-5 py-4">
                          <PaymentStatusBadge
                            value={
                              registration.paymentStatus
                            }
                          />
                        </td>

                        <td className="px-5 py-4 font-bold">
                          {registration.amount ===
                          0
                            ? "—"
                            : `${registration.amount} ر.س`}
                        </td>

                        <td className="px-5 py-4">
                          <RegistrationStatus
                            value={
                              registration.status
                            }
                          />
                        </td>

                        <td className="px-5 py-4">
                          <Link
                            href={`/trainer/registrations/${registration.id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#cfe0dc] px-3 py-2 font-bold"
                          >
                            <Eye
                              size={15}
                            />

                            فتح التسجيل
                          </Link>
                        </td>
                      </tr>
                    )
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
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
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-sm text-[#4a6470]">
          {title}
        </span>

        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
          {icon}
        </span>
      </div>

      <div className="text-3xl font-bold">
        {value}
      </div>
    </div>
  );
}

function RegistrationStatus({
  value,
}: {
  value: string;
}) {
  let className =
    "bg-[#e6efed] text-[#666]";

  if (value === "مؤكد") {
    className =
      "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (
    value ===
    "بانتظار التأكيد"
  ) {
    className =
      "bg-[#e3efec] text-[#2a6670]";
  }

  if (value === "ملغي") {
    className =
      "bg-[#fdecec] text-[#b94a4a]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function PaymentStatusBadge({
  value,
}: {
  value: string;
}) {
  let className =
    "bg-[#e6efed] text-[#666]";

  if (value === "مسدد") {
    className =
      "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (
    value ===
    "الإيصال مرفوع"
  ) {
    className =
      "bg-[#e3efec] text-[#2a6670]";
  }

  if (value === "مجاني") {
    className =
      "bg-[#edf3fb] text-[#496d9b]";
  }

  if (value === "مرفوض") {
    className =
      "bg-[#fdecec] text-[#b94a4a]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function TrainingTypeBadge({
  value,
}: {
  value:
    ViewRegistration["trainingType"];
}) {
  let icon =
    <Laptop2 size={13} />;

  if (
    value ===
    "عن بُعد مباشر"
  ) {
    icon =
      <Video size={13} />;
  }

  if (
    value ===
    "حضوري مباشر"
  ) {
    icon =
      <Users size={13} />;
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[#e3efec] px-3 py-1 text-xs font-bold text-[#2a6670]">
      {icon}

      {value}
    </span>
  );
}

function MobileInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#f2f7f6] p-3">
      <div className="mb-1 flex items-center gap-2 text-xs text-[#4a6470]">
        <span className="text-[#2a6670]">
          {icon}
        </span>

        {label}
      </div>

      <p className="break-all text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#cfe0dc] bg-white px-5 py-12 text-center shadow-sm">
      <XCircle
        size={34}
        className="mx-auto text-[#c7b7a1]"
      />

      <h3 className="mt-4 font-bold">
        لا توجد تسجيلات
      </h3>

      <p className="mt-2 text-sm text-[#4a6470]">
        لا توجد نتائج مطابقة
        لخيارات البحث الحالية.
      </p>
    </div>
  );
}
