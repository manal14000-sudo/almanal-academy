"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CirclePlus,
  Download,
  ExternalLink,
  FileArchive,
  FileImage,
  FileText,
  Link2,
  Loader2,
  Pencil,
  Presentation,
  Save,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
};

type Session = {
  id: string;
  title: string;
  session_number: number | null;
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

const MAX_FILE_SIZE =
  50 * 1024 * 1024;

const allowedMimeTypes = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/zip",
];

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

/*
  مهم:
  اسم الملف داخل Storage سيكون إنجليزي/رقمي فقط.
  الاسم العربي الأصلي يبقى محفوظًا في file_name.
*/
function safeFileName(
  originalName: string
) {
  const extensionPart =
    originalName.includes(".")
      ? originalName
          .split(".")
          .pop() || ""
      : "";

  const extension =
    extensionPart
      .toLowerCase()
      .replace(
        /[^a-z0-9]/g,
        ""
      );

  const uniqueId =
    typeof crypto !==
      "undefined" &&
    typeof crypto.randomUUID ===
      "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`;

  return extension
    ? `file-${uniqueId}.${extension}`
    : `file-${uniqueId}`;
}

function formatFileSize(
  bytes: number | null
) {
  if (!bytes) {
    return "";
  }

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

function getContentIcon(
  type: ContentType
) {
  switch (type) {
    case "video":
      return (
        <Video size={20} />
      );

    case "pdf":
    case "word":
      return (
        <FileText size={20} />
      );

    case "powerpoint":
      return (
        <Presentation
          size={20}
        />
      );

    case "image":
      return (
        <FileImage size={20} />
      );

    case "zip":
      return (
        <FileArchive
          size={20}
        />
      );

    default:
      return (
        <Link2 size={20} />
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

function getVisibilityLabel(
  rule: VisibilityRule
) {
  switch (rule) {
    case "immediate":
      return "متاح الآن";

    case "after_session":
      return "بعد المحاضرة";

    case "after_course":
      return "بعد انتهاء الدورة";

    case "manual":
      return "إتاحة يدوية";

    default:
      return rule;
  }
}

function getTypeFromFile(
  file: File
): ContentType {
  const mime =
    file.type;

  if (
    mime === "video/mp4" ||
    mime === "video/webm" ||
    mime === "video/quicktime"
  ) {
    return "video";
  }

  if (
    mime ===
    "application/pdf"
  ) {
    return "pdf";
  }

  if (
    mime ===
      "application/msword" ||
    mime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return "word";
  }

  if (
    mime ===
      "application/vnd.ms-powerpoint" ||
    mime ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  ) {
    return "powerpoint";
  }

  if (
    mime ===
      "image/jpeg" ||
    mime ===
      "image/png" ||
    mime ===
      "image/webp"
  ) {
    return "image";
  }

  if (
    mime ===
    "application/zip"
  ) {
    return "zip";
  }

  return "external_link";
}

export default function CourseContentPage() {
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
    sessions,
    setSessions,
  ] =
    useState<Session[]>([]);

  const [
    items,
    setItems,
  ] =
    useState<ContentItem[]>(
      []
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    saving,
    setSaving,
  ] =
    useState(false);

  const [
    actionId,
    setActionId,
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
    showForm,
    setShowForm,
  ] =
    useState(false);

  const [
    editingId,
    setEditingId,
  ] =
    useState<
      string | null
    >(null);

  const [
    title,
    setTitle,
  ] =
    useState("");

  const [
    description,
    setDescription,
  ] =
    useState("");

  const [
    sessionId,
    setSessionId,
  ] =
    useState("");

  const [
    contentType,
    setContentType,
  ] =
    useState<ContentType>(
      "pdf"
    );

  const [
    sourceMode,
    setSourceMode,
  ] =
    useState<
      "upload" | "external"
    >("upload");

  const [
    selectedFile,
    setSelectedFile,
  ] =
    useState<
      File | null
    >(null);

  const [
    externalUrl,
    setExternalUrl,
  ] =
    useState("");

  const [
    existingStoragePath,
    setExistingStoragePath,
  ] =
    useState<
      string | null
    >(null);

  const [
    existingFileName,
    setExistingFileName,
  ] =
    useState<
      string | null
    >(null);

  const [
    downloadable,
    setDownloadable,
  ] =
    useState(false);

  const [
    visibilityRule,
    setVisibilityRule,
  ] =
    useState<VisibilityRule>(
      "immediate"
    );

  const [
    isVisible,
    setIsVisible,
  ] =
    useState(true);

  const [
    sortOrder,
    setSortOrder,
  ] =
    useState("1");

  useEffect(() => {
    if (!courseId) {
      return;
    }

    loadPage();
  }, [courseId]);

  const sortedItems =
    useMemo(() => {
      return [
        ...items,
      ].sort(
        (a, b) =>
          a.sort_order -
          b.sort_order
      );
    }, [items]);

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

    const headers = {
      apikey:
        supabaseKey,

      Authorization:
        `Bearer ${accessToken}`,
    };

    try {
      const [
        courseResponse,
        sessionsResponse,
        contentResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
              courseId
            )}&select=id,title&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_sessions?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=id,title,session_number&order=sort_order.asc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_content_items?course_id=eq.${encodeURIComponent(
              courseId
            )}&select=*&order=sort_order.asc`,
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

      const courseData:
        Course[] =
        await courseResponse.json();

      const sessionsData:
        Session[] =
        await sessionsResponse.json();

      const contentData:
        ContentItem[] =
        await contentResponse.json();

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

      setSessions(
        sessionsData
      );

      setItems(
        contentData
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
    setSessionId("");

    setContentType(
      "pdf"
    );

    setSourceMode(
      "upload"
    );

    setSelectedFile(
      null
    );

    setExternalUrl("");

    setExistingStoragePath(
      null
    );

    setExistingFileName(
      null
    );

    setDownloadable(
      false
    );

    setVisibilityRule(
      "immediate"
    );

    setIsVisible(true);

    setSortOrder(
      String(
        items.length + 1
      )
    );
  }

  function openNewForm() {
    resetForm();

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior:
        "smooth",
    });
  }

  function editItem(
    item: ContentItem
  ) {
    setEditingId(
      item.id
    );

    setTitle(
      item.title
    );

    setDescription(
      item.description ||
        ""
    );

    setSessionId(
      item.session_id ||
        ""
    );

    setContentType(
      item.content_type
    );

    setSourceMode(
      item.storage_path
        ? "upload"
        : "external"
    );

    setSelectedFile(
      null
    );

    setExternalUrl(
      item.external_url ||
        ""
    );

    setExistingStoragePath(
      item.storage_path
    );

    setExistingFileName(
      item.file_name
    );

    setDownloadable(
      item.downloadable
    );

    setVisibilityRule(
      item.visibility_rule
    );

    setIsVisible(
      item.is_visible
    );

    setSortOrder(
      String(
        item.sort_order
      )
    );

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior:
        "smooth",
    });
  }

  function handleFileChange(
    event:
      React.ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target
        .files?.[0];

    if (!file) {
      return;
    }

    setError("");
    setSuccess("");

    if (
      !allowedMimeTypes.includes(
        file.type
      )
    ) {
      setSelectedFile(
        null
      );

      setError(
        "نوع الملف غير مسموح. الملفات المدعومة: MP4 وWebM وMOV وPDF وWord وPowerPoint والصور وZIP."
      );

      return;
    }

    if (
      file.size >
      MAX_FILE_SIZE
    ) {
      setSelectedFile(
        null
      );

      setError(
        "حجم الملف يجب ألا يتجاوز 50 MB."
      );

      return;
    }

    setSelectedFile(
      file
    );

    setContentType(
      getTypeFromFile(
        file
      )
    );

    if (!title.trim()) {
      const nameWithoutExtension =
        file.name.replace(
          /\.[^/.]+$/,
          ""
        );

      setTitle(
        nameWithoutExtension
      );
    }
  }

  async function uploadFile(
    file: File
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
        "انتهت جلسة تسجيل الدخول."
      );
    }

    const folder =
      sessionId ||
      "general";

    const storageName =
      safeFileName(
        file.name
      );

    const storagePath =
      `${courseId}/${folder}/${storageName}`;

    /*
      لا نرسل File نفسه حتى لا يصل الاسم العربي إلى Supabase Storage.
      نرسل محتوى الملف فقط.
    */
    const fileBuffer =
      await file.arrayBuffer();

    const response =
      await fetch(
        `${supabaseUrl}/storage/v1/object/course-materials/${encodeStoragePath(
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
              file.type ||
              "application/octet-stream",

            "x-upsert":
              "false",
          },

          body: fileBuffer,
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
          "تعذر رفع الملف إلى التخزين."
      );
    }

    return storagePath;
  }

  async function deleteStorageFile(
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
      return;
    }

    await fetch(
      `${supabaseUrl}/storage/v1/object/course-materials/${encodeStoragePath(
        storagePath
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
              expiresIn:
                3600,
            }),
        }
      );

    if (!response.ok) {
      throw new Error(
        "تعذر إنشاء رابط آمن للملف."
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
        "تعذر فتح الملف."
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

  async function openItem(
    item: ContentItem
  ) {
    setError("");
    setActionId(
      item.id
    );

    try {
      if (
        item.external_url
      ) {
        window.open(
          item.external_url,
          "_blank",
          "noopener,noreferrer"
        );

        return;
      }

      if (
        item.storage_path
      ) {
        const url =
          await createSignedUrl(
            item.storage_path
          );

        window.open(
          url,
          "_blank",
          "noopener,noreferrer"
        );

        return;
      }

      throw new Error(
        "لا يوجد ملف أو رابط لهذا المحتوى."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر فتح المحتوى."
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleSave() {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError(
        "يرجى كتابة عنوان المحتوى."
      );

      return;
    }

    if (
      sourceMode ===
        "external" &&
      !externalUrl.trim()
    ) {
      setError(
        "يرجى إضافة الرابط الخارجي."
      );

      return;
    }

    if (
      sourceMode ===
        "upload" &&
      !selectedFile &&
      !existingStoragePath
    ) {
      setError(
        "يرجى اختيار ملف من جهازك."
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

    let newlyUploadedPath:
      | string
      | null = null;

    const oldStoragePath =
      existingStoragePath;

    try {
      if (
        sourceMode ===
          "upload" &&
        selectedFile
      ) {
        newlyUploadedPath =
          await uploadFile(
            selectedFile
          );
      }

      let finalStoragePath:
        | string
        | null = null;

      let finalExternalUrl:
        | string
        | null = null;

      let finalFileName:
        | string
        | null = null;

      let finalMimeType:
        | string
        | null = null;

      let finalFileSize:
        | number
        | null = null;

      if (
        sourceMode ===
        "upload"
      ) {
        finalStoragePath =
          newlyUploadedPath ||
          existingStoragePath;

        if (selectedFile) {
          /*
            الاسم العربي يبقى هنا فقط.
          */
          finalFileName =
            selectedFile.name;

          finalMimeType =
            selectedFile.type ||
            null;

          finalFileSize =
            selectedFile.size;
        } else {
          const current =
            items.find(
              (item) =>
                item.id ===
                editingId
            );

          finalFileName =
            current?.file_name ||
            existingFileName ||
            null;

          finalMimeType =
            current?.mime_type ||
            null;

          finalFileSize =
            current?.file_size ||
            null;
        }
      } else {
        finalExternalUrl =
          externalUrl.trim();
      }

      const payload = {
        course_id:
          courseId,

        session_id:
          sessionId ||
          null,

        title:
          title.trim(),

        description:
          description.trim() ||
          null,

        content_type:
          contentType,

        storage_path:
          finalStoragePath,

        external_url:
          finalExternalUrl,

        file_name:
          finalFileName,

        mime_type:
          finalMimeType,

        file_size:
          finalFileSize,

        downloadable,

        visibility_rule:
          visibilityRule,

        is_visible:
          isVisible,

        sort_order:
          Number(
            sortOrder
          ) || 0,
      };

      if (editingId) {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/course_content_items?id=eq.${encodeURIComponent(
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
              "تعذر تحديث المحتوى."
          );
        }

        if (
          oldStoragePath &&
          (
            sourceMode ===
              "external" ||
            (
              newlyUploadedPath &&
              newlyUploadedPath !==
                oldStoragePath
            )
          )
        ) {
          await deleteStorageFile(
            oldStoragePath
          );
        }

        setSuccess(
          "تم تحديث المحتوى بنجاح."
        );
      } else {
        const response =
          await fetch(
            `${supabaseUrl}/rest/v1/course_content_items`,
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
              "تعذر إضافة المحتوى."
          );
        }

        setSuccess(
          "تم إضافة المحتوى بنجاح."
        );
      }

      resetForm();

      setShowForm(
        false
      );

      await loadPage();
    } catch (err) {
      if (
        newlyUploadedPath
      ) {
        try {
          await deleteStorageFile(
            newlyUploadedPath
          );
        } catch {
          // تجاهل فشل التنظيف
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ المحتوى."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(
    item: ContentItem
  ) {
    const confirmed =
      window.confirm(
        `هل تريدين حذف "${item.title}"؟`
      );

    if (!confirmed) {
      return;
    }

    setActionId(
      item.id
    );

    setError("");
    setSuccess("");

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

      setActionId(null);
      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/course_content_items?id=eq.${encodeURIComponent(
            item.id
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
            "تعذر حذف المحتوى."
        );
      }

      if (
        item.storage_path
      ) {
        try {
          await deleteStorageFile(
            item.storage_path
          );
        } catch {
          // تم حذف السجل حتى لو تعذر حذف الملف.
        }
      }

      setSuccess(
        "تم حذف المحتوى."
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

  function getSessionName(
    id: string | null
  ) {
    if (!id) {
      return "الحقيبة العامة للدورة";
    }

    const session =
      sessions.find(
        (item) =>
          item.id === id
      );

    if (!session) {
      return "محاضرة";
    }

    return session.session_number
      ? `اللقاء ${session.session_number} — ${session.title}`
      : session.title;
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6]"
      >
        <div className="text-center text-[#1d3540]">
          <Loader2
            size={34}
            className="mx-auto animate-spin text-[#2a6670]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل المحتوى...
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
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer/courses"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى الدورات
            </Link>

            <p className="text-sm font-bold text-[#2a6670]">
              محتوى البرنامج التدريبي
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              {course?.title ||
                "الدورة"}
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#4a6470]">
              أضيفي الحقيبة التدريبية وملفات كل محاضرة أو الروابط الخارجية، وحددي ما إذا كان المحتوى يسمح بالتحميل أم للمشاهدة فقط.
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d3540] px-5 py-3 font-bold text-white"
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

                إضافة محتوى
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-700">
            <CheckCircle2
              size={18}
            />

            {success}
          </div>
        )}

        {showForm && (
          <section className="mb-8 rounded-3xl border border-[#e9ddcb] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6">
              <h2 className="text-xl font-bold">
                {editingId
                  ? "تعديل المحتوى"
                  : "إضافة محتوى جديد"}
              </h2>

              <p className="mt-1 text-sm leading-6 text-[#4a6470]">
                يمكنك ربط المحتوى بالدورة كاملة أو بمحاضرة محددة.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="عنوان المحتوى *"
                value={title}
                onChange={
                  setTitle
                }
                placeholder="مثال: الحقيبة التدريبية"
              />

              <div>
                <label className="mb-2 block text-sm font-bold">
                  مرتبط بـ
                </label>

                <select
                  value={
                    sessionId
                  }
                  onChange={(
                    event
                  ) =>
                    setSessionId(
                      event.target
                        .value
                    )
                  }
                  className="input-style"
                >
                  <option value="">
                    الحقيبة العامة للدورة
                  </option>

                  {sessions.map(
                    (session) => (
                      <option
                        key={
                          session.id
                        }
                        value={
                          session.id
                        }
                      >
                        {session.session_number
                          ? `اللقاء ${session.session_number} — ${session.title}`
                          : session.title}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  نوع المحتوى
                </label>

                <select
                  value={
                    contentType
                  }
                  onChange={(
                    event
                  ) =>
                    setContentType(
                      event.target
                        .value as ContentType
                    )
                  }
                  className="input-style"
                >
                  <option value="video">
                    فيديو
                  </option>

                  <option value="pdf">
                    PDF
                  </option>

                  <option value="word">
                    Word
                  </option>

                  <option value="powerpoint">
                    PowerPoint
                  </option>

                  <option value="image">
                    صورة
                  </option>

                  <option value="zip">
                    ZIP
                  </option>

                  <option value="external_link">
                    رابط خارجي
                  </option>
                </select>
              </div>

              <Field
                label="ترتيب الظهور"
                value={
                  sortOrder
                }
                onChange={
                  setSortOrder
                }
                type="number"
                placeholder="1"
              />
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-bold">
                وصف المحتوى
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
                className="input-style resize-none"
                placeholder="وصف مختصر للمادة..."
              />
            </div>

            <div className="mt-7 rounded-2xl border border-[#cfe0dc] p-5">
              <h3 className="font-bold">
                مصدر المحتوى
              </h3>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    setSourceMode(
                      "upload"
                    )
                  }
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 font-bold ${
                    sourceMode ===
                    "upload"
                      ? "border-[#2a6670] bg-[#e3efec] text-[#2a6670]"
                      : "border-[#cfe0dc] bg-white text-[#4a6470]"
                  }`}
                >
                  <Upload
                    size={18}
                  />

                  رفع ملف من الجهاز
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSourceMode(
                      "external"
                    )
                  }
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 font-bold ${
                    sourceMode ===
                    "external"
                      ? "border-[#2a6670] bg-[#e3efec] text-[#2a6670]"
                      : "border-[#cfe0dc] bg-white text-[#4a6470]"
                  }`}
                >
                  <Link2
                    size={18}
                  />

                  رابط خارجي
                </button>
              </div>

              {sourceMode ===
              "upload" ? (
                <div className="mt-5">
                  <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#cfe0dc] bg-[#f2f7f6] p-5 text-center">
                    <Upload
                      size={34}
                      className="text-[#2a6670]"
                    />

                    <p className="mt-3 font-bold">
                      اختيار ملف من الجهاز
                    </p>

                    <p className="mt-2 text-xs leading-6 text-[#4a6470]">
                      MP4، WebM، MOV، PDF، Word، PowerPoint، JPG، PNG، WebP أو ZIP
                    </p>

                    <p className="text-xs text-[#4a6470]">
                      الحد الأقصى 50 MB
                    </p>

                    {selectedFile && (
                      <div className="mt-4 rounded-xl bg-white px-4 py-3 text-sm">
                        <p className="font-bold">
                          {selectedFile.name}
                        </p>

                        <p className="mt-1 text-xs text-[#4a6470]">
                          {formatFileSize(
                            selectedFile.size
                          )}
                        </p>
                      </div>
                    )}

                    {!selectedFile &&
                      existingFileName && (
                        <div className="mt-4 rounded-xl bg-white px-4 py-3 text-sm">
                          <p className="text-xs text-[#4a6470]">
                            الملف الحالي
                          </p>

                          <p className="mt-1 font-bold">
                            {existingFileName}
                          </p>

                          <p className="mt-1 text-xs text-[#2a6670]">
                            اختاري ملفًا جديدًا فقط إذا أردتِ استبداله.
                          </p>
                        </div>
                      )}

                    <input
                      type="file"
                      accept=".mp4,.webm,.mov,.pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.zip"
                      onChange={
                        handleFileChange
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <div className="mt-5">
                  <Field
                    label="الرابط الخارجي *"
                    value={
                      externalUrl
                    }
                    onChange={
                      setExternalUrl
                    }
                    placeholder="https://..."
                  />

                  <div className="mt-3 rounded-xl bg-[#fff8e9] px-4 py-3 text-xs font-bold leading-7 text-[#8a6226]">
                    روابط الفيديو التي تُشغَّل داخل الموقع (بدون خروج المتدربة منه):
                    YouTube (يُفضَّل «غير مدرج») وVimeo وGoogle Drive.
                    تظهر عليها علامة مائية باسم المتدربة وتنتقل بين الفيديوهات بحرية.
                    الروابط الأخرى تُفتح في صفحة جديدة.
                  </div>
                </div>
              )}
            </div>

            <div className="mt-7 rounded-2xl bg-[#f2f7f6] p-5">
              <h3 className="font-bold">
                وقت إتاحة المحتوى
              </h3>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  [
                    "immediate",
                    "متاح الآن",
                  ],
                  [
                    "after_session",
                    "بعد المحاضرة",
                  ],
                  [
                    "after_course",
                    "بعد انتهاء الدورة",
                  ],
                  [
                    "manual",
                    "يدويًا",
                  ],
                ].map(
                  ([
                    value,
                    label,
                  ]) => (
                    <button
                      key={
                        value
                      }
                      type="button"
                      onClick={() =>
                        setVisibilityRule(
                          value as VisibilityRule
                        )
                      }
                      className={`rounded-xl border px-4 py-3 text-sm font-bold ${
                        visibilityRule ===
                        value
                          ? "border-[#2a6670] bg-[#e3efec] text-[#2a6670]"
                          : "border-[#cfe0dc] bg-white text-[#4a6470]"
                      }`}
                    >
                      {label}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Toggle
                checked={
                  downloadable
                }
                onChange={
                  setDownloadable
                }
                label="السماح للمتدرب بتحميل الملف"
              />

              <Toggle
                checked={
                  isVisible
                }
                onChange={
                  setIsVisible
                }
                label="إظهار المحتوى للمتدربين"
              />
            </div>

            <button
              type="button"
              onClick={
                handleSave
              }
              disabled={
                saving
              }
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2a6670] px-5 py-3 font-bold text-white disabled:opacity-60 sm:w-auto"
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
                    : "حفظ المحتوى"}
                </>
              )}
            </button>
          </section>
        )}

        {sortedItems.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#cfe0dc] bg-white px-6 py-16 text-center">
            <BookOpen
              size={44}
              className="mx-auto text-[#2a6670]"
            />

            <h2 className="mt-5 text-xl font-bold">
              لا يوجد محتوى بعد
            </h2>

            <p className="mt-2 text-sm text-[#4a6470]">
              أضيفي الحقيبة التدريبية أو ملفات المحاضرات أو الروابط.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {sortedItems.map(
              (item) => (
                <article
                  key={
                    item.id
                  }
                  className="rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e3efec] text-[#2a6670]">
                        {getContentIcon(
                          item.content_type
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-[#e3efec] px-3 py-1 text-xs font-bold text-[#2a6670]">
                            {getTypeLabel(
                              item.content_type
                            )}
                          </span>

                          <span className="rounded-full bg-[#e6efed] px-3 py-1 text-xs font-bold text-[#4a6470]">
                            {getSessionName(
                              item.session_id
                            )}
                          </span>

                          <span className="rounded-full bg-[#e6efed] px-3 py-1 text-xs font-bold text-[#4a6470]">
                            {getVisibilityLabel(
                              item.visibility_rule
                            )}
                          </span>

                          {item.downloadable && (
                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                              يسمح بالتحميل
                            </span>
                          )}

                          {!item.is_visible && (
                            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                              مخفي
                            </span>
                          )}
                        </div>

                        <h2 className="mt-3 text-lg font-bold sm:text-xl">
                          {item.title}
                        </h2>

                        {item.description && (
                          <p className="mt-2 max-w-3xl text-sm leading-7 text-[#748295]">
                            {item.description}
                          </p>
                        )}

                        {item.file_name && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#4a6470]">
                            <FileText
                              size={14}
                            />

                            <span>
                              {item.file_name}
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
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(item.external_url ||
                        item.storage_path) && (
                        <button
                          type="button"
                          onClick={() =>
                            openItem(
                              item
                            )
                          }
                          disabled={
                            actionId ===
                            item.id
                          }
                          className="inline-flex items-center gap-2 rounded-xl border border-[#2a6670] px-3 py-2 text-sm font-bold text-[#2a6670] disabled:opacity-50"
                        >
                          {actionId ===
                          item.id ? (
                            <Loader2
                              size={15}
                              className="animate-spin"
                            />
                          ) : item.downloadable ? (
                            <Download
                              size={15}
                            />
                          ) : (
                            <ExternalLink
                              size={15}
                            />
                          )}

                          فتح
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          editItem(
                            item
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-xl border border-[#ddd5ca] px-3 py-2 text-sm font-bold"
                      >
                        <Pencil
                          size={15}
                        />

                        تعديل
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          deleteItem(
                            item
                          )
                        }
                        disabled={
                          actionId ===
                          item.id
                        }
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm font-bold text-red-600 disabled:opacity-50"
                      >
                        {actionId ===
                        item.id ? (
                          <Loader2
                            size={15}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2
                            size={15}
                          />
                        )}

                        حذف
                      </button>
                    </div>
                  </div>
                </article>
              )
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
            event.target
              .value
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

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (
    value: boolean
  ) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        onChange(
          !checked
        )
      }
      className="inline-flex items-center gap-3 text-right"
    >
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 rounded-full transition ${
          checked
            ? "bg-[#1d3540]"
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
