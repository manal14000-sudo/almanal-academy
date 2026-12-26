"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock3,
  Loader2,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  Vote,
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

type VoteType =
  | "interested"
  | "very_interested"
  | "not_interested";

type ProposedProgram = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  proposed_training_type: TrainingType | null;
  proposed_duration_hours: number | null;
  proposed_price: number | null;
  voting_status: VotingStatus;
  voting_starts_at: string | null;
  voting_ends_at: string | null;
  is_visible: boolean;
  created_at: string;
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

type VoteForm = {
  voteType: VoteType;
  preferredTrainingType: TrainingType;
  preferredTime: string;
  notes: string;
  notifyIfLaunched: boolean;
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

function getVoteLabel(
  value: VoteType
) {
  switch (value) {
    case "very_interested":
      return "مهتم جدًا";

    case "interested":
      return "مهتم";

    case "not_interested":
      return "غير مهتم";

    default:
      return value;
  }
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

function isVotingAvailable(
  program: ProposedProgram
) {
  if (
    !program.is_visible ||
    program.voting_status !== "open"
  ) {
    return false;
  }

  const now =
    new Date().getTime();

  if (
    program.voting_starts_at
  ) {
    const start =
      new Date(
        program.voting_starts_at
      ).getTime();

    if (now < start) {
      return false;
    }
  }

  if (
    program.voting_ends_at
  ) {
    const end =
      new Date(
        program.voting_ends_at
      ).getTime();

    if (now > end) {
      return false;
    }
  }

  return true;
}

export default function StudentProposedProgramsPage() {
  const [loading, setLoading] =
    useState(true);

  const [savingId, setSavingId] =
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

  const [voteForms, setVoteForms] =
    useState<
      Record<
        string,
        VoteForm
      >
    >({});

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
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/proposed_training_programs?is_visible=eq.true&select=*&order=created_at.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/proposed_training_program_votes?trainee_id=eq.${encodeURIComponent(
              user.id
            )}&select=*&order=created_at.desc`,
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
          "تعذر تحميل تصويتاتك."
        );
      }

      const programsData:
        ProposedProgram[] =
        await programsResponse.json();

      const votesData:
        VoteRow[] =
        await votesResponse.json();

      setPrograms(
        programsData
      );

      setVotes(
        votesData
      );

      const initialForms:
        Record<
          string,
          VoteForm
        > = {};

      programsData.forEach(
        (program) => {
          const existingVote =
            votesData.find(
              (vote) =>
                vote.program_id ===
                program.id
            );

          initialForms[
            program.id
          ] = {
            voteType:
              existingVote
                ?.vote_type ||
              "very_interested",

            preferredTrainingType:
              existingVote
                ?.preferred_training_type ||
              program.proposed_training_type ||
              "live_remote",

            preferredTime:
              existingVote
                ?.preferred_time ||
              "",

            notes:
              existingVote
                ?.notes ||
              "",

            notifyIfLaunched:
              existingVote
                ?.notify_if_launched ??
              true,
          };
        }
      );

      setVoteForms(
        initialForms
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

  const availablePrograms =
    useMemo(() => {
      return programs.filter(
        (program) =>
          isVotingAvailable(
            program
          )
      );
    }, [programs]);

  function getExistingVote(
    programId: string
  ) {
    return (
      votes.find(
        (vote) =>
          vote.program_id ===
          programId
      ) || null
    );
  }

  function updateVoteForm(
    programId: string,
    patch:
      Partial<VoteForm>
  ) {
    setVoteForms(
      (current) => ({
        ...current,

        [programId]: {
          ...current[
            programId
          ],
          ...patch,
        },
      })
    );
  }

  async function saveVote(
    program:
      ProposedProgram
  ) {
    setError("");
    setSuccess("");

    if (!userId) {
      setError(
        "انتهت جلسة تسجيل الدخول."
      );
      return;
    }

    const form =
      voteForms[
        program.id
      ];

    if (!form) {
      setError(
        "تعذر قراءة بيانات التصويت."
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

    setSavingId(
      program.id
    );

    try {
      const existingVote =
        getExistingVote(
          program.id
        );

      const payload = {
        program_id:
          program.id,

        trainee_id:
          userId,

        vote_type:
          form.voteType,

        preferred_training_type:
          form.preferredTrainingType,

        preferred_time:
          form.preferredTime ||
          null,

        notes:
          form.notes.trim() ||
          null,

        notify_if_launched:
          form.notifyIfLaunched,
      };

      if (existingVote) {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/proposed_training_program_votes?id=eq.${encodeURIComponent(
              existingVote.id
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
              "تعذر تحديث التصويت."
          );
        }

        const data:
          VoteRow[] =
          await response.json();

        if (data[0]) {
          setVotes(
            (current) =>
              current.map(
                (vote) =>
                  vote.id ===
                  existingVote.id
                    ? data[0]
                    : vote
              )
          );
        }

        setSuccess(
          `تم تحديث تصويتك على برنامج "${program.title}".`
        );
      } else {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/proposed_training_program_votes`,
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
              "تعذر تسجيل التصويت."
          );
        }

        const data:
          VoteRow[] =
          await response.json();

        if (data[0]) {
          setVotes(
            (current) => [
              data[0],
              ...current,
            ]
          );
        }

        setSuccess(
          `تم تسجيل تصويتك على برنامج "${program.title}".`
        );
      }

      window.scrollTo({
        top: 0,
        behavior:
          "smooth",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء التصويت."
      );
    } finally {
      setSavingId(null);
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
            جاري تحميل البرامج المقترحة...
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
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10">
        <Link
          href="/student"
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
        >
          <ArrowRight
            size={16}
          />

          العودة إلى حسابي
        </Link>

        <section className="relative mb-7 overflow-hidden rounded-3xl bg-[#1d3540] p-6 text-white shadow-sm sm:p-8">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full border-[44px] border-white/5" />

          <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#e3c27e]">
                <Sparkles
                  size={19}
                />

                <p className="text-sm font-bold">
                  صوتك يساعدنا في اختيار البرامج القادمة
                </p>
              </div>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                البرامج المقترحة والتصويت
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80">
                استعراض البرامج التدريبية المقترحة وتحديد درجة اهتمامك بها، ونوع التدريب والوقت المناسب لك.
              </p>
            </div>

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/10 text-[#e3c27e]">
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
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-800">
            <CheckCircle2
              size={19}
              className="mt-0.5 shrink-0"
            />

            {success}
          </div>
        )}

        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">
              البرامج المفتوحة للتصويت
            </h2>

            <p className="mt-1 text-sm text-[#4a6470]">
              عدد البرامج المتاحة حاليًا:{" "}
              <strong>
                {
                  availablePrograms.length
                }
              </strong>
            </p>
          </div>
        </div>

        {availablePrograms.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#cfe0dc] bg-white px-6 py-16 text-center">
            <Vote
              size={44}
              className="mx-auto text-[#2a6670]"
            />

            <h3 className="mt-5 text-xl font-bold">
              لا توجد برامج مفتوحة للتصويت حاليًا
            </h3>

            <p className="mt-2 text-sm leading-7 text-[#4a6470]">
              ستظهر هنا البرامج المقترحة عند فتح التصويت عليها.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {availablePrograms.map(
              (program) => {
                const form =
                  voteForms[
                    program.id
                  ];

                if (!form) {
                  return null;
                }

                const existingVote =
                  getExistingVote(
                    program.id
                  );

                return (
                  <article
                    key={
                      program.id
                    }
                    className="overflow-hidden rounded-3xl border border-[#cfe0dc] bg-white shadow-sm"
                  >
                    <div className="h-2 bg-[#2a6670]" />

                    <div className="p-5 sm:p-7">
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                              التصويت مفتوح
                            </span>

                            {program.category && (
                              <span className="rounded-full bg-[#e3efec] px-3 py-1 text-xs font-bold text-[#2a6670]">
                                {
                                  program.category
                                }
                              </span>
                            )}

                            {existingVote && (
                              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                                سبق أن صوّت
                              </span>
                            )}
                          </div>

                          <h2 className="mt-4 text-xl font-bold sm:text-2xl">
                            {
                              program.title
                            }
                          </h2>

                          {program.description && (
                            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#6f7f90]">
                              {
                                program.description
                              }
                            </p>
                          )}

                          <div className="mt-5 flex flex-wrap gap-3">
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
                            <div className="rounded-2xl bg-[#f2f7f6] p-4">
                              <div className="flex items-center gap-2 text-xs text-[#4a6470]">
                                <Clock3
                                  size={15}
                                />

                                بداية التصويت
                              </div>

                              <p className="mt-2 text-sm font-bold">
                                {formatDate(
                                  program.voting_starts_at
                                )}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-[#f2f7f6] p-4">
                              <div className="flex items-center gap-2 text-xs text-[#4a6470]">
                                <Clock3
                                  size={15}
                                />

                                نهاية التصويت
                              </div>

                              <p className="mt-2 text-sm font-bold">
                                {formatDate(
                                  program.voting_ends_at
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        {existingVote && (
                          <div className="w-full shrink-0 rounded-2xl border border-green-200 bg-green-50 p-4 lg:w-60">
                            <p className="text-xs font-bold text-green-700">
                              تصويتك الحالي
                            </p>

                            <p className="mt-2 text-lg font-bold text-green-900">
                              {getVoteLabel(
                                existingVote.vote_type
                              )}
                            </p>

                            <p className="mt-2 text-xs leading-6 text-green-700">
                              يمكنك تعديل التصويت ما دام التصويت مفتوحًا.
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="my-7 border-t border-[#cfe0dc]" />

                      <div>
                        <h3 className="text-lg font-bold">
                          ما درجة اهتمامك بهذا البرنامج؟
                        </h3>

                        <div className="mt-4 grid gap-3 sm:grid-cols-3">
                          <VoteChoice
                            selected={
                              form.voteType ===
                              "very_interested"
                            }
                            title="مهتم جدًا"
                            description="أرغب بالالتحاق إذا تم إطلاقه"
                            icon={
                              <Star
                                size={22}
                              />
                            }
                            onClick={() =>
                              updateVoteForm(
                                program.id,
                                {
                                  voteType:
                                    "very_interested",
                                }
                              )
                            }
                          />

                          <VoteChoice
                            selected={
                              form.voteType ===
                              "interested"
                            }
                            title="مهتم"
                            description="قد أرغب بالالتحاق"
                            icon={
                              <ThumbsUp
                                size={22}
                              />
                            }
                            onClick={() =>
                              updateVoteForm(
                                program.id,
                                {
                                  voteType:
                                    "interested",
                                }
                              )
                            }
                          />

                          <VoteChoice
                            selected={
                              form.voteType ===
                              "not_interested"
                            }
                            title="غير مهتم"
                            description="لا يناسب احتياجي حاليًا"
                            icon={
                              <ThumbsDown
                                size={22}
                              />
                            }
                            onClick={() =>
                              updateVoteForm(
                                program.id,
                                {
                                  voteType:
                                    "not_interested",
                                }
                              )
                            }
                          />
                        </div>
                      </div>

                      <div className="mt-6 grid gap-5 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-bold">
                            نوع التدريب المفضل
                          </label>

                          <select
                            value={
                              form.preferredTrainingType
                            }
                            onChange={(
                              event
                            ) =>
                              updateVoteForm(
                                program.id,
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

                        <div>
                          <label className="mb-2 block text-sm font-bold">
                            الوقت المناسب للتدريب
                          </label>

                          <select
                            value={
                              form.preferredTime
                            }
                            onChange={(
                              event
                            ) =>
                              updateVoteForm(
                                program.id,
                                {
                                  preferredTime:
                                    event.target
                                      .value,
                                }
                              )
                            }
                            className="input-style"
                          >
                            <option value="">
                              اختيار الوقت
                            </option>

                            <option value="صباحي">
                              صباحي
                            </option>

                            <option value="مسائي">
                              مسائي
                            </option>
                          </select>
                        </div>
                      </div>

                      <div className="mt-5">
                        <label className="mb-2 block text-sm font-bold">
                          ملاحظات
                        </label>

                        <textarea
                          rows={3}
                          value={
                            form.notes
                          }
                          onChange={(
                            event
                          ) =>
                            updateVoteForm(
                              program.id,
                              {
                                notes:
                                  event.target
                                    .value,
                              }
                            )
                          }
                          placeholder="اختياري — كتابة أي ملاحظة عن البرنامج أو المحتوى..."
                          className="input-style resize-none"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          updateVoteForm(
                            program.id,
                            {
                              notifyIfLaunched:
                                !form.notifyIfLaunched,
                            }
                          )
                        }
                        className="mt-5 flex w-full items-start gap-3 rounded-2xl border border-[#cfe0dc] bg-[#f2f7f6] p-4 text-right"
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                            form.notifyIfLaunched
                              ? "border-[#2a6670] bg-[#2a6670] text-white"
                              : "border-[#cfe0dc] bg-white"
                          }`}
                        >
                          {form.notifyIfLaunched && (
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

                            إشعاري إذا تم إطلاق هذا البرنامج
                          </span>

                          <span className="mt-1 block text-xs leading-6 text-[#4a6470]">
                            سيتم استخدام هذا الخيار لإبلاغك إذا تم اعتماد البرنامج وطرحه للتسجيل.
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          saveVote(
                            program
                          )
                        }
                        disabled={
                          savingId ===
                          program.id
                        }
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2a6670] px-6 py-4 font-bold text-white transition hover:bg-[#2a6670] disabled:opacity-60 sm:w-auto"
                      >
                        {savingId ===
                        program.id ? (
                          <>
                            <Loader2
                              size={18}
                              className="animate-spin"
                            />

                            جاري الحفظ...
                          </>
                        ) : (
                          <>
                            <Vote
                              size={18}
                            />

                            {existingVote
                              ? "تحديث التصويت"
                              : "إرسال التصويت"}
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}

        {votes.length > 0 && (
          <section className="mt-9">
            <div className="mb-4">
              <h2 className="text-xl font-bold">
                تصويتاتي
              </h2>

              <p className="mt-1 text-sm text-[#4a6470]">
                البرامج التي سبق أن صوّت عليها.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {votes.map(
                (vote) => {
                  const program =
                    programs.find(
                      (item) =>
                        item.id ===
                        vote.program_id
                    );

                  if (!program) {
                    return null;
                  }

                  return (
                    <article
                      key={
                        vote.id
                      }
                      className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm"
                    >
                      <span className="rounded-full bg-[#e3efec] px-3 py-1 text-xs font-bold text-[#2a6670]">
                        {getVoteLabel(
                          vote.vote_type
                        )}
                      </span>

                      <h3 className="mt-3 text-lg font-bold">
                        {
                          program.title
                        }
                      </h3>

                      <p className="mt-2 text-sm text-[#4a6470]">
                        نوع التدريب المفضل:{" "}
                        <strong className="text-[#1d3540]">
                          {getTrainingTypeLabel(
                            vote.preferred_training_type
                          )}
                        </strong>
                      </p>

                      {vote.preferred_time && (
                        <p className="mt-2 text-sm text-[#4a6470]">
                          الوقت المناسب:{" "}
                          <strong className="text-[#1d3540]">
                            {
                              vote.preferred_time
                            }
                          </strong>
                        </p>
                      )}

                      {vote.notify_if_launched && (
                        <p className="mt-3 text-xs font-bold text-green-700">
                          ✓ إشعاري عند إطلاق البرنامج
                        </p>
                      )}
                    </article>
                  );
                }
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function VoteChoice({
  selected,
  title,
  description,
  icon,
  onClick,
}: {
  selected: boolean;
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-right transition ${
        selected
          ? "border-[#2a6670] bg-[#e3efec] shadow-sm"
          : "border-[#e7dfd4] bg-white hover:border-[#e3c27e]"
      }`}
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          selected
            ? "bg-[#2a6670] text-white"
            : "bg-[#e3efec] text-[#2a6670]"
        }`}
      >
        {icon}
      </div>

      <h4 className="mt-3 font-bold">
        {title}
      </h4>

      <p className="mt-1 text-xs leading-6 text-[#4a6470]">
        {description}
      </p>
    </button>
  );
}

function InfoPill({
  text,
}: {
  text: string;
}) {
  return (
    <span className="rounded-full bg-[#e6efed] px-3 py-1.5 text-xs font-bold text-[#4a6470]">
      {text}
    </span>
  );
}
