"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  Gift,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Ticket,
  Trophy,
  UsersRound,
  X,
  XCircle,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

type DrawStatus =
  | "draft"
  | "ready"
  | "completed"
  | "cancelled";

type RewardDraw = {
  id: string;
  title: string;
  prize_description: string | null;
  minimum_points: number;
  status: DrawStatus;
  total_eligible: number;
  winner_trainee_id: string | null;
  winner_training_record_number: string | null;
  drawn_at: string | null;
  created_at: string;
};

type DrawEntry = {
  id: string;
  draw_id: string;
  trainee_id: string;
  training_record_number: string;
  points_at_entry: number;
  is_winner: boolean;
};

type LoyaltySettings = {
  reward_threshold: number;
};

type NewDrawForm = {
  title: string;
  prize_description: string;
  minimum_points: string;
};

type WinnerResult = {
  draw_id: string;
  winner_trainee_id: string;
  winner_training_record_number: string;
  points_at_entry: number;
  drawn_at: string;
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

function statusLabel(
  status: DrawStatus
) {
  if (
    status === "ready"
  ) {
    return "جاهز للسحب";
  }

  if (
    status === "completed"
  ) {
    return "تم السحب";
  }

  if (
    status === "cancelled"
  ) {
    return "ملغي";
  }

  return "مسودة";
}

function statusStyle(
  status: DrawStatus
) {
  if (
    status === "ready"
  ) {
    return "bg-green-50 text-green-700";
  }

  if (
    status === "completed"
  ) {
    return "bg-[#fff3d7] text-[#8b641e]";
  }

  if (
    status === "cancelled"
  ) {
    return "bg-red-50 text-red-700";
  }

  return "bg-gray-100 text-gray-600";
}

export default function RewardDrawsPage() {
  const [
    draws,
    setDraws,
  ] =
    useState<
      RewardDraw[]
    >([]);

  const [
    entries,
    setEntries,
  ] =
    useState<
      DrawEntry[]
    >([]);

  const [
    rewardThreshold,
    setRewardThreshold,
  ] =
    useState(200);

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
    cancellingId,
    setCancellingId,
  ] =
    useState<string | null>(
      null
    );

  const [
    showCreate,
    setShowCreate,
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
    winner,
    setWinner,
  ] =
    useState<WinnerResult | null>(
      null
    );

  const [
    form,
    setForm,
  ] =
    useState<NewDrawForm>({
      title: "",
      prize_description: "",
      minimum_points: "",
    });

  useEffect(() => {
    loadPage();
  }, []);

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
        drawsResponse,
        entriesResponse,
        settingsResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/reward_draws?select=*&order=created_at.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/reward_draw_entries?select=id,draw_id,trainee_id,training_record_number,points_at_entry,is_winner&order=created_at.asc`,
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
        !drawsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل السحوبات."
        );
      }

      setDraws(
        await drawsResponse.json()
      );

      if (
        entriesResponse.ok
      ) {
        setEntries(
          await entriesResponse.json()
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
            data[0].reward_threshold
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

  const completedCount =
    useMemo(
      () =>
        draws.filter(
          (draw) =>
            draw.status ===
            "completed"
        ).length,
      [draws]
    );

  const readyCount =
    useMemo(
      () =>
        draws.filter(
          (draw) =>
            draw.status ===
            "ready"
        ).length,
      [draws]
    );

  function getEntriesCount(
    drawId: string
  ) {
    return entries.filter(
      (item) =>
        item.draw_id ===
        drawId
    ).length;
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

    const customMinimum =
      form.minimum_points.trim()
        ? Number(
            form.minimum_points
          )
        : null;

    if (
      customMinimum !==
        null &&
      (
        Number.isNaN(
          customMinimum
        ) ||
        customMinimum <=
          0
      )
    ) {
      setError(
        "حد النقاط يجب أن يكون أكبر من صفر."
      );

      return;
    }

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
          `${supabaseUrl}/rest/v1/rpc/create_reward_draw`,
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

                p_prize_description:
                  form.prize_description.trim() ||
                  null,

                p_minimum_points:
                  customMinimum,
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
            "تعذر إنشاء السحب."
        );
      }

      setSuccess(
        "تم إنشاء السحب وتثبيت قائمة المؤهلين."
      );

      setForm({
        title: "",
        prize_description: "",
        minimum_points: "",
      });

      setShowCreate(
        false
      );

      await loadPage(
        true
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء إنشاء السحب."
      );
    } finally {
      setCreating(false);
    }
  }

  async function runDraw(
    draw: RewardDraw
  ) {
    if (
      draw.total_eligible <
      1
    ) {
      setError(
        "لا يوجد مؤهلون لهذا السحب."
      );

      return;
    }

    const confirmed =
      window.confirm(
        `سيتم الآن اختيار فائز عشوائي من ${draw.total_eligible} مؤهل. هل تريدين إجراء السحب؟`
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
          `${supabaseUrl}/rest/v1/rpc/run_reward_draw`,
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

      const row:
        WinnerResult | null =
        Array.isArray(
          result
        )
          ? result[0]
          : result;

      if (!row) {
        throw new Error(
          "لم يتم إرجاع نتيجة السحب."
        );
      }

      setWinner(
        row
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

  async function cancelDraw(
    draw: RewardDraw
  ) {
    const confirmed =
      window.confirm(
        `هل تريدين إلغاء السحب "${draw.title}"؟`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");
    setCancellingId(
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

      setCancellingId(
        null
      );

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/cancel_reward_draw`,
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
            "تعذر إلغاء السحب."
        );
      }

      setSuccess(
        "تم إلغاء السحب."
      );

      await loadPage(
        true
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء إلغاء السحب."
      );
    } finally {
      setCancellingId(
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
            size={38}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل السحوبات...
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
              المكافآت والولاء
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              السحوبات والمكافآت
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#758397]">
              أنشئي سحبًا للمؤهلين، وثبتي قائمة المشاركين، ثم نفذي السحب باستخدام أرقام السجلات التدريبية فقط.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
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

            <button
              type="button"
              onClick={() =>
                setShowCreate(
                  true
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white"
            >
              <Plus
                size={18}
              />

              إنشاء سحب جديد
            </button>
          </div>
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

        {/* Stats */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={
              <Gift
                size={22}
              />
            }
            label="إجمالي السحوبات"
            value={String(
              draws.length
            )}
          />

          <StatCard
            icon={
              <Ticket
                size={22}
              />
            }
            label="جاهزة للسحب"
            value={String(
              readyCount
            )}
          />

          <StatCard
            icon={
              <Trophy
                size={22}
              />
            }
            label="سحوبات مكتملة"
            value={String(
              completedCount
            )}
          />

          <StatCard
            icon={
              <Award
                size={22}
              />
            }
            label="حد التأهل الافتراضي"
            value={`${rewardThreshold} نقطة`}
          />
        </div>

        {/* Draws */}
        {draws.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-10 text-center">
            <Gift
              size={48}
              className="mx-auto text-[#b88739]"
            />

            <h2 className="mt-4 text-xl font-bold">
              لا توجد سحوبات حتى الآن
            </h2>

            <p className="mt-2 text-sm leading-7 text-[#758397]">
              أنشئي أول سحب وسيتم إدخال كل المتدربين المؤهلين تلقائيًا.
            </p>

            <button
              type="button"
              onClick={() =>
                setShowCreate(
                  true
                )
              }
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
            >
              <Plus
                size={18}
              />

              إنشاء أول سحب
            </button>
          </div>
        ) : (
          <div className="grid gap-5 xl:grid-cols-2">
            {draws.map(
              (
                draw
              ) => (
                <article
                  key={
                    draw.id
                  }
                  className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                          draw.status
                        )}`}
                      >
                        {statusLabel(
                          draw.status
                        )}
                      </span>

                      <h2 className="mt-3 text-xl font-bold">
                        {
                          draw.title
                        }
                      </h2>

                      {draw.prize_description && (
                        <p className="mt-2 text-sm leading-7 text-[#758397]">
                          {
                            draw.prize_description
                          }
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl bg-[#faf8f4] px-5 py-3 text-center">
                      <p className="text-xs text-[#758397]">
                        المؤهلون
                      </p>

                      <p className="mt-1 text-3xl font-bold text-[#a8752e]">
                        {
                          draw.total_eligible
                        }
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <InfoBox
                      icon={
                        <Award
                          size={17}
                        />
                      }
                      label="حد التأهل"
                      value={`${draw.minimum_points} نقطة`}
                    />

                    <InfoBox
                      icon={
                        <UsersRound
                          size={17}
                        />
                      }
                      label="القائمة المثبتة"
                      value={`${getEntriesCount(
                        draw.id
                      )} مشارك`}
                    />

                    <InfoBox
                      icon={
                        <CalendarDays
                          size={17}
                        />
                      }
                      label="تاريخ الإنشاء"
                      value={formatDateTime(
                        draw.created_at
                      )}
                    />

                    <InfoBox
                      icon={
                        <Trophy
                          size={17}
                        />
                      }
                      label="نتيجة السحب"
                      value={
                        draw.winner_training_record_number ||
                        "لم يتم بعد"
                      }
                    />
                  </div>

                  {draw.status ===
                    "completed" &&
                    draw.winner_training_record_number && (
                      <div className="mt-5 rounded-2xl border border-[#ead49c] bg-[#fff7df] p-5 text-center">
                        <Sparkles
                          size={28}
                          className="mx-auto text-[#b88739]"
                        />

                        <p className="mt-2 text-xs font-bold text-[#8a6a2e]">
                          الفائز
                        </p>

                        <p className="mt-1 text-3xl font-bold text-[#102f4c]">
                          {
                            draw.winner_training_record_number
                          }
                        </p>

                        <p className="mt-2 text-xs text-[#8a7a5c]">
                          {formatDateTime(
                            draw.drawn_at
                          )}
                        </p>
                      </div>
                    )}

                  {(draw.status ===
                    "ready" ||
                    draw.status ===
                      "draft") && (
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() =>
                          runDraw(
                            draw
                          )
                        }
                        disabled={
                          draw.total_eligible <
                            1 ||
                          runningId ===
                            draw.id
                        }
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3.5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {runningId ===
                        draw.id ? (
                          <Loader2
                            size={18}
                            className="animate-spin"
                          />
                        ) : (
                          <Trophy
                            size={18}
                          />
                        )}

                        إجراء السحب
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          cancelDraw(
                            draw
                          )
                        }
                        disabled={
                          cancellingId ===
                          draw.id
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3.5 font-bold text-red-700 disabled:opacity-50"
                      >
                        {cancellingId ===
                        draw.id ? (
                          <Loader2
                            size={18}
                            className="animate-spin"
                          />
                        ) : (
                          <XCircle
                            size={18}
                          />
                        )}

                        إلغاء
                      </button>
                    </div>
                  )}
                </article>
              )
            )}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#b88739]">
                  سحب جديد
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#102f4c]">
                  إنشاء سحب للمؤهلين
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowCreate(
                    false
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f1ec] text-[#657487]"
              >
                <X
                  size={18}
                />
              </button>
            </div>

            <div className="mt-6 space-y-5">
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
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder="مثال: سحب شهر نوفمبر"
                  className="input-style"
                />
              </Field>

              <Field
                label="وصف المكافأة"
              >
                <textarea
                  rows={4}
                  value={
                    form.prize_description
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        prize_description:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder="مثال: مقعد مجاني في برنامج تدريبي قادم"
                  className="input-style resize-none"
                />
              </Field>

              <Field
                label="الحد الأدنى للنقاط"
              >
                <input
                  type="number"
                  min="1"
                  value={
                    form.minimum_points
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        minimum_points:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder={`اتركيه فارغًا لاستخدام ${rewardThreshold} نقطة`}
                  className="input-style"
                />

                <p className="mt-2 text-xs leading-6 text-[#7c8898]">
                  إذا تركته فارغًا سيستخدم النظام حد المكافأة الحالي وهو{" "}
                  <strong>
                    {
                      rewardThreshold
                    }{" "}
                    نقطة
                  </strong>.
                </p>
              </Field>

              <div className="rounded-2xl border border-[#eadfce] bg-[#fffaf2] p-4">
                <p className="text-sm font-bold text-[#8a672e]">
                  عند إنشاء السحب
                </p>

                <p className="mt-2 text-xs leading-6 text-[#7c6c51]">
                  سيتم تثبيت قائمة كل المتدربين الذين وصلوا إلى الحد المطلوب في تلك اللحظة، حتى لا تتغير قائمة المشاركين بعد ذلك.
                </p>
              </div>

              <button
                type="button"
                onClick={
                  createDraw
                }
                disabled={
                  creating
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-4 font-bold text-white disabled:opacity-50"
              >
                {creating ? (
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />
                ) : (
                  <Gift
                    size={19}
                  />
                )}

                إنشاء السحب
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Winner Modal */}
      {winner && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#102f4c]/90 p-4">
          <div className="w-full max-w-xl rounded-[32px] bg-white p-7 text-center shadow-2xl sm:p-10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#fff2cf]">
              <Trophy
                size={42}
                className="text-[#b88739]"
              />
            </div>

            <Sparkles
              size={26}
              className="mx-auto mt-5 text-[#d3a84f]"
            />

            <p className="mt-3 text-sm font-bold text-[#b88739]">
              الفائز في السحب
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-wide text-[#102f4c] sm:text-5xl">
              {
                winner.winner_training_record_number
              }
            </h2>

            <p className="mt-4 text-sm text-[#758397]">
              رصيد الفائز عند دخول السحب:{" "}
              <strong className="text-[#102f4c]">
                {
                  winner.points_at_entry
                }{" "}
                نقطة
              </strong>
            </p>

            <p className="mt-2 text-xs text-[#9aa3af]">
              {formatDateTime(
                winner.drawn_at
              )}
            </p>

            <button
              type="button"
              onClick={() =>
                setWinner(
                  null
                )
              }
              className="mt-7 w-full rounded-xl bg-[#102f4c] px-5 py-4 font-bold text-white"
            >
              تم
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
      <label className="mb-2 block text-sm font-bold text-[#102f4c]">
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
    <div className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </div>

      <p className="mt-4 text-xs text-[#758397]">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold">
        {value}
      </p>
    </div>
  );
}
