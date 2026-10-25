"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Save,
  Sparkles,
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
  status: string;
  created_at: string;
};

const trainingFields = [
  "الذكاء الاصطناعي",
  "تقنيات التعليم",
  "التصميم والجرافيك",
  "التقنية والحاسب",
  "الأمن السيبراني",
  "الإدارة والقيادة",
  "التطوير المهني",
  "التدريب والتعليم",
  "المهارات الشخصية",
  "ريادة الأعمال",
  "مجال آخر",
];

function getAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function getNeedLabel(value: NeedLevel) {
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

  const [needs, setNeeds] =
    useState<TrainingNeed[]>([]);

  const [trainingField, setTrainingField] =
    useState("");

  const [customField, setCustomField] =
    useState("");

  const [skillOrTopic, setSkillOrTopic] =
    useState("");

  const [needLevel, setNeedLevel] =
    useState<NeedLevel>("high");

  const [
    experienceLevel,
    setExperienceLevel,
  ] =
    useState<ExperienceLevel>("beginner");

  const [
    preferredTrainingType,
    setPreferredTrainingType,
  ] =
    useState<TrainingType>("live_remote");

  const [
    preferredTime,
    setPreferredTime,
  ] =
    useState("");

  const [needReason, setNeedReason] =
    useState("");

  const [
    suggestedProgram,
    setSuggestedProgram,
  ] =
    useState("");

  const [
    notifyWhenAvailable,
    setNotifyWhenAvailable,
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
              apikey: supabaseKey,
              Authorization:
                `Bearer ${accessToken}`,
            },
            cache: "no-store",
          }
        );

      if (!userResponse.ok) {
        throw new Error(
          "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول من جديد."
        );
      }

      const user =
        await userResponse.json();

      setUserId(user.id);

      const needsResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/training_needs_assessments?trainee_id=eq.${encodeURIComponent(
            user.id
          )}&select=*&order=created_at.desc`,
          {
            headers: {
              apikey: supabaseKey,
              Authorization:
                `Bearer ${accessToken}`,
            },
            cache: "no-store",
          }
        );

      if (!needsResponse.ok) {
        throw new Error(
          "تعذر تحميل احتياجاتك التدريبية."
        );
      }

      const data: TrainingNeed[] =
        await needsResponse.json();

      setNeeds(data);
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
    setTrainingField("");
    setCustomField("");
    setSkillOrTopic("");
    setNeedLevel("high");
    setExperienceLevel("beginner");
    setPreferredTrainingType(
      "live_remote"
    );
    setPreferredTime("");
    setNeedReason("");
    setSuggestedProgram("");
    setNotifyWhenAvailable(true);
  }

  async function handleSubmit() {
    setError("");
    setSuccess("");

    const finalField =
      trainingField === "مجال آخر"
        ? customField.trim()
        : trainingField.trim();

    if (!finalField) {
      setError(
        "يرجى اختيار المجال التدريبي."
      );
      return;
    }

    if (!skillOrTopic.trim()) {
      setError(
        "يرجى كتابة المهارة أو الموضوع الذي تحتاج إليه."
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
      !accessToken ||
      !userId
    ) {
      setError(
        "انتهت جلسة تسجيل الدخول."
      );
      return;
    }

    setSaving(true);

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/training_needs_assessments`,
          {
            method: "POST",

            headers: {
              apikey: supabaseKey,
              Authorization:
                `Bearer ${accessToken}`,
              "Content-Type":
                "application/json",
              Prefer:
                "return=representation",
            },

            body: JSON.stringify({
              trainee_id: userId,
              training_field:
                finalField,
              skill_or_topic:
                skillOrTopic.trim(),
              need_level:
                needLevel,
              experience_level:
                experienceLevel,
              preferred_training_type:
                preferredTrainingType,
              preferred_time:
                preferredTime.trim() ||
                null,
              need_reason:
                needReason.trim() ||
                null,
              suggested_program:
                suggestedProgram.trim() ||
                null,
              notify_when_available:
                notifyWhenAvailable,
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
            "تعذر إرسال تقييم الاحتياج التدريبي."
        );
      }

      const data:
        TrainingNeed[] =
        await response.json();

      if (data[0]) {
        setNeeds((current) => [
          data[0],
          ...current,
        ]);
      }

      resetForm();

      setSuccess(
        "تم إرسال احتياجك التدريبي بنجاح. شكرًا لمساهمتك في تطوير البرامج التدريبية."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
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
          <ArrowRight size={16} />
          العودة إلى حسابي
        </Link>

        <div className="mb-7 rounded-3xl bg-[#102f4c] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#e7c990]">
                <Sparkles size={19} />

                <p className="text-sm font-bold">
                  نطوّر برامجنا بناءً على احتياجك
                </p>
              </div>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                تقييم الاحتياج التدريبي
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80">
                شاركنا المهارات والموضوعات التي ترغب في تطويرها، وسنستخدم النتائج في تصميم البرامج التدريبية المستقبلية.
              </p>
            </div>

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/10 text-[#e7c990]">
              <ClipboardList
                size={36}
              />
            </div>
          </div>
        </div>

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
            <h2 className="text-xl font-bold">
              ما التدريب الذي تحتاج إليه؟
            </h2>

            <p className="mt-2 text-sm leading-7 text-[#758397]">
              يمكنك إرسال أكثر من احتياج تدريبي، كل احتياج بشكل مستقل.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold">
                المجال التدريبي *
              </label>

              <select
                value={trainingField}
                onChange={(event) =>
                  setTrainingField(
                    event.target.value
                  )
                }
                className="input-style"
              >
                <option value="">
                  اختر المجال
                </option>

                {trainingFields.map(
                  (field) => (
                    <option
                      key={field}
                      value={field}
                    >
                      {field}
                    </option>
                  )
                )}
              </select>
            </div>

            {trainingField ===
              "مجال آخر" && (
              <Field
                label="اكتب المجال *"
                value={customField}
                onChange={setCustomField}
                placeholder="مثال: التسويق الرقمي"
              />
            )}

            <Field
              label="المهارة أو الموضوع المطلوب *"
              value={skillOrTopic}
              onChange={setSkillOrTopic}
              placeholder="مثال: تصميم العروض بالذكاء الاصطناعي"
            />

            <div>
              <label className="mb-2 block text-sm font-bold">
                مستوى حاجتك للتدريب
              </label>

              <select
                value={needLevel}
                onChange={(event) =>
                  setNeedLevel(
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
                value={experienceLevel}
                onChange={(event) =>
                  setExperienceLevel(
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
                  preferredTrainingType
                }
                onChange={(event) =>
                  setPreferredTrainingType(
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
              label="الوقت المناسب للتدريب"
              value={preferredTime}
              onChange={setPreferredTime}
              placeholder="مثال: الفترة المسائية أو نهاية الأسبوع"
            />
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-bold">
              لماذا تحتاج هذا التدريب؟
            </label>

            <textarea
              rows={4}
              value={needReason}
              onChange={(event) =>
                setNeedReason(
                  event.target.value
                )
              }
              placeholder="اكتب الهدف أو السبب باختصار..."
              className="input-style resize-none"
            />
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-bold">
              هل لديك برنامج تدريبي مقترح؟
            </label>

            <textarea
              rows={3}
              value={suggestedProgram}
              onChange={(event) =>
                setSuggestedProgram(
                  event.target.value
                )
              }
              placeholder="اختياري — اكتب اسم البرنامج أو فكرته..."
              className="input-style resize-none"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setNotifyWhenAvailable(
                !notifyWhenAvailable
              )
            }
            className="mt-6 flex w-full items-start gap-3 rounded-2xl border border-[#eadfce] bg-[#fcfaf6] p-4 text-right"
          >
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                notifyWhenAvailable
                  ? "border-[#b88739] bg-[#b88739] text-white"
                  : "border-[#cfc5b7] bg-white"
              }`}
            >
              {notifyWhenAvailable && (
                <CheckCircle2
                  size={15}
                />
              )}
            </span>

            <span>
              <span className="flex items-center gap-2 font-bold">
                <Bell size={16} />

                أرغب في إشعاري عند طرح برنامج يناسب هذا الاحتياج
              </span>

              <span className="mt-1 block text-xs leading-6 text-[#758397]">
                يساعدنا هذا الخيار على إرسال إشعار لك عند توفر برنامج تدريبي مناسب.
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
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
                <Save size={18} />

                إرسال الاحتياج التدريبي
              </>
            )}
          </button>
        </section>

        {needs.length > 0 && (
          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-xl font-bold">
                احتياجاتي التدريبية
              </h2>

              <p className="mt-1 text-sm text-[#758397]">
                الاحتياجات التي سبق أن أرسلتها.
              </p>
            </div>

            <div className="space-y-4">
              {needs.map((need) => (
                <article
                  key={need.id}
                  className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <span className="rounded-full bg-[#f7eddf] px-3 py-1 text-xs font-bold text-[#a8752e]">
                        {need.training_field}
                      </span>

                      <h3 className="mt-3 text-lg font-bold">
                        {need.skill_or_topic}
                      </h3>

                      {need.need_reason && (
                        <p className="mt-2 text-sm leading-7 text-[#758397]">
                          {need.need_reason}
                        </p>
                      )}
                    </div>

                    <div className="text-xs text-[#8792a0]">
                      {formatDate(
                        need.created_at
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Badge
                      text={`الحاجة: ${getNeedLabel(
                        need.need_level
                      )}`}
                    />

                    <Badge
                      text={`الخبرة: ${getExperienceLabel(
                        need.experience_level
                      )}`}
                    />

                    <Badge
                      text={getTrainingTypeLabel(
                        need.preferred_training_type
                      )}
                    />

                    {need.notify_when_available && (
                      <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                        إشعار عند توفر برنامج مناسب
                      </span>
                    )}
                  </div>
                </article>
              ))}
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
  onChange: (value: string) => void;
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
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        placeholder={placeholder}
        className="input-style"
      />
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
