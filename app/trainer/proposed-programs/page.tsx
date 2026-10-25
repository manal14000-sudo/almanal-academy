"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  FilePlus2,
  Loader2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Target,
  Trash2,
  Users,
  Vote,
  X,
} from "lucide-react";

type TrainingType =
  | "in_person"
  | "live_remote"
  | "asynchronous";

type VotingStatus =
  | "draft"
  | "open"
  | "closed"
  | "approved"
  | "rejected"
  | "converted_to_course";

type SourceType =
  | "manual"
  | "training_need"
  | "trainee_suggestion";

type VoteType =
  | "interested"
  | "very_interested"
  | "not_interested";

type ProposedProgram = {
  id: string;
  program_code: string | null;
  title: string;
  description: string | null;
  category: string | null;
  source_type: SourceType;
  source_training_need_id: string | null;
  source_response_id: string | null;
  proposed_training_type: TrainingType | null;
  proposed_duration_hours: number | null;
  proposed_price: number | null;
  voting_status: VotingStatus;
  voting_starts_at: string | null;
  voting_ends_at: string | null;
  is_visible: boolean;
  created_by: string | null;
  converted_course_id: string | null;
  created_at: string;
  updated_at: string;
};

type VoteRow = {
  id: string;
  program_id: string;
  trainee_id: string;
  vote_type: VoteType;
  preferred_training_type: TrainingType | null;
  preferred_time: string | null;
  notes: string | null;
  notify_if_launched: boolean;
  created_at: string;
  updated_at: string;
};

type TrainingNeedCatalogItem = {
  id: string;
  title: string;
  item_type: string;
  category: string | null;
  description: string | null;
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

function getTrainingTypeLabel(
  value: TrainingType | null
) {
  if (!value) {
    return "غير محدد";
  }

  if (value === "in_person") {
    return "حضوري";
  }

  if (value === "live_remote") {
    return "عن بُعد مباشر";
  }

  if (value === "asynchronous") {
    return "غير متزامن";
  }

  return value;
}

function getVotingStatusLabel(
  value: VotingStatus
) {
  if (value === "draft") {
    return "مسودة";
  }

  if (value === "open") {
    return "التصويت مفتوح";
  }

  if (value === "closed") {
    return "التصويت مغلق";
  }

  if (value === "approved") {
    return "تم الاعتماد";
  }

  if (value === "rejected") {
    return "غير معتمد";
  }

  if (value === "converted_to_course") {
    return "تحوّل إلى دورة";
  }

  return value;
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
        dateStyle: "medium",
        timeStyle: "short",
      }
    ).format(new Date(value));
  } catch {
    return value;
  }
}

function toLocalDateTimeInput(
  value: string | null
) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      date.getDate()
    ).padStart(2, "0");

  const hours =
    String(
      date.getHours()
    ).padStart(2, "0");

  const minutes =
    String(
      date.getMinutes()
    ).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export default function ProposedProgramsPage() {
  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [savingId, setSavingId] =
    useState<string | null>(null);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [userId, setUserId] =
    useState("");

  const [programs, setPrograms] =
    useState<ProposedProgram[]>([]);

  const [votes, setVotes] =
    useState<VoteRow[]>([]);

  const [
    needsCatalog,
    setNeedsCatalog,
  ] =
    useState<
      TrainingNeedCatalogItem[]
    >([]);

  const [showForm, setShowForm] =
    useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [category, setCategory] =
    useState("");

  const [sourceType, setSourceType] =
    useState<SourceType>("manual");

  const [
    sourceTrainingNeedId,
    setSourceTrainingNeedId,
  ] =
    useState("");

  const [
    proposedTrainingType,
    setProposedTrainingType,
  ] =
    useState<TrainingType>(
      "live_remote"
    );

  const [
    proposedDurationHours,
    setProposedDurationHours,
  ] =
    useState("");

  const [
    proposedPrice,
    setProposedPrice,
  ] =
    useState("");

  const [
    votingStatus,
    setVotingStatus,
  ] =
    useState<VotingStatus>("draft");

  const [
    votingStartsAt,
    setVotingStartsAt,
  ] =
    useState("");

  const [
    votingEndsAt,
    setVotingEndsAt,
  ] =
    useState("");

  const [isVisible, setIsVisible] =
    useState(false);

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
        "تعذر الوصول إلى الحساب. يرجى تسجيل الدخول من جديد."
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
          "انتهت جلسة تسجيل الدخول."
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
        programsResponse,
        votesResponse,
        needsResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/proposed_training_programs?select=*&order=created_at.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/proposed_training_program_votes?select=*&order=created_at.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/training_need_catalog?select=id,title,item_type,category,description&order=sort_order.asc,created_at.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (!programsResponse.ok) {
        throw new Error(
          "تعذر تحميل البرامج المقترحة."
        );
      }

      if (!votesResponse.ok) {
        throw new Error(
          "تعذر تحميل التصويتات."
        );
      }

      if (!needsResponse.ok) {
        throw new Error(
          "تعذر تحميل الاحتياجات التدريبية."
        );
      }

      const programsData:
        ProposedProgram[] =
        await programsResponse.json();

      const votesData:
        VoteRow[] =
        await votesResponse.json();

      const needsData:
        TrainingNeedCatalogItem[] =
        await needsResponse.json();

      setPrograms(
        programsData
      );

      setVotes(
        votesData
      );

      setNeedsCatalog(
        needsData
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

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCategory("");
    setSourceType("manual");
    setSourceTrainingNeedId("");
    setProposedTrainingType(
      "live_remote"
    );
    setProposedDurationHours("");
    setProposedPrice("");
    setVotingStatus("draft");
    setVotingStartsAt("");
    setVotingEndsAt("");
    setIsVisible(false);
  }

  function openNewForm() {
    resetForm();

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function editProgram(
    program: ProposedProgram
  ) {
    setEditingId(
      program.id
    );

    setTitle(
      program.title
    );

    setDescription(
      program.description || ""
    );

    setCategory(
      program.category || ""
    );

    setSourceType(
      program.source_type
    );

    setSourceTrainingNeedId(
      program.source_training_need_id ||
        ""
    );

    setProposedTrainingType(
      program.proposed_training_type ||
        "live_remote"
    );

    setProposedDurationHours(
      program.proposed_duration_hours !==
        null
        ? String(
            program.proposed_duration_hours
          )
        : ""
    );

    setProposedPrice(
      program.proposed_price !== null
        ? String(
            program.proposed_price
          )
        : ""
    );

    setVotingStatus(
      program.voting_status
    );

    setVotingStartsAt(
      toLocalDateTimeInput(
        program.voting_starts_at
      )
    );

    setVotingEndsAt(
      toLocalDateTimeInput(
        program.voting_ends_at
      )
    );

    setIsVisible(
      program.is_visible
    );

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handleSourceNeedChange(
    id: string
  ) {
    setSourceTrainingNeedId(
      id
    );

    if (!id) {
      return;
    }

    const selected =
      needsCatalog.find(
        (item) =>
          item.id === id
      );

    if (!selected) {
      return;
    }

    setTitle(
      selected.title
    );

    setCategory(
      selected.category || ""
    );

    if (
      selected.description
    ) {
      setDescription(
        selected.description
      );
    }
  }

  async function saveProgram() {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError(
        "يرجى كتابة اسم البرنامج المقترح."
      );

      return;
    }

    if (
      sourceType ===
        "training_need" &&
      !sourceTrainingNeedId
    ) {
      setError(
        "يرجى اختيار الاحتياج التدريبي المرتبط."
      );

      return;
    }

    if (
      votingStartsAt &&
      votingEndsAt &&
      new Date(
        votingEndsAt
      ).getTime() <=
        new Date(
          votingStartsAt
        ).getTime()
    ) {
      setError(
        "تاريخ نهاية التصويت يجب أن يكون بعد تاريخ البداية."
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
        "انتهت جلسة تسجيل الدخول."
      );

      return;
    }

    setSaving(true);

    try {
      const payload = {
        title:
          title.trim(),

        description:
          description.trim() ||
          null,

        category:
          category.trim() ||
          null,

        source_type:
          sourceType,

        source_training_need_id:
          sourceType ===
          "training_need"
            ? sourceTrainingNeedId
            : null,

        source_response_id:
          null,

        proposed_training_type:
          proposedTrainingType,

        proposed_duration_hours:
          proposedDurationHours
            ? Number(
                proposedDurationHours
              )
            : null,

        proposed_price:
          proposedPrice
            ? Number(
                proposedPrice
              )
            : null,

        voting_status:
          votingStatus,

        voting_starts_at:
          votingStartsAt
            ? new Date(
                votingStartsAt
              ).toISOString()
            : null,

        voting_ends_at:
          votingEndsAt
            ? new Date(
                votingEndsAt
              ).toISOString()
            : null,

        is_visible:
          isVisible,

        created_by:
          userId || null,
      };

      if (editingId) {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/proposed_training_programs?id=eq.${encodeURIComponent(
              editingId
            )}`,
            {
              method:
                "PATCH",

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
              "تعذر تحديث البرنامج."
          );
        }

        const data:
          ProposedProgram[] =
          await response.json();

        if (data[0]) {
          setPrograms(
            (current) =>
              current.map(
                (program) =>
                  program.id ===
                  editingId
                    ? data[0]
                    : program
              )
          );
        }

        setSuccess(
          "تم تحديث البرنامج المقترح بنجاح."
        );
      } else {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/proposed_training_programs`,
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
              "تعذر إنشاء البرنامج."
          );
        }

        const data:
          ProposedProgram[] =
          await response.json();

        if (data[0]) {
          setPrograms(
            (current) => [
              data[0],
              ...current,
            ]
          );
        }

        setSuccess(
          "تم إنشاء البرنامج المقترح بنجاح."
        );
      }

      resetForm();
      setShowForm(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء الحفظ."
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateProgram(
    program: ProposedProgram,
    patch:
      Partial<ProposedProgram>,
    successMessage: string
  ) {
    setError("");
    setSuccess("");

    setSavingId(
      program.id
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
        "انتهت جلسة تسجيل الدخول."
      );

      setSavingId(null);

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/proposed_training_programs?id=eq.${encodeURIComponent(
            program.id
          )}`,
          {
            method:
              "PATCH",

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
                patch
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
            "تعذر تحديث البرنامج."
        );
      }

      const data:
        ProposedProgram[] =
        await response.json();

      if (data[0]) {
        setPrograms(
          (current) =>
            current.map(
              (currentProgram) =>
                currentProgram.id ===
                program.id
                  ? data[0]
                  : currentProgram
            )
        );
      }

      setSuccess(
        successMessage
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء التحديث."
      );
    } finally {
      setSavingId(null);
    }
  }

  async function deleteProgram(
    program: ProposedProgram
  ) {
    const confirmed =
      window.confirm(
        `هل تريدين حذف البرنامج المقترح "${program.title}"؟`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    setDeletingId(
      program.id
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
        "انتهت جلسة تسجيل الدخول."
      );

      setDeletingId(null);

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/proposed_training_programs?id=eq.${encodeURIComponent(
            program.id
          )}`,
          {
            method:
              "DELETE",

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
          "تعذر حذف البرنامج."
        );
      }

      setPrograms(
        (current) =>
          current.filter(
            (item) =>
              item.id !==
              program.id
          )
      );

      setVotes(
        (current) =>
          current.filter(
            (vote) =>
              vote.program_id !==
              program.id
          )
      );

      setSuccess(
        "تم حذف البرنامج المقترح."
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

  function getProgramVotes(
    programId: string
  ) {
    return votes.filter(
      (vote) =>
        vote.program_id ===
        programId
    );
  }

  function getVoteCount(
    programId: string,
    voteType: VoteType
  ) {
    return votes.filter(
      (vote) =>
        vote.program_id ===
          programId &&
        vote.vote_type ===
          voteType
    ).length;
  }

  const totalVotes =
    votes.length;

  const uniqueVoters =
    useMemo(() => {
      return new Set(
        votes.map(
          (vote) =>
            vote.trainee_id
        )
      ).size;
    }, [votes]);

  const openPrograms =
    programs.filter(
      (program) =>
        program.voting_status ===
        "open"
    ).length;

  const approvedPrograms =
    programs.filter(
      (program) =>
        program.voting_status ===
          "approved" ||
        program.voting_status ===
          "converted_to_course"
    ).length;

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
            جاري تحميل البرامج المقترحة...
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
                  من الاحتياج إلى برنامج تدريبي
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                البرامج المقترحة والتصويت
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">
                أنشئي برامج تدريبية مقترحة، وافتحي التصويت للمتدربين، ثم تابعي مستوى الاهتمام قبل اعتماد البرنامج وتحويله إلى دورة فعلية.
              </p>
            </div>

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/10 text-[#e8c98e]">
              <Vote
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
            title="البرامج المقترحة"
            value={String(
              programs.length
            )}
            subtitle="إجمالي البرامج"
            icon={
              <BookOpen
                size={23}
              />
            }
          />

          <StatCard
            title="التصويت المفتوح"
            value={String(
              openPrograms
            )}
            subtitle="برنامج متاح للتصويت"
            icon={
              <Vote
                size={23}
              />
            }
          />

          <StatCard
            title="إجمالي الأصوات"
            value={String(
              totalVotes
            )}
            subtitle="جميع الأصوات المسجلة"
            icon={
              <BarChart3
                size={23}
              />
            }
          />

          <StatCard
            title="المصوتون"
            value={String(
              uniqueVoters
            )}
            subtitle={`المعتمد: ${approvedPrograms}`}
            icon={
              <Users
                size={23}
              />
            }
          />
        </section>

        <section className="mb-8 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                <FilePlus2
                  size={22}
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  إدارة البرامج المقترحة
                </h2>

                <p className="mt-1 text-sm text-[#7c8898]">
                  أضيفي برنامجًا يدويًا أو اربطيه باحتياج تدريبي سابق.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={
                showForm
                  ? () => {
                      resetForm();
                      setShowForm(
                        false
                      );
                    }
                  : openNewForm
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
            >
              {showForm ? (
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

                  إضافة برنامج مقترح
                </>
              )}
            </button>
          </div>

          {showForm && (
            <div className="mt-7 rounded-3xl border border-[#eadfce] bg-[#fcfaf6] p-5 sm:p-6">
              <h3 className="text-lg font-bold">
                {editingId
                  ? "تعديل البرنامج المقترح"
                  : "إضافة برنامج مقترح جديد"}
              </h3>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">
                    مصدر البرنامج
                  </label>

                  <select
                    value={
                      sourceType
                    }
                    onChange={(
                      event
                    ) => {
                      const value =
                        event.target
                          .value as SourceType;

                      setSourceType(
                        value
                      );

                      if (
                        value !==
                        "training_need"
                      ) {
                        setSourceTrainingNeedId(
                          ""
                        );
                      }
                    }}
                    className="input-style"
                  >
                    <option value="manual">
                      إنشاء يدوي
                    </option>

                    <option value="training_need">
                      من الاحتياج التدريبي
                    </option>

                    <option value="trainee_suggestion">
                      اقتراح من متدرب
                    </option>
                  </select>
                </div>

                {sourceType ===
                  "training_need" && (
                  <div>
                    <label className="mb-2 block text-sm font-bold">
                      الاحتياج التدريبي
                    </label>

                    <select
                      value={
                        sourceTrainingNeedId
                      }
                      onChange={(
                        event
                      ) =>
                        handleSourceNeedChange(
                          event.target
                            .value
                        )
                      }
                      className="input-style"
                    >
                      <option value="">
                        اختر الاحتياج
                      </option>

                      {needsCatalog.map(
                        (item) => (
                          <option
                            key={
                              item.id
                            }
                            value={
                              item.id
                            }
                          >
                            {
                              item.title
                            }
                          </option>
                        )
                      )}
                    </select>
                  </div>
                )}

                <Field
                  label="اسم البرنامج المقترح *"
                  value={
                    title
                  }
                  onChange={
                    setTitle
                  }
                  placeholder="مثال: تصميم العروض بالذكاء الاصطناعي"
                />

                <Field
                  label="التصنيف"
                  value={
                    category
                  }
                  onChange={
                    setCategory
                  }
                  placeholder="مثال: الذكاء الاصطناعي"
                />

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    نوع التدريب المقترح
                  </label>

                  <select
                    value={
                      proposedTrainingType
                    }
                    onChange={(
                      event
                    ) =>
                      setProposedTrainingType(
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

                <Field
                  label="عدد الساعات المقترح"
                  value={
                    proposedDurationHours
                  }
                  onChange={
                    setProposedDurationHours
                  }
                  placeholder="مثال: 10"
                  type="number"
                />

                <Field
                  label="السعر المقترح"
                  value={
                    proposedPrice
                  }
                  onChange={
                    setProposedPrice
                  }
                  placeholder="مثال: 250"
                  type="number"
                />

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    حالة التصويت
                  </label>

                  <select
                    value={
                      votingStatus
                    }
                    onChange={(
                      event
                    ) =>
                      setVotingStatus(
                        event.target
                          .value as VotingStatus
                      )
                    }
                    className="input-style"
                  >
                    <option value="draft">
                      مسودة
                    </option>

                    <option value="open">
                      فتح التصويت
                    </option>

                    <option value="closed">
                      إغلاق التصويت
                    </option>

                    <option value="approved">
                      اعتماد البرنامج
                    </option>

                    <option value="rejected">
                      غير معتمد
                    </option>

                    <option value="converted_to_course">
                      تحوّل إلى دورة
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    بداية التصويت
                  </label>

                  <input
                    type="datetime-local"
                    value={
                      votingStartsAt
                    }
                    onChange={(
                      event
                    ) =>
                      setVotingStartsAt(
                        event.target
                          .value
                      )
                    }
                    className="input-style"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    نهاية التصويت
                  </label>

                  <input
                    type="datetime-local"
                    value={
                      votingEndsAt
                    }
                    onChange={(
                      event
                    ) =>
                      setVotingEndsAt(
                        event.target
                          .value
                      )
                    }
                    className="input-style"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-bold">
                  وصف البرنامج
                </label>

                <textarea
                  rows={4}
                  value={
                    description
                  }
                  onChange={(
                    event
                  ) =>
                    setDescription(
                      event.target
                        .value
                    )
                  }
                  placeholder="نبذة مختصرة توضح فكرة البرنامج ومحاوره..."
                  className="input-style resize-none"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setIsVisible(
                    !isVisible
                  )
                }
                className="mt-5 flex w-full items-center justify-between rounded-2xl border border-[#eadfce] bg-white p-4 text-right"
              >
                <div>
                  <p className="font-bold">
                    إظهار البرنامج للمتدربين
                  </p>

                  <p className="mt-1 text-xs text-[#7c8898]">
                    عند التفعيل يظهر البرنامج في صفحة التصويت لدى المتدرب.
                  </p>
                </div>

                <span
                  className={`relative inline-flex h-7 w-12 shrink-0 rounded-full transition ${
                    isVisible
                      ? "bg-[#102f4c]"
                      : "bg-[#d4d8dc]"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                      isVisible
                        ? "right-6"
                        : "right-1"
                    }`}
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={
                  saveProgram
                }
                disabled={
                  saving
                }
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#b88739] px-5 py-3 font-bold text-white disabled:opacity-60 sm:w-auto"
              >
                {saving ? (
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

                    {editingId
                      ? "حفظ التعديلات"
                      : "حفظ البرنامج"}
                  </>
                )}
              </button>
            </div>
          )}
        </section>

        {programs.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#d9ccb9] bg-white px-6 py-16 text-center">
            <Target
              size={44}
              className="mx-auto text-[#b88739]"
            />

            <h3 className="mt-5 text-xl font-bold">
              لا توجد برامج مقترحة حتى الآن
            </h3>

            <p className="mt-2 text-sm text-[#7c8898]">
              أضيفي أول برنامج مقترح ثم افتحي التصويت للمتدربين.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {programs.map(
              (program) => {
                const programVotes =
                  getProgramVotes(
                    program.id
                  );

                const veryInterested =
                  getVoteCount(
                    program.id,
                    "very_interested"
                  );

                const interested =
                  getVoteCount(
                    program.id,
                    "interested"
                  );

                const notInterested =
                  getVoteCount(
                    program.id,
                    "not_interested"
                  );

                const total =
                  programVotes.length;

                const veryInterestedPercent =
                  total > 0
                    ? Math.round(
                        (
                          veryInterested /
                          total
                        ) *
                          100
                      )
                    : 0;

                const interestedPercent =
                  total > 0
                    ? Math.round(
                        (
                          interested /
                          total
                        ) *
                          100
                      )
                    : 0;

                const notInterestedPercent =
                  total > 0
                    ? Math.round(
                        (
                          notInterested /
                          total
                        ) *
                          100
                      )
                    : 0;

                return (
                  <article
                    key={
                      program.id
                    }
                    className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {program.program_code && (
                            <span className="rounded-full border border-[#e2c999] bg-[#fff8eb] px-3 py-1 text-xs font-bold text-[#9a6b27]">
                              رقم البرنامج:{" "}
                              {
                                program.program_code
                              }
                            </span>
                          )}

                          <StatusBadge
                            status={
                              program.voting_status
                            }
                          />

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              program.is_visible
                                ? "bg-green-50 text-green-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {program.is_visible
                              ? "ظاهر للمتدربين"
                              : "مخفي"}
                          </span>

                          {program.category && (
                            <span className="rounded-full bg-[#f7eddf] px-3 py-1 text-xs font-bold text-[#a8752e]">
                              {
                                program.category
                              }
                            </span>
                          )}
                        </div>

                        <h2 className="mt-4 text-xl font-bold sm:text-2xl">
                          {
                            program.title
                          }
                        </h2>

                        {program.description && (
                          <p className="mt-3 max-w-4xl text-sm leading-7 text-[#6e7f91]">
                            {
                              program.description
                            }
                          </p>
                        )}

                        <div className="mt-5 flex flex-wrap gap-3 text-sm">
                          <InfoPill
                            text={getTrainingTypeLabel(
                              program.proposed_training_type
                            )}
                          />

                          {program.proposed_duration_hours !==
                            null && (
                            <InfoPill
                              text={`${program.proposed_duration_hours} ساعة`}
                            />
                          )}

                          {program.proposed_price !==
                            null && (
                            <InfoPill
                              text={`${program.proposed_price} ريال`}
                            />
                          )}
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl bg-[#faf8f4] p-4">
                            <p className="text-xs text-[#7c8898]">
                              بداية التصويت
                            </p>

                            <p className="mt-1 text-sm font-bold">
                              {formatDate(
                                program.voting_starts_at
                              )}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-[#faf8f4] p-4">
                            <p className="text-xs text-[#7c8898]">
                              نهاية التصويت
                            </p>

                            <p className="mt-1 text-sm font-bold">
                              {formatDate(
                                program.voting_ends_at
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 rounded-3xl border border-[#eee3d3] bg-[#fcfaf6] p-5">
                          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="font-bold">
                                نتائج التصويت
                              </h3>

                              <p className="mt-1 text-xs text-[#7c8898]">
                                إجمالي الأصوات:{" "}
                                <strong>
                                  {
                                    total
                                  }
                                </strong>
                              </p>
                            </div>

                            <Vote
                              size={22}
                              className="text-[#b88739]"
                            />
                          </div>

                          <VoteProgress
                            label="مهتم جدًا"
                            count={
                              veryInterested
                            }
                            percent={
                              veryInterestedPercent
                            }
                          />

                          <VoteProgress
                            label="مهتم"
                            count={
                              interested
                            }
                            percent={
                              interestedPercent
                            }
                          />

                          <VoteProgress
                            label="غير مهتم"
                            count={
                              notInterested
                            }
                            percent={
                              notInterestedPercent
                            }
                          />
                        </div>
                      </div>

                      <div className="w-full shrink-0 space-y-3 xl:w-64">
                        <button
                          type="button"
                          onClick={() =>
                            editProgram(
                              program
                            )
                          }
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#dcd3c6] bg-white px-4 py-3 font-bold"
                        >
                          <Pencil
                            size={17}
                          />

                          تعديل
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateProgram(
                              program,
                              {
                                is_visible:
                                  !program.is_visible,
                              },
                              program.is_visible
                                ? "تم إخفاء البرنامج."
                                : "تم إظهار البرنامج للمتدربين."
                            )
                          }
                          disabled={
                            savingId ===
                            program.id
                          }
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#dcd3c6] bg-white px-4 py-3 font-bold disabled:opacity-60"
                        >
                          {savingId ===
                          program.id ? (
                            <Loader2
                              size={17}
                              className="animate-spin"
                            />
                          ) : program.is_visible ? (
                            <EyeOff
                              size={17}
                            />
                          ) : (
                            <Eye
                              size={17}
                            />
                          )}

                          {program.is_visible
                            ? "إخفاء"
                            : "إظهار"}
                        </button>

                        {program.voting_status !==
                          "open" &&
                          program.voting_status !==
                            "converted_to_course" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateProgram(
                                program,
                                {
                                  voting_status:
                                    "open",
                                  is_visible:
                                    true,
                                },
                                "تم فتح التصويت وإظهار البرنامج للمتدربين."
                              )
                            }
                            disabled={
                              savingId ===
                              program.id
                            }
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 font-bold text-white disabled:opacity-60"
                          >
                            <Vote
                              size={17}
                            />

                            فتح التصويت
                          </button>
                        )}

                        {program.voting_status ===
                          "open" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateProgram(
                                program,
                                {
                                  voting_status:
                                    "closed",
                                },
                                "تم إغلاق التصويت."
                              )
                            }
                            disabled={
                              savingId ===
                              program.id
                            }
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b88739] px-4 py-3 font-bold text-white disabled:opacity-60"
                          >
                            <Clock3
                              size={17}
                            />

                            إغلاق التصويت
                          </button>
                        )}

                        {program.voting_status !==
                          "approved" &&
                          program.voting_status !==
                            "converted_to_course" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateProgram(
                                program,
                                {
                                  voting_status:
                                    "approved",
                                },
                                "تم اعتماد البرنامج المقترح."
                              )
                            }
                            disabled={
                              savingId ===
                              program.id
                            }
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 font-bold text-green-700 disabled:opacity-60"
                          >
                            <CheckCircle2
                              size={17}
                            />

                            اعتماد البرنامج
                          </button>
                        )}

                        {program.voting_status ===
                          "approved" &&
                          !program.converted_course_id && (
                            <Link
                              href={`/trainer/courses/new?proposal=${encodeURIComponent(
                                program.id
                              )}`}
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b88739] px-4 py-3 font-bold text-white"
                            >
                              <FilePlus2
                                size={17}
                              />

                              تحويل إلى دورة
                            </Link>
                          )}

                        {program.voting_status ===
                          "converted_to_course" &&
                          program.converted_course_id && (
                            <Link
                              href={`/trainer/courses/${program.converted_course_id}`}
                              className="flex w-full items-center justify-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 font-bold text-purple-700"
                            >
                              <BookOpen
                                size={17}
                              />

                              فتح الدورة
                            </Link>
                          )}

                        <button
                          type="button"
                          onClick={() =>
                            deleteProgram(
                              program
                            )
                          }
                          disabled={
                            deletingId ===
                            program.id
                          }
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-bold text-red-600 disabled:opacity-60"
                        >
                          {deletingId ===
                          program.id ? (
                            <Loader2
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2
                              size={17}
                            />
                          )}

                          حذف
                        </button>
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

function InfoPill({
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

function VoteProgress({
  label,
  count,
  percent,
}: {
  label: string;
  count: number;
  percent: number;
}) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-2 flex items-center justify-between gap-4 text-sm">
        <span className="font-bold">
          {label}
        </span>

        <span className="text-[#758397]">
          {count} — {percent}%
        </span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-[#e9e5de]">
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

function StatusBadge({
  status,
}: {
  status: VotingStatus;
}) {
  if (status === "open") {
    return (
      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
        التصويت مفتوح
      </span>
    );
  }

  if (status === "closed") {
    return (
      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
        التصويت مغلق
      </span>
    );
  }

  if (status === "approved") {
    return (
      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
        تم الاعتماد
      </span>
    );
  }

  if (
    status ===
    "converted_to_course"
  ) {
    return (
      <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
        تحوّل إلى دورة
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
        غير معتمد
      </span>
    );
  }

  return (
    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
      {getVotingStatusLabel(
        status
      )}
    </span>
  );
}
