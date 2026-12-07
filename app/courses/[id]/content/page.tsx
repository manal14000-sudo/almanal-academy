"use client";

import Link from "next/link";
import SecureVideoPlayer, { isPlayableInSite } from "@/components/SecureVideoPlayer";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  FileImage,
  FileText,
  GraduationCap,
  Link2,
  Loader2,
  LockKeyhole,
  KeyRound,
  PlayCircle,
  Presentation,
  Radio,
  Video,
  X,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
  short_description: string | null;
  end_at: string | null;
};

type Registration = {
  id: string;
  course_id: string;
  trainee_id: string;
  package_id: string | null;
  registration_status: string;
  payment_status: string;
  recordings_unlocked?: boolean | null;
  materials_unlocked?: boolean | null;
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
  join_button_text: string | null;
  status:
    | "scheduled"
    | "live"
    | "ended"
    | "cancelled";
  recording_url: string | null;
  recording_source:
    | "internal"
    | "zoom"
    | "drive"
    | "external"
    | null;
  recording_available: boolean;
};

type ContentType =
  | "video"
  | "pdf"
  | "word"
  | "powerpoint"
  | "image"
  | "zip"
  | "external_link";

type VisibilityRule =
  | "manual"
  | "immediate"
  | "after_session"
  | "after_course";

type ContentItem = {
  id: string;
  course_id: string;
  session_id: string | null;
  title: string;
  description: string | null;
  content_type: ContentType;
  storage_path: string | null;
  external_url: string | null;
  file_name: string | null;
  mime_type: string | null;
  file_size: number | null;
  downloadable: boolean;
  visibility_rule: VisibilityRule;
  is_visible: boolean;
  sort_order: number;
};

type PackageAccess = {
  content_item_id: string;
  package_id: string;
};

type ProgressRow = {
  id: string;
  trainee_id: string;
  registration_id: string;
  content_item_id: string;
  watched_seconds: number | null;
  total_seconds: number | null;
  progress_percent: number | string | null;
  completed: boolean;
  last_position_seconds: number | null;
  started_at: string | null;
  completed_at: string | null;
  updated_at: string | null;
};

type ViewerState = {
  open: boolean;
  url: string;
  title: string;
  type: "image" | "pdf" | null;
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

function encodeStoragePath(
  path: string
) {
  return path
    .split("/")
    .map((part) =>
      encodeURIComponent(part)
    )
    .join("/");
}

function formatFileSize(
  bytes: number | null
) {
  if (!bytes) return "";

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (
    bytes <
    1024 * 1024
  ) {
    return `${(
      bytes / 1024
    ).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(1)} MB`;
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
    ).format(
      new Date(value)
    );
  } catch {
    return "غير محدد";
  }
}

function getContentIcon(
  type: ContentType
) {
  switch (type) {
    case "video":
      return (
        <Video size={21} />
      );

    case "pdf":
    case "word":
      return (
        <FileText size={21} />
      );

    case "powerpoint":
      return (
        <Presentation
          size={21}
        />
      );

    case "image":
      return (
        <FileImage size={21} />
      );

    case "zip":
      return (
        <FileArchive
          size={21}
        />
      );

    default:
      return (
        <Link2 size={21} />
      );
  }
}

function getTypeLabel(
  type: ContentType
) {
  switch (type) {
    case "video":
      return "فيديو";

    case "pdf":
      return "PDF";

    case "word":
      return "Word";

    case "powerpoint":
      return "PowerPoint";

    case "image":
      return "صورة";

    case "zip":
      return "ZIP";

    case "external_link":
      return "رابط خارجي";

    default:
      return type;
  }
}

export default function StudentCourseContentPage() {
  const params =
    useParams();

  const rawId =
    Array.isArray(
      params?.id
    )
      ? params.id[0]
      : params?.id;

  const courseId =
    String(
      rawId || ""
    );

  const [
    course,
    setCourse,
  ] =
    useState<Course | null>(
      null
    );

  const [
    registration,
    setRegistration,
  ] =
    useState<Registration | null>(
      null
    );

  const [
    recordingsAllowed,
    setRecordingsAllowed,
  ] = useState(true);

  const [
    sessions,
    setSessions,
  ] =
    useState<Session[]>([]);

  const [
    items,
    setItems,
  ] =
    useState<ContentItem[]>([]);

  const [
    packageAccess,
    setPackageAccess,
  ] =
    useState<
      PackageAccess[]
    >([]);

  const [
    progressRows,
    setProgressRows,
  ] =
    useState<
      ProgressRow[]
    >([]);

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    openingId,
    setOpeningId,
  ] =
    useState<
      string | null
    >(null);

  const [
    completingItemId,
    setCompletingItemId,
  ] =
    useState<
      string | null
    >(null);

  const [
    completingSessionId,
    setCompletingSessionId,
  ] =
    useState<
      string | null
    >(null);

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
    viewer,
    setViewer,
  ] =
    useState<ViewerState>({
      open: false,
      url: "",
      title: "",
      type: null,
    });

  const [player, setPlayer] = useState<{
    open: boolean;
    itemId: string | null;
    url: string;
    loading: boolean;
  }>({ open: false, itemId: null, url: "", loading: false });

  const [watermark, setWatermark] = useState("");

  useEffect(() => {
    if (!courseId) {
      return;
    }

    loadPage();
  }, [courseId]);

  function getProgressRow(
    contentItemId: string
  ) {
    return (
      progressRows.find(
        (row) =>
          row.content_item_id ===
          contentItemId
      ) || null
    );
  }

  function isItemCompleted(
    contentItemId: string
  ) {
    return Boolean(
      getProgressRow(
        contentItemId
      )?.completed
    );
  }

  function isItemStarted(
    contentItemId: string
  ) {
    const row =
      getProgressRow(
        contentItemId
      );

    if (!row) {
      return false;
    }

    return Boolean(
      row.started_at ||
        Number(
          row.progress_percent ||
            0
        ) > 0
    );
  }

  const availableItems =
    useMemo(() => {
      if (!registration) {
        return [];
      }

      const now =
        new Date();

      return items
        .filter((item) => {
          if (
            !item.is_visible
          ) {
            return false;
          }

          const accessRows =
            packageAccess.filter(
              (row) =>
                row.content_item_id ===
                item.id
            );

          if (
            accessRows.length >
              0 &&
            !registration.materials_unlocked &&
            (
              !registration.package_id ||
              !accessRows.some(
                (row) =>
                  row.package_id ===
                  registration.package_id
              )
            )
          ) {
            return false;
          }

          if (
            item.visibility_rule ===
            "immediate"
          ) {
            return true;
          }

          if (
            item.visibility_rule ===
            "manual"
          ) {
            return item.is_visible;
          }

          if (
            item.visibility_rule ===
            "after_course"
          ) {
            if (
              !course?.end_at
            ) {
              return false;
            }

            return (
              new Date(
                course.end_at
              ).getTime() <=
              now.getTime()
            );
          }

          if (
            item.visibility_rule ===
            "after_session"
          ) {
            if (
              !item.session_id
            ) {
              return false;
            }

            const session =
              sessions.find(
                (
                  currentSession
                ) =>
                  currentSession.id ===
                  item.session_id
              );

            return (
              session?.status ===
              "ended"
            );
          }

          return false;
        })
        .sort(
          (a, b) =>
            a.sort_order -
            b.sort_order
        );
    }, [
      items,
      packageAccess,
      registration,
      sessions,
      course,
    ]);

  const generalItems =
    availableItems.filter(
      (item) =>
        !item.session_id
    );

  const sessionGroups =
    sessions
      .map((session) => ({
        session,
        content:
          availableItems.filter(
            (item) =>
              item.session_id ===
              session.id
          ),
      }))
      .filter(
        (group) =>
          group.content.length >
          0
      )
      .sort(
        (a, b) =>
          a.session
            .sort_order -
          b.session
            .sort_order
      );

  const completedCount =
    availableItems.filter(
      (item) =>
        isItemCompleted(
          item.id
        )
    ).length;

  const overallProgress =
    availableItems.length > 0
      ? Math.round(
          (
            completedCount /
            availableItems.length
          ) * 100
        )
      : 0;

  function getSessionProgress(
    content: ContentItem[]
  ) {
    if (
      !content.length
    ) {
      return 0;
    }

    const completed =
      content.filter(
        (item) =>
          isItemCompleted(
            item.id
          )
      ).length;

    return Math.round(
      (
        completed /
        content.length
      ) * 100
    );
  }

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
        "يجب تسجيل الدخول أولًا لعرض محتوى الدورة."
      );

      setLoading(false);
      return;
    }

    const headers = {
      apikey:
        supabaseKey,

      Authorization:
        `Bearer ${accessToken}`,
    };

    try {
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        !userResponse.ok
      ) {
        throw new Error(
          "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول من جديد."
        );
      }

      const user =
        await userResponse.json();

      /* علامة مائية باسم المتدربة (بريدها + رقمها المختصر) */
      try {
        const pr = await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(
            user.id
          )}&select=full_name,email&limit=1`,
          { headers, cache: "no-store" }
        );
        const pd = pr.ok ? await pr.json() : [];
        const nm = pd?.[0]?.full_name || "";
        const em = pd?.[0]?.email || user.email || "";
        setWatermark([nm, em].filter(Boolean).join(" • "));
      } catch {
        setWatermark(user.email || "");
      }

      const [
        courseResponse,
        registrationResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
              courseId
            )}&select=id,title,short_description,end_at&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
              courseId
            )}&trainee_id=eq.${encodeURIComponent(
              user.id
            )}&select=id,course_id,trainee_id,package_id,registration_status,payment_status,recordings_unlocked,materials_unlocked&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (
        !courseResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات الدورة."
        );
      }

      if (
        !registrationResponse.ok
      ) {
        throw new Error(
          "تعذر التحقق من تسجيلك في الدورة."
        );
      }

      const courseData:
        Course[] =
        await courseResponse.json();

      const registrationData:
        Registration[] =
        await registrationResponse.json();

      if (
        !courseData.length
      ) {
        throw new Error(
          "لم يتم العثور على الدورة."
        );
      }

      setCourse(
        courseData[0]
      );

      if (
        !registrationData.length
      ) {
        setRegistration(
          null
        );

        setLoading(false);
        return;
      }

      const currentRegistration =
        registrationData[0];

      setRegistration(
        currentRegistration
      );

      /* صلاحية التسجيلات: حسب الباقة أو فتح المدربة */
      if (!currentRegistration.package_id) {
        setRecordingsAllowed(true);
      } else {
        let allowed = Boolean(
          currentRegistration.recordings_unlocked
        );

        try {
          const packageResponse = await fetch(
            `${supabaseUrl}/rest/v1/course_packages?id=eq.${encodeURIComponent(
              currentRegistration.package_id
            )}&select=includes_recordings&limit=1`,
            { headers, cache: "no-store" }
          );

          if (packageResponse.ok) {
            const packageRows: {
              includes_recordings: boolean | null;
            }[] = await packageResponse.json();

            if (!packageRows.length) {
              allowed = true;
            } else if (packageRows[0].includes_recordings) {
              allowed = true;
            }
          }
        } catch {
          /* نبقي الصلاحية حسب فتح المدربة فقط */
        }

        setRecordingsAllowed(allowed);
      }

      if (
        currentRegistration.registration_status !==
          "approved" ||
        currentRegistration.payment_status !==
          "paid"
      ) {
        setLoading(false);
        return;
      }

      const [
        sessionsResponse,
        contentResponse,
        accessResponse,
        progressResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/course_sessions?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,course_id,title,description,session_number,sort_order,starts_at,ends_at,meeting_url,meeting_password,join_button_text,status,recording_url,recording_source,recording_available&order=sort_order.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_content_items?course_id=eq.${encodeURIComponent(
              courseId
            )}&is_visible=eq.true&select=*&order=sort_order.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/content_package_access?select=content_item_id,package_id`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/trainee_content_progress?registration_id=eq.${encodeURIComponent(
              currentRegistration.id
            )}&trainee_id=eq.${encodeURIComponent(
              user.id
            )}&select=id,trainee_id,registration_id,content_item_id,watched_seconds,total_seconds,progress_percent,completed,last_position_seconds,started_at,completed_at,updated_at`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (
        !sessionsResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل محاضرات الدورة."
        );
      }

      if (
        !contentResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل محتوى الدورة."
        );
      }

      const sessionsData:
        Session[] =
        await sessionsResponse.json();

      const contentData:
        ContentItem[] =
        await contentResponse.json();

      const accessData:
        PackageAccess[] =
        accessResponse.ok
          ? await accessResponse.json()
          : [];

      const progressData:
        ProgressRow[] =
        progressResponse.ok
          ? await progressResponse.json()
          : [];

      setSessions(
        sessionsData
      );

      setItems(
        contentData
      );

      setPackageAccess(
        accessData
      );

      setProgressRows(
        progressData
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل المحتوى."
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveProgress(
    contentItemId: string,
    options: {
      completed: boolean;
      progressPercent: number;
    }
  ) {
    if (
      !registration
    ) {
      throw new Error(
        "لا يوجد تسجيل مرتبط بهذه الدورة."
      );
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
      throw new Error(
        "انتهت جلسة تسجيل الدخول."
      );
    }

    const existing =
      getProgressRow(
        contentItemId
      );

    const now =
      new Date().toISOString();

    const payload = {
      progress_percent:
        options.progressPercent,

      completed:
        options.completed,

      started_at:
        existing?.started_at ||
        now,

      completed_at:
        options.completed
          ? now
          : null,

      updated_at: now,
    };

    if (existing) {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/trainee_content_progress?id=eq.${encodeURIComponent(
            existing.id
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

      if (
        !response.ok
      ) {
        const result =
          await response
            .json()
            .catch(
              () => null
            );

        throw new Error(
          result?.message ||
            "تعذر حفظ تقدم المتدرب."
        );
      }

      const data:
        ProgressRow[] =
        await response.json();

      if (data[0]) {
        setProgressRows(
          (current) =>
            current.map(
              (row) =>
                row.id ===
                existing.id
                  ? data[0]
                  : row
            )
        );
      }

      return;
    }

    const response =
      await fetch(
        `${supabaseUrl}/rest/v1/trainee_content_progress`,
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
            JSON.stringify({
              trainee_id:
                registration.trainee_id,

              registration_id:
                registration.id,

              content_item_id:
                contentItemId,

              watched_seconds:
                0,

              total_seconds:
                0,

              progress_percent:
                options.progressPercent,

              completed:
                options.completed,

              last_position_seconds:
                0,

              started_at:
                now,

              completed_at:
                options.completed
                  ? now
                  : null,

              updated_at:
                now,
            }),
        }
      );

    if (
      !response.ok
    ) {
      const result =
        await response
          .json()
          .catch(
            () => null
          );

      throw new Error(
        result?.message ||
          "تعذر إنشاء سجل تقدم المتدرب."
      );
    }

    const data:
      ProgressRow[] =
      await response.json();

    if (data[0]) {
      setProgressRows(
        (current) => [
          ...current,
          data[0],
        ]
      );
    }
  }

  async function markStarted(
    contentItemId: string
  ) {
    const current =
      getProgressRow(
        contentItemId
      );

    if (current) {
      return;
    }

    await saveProgress(
      contentItemId,
      {
        completed:
          false,

        progressPercent:
          10,
      }
    );
  }

  async function toggleItemComplete(
    item: ContentItem
  ) {
    setCompletingItemId(
      item.id
    );

    setError("");
    setSuccess("");

    try {
      const completed =
        isItemCompleted(
          item.id
        );

      await saveProgress(
        item.id,
        {
          completed:
            !completed,

          progressPercent:
            completed
              ? 10
              : 100,
        }
      );

      setSuccess(
        completed
          ? `تم إعادة "${item.title}" إلى حالة قيد التقدم.`
          : `تم إكمال "${item.title}".`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحديث التقدم."
      );
    } finally {
      setCompletingItemId(
        null
      );
    }
  }

  async function completeSession(
    session: Session,
    content: ContentItem[]
  ) {
    if (
      !content.length
    ) {
      return;
    }

    setCompletingSessionId(
      session.id
    );

    setError("");
    setSuccess("");

    try {
      for (
        const item of content
      ) {
        if (
          !isItemCompleted(
            item.id
          )
        ) {
          await saveProgress(
            item.id,
            {
              completed:
                true,

              progressPercent:
                100,
            }
          );
        }
      }

      setSuccess(
        `تم إكمال "${session.title}" بنجاح.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر إكمال المحاضرة."
      );
    } finally {
      setCompletingSessionId(
        null
      );
    }
  }

  async function createSignedUrl(
    storagePath: string
  ) {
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
      throw new Error(
        "تعذر فتح الملف."
      );
    }

    const response =
      await fetch(
        `${supabaseUrl}/storage/v1/object/sign/course-materials/${encodeStoragePath(
          storagePath
        )}`,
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
              expiresIn:
                900,
            }),
        }
      );

    if (
      !response.ok
    ) {
      const result =
        await response
          .json()
          .catch(
            () => null
          );

      throw new Error(
        result?.message ||
          "تعذر فتح الملف."
      );
    }

    const data =
      await response.json();

    const signedPath =
      data.signedURL ||
      data.signedUrl ||
      data.signed_url;

    if (
      !signedPath
    ) {
      throw new Error(
        "تعذر إنشاء رابط آمن للمادة."
      );
    }

    if (
      signedPath.startsWith(
        "http"
      )
    ) {
      return signedPath;
    }

    return `${supabaseUrl}/storage/v1${signedPath}`;
  }

  async function openContent(
    item: ContentItem
  ) {
    setError("");
    setOpeningId(
      item.id
    );

    try {
      try {
        await markStarted(
          item.id
        );
      } catch {
        /*
          لا نمنع فتح المادة
          إذا تعذر فقط تسجيل بداية التقدم.
        */
      }

      let url = "";

      if (
        item.external_url
      ) {
        url =
          item.external_url;
      } else if (
        item.storage_path
      ) {
        url =
          await createSignedUrl(
            item.storage_path
          );
      } else {
        throw new Error(
          "لا يوجد ملف أو رابط لهذه المادة."
        );
      }

      if (
        (item.content_type === "video" ||
          item.content_type === "external_link") &&
        isPlayableInSite(url)
      ) {
        setPlayer({
          open: true,
          itemId: item.id,
          url,
          loading: false,
        });
        return;
      }

      if (
        item.content_type ===
        "image"
      ) {
        setViewer({
          open: true,
          url,
          title:
            item.title,
          type:
            "image",
        });

        return;
      }

      if (
        item.content_type ===
        "pdf"
      ) {
        setViewer({
          open: true,
          url,
          title:
            item.title,
          type:
            "pdf",
        });

        return;
      }

      window.open(
        url,
        "_blank",
        "noopener,noreferrer"
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر فتح المادة."
      );
    } finally {
      setOpeningId(
        null
      );
    }
  }

  const playlistItems = availableItems.filter(
    (it) =>
      (it.content_type === "video" ||
        it.content_type === "external_link") &&
      (it.content_type === "video" ||
        (it.external_url && isPlayableInSite(it.external_url)))
  );

  async function switchVideo(id: string) {
    const it = availableItems.find((x) => x.id === id);
    if (!it) return;
    setPlayer((p) => ({ ...p, itemId: id, loading: true }));
    try {
      try {
        await markStarted(it.id);
      } catch {
        /* لا نمنع التشغيل */
      }
      const url = it.external_url
        ? it.external_url
        : it.storage_path
        ? await createSignedUrl(it.storage_path)
        : "";
      if (!url) throw new Error("لا يوجد ملف أو رابط لهذه المادة.");
      setPlayer({ open: true, itemId: id, url, loading: false });
    } catch (err) {
      setPlayer((p) => ({ ...p, loading: false }));
      setError(err instanceof Error ? err.message : "تعذر فتح المادة.");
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
            جاري تحميل محتوى الدورة...
          </p>
        </div>
      </main>
    );
  }

  if (
    error &&
    !course
  ) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f8f5ef] px-4 py-12"
      >
        <div className="mx-auto max-w-xl rounded-3xl border border-[#eee3d3] bg-white p-7 text-center shadow-sm">
          <LockKeyhole
            size={42}
            className="mx-auto text-[#b88739]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#102f4c]">
            تعذر فتح المحتوى
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            {error}
          </p>

          {!getAccessToken() && (
            <Link
              href="/login"
              className="mt-6 inline-flex rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
            >
              تسجيل الدخول
            </Link>
          )}
        </div>
      </main>
    );
  }

  if (!registration) {
    return (
      <AccessMessage
        courseId={
          courseId
        }
        title={
          course?.title ||
          "الدورة"
        }
        heading="أنت غير مسجل في هذه الدورة"
        message="سجّل في الدورة أولًا للوصول إلى محتواها التدريبي."
        buttonText="التسجيل في الدورة"
        buttonHref={`/courses/${courseId}/register`}
      />
    );
  }

  if (
    registration.registration_status !==
      "approved" ||
    registration.payment_status !==
      "paid"
  ) {
    return (
      <AccessMessage
        courseId={
          courseId
        }
        title={
          course?.title ||
          "الدورة"
        }
        heading="المحتوى لم يُفعّل بعد"
        message={
          registration.payment_status ===
          "receipt_uploaded"
            ? "تم استلام إيصال السداد، وسيظهر محتوى الدورة بعد مراجعة واعتماد السداد."
            : "يتم تفعيل محتوى الدورة بعد اكتمال التسجيل واعتماد السداد."
        }
        buttonText="العودة"
        buttonHref={`/courses/${courseId}`}
      />
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1350px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mb-7">
          <Link
            href="/student"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى حسابي
          </Link>

          <p className="text-sm font-bold text-[#b88739]">
            المحتوى التدريبي
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl lg:text-4xl">
            {course?.title}
          </h1>

          {course?.short_description && (
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              {
                course.short_description
              }
            </p>
          )}
        </div>

        <section className="mb-7 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-bold text-[#a8752e]">
                تقدمك في الدورة
              </p>

              <div className="mt-2 flex items-end gap-2">
                <span className="text-4xl font-bold">
                  {
                    overallProgress
                  }
                  %
                </span>

                <span className="pb-1 text-sm text-[#758397]">
                  مكتمل
                </span>
              </div>

              <p className="mt-2 text-sm text-[#758397]">
                أكملت{" "}
                <strong className="text-[#102f4c]">
                  {
                    completedCount
                  }
                </strong>{" "}
                من{" "}
                <strong className="text-[#102f4c]">
                  {
                    availableItems.length
                  }
                </strong>{" "}
                مادة متاحة.
              </p>
            </div>

            <div className="w-full max-w-xl">
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span>
                  نسبة الإنجاز
                </span>

                <span>
                  {
                    overallProgress
                  }
                  %
                </span>
              </div>

              <div className="h-4 overflow-hidden rounded-full bg-[#eee9e1]">
                <div
                  className="h-full rounded-full bg-[#b88739] transition-all duration-500"
                  style={{
                    width:
                      `${overallProgress}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {overallProgress ===
            100 &&
            availableItems.length >
              0 && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#eaf6ef] p-4 text-[#3d875f]">
                <CheckCircle2
                  size={21}
                  className="mt-0.5 shrink-0"
                />

                <div>
                  <p className="font-bold">
                    أحسنت، تم إكمال جميع المواد المتاحة
                  </p>

                  <p className="mt-1 text-sm">
                    تم تسجيل إنجازك لهذه الدورة.
                  </p>
                </div>
              </div>
            )}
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
              className="shrink-0"
            />

            {success}
          </div>
        )}

        {sessions.length > 0 && (
          <section className="mb-9">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                <Video size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  اللقاءات المباشرة
                </h2>

                <p className="mt-1 text-sm text-[#7c8898]">
                  مواعيد اللقاءات وروابط الدخول والتسجيلات المتاحة.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {sessions
                .slice()
                .sort(
                  (a, b) =>
                    a.sort_order -
                    b.sort_order
                )
                .map(
                  (session) => (
                    <StudentLiveSessionCard
                      key={session.id}
                      session={session}
                      recordingsAllowed={recordingsAllowed}
                    />
                  )
                )}
            </div>
          </section>
        )}

        {generalItems.length >
          0 && (
          <section className="mb-9">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                <BookOpen
                  size={22}
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  الحقيبة العامة للدورة
                </h2>

                <p className="mt-1 text-sm text-[#7c8898]">
                  الملفات والمواد العامة للبرنامج.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {generalItems.map(
                (item) => (
                  <ContentCard
                    key={
                      item.id
                    }
                    item={
                      item
                    }
                    busy={
                      openingId ===
                      item.id
                    }
                    completing={
                      completingItemId ===
                      item.id
                    }
                    completed={
                      isItemCompleted(
                        item.id
                      )
                    }
                    started={
                      isItemStarted(
                        item.id
                      )
                    }
                    onOpen={() =>
                      openContent(
                        item
                      )
                    }
                    onToggleComplete={() =>
                      toggleItemComplete(
                        item
                      )
                    }
                  />
                )
              )}
            </div>
          </section>
        )}

        {sessionGroups.map(
          ({
            session,
            content,
          }) => {
            const sessionProgress =
              getSessionProgress(
                content
              );

            const sessionCompleted =
              sessionProgress ===
              100;

            return (
              <section
                key={
                  session.id
                }
                className="mb-9"
              >
                <div className="mb-4 rounded-3xl border border-[#eadfce] bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                        {sessionCompleted ? (
                          <CheckCircle2
                            size={22}
                          />
                        ) : (
                          <CalendarDays
                            size={21}
                          />
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-bold text-[#b88739]">
                          {session.session_number
                            ? `المحاضرة ${session.session_number}`
                            : "محاضرة"}
                        </p>

                        <h2 className="mt-1 text-lg font-bold sm:text-xl">
                          {
                            session.title
                          }
                        </h2>

                        {session.starts_at && (
                          <p className="mt-2 text-xs text-[#7c8898]">
                            {formatDate(
                              session.starts_at
                            )}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <ProgressBadge
                        percent={
                          sessionProgress
                        }
                      />

                      <SessionStatus
                        status={
                          session.status
                        }
                      />
                    </div>
                  </div>

                  {session.description && (
                    <p className="mt-4 text-sm leading-7 text-[#758397]">
                      {
                        session.description
                      }
                    </p>
                  )}

                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#758397]">
                      <span>
                        تقدم المحاضرة
                      </span>

                      <span>
                        {
                          sessionProgress
                        }
                        %
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-[#eee9e1]">
                      <div
                        className="h-full rounded-full bg-[#b88739] transition-all duration-500"
                        style={{
                          width:
                            `${sessionProgress}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {content.map(
                    (item) => (
                      <ContentCard
                        key={
                          item.id
                        }
                        item={
                          item
                        }
                        busy={
                          openingId ===
                          item.id
                        }
                        completing={
                          completingItemId ===
                          item.id
                        }
                        completed={
                          isItemCompleted(
                            item.id
                          )
                        }
                        started={
                          isItemStarted(
                            item.id
                          )
                        }
                        onOpen={() =>
                          openContent(
                            item
                          )
                        }
                        onToggleComplete={() =>
                          toggleItemComplete(
                            item
                          )
                        }
                      />
                    )
                  )}
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      completeSession(
                        session,
                        content
                      )
                    }
                    disabled={
                      sessionCompleted ||
                      completingSessionId ===
                        session.id
                    }
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition sm:w-auto ${
                      sessionCompleted
                        ? "cursor-default bg-[#eaf6ef] text-[#3d875f]"
                        : "bg-[#b88739] text-white hover:bg-[#a8752e]"
                    } disabled:opacity-80`}
                  >
                    {completingSessionId ===
                    session.id ? (
                      <>
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />

                        جاري حفظ الإنجاز...
                      </>
                    ) : sessionCompleted ? (
                      <>
                        <CheckCircle2
                          size={18}
                        />

                        المحاضرة مكتملة
                      </>
                    ) : (
                      <>
                        <Check
                          size={18}
                        />

                        إكمال المحاضرة
                      </>
                    )}
                  </button>
                </div>
              </section>
            );
          }
        )}

        {generalItems.length ===
          0 &&
          sessionGroups.length ===
            0 && (
            <div className="rounded-3xl border border-dashed border-[#d9ccb9] bg-white px-6 py-16 text-center">
              <BookOpen
                size={46}
                className="mx-auto text-[#b88739]"
              />

              <h2 className="mt-5 text-xl font-bold">
                لا توجد مواد متاحة حاليًا
              </h2>

              <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-[#7c8898]">
                قد تكون بعض المواد مرتبطة بموعد محاضرة أو بنهاية الدورة. ستظهر تلقائيًا عندما يحين وقت إتاحتها.
              </p>
            </div>
          )}
      </div>

      <SecureVideoPlayer
        open={player.open}
        title={
          availableItems.find((x) => x.id === player.itemId)?.title || ""
        }
        url={player.url}
        loading={player.loading}
        currentId={player.itemId}
        playlist={playlistItems.map((x) => ({
          id: x.id,
          title: x.title,
          completed: isItemCompleted(x.id),
        }))}
        watermark={watermark}
        completing={completingItemId === player.itemId}
        onClose={() =>
          setPlayer({ open: false, itemId: null, url: "", loading: false })
        }
        onSelect={switchVideo}
        onToggleComplete={(id) => {
          const it = availableItems.find((x) => x.id === id);
          if (it) toggleItemComplete(it);
        }}
      />

      {viewer.open &&
        viewer.url && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6">
            <div className="relative h-full w-full max-w-6xl overflow-hidden rounded-2xl bg-white">
              <div className="absolute left-3 right-3 top-3 z-20 flex items-center justify-between gap-3 rounded-xl bg-white/95 p-3 shadow">
                <p className="truncate font-bold text-[#102f4c]">
                  {
                    viewer.title
                  }
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setViewer({
                      open: false,
                      url: "",
                      title: "",
                      type: null,
                    })
                  }
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2eee8]"
                >
                  <X
                    size={19}
                  />
                </button>
              </div>

              {viewer.type ===
              "pdf" ? (
                <iframe
                  src={
                    viewer.url
                  }
                  title={
                    viewer.title
                  }
                  className="h-full w-full pt-20"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center overflow-auto bg-[#f3f3f3] p-5 pt-24">
                  <img
                    src={
                      viewer.url
                    }
                    alt={
                      viewer.title
                    }
                    className="max-h-none max-w-full object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        )}
    </main>
  );
}

function StudentLiveSessionCard({
  session,
  recordingsAllowed,
}: {
  session: Session;
  recordingsAllowed: boolean;
}) {
  const [copiedPassword, setCopiedPassword] =
    useState(false);

  async function copyMeetingPassword() {
    if (!session.meeting_password) return;

    try {
      await navigator.clipboard.writeText(
        session.meeting_password
      );

      setCopiedPassword(true);

      window.setTimeout(() => {
        setCopiedPassword(false);
      }, 1800);
    } catch {
      setCopiedPassword(false);
    }
  }

  const isLive =
    session.status === "live";

  const isEnded =
    session.status === "ended";

  const isCancelled =
    session.status === "cancelled";

  const canJoin =
    isLive &&
    Boolean(
      session.meeting_url
    );

  const recordingReady =
    isEnded &&
    session.recording_available &&
    Boolean(
      session.recording_url
    );

  const canWatchRecording =
    recordingReady &&
    recordingsAllowed;

  const recordingLocked =
    recordingReady &&
    !recordingsAllowed;

  return (
    <article
      className={`overflow-hidden rounded-3xl border bg-white shadow-sm ${
        isLive
          ? "border-red-200"
          : "border-[#eee3d3]"
      }`}
    >
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                isLive
                  ? "bg-red-50 text-red-600"
                  : isEnded
                    ? "bg-green-50 text-green-700"
                    : isCancelled
                      ? "bg-red-50 text-red-500"
                      : "bg-[#f7eddf] text-[#b88739]"
              }`}
            >
              {isLive ? (
                <Radio size={22} />
              ) : (
                <Video size={22} />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                {session.session_number && (
                  <span className="rounded-full bg-[#f7eddf] px-3 py-1 text-xs font-bold text-[#a8752e]">
                    اللقاء{" "}
                    {session.session_number}
                  </span>
                )}

                <SessionStatus
                  status={
                    session.status
                  }
                />
              </div>

              <h3 className="mt-3 text-lg font-bold sm:text-xl">
                {session.title}
              </h3>

              {session.description && (
                <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397]">
                  {
                    session.description
                  }
                </p>
              )}
            </div>
          </div>

          {canJoin && (
            <a
              href={
                session.meeting_url ||
                "#"
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-700 sm:w-auto"
            >
              <Radio size={18} />

              {session.join_button_text ||
                "دخول القاعة"}
            </a>
          )}

          {canWatchRecording && (
            <a
              href={
                session.recording_url ||
                "#"
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white transition hover:opacity-90 sm:w-auto"
            >
              <PlayCircle
                size={18}
              />

              مشاهدة التسجيل
            </a>
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#faf8f4] p-4">
            <div className="flex items-center gap-2 text-xs text-[#7a8796]">
              <CalendarDays
                size={16}
                className="text-[#b88739]"
              />

              بداية اللقاء
            </div>

            <p className="mt-2 text-sm font-bold">
              {formatDate(
                session.starts_at
              )}
            </p>
          </div>

          <div className="rounded-2xl bg-[#faf8f4] p-4">
            <div className="flex items-center gap-2 text-xs text-[#7a8796]">
              <Clock3
                size={16}
                className="text-[#b88739]"
              />

              نهاية اللقاء
            </div>

            <p className="mt-2 text-sm font-bold">
              {formatDate(
                session.ends_at
              )}
            </p>
          </div>
        </div>

        {session.status ===
          "scheduled" && (
          <div className="mt-5 rounded-2xl bg-[#fff8ea] p-4 text-sm leading-7 text-[#8d6931]">
            رابط الدخول سيظهر هنا عند بدء اللقاء.
          </div>
        )}

        {isLive && session.meeting_password && (
          <div className="mt-5 rounded-2xl border border-[#eadfce] bg-[#fffaf1] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#b88739] shadow-sm">
                  <KeyRound size={19} />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#8b7350]">
                    كلمة مرور القاعة
                  </p>

                  <p className="mt-1 break-all text-lg font-bold tracking-wide text-[#102f4c]">
                    {session.meeting_password}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={copyMeetingPassword}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#d8c49f] bg-white px-4 py-2.5 text-sm font-bold text-[#9a6d2a] transition hover:bg-[#fff7e8] sm:w-auto"
              >
                {copiedPassword ? (
                  <>
                    <Check size={16} />
                    تم النسخ
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    نسخ كلمة المرور
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {isLive && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-600" />
            </span>

            اللقاء مباشر الآن
          </div>
        )}

        {recordingLocked && (
          <div className="mt-5 rounded-2xl bg-[#fbf3e4] p-4 text-sm leading-7 text-[#8a6320]">
            تسجيل هذا اللقاء متاح لمشتركات الباقة التي تشمل التسجيلات، أو عند فتحه لك من المدربة.
          </div>
        )}

        {isEnded &&
          !recordingReady && (
            <div className="mt-5 rounded-2xl bg-[#f5f6f7] p-4 text-sm leading-7 text-[#697789]">
              انتهى اللقاء، ولم يُتح التسجيل بعد.
            </div>
          )}

        {isCancelled && (
          <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-600">
            تم إلغاء هذا اللقاء.
          </div>
        )}
      </div>
    </article>
  );
}

function ContentCard({
  item,
  busy,
  completing,
  completed,
  started,
  onOpen,
  onToggleComplete,
}: {
  item: ContentItem;
  busy: boolean;
  completing: boolean;
  completed: boolean;
  started: boolean;
  onOpen: () => void;
  onToggleComplete: () => void;
}) {
  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
        completed
          ? "border-green-200"
          : "border-[#eee3d3]"
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            completed
              ? "bg-[#eaf6ef] text-[#3d875f]"
              : "bg-[#f7eddf] text-[#b88739]"
          }`}
        >
          {completed ? (
            <CheckCircle2
              size={21}
            />
          ) : (
            getContentIcon(
              item.content_type
            )
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-[#f7eddf] px-2.5 py-1 text-xs font-bold text-[#a8752e]">
              {getTypeLabel(
                item.content_type
              )}
            </span>

            <ContentProgressStatus
              completed={
                completed
              }
              started={
                started
              }
            />

            {item.downloadable ? (
              <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                يسمح بالتحميل
              </span>
            ) : (
              <span className="rounded-full bg-[#f3f5f7] px-2.5 py-1 text-xs font-bold text-[#657487]">
                مشاهدة فقط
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

          {item.file_name && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#8792a0]">
              <FileText
                size={13}
              />

              <span>
                {
                  item.file_name
                }
              </span>

              {item.file_size && (
                <>
                  <span>
                    •
                  </span>

                  <span>
                    {formatFileSize(
                      item.file_size
                    )}
                  </span>
                </>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={
                onOpen
              }
              disabled={
                busy
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 text-sm font-bold text-white disabled:opacity-50 sm:w-auto"
            >
              {busy ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />

                  جاري الفتح...
                </>
              ) : item.content_type ===
                "video" ? (
                <>
                  <PlayCircle
                    size={17}
                  />

                  مشاهدة
                </>
              ) : item.downloadable ? (
                <>
                  <Download
                    size={17}
                  />

                  فتح المادة
                </>
              ) : (
                <>
                  <ExternalLink
                    size={17}
                  />

                  عرض المادة
                </>
              )}
            </button>

            <button
              type="button"
              onClick={
                onToggleComplete
              }
              disabled={
                completing
              }
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold disabled:opacity-60 sm:w-auto ${
                completed
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-[#d9ccb9] bg-white text-[#8d6931]"
              }`}
            >
              {completing ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : completed ? (
                <CheckCircle2
                  size={17}
                />
              ) : (
                <Circle
                  size={17}
                />
              )}

              {completed
                ? "مكتملة"
                : "تحديد كمكتملة"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function ContentProgressStatus({
  completed,
  started,
}: {
  completed: boolean;
  started: boolean;
}) {
  if (completed) {
    return (
      <span className="rounded-full bg-[#eaf6ef] px-2.5 py-1 text-xs font-bold text-[#3d875f]">
        مكتملة
      </span>
    );
  }

  if (started) {
    return (
      <span className="rounded-full bg-[#fff4df] px-2.5 py-1 text-xs font-bold text-[#a8752e]">
        قيد التقدم
      </span>
    );
  }

  return (
    <span className="rounded-full bg-[#f3f5f7] px-2.5 py-1 text-xs font-bold text-[#657487]">
      لم تبدأ
    </span>
  );
}

function ProgressBadge({
  percent,
}: {
  percent: number;
}) {
  if (
    percent === 100
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf6ef] px-3 py-1.5 text-xs font-bold text-[#3d875f]">
        <CheckCircle2
          size={14}
        />

        مكتملة
      </span>
    );
  }

  if (
    percent > 0
  ) {
    return (
      <span className="rounded-full bg-[#fff4df] px-3 py-1.5 text-xs font-bold text-[#a8752e]">
        قيد التقدم •{" "}
        {percent}%
      </span>
    );
  }

  return (
    <span className="rounded-full bg-[#f3f5f7] px-3 py-1.5 text-xs font-bold text-[#657487]">
      لم تبدأ
    </span>
  );
}

function SessionStatus({
  status,
}: {
  status:
    Session["status"];
}) {
  if (
    status === "live"
  ) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />

          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" />
        </span>

        مباشر الآن
      </span>
    );
  }

  if (
    status === "ended"
  ) {
    return (
      <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
        انتهى اللقاء
      </span>
    );
  }

  if (
    status ===
    "cancelled"
  ) {
    return (
      <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600">
        ملغي
      </span>
    );
  }

  return (
    <span className="rounded-full bg-[#fff4df] px-3 py-1.5 text-xs font-bold text-[#a8752e]">
      لقاء قادم
    </span>
  );
}

function AccessMessage({
  courseId,
  title,
  heading,
  message,
  buttonText,
  buttonHref,
}: {
  courseId: string;
  title: string;
  heading: string;
  message: string;
  buttonText: string;
  buttonHref: string;
}) {
  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] px-4 py-10 text-[#102f4c]"
    >
      <div className="mx-auto max-w-xl">
        <Link
          href={`/courses/${courseId}`}
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
        >
          <ArrowRight
            size={16}
          />

          العودة إلى الدورة
        </Link>

        <div className="rounded-3xl border border-[#eee3d3] bg-white p-7 text-center shadow-sm sm:p-9">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
            <GraduationCap
              size={30}
            />
          </div>

          <p className="mt-5 text-sm font-bold text-[#b88739]">
            {title}
          </p>

          <h1 className="mt-2 text-2xl font-bold">
            {heading}
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            {message}
          </p>

          <Link
            href={
              buttonHref
            }
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#102f4c] px-6 py-3 font-bold text-white"
          >
            {buttonText}
          </Link>
        </div>
      </div>
    </main>
  );
}
