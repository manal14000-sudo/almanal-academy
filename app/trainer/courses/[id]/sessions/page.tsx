```tsx
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  CirclePlus,
  Clock3,
  ExternalLink,
  KeyRound,
  Link2,
  Loader2,
  Pencil,
  Radio,
  Save,
  Trash2,
  Video,
  VideoOff,
  X,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
};

type Session = {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  session_number: number | null;
  sort_order: number;
  starts_at: string | null;
  ends_at: string | null;
  meeting_url: string | null;
  meeting_password: string | null;
  status: "scheduled" | "live" | "ended" | "cancelled";
  recording_url: string | null;
  recording_source:
    | "internal"
    | "zoom"
    | "drive"
    | "external"
    | null;
  recording_available: boolean;
  notifications_enabled: boolean;
  join_button_text: string;
  live_opened_at: string | null;
  live_closed_at: string | null;
};

type NotificationRule = {
  id: string;
  session_id: string;
  minutes_before: number;
  is_enabled: boolean;
};

const reminderOptions = [
  {
    value: 2880,
    label: "قبل يومين",
  },
  {
    value: 1440,
    label: "قبل يوم",
  },
  {
    value: 360,
    label: "قبل 6 ساعات",
  },
  {
    value: 60,
    label: "قبل ساعة",
  },
  {
    value: 30,
    label: "قبل 30 دقيقة",
  },
  {
    value: 5,
    label: "قبل 5 دقائق",
  },
];

function getAccessToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function toDatetimeLocal(value: string | null) {
  if (!value) return "";

  const date = new Date(value);

  const offset = date.getTimezoneOffset();

  const localDate = new Date(
    date.getTime() - offset * 60 * 1000
  );

  return localDate
    .toISOString()
    .slice(0, 16);
}

function formatDate(value: string | null) {
  if (!value) return "غير محدد";

  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function CourseSessionsPage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const courseId = String(rawId || "");

  const [course, setCourse] =
    useState<Course | null>(null);

  const [sessions, setSessions] =
    useState<Session[]>([]);

  const [rules, setRules] =
    useState<NotificationRule[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [actionId, setActionId] =
    useState<string | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [sessionNumber, setSessionNumber] =
    useState("");

  const [startsAt, setStartsAt] =
    useState("");

  const [endsAt, setEndsAt] =
    useState("");

  const [meetingUrl, setMeetingUrl] =
    useState("");

  const [
    meetingPassword,
    setMeetingPassword,
  ] =
    useState("");

  const [joinButtonText, setJoinButtonText] =
    useState("دخول القاعة");

  const [
    notificationsEnabled,
    setNotificationsEnabled,
  ] = useState(true);

  const [
    selectedReminders,
    setSelectedReminders,
  ] = useState<number[]>([
    2880,
    1440,
    360,
    60,
    30,
    5,
  ]);

  const [recordingUrl, setRecordingUrl] =
    useState("");

  const [
    recordingSource,
    setRecordingSource,
  ] = useState<
    "zoom" | "drive" | "external"
  >("zoom");

  const [
    recordingAvailable,
    setRecordingAvailable,
  ] = useState(false);

  useEffect(() => {
    if (!courseId) return;

    loadPage();
  }, [courseId]);

  const sortedSessions = useMemo(() => {
    return [...sessions].sort((a, b) => {
      if (
        a.status === "live" &&
        b.status !== "live"
      ) {
        return -1;
      }

      if (
        b.status === "live" &&
        a.status !== "live"
      ) {
        return 1;
      }

      const aTime = a.starts_at
        ? new Date(a.starts_at).getTime()
        : 0;

      const bTime = b.starts_at
        ? new Date(b.starts_at).getTime()
        : 0;

      return aTime - bTime;
    });
  }, [sessions]);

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

    try {
      const headers = {
        apikey: supabaseKey,
        Authorization:
          `Bearer ${accessToken}`,
      };

      const [
        courseResponse,
        sessionsResponse,
        rulesResponse,
      ] = await Promise.all([
        fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}&select=id,title&limit=1`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/course_sessions?course_id=eq.${encodeURIComponent(
            courseId
          )}&select=*&order=sort_order.asc,starts_at.asc`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/session_notification_rules?select=*`,
          {
            headers,
            cache: "no-store",
          }
        ),
      ]);

      if (!courseResponse.ok) {
        throw new Error(
          "تعذر تحميل بيانات الدورة."
        );
      }

      if (!sessionsResponse.ok) {
        throw new Error(
          "تعذر تحميل اللقاءات."
        );
      }

      const courseData: Course[] =
        await courseResponse.json();

      const sessionsData: Session[] =
        await sessionsResponse.json();

      const rulesData: NotificationRule[] =
        rulesResponse.ok
          ? await rulesResponse.json()
          : [];

      if (!courseData.length) {
        throw new Error(
          "لم يتم العثور على الدورة."
        );
      }

      setCourse(courseData[0]);
      setSessions(sessionsData);
      setRules(rulesData);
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
    setSessionNumber("");
    setStartsAt("");
    setEndsAt("");
    setMeetingUrl("");
    setMeetingPassword("");
    setJoinButtonText("دخول القاعة");

    setNotificationsEnabled(true);

    setSelectedReminders([
      2880,
      1440,
      360,
      60,
      30,
      5,
    ]);

    setRecordingUrl("");
    setRecordingSource("zoom");
    setRecordingAvailable(false);
  }

  function openNewForm() {
    resetForm();

    setSessionNumber(
      String(sessions.length + 1)
    );

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function editSession(session: Session) {
    setEditingId(session.id);

    setTitle(session.title);

    setDescription(
      session.description || ""
    );

    setSessionNumber(
      session.session_number
        ? String(session.session_number)
        : ""
    );

    setStartsAt(
      toDatetimeLocal(session.starts_at)
    );

    setEndsAt(
      toDatetimeLocal(session.ends_at)
    );

    setMeetingUrl(
      session.meeting_url || ""
    );

    setMeetingPassword(
      session.meeting_password || ""
    );

    setJoinButtonText(
      session.join_button_text ||
        "دخول القاعة"
    );

    setNotificationsEnabled(
      session.notifications_enabled
    );

    setRecordingUrl(
      session.recording_url || ""
    );

    if (
      session.recording_source ===
        "zoom" ||
      session.recording_source ===
        "drive" ||
      session.recording_source ===
        "external"
    ) {
      setRecordingSource(
        session.recording_source
      );
    } else {
      setRecordingSource("zoom");
    }

    setRecordingAvailable(
      session.recording_available
    );

    const currentRules = rules
      .filter(
        (rule) =>
          rule.session_id ===
            session.id &&
          rule.is_enabled
      )
      .map(
        (rule) =>
          rule.minutes_before
      );

    setSelectedReminders(
      currentRules.length
        ? currentRules
        : []
    );

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function toggleReminder(
    minutes: number
  ) {
    setSelectedReminders(
      (current) => {
        if (
          current.includes(minutes)
        ) {
          return current.filter(
            (item) =>
              item !== minutes
          );
        }

        return [
          ...current,
          minutes,
        ];
      }
    );
  }

  async function saveNotificationRules(
    sessionId: string,
    notificationsAreEnabled: boolean
  ) {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL!;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    const accessToken =
      getAccessToken()!;

    const headers = {
      apikey: supabaseKey,
      Authorization:
        `Bearer ${accessToken}`,
      "Content-Type":
        "application/json",
    };

    const disableResponse =
      await fetch(
        `${supabaseUrl}/rest/v1/session_notification_rules?session_id=eq.${encodeURIComponent(
          sessionId
        )}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            is_enabled: false,
          }),
        }
      );

    if (!disableResponse.ok) {
      throw new Error(
        "تعذر تحديث إعدادات التنبيهات."
      );
    }

    if (!notificationsAreEnabled) {
      return;
    }

    for (const minutes of selectedReminders) {
      const existingResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/session_notification_rules?session_id=eq.${encodeURIComponent(
            sessionId
          )}&minutes_before=eq.${minutes}&select=id`,
          {
            headers: {
              apikey:
                supabaseKey,
              Authorization:
                `Bearer ${accessToken}`,
            },
          }
        );

      const existing =
        existingResponse.ok
          ? await existingResponse.json()
          : [];

      if (existing.length > 0) {
        const updateResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/session_notification_rules?session_id=eq.${encodeURIComponent(
              sessionId
            )}&minutes_before=eq.${minutes}`,
            {
              method: "PATCH",
              headers,
              body: JSON.stringify({
                is_enabled: true,
              }),
            }
          );

        if (!updateResponse.ok) {
          throw new Error(
            "تعذر تفعيل أحد التنبيهات."
          );
        }
      } else {
        const createResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/session_notification_rules`,
            {
              method: "POST",
              headers,
              body: JSON.stringify({
                session_id:
                  sessionId,
                minutes_before:
                  minutes,
                is_enabled: true,
              }),
            }
          );

        if (!createResponse.ok) {
          throw new Error(
            "تعذر إنشاء أحد التنبيهات."
          );
        }
      }
    }
  }

  async function handleSave() {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError(
        "يرجى كتابة عنوان اللقاء."
      );

      return;
    }

    if (!startsAt) {
      setError(
        "يرجى تحديد تاريخ ووقت بداية اللقاء."
      );

      return;
    }

    if (
      endsAt &&
      new Date(endsAt).getTime() <=
        new Date(startsAt).getTime()
    ) {
      setError(
        "وقت نهاية اللقاء يجب أن يكون بعد وقت البداية."
      );

      return;
    }

    if (
      notificationsEnabled &&
      selectedReminders.length === 0
    ) {
      setError(
        "التنبيهات مفعلة. يرجى اختيار وقت تذكير واحد على الأقل أو إغلاق التنبيهات."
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

    setSaving(true);

    try {
      const payload = {
        course_id: courseId,

        title:
          title.trim(),

        description:
          description.trim() ||
          null,

        session_number:
          sessionNumber
            ? Number(sessionNumber)
            : null,

        sort_order:
          sessionNumber
            ? Number(sessionNumber)
            : sessions.length + 1,

        starts_at:
          new Date(
            startsAt
          ).toISOString(),

        ends_at:
          endsAt
            ? new Date(
                endsAt
              ).toISOString()
            : null,

        meeting_url:
          meetingUrl.trim() ||
          null,

        meeting_password:
          meetingPassword.trim() ||
          null,

        join_button_text:
          joinButtonText.trim() ||
          "دخول القاعة",

        notifications_enabled:
          notificationsEnabled,

        recording_url:
          recordingUrl.trim() ||
          null,

        recording_source:
          recordingUrl.trim()
            ? recordingSource
            : null,

        recording_available:
          recordingUrl.trim()
            ? recordingAvailable
            : false,
      };

      let finalSessionId =
        editingId;

      if (editingId) {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/course_sessions?id=eq.${encodeURIComponent(
              editingId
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
              "تعذر تحديث اللقاء."
          );
        }
      } else {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/course_sessions`,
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
              "تعذر إنشاء اللقاء."
          );
        }

        const created: Session[] =
          await response.json();

        if (!created.length) {
          throw new Error(
            "لم يتم إنشاء اللقاء."
          );
        }

        finalSessionId =
          created[0].id;
      }

      if (!finalSessionId) {
        throw new Error(
          "تعذر تحديد رقم اللقاء."
        );
      }

      await saveNotificationRules(
        finalSessionId,
        notificationsEnabled
      );

      if (editingId) {
        setSuccess(
          notificationsEnabled
            ? "تم تحديث اللقاء وإعداد التنبيهات بنجاح."
            : "تم تحديث اللقاء وإيقاف جميع تنبيهاته بنجاح."
        );
      } else {
        setSuccess(
          notificationsEnabled
            ? "تم إنشاء اللقاء وإعداد التنبيهات بنجاح."
            : "تم إنشاء اللقاء بدون تنبيهات."
        );
      }

      resetForm();
      setShowForm(false);

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ اللقاء."
      );
    } finally {
      setSaving(false);
    }
  }

  async function callSessionRpc(
    sessionId: string,
    action:
      | "open_course_session"
      | "close_course_session"
  ) {
    setError("");
    setSuccess("");
    setActionId(sessionId);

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

      setActionId(null);
      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/${action}`,
          {
            method: "POST",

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
                p_session_id:
                  sessionId,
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
            "تعذر تنفيذ الإجراء."
        );
      }

      setSuccess(
        action ===
          "open_course_session"
          ? "تم فتح اللقاء وإرسال إشعار بدء اللقاء للمسجلين."
          : "تم إنهاء اللقاء وإرسال إشعار انتهاء اللقاء."
      );

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ."
      );
    } finally {
      setActionId(null);
    }
  }

  async function deleteSession(
    session: Session
  ) {
    if (
      !window.confirm(
        `هل تريدين حذف اللقاء "${session.title}"؟`
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");
    setActionId(session.id);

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

      setActionId(null);
      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/course_sessions?id=eq.${encodeURIComponent(
            session.id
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
          "تعذر حذف اللقاء."
        );
      }

      setSuccess(
        "تم حذف اللقاء."
      );

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء الحذف."
      );
    } finally {
      setActionId(null);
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
            جاري تحميل اللقاءات...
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
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href={`/trainer/courses/${courseId}`}
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى إدارة الدورة
            </Link>

            <p className="text-sm font-bold text-[#b88739]">
              إدارة اللقاءات والمحاضرات
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              {course?.title ||
                "الدورة"}
            </h1>

            <p className="mt-2 text-sm text-[#758397]">
              أضيفي اللقاءات وحددي مواعيدها وروابط الدخول وكلمة مرور القاعة والتنبيهات والتسجيلات.
            </p>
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
                <X size={18} />
                إغلاق
              </>
            ) : (
              <>
                <CirclePlus
                  size={18}
                />
                إضافة لقاء جديد
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-700">
            {success}
          </div>
        )}

        {showForm && (
          <section className="mb-8 rounded-3xl border border-[#e9ddcb] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId
                    ? "تعديل اللقاء"
                    : "إضافة لقاء جديد"}
                </h2>

                <p className="mt-1 text-sm text-[#7c8898]">
                  حددي الموعد ورابط الدخول وكلمة مرور القاعة والتنبيهات.
                </p>
              </div>

              <CalendarDays className="text-[#b88739]" />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="عنوان اللقاء *"
                value={title}
                onChange={setTitle}
                placeholder="مثال: اللقاء الأول — مقدمة البرنامج"
              />

              <Field
                label="رقم اللقاء"
                value={sessionNumber}
                onChange={setSessionNumber}
                placeholder="1"
                type="number"
              />

              <Field
                label="بداية اللقاء *"
                value={startsAt}
                onChange={setStartsAt}
                type="datetime-local"
              />

              <Field
                label="نهاية اللقاء"
                value={endsAt}
                onChange={setEndsAt}
                type="datetime-local"
              />

              <Field
                label="رابط Zoom / Teams"
                value={meetingUrl}
                onChange={setMeetingUrl}
                placeholder="https://..."
              />

              <Field
                label="كلمة مرور القاعة"
                value={meetingPassword}
                onChange={setMeetingPassword}
                placeholder="مثال: 123456"
              />

              <Field
                label="نص زر الدخول"
                value={joinButtonText}
                onChange={setJoinButtonText}
                placeholder="دخول القاعة"
              />
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-bold">
                وصف اللقاء
              </label>

              <textarea
                rows={4}
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                className="input-style resize-none"
                placeholder="تفاصيل مختصرة عن اللقاء..."
              />
            </div>

            <div className="mt-7 rounded-2xl bg-[#faf8f4] p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-bold">
                    🔔 تنبيهات اللقاء
                  </h3>

                  <p className="mt-1 text-sm text-[#7c8898]">
                    اختاري متى تصل التذكيرات للمسجلين.
                  </p>
                </div>

                <Toggle
                  checked={
                    notificationsEnabled
                  }
                  onChange={
                    setNotificationsEnabled
                  }
                  label="تشغيل التنبيهات"
                />
              </div>

              {notificationsEnabled ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  {reminderOptions.map(
                    (item) => {
                      const active =
                        selectedReminders.includes(
                          item.value
                        );

                      return (
                        <button
                          key={
                            item.value
                          }
                          type="button"
                          onClick={() =>
                            toggleReminder(
                              item.value
                            )
                          }
                          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                            active
                              ? "border-[#b88739] bg-[#fff7ea] text-[#9b6924]"
                              : "border-[#ddd5c8] bg-white text-[#667487]"
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                              active
                                ? "border-[#b88739] bg-[#b88739] text-white"
                                : "border-[#cbc2b5]"
                            }`}
                          >
                            {active && (
                              <Check
                                size={12}
                              />
                            )}
                          </span>

                          {item.label}
                        </button>
                      );
                    }
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-[#e7ded0] bg-white p-4 text-sm leading-7 text-[#6f7e8f]">
                  التنبيهات متوقفة لهذا اللقاء، ولن يتم إرسال تذكيرات قبل موعده.
                </div>
              )}
            </div>

            <div className="mt-7 rounded-2xl border border-[#eee3d3] p-5">
              <div className="mb-5">
                <h3 className="font-bold">
                  🎥 تسجيل اللقاء
                </h3>

                <p className="mt-1 text-sm text-[#7c8898]">
                  يمكن إضافته لاحقًا بعد انتهاء اللقاء.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  label="رابط التسجيل"
                  value={recordingUrl}
                  onChange={setRecordingUrl}
                  placeholder="Zoom / Google Drive / رابط خارجي"
                />

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    مصدر التسجيل
                  </label>

                  <div className="relative">
                    <select
                      value={
                        recordingSource
                      }
                      onChange={(
                        event
                      ) =>
                        setRecordingSource(
                          event.target
                            .value as
                            | "zoom"
                            | "drive"
                            | "external"
                        )
                      }
                      className="input-style appearance-none"
                    >
                      <option value="zoom">
                        Zoom
                      </option>

                      <option value="drive">
                        Google Drive
                      </option>

                      <option value="external">
                        رابط خارجي
                      </option>
                    </select>

                    <ChevronDown
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#788696]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <Toggle
                  checked={
                    recordingAvailable
                  }
                  onChange={
                    setRecordingAvailable
                  }
                  label="إظهار التسجيل للمتدربين"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-4 font-bold text-white disabled:opacity-60 sm:w-auto"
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
                    : "حفظ اللقاء"}
                </>
              )}
            </button>
          </section>
        )}

        {sortedSessions.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#d9ccb9] bg-white px-6 py-16 text-center">
            <Video
              size={44}
              className="mx-auto text-[#b88739]"
            />

            <h2 className="mt-5 text-xl font-bold">
              لا توجد لقاءات بعد
            </h2>

            <p className="mt-2 text-sm text-[#7c8898]">
              أضيفي أول لقاء للدورة وحددي موعده ورابط الدخول.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {sortedSessions.map(
              (session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  busy={
                    actionId ===
                    session.id
                  }
                  onEdit={() =>
                    editSession(
                      session
                    )
                  }
                  onDelete={() =>
                    deleteSession(
                      session
                    )
                  }
                  onOpen={() =>
                    callSessionRpc(
                      session.id,
                      "open_course_session"
                    )
                  }
                  onClose={() =>
                    callSessionRpc(
                      session.id,
                      "close_course_session"
                    )
                  }
                />
              )
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function SessionCard({
  session,
  busy,
  onEdit,
  onDelete,
  onOpen,
  onClose,
}: {
  session: Session;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onOpen: () => void;
  onClose: () => void;
}) {
  const status =
    getStatusInfo(session.status);

  return (
    <article className="overflow-hidden rounded-3xl border border-[#eee3d3] bg-white shadow-sm">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${status.boxClass}`}
            >
              {session.status ===
              "live" ? (
                <Radio size={22} />
              ) : (
                <Video
                  size={22}
                />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                {session.session_number && (
                  <span className="rounded-full bg-[#f7eddf] px-3 py-1 text-xs font-bold text-[#a8752e]">
                    اللقاء{" "}
                    {
                      session.session_number
                    }
                  </span>
                )}

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}
                >
                  {status.label}
                </span>

                {session.notifications_enabled ? (
                  <span className="rounded-full bg-[#eef4ff] px-3 py-1 text-xs font-bold text-[#37689d]">
                    التنبيهات مفعلة
                  </span>
                ) : (
                  <span className="rounded-full bg-[#f1f1f1] px-3 py-1 text-xs font-bold text-[#6d6d6d]">
                    التنبيهات متوقفة
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-lg font-bold sm:text-xl">
                {session.title}
              </h2>

              {session.description && (
                <p className="mt-2 max-w-3xl text-sm leading-7 text-[#748295]">
                  {
                    session.description
                  }
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-2 rounded-xl border border-[#ddd5ca] px-3 py-2 text-sm font-bold"
            >
              <Pencil
                size={15}
              />
              تعديل
            </button>

            <button
              type="button"
              onClick={onDelete}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm font-bold text-red-600 disabled:opacity-50"
            >
              <Trash2
                size={15}
              />
              حذف
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <InfoBox
            icon={
              <CalendarDays
                size={17}
              />
            }
            label="بداية اللقاء"
            value={formatDate(
              session.starts_at
            )}
          />

          <InfoBox
            icon={
              <Clock3
                size={17}
              />
            }
            label="نهاية اللقاء"
            value={formatDate(
              session.ends_at
            )}
          />

          <InfoBox
            icon={
              <Link2
                size={17}
              />
            }
            label="رابط القاعة"
            value={
              session.meeting_url
                ? "تمت إضافته"
                : "غير مضاف"
            }
          />

          <InfoBox
            icon={
              <KeyRound
                size={17}
              />
            }
            label="كلمة مرور القاعة"
            value={
              session.meeting_password
                ? session.meeting_password
                : "غير مضافة"
            }
          />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {session.meeting_url && (
            <a
              href={
                session.meeting_url
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 text-sm font-bold text-[#9d6d2a]"
            >
              <ExternalLink
                size={16}
              />
              فتح رابط القاعة
            </a>
          )}

          {session.status ===
            "scheduled" && (
            <button
              type="button"
              onClick={onOpen}
              disabled={
                busy ||
                !session.meeting_url
              }
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
            >
              {busy ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Radio
                  size={16}
                />
              )}

              فتح البث المباشر
            </button>
          )}

          {session.status ===
            "live" && (
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              {busy ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <VideoOff
                  size={16}
                />
              )}

              إنهاء اللقاء
            </button>
          )}

          {session.recording_available &&
            session.recording_url && (
              <a
                href={
                  session.recording_url
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#edf6f1] px-4 py-3 text-sm font-bold text-[#397557]"
              >
                <Video
                  size={16}
                />
                مشاهدة التسجيل
              </a>
            )}
        </div>

        {session.status ===
          "live" && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-600" />
            </span>

            اللقاء مباشر الآن
          </div>
        )}

        {session.status ===
          "ended" &&
          !session.recording_available && (
            <div className="mt-5 rounded-2xl bg-[#faf8f4] p-4 text-sm text-[#697789]">
              انتهى اللقاء. يمكنك الضغط على <strong>تعديل</strong>{" "}
              لإضافة تسجيل اللقاء وإتاحته للمتدربين.
            </div>
          )}
      </div>
    </article>
  );
}

function getStatusInfo(
  status: Session["status"]
) {
  if (status === "live") {
    return {
      label: "مباشر الآن",
      className:
        "bg-red-100 text-red-700",
      boxClass:
        "bg-red-50 text-red-600",
    };
  }

  if (status === "ended") {
    return {
      label: "انتهى",
      className:
        "bg-slate-100 text-slate-600",
      boxClass:
        "bg-slate-100 text-slate-600",
    };
  }

  if (status === "cancelled") {
    return {
      label: "ملغي",
      className:
        "bg-red-50 text-red-600",
      boxClass:
        "bg-red-50 text-red-600",
    };
  }

  return {
    label: "قادم",
    className:
      "bg-[#fff4df] text-[#a8752e]",
    boxClass:
      "bg-[#f7eddf] text-[#b88739]",
  };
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
  onChange: (value: string) => void;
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

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        onChange(!checked)
      }
      className="inline-flex items-center gap-3"
    >
      <span
        className={`relative inline-flex h-7 w-12 rounded-full transition ${
          checked
            ? "bg-[#102f4c]"
            : "bg-[#d4d8dc]"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
            checked
              ? "right-6"
              : "right-1"
          }`}
        />
      </span>

      <span className="text-sm font-bold">
        {label}
      </span>
    </button>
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
    <div className="rounded-2xl bg-[#faf8f4] p-4">
      <div className="flex items-center gap-2 text-xs text-[#7a8796]">
        <span className="text-[#b88739]">
          {icon}
        </span>

        {label}
      </div>

      <p className="mt-2 break-all text-sm font-bold">
        {value}
      </p>
    </div>
  );
}
```
