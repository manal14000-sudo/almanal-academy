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
  Eye,
  EyeOff,
  FilePlus2,
  Filter,
  Lightbulb,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  Sparkles,
  Target,
  Trash2,
  Users,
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

type NeedStatus =
  | "active"
  | "reviewed"
  | "converted_to_program"
  | "archived";

type ResponseType =
  | "catalog"
  | "suggestion";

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

function getItemTypeLabel(value: CatalogItemType) {
  switch (value) {
    case "program":
      return "برنامج";

    case "skill":
      return "مهارة";

    case "knowledge":
      return "معرفة";

    default:
      return value;
  }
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

function getStatusLabel(
  value: NeedStatus
) {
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

  const [savingCatalog, setSavingCatalog] =
    useState(false);

  const [savingId, setSavingId] =
    useState<string | null>(null);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [catalog, setCatalog] =
    useState<CatalogItem[]>([]);

  const [responses, setResponses] =
    useState<TrainingNeedResponse[]>([]);

  const [profiles, setProfiles] =
    useState<Profile[]>([]);

  const [showCatalogForm, setShowCatalogForm] =
    useState(false);

  const [editingCatalogId, setEditingCatalogId] =
    useState<string | null>(null);

  const [catalogTitle, setCatalogTitle] =
    useState("");

  const [catalogType, setCatalogType] =
    useState<CatalogItemType>("program");

  const [catalogCategory, setCatalogCategory] =
    useState("");

  const [catalogDescription, setCatalogDescription] =
    useState("");

  const [catalogSortOrder, setCatalogSortOrder] =
    useState("1");

  const [catalogIsActive, setCatalogIsActive] =
    useState(true);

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

  const [responseTypeFilter, setResponseTypeFilter] =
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
        catalogResponse,
        responsesResponse,
        profilesResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/training_need_catalog?select=*&order=sort_order.asc,created_at.asc`,
            {
              headers,
              cache: "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/training_need_responses?select=*&order=created_at.desc`,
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

      if (!catalogResponse.ok) {
        const result =
          await catalogResponse
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر تحميل قائمة الاحتياجات التدريبية."
        );
      }

      if (!responsesResponse.ok) {
        const result =
          await responsesResponse
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر تحميل استجابات المتدربين."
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

      const catalogData:
        CatalogItem[] =
        await catalogResponse.json();

      const responsesData:
        TrainingNeedResponse[] =
        await responsesResponse.json();

      const profilesData:
        Profile[] =
        await profilesResponse.json();

      setCatalog(catalogData);
      setResponses(responsesData);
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

  function resetCatalogForm() {
    setEditingCatalogId(null);
    setCatalogTitle("");
    setCatalogType("program");
    setCatalogCategory("");
    setCatalogDescription("");
    setCatalogSortOrder(
      String(catalog.length + 1)
    );
    setCatalogIsActive(true);
  }

  function openNewCatalogForm() {
    resetCatalogForm();

    setCatalogSortOrder(
      String(catalog.length + 1)
    );

    setShowCatalogForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function editCatalogItem(
    item: CatalogItem
  ) {
    setEditingCatalogId(
      item.id
    );

    setCatalogTitle(
      item.title
    );

    setCatalogType(
      item.item_type
    );

    setCatalogCategory(
      item.category || ""
    );

    setCatalogDescription(
      item.description || ""
    );

    setCatalogSortOrder(
      String(item.sort_order)
    );

    setCatalogIsActive(
      item.is_active
    );

    setShowCatalogForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function saveCatalogItem() {
    setError("");
    setSuccess("");

    if (!catalogTitle.trim()) {
      setError(
        "يرجى كتابة عنوان البرنامج أو المهارة أو المعرفة."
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

    setSavingCatalog(true);

    try {
      const payload = {
        title:
          catalogTitle.trim(),

        item_type:
          catalogType,

        category:
          catalogCategory.trim() ||
          null,

        description:
          catalogDescription.trim() ||
          null,

        is_active:
          catalogIsActive,

        sort_order:
          Number(
            catalogSortOrder
          ) || 0,
      };

      if (editingCatalogId) {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/training_need_catalog?id=eq.${encodeURIComponent(
              editingCatalogId
            )}`,
            {
              method: "PATCH",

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
              .catch(() => null);

          throw new Error(
            result?.message ||
              "تعذر تحديث البند."
          );
        }

        const data:
          CatalogItem[] =
          await response.json();

        if (data[0]) {
          setCatalog(
            (current) =>
              current
                .map(
                  (item) =>
                    item.id ===
                    editingCatalogId
                      ? data[0]
                      : item
                )
                .sort(
                  (a, b) =>
                    a.sort_order -
                    b.sort_order
                )
          );
        }

        setSuccess(
          "تم تحديث البند بنجاح."
        );
      } else {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/training_need_catalog`,
            {
              method: "POST",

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
              .catch(() => null);

          throw new Error(
            result?.message ||
              "تعذر إضافة البند."
          );
        }

        const data:
          CatalogItem[] =
          await response.json();

        if (data[0]) {
          setCatalog(
            (current) =>
              [
                ...current,
                data[0],
              ].sort(
                (a, b) =>
                  a.sort_order -
                  b.sort_order
              )
          );
        }

        setSuccess(
          "تم إضافة البند بنجاح."
        );
      }

      resetCatalogForm();
      setShowCatalogForm(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء الحفظ."
      );
    } finally {
      setSavingCatalog(false);
    }
  }

  async function toggleCatalogActive(
    item: CatalogItem
  ) {
    setError("");
    setSuccess("");
    setSavingId(
      item.id
    );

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
          `${supabaseUrl}/rest/v1/training_need_catalog?id=eq.${encodeURIComponent(
            item.id
          )}`,
          {
            method: "PATCH",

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
              JSON.stringify({
                is_active:
                  !item.is_active,
              }),
          }
        );

      if (!response.ok) {
        throw new Error(
          "تعذر تحديث حالة البند."
        );
      }

      const data:
        CatalogItem[] =
        await response.json();

      if (data[0]) {
        setCatalog(
          (current) =>
            current.map(
              (currentItem) =>
                currentItem.id ===
                item.id
                  ? data[0]
                  : currentItem
            )
        );
      }

      setSuccess(
        item.is_active
          ? "تم إخفاء البند عن المتدربين."
          : "تم تفعيل البند للمتدربين."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحديث البند."
      );
    } finally {
      setSavingId(null);
    }
  }

  async function deleteCatalogItem(
    item: CatalogItem
  ) {
    const confirmed =
      window.confirm(
        `هل تريدين حذف "${item.title}"؟`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");
    setDeletingId(
      item.id
    );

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

      setDeletingId(null);
      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/training_need_catalog?id=eq.${encodeURIComponent(
            item.id
          )}`,
          {
            method: "DELETE",

            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,
            },
          }
        );

      if (!response.ok) {
        throw new Error(
          "تعذر حذف البند."
        );
      }

      setCatalog(
        (current) =>
          current.filter(
            (currentItem) =>
              currentItem.id !==
              item.id
          )
      );

      setSuccess(
        "تم حذف البند."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء الحذف."
      );
    } finally {
      setDeletingId(null);
    }
  }

  function getProfile(
    traineeId: string
  ) {
    return (
      profiles.find(
        (profile) =>
          profile.id ===
          traineeId
      ) || null
    );
  }

  function getCatalogItem(
    catalogItemId:
      | string
      | null
  ) {
    if (!catalogItemId) {
      return null;
    }

    return (
      catalog.find(
        (item) =>
          item.id ===
          catalogItemId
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
        "اقتراح"
      );
    }

    return (
      getCatalogItem(
        response.catalog_item_id
      )?.title ||
      "بند تدريبي"
    );
  }

  function getResponseItemType(
    response:
      TrainingNeedResponse
  ):
    | CatalogItemType
    | null {
    if (
      response.response_type ===
      "suggestion"
    ) {
      return (
        response.suggested_item_type ||
        null
      );
    }

    return (
      getCatalogItem(
        response.catalog_item_id
      )?.item_type ||
      null
    );
  }

  const uniqueTrainees =
    useMemo(() => {
      return new Set(
        responses.map(
          (item) =>
            item.trainee_id
        )
      ).size;
    }, [responses]);

  const highPriorityCount =
    responses.filter(
      (item) =>
        item.need_level ===
          "high" ||
        item.need_level ===
          "very_high"
    ).length;

  const notifyCount =
    responses.filter(
      (item) =>
        item.notify_when_available
    ).length;

  const suggestionCount =
    responses.filter(
      (item) =>
        item.response_type ===
        "suggestion"
    ).length;

  const responseStats =
    useMemo(() => {
      const counts =
        new Map<
          string,
          number
        >();

      responses.forEach(
        (response) => {
          const title =
            getResponseTitle(
              response
            );

          counts.set(
            title,
            (
              counts.get(
                title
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
            title,
            count,
          ]) => ({
            title,
            count,
          })
        )
        .sort(
          (a, b) =>
            b.count -
            a.count
        );
    }, [
      responses,
      catalog,
    ]);

  const topResponse =
    responseStats[0] ||
    null;

  const needLevelStats =
    useMemo(() => {
      const levels:
        NeedLevel[] = [
        "very_high",
        "high",
        "medium",
        "low",
      ];

      return levels.map(
        (level) => ({
          level,

          count:
            responses.filter(
              (item) =>
                item.need_level ===
                level
            ).length,
        })
      );
    }, [responses]);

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
            responses.filter(
              (item) =>
                item.preferred_training_type ===
                type
            ).length,
        })
      );
    }, [responses]);

  const filteredResponses =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      return responses.filter(
        (item) => {
          const profile =
            getProfile(
              item.trainee_id
            );

          const title =
            getResponseTitle(
              item
            );

          const itemType =
            getResponseItemType(
              item
            );

          const matchesSearch =
            !query ||
            title
              .toLowerCase()
              .includes(query) ||
            (
              item.notes ||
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
            itemType ===
              fieldFilter;

          const matchesLevel =
            levelFilter ===
              "all" ||
            item.need_level ===
              levelFilter;

          const matchesTrainingType =
            typeFilter ===
              "all" ||
            item.preferred_training_type ===
              typeFilter;

          const matchesStatus =
            statusFilter ===
              "all" ||
            item.status ===
              statusFilter;

          const matchesResponseType =
            responseTypeFilter ===
              "all" ||
            item.response_type ===
              responseTypeFilter;

          return (
            matchesSearch &&
            matchesField &&
            matchesLevel &&
            matchesTrainingType &&
            matchesStatus &&
            matchesResponseType
          );
        }
      );
    }, [
      responses,
      catalog,
      profiles,
      search,
      fieldFilter,
      levelFilter,
      typeFilter,
      statusFilter,
      responseTypeFilter,
    ]);

  async function updateResponseStatus(
    item:
      TrainingNeedResponse,
    newStatus:
      NeedStatus
  ) {
    setError("");
    setSuccess("");

    setSavingId(
      item.id
    );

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
          `${supabaseUrl}/rest/v1/training_need_responses?id=eq.${encodeURIComponent(
            item.id
          )}`,
          {
            method: "PATCH",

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
        TrainingNeedResponse[] =
        await response.json();

      if (data[0]) {
        setResponses(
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
        "تم تحديث حالة الاحتياج."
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
            جاري تحميل الاحتياج التدريبي...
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
                  إدارة وتحليل الاحتياجات التدريبية
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                الاحتياج التدريبي
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">
                أضيفي البرامج والمهارات والمعارف التي ترغبين في قياس حاجة المتدربين لها، ثم تابعي النتائج والاقتراحات.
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

        <section className="mb-8 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  <FilePlus2
                    size={22}
                  />
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    قائمة البرامج والمهارات والمعارف
                  </h2>

                  <p className="mt-1 text-sm text-[#7c8898]">
                    هذه البنود ستظهر للمتدربين ليحددوا احتياجاتهم منها.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={
                showCatalogForm
                  ? () => {
                      resetCatalogForm();
                      setShowCatalogForm(
                        false
                      );
                    }
                  : openNewCatalogForm
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
            >
              {showCatalogForm ? (
                <>
                  <X
                    size={18}
                  />

                  إغلاق
                </>
              ) : (
                <>
                  <Plus
                    size={18}
                  />

                  إضافة بند
                </>
              )}
            </button>
          </div>

          {showCatalogForm && (
            <div className="mt-7 rounded-3xl border border-[#eadfce] bg-[#fcfaf6] p-5 sm:p-6">
              <h3 className="text-lg font-bold">
                {editingCatalogId
                  ? "تعديل البند"
                  : "إضافة بند جديد"}
              </h3>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <Field
                  label="العنوان *"
                  value={
                    catalogTitle
                  }
                  onChange={
                    setCatalogTitle
                  }
                  placeholder="مثال: تصميم العروض بالذكاء الاصطناعي"
                />

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    نوع البند *
                  </label>

                  <select
                    value={
                      catalogType
                    }
                    onChange={(
                      event
                    ) =>
                      setCatalogType(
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

                <Field
                  label="التصنيف"
                  value={
                    catalogCategory
                  }
                  onChange={
                    setCatalogCategory
                  }
                  placeholder="مثال: الذكاء الاصطناعي"
                />

                <Field
                  label="ترتيب الظهور"
                  value={
                    catalogSortOrder
                  }
                  onChange={
                    setCatalogSortOrder
                  }
                  placeholder="1"
                  type="number"
                />
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-bold">
                  وصف مختصر
                </label>

                <textarea
                  rows={4}
                  value={
                    catalogDescription
                  }
                  onChange={(
                    event
                  ) =>
                    setCatalogDescription(
                      event.target.value
                    )
                  }
                  className="input-style resize-none"
                  placeholder="وصف مختصر يوضح للمتدرب المقصود بهذا البرنامج أو المهارة..."
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setCatalogIsActive(
                    !catalogIsActive
                  )
                }
                className="mt-5 flex w-full items-center justify-between rounded-2xl border border-[#eadfce] bg-white p-4 text-right"
              >
                <div>
                  <p className="font-bold">
                    إظهار البند للمتدربين
                  </p>

                  <p className="mt-1 text-xs text-[#7c8898]">
                    إذا تم إيقافه سيبقى محفوظًا في الإدارة ولن يظهر للمتدربين.
                  </p>
                </div>

                <span
                  className={`relative inline-flex h-7 w-12 shrink-0 rounded-full transition ${
                    catalogIsActive
                      ? "bg-[#102f4c]"
                      : "bg-[#d4d8dc]"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                      catalogIsActive
                        ? "right-6"
                        : "right-1"
                    }`}
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={
                  saveCatalogItem
                }
                disabled={
                  savingCatalog
                }
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#b88739] px-5 py-3 font-bold text-white disabled:opacity-60 sm:w-auto"
              >
                {savingCatalog ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />

                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save
                      size={18}
                    />

                    {editingCatalogId
                      ? "حفظ التعديلات"
                      : "حفظ البند"}
                  </>
                )}
              </button>
            </div>
          )}

          <div className="mt-7">
            {catalog.length ===
            0 ? (
              <div className="rounded-2xl border border-dashed border-[#d9ccb9] px-5 py-10 text-center">
                <Lightbulb
                  size={38}
                  className="mx-auto text-[#b88739]"
                />

                <h3 className="mt-4 font-bold">
                  لم تتم إضافة أي بنود بعد
                </h3>

                <p className="mt-2 text-sm text-[#7c8898]">
                  ابدئي بإضافة برنامج أو مهارة أو معرفة ليختار منها المتدربون.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {catalog.map(
                  (item) => (
                    <article
                      key={
                        item.id
                      }
                      className={`rounded-2xl border p-5 ${
                        item.is_active
                          ? "border-[#eee3d3] bg-white"
                          : "border-[#e1e3e5] bg-[#f7f7f7]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap gap-2">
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

                            {item.is_active ? (
                              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                                ظاهر للمتدربين
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                                مخفي
                              </span>
                            )}
                          </div>

                          <h3 className="mt-3 text-lg font-bold">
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

                          <p className="mt-3 text-xs text-[#919ba7]">
                            ترتيب الظهور:{" "}
                            {
                              item.sort_order
                            }
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              toggleCatalogActive(
                                item
                              )
                            }
                            disabled={
                              savingId ===
                              item.id
                            }
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ddd5ca] bg-white"
                            title={
                              item.is_active
                                ? "إخفاء"
                                : "إظهار"
                            }
                          >
                            {savingId ===
                            item.id ? (
                              <Loader2
                                size={17}
                                className="animate-spin"
                              />
                            ) : item.is_active ? (
                              <Eye
                                size={17}
                              />
                            ) : (
                              <EyeOff
                                size={17}
                              />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              editCatalogItem(
                                item
                              )
                            }
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ddd5ca] bg-white"
                            title="تعديل"
                          >
                            <Pencil
                              size={17}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              deleteCatalogItem(
                                item
                              )
                            }
                            disabled={
                              deletingId ===
                              item.id
                            }
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-white text-red-600"
                            title="حذف"
                          >
                            {deletingId ===
                            item.id ? (
                              <Loader2
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2
                                size={17}
                              />
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                )}
              </div>
            )}
          </div>
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title="إجمالي الاستجابات"
            value={String(
              responses.length
            )}
            subtitle="اختيار أو اقتراح"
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

          <StatCard
            title="اقتراحات جديدة"
            value={String(
              suggestionCount
            )}
            subtitle="أضافها المتدربون"
            icon={
              <Lightbulb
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
                  الأكثر طلبًا
                </h2>

                <p className="text-xs text-[#7c8898]">
                  البرامج والمهارات والمعارف
                </p>
              </div>
            </div>

            {responseStats.length ===
            0 ? (
              <EmptySmall />
            ) : (
              <div className="space-y-4">
                {responseStats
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
                        topResponse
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
                            item.title
                          }
                        >
                          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                            <span className="font-bold">
                              {index +
                                1}
                              .{" "}
                              {
                                item.title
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
                  توزيع الأولوية
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {needLevelStats.map(
                (item) => {
                  const percent =
                    responses.length >
                    0
                      ? Math.round(
                          (
                            item.count /
                            responses.length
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
                    responses.length >
                    0
                      ? Math.round(
                          (
                            item.count /
                            responses.length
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

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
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
                placeholder="بحث بالاسم أو الاحتياج..."
                className="input-style pr-11"
              />
            </div>

            <SelectFilter
              value={
                responseTypeFilter
              }
              onChange={
                setResponseTypeFilter
              }
            >
              <option value="all">
                كل المصادر
              </option>

              <option value="catalog">
                من القائمة
              </option>

              <option value="suggestion">
                اقتراح متدرب
              </option>
            </SelectFilter>

            <SelectFilter
              value={
                fieldFilter
              }
              onChange={
                setFieldFilter
              }
            >
              <option value="all">
                كل الأنواع
              </option>

              <option value="program">
                البرامج
              </option>

              <option value="skill">
                المهارات
              </option>

              <option value="knowledge">
                المعارف
              </option>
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

        <div className="mb-4">
          <h2 className="text-xl font-bold">
            استجابات المتدربين
          </h2>

          <p className="mt-1 text-sm text-[#758397]">
            يظهر حاليًا{" "}
            <strong>
              {
                filteredResponses.length
              }
            </strong>{" "}
            من{" "}
            <strong>
              {
                responses.length
              }
            </strong>{" "}
            استجابة.
          </p>
        </div>

        {filteredResponses.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#d9ccb9] bg-white px-6 py-16 text-center">
            <Target
              size={44}
              className="mx-auto text-[#b88739]"
            />

            <h3 className="mt-5 text-xl font-bold">
              لا توجد استجابات حتى الآن
            </h3>

            <p className="mt-2 text-sm text-[#7c8898]">
              ستظهر هنا اختيارات المتدربين واقتراحاتهم بمجرد إرسال تقييم الاحتياج.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredResponses.map(
              (item) => {
                const profile =
                  getProfile(
                    item.trainee_id
                  );

                const itemType =
                  getResponseItemType(
                    item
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

                          {itemType && (
                            <span className="rounded-full bg-[#f7eddf] px-3 py-1 text-xs font-bold text-[#a8752e]">
                              {getItemTypeLabel(
                                itemType
                              )}
                            </span>
                          )}

                          {item.response_type ===
                            "suggestion" && (
                            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                              اقتراح من المتدرب
                            </span>
                          )}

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
                          {getResponseTitle(
                            item
                          )}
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
                            التدريب المفضل:{" "}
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

                        {item.notes && (
                          <div className="mt-4 rounded-2xl bg-[#faf8f4] p-4">
                            <p className="text-xs font-bold text-[#a8752e]">
                              ملاحظات المتدرب
                            </p>

                            <p className="mt-2 text-sm leading-7 text-[#647487]">
                              {
                                item.notes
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
                              updateResponseStatus(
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

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (
    value: string
  ) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">
        {label}
      </label>

      <input
        type={type}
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
