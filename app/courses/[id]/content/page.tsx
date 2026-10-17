"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  FileArchive,
  FileImage,
  FileText,
  GraduationCap,
  Link2,
  Loader2,
  LockKeyhole,
  PlayCircle,
  Presentation,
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
  status: "scheduled" | "live" | "ended" | "cancelled";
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

type ViewerState = {
  open: boolean;
  url: string;
  title: string;
  type: "image" | "pdf" | null;
};

function getAccessToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function encodeStoragePath(path: string) {
  return path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function formatFileSize(bytes: number | null) {
  if (!bytes) return "";

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string | null) {
  if (!value) return "غير محدد";

  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getContentIcon(type: ContentType) {
  switch (type) {
    case "video":
      return <Video size={21} />;

    case "pdf":
    case "word":
      return <FileText size={21} />;

    case "powerpoint":
      return <Presentation size={21} />;

    case "image":
      return <FileImage size={21} />;

    case "zip":
      return <FileArchive size={21} />;

    default:
      return <Link2 size={21} />;
  }
}

function getTypeLabel(type: ContentType) {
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
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const courseId = String(rawId || "");

  const [course, setCourse] =
    useState<Course | null>(null);

  const [registration, setRegistration] =
    useState<Registration | null>(null);

  const [sessions, setSessions] =
    useState<Session[]>([]);

  const [items, setItems] =
    useState<ContentItem[]>([]);

  const [packageAccess, setPackageAccess] =
    useState<PackageAccess[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [openingId, setOpeningId] =
    useState<string | null>(null);

  const [error, setError] =
    useState("");

  const [viewer, setViewer] =
    useState<ViewerState>({
      open: false,
      url: "",
      title: "",
      type: null,
    });

  useEffect(() => {
    if (!courseId) return;

    loadPage();
  }, [courseId]);

  const availableItems = useMemo(() => {
    if (!registration) return [];

    const now = new Date();

    return items
      .filter((item) => {
        if (!item.is_visible) {
          return false;
        }

        const accessRows =
          packageAccess.filter(
            (row) =>
              row.content_item_id === item.id
          );

        if (
          accessRows.length > 0 &&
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
          if (!course?.end_at) {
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
          if (!item.session_id) {
            return false;
          }

          const session =
            sessions.find(
              (session) =>
                session.id ===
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
      (item) => !item.session_id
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
          group.content.length > 0
      )
      .sort(
        (a, b) =>
          a.session.sort_order -
          b.session.sort_order
      );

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
      apikey: supabaseKey,
      Authorization:
        `Bearer ${accessToken}`,
    };

    try {
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            headers,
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

      const [
        courseResponse,
        registrationResponse,
      ] = await Promise.all([
        fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}&select=id,title,short_description,end_at&limit=1`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
            courseId
          )}&trainee_id=eq.${encodeURIComponent(
            user.id
          )}&select=id,course_id,trainee_id,package_id,registration_status,payment_status&limit=1`,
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

      if (!registrationResponse.ok) {
        throw new Error(
          "تعذر التحقق من تسجيلك في الدورة."
        );
      }

      const courseData: Course[] =
        await courseResponse.json();

      const registrationData: Registration[] =
        await registrationResponse.json();

      if (!courseData.length) {
        throw new Error(
          "لم يتم العثور على الدورة."
        );
      }

      setCourse(courseData[0]);

      if (!registrationData.length) {
        setRegistration(null);
        setLoading(false);
        return;
      }

      const currentRegistration =
        registrationData[0];

      setRegistration(
        currentRegistration
      );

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
      ] = await Promise.all([
        fetch(
          `${supabaseUrl}/rest/v1/course_sessions?course_id=eq.${encodeURIComponent(
            courseId
          )}&select=id,course_id,title,description,session_number,sort_order,starts_at,ends_at,status&order=sort_order.asc`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/course_content_items?course_id=eq.${encodeURIComponent(
            courseId
          )}&is_visible=eq.true&select=*&order=sort_order.asc`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/content_package_access?select=content_item_id,package_id`,
          {
            headers,
            cache: "no-store",
          }
        ),
      ]);

      if (!sessionsResponse.ok) {
        throw new Error(
          "تعذر تحميل محاضرات الدورة."
        );
      }

      if (!contentResponse.ok) {
        throw new Error(
          "تعذر تحميل محتوى الدورة."
        );
      }

      const sessionsData: Session[] =
        await sessionsResponse.json();

      const contentData: ContentItem[] =
        await contentResponse.json();

      const accessData: PackageAccess[] =
        accessResponse.ok
          ? await accessResponse.json()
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
              expiresIn: 900,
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
          "تعذر فتح الملف."
      );
    }

    const data =
      await response.json();

    const signedPath =
      data.signedURL ||
      data.signedUrl ||
      data.signed_url;

    if (!signedPath) {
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
    setOpeningId(item.id);

    try {
      let url = "";

      if (item.external_url) {
        url = item.external_url;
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
        item.content_type ===
        "image"
      ) {
        setViewer({
          open: true,
          url,
          title: item.title,
          type: "image",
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
          title: item.title,
          type: "pdf",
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
      setOpeningId(null);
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

  if (error && !course) {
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
        courseId={courseId}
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
        courseId={courseId}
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
        <div className="mb-8">
          <Link
            href={`/courses/${courseId}`}
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى الدورة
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

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        <div className="mb-7 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-5 text-green-800">
          <CheckCircle2
            size={21}
            className="mt-1 shrink-0"
          />

          <div>
            <p className="font-bold">
              تم تفعيل الدورة
            </p>

            <p className="mt-1 text-sm leading-7">
              يمكنك الوصول إلى المواد
              التي تشملها باقتك حسب
              مواعيد الإتاحة المحددة.
            </p>
          </div>
        </div>

        {generalItems.length >
          0 && (
          <section className="mb-8">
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
                  الملفات والمواد
                  العامة للبرنامج.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {generalItems.map(
                (item) => (
                  <ContentCard
                    key={item.id}
                    item={item}
                    busy={
                      openingId ===
                      item.id
                    }
                    onOpen={() =>
                      openContent(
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
          }) => (
            <section
              key={session.id}
              className="mb-8"
            >
              <div className="mb-4 rounded-2xl border border-[#eadfce] bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                      <CalendarDays
                        size={21}
                      />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#b88739]">
                        {session.session_number
                          ? `اللقاء ${session.session_number}`
                          : "محاضرة"}
                      </p>

                      <h2 className="mt-1 text-lg font-bold">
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

                  <SessionStatus
                    status={
                      session.status
                    }
                  />
                </div>

                {session.description && (
                  <p className="mt-4 text-sm leading-7 text-[#758397]">
                    {
                      session.description
                    }
                  </p>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {content.map(
                  (item) => (
                    <ContentCard
                      key={item.id}
                      item={
                        item
                      }
                      busy={
                        openingId ===
                        item.id
                      }
                      onOpen={() =>
                        openContent(
                          item
                        )
                      }
                    />
                  )
                )}
              </div>
            </section>
          )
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
                لا توجد مواد متاحة
                حاليًا
              </h2>

              <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-[#7c8898]">
                قد تكون بعض المواد
                مرتبطة بموعد محاضرة أو
                بنهاية الدورة. ستظهر
                تلقائيًا عندما يحين وقت
                إتاحتها.
              </p>
            </div>
          )}
      </div>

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

function ContentCard({
  item,
  busy,
  onOpen,
}: {
  item: ContentItem;
  busy: boolean;
  onOpen: () => void;
}) {
  return (
    <article className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {getContentIcon(
            item.content_type
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-[#f7eddf] px-2.5 py-1 text-xs font-bold text-[#a8752e]">
              {getTypeLabel(
                item.content_type
              )}
            </span>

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
            {item.title}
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
                {item.file_name}
              </span>

              {item.file_size && (
                <>
                  <span>•</span>

                  <span>
                    {formatFileSize(
                      item.file_size
                    )}
                  </span>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onOpen}
            disabled={busy}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 text-sm font-bold text-white disabled:opacity-50 sm:w-auto"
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
        </div>
      </div>
    </article>
  );
}

function SessionStatus({
  status,
}: {
  status: Session["status"];
}) {
  if (status === "live") {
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

  if (status === "ended") {
    return (
      <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
        انتهى اللقاء
      </span>
    );
  }

  if (
    status === "cancelled"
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
            href={buttonHref}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#102f4c] px-6 py-3 font-bold text-white"
          >
            {buttonText}
          </Link>
        </div>
      </div>
    </main>
  );
}
