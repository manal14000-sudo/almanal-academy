"use client";

import Link from "next/link";
import {
  Award,
  ArrowRight,
  CheckCircle2,
  Gift,
  Loader2,
  Medal,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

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

type LedgerItem = {
  id: string;
  points: number;
  transaction_type: string;
  note: string | null;
  created_at: string;
  course_id: string | null;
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
  value: string
) {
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
    return value;
  }
}

function transactionLabel(
  type: string
) {
  if (
    type ===
    "course_completion"
  ) {
    return "إكمال برنامج تدريبي";
  }

  if (
    type ===
    "admin_bonus"
  ) {
    return "نقاط إضافية";
  }

  if (
    type ===
    "admin_adjustment"
  ) {
    return "تعديل نقاط";
  }

  if (
    type ===
    "reward_redemption"
  ) {
    return "استبدال مكافأة";
  }

  return "حركة نقاط";
}

export default function StudentRewardsPage() {
  const [
    summary,
    setSummary,
  ] =
    useState<LoyaltySummary | null>(
      null
    );

  const [
    ledger,
    setLedger,
  ] =
    useState<
      LedgerItem[]
    >([]);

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

  useEffect(() => {
    loadPage();
  }, []);

  async function loadPage() {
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
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "تعذر التحقق من جلسة الدخول."
      );

      setLoading(false);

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
        summaryResponse,
        ledgerResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/rpc/get_my_loyalty_summary`,
            {
              method:
                "POST",

              headers: {
                ...headers,

                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify(
                  {}
                ),

              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/trainee_points_ledger?select=id,points,transaction_type,note,created_at,course_id&order=created_at.desc&limit=50`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (
        !summaryResponse.ok
      ) {
        const result =
          await summaryResponse
            .json()
            .catch(
              () =>
                null
            );

        throw new Error(
          result?.message ||
            "تعذر تحميل رصيد النقاط."
        );
      }

      const summaryData =
        await summaryResponse.json();

      const summaryRow =
        Array.isArray(
          summaryData
        )
          ? summaryData[0]
          : summaryData;

      setSummary(
        summaryRow
      );

      if (
        ledgerResponse.ok
      ) {
        setLedger(
          await ledgerResponse.json()
        );
      } else {
        setLedger(
          []
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل النقاط."
      );
    } finally {
      setLoading(false);
    }
  }

  const starProgress =
    useMemo(() => {
      if (!summary) {
        return 0;
      }

      if (
        summary.stars >=
        summary.max_stars
      ) {
        return 100;
      }

      const usedPoints =
        summary.points_per_star -
        summary.points_to_next_star;

      return Math.max(
        0,
        Math.min(
          100,
          Math.round(
            (
              usedPoints /
              summary.points_per_star
            ) *
              100
          )
        )
      );
    }, [
      summary,
    ]);

  const rewardProgress =
    useMemo(() => {
      if (!summary) {
        return 0;
      }

      return Math.max(
        0,
        Math.min(
          100,
          Math.round(
            (
              summary.total_points /
              summary.reward_threshold
            ) *
              100
          )
        )
      );
    }, [
      summary,
    ]);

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
            جاري تحميل نقاطك ومكافآتك...
          </p>
        </div>
      </main>
    );
  }

  if (
    error ||
    !summary
  ) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f8f5ef] px-4 py-10"
      >
        <div className="mx-auto max-w-xl rounded-3xl border border-[#eee3d3] bg-white p-8 text-center shadow-sm">
          <Gift
            size={46}
            className="mx-auto text-[#b88739]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#102f4c]">
            تعذر تحميل النقاط
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#758397]">
            {error ||
              "تعذر تحميل بيانات نظام المكافآت."}
          </p>

          <Link
            href="/student"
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

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1250px] px-4 py-7 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-7">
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
            برنامج الولاء
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            نقاطي ومكافآتي
          </h1>

          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#758397]">
            اجمع نقاطك من البرامج التدريبية، وراقب تقدمك في النجوم والمكافآت.
          </p>
        </div>

        {/* Hero */}
        <section className="mb-6 overflow-hidden rounded-3xl bg-[#102f4c] p-6 text-white shadow-sm sm:p-8">
          <div className="grid gap-7 lg:grid-cols-[1fr_320px] lg:items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                  <Trophy
                    size={29}
                    className="text-[#e5bb76]"
                  />
                </div>

                <div>
                  <p className="text-sm text-white/70">
                    رصيدك الحالي
                  </p>

                  <p className="mt-1 text-4xl font-bold">
                    {summary.total_points}
                    <span className="mr-2 text-lg font-normal text-white/70">
                      نقطة
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <p className="mb-3 text-sm font-bold">
                  مستوى النجوم
                </p>

                <div className="flex flex-wrap gap-2">
                  {Array.from({
                    length:
                      summary.max_stars,
                  }).map(
                    (
                      _,
                      index
                    ) => {
                      const active =
                        index <
                        summary.stars;

                      return (
                        <Star
                          key={
                            index
                          }
                          size={34}
                          className={
                            active
                              ? "fill-[#e5bb76] text-[#e5bb76]"
                              : "text-white/25"
                          }
                        />
                      );
                    }
                  )}
                </div>

                <p className="mt-3 text-sm text-white/70">
                  لديك{" "}
                  <strong className="text-white">
                    {
                      summary.stars
                    }
                  </strong>{" "}
                  من{" "}
                  {
                    summary.max_stars
                  }{" "}
                  نجوم
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-white/10 p-5">
              <Sparkles
                size={28}
                className="text-[#e5bb76]"
              />

              <p className="mt-4 text-sm text-white/70">
                هدف المكافأة
              </p>

              <p className="mt-1 text-2xl font-bold">
                {
                  summary.reward_threshold
                }{" "}
                نقطة
              </p>

              <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#e5bb76] transition-all"
                  style={{
                    width:
                      `${rewardProgress}%`,
                  }}
                />
              </div>

              <p className="mt-3 text-sm leading-6 text-white/70">
                {summary.reward_eligible
                  ? "وصلت إلى حد المكافأة."
                  : `باقي لك ${summary.points_to_reward} نقطة للوصول إلى حد المكافأة.`}
              </p>
            </div>
          </div>
        </section>

        {/* Reward status */}
        {summary.reward_eligible ? (
          <section className="mb-6 rounded-3xl border border-green-200 bg-green-50 p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                <CheckCircle2
                  size={25}
                />
              </div>

              <div>
                <h2 className="text-lg font-bold text-green-900">
                  مبروك! وصلت إلى حد المكافأة
                </h2>

                <p className="mt-2 text-sm leading-7 text-green-800">
                  رصيدك الحالي يؤهلك للدخول في المكافآت أو السحوبات التي تحددها الأكاديمية.
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
                <Gift
                  size={25}
                />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  استمر في جمع النقاط
                </h2>

                <p className="mt-2 text-sm leading-7 text-[#758397]">
                  تحتاج إلى{" "}
                  <strong>
                    {
                      summary.points_to_reward
                    }{" "}
                    نقطة
                  </strong>{" "}
                  إضافية للوصول إلى حد المكافأة.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Cards */}
        <div className="mb-7 grid gap-5 md:grid-cols-3">
          <StatCard
            icon={
              <Award
                size={22}
              />
            }
            label="إجمالي النقاط"
            value={`${summary.total_points}`}
            description="مجموع النقاط المكتسبة"
          />

          <StatCard
            icon={
              <Star
                size={22}
              />
            }
            label="عدد النجوم"
            value={`${summary.stars} / ${summary.max_stars}`}
            description={`كل ${summary.points_per_star} نقطة = نجمة`}
          />

          <StatCard
            icon={
              <Medal
                size={22}
              />
            }
            label="حد المكافأة"
            value={`${summary.reward_threshold}`}
            description="النقاط المطلوبة للتأهل"
          />
        </div>

        {/* Next star */}
        <section className="mb-7 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-bold">
                تقدمك نحو النجمة التالية
              </h2>

              <p className="mt-2 text-sm text-[#758397]">
                {summary.stars >=
                summary.max_stars
                  ? "وصلت إلى الحد الأعلى من النجوم."
                  : `باقي لك ${summary.points_to_next_star} نقطة للحصول على النجمة التالية.`}
              </p>
            </div>

            <Star
              size={30}
              className="fill-[#f4d49d] text-[#b88739]"
            />
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#eee8df]">
            <div
              className="h-full rounded-full bg-[#b88739] transition-all"
              style={{
                width:
                  `${
                    summary.stars >=
                    summary.max_stars
                      ? 100
                      : starProgress
                  }%`,
              }}
            />
          </div>
        </section>

        {/* Ledger */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Award
              size={21}
              className="text-[#b88739]"
            />

            <h2 className="text-xl font-bold">
              سجل النقاط
            </h2>
          </div>

          {ledger.length ===
          0 ? (
            <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-9 text-center">
              <Gift
                size={44}
                className="mx-auto text-[#b88739]"
              />

              <h3 className="mt-4 font-bold">
                لا توجد نقاط حتى الآن
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#758397]">
                ستظهر هنا جميع النقاط التي تحصل عليها من البرامج التدريبية والمكافآت.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-[#eee3d3] bg-white shadow-sm">
              {ledger.map(
                (
                  item,
                  index
                ) => (
                  <div
                    key={
                      item.id
                    }
                    className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between ${
                      index !==
                      ledger.length -
                        1
                        ? "border-b border-[#f0ebe3]"
                        : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          item.points >=
                          0
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        <Award
                          size={19}
                        />
                      </div>

                      <div>
                        <p className="font-bold">
                          {transactionLabel(
                            item.transaction_type
                          )}
                        </p>

                        {item.note && (
                          <p className="mt-1 text-sm text-[#758397]">
                            {
                              item.note
                            }
                          </p>
                        )}

                        <p className="mt-1 text-xs text-[#9aa3af]">
                          {formatDate(
                            item.created_at
                          )}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`text-lg font-bold ${
                        item.points >=
                        0
                          ? "text-green-700"
                          : "text-red-700"
                      }`}
                    >
                      {item.points >
                      0
                        ? "+"
                        : ""}
                      {
                        item.points
                      }{" "}
                      نقطة
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </div>

      <p className="mt-4 text-sm text-[#758397]">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold">
        {value}
      </p>

      <p className="mt-2 text-xs leading-6 text-[#8a96a5]">
        {description}
      </p>
    </div>
  );
}
