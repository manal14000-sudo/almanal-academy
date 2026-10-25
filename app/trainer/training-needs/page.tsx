"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Target,
  X,
} from "lucide-react";

type CatalogItemType =
  | "program"
  | "skill"
  | "knowledge";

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

type ResponseType =
  | "catalog"
  | "suggestion";

type NeedStatus =
  | "active"
  | "reviewed"
  | "converted_to_program"
  | "archived";

type CatalogItem = {
  id: string;
  title: string;
  item_type: CatalogItemType;
  category: string | null;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type TrainingNeedResponse = {
  id: string;
  trainee_id: string;
  catalog_item_id: string | null;
  response_type: ResponseType;
  suggested_title: string | null;
  suggested_item_type: CatalogItemType | null;
  need_level: NeedLevel;
  experience_level: ExperienceLevel;
  preferred_training_type: TrainingType;
  preferred_time: string | null;
  notes: string | null;
  notify_when_available: boolean;
  status: NeedStatus;
  created_at: string;
  updated_at: string;
};

type SelectedNeed = {
  catalogItemId: string;
  needLevel: NeedLevel;
  experienceLevel: ExperienceLevel;
  preferredTrainingType: TrainingType;
  preferredTime: string;
  notes: string;
  notifyWhenAvailable: boolean;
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

function getItemTypeLabel(
  value: CatalogItemType
) {
  switch (value) {
    case "program":
      return "برنامج تدريبي";

    case "skill":
      return "مهارة";

    case "knowledge":
      return "معرفة";

    default:
      return value;
  }
}

function getNeedLabel(
  value: NeedLevel
) {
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

function getExperienceLabel(
  value: ExperienceLevel
) {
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

function getTrainingTypeLabel(
  value: TrainingType
) {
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

function formatDate(
  value: string
) {
  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return "";
  }
}

export default function TrainingNeedsPage() {
  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [userId, setUserId] =
    useState("");

  const [catalog, setCatalog] =
    useState<CatalogItem[]>([]);

  const [responses, setResponses] =
    useState<TrainingNeedResponse[]>([]);

  const [selectedNeeds, setSelectedNeeds] =
    useState<SelectedNeed[]>([]);

  const [showSuggestion, setShowSuggestion] =
    useState(false);

  const [suggestedTitle, setSuggestedTitle] =
    useState("");

  const [
    suggestedItemType,
    setSuggestedItemType,
  ] =
    useState<CatalogItemType>(
      "program"
    );

  const [
    suggestionNeedLevel,
    setSuggestionNeedLevel,
  ] =
    useState<NeedLevel>(
      "high"
    );

  const [
    suggestionExperienceLevel,
    setSuggestionExperienceLevel,
  ] =
    useState<ExperienceLevel>(
      "beginner"
    );

  const [
    suggestionTrainingType,
    setSuggestionTrainingType,
  ] =
    useState<TrainingType>(
      "live_remote"
    );

  const [
    suggestionPreferredTime,
    setSuggestionPreferredTime,
  ] =
    useState("");

  const [
    suggestionNotes,
    setSuggestionNotes,
  ] =
    useState("");

  const [
    suggestionNotify,
    setSuggestionNotify,
  ] =
    useState(true);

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
        "يجب تسجيل الدخول أولًا."
      );

      setLoading(false);
      return;
    }

    try {
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,
            },

            cache:
              "no-store",
          }
        );

      if (!userResponse.ok) {
        throw new Error(
          "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول من جديد."
        );
      }

      const user =
        await userResponse.json();

      setUserId(
        user.id
      );

      const headers = {
        apikey:
          supabaseKey,

        Authorization:
          `Bearer ${accessToken}`,
      };

      const [
        catalogResponse,
        responsesResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/training_need_catalog?is_active=eq.true&select=*&order=sort_order.asc,created_at.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/training_need_responses?trainee_id=eq.${encodeURIComponent(
              user.id
            )}&select=*&order=created_at.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (!catalogResponse.ok) {
        throw new Error(
          "تعذر تحميل قائمة الاحتياجات التدريبية."
        );
      }

      if (!responsesResponse.ok) {
        throw new Error(
          "تعذر تحميل احتياجاتك التدريبية السابقة."
        );
      }

      const catalogData:
        CatalogItem[] =
        await catalogResponse.json();

      const responsesData:
        TrainingNeedResponse[] =
        await responsesResponse.json();

      setCatalog(
        catalogData
      );

      setResponses(
        responsesData
      );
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

  const alreadySelectedIds =
    useMemo(() => {
      return new Set(
        responses
          .filter(
            (response) =>
              response.response_type ===
                "catalog" &&
              response.catalog_item_id
          )
          .map(
            (response) =>
              response.catalog_item_id as string
          )
      );
    }, [responses]);

  function isSelected(
    catalogItemId: string
  ) {
    return selectedNeeds.some(
      (item) =>
        item.catalogItemId ===
        catalogItemId
    );
  }

  function toggleCatalogItem(
    item: CatalogItem
  ) {
    if (
      alreadySelectedIds.has(
        item.id
      )
    ) {
      return;
    }

    if (
      isSelected(
        item.id
      )
    ) {
      setSelectedNeeds(
        (current) =>
          current.filter(
            (selected) =>
              selected.catalogItemId !==
              item.id
          )
      );

      return;
    }

    setSelectedNeeds(
      (current) => [
        ...current,
        {
          catalogItemId:
            item.id,

          needLevel:
            "high",

          experienceLevel:
            "beginner",

          preferredTrainingType:
            "live_remote",

          preferredTime:
            "",

          notes:
            "",

          notifyWhenAvailable:
            true,
        },
      ]
    );
  }

  function updateSelectedNeed(
    catalogItemId: string,
    patch:
      Partial<SelectedNeed>
  ) {
    setSelectedNeeds(
      (current) =>
        current.map(
          (item) =>
            item.catalogItemId ===
            catalogItemId
              ? {
                  ...item,
                  ...patch,
                }
              : item
        )
    );
  }

  function getCatalogItem(
    id: string | null
  ) {
    if (!id) {
      return null;
    }

    return (
      catalog.find(
        (item) =>
          item.id === id
      ) || null
    );
  }

  function getResponseTitle(
    response:
      TrainingNeedResponse
  ) {
    if (
      response.response_type ===
      "suggestion"
    ) {
      return (
        response.suggested_title ||
        "اقتراح تدريبي"
      );
    }

    return (
      getCatalogItem(
        response.catalog_item_id
      )?.title ||
      "بند تدريبي"
    );
  }

  function getResponseTypeLabel(
    response:
      TrainingNeedResponse
  ) {
    if (
      response.response_type ===
      "suggestion"
    ) {
      return response.suggested_item_type
        ? getItemTypeLabel(
            response.suggested_item_type
          )
        : "اقتراح";
    }

    const item =
      getCatalogItem(
        response.catalog_item_id
      );

    return item
      ? getItemTypeLabel(
          item.item_type
        )
      : "بند تدريبي";
  }

  function resetSuggestion() {
    setSuggestedTitle("");
    setSuggestedItemType(
      "program"
    );
    setSuggestionNeedLevel(
      "high"
    );
    setSuggestionExperienceLevel(
      "beginner"
    );
    setSuggestionTrainingType(
      "live_remote"
    );
    setSuggestionPreferredTime(
      ""
    );
    setSuggestionNotes(
      ""
    );
    setSuggestionNotify(
      true
    );
  }

  async function handleSubmit() {
    setError("");
    setSuccess("");

    if (!userId) {
      setError(
        "انتهت جلسة تسجيل الدخول."
      );

      return;
    }

    const hasSuggestion =
      showSuggestion &&
      suggestedTitle.trim().length >
        0;

    if (
      selectedNeeds.length ===
        0 &&
      !hasSuggestion
    ) {
      setError(
        "يرجى اختيار برنامج أو مهارة أو معرفة واحدة على الأقل، أو إضافة اقتراح جديد."
      );

      return;
    }

    if (
      showSuggestion &&
      !suggestedTitle.trim()
    ) {
      setError(
        "يرجى كتابة عنوان البرنامج أو المهارة أو المعرفة المقترحة."
      );

      return;
    }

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

      return;
    }

    const payload:
      Array<
        Record<
          string,
          unknown
        >
      > =
      selectedNeeds.map(
        (item) => ({
          trainee_id:
            userId,

          catalog_item_id:
            item.catalogItemId,

          response_type:
            "catalog",

          suggested_title:
            null,

          suggested_item_type:
            null,

          need_level:
            item.needLevel,

          experience_level:
            item.experienceLevel,

          preferred_training_type:
            item.preferredTrainingType,

          preferred_time:
            item.preferredTime ||
            null,

          notes:
            item.notes.trim() ||
            null,

          notify_when_available:
            item.notifyWhenAvailable,

          status:
            "active",
        })
      );

    if (
      hasSuggestion
    ) {
      payload.push({
        trainee_id:
          userId,

        catalog_item_id:
          null,

        response_type:
          "suggestion",

        suggested_title:
          suggestedTitle.trim(),

        suggested_item_type:
          suggestedItemType,

        need_level:
          suggestionNeedLevel,

        experience_level:
          suggestionExperienceLevel,

        preferred_training_type:
          suggestionTrainingType,

        preferred_time:
          suggestionPreferredTime ||
          null,

        notes:
          suggestionNotes.trim() ||
          null,

        notify_when_available:
          suggestionNotify,

        status:
          "active",
      });
    }

    setSaving(true);

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/training_need_responses`,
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

              Prefer:
                "return=representation",
            },

            body:
              JSON.stringify(
                payload
              ),
          }
        );

      if (!response.ok) {
        const result =
          await response
            .json()
            .catch(
              () => null
            );

        throw new Error(
          result?.message ||
            "تعذر إرسال تقييم الاحتياج التدريبي."
        );
      }

      const data:
        TrainingNeedResponse[] =
        await response.json();

      setResponses(
        (current) => [
          ...data,
          ...current,
        ]
      );

      setSelectedNeeds(
        []
      );

      resetSuggestion();

      setShowSuggestion(
        false
      );

      setSuccess(
        "تم إرسال احتياجاتك التدريبية بنجاح. شكرًا لمساهمتك في تطوير البرامج التدريبية."
      );

      window.scrollTo({
        top: 0,
        behavior:
          "smooth",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء الإرسال."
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
            size={34}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل تقييم الاحتياج التدريبي...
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
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10">
        <Link
          href="/student"
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
        >
          <ArrowRight
            size={16}
          />

          العودة إلى حسابي
        </Link>

        <section className="mb-7 overflow-hidden rounded-3xl bg-[#102f4c] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#e7c990]">
                <Sparkles
                  size={19}
                />

                <p className="text-sm font-bold">
                  نطوّر برامجنا بناءً على احتياجك
                </p>
              </div>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                تقييم الاحتياج التدريبي
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80">
                اختر البرامج أو المهارات أو المعارف التي ترغب في تطويرها، وحدد درجة احتياجك لها. وإذا لم تجد ما تبحث عنه يمكنك إضافة اقتراح جديد.
              </p>
            </div>

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/10 text-[#e7c990]">
              <ClipboardList
                size={36}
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
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-800">
            <CheckCircle2
              size={19}
              className="mt-0.5 shrink-0"
            />

            {success}
          </div>
        )}

        <section className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                <Target
                  size={22}
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  ما احتياجاتك التدريبية؟
                </h2>

                <p className="mt-1 text-sm leading-7 text-[#758397]">
                  يمكنك اختيار أكثر من برنامج أو مهارة أو معرفة.
                </p>
              </div>
            </div>
          </div>

          {catalog.length ===
          0 ? (
            <div className="rounded-3xl border border-dashed border-[#d9ccb9] bg-[#fcfaf6] px-6 py-12 text-center">
              <BookOpen
                size={42}
                className="mx-auto text-[#b88739]"
              />

              <h3 className="mt-4 text-lg font-bold">
                لا توجد بنود متاحة حاليًا
              </h3>

              <p className="mt-2 text-sm text-[#758397]">
                يمكنك إضافة احتياج مقترح من القسم الموجود بالأسفل.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {catalog.map(
                (item) => {
                  const selected =
                    isSelected(
                      item.id
                    );

                  const alreadySubmitted =
                    alreadySelectedIds.has(
                      item.id
                    );

                  return (
                    <button
                      key={
                        item.id
                      }
                      type="button"
                      disabled={
                        alreadySubmitted
                      }
                      onClick={() =>
                        toggleCatalogItem(
                          item
                        )
                      }
                      className={`relative rounded-2xl border p-5 text-right transition ${
                        alreadySubmitted
                          ? "cursor-not-allowed border-[#e1e4e7] bg-[#f7f7f7] opacity-70"
                          : selected
                            ? "border-[#b88739] bg-[#fffaf2] shadow-sm"
                            : "border-[#eee3d3] bg-white hover:border-[#d8bd91] hover:bg-[#fffdf9]"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                            alreadySubmitted
                              ? "border-green-200 bg-green-50 text-green-700"
                              : selected
                                ? "border-[#b88739] bg-[#b88739] text-white"
                                : "border-[#cfc5b7] bg-white"
                          }`}
                        >
                          {alreadySubmitted ? (
                            <CheckCircle2
                              size={17}
                            />
                          ) : selected ? (
                            <Check
                              size={17}
                            />
                          ) : null}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#f7eddf] px-3 py-1 text-xs font-bold text-[#a8752e]">
                              {getItemTypeLabel(
                                item.item_type
                              )}
                            </span>

                            {item.category && (
                              <span className="rounded-full bg-[#f3f5f7] px-3 py-1 text-xs font-bold text-[#657487]">
                                {
                                  item.category
                                }
                              </span>
                            )}

                            {alreadySubmitted && (
                              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                                تم اختياره سابقًا
                              </span>
                            )}
                          </div>

                          <h3 className="mt-3 text-base font-bold sm:text-lg">
                            {
                              item.title
                            }
                          </h3>

                          {item.description && (
                            <p className="mt-2 text-sm leading-7 text-[#758397]">
                              {
                                item.description
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          )}

          {selectedNeeds.length >
            0 && (
            <div className="mt-8">
              <div className="mb-4">
                <h3 className="text-lg font-bold">
                  تفاصيل الاحتياجات المختارة
                </h3>

                <p className="mt-1 text-sm text-[#758397]">
                  حدّد مستوى حاجتك لكل بند بشكل مستقل.
                </p>
              </div>

              <div className="space-y-5">
                {selectedNeeds.map(
                  (
                    selected
                  ) => {
                    const item =
                      catalog.find(
                        (
                          catalogItem
                        ) =>
                          catalogItem.id ===
                          selected.catalogItemId
                      );

                    if (
                      !item
                    ) {
                      return null;
                    }

                    return (
                      <div
                        key={
                          selected.catalogItemId
                        }
                        className="rounded-3xl border border-[#eadfce] bg-[#fcfaf6] p-5"
                      >
                        <div className="mb-5 flex items-start justify-between gap-4">
                          <div>
                            <span className="text-xs font-bold text-[#b88739]">
                              {getItemTypeLabel(
                                item.item_type
                              )}
                            </span>

                            <h4 className="mt-1 text-lg font-bold">
                              {
                                item.title
                              }
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              toggleCatalogItem(
                                item
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ded5c7] bg-white text-[#647487]"
                          >
                            <X
                              size={17}
                            />
                          </button>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-bold">
                              مستوى حاجتك للتدريب
                            </label>

                            <select
                              value={
                                selected.needLevel
                              }
                              onChange={(
                                event
                              ) =>
                                updateSelectedNeed(
                                  selected.catalogItemId,
                                  {
                                    needLevel:
                                      event.target
                                        .value as NeedLevel,
                                  }
                                )
                              }
                              className="input-style"
                            >
                              <option value="low">
                                منخفض
                              </option>

                              <option value="medium">
                                متوسط
                              </option>

                              <option value="high">
                                مرتفع
                              </option>

                              <option value="very_high">
                                مرتفع جدًا
                              </option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-bold">
                              مستوى خبرتك الحالي
                            </label>

                            <select
                              value={
                                selected.experienceLevel
                              }
                              onChange={(
                                event
                              ) =>
                                updateSelectedNeed(
                                  selected.catalogItemId,
                                  {
                                    experienceLevel:
                                      event.target
                                        .value as ExperienceLevel,
                                  }
                                )
                              }
                              className="input-style"
                            >
                              <option value="beginner">
                                مبتدئ
                              </option>

                              <option value="intermediate">
                                متوسط
                              </option>

                              <option value="advanced">
                                متقدم
                              </option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-bold">
                              نوع التدريب المفضل
                            </label>

                            <select
                              value={
                                selected.preferredTrainingType
                              }
                              onChange={(
                                event
                              ) =>
                                updateSelectedNeed(
                                  selected.catalogItemId,
                                  {
                                    preferredTrainingType:
                                      event.target
                                        .value as TrainingType,
                                  }
                                )
                              }
                              className="input-style"
                            >
                              <option value="live_remote">
                                عن بُعد مباشر
                              </option>

                              <option value="in_person">
                                حضوري
                              </option>

                              <option value="asynchronous">
                                غير متزامن
                              </option>
                            </select>
                          </div>

                          <TimeSelect
                            value={
                              selected.preferredTime
                            }
                            onChange={(
                              value
                            ) =>
                              updateSelectedNeed(
                                selected.catalogItemId,
                                {
                                  preferredTime:
                                    value,
                                }
                              )
                            }
                          />
                        </div>

                        <div className="mt-5">
                          <label className="mb-2 block text-sm font-bold">
                            ملاحظات أو هدفك من التدريب
                          </label>

                          <textarea
                            rows={3}
                            value={
                              selected.notes
                            }
                            onChange={(
                              event
                            ) =>
                              updateSelectedNeed(
                                selected.catalogItemId,
                                {
                                  notes:
                                    event.target
                                      .value,
                                }
                              )
                            }
                            placeholder="اختياري — اكتب ما تريد تطويره أو تعلمه..."
                            className="input-style resize-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            updateSelectedNeed(
                              selected.catalogItemId,
                              {
                                notifyWhenAvailable:
                                  !selected.notifyWhenAvailable,
                              }
                            )
                          }
                          className="mt-5 flex w-full items-start gap-3 rounded-2xl border border-[#eadfce] bg-white p-4 text-right"
                        >
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                              selected.notifyWhenAvailable
                                ? "border-[#b88739] bg-[#b88739] text-white"
                                : "border-[#cfc5b7] bg-white"
                            }`}
                          >
                            {selected.notifyWhenAvailable && (
                              <CheckCircle2
                                size={15}
                              />
                            )}
                          </span>

                          <span>
                            <span className="flex items-center gap-2 font-bold">
                              <Bell
                                size={16}
                              />

                              إشعاري عند توفر برنامج مناسب
                            </span>

                            <span className="mt-1 block text-xs leading-6 text-[#758397]">
                              سيتم استخدام هذا الخيار لإبلاغك عند طرح برنامج يناسب هذا الاحتياج.
                            </span>
                          </span>
                        </button>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

          <div className="my-8 border-t border-[#eee3d3]" />

          <section className="rounded-3xl border border-[#eadfce] bg-[#fcfaf6] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  <Lightbulb
                    size={22}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-bold">
                    لم تجد احتياجك؟
                  </h3>

                  <p className="mt-1 text-sm leading-7 text-[#758397]">
                    اقترح برنامجًا أو مهارة أو معرفة ترغب في تعلمها.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (
                    showSuggestion
                  ) {
                    resetSuggestion();
                  }

                  setShowSuggestion(
                    !showSuggestion
                  );
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#b88739] bg-white px-5 py-3 font-bold text-[#a8752e]"
              >
                {showSuggestion ? (
                  <>
                    <X
                      size={18}
                    />

                    إلغاء
                  </>
                ) : (
                  <>
                    <Plus
                      size={18}
                    />

                    إضافة اقتراح
                  </>
                )}
              </button>
            </div>

            {showSuggestion && (
              <div className="mt-6 border-t border-[#eadfce] pt-6">
                <div className="grid gap-5 md:grid-cols-2">
                  <Field
                    label="اسم البرنامج أو المهارة أو المعرفة *"
                    value={
                      suggestedTitle
                    }
                    onChange={
                      setSuggestedTitle
                    }
                    placeholder="مثال: تحليل البيانات باستخدام الذكاء الاصطناعي"
                  />

                  <div>
                    <label className="mb-2 block text-sm font-bold">
                      نوع الاقتراح *
                    </label>

                    <select
                      value={
                        suggestedItemType
                      }
                      onChange={(
                        event
                      ) =>
                        setSuggestedItemType(
                          event.target
                            .value as CatalogItemType
                        )
                      }
                      className="input-style"
                    >
                      <option value="program">
                        برنامج تدريبي
                      </option>

                      <option value="skill">
                        مهارة
                      </option>

                      <option value="knowledge">
                        معرفة
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold">
                      مستوى حاجتك
                    </label>

                    <select
                      value={
                        suggestionNeedLevel
                      }
                      onChange={(
                        event
                      ) =>
                        setSuggestionNeedLevel(
                          event.target
                            .value as NeedLevel
                        )
                      }
                      className="input-style"
                    >
                      <option value="low">
                        منخفض
                      </option>

                      <option value="medium">
                        متوسط
                      </option>

                      <option value="high">
                        مرتفع
                      </option>

                      <option value="very_high">
                        مرتفع جدًا
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold">
                      مستوى خبرتك الحالي
                    </label>

                    <select
                      value={
                        suggestionExperienceLevel
                      }
                      onChange={(
                        event
                      ) =>
                        setSuggestionExperienceLevel(
                          event.target
                            .value as ExperienceLevel
                        )
                      }
                      className="input-style"
                    >
                      <option value="beginner">
                        مبتدئ
                      </option>

                      <option value="intermediate">
                        متوسط
                      </option>

                      <option value="advanced">
                        متقدم
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold">
                      نوع التدريب المفضل
                    </label>

                    <select
                      value={
                        suggestionTrainingType
                      }
                      onChange={(
                        event
                      ) =>
                        setSuggestionTrainingType(
                          event.target
                            .value as TrainingType
                        )
                      }
                      className="input-style"
                    >
                      <option value="live_remote">
                        عن بُعد مباشر
                      </option>

                      <option value="in_person">
                        حضوري
                      </option>

                      <option value="asynchronous">
                        غير متزامن
                      </option>
                    </select>
                  </div>

                  <TimeSelect
                    value={
                      suggestionPreferredTime
                    }
                    onChange={
                      setSuggestionPreferredTime
                    }
                  />
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-sm font-bold">
                    تفاصيل إضافية
                  </label>

                  <textarea
                    rows={4}
                    value={
                      suggestionNotes
                    }
                    onChange={(
                      event
                    ) =>
                      setSuggestionNotes(
                        event.target
                          .value
                      )
                    }
                    placeholder="اكتب ما ترغب في تعلمه أو الهدف من هذا الاحتياج..."
                    className="input-style resize-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSuggestionNotify(
                      !suggestionNotify
                    )
                  }
                  className="mt-5 flex w-full items-start gap-3 rounded-2xl border border-[#eadfce] bg-white p-4 text-right"
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                      suggestionNotify
                        ? "border-[#b88739] bg-[#b88739] text-white"
                        : "border-[#cfc5b7] bg-white"
                    }`}
                  >
                    {suggestionNotify && (
                      <CheckCircle2
                        size={15}
                      />
                    )}
                  </span>

                  <span>
                    <span className="flex items-center gap-2 font-bold">
                      <Bell
                        size={16}
                      />

                      إشعاري عند توفر برنامج مناسب
                    </span>

                    <span className="mt-1 block text-xs leading-6 text-[#758397]">
                      سيتم إشعارك إذا تم طرح برنامج يناسب هذا الاقتراح.
                    </span>
                  </span>
                </button>
              </div>
            )}
          </section>

          <div className="mt-7 rounded-2xl bg-[#f8f5ef] p-4 text-sm leading-7 text-[#647487]">
            اختر ما تحتاجه فقط. يمكنك العودة لاحقًا وإضافة احتياجات أخرى إذا ظهرت برامج أو مهارات جديدة.
          </div>

          <button
            type="button"
            onClick={
              handleSubmit
            }
            disabled={
              saving
            }
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#b88739] px-6 py-4 font-bold text-white transition hover:bg-[#a8752e] disabled:opacity-60 sm:w-auto"
          >
            {saving ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />

                جاري الإرسال...
              </>
            ) : (
              <>
                <Save
                  size={18}
                />

                إرسال تقييم الاحتياج
              </>
            )}
          </button>
        </section>

        {responses.length >
          0 && (
          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-xl font-bold">
                احتياجاتي التدريبية
              </h2>

              <p className="mt-1 text-sm text-[#758397]">
                البرامج والمهارات والمعارف التي سبق أن اخترتها أو اقترحتها.
              </p>
            </div>

            <div className="space-y-4">
              {responses.map(
                (response) => (
                  <article
                    key={
                      response.id
                    }
                    className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-[#f7eddf] px-3 py-1 text-xs font-bold text-[#a8752e]">
                            {getResponseTypeLabel(
                              response
                            )}
                          </span>

                          {response.response_type ===
                            "suggestion" && (
                            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                              اقتراح خاص
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 text-lg font-bold">
                          {getResponseTitle(
                            response
                          )}
                        </h3>

                        {response.notes && (
                          <p className="mt-2 text-sm leading-7 text-[#758397]">
                            {
                              response.notes
                            }
                          </p>
                        )}
                      </div>

                      <div className="text-xs text-[#8792a0]">
                        {formatDate(
                          response.created_at
                        )}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <Badge
                        text={`الحاجة: ${getNeedLabel(
                          response.need_level
                        )}`}
                      />

                      <Badge
                        text={`الخبرة: ${getExperienceLabel(
                          response.experience_level
                        )}`}
                      />

                      <Badge
                        text={getTrainingTypeLabel(
                          response.preferred_training_type
                        )}
                      />

                      {response.preferred_time && (
                        <Badge
                          text={`الوقت: ${response.preferred_time}`}
                        />
                      )}

                      {response.notify_when_available && (
                        <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                          إشعار عند توفر برنامج مناسب
                        </span>
                      )}
                    </div>
                  </article>
                )
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (
    value: string
  ) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">
        {label}
      </label>

      <input
        type="text"
        value={value}
        onChange={(
          event
        ) =>
          onChange(
            event.target.value
          )
        }
        placeholder={
          placeholder
        }
        className="input-style"
      />
    </div>
  );
}

function TimeSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (
    value: string
  ) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">
        الوقت المناسب للتدريب
      </label>

      <select
        value={value}
        onChange={(
          event
        ) =>
          onChange(
            event.target.value
          )
        }
        className="input-style"
      >
        <option value="">
          اختر الوقت
        </option>

        <option value="صباحي">
          صباحي
        </option>

        <option value="مسائي">
          مسائي
        </option>
      </select>
    </div>
  );
}

function Badge({
  text,
}: {
  text: string;
}) {
  return (
    <span className="rounded-full bg-[#f3f5f7] px-3 py-1.5 text-xs font-bold text-[#657487]">
      {text}
    </span>
  );
}
