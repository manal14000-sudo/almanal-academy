"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Gift,
  Loader2,
  RefreshCw,
  Sparkles,
  Ticket,
  Trophy,
  UsersRound,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

type Course = {
  id: string;
  title: string;
};

type CourseGroup = {
  id: string;
  course_id: string;
  group_number: number;
  name: string;
  status: string;
  registration_open: boolean;
};

type RewardDraw = {
  id: string;
  title: string;
  course_id: string | null;
  participant_source:
    | "all_registered"
    | "points_eligible";
  winners_count: number;
  total_eligible: number;
  prize_name: string | null;
  prize_amount: number | null;
  prize_unit: string | null;
  prize_notes: string | null;
  minimum_points: number;
  status:
    | "draft"
    | "ready"
    | "completed"
    | "cancelled";
  drawn_at: string | null;
  created_at: string;
};

type RewardDrawGroup = {
  id: string;
  draw_id: string;
  group_id: string;
};

type Winner = {
  draw_id: string;
  winner_trainee_id: string;
  winner_training_record_number: string;
  points_at_entry: number;
  prize_name: string | null;
  prize_amount: number | null;
  prize_unit: string | null;
  drawn_at: string;
};

type LoyaltySettings = {
  reward_threshold: number;
};

type DrawForm = {
  title: string;
  courseId: string;
  participantSource:
    | "all_registered"
    | "points_eligible";
  winnersCount: string;
  minimumPoints: string;
  prizeName: string;
  prizeAmount: string;
  prizeUnit: string;
  prizeNotes: string;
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

function formatDateTime(
  value: string | null
) {
  if (!value) {
    return "—";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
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

function sourceLabel(
  value: string
) {
  return value ===
    "all_registered"
    ? "جميع المسجلين"
    : "المؤهلون بالنقاط";
}

export default function RewardDrawsPage() {
  const [
    courses,
    setCourses,
  ] =
    useState<Course[]>([]);

  const [
    groups,
    setGroups,
  ] =
    useState<
      CourseGroup[]
    >([]);

  const [
    draws,
    setDraws,
  ] =
    useState<
      RewardDraw[]
    >([]);

  const [
    drawGroups,
    setDrawGroups,
  ] =
    useState<
      RewardDrawGroup[]
    >([]);

  const [
    rewardThreshold,
    setRewardThreshold,
  ] =
    useState(200);

  const [
    selectedGroupIds,
    setSelectedGroupIds,
  ] =
    useState<string[]>(
      []
    );

  const [
    participantCount,
    setParticipantCount,
  ] =
    useState(0);

  const [
    loadingCount,
    setLoadingCount,
  ] =
    useState(false);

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
    runningId,
    setRunningId,
  ] =
    useState<string | null>(
      null
    );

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
    winners,
    setWinners,
  ] =
    useState<Winner[]>([]);

  const [
    showWinnerScreen,
    setShowWinnerScreen,
  ] =
    useState(false);

  const [
    form,
    setForm,
  ] =
    useState<DrawForm>({
      title: "",
      courseId: "",
      participantSource:
        "all_registered",
      winnersCount: "1",
      minimumPoints: "",
      prizeName: "",
      prizeAmount: "",
      prizeUnit: "ريال",
      prizeNotes: "",
    });

  useEffect(() => {
    loadPage();
  }, []);

  useEffect(() => {
    if (
      !form.courseId ||
      selectedGroupIds.length ===
        0
    ) {
      setParticipantCount(
        0
      );

      return;
    }

    const timer =
      window.setTimeout(
        () => {
          previewCount();
        },
        350
      );

    return () =>
      window.clearTimeout(
        timer
      );
  }, [
    form.courseId,
    form.participantSource,
    form.minimumPoints,
    selectedGroupIds,
  ]);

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
        coursesResponse,
        groupsResponse,
        drawsResponse,
        drawGroupsResponse,
        settingsResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/courses?select=id,title&order=created_at.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_groups?select=id,course_id,group_number,name,status,registration_open&order=group_number.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/reward_draws?select=*&order=created_at.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/reward_draw_groups?select=id,draw_id,group_id`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/loyalty_settings?select=reward_threshold&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (
        !coursesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل البرامج."
        );
      }

      if (
        !groupsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل المجموعات."
        );
      }

      if (
        !drawsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل السحوبات."
        );
      }

      setCourses(
        await coursesResponse.json()
      );

      setGroups(
        await groupsResponse.json()
      );

      setDraws(
        await drawsResponse.json()
      );

      if (
        drawGroupsResponse.ok
      ) {
        setDrawGroups(
          await drawGroupsResponse.json()
        );
      }

      if (
        settingsResponse.ok
      ) {
        const data:
          LoyaltySettings[] =
          await settingsResponse.json();

        if (
          data.length
        ) {
          setRewardThreshold(
            data[0]
              .reward_threshold
          );
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل السحوبات."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const availableGroups =
    useMemo(() => {
      if (
        !form.courseId
      ) {
        return [];
      }

      return groups.filter(
        (group) =>
          group.course_id ===
          form.courseId
      );
    }, [
      groups,
      form.courseId,
    ]);

  function selectCourse(
    courseId: string
  ) {
    setForm(
      (current) => ({
        ...current,
        courseId,
      })
    );

    setSelectedGroupIds(
      []
    );

    setParticipantCount(
      0
    );

    setError("");
  }

  function toggleGroup(
    groupId: string
  ) {
    setSelectedGroupIds(
      (current) =>
        current.includes(
          groupId
        )
          ? current.filter(
              (id) =>
                id !== groupId
            )
          : [
              ...current,
              groupId,
            ]
    );
  }

  function toggleAllGroups() {
    if (
      selectedGroupIds.length ===
        availableGroups.length &&
      availableGroups.length >
        0
    ) {
      setSelectedGroupIds(
        []
      );
    } else {
      setSelectedGroupIds(
        availableGroups.map(
          (group) =>
            group.id
        )
      );
    }
  }

  async function previewCount() {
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
      return;
    }

    setLoadingCount(
      true
    );

    try {
      const minimumPoints =
        form.participantSource ===
          "points_eligible" &&
        form.minimumPoints.trim()
          ? Number(
              form.minimumPoints
            )
          : null;

      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/preview_reward_draw_count`,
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
                  form.courseId,

                p_group_ids:
                  selectedGroupIds,

                p_participant_source:
                  form.participantSource,

                p_minimum_points:
                  minimumPoints,
              }),
          }
        );

      const result =
        await response
          .json()
          .catch(
            () =>
              0
          );

      if (
        response.ok
      ) {
        setParticipantCount(
          Number(result) || 0
        );
      }
    } finally {
      setLoadingCount(
        false
      );
    }
  }

  async function createDraw() {
    setError("");
    setSuccess("");

    if (
      !form.title.trim()
    ) {
      setError(
        "اكتبي عنوان السحب."
      );

      return;
    }

    if (
      !form.courseId
    ) {
      setError(
        "اختاري البرنامج."
      );

      return;
    }

    if (
      selectedGroupIds.length ===
      0
    ) {
      setError(
        "اختاري مجموعة واحدة على الأقل."
      );

      return;
    }

    const winnersCount =
      Number(
        form.winnersCount
      );

    if (
      Number.isNaN(
        winnersCount
      ) ||
      winnersCount < 1
    ) {
      setError(
        "عدد الفائزين يجب أن يكون 1 أو أكثر."
      );

      return;
    }

    if (
      winnersCount >
      participantCount
    ) {
      setError(
        `عدد الفائزين أكبر من عدد المشاركين (${participantCount}).`
      );

      return;
    }

    if (
      !form.prizeName.trim()
    ) {
      setError(
        "اكتبي اسم الجائزة."
      );

      return;
    }

    const prizeAmount =
      form.prizeAmount.trim()
        ? Number(
            form.prizeAmount
          )
        : null;

    if (
      prizeAmount !==
        null &&
      (
        Number.isNaN(
          prizeAmount
        ) ||
        prizeAmount <
          0
      )
    ) {
      setError(
        "قيمة الجائزة غير صحيحة."
      );

      return;
    }

    const minimumPoints =
      form.participantSource ===
        "points_eligible" &&
      form.minimumPoints.trim()
        ? Number(
            form.minimumPoints
          )
        : null;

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

      return;
    }

    setCreating(true);

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/create_reward_draw_v2`,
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
                p_title:
                  form.title.trim(),

                p_course_id:
                  form.courseId,

                p_group_ids:
                  selectedGroupIds,

                p_participant_source:
                  form.participantSource,

                p_winners_count:
                  winnersCount,

                p_prize_name:
                  form.prizeName.trim(),

                p_prize_amount:
                  prizeAmount,

                p_prize_unit:
                  prizeAmount !==
                  null
                    ? form.prizeUnit.trim() ||
                      null
                    : null,

                p_prize_notes:
                  form.prizeNotes.trim() ||
                  null,

                p_minimum_points:
                  minimumPoints,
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
            "تعذر تجهيز السحب."
        );
      }

      setSuccess(
        "تم تجهيز السحب وتثبيت قائمة المشاركين. يمكنك الآن بدء السحب أمام المتدربين."
      );

      await loadPage(
        true
      );

      window.scrollTo({
        top:
          document.body
            .scrollHeight,
        behavior:
          "smooth",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تجهيز السحب."
      );
    } finally {
      setCreating(false);
    }
  }

  async function runDraw(
    draw: RewardDraw
  ) {
    const confirmed =
      window.confirm(
        `سيتم اختيار ${draw.winners_count} فائز من ${draw.total_eligible} مشارك بدون تكرار. هل تريدين بدء السحب؟`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");
    setRunningId(
      draw.id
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

      setRunningId(
        null
      );

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/run_reward_draw_multi`,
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
                p_draw_id:
                  draw.id,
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
            "تعذر تنفيذ السحب."
        );
      }

      const winnerRows:
        Winner[] =
        Array.isArray(
          result
        )
          ? result
          : result
          ? [result]
          : [];

      setWinners(
        winnerRows
      );

      setShowWinnerScreen(
        true
      );

      await loadPage(
        true
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تنفيذ السحب."
      );
    } finally {
      setRunningId(
        null
      );
    }
  }

  function getCourseTitle(
    courseId:
      | string
      | null
  ) {
    return (
      courses.find(
        (course) =>
          course.id ===
          courseId
      )?.title ||
      "برنامج تدريبي"
    );
  }

  function getDrawGroups(
    drawId: string
  ) {
    const ids =
      drawGroups
        .filter(
          (item) =>
            item.draw_id ===
            drawId
        )
        .map(
          (item) =>
            item.group_id
        );

    return groups.filter(
      (group) =>
        ids.includes(
          group.id
        )
    );
  }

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
            جاري تحميل شاشة السحب...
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
      <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer/rewards"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى النقاط والمكافآت
            </Link>

            <p className="text-sm font-bold text-[#b88739]">
              السحب المباشر
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              السحوبات والمكافآت
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#758397]">
              اختاري البرنامج والمجموعات المشاركة، ثم حددي عدد الفائزين والجائزة وابدئي السحب أمام المتدربين.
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

        {/* إعداد السحب */}
        <section className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
              <Gift
                size={23}
              />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                تجهيز سحب جديد
              </h2>

              <p className="mt-1 text-sm text-[#758397]">
                اختاري من يدخل السحب قبل تثبيت القائمة.
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-2">
            {/* عنوان السحب */}
            <Field
              label="عنوان السحب *"
            >
              <input
                value={
                  form.title
                }
                onChange={(
                  event
                ) =>
                  setForm(
                    (
                      current
                    ) => ({
                      ...current,
                      title:
                        event
                          .target
                          .value,
                    })
                  )
                }
                placeholder="مثال: سحب الحضور - برنامج الذكاء الاصطناعي"
                className="input-style"
              />
            </Field>

            {/* البرنامج */}
            <Field
              label="البرنامج التدريبي *"
            >
              <select
                value={
                  form.courseId
                }
                onChange={(
                  event
                ) =>
                  selectCourse(
                    event.target
                      .value
                  )
                }
                className="input-style"
              >
                <option value="">
                  اختاري البرنامج
                </option>

                {courses.map(
                  (course) => (
                    <option
                      key={
                        course.id
                      }
                      value={
                        course.id
                      }
                    >
                      {
                        course.title
                      }
                    </option>
                  )
                )}
              </select>
            </Field>
          </div>

          {/* المجموعات */}
          {form.courseId && (
            <div className="mt-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">
                    المجموعات المشاركة *
                  </h3>

                  <p className="mt-1 text-xs text-[#758397]">
                    يمكنك اختيار مجموعة واحدة أو عدة مجموعات.
                  </p>
                </div>

                {availableGroups.length >
                  0 && (
                  <button
                    type="button"
                    onClick={
                      toggleAllGroups
                    }
                    className="rounded-xl border border-[#ded5c7] bg-white px-4 py-2 text-sm font-bold"
                  >
                    {selectedGroupIds.length ===
                    availableGroups.length
                      ? "إلغاء تحديد الكل"
                      : "تحديد الكل"}
                  </button>
                )}
              </div>

              {availableGroups.length ===
              0 ? (
                <div className="rounded-2xl bg-[#fff8ed] p-4 text-sm font-bold text-[#9d6d2a]">
                  لا توجد مجموعات لهذا البرنامج.
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {availableGroups.map(
                    (
                      group
                    ) => {
                      const checked =
                        selectedGroupIds.includes(
                          group.id
                        );

                      return (
                        <label
                          key={
                            group.id
                          }
                          className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${
                            checked
                              ? "border-[#b88739] bg-[#fffaf2]"
                              : "border-[#eee3d3] bg-white"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={
                              checked
                            }
                            onChange={() =>
                              toggleGroup(
                                group.id
                              )
                            }
                            className="h-5 w-5 accent-[#b88739]"
                          />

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
                        </label>
                      );
                    }
                  )}
                </div>
              )}
            </div>
          )}

          {/* نوع المشاركين */}
          <div className="mt-7">
            <h3 className="mb-3 font-bold">
              من يدخل السحب؟
            </h3>

            <div className="grid gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  setForm(
                    (
                      current
                    ) => ({
                      ...current,

                      participantSource:
                        "all_registered",
                    })
                  )
                }
                className={`rounded-2xl border p-5 text-right ${
                  form.participantSource ===
                  "all_registered"
                    ? "border-[#b88739] bg-[#fffaf2]"
                    : "border-[#eee3d3]"
                }`}
              >
                <UsersRound
                  size={22}
                  className="text-[#b88739]"
                />

                <p className="mt-3 font-bold">
                  جميع المسجلين
                </p>

                <p className="mt-2 text-xs leading-6 text-[#758397]">
                  مناسب للسحب داخل برنامج مجاني أو سحب خاص بالحضور.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  setForm(
                    (
                      current
                    ) => ({
                      ...current,

                      participantSource:
                        "points_eligible",
                    })
                  )
                }
                className={`rounded-2xl border p-5 text-right ${
                  form.participantSource ===
                  "points_eligible"
                    ? "border-[#b88739] bg-[#fffaf2]"
                    : "border-[#eee3d3]"
                }`}
              >
                <Award
                  size={22}
                  className="text-[#b88739]"
                />

                <p className="mt-3 font-bold">
                  المؤهلون بالنقاط
                </p>

                <p className="mt-2 text-xs leading-6 text-[#758397]">
                  يدخل فقط من وصل إلى حد النقاط المطلوب.
                </p>
              </button>
            </div>
          </div>

          {form.participantSource ===
            "points_eligible" && (
            <div className="mt-5 max-w-md">
              <Field
                label="الحد الأدنى للنقاط"
              >
                <input
                  type="number"
                  min="1"
                  value={
                    form.minimumPoints
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        minimumPoints:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder={`اتركيه فارغًا لاستخدام ${rewardThreshold}`}
                  className="input-style"
                />
              </Field>
            </div>
          )}

          {/* العدد المباشر */}
          <div className="mt-7 rounded-3xl bg-[#102f4c] p-6 text-white">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-white/70">
                  إجمالي المشاركين في السحب
                </p>

                <div className="mt-2 flex items-center gap-3">
                  {loadingCount ? (
                    <Loader2
                      size={30}
                      className="animate-spin text-[#e8c783]"
                    />
                  ) : (
                    <p className="text-5xl font-bold">
                      {
                        participantCount
                      }
                    </p>
                  )}

                  <span className="text-lg text-white/70">
                    متدرب
                  </span>
                </div>
              </div>

              <Ticket
                size={48}
                className="text-[#e5bb76]"
              />
            </div>
          </div>

          {/* الجائزة */}
          <div className="mt-7">
            <h3 className="mb-4 text-lg font-bold">
              تفاصيل الجائزة
            </h3>

            <div className="grid gap-5 lg:grid-cols-2">
              <Field
                label="اسم الجائزة *"
              >
                <input
                  value={
                    form.prizeName
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        prizeName:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder="مثال: شهادة مجانية"
                  className="input-style"
                />
              </Field>

              <Field
                label="عدد الفائزين *"
              >
                <input
                  type="number"
                  min="1"
                  max={
                    participantCount ||
                    undefined
                  }
                  value={
                    form.winnersCount
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        winnersCount:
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
                label="قيمة الجائزة المالية - اختياري"
              >
                <input
                  type="number"
                  min="0"
                  value={
                    form.prizeAmount
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        prizeAmount:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder="مثال: 200"
                  className="input-style"
                />
              </Field>

              <Field
                label="الوحدة"
              >
                <input
                  value={
                    form.prizeUnit
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        prizeUnit:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder="ريال"
                  className="input-style"
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field
                label="ملاحظات الجائزة"
              >
                <textarea
                  rows={3}
                  value={
                    form.prizeNotes
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        prizeNotes:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder="مثال: شهادة مجانية تصدر عن طريق مركز التدريب"
                  className="input-style resize-none"
                />
              </Field>
            </div>
          </div>

          <button
            type="button"
            onClick={
              createDraw
            }
            disabled={
              creating ||
              participantCount ===
                0
            }
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#102f4c] px-5 py-4 text-lg font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {creating ? (
              <Loader2
                size={20}
                className="animate-spin"
              />
            ) : (
              <Gift
                size={20}
              />
            )}

            تجهيز السحب
          </button>
        </section>

        {/* السحوبات الجاهزة والسجل */}
        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <Trophy
              size={21}
              className="text-[#b88739]"
            />

            <h2 className="text-xl font-bold">
              السحوبات
            </h2>
          </div>

          {draws.length ===
          0 ? (
            <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-9 text-center">
              لا توجد سحوبات حتى الآن.
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {draws.map(
                (draw) => {
                  const selected =
                    getDrawGroups(
                      draw.id
                    );

                  return (
                    <article
                      key={
                        draw.id
                      }
                      className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              draw.status ===
                              "ready"
                                ? "bg-green-50 text-green-700"
                                : draw.status ===
                                  "completed"
                                ? "bg-[#fff2d8] text-[#8b641e]"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {draw.status ===
                            "ready"
                              ? "جاهز للسحب"
                              : draw.status ===
                                "completed"
                              ? "تم السحب"
                              : draw.status ===
                                "cancelled"
                              ? "ملغي"
                              : "مسودة"}
                          </span>

                          <h3 className="mt-3 text-xl font-bold">
                            {
                              draw.title
                            }
                          </h3>

                          <p className="mt-2 text-sm text-[#758397]">
                            {getCourseTitle(
                              draw.course_id
                            )}
                          </p>
                        </div>

                        <div className="rounded-2xl bg-[#faf8f4] px-5 py-3 text-center">
                          <p className="text-xs text-[#758397]">
                            المشاركون
                          </p>

                          <p className="mt-1 text-3xl font-bold text-[#a8752e]">
                            {
                              draw.total_eligible
                            }
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {selected.map(
                          (
                            group
                          ) => (
                            <span
                              key={
                                group.id
                              }
                              className="rounded-full bg-[#f4efe7] px-3 py-1.5 text-xs font-bold text-[#80643a]"
                            >
                              {
                                group.name
                              }
                            </span>
                          )
                        )}
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <InfoBox
                          label="نوع المشاركين"
                          value={sourceLabel(
                            draw.participant_source
                          )}
                        />

                        <InfoBox
                          label="عدد الفائزين"
                          value={`${draw.winners_count}`}
                        />

                        <InfoBox
                          label="الجائزة"
                          value={
                            draw.prize_name ||
                            "—"
                          }
                        />

                        <InfoBox
                          label="قيمة الجائزة"
                          value={
                            draw.prize_amount !==
                            null
                              ? `${draw.prize_amount} ${
                                  draw.prize_unit ||
                                  ""
                                }`
                              : "غير مالية"
                          }
                        />
                      </div>

                      {draw.status ===
                        "ready" && (
                        <button
                          type="button"
                          onClick={() =>
                            runDraw(
                              draw
                            )
                          }
                          disabled={
                            runningId ===
                            draw.id
                          }
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#102f4c] px-5 py-4 text-lg font-bold text-white disabled:opacity-50"
                        >
                          {runningId ===
                          draw.id ? (
                            <Loader2
                              size={21}
                              className="animate-spin"
                            />
                          ) : (
                            <Trophy
                              size={21}
                            />
                          )}

                          بدء السحب الآن
                        </button>
                      )}

                      {draw.status ===
                        "completed" && (
                        <div className="mt-5 rounded-2xl bg-green-50 p-4 text-center text-sm font-bold text-green-700">
                          تم إجراء السحب{" "}
                          {formatDateTime(
                            draw.drawn_at
                          )}
                        </div>
                      )}
                    </article>
                  );
                }
              )}
            </div>
          )}
        </section>
      </div>

      {/* شاشة إعلان الفائزين */}
      {showWinnerScreen &&
        winners.length >
          0 && (
          <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#102f4c] p-4 sm:p-8">
            <div className="mx-auto max-w-[1400px] py-8 text-center text-white">
              <Sparkles
                size={42}
                className="mx-auto text-[#e5bb76]"
              />

              <p className="mt-4 text-lg font-bold text-[#e5bb76]">
                مبروك للفائزين 🎉
              </p>

              <h2 className="mt-3 text-4xl font-bold sm:text-6xl">
                نتائج السحب
              </h2>

              <p className="mt-4 text-lg text-white/70">
                عدد الفائزين:{" "}
                <strong className="text-white">
                  {
                    winners.length
                  }
                </strong>
              </p>

              {winners[0]
                ?.prize_name && (
                <div className="mx-auto mt-5 inline-block rounded-2xl bg-white/10 px-6 py-4">
                  <p className="text-sm text-white/60">
                    الجائزة
                  </p>

                  <p className="mt-1 text-xl font-bold">
                    {
                      winners[0]
                        .prize_name
                    }

                    {winners[0]
                      .prize_amount !==
                      null && (
                      <>
                        {" "}
                        —{" "}
                        {
                          winners[0]
                            .prize_amount
                        }{" "}
                        {
                          winners[0]
                            .prize_unit
                        }
                      </>
                    )}
                  </p>
                </div>
              )}

              <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {winners.map(
                  (
                    winner,
                    index
                  ) => (
                    <div
                      key={
                        winner.winner_trainee_id
                      }
                      className="rounded-3xl border border-white/15 bg-white/10 p-6"
                    >
                      <Trophy
                        size={26}
                        className="mx-auto text-[#e5bb76]"
                      />

                      <p className="mt-3 text-xs text-white/50">
                        الفائز{" "}
                        {index +
                          1}
                      </p>

                      <p className="mt-2 text-2xl font-bold tracking-wide sm:text-3xl">
                        {
                          winner.winner_training_record_number
                        }
                      </p>
                    </div>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowWinnerScreen(
                    false
                  );

                  setWinners(
                    []
                  );
                }}
                className="mt-10 rounded-2xl bg-[#e5bb76] px-10 py-4 text-lg font-bold text-[#102f4c]"
              >
                إنهاء عرض النتائج
              </button>
            </div>
          </div>
        )}
    </main>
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
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <p className="text-xs text-[#758397]">
        {label}
      </p>

      <p className="mt-2 text-sm font-bold">
        {value}
      </p>
    </div>
  );
}
