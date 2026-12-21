"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DoorOpen,
  History,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  UsersRound,
} from "lucide-react";

import {
  useParams,
} from "next/navigation";

type Course = {
  id: string;
  title: string;
};

type CourseGroup = {
  id: string;
  course_id: string;
  group_number: number;
  name: string;
  status:
    | "draft"
    | "open"
    | "closed"
    | "completed"
    | string;
  registration_open: boolean;
  start_at: string | null;
  end_at: string | null;
  seats: number | null;
  is_visible: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type Registration = {
  id: string;
  group_id: string | null;
};

type NewGroupForm = {
  name: string;
  start_at: string;
  end_at: string;
  seats: string;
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

function statusLabel(
  value: string
) {
  if (
    value === "open"
  ) {
    return "التسجيل مفتوح";
  }

  if (
    value === "closed"
  ) {
    return "التسجيل مغلق";
  }

  if (
    value === "completed"
  ) {
    return "منتهية";
  }

  return "تجهيز";
}

export default function CourseGroupsPage() {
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
    useState<
      CourseGroup[]
    >([]);

  const [
    registrations,
    setRegistrations,
  ] =
    useState<
      Registration[]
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
    creating,
    setCreating,
  ] =
    useState(false);

  const [
    closingId,
    setClosingId,
  ] =
    useState<string | null>(
      null
    );

  const [
    showNewGroup,
    setShowNewGroup,
  ] =
    useState(false);

  const [
    error,
    setError,
  ] =
    useState("");

  const [
    success,
    setSuccess,
  ] =
    useState("");

  const [
    form,
    setForm,
  ] =
    useState<NewGroupForm>({
      name: "",
      start_at: "",
      end_at: "",
      seats: "",
    });

  const currentGroup =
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
    }, [groups]);

  const previousGroups =
    useMemo(() => {
      return groups.filter(
        (group) =>
          !(
            group.status ===
              "open" &&
            group.registration_open
          )
      );
    }, [groups]);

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
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
              courseId
            )}&select=id,title&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_groups?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=*&order=group_number.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,group_id`,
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

      const groupData:
        CourseGroup[] =
        await groupsResponse.json();

      setGroups(
        groupData
      );

      if (
        registrationsResponse.ok
      ) {
        const registrationData:
          Registration[] =
          await registrationsResponse.json();

        setRegistrations(
          registrationData
        );
      } else {
        setRegistrations(
          []
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل الصفحة."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function getRegistrationCount(
    groupId: string
  ) {
    return registrations.filter(
      (item) =>
        item.group_id ===
        groupId
    ).length;
  }

  async function closeRegistration(
    groupId: string
  ) {
    const confirmed =
      window.confirm(
        "هل تريدين إغلاق التسجيل في هذه المجموعة؟ يمكن لاحقًا فتح مجموعة جديدة لنفس البرنامج."
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");
    setClosingId(
      groupId
    );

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
        "انتهت جلسة الدخول."
      );

      setClosingId(
        null
      );

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/close_course_group_registration`,
          {
            method:
              "POST",

            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,

              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                p_group_id:
                  groupId,
              }),
          }
        );

      const result =
        await response
          .json()
          .catch(
            () =>
              null
          );

      if (
        !response.ok
      ) {
        throw new Error(
          result?.message ||
            "تعذر إغلاق التسجيل."
        );
      }

      setSuccess(
        "تم إغلاق التسجيل في المجموعة بنجاح."
      );

      await loadPage(
        true
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء إغلاق التسجيل."
      );
    } finally {
      setClosingId(
        null
      );
    }
  }

  async function createGroup() {
    setError("");
    setSuccess("");

    if (
      form.start_at &&
      form.end_at &&
      new Date(
        form.end_at
      ) <
        new Date(
          form.start_at
        )
    ) {
      setError(
        "تاريخ نهاية المجموعة يجب أن يكون بعد تاريخ البداية."
      );

      return;
    }

    const seats =
      form.seats.trim()
        ? Number(
            form.seats
          )
        : null;

    if (
      seats !== null &&
      (
        Number.isNaN(
          seats
        ) ||
        seats < 1
      )
    ) {
      setError(
        "عدد المقاعد يجب أن يكون 1 أو أكثر."
      );

      return;
    }

    setCreating(true);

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
        "انتهت جلسة الدخول."
      );

      setCreating(false);
      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/create_new_course_group`,
          {
            method:
              "POST",

            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,

              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                p_course_id:
                  courseId,

                p_name:
                  form.name.trim() ||
                  null,

                p_start_at:
                  form.start_at
                    ? new Date(
                        form.start_at
                      ).toISOString()
                    : null,

                p_end_at:
                  form.end_at
                    ? new Date(
                        form.end_at
                      ).toISOString()
                    : null,

                p_seats:
                  seats,
              }),
          }
        );

      const result =
        await response
          .json()
          .catch(
            () =>
              null
          );

      if (
        !response.ok
      ) {
        throw new Error(
          result?.message ||
            "تعذر فتح المجموعة الجديدة."
        );
      }

      setSuccess(
        "تم فتح مجموعة جديدة بنجاح، وتم إغلاق التسجيل في المجموعة السابقة."
      );

      setForm({
        name: "",
        start_at: "",
        end_at: "",
        seats: "",
      });

      setShowNewGroup(
        false
      );

      await loadPage(
        true
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء فتح المجموعة الجديدة."
      );
    } finally {
      setCreating(false);
    }
  }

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
            جاري تحميل المجموعات...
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
      <div className="mx-auto max-w-[1350px] px-4 py-7 sm:px-6 lg:px-10">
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
              إدارة مجموعات البرنامج
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              {course?.title ||
                "المجموعات"}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#4a6470]">
              أغلقي التسجيل في المجموعة الحالية، وافتحي مجموعة جديدة لنفس البرنامج عند الحاجة، مع الاحتفاظ بكل تسجيلات المجموعات السابقة.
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

            تحديث
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold leading-7 text-green-700">
            <CheckCircle2
              size={20}
              className="mt-1 shrink-0"
            />

            {success}
          </div>
        )}

        {/* المجموعة الحالية */}
        <section className="mb-7">
          <div className="mb-4 flex items-center gap-2">
            <DoorOpen
              size={20}
              className="text-[#2a6670]"
            />

            <h2 className="text-xl font-bold">
              المجموعة الحالية
            </h2>
          </div>

          {currentGroup ? (
            <CurrentGroupCard
              group={
                currentGroup
              }
              registrationsCount={getRegistrationCount(
                currentGroup.id
              )}
              closing={
                closingId ===
                currentGroup.id
              }
              onClose={() =>
                closeRegistration(
                  currentGroup.id
                )
              }
            />
          ) : (
            <div className="rounded-3xl border border-dashed border-[#cfe0dc] bg-white p-8 text-center shadow-sm">
              <Lock
                size={42}
                className="mx-auto text-[#2a6670]"
              />

              <h3 className="mt-4 text-xl font-bold">
                لا توجد مجموعة مفتوحة للتسجيل
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#4a6470]">
                يمكنك فتح مجموعة جديدة لنفس البرنامج دون إنشاء برنامج جديد.
              </p>
            </div>
          )}
        </section>

        {/* فتح مجموعة جديدة */}
        <section className="mb-8">
          {!showNewGroup ? (
            <button
              type="button"
              onClick={() =>
                setShowNewGroup(
                  true
                )
              }
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#1d3540] px-5 py-4 font-bold text-white shadow-sm sm:w-auto"
            >
              <Plus
                size={19}
              />

              فتح مجموعة جديدة
            </button>
          ) : (
            <div className="rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    فتح مجموعة جديدة
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-[#4a6470]">
                    عند إنشاء المجموعة الجديدة سيُغلق التسجيل تلقائيًا في أي مجموعة مفتوحة سابقة لهذا البرنامج.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setShowNewGroup(
                      false
                    )
                  }
                  className="rounded-xl border border-[#cfe0dc] px-4 py-2 text-sm font-bold"
                >
                  إلغاء
                </button>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Field
                  label="اسم المجموعة"
                >
                  <input
                    value={
                      form.name
                    }
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          name:
                            event.target
                              .value,
                        })
                      )
                    }
                    placeholder="مثال: المجموعة المسائية"
                    className="input-style"
                  />

                  <p className="mt-2 text-xs leading-6 text-[#4a6470]">
                    إذا تركته فارغًا سيضع النظام اسمًا تلقائيًا مثل: المجموعة 2.
                  </p>
                </Field>

                <Field
                  label="عدد المقاعد"
                >
                  <input
                    type="number"
                    min="1"
                    value={
                      form.seats
                    }
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          seats:
                            event.target
                              .value,
                        })
                      )
                    }
                    placeholder="مثال: 50"
                    className="input-style"
                  />
                </Field>

                <Field
                  label="تاريخ ووقت البداية"
                >
                  <input
                    type="datetime-local"
                    value={
                      form.start_at
                    }
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          start_at:
                            event.target
                              .value,
                        })
                      )
                    }
                    className="input-style"
                  />
                </Field>

                <Field
                  label="تاريخ ووقت النهاية"
                >
                  <input
                    type="datetime-local"
                    value={
                      form.end_at
                    }
                    onChange={(
                      event
                    ) =>
                      setForm(
                        (
                          current
                        ) => ({
                          ...current,
                          end_at:
                            event.target
                              .value,
                        })
                      )
                    }
                    className="input-style"
                  />
                </Field>
              </div>

              <button
                type="button"
                onClick={
                  createGroup
                }
                disabled={
                  creating
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d3540] px-5 py-4 font-bold text-white disabled:opacity-50 sm:w-auto"
              >
                {creating ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />

                    جاري فتح المجموعة...
                  </>
                ) : (
                  <>
                    <DoorOpen
                      size={18}
                    />

                    فتح المجموعة الجديدة
                  </>
                )}
              </button>
            </div>
          )}
        </section>

        {/* المجموعات السابقة */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <History
              size={20}
              className="text-[#2a6670]"
            />

            <h2 className="text-xl font-bold">
              المجموعات السابقة
            </h2>
          </div>

          {previousGroups.length ===
          0 ? (
            <div className="rounded-2xl border border-[#cfe0dc] bg-white p-6 text-center text-sm text-[#4a6470] shadow-sm">
              لا توجد مجموعات سابقة حتى الآن.
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {previousGroups.map(
                (
                  group
                ) => (
                  <PreviousGroupCard
                    key={
                      group.id
                    }
                    group={
                      group
                    }
                    registrationsCount={getRegistrationCount(
                      group.id
                    )}
                  />
                )
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function CurrentGroupCard({
  group,
  registrationsCount,
  closing,
  onClose,
}: {
  group: CourseGroup;
  registrationsCount: number;
  closing: boolean;
  onClose: () => void;
}) {
  return (
    <div className="rounded-3xl border border-green-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
              التسجيل مفتوح
            </span>

            <span className="rounded-full bg-[#e6efed] px-3 py-1 text-xs font-bold text-[#2a6670]">
              المجموعة رقم{" "}
              {group.group_number}
            </span>
          </div>

          <h3 className="mt-3 text-xl font-bold sm:text-2xl">
            {group.name}
          </h3>
        </div>

        <button
          type="button"
          onClick={
            onClose
          }
          disabled={
            closing
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700 disabled:opacity-50"
        >
          {closing ? (
            <Loader2
              size={17}
              className="animate-spin"
            />
          ) : (
            <Lock
              size={17}
            />
          )}

          إغلاق التسجيل
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InfoBox
          icon={
            <UsersRound
              size={18}
            />
          }
          label="عدد المسجلين"
          value={String(
            registrationsCount
          )}
        />

        <InfoBox
          icon={
            <CalendarDays
              size={18}
            />
          }
          label="بداية المجموعة"
          value={formatDate(
            group.start_at
          )}
        />

        <InfoBox
          icon={
            <CalendarDays
              size={18}
            />
          }
          label="نهاية المجموعة"
          value={formatDate(
            group.end_at
          )}
        />

        <InfoBox
          icon={
            <UsersRound
              size={18}
            />
          }
          label="المقاعد"
          value={
            group.seats
              ? String(
                  group.seats
                )
              : "غير محدد"
          }
        />
      </div>
    </div>
  );
}

function PreviousGroupCard({
  group,
  registrationsCount,
}: {
  group: CourseGroup;
  registrationsCount: number;
}) {
  return (
    <article className="rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              group.status ===
              "completed"
                ? "bg-blue-50 text-blue-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {statusLabel(
              group.status
            )}
          </span>

          <h3 className="mt-3 text-lg font-bold">
            {group.name}
          </h3>

          <p className="mt-1 text-xs text-[#4a6470]">
            المجموعة رقم{" "}
            {group.group_number}
          </p>
        </div>

        <div className="rounded-xl bg-[#f2f7f6] px-4 py-3 text-center">
          <p className="text-xs text-[#4a6470]">
            المسجلون
          </p>

          <p className="mt-1 text-xl font-bold">
            {
              registrationsCount
            }
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <InfoBox
          icon={
            <CalendarDays
              size={17}
            />
          }
          label="البداية"
          value={formatDate(
            group.start_at
          )}
        />

        <InfoBox
          icon={
            <CalendarDays
              size={17}
            />
          }
          label="النهاية"
          value={formatDate(
            group.end_at
          )}
        />
      </div>
    </article>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">
        {label}
      </label>

      {children}
    </div>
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
    <div className="rounded-xl bg-[#f2f7f6] p-4">
      <div className="flex items-center gap-2 text-xs text-[#4a6470]">
        {icon}

        {label}
      </div>

      <p className="mt-2 text-sm font-bold">
        {value}
      </p>
    </div>
  );
}
