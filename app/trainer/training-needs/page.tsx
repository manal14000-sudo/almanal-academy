"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Filter,
  Loader2,
  Search,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

type NeedLevel =
  | "low"
  | "medium"
  | "high"
  | "very_high";

type ExperienceLevel =
  | "beginner"
  | "intermediate"
  | "advanced";

type TrainingType =
  | "in_person"
  | "live_remote"
  | "asynchronous";

type NeedStatus =
  | "active"
  | "reviewed"
  | "converted_to_program"
  | "archived";

type TrainingNeed = {
  id: string;
  trainee_id: string;
  training_field: string;
  skill_or_topic: string;
  need_level: NeedLevel;
  experience_level: ExperienceLevel;
  preferred_training_type: TrainingType;
  preferred_time: string | null;
  need_reason: string | null;
  suggested_program: string | null;
  notify_when_available: boolean;
  status: NeedStatus;
  created_at: string;
  updated_at: string;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  gender: string | null;
  qualification: string | null;
};

function getAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function getNeedLevelLabel(value: NeedLevel) {
  switch (value) {
    case "low":
      return "منخفض";

    case "medium":
      return "متوسط";

    case "high":
      return "مرتفع";

    case "very_high":
      return "مرتفع جدًا";

    default:
      return value;
  }
}

function getExperienceLabel(value: ExperienceLevel) {
  switch (value) {
    case "beginner":
      return "مبتدئ";

    case "intermediate":
      return "متوسط";

    case "advanced":
      return "متقدم";

    default:
      return value;
  }
}

function getTrainingTypeLabel(value: TrainingType) {
  switch (value) {
    case "in_person":
      return "حضوري";

    case "live_remote":
      return "عن بُعد مباشر";

    case "asynchronous":
      return "غير متزامن";

    default:
      return value;
  }
}

function getStatusLabel(value: NeedStatus) {
  switch (value) {
    case "active":
      return "نشط";

    case "reviewed":
      return "تمت المراجعة";

    case "converted_to_program":
      return "تحوّل إلى برنامج";

    case "archived":
      return "مؤرشف";

    default:
      return value;
  }
}

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    ).format(new Date(value));
  } catch {
    return "";
  }
}

export default function TrainerTrainingNeedsPage() {
  const [loading, setLoading] =
    useState(true);

  const [savingId, setSavingId] =
    useState<string | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [needs, setNeeds] =
    useState<TrainingNeed[]>([]);

  const [profiles, setProfiles] =
    useState<Profile[]>([]);

  const [search, setSearch] =
    useState("");

  const [fieldFilter, setFieldFilter] =
    useState("all");

  const [levelFilter, setLevelFilter] =
    useState("all");

  const [typeFilter, setTypeFilter] =
    useState("all");

  const [statusFilter, setStatusFilter] =
    useState("all");

  useEffect(() => {
    loadPage();
  }, []);

  async function loadPage() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "تعذر الوصول إلى الحساب. يرجى تسجيل الدخول من جديد."
      );

      setLoading(false);
      return;
    }

    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${accessToken}`,
    };

    try {
      const [
        needsResponse,
        profilesResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/training_needs_assessments?select=*&order=created_at.desc`,
            {
              headers,
              cache: "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/profiles?select=id,full_name,email,phone,gender,qualification`,
            {
              headers,
              cache: "no-store",
            }
          ),
        ]);

      if (!needsResponse.ok) {
        const result =
          await needsResponse
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر تحميل الاحتياجات التدريبية."
        );
      }

      if (!profilesResponse.ok) {
        const result =
          await profilesResponse
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر تحميل بيانات المتدربين."
        );
      }

      const needsData:
        TrainingNeed[] =
        await needsResponse.json();

      const profilesData:
        Profile[] =
        await profilesResponse.json();

      setNeeds(needsData);
      setProfiles(profilesData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل الصفحة."
      );
    } finally {
      setLoading(false);
    }
  }

  function getProfile(
    traineeId: string
  ) {
    return (
      profiles.find(
        (profile) =>
          profile.id === traineeId
      ) || null
    );
  }

  const fieldOptions =
    useMemo(() => {
      return Array.from(
        new Set(
          needs.map(
            (item) =>
              item.training_field
          )
        )
      ).sort();
    }, [needs]);

  const filteredNeeds =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      return needs.filter(
        (item) => {
          const profile =
            getProfile(
              item.trainee_id
            );

          const matchesSearch =
            !query ||
            item.training_field
              .toLowerCase()
              .includes(query) ||
            item.skill_or_topic
              .toLowerCase()
              .includes(query) ||
            (
              item.need_reason ||
              ""
            )
              .toLowerCase()
              .includes(query) ||
            (
              profile?.full_name ||
              ""
            )
              .toLowerCase()
              .includes(query) ||
            (
              profile?.email ||
              ""
            )
              .toLowerCase()
              .includes(query);

          const matchesField =
            fieldFilter === "all" ||
            item.training_field ===
              fieldFilter;

          const matchesLevel =
            levelFilter === "all" ||
            item.need_level ===
              levelFilter;

          const matchesType =
            typeFilter === "all" ||
            item.preferred_training_type ===
              typeFilter;

          const matchesStatus =
            statusFilter === "all" ||
            item.status ===
              statusFilter;

          return (
            matchesSearch &&
            matchesField &&
            matchesLevel &&
            matchesType &&
            matchesStatus
          );
        }
      );
    }, [
      needs,
      profiles,
      search,
      fieldFilter,
      levelFilter,
      typeFilter,
      statusFilter,
    ]);

  const uniqueTrainees =
    useMemo(() => {
      return new Set(
        needs.map(
          (item) =>
            item.trainee_id
        )
      ).size;
    }, [needs]);

  const highPriorityCount =
    needs.filter(
      (item) =>
        item.need_level ===
          "high" ||
        item.need_level ===
          "very_high"
    ).length;

  const notifyCount =
    needs.filter(
      (item) =>
        item.notify_when_available
    ).length;

  const fieldStats =
    useMemo(() => {
      const counts =
        new Map<
          string,
          number
        >();

      needs.forEach(
        (item) => {
          counts.set(
            item.training_field,
            (
              counts.get(
                item.training_field
              ) || 0
            ) + 1
          );
        }
      );

      return Array.from(
        counts.entries()
      )
        .map(
          ([
            field,
            count,
          ]) => ({
            field,
            count,
          })
        )
        .sort(
          (a, b) =>
            b.count -
            a.count
        );
    }, [needs]);

  const topField =
    fieldStats[0] ||
    null;

  const needLevelStats =
    useMemo(() => {
      const levels: NeedLevel[] =
        [
          "very_high",
          "high",
          "medium",
          "low",
        ];

      return levels.map(
        (level) => ({
          level,
          count:
            needs.filter(
              (item) =>
                item.need_level ===
                level
            ).length,
        })
      );
    }, [needs]);

  const trainingTypeStats =
    useMemo(() => {
      const types:
        TrainingType[] = [
        "live_remote",
        "in_person",
        "asynchronous",
      ];

      return types.map(
        (type) => ({
          type,
          count:
            needs.filter(
              (item) =>
                item.preferred_training_type ===
                type
            ).length,
        })
      );
    }, [needs]);

  async function updateStatus(
    item: TrainingNeed,
    newStatus: NeedStatus
  ) {
    setError("");
    setSuccess("");
    setSavingId(item.id);

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "انتهت جلسة تسجيل الدخول."
      );

      setSavingId(null);
      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/training_needs_assessments?id=eq.${encodeURIComponent(
            item.id
          )}`,
          {
            method: "PATCH",

            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${accessToken}`,
              "Content-Type":
                "application/json",
              Prefer:
                "return=representation",
            },

            body:
              JSON.stringify({
                status:
                  newStatus,
              }),
          }
        );

      if (!response.ok) {
        const result =
          await response
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر تحديث حالة الاحتياج."
        );
      }

      const data:
        TrainingNeed[] =
        await response.json();

      if (data[0]) {
        setNeeds(
          (current) =>
            current.map(
              (need) =>
                need.id ===
                item.id
                  ? data[0]
                  : need
            )
        );
      }

      setSuccess(
        "تم تحديث حالة الاحتياج التدريبي."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحديث الحالة."
      );
    } finally {
      setSavingId(null);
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
            جاري تحميل الاحتياجات التدريبية...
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
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-10">
        <Link
          href="/trainer"
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
        >
          <ArrowRight
            size={16}
          />

          العودة إلى لوحة المدربة
        </Link>

        <section className="relative mb-7 overflow-hidden rounded-3xl bg-[#123552] p-6 text-white shadow-sm sm:p-8">
          <div className="absolute -left-20 -top-28 h-72 w-72 rounded-full border-[48px] border-white/5" />

          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#e8c98e]">
                <Sparkles
                  size={18}
                />

                <span className="text-sm font-bold">
                  تحليل احتياجات المتدربين
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                الاحتياج التدريبي
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">
                استعرضي احتياجات المتدربين، وحددي أكثر المجالات والمهارات طلبًا، ثم استخدمي النتائج في تصميم البرامج التدريبية القادمة.
              </p>
            </div>

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/10 text-[#e8c98e]">
              <Target
                size={38}
              />
            </div>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-800">
            <CheckCircle2
              size={19}
            />

            {success}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="إجمالي الاحتياجات"
            value={String(
              needs.length
            )}
            subtitle="احتياج تدريبي مسجل"
            icon={
              <Target
                size={23}
              />
            }
          />

          <StatCard
            title="عدد المتدربين"
            value={String(
              uniqueTrainees
            )}
            subtitle="شاركوا في التقييم"
            icon={
              <Users
                size={23}
              />
            }
          />

          <StatCard
            title="أولوية مرتفعة"
            value={String(
              highPriorityCount
            )}
            subtitle="مرتفع أو مرتفع جدًا"
            icon={
              <CircleDot
                size={23}
              />
            }
          />

          <StatCard
            title="طلب إشعار"
            value={String(
              notifyCount
            )}
            subtitle="عند توفر برنامج مناسب"
            icon={
              <BookOpenCheck
                size={23}
              />
            }
          />
        </section>

        <section className="mb-8 grid gap-5 xl:grid-cols-3">
          <div className="rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                <Target
                  size={20}
                />
              </div>

              <div>
                <h2 className="font-bold">
                  أكثر المجالات طلبًا
                </h2>

                <p className="text-xs text-[#7c8898]">
                  بحسب عدد الاحتياجات
                </p>
              </div>
            </div>

            {fieldStats.length ===
            0 ? (
              <EmptySmall />
            ) : (
              <div className="space-y-4">
                {fieldStats
                  .slice(
                    0,
                    6
                  )
                  .map(
                    (
                      item,
                      index
                    ) => {
                      const max =
                        topField
                          ?.count ||
                        1;

                      const percent =
                        Math.round(
                          (
                            item.count /
                            max
                          ) *
                            100
                        );

                      return (
                        <div
                          key={
                            item.field
                          }
                        >
                          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                            <span className="font-bold">
                              {index +
                                1}
                              .{" "}
                              {
                                item.field
                              }
                            </span>

                            <span className="text-[#8a96a5]">
                              {
                                item.count
                              }
                            </span>
                          </div>

                          <div className="h-2.5 overflow-hidden rounded-full bg-[#eee9e1]">
                            <div
                              className="h-full rounded-full bg-[#b88739]"
                              style={{
                                width:
                                  `${percent}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                <BarChart3
                  size={20}
                />
              </div>

              <div>
                <h2 className="font-bold">
                  مستوى الحاجة
                </h2>

                <p className="text-xs text-[#7c8898]">
                  توزيع درجات الأولوية
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {needLevelStats.map(
                (item) => {
                  const percent =
                    needs.length >
                    0
                      ? Math.round(
                          (
                            item.count /
                            needs.length
                          ) *
                            100
                        )
                      : 0;

                  return (
                    <div
                      key={
                        item.level
                      }
                    >
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-bold">
                          {getNeedLevelLabel(
                            item.level
                          )}
                        </span>

                        <span className="text-[#8a96a5]">
                          {
                            item.count
                          }{" "}
                          (
                          {
                            percent
                          }
                          %)
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-[#eee9e1]">
                        <div
                          className="h-full rounded-full bg-[#102f4c]"
                          style={{
                            width:
                              `${percent}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                <BookOpenCheck
                  size={20}
                />
              </div>

              <div>
                <h2 className="font-bold">
                  نوع التدريب المفضل
                </h2>

                <p className="text-xs text-[#7c8898]">
                  تفضيلات المتدربين
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {trainingTypeStats.map(
                (item) => {
                  const percent =
                    needs.length >
                    0
                      ? Math.round(
                          (
                            item.count /
                            needs.length
                          ) *
                            100
                        )
                      : 0;

                  return (
                    <div
                      key={
                        item.type
                      }
                    >
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-bold">
                          {getTrainingTypeLabel(
                            item.type
                          )}
                        </span>

                        <span className="text-[#8a96a5]">
                          {
                            item.count
                          }{" "}
                          (
                          {
                            percent
                          }
                          %)
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-[#eee9e1]">
                        <div
                          className="h-full rounded-full bg-[#b88739]"
                          style={{
                            width:
                              `${percent}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </section>

        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Filter
              size={18}
              className="text-[#b88739]"
            />

            <h2 className="font-bold">
              البحث والتصفية
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div className="relative">
              <Search
                size={17}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8c98a5]"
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
                placeholder="بحث بالاسم أو المجال أو المهارة..."
                className="input-style pr-11"
              />
            </div>

            <SelectFilter
              value={
                fieldFilter
              }
              onChange={
                setFieldFilter
              }
            >
              <option value="all">
                جميع المجالات
              </option>

              {fieldOptions.map(
                (field) => (
                  <option
                    key={
                      field
                    }
                    value={
                      field
                    }
                  >
                    {field}
                  </option>
                )
              )}
            </SelectFilter>

            <SelectFilter
              value={
                levelFilter
              }
              onChange={
                setLevelFilter
              }
            >
              <option value="all">
                جميع مستويات الحاجة
              </option>

              <option value="very_high">
                مرتفع جدًا
              </option>

              <option value="high">
                مرتفع
              </option>

              <option value="medium">
                متوسط
              </option>

              <option value="low">
                منخفض
              </option>
            </SelectFilter>

            <SelectFilter
              value={
                typeFilter
              }
              onChange={
                setTypeFilter
              }
            >
              <option value="all">
                جميع أنواع التدريب
              </option>

              <option value="live_remote">
                عن بُعد مباشر
              </option>

              <option value="in_person">
                حضوري
              </option>

              <option value="asynchronous">
                غير متزامن
              </option>
            </SelectFilter>

            <SelectFilter
              value={
                statusFilter
              }
              onChange={
                setStatusFilter
              }
            >
              <option value="all">
                جميع الحالات
              </option>

              <option value="active">
                نشط
              </option>

              <option value="reviewed">
                تمت المراجعة
              </option>

              <option value="converted_to_program">
                تحوّل إلى برنامج
              </option>

              <option value="archived">
                مؤرشف
              </option>
            </SelectFilter>
          </div>
        </section>

        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">
              جميع الاحتياجات التدريبية
            </h2>

            <p className="mt-1 text-sm text-[#758397]">
              يظهر حاليًا{" "}
              <strong>
                {
                  filteredNeeds.length
                }
              </strong>{" "}
              من{" "}
              <strong>
                {needs.length}
              </strong>{" "}
              احتياج.
            </p>
          </div>
        </div>

        {filteredNeeds.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#d9ccb9] bg-white px-6 py-16 text-center">
            <Target
              size={44}
              className="mx-auto text-[#b88739]"
            />

            <h3 className="mt-5 text-xl font-bold">
              لا توجد نتائج مطابقة
            </h3>

            <p className="mt-2 text-sm text-[#7c8898]">
              جرّبي تغيير خيارات البحث أو التصفية.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNeeds.map(
              (item) => {
                const profile =
                  getProfile(
                    item.trainee_id
                  );

                return (
                  <article
                    key={
                      item.id
                    }
                    className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <NeedLevelBadge
                            level={
                              item.need_level
                            }
                          />

                          <span className="rounded-full bg-[#f7eddf] px-3 py-1 text-xs font-bold text-[#a8752e]">
                            {
                              item.training_field
                            }
                          </span>

                          <StatusBadge
                            status={
                              item.status
                            }
                          />

                          {item.notify_when_available && (
                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                              يرغب بالإشعار
                            </span>
                          )}
                        </div>

                        <h3 className="mt-4 text-lg font-bold sm:text-xl">
                          {
                            item.skill_or_topic
                          }
                        </h3>

                        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#718096]">
                          <span>
                            المتدرب:{" "}
                            <strong className="text-[#102f4c]">
                              {profile?.full_name ||
                                "غير محدد"}
                            </strong>
                          </span>

                          {profile?.email && (
                            <span>
                              {
                                profile.email
                              }
                            </span>
                          )}

                          <span>
                            الخبرة:{" "}
                            <strong className="text-[#102f4c]">
                              {getExperienceLabel(
                                item.experience_level
                              )}
                            </strong>
                          </span>

                          <span>
                            المفضل:{" "}
                            <strong className="text-[#102f4c]">
                              {getTrainingTypeLabel(
                                item.preferred_training_type
                              )}
                            </strong>
                          </span>
                        </div>

                        {item.preferred_time && (
                          <p className="mt-3 text-sm text-[#718096]">
                            الوقت المناسب:{" "}
                            <strong className="text-[#102f4c]">
                              {
                                item.preferred_time
                              }
                            </strong>
                          </p>
                        )}

                        {item.need_reason && (
                          <div className="mt-4 rounded-2xl bg-[#faf8f4] p-4">
                            <p className="text-xs font-bold text-[#a8752e]">
                              سبب الحاجة
                            </p>

                            <p className="mt-2 text-sm leading-7 text-[#647487]">
                              {
                                item.need_reason
                              }
                            </p>
                          </div>
                        )}

                        {item.suggested_program && (
                          <div className="mt-3 rounded-2xl border border-[#eadfce] p-4">
                            <p className="text-xs font-bold text-[#a8752e]">
                              البرنامج المقترح من المتدرب
                            </p>

                            <p className="mt-2 text-sm leading-7">
                              {
                                item.suggested_program
                              }
                            </p>
                          </div>
                        )}

                        <p className="mt-4 text-xs text-[#919ba7]">
                          أُرسل في:{" "}
                          {formatDate(
                            item.created_at
                          )}
                        </p>
                      </div>

                      <div className="w-full shrink-0 xl:w-64">
                        <label className="mb-2 block text-xs font-bold text-[#7c8898]">
                          حالة الاحتياج
                        </label>

                        <div className="relative">
                          <select
                            value={
                              item.status
                            }
                            disabled={
                              savingId ===
                              item.id
                            }
                            onChange={(
                              event
                            ) =>
                              updateStatus(
                                item,
                                event.target
                                  .value as NeedStatus
                              )
                            }
                            className="input-style appearance-none"
                          >
                            <option value="active">
                              نشط
                            </option>

                            <option value="reviewed">
                              تمت المراجعة
                            </option>

                            <option value="converted_to_program">
                              تحوّل إلى برنامج
                            </option>

                            <option value="archived">
                              مؤرشف
                            </option>
                          </select>

                          {savingId ===
                          item.id ? (
                            <Loader2
                              size={17}
                              className="absolute left-4 top-1/2 -translate-y-1/2 animate-spin text-[#b88739]"
                            />
                          ) : (
                            <ChevronDown
                              size={17}
                              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8793a0]"
                            />
                          )}
                        </div>

                        <div className="mt-4 rounded-2xl bg-[#faf8f4] p-4">
                          <p className="text-xs text-[#7c8898]">
                            مستوى الحاجة
                          </p>

                          <p className="mt-1 font-bold">
                            {getNeedLevelLabel(
                              item.need_level
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee5d8] bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-4">
        <span className="text-sm text-[#728196]">
          {title}
        </span>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>
      </div>

      <div className="text-3xl font-bold">
        {value}
      </div>

      <p className="mt-2 text-xs text-[#8a96a5]">
        {subtitle}
      </p>
    </div>
  );
}

function SelectFilter({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (
    value: string
  ) => void;
  children:
    React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(
          event
        ) =>
          onChange(
            event.target.value
          )
        }
        className="input-style appearance-none pl-10"
      >
        {children}
      </select>

      <ChevronDown
        size={17}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8793a0]"
      />
    </div>
  );
}

function NeedLevelBadge({
  level,
}: {
  level: NeedLevel;
}) {
  if (
    level ===
    "very_high"
  ) {
    return (
      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
        مرتفع جدًا
      </span>
    );
  }

  if (
    level === "high"
  ) {
    return (
      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
        مرتفع
      </span>
    );
  }

  if (
    level === "medium"
  ) {
    return (
      <span className="rounded-full bg-[#fff4df] px-3 py-1 text-xs font-bold text-[#a8752e]">
        متوسط
      </span>
    );
  }

  return (
    <span className="rounded-full bg-[#f3f5f7] px-3 py-1 text-xs font-bold text-[#657487]">
      منخفض
    </span>
  );
}

function StatusBadge({
  status,
}: {
  status: NeedStatus;
}) {
  if (
    status ===
    "converted_to_program"
  ) {
    return (
      <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
        تحوّل إلى برنامج
      </span>
    );
  }

  if (
    status ===
    "reviewed"
  ) {
    return (
      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
        تمت المراجعة
      </span>
    );
  }

  if (
    status ===
    "archived"
  ) {
    return (
      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
        مؤرشف
      </span>
    );
  }

  return (
    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
      نشط
    </span>
  );
}

function EmptySmall() {
  return (
    <div className="py-8 text-center text-sm text-[#8a96a5]">
      لا توجد بيانات حتى الآن.
    </div>
  );
}
