"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Loader2,
  PackageCheck,
  RefreshCw,
  UsersRound,
} from "lucide-react";

import {
  useParams,
} from "next/navigation";

type Course = {
  id: string;
  title: string;
  training_type: string | null;
};

type CourseGroup = {
  id: string;
  course_id: string;
  group_number: number;
  name: string;
  status: string;
  registration_open: boolean;
  start_at: string | null;
  end_at: string | null;
};

type CoursePackage = {
  id: string;
  course_id: string;
  name: string;
  price: number;
  includes_certificate: boolean;
  includes_materials: boolean;
  includes_recordings: boolean;
  is_active: boolean;
  sort_order: number | null;
};

type Registration = {
  id: string;
  trainee_id: string;
  course_id: string;
  group_id: string | null;
  package_id: string | null;
  status: string;
  payment_status: string | null;
  amount_due: number | null;
  created_at: string | null;
};

type Profile = {
  id: string;
  full_name: string | null;
  national_id: string | null;
  phone: string | null;
  email: string | null;
  birth_date: string | null;
  gender: string | null;
  qualification: string | null;
  employer: string | null;
  training_record_number: string | null;
};

type ExportRow = {
  registration: Registration;
  profile: Profile | null;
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
    return "";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return value;
  }
}

function formatDateTime(
  value: string | null
) {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return value;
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

  return value || "";
}

function safeFileName(
  value: string
) {
  return value
    .replace(
      /[\\/:*?"<>|]/g,
      "-"
    )
    .replace(
      /\s+/g,
      " "
    )
    .trim();
}

function escapeHtml(
  value:
    | string
    | number
    | null
    | undefined
) {
  return String(
    value ?? ""
  )
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    )
    .replace(
      /"/g,
      "&quot;"
    );
}

export default function CourseExportsPage() {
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
    packages,
    setPackages,
  ] =
    useState<
      CoursePackage[]
    >([]);

  const [
    registrations,
    setRegistrations,
  ] =
    useState<
      Registration[]
    >([]);

  const [
    profiles,
    setProfiles,
  ] =
    useState<Profile[]>(
      []
    );

  const [
    selectedGroupId,
    setSelectedGroupId,
  ] =
    useState("");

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
    exportingId,
    setExportingId,
  ] =
    useState<string | null>(
      null
    );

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
        packagesResponse,
        registrationsResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
              courseId
            )}&select=id,title,training_type&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_groups?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,course_id,group_number,name,status,registration_open,start_at,end_at&order=group_number.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_packages?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,course_id,name,price,includes_certificate,includes_materials,includes_recordings,is_active,sort_order&order=sort_order.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,trainee_id,course_id,group_id,package_id,status,payment_status,amount_due,created_at&order=created_at.desc`,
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
        !groupsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل المجموعات."
        );
      }

      const groupsData:
        CourseGroup[] =
        await groupsResponse.json();

      setGroups(
        groupsData
      );

      if (
        groupsData.length >
        0 &&
        !selectedGroupId
      ) {
        setSelectedGroupId(
          groupsData[0].id
        );
      }

      if (
        !packagesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل الباقات."
        );
      }

      const packagesData:
        CoursePackage[] =
        await packagesResponse.json();

      setPackages(
        packagesData
      );

      if (
        !registrationsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل التسجيلات."
        );
      }

      const registrationsData:
        Registration[] =
        await registrationsResponse.json();

      setRegistrations(
        registrationsData
      );

      const traineeIds =
        Array.from(
          new Set(
            registrationsData
              .map(
                (item) =>
                  item.trainee_id
              )
              .filter(Boolean)
          )
        );

      if (
        traineeIds.length ===
        0
      ) {
        setProfiles(
          []
        );

        return;
      }

      const idsFilter =
        traineeIds
          .map(
            (id) =>
              `"${id}"`
          )
          .join(",");

      const profilesResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=in.(${encodeURIComponent(
            idsFilter
          )})&select=id,full_name,national_id,phone,email,birth_date,gender,qualification,employer,training_record_number`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        !profilesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات المتدربين."
        );
      }

      const profilesData:
        Profile[] =
        await profilesResponse.json();

      setProfiles(
        profilesData
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل بيانات التصدير."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const selectedGroup =
    useMemo(() => {
      return (
        groups.find(
          (group) =>
            group.id ===
            selectedGroupId
        ) ||
        null
      );
    }, [
      groups,
      selectedGroupId,
    ]);

  function getRowsForPackage(
    packageItem:
      CoursePackage
  ): ExportRow[] {
    return registrations
      .filter(
        (registration) => {
          if (
            registration.group_id !==
            selectedGroupId
          ) {
            return false;
          }

          if (
            registration.package_id !==
            packageItem.id
          ) {
            return false;
          }

          /*
            نصدّر فقط التسجيلات الفعلية.

            المدفوع:
            approved + paid

            المجاني:
            النظام أيضًا يسجله
            approved + paid
            بمبلغ صفر.
          */
          return (
            registration.status ===
              "approved" &&
            registration.payment_status ===
              "paid"
          );
        }
      )
      .map(
        (registration) => ({
          registration,

          profile:
            profiles.find(
              (profile) =>
                profile.id ===
                registration.trainee_id
            ) ||
            null,
        })
      );
  }

  const groupRegistrationCount =
    useMemo(() => {
      return registrations.filter(
        (item) =>
          item.group_id ===
            selectedGroupId &&
          item.status ===
            "approved" &&
          item.payment_status ===
            "paid"
      ).length;
    }, [
      registrations,
      selectedGroupId,
    ]);

  function downloadExcel(
    packageItem:
      CoursePackage
  ) {
    if (
      !course ||
      !selectedGroup
    ) {
      return;
    }

    const rows =
      getRowsForPackage(
        packageItem
      );

    if (
      rows.length === 0
    ) {
      setError(
        "لا يوجد متدربون معتمدون في هذه الباقة والمجموعة."
      );

      return;
    }

    setError("");
    setExportingId(
      packageItem.id
    );

    try {
      /*
        ملف Excel متوافق مع Microsoft Excel
        دون مكتبات خارجية.
      */
      const tableRows =
        rows
          .map(
            (
              item,
              index
            ) => {
              const profile =
                item.profile;

              const registration =
                item.registration;

              return `
                <tr>
                  <td>${index + 1}</td>
                  <td>${escapeHtml(
                    profile?.full_name
                  )}</td>
                  <td style="mso-number-format:'\\@';">${escapeHtml(
                    profile?.national_id
                  )}</td>
                  <td style="mso-number-format:'\\@';">${escapeHtml(
                    profile?.phone
                  )}</td>
                  <td>${escapeHtml(
                    profile?.email
                  )}</td>
                  <td>${escapeHtml(
                    formatDate(
                      profile?.birth_date ||
                        null
                    )
                  )}</td>
                  <td>${escapeHtml(
                    profile?.gender
                  )}</td>
                  <td>${escapeHtml(
                    profile?.qualification
                  )}</td>
                  <td>${escapeHtml(
                    profile?.employer
                  )}</td>
                  <td style="mso-number-format:'\\@';">${escapeHtml(
                    profile?.training_record_number
                  )}</td>
                  <td>${escapeHtml(
                    course.title
                  )}</td>
                  <td>${escapeHtml(
                    trainingTypeLabel(
                      course.training_type
                    )
                  )}</td>
                  <td>${escapeHtml(
                    selectedGroup.name
                  )}</td>
                  <td>${escapeHtml(
                    packageItem.name
                  )}</td>
                  <td>${escapeHtml(
                    packageItem.price
                  )}</td>
                  <td>${packageItem.includes_certificate
                    ? "نعم"
                    : "لا"}</td>
                  <td>${packageItem.includes_materials
                    ? "نعم"
                    : "لا"}</td>
                  <td>${packageItem.includes_recordings
                    ? "نعم"
                    : "لا"}</td>
                  <td>${escapeHtml(
                    formatDateTime(
                      registration.created_at
                    )
                  )}</td>
                </tr>
              `;
            }
          )
          .join("");

      const html = `
        <!DOCTYPE html>
        <html
          xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40"
          dir="rtl"
        >
          <head>
            <meta charset="UTF-8" />

            <style>
              body {
                font-family: Arial, sans-serif;
                direction: rtl;
              }

              table {
                border-collapse: collapse;
                width: 100%;
              }

              th,
              td {
                border: 1px solid #b8b8b8;
                padding: 7px;
                text-align: right;
                vertical-align: middle;
              }

              th {
                background: #102f4c;
                color: #ffffff;
                font-weight: bold;
              }

              .title {
                background: #f2e7d5;
                color: #102f4c;
                font-size: 16px;
                font-weight: bold;
              }

              .info {
                background: #faf8f4;
                color: #102f4c;
                font-weight: bold;
              }
            </style>
          </head>

          <body>
            <table>
              <tr>
                <td
                  colspan="19"
                  class="title"
                >
                  كشف المسجلين - ${escapeHtml(
                    course.title
                  )}
                </td>
              </tr>

              <tr>
                <td
                  colspan="2"
                  class="info"
                >
                  المجموعة
                </td>

                <td
                  colspan="4"
                >
                  ${escapeHtml(
                    selectedGroup.name
                  )}
                </td>

                <td
                  colspan="2"
                  class="info"
                >
                  الباقة
                </td>

                <td
                  colspan="4"
                >
                  ${escapeHtml(
                    packageItem.name
                  )}
                </td>

                <td
                  colspan="2"
                  class="info"
                >
                  السعر
                </td>

                <td
                  colspan="5"
                >
                  ${escapeHtml(
                    packageItem.price
                  )} ريال
                </td>
              </tr>

              <tr>
                <th>م</th>
                <th>الاسم</th>
                <th>رقم الهوية</th>
                <th>الجوال</th>
                <th>البريد الإلكتروني</th>
                <th>تاريخ الميلاد</th>
                <th>النوع</th>
                <th>المؤهل</th>
                <th>جهة العمل</th>
                <th>رقم السجل التدريبي</th>
                <th>اسم البرنامج</th>
                <th>نوع التدريب</th>
                <th>المجموعة</th>
                <th>الباقة</th>
                <th>السعر</th>
                <th>تشمل شهادة</th>
                <th>تشمل حقيبة</th>
                <th>تشمل تسجيلات</th>
                <th>تاريخ التسجيل</th>
              </tr>

              ${tableRows}
            </table>
          </body>
        </html>
      `;

      const blob =
        new Blob(
          [
            "\ufeff",
            html,
          ],
          {
            type:
              "application/vnd.ms-excel;charset=utf-8",
          }
        );

      const url =
        URL.createObjectURL(
          blob
        );

      const link =
        document.createElement(
          "a"
        );

      const fileName =
        safeFileName(
          `${course.title} - ${selectedGroup.name} - ${packageItem.name}`
        );

      link.href =
        url;

      link.download =
        `${fileName}.xls`;

      document.body.appendChild(
        link
      );

      link.click();

      document.body.removeChild(
        link
      );

      URL.revokeObjectURL(
        url
      );
    } finally {
      setExportingId(
        null
      );
    }
  }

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
            جاري تحميل بيانات المسجلين...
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
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى لوحة المدربة
            </Link>

            <p className="text-sm font-bold text-[#b88739]">
              تصدير بيانات المسجلين
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              {course?.title ||
                "البرنامج"}
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#758397]">
              اختاري المجموعة، ثم حمّلي ملف Excel مستقل لكل باقة. لن تختلط بيانات الباقات أو المجموعات مع بعضها.
            </p>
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

            تحديث البيانات
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {/* اختيار المجموعة */}
        <section className="mb-7 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
              <UsersRound
                size={21}
              />
            </div>

            <div>
              <h2 className="font-bold">
                اختر المجموعة
              </h2>

              <p className="mt-1 text-xs text-[#758397]">
                كل مجموعة لها كشف مستقل.
              </p>
            </div>
          </div>

          {groups.length ===
          0 ? (
            <div className="mt-5 rounded-xl bg-[#fff8ed] p-4 text-sm font-bold text-[#9d6d2a]">
              لا توجد مجموعات لهذا البرنامج.
            </div>
          ) : (
            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {groups.map(
                (
                  group
                ) => {
                  const selected =
                    group.id ===
                    selectedGroupId;

                  const count =
                    registrations.filter(
                      (item) =>
                        item.group_id ===
                          group.id &&
                        item.status ===
                          "approved" &&
                        item.payment_status ===
                          "paid"
                    ).length;

                  return (
                    <button
                      key={
                        group.id
                      }
                      type="button"
                      onClick={() => {
                        setSelectedGroupId(
                          group.id
                        );

                        setError(
                          ""
                        );
                      }}
                      className={`rounded-2xl border p-4 text-right transition ${
                        selected
                          ? "border-[#b88739] bg-[#fffaf2]"
                          : "border-[#eee3d3] bg-white hover:border-[#d8c099]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold">
                            {
                              group.name
                            }
                          </p>

                          <p className="mt-1 text-xs text-[#758397]">
                            المجموعة رقم{" "}
                            {
                              group.group_number
                            }
                          </p>
                        </div>

                        {selected && (
                          <CheckCircle2
                            size={20}
                            className="text-[#b88739]"
                          />
                        )}
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-sm">
                        <UsersRound
                          size={16}
                          className="text-[#b88739]"
                        />

                        <span className="font-bold">
                          {count}
                        </span>

                        <span className="text-[#758397]">
                          مسجل
                        </span>
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          )}
        </section>

        {/* ملخص المجموعة */}
        {selectedGroup && (
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              label="المجموعة"
              value={
                selectedGroup.name
              }
            />

            <StatCard
              label="إجمالي المسجلين المعتمدين"
              value={String(
                groupRegistrationCount
              )}
            />

            <StatCard
              label="عدد الباقات"
              value={String(
                packages.length
              )}
            />
          </div>
        )}

        {/* الباقات */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <PackageCheck
              size={21}
              className="text-[#b88739]"
            />

            <h2 className="text-xl font-bold">
              الباقات
            </h2>
          </div>

          {!selectedGroup ? (
            <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-9 text-center">
              <UsersRound
                size={42}
                className="mx-auto text-[#b88739]"
              />

              <p className="mt-4 font-bold">
                اختاري مجموعة أولًا
              </p>
            </div>
          ) : packages.length ===
            0 ? (
            <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-9 text-center">
              <PackageCheck
                size={42}
                className="mx-auto text-[#b88739]"
              />

              <p className="mt-4 font-bold">
                لا توجد باقات لهذا البرنامج.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
              {packages.map(
                (
                  packageItem
                ) => {
                  const rows =
                    getRowsForPackage(
                      packageItem
                    );

                  return (
                    <article
                      key={
                        packageItem.id
                      }
                      className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-lg font-bold">
                            {
                              packageItem.name
                            }
                          </p>

                          <p className="mt-2 text-2xl font-bold text-[#a8752e]">
                            {Number(
                              packageItem.price
                            ) === 0
                              ? "مجانية"
                              : `${Number(
                                  packageItem.price
                                ).toLocaleString(
                                  "ar-SA"
                                )} ر.س`}
                          </p>
                        </div>

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                          <FileSpreadsheet
                            size={21}
                          />
                        </div>
                      </div>

                      <div className="mt-5 rounded-2xl bg-[#faf8f4] p-4">
                        <p className="text-xs text-[#758397]">
                          عدد المسجلين
                        </p>

                        <div className="mt-1 flex items-end gap-2">
                          <p className="text-3xl font-bold">
                            {
                              rows.length
                            }
                          </p>

                          <p className="pb-1 text-sm text-[#758397]">
                            متدرب
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2 text-sm">
                        <FeatureRow
                          label="الشهادة"
                          enabled={
                            packageItem.includes_certificate
                          }
                        />

                        <FeatureRow
                          label="الحقيبة"
                          enabled={
                            packageItem.includes_materials
                          }
                        />

                        <FeatureRow
                          label="التسجيلات"
                          enabled={
                            packageItem.includes_recordings
                          }
                        />
                      </div>

                      <button
                        type="button"
                        disabled={
                          rows.length ===
                            0 ||
                          exportingId ===
                            packageItem.id
                        }
                        onClick={() =>
                          downloadExcel(
                            packageItem
                          )
                        }
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3.5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {exportingId ===
                        packageItem.id ? (
                          <Loader2
                            size={18}
                            className="animate-spin"
                          />
                        ) : (
                          <Download
                            size={18}
                          />
                        )}

                        تحميل Excel
                      </button>
                    </article>
                  );
                }
              )}
            </div>
          )}
        </section>

        <div className="mt-8 rounded-2xl border border-[#eadfce] bg-[#fffaf2] p-5">
          <div className="flex items-start gap-3">
            <GraduationCap
              size={21}
              className="mt-1 shrink-0 text-[#b88739]"
            />

            <div>
              <p className="font-bold">
                محتوى ملف Excel
              </p>

              <p className="mt-2 text-sm leading-7 text-[#758397]">
                يحتوي الملف على الاسم، رقم الهوية، الجوال، البريد الإلكتروني، تاريخ الميلاد، النوع، المؤهل، جهة العمل، رقم السجل التدريبي، اسم البرنامج، نوع التدريب، المجموعة، الباقة، السعر، وما إذا كانت الباقة تشمل الشهادة والحقيبة والتسجيلات، بالإضافة إلى تاريخ التسجيل.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function FeatureRow({
  label,
  enabled,
}: {
  label: string;
  enabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-[#faf8f4] px-3 py-2.5">
      <span>
        {label}
      </span>

      <span
        className={`text-xs font-bold ${
          enabled
            ? "text-green-700"
            : "text-[#9aa3af]"
        }`}
      >
        {enabled
          ? "مشمولة"
          : "غير مشمولة"}
      </span>
    </div>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <p className="text-xs text-[#758397]">
        {label}
      </p>

      <p className="mt-2 text-xl font-bold">
        {value}
      </p>
    </div>
  );
}
