"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Gift,
  Loader2,
  MinusCircle,
  PlusCircle,
  RefreshCw,
  Search,
  Star,
  Trophy,
  UsersRound,
  X,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

type LoyaltySettings = {
  id: string;
  points_per_completed_course: number;
  points_per_star: number;
  max_stars: number;
  reward_threshold: number;
  is_enabled: boolean;
};

type LoyaltyAccount = {
  trainee_id: string;
  total_points: number;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  training_record_number: string | null;
  role: string | null;
};

type TraineeRow = {
  trainee_id: string;
  total_points: number;
  full_name: string;
  email: string;
  phone: string;
  training_record_number: string;
  stars: number;
  reward_eligible: boolean;
};

type AdjustmentForm = {
  traineeId: string;
  traineeName: string;
  mode: "add" | "subtract";
  points: string;
  note: string;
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

export default function TrainerRewardsPage() {
  const [
    settings,
    setSettings,
  ] =
    useState<LoyaltySettings | null>(
      null
    );

  const [
    accounts,
    setAccounts,
  ] =
    useState<
      LoyaltyAccount[]
    >([]);

  const [
    profiles,
    setProfiles,
  ] =
    useState<
      Profile[]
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
    saving,
    setSaving,
  ] =
    useState(false);

  const [
    search,
    setSearch,
  ] =
    useState("");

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
    adjustment,
    setAdjustment,
  ] =
    useState<AdjustmentForm | null>(
      null
    );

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
        settingsResponse,
        accountsResponse,
        profilesResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/loyalty_settings?select=*&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/trainee_loyalty_accounts?select=trainee_id,total_points&order=total_points.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/profiles?role=eq.trainee&select=id,full_name,email,phone,training_record_number,role&order=full_name.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (
        !settingsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل إعدادات النقاط."
        );
      }

      const settingsData:
        LoyaltySettings[] =
        await settingsResponse.json();

      if (
        !settingsData.length
      ) {
        throw new Error(
          "لم يتم العثور على إعدادات نظام النقاط."
        );
      }

      setSettings(
        settingsData[0]
      );

      if (
        !accountsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل أرصدة المتدربين."
        );
      }

      setAccounts(
        await accountsResponse.json()
      );

      if (
        !profilesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات المتدربين."
        );
      }

      setProfiles(
        await profilesResponse.json()
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل صفحة النقاط."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const trainees =
    useMemo<
      TraineeRow[]
    >(() => {
      if (!settings) {
        return [];
      }

      return profiles.map(
        (
          profile
        ) => {
          const account =
            accounts.find(
              (item) =>
                item.trainee_id ===
                profile.id
            );

          const totalPoints =
            account?.total_points ??
            0;

          const stars =
            Math.min(
              settings.max_stars,
              Math.floor(
                totalPoints /
                  settings.points_per_star
              )
            );

          return {
            trainee_id:
              profile.id,

            total_points:
              totalPoints,

            full_name:
              profile.full_name ||
              "بدون اسم",

            email:
              profile.email ||
              "",

            phone:
              profile.phone ||
              "",

            training_record_number:
              profile.training_record_number ||
              "—",

            stars,

            reward_eligible:
              totalPoints >=
              settings.reward_threshold,
          };
        }
      );
    }, [
      accounts,
      profiles,
      settings,
    ]);

  const filteredTrainees =
    useMemo(() => {
      const value =
        search
          .trim()
          .toLowerCase();

      if (!value) {
        return trainees;
      }

      return trainees.filter(
        (
          trainee
        ) =>
          trainee.full_name
            .toLowerCase()
            .includes(
              value
            ) ||
          trainee.email
            .toLowerCase()
            .includes(
              value
            ) ||
          trainee.phone
            .toLowerCase()
            .includes(
              value
            ) ||
          trainee.training_record_number
            .toLowerCase()
            .includes(
              value
            )
      );
    }, [
      trainees,
      search,
    ]);

  const eligibleCount =
    useMemo(
      () =>
        trainees.filter(
          (item) =>
            item.reward_eligible
        ).length,
      [trainees]
    );

  const totalPoints =
    useMemo(
      () =>
        trainees.reduce(
          (
            total,
            item
          ) =>
            total +
            item.total_points,
          0
        ),
      [trainees]
    );

  function openAdjustment(
    trainee:
      TraineeRow,
    mode:
      | "add"
      | "subtract"
  ) {
    setAdjustment({
      traineeId:
        trainee.trainee_id,

      traineeName:
        trainee.full_name,

      mode,

      points:
        "",

      note:
        "",
    });

    setError("");
    setSuccess("");
  }

  async function saveAdjustment() {
    if (
      !adjustment
    ) {
      return;
    }

    setError("");
    setSuccess("");

    const points =
      Number(
        adjustment.points
      );

    if (
      Number.isNaN(
        points
      ) ||
      points <= 0
    ) {
      setError(
        "أدخلي عدد نقاط أكبر من صفر."
      );

      return;
    }

    if (
      !adjustment.note.trim()
    ) {
      setError(
        "اكتبي سبب إضافة أو خصم النقاط."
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

    setSaving(true);

    try {
      const signedPoints =
        adjustment.mode ===
        "subtract"
          ? -points
          : points;

      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/adjust_trainee_points`,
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
                p_trainee_id:
                  adjustment.traineeId,

                p_points:
                  signedPoints,

                p_note:
                  adjustment.note.trim(),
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
            "تعذر تحديث النقاط."
        );
      }

      setSuccess(
        adjustment.mode ===
        "add"
          ? `تمت إضافة ${points} نقطة إلى ${adjustment.traineeName}.`
          : `تم خصم ${points} نقطة من ${adjustment.traineeName}.`
      );

      setAdjustment(
        null
      );

      await loadPage(
        true
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحديث النقاط."
      );
    } finally {
      setSaving(false);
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
            جاري تحميل النقاط والمكافآت...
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
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى لوحة المدربة
            </Link>

            <p className="text-sm font-bold text-[#b88739]">
              برنامج الولاء
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              النقاط والمكافآت
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#758397]">
              متابعة أرصدة المتدربين والنجوم، ومعرفة المؤهلين للمكافآت والسحوبات، وإضافة أو خصم النقاط عند الحاجة.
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
              <UsersRound
                size={22}
              />
            }
            label="عدد المتدربين"
            value={String(
              trainees.length
            )}
          />

          <StatCard
            icon={
              <Award
                size={22}
              />
            }
            label="إجمالي النقاط"
            value={String(
              totalPoints
            )}
          />

          <StatCard
            icon={
              <Trophy
                size={22}
              />
            }
            label="المؤهلون للمكافأة"
            value={String(
              eligibleCount
            )}
          />

          <StatCard
            icon={
              <Gift
                size={22}
              />
            }
            label="حد المكافأة"
            value={
              settings
                ? `${settings.reward_threshold} نقطة`
                : "—"
            }
          />
        </div>

        {/* Search */}
        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm">
          <div className="relative">
            <Search
              size={19}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa3af]"
            />

            <input
              value={
                search
              }
              onChange={(
                event
              ) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="ابحثي بالاسم أو رقم السجل التدريبي أو الجوال أو البريد..."
              className="w-full rounded-2xl border border-[#e8dfd2] bg-[#faf9f7] py-3.5 pr-12 pl-4 outline-none transition focus:border-[#b88739]"
            />
          </div>
        </section>

        {/* Eligible */}
        {eligibleCount >
          0 && (
          <section className="mb-6 rounded-3xl border border-[#e4cf9c] bg-[#fff8e5] p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f2dfac] text-[#8f651d]">
                <Trophy
                  size={25}
                />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#72521c]">
                  يوجد متدربون مؤهلون للمكافأة
                </h2>

                <p className="mt-2 text-sm leading-7 text-[#856a3d]">
                  وصل{" "}
                  <strong>
                    {
                      eligibleCount
                    }
                  </strong>{" "}
                  من المتدربين إلى{" "}
                  <strong>
                    {
                      settings?.reward_threshold
                    }{" "}
                    نقطة
                  </strong>{" "}
                  أو أكثر، ويمكن إدخالهم في المكافأة أو السحب.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Trainees */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <UsersRound
              size={21}
              className="text-[#b88739]"
            />

            <h2 className="text-xl font-bold">
              أرصدة المتدربين
            </h2>
          </div>

          {filteredTrainees.length ===
          0 ? (
            <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-10 text-center">
              <UsersRound
                size={46}
                className="mx-auto text-[#b88739]"
              />

              <h3 className="mt-4 font-bold">
                لا توجد نتائج
              </h3>

              <p className="mt-2 text-sm text-[#758397]">
                لم يتم العثور على متدرب يطابق البحث.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredTrainees.map(
                (
                  trainee
                ) => (
                  <article
                    key={
                      trainee.trainee_id
                    }
                    className={`rounded-3xl border bg-white p-5 shadow-sm ${
                      trainee.reward_eligible
                        ? "border-[#dfc078]"
                        : "border-[#eee3d3]"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold">
                            {
                              trainee.full_name
                            }
                          </h3>

                          {trainee.reward_eligible && (
                            <span className="rounded-full bg-[#fff2ce] px-3 py-1 text-xs font-bold text-[#8c621c]">
                              مؤهل للمكافأة
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm text-[#758397]">
                          رقم السجل التدريبي:{" "}
                          <strong className="text-[#102f4c]">
                            {
                              trainee.training_record_number
                            }
                          </strong>
                        </p>

                        {trainee.email && (
                          <p className="mt-1 text-xs text-[#8a96a5]">
                            {
                              trainee.email
                            }
                          </p>
                        )}
                      </div>

                      <div className="rounded-2xl bg-[#faf8f4] px-5 py-3 text-center">
                        <p className="text-xs text-[#758397]">
                          الرصيد
                        </p>

                        <p className="mt-1 text-3xl font-bold text-[#a8752e]">
                          {
                            trainee.total_points
                          }
                        </p>

                        <p className="text-xs text-[#758397]">
                          نقطة
                        </p>
                      </div>
                    </div>

                    {/* Stars */}
                    <div className="mt-5">
                      <p className="mb-2 text-xs font-bold text-[#758397]">
                        النجوم
                      </p>

                      <div className="flex gap-1">
                        {Array.from({
                          length:
                            settings?.max_stars ??
                            5,
                        }).map(
                          (
                            _,
                            index
                          ) => (
                            <Star
                              key={
                                index
                              }
                              size={24}
                              className={
                                index <
                                trainee.stars
                                  ? "fill-[#d8a94e] text-[#d8a94e]"
                                  : "text-[#d9dde2]"
                              }
                            />
                          )
                        )}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 border-t border-[#f0ebe3] pt-4 sm:flex-row">
                      <button
                        type="button"
                        onClick={() =>
                          openAdjustment(
                            trainee,
                            "add"
                          )
                        }
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700"
                      >
                        <PlusCircle
                          size={17}
                        />

                        إضافة نقاط
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openAdjustment(
                            trainee,
                            "subtract"
                          )
                        }
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
                      >
                        <MinusCircle
                          size={17}
                        />

                        خصم نقاط
                      </button>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </section>
      </div>

      {/* Adjustment Modal */}
      {adjustment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#b88739]">
                  {adjustment.mode ===
                  "add"
                    ? "إضافة نقاط"
                    : "خصم نقاط"}
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#102f4c]">
                  {
                    adjustment.traineeName
                  }
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setAdjustment(
                    null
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
              <div>
                <label className="mb-2 block text-sm font-bold text-[#102f4c]">
                  عدد النقاط
                </label>

                <input
                  type="number"
                  min="1"
                  value={
                    adjustment.points
                  }
                  onChange={(
                    event
                  ) =>
                    setAdjustment(
                      (
                        current
                      ) =>
                        current
                          ? {
                              ...current,

                              points:
                                event
                                  .target
                                  .value,
                            }
                          : null
                    )
                  }
                  placeholder="مثال: 10"
                  className="w-full rounded-xl border border-[#e1d8ca] px-4 py-3 outline-none focus:border-[#b88739]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#102f4c]">
                  السبب
                </label>

                <textarea
                  rows={4}
                  value={
                    adjustment.note
                  }
                  onChange={(
                    event
                  ) =>
                    setAdjustment(
                      (
                        current
                      ) =>
                        current
                          ? {
                              ...current,

                              note:
                                event
                                  .target
                                  .value,
                            }
                          : null
                    )
                  }
                  placeholder={
                    adjustment.mode ===
                    "add"
                      ? "مثال: مكافأة مشاركة مميزة"
                      : "مثال: تصحيح رصيد سابق"
                  }
                  className="w-full resize-none rounded-xl border border-[#e1d8ca] px-4 py-3 outline-none focus:border-[#b88739]"
                />
              </div>

              <button
                type="button"
                onClick={
                  saveAdjustment
                }
                disabled={
                  saving
                }
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 font-bold text-white disabled:opacity-50 ${
                  adjustment.mode ===
                  "add"
                    ? "bg-green-700"
                    : "bg-red-700"
                }`}
              >
                {saving ? (
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />
                ) : adjustment.mode ===
                  "add" ? (
                  <PlusCircle
                    size={19}
                  />
                ) : (
                  <MinusCircle
                    size={19}
                  />
                )}

                {adjustment.mode ===
                "add"
                  ? "تأكيد إضافة النقاط"
                  : "تأكيد خصم النقاط"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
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
