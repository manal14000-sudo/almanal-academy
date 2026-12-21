"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ExtraBrochures from "@/components/ExtraBrochures";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  ImageIcon,
  Loader2,
  Maximize2,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
  brochure_url: string | null;
  brochure_type: "image" | "pdf" | null;
  brochure_download_allowed: boolean;
};

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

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

/*
  ننشئ اسمًا آمنًا تمامًا للتخزين،
  ولا نستخدم اسم الملف الأصلي حتى لو كان عربيًا.
*/
function safeFileName(file: File) {
  let extension = "";

  if (file.type === "image/jpeg") {
    extension = "jpg";
  } else if (file.type === "image/png") {
    extension = "png";
  } else if (file.type === "image/webp") {
    extension = "webp";
  } else if (file.type === "application/pdf") {
    extension = "pdf";
  } else {
    const originalExtension =
      file.name
        .split(".")
        .pop()
        ?.toLowerCase()
        .replace(/[^a-z0-9]/g, "") || "";

    extension = originalExtension || "file";
  }

  const unique =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`;

  return `brochure-${unique}.${extension}`;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getStoragePathFromPublicUrl(url: string) {
  const marker =
    "/storage/v1/object/public/course-brochures/";

  const index = url.indexOf(marker);

  if (index === -1) return null;

  const encodedPath = url.substring(
    index + marker.length
  );

  try {
    return encodedPath
      .split("/")
      .map((part) => decodeURIComponent(part))
      .join("/");
  } catch {
    return encodedPath;
  }
}

export default function CourseBrochurePage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const courseId = String(rawId || "");

  const [course, setCourse] =
    useState<Course | null>(null);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] =
    useState("");

  const [previewType, setPreviewType] =
    useState<"image" | "pdf" | null>(null);

  const [
    downloadAllowed,
    setDownloadAllowed,
  ] = useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [
    showLargePreview,
    setShowLargePreview,
  ] = useState(false);

  useEffect(() => {
    if (!courseId) return;

    loadCourse();
  }, [courseId]);

  useEffect(() => {
    return () => {
      if (
        previewUrl &&
        previewUrl.startsWith("blob:")
      ) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  async function loadCourse() {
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
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}&select=id,title,brochure_url,brochure_type,brochure_download_allowed&limit=1`,
          {
            headers: {
              apikey: supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,
            },

            cache: "no-store",
          }
        );

      if (!response.ok) {
        throw new Error(
          "تعذر تحميل بيانات الدورة."
        );
      }

      const data: Course[] =
        await response.json();

      if (!data.length) {
        throw new Error(
          "لم يتم العثور على الدورة."
        );
      }

      const currentCourse = data[0];

      setCourse(currentCourse);

      setDownloadAllowed(
        Boolean(
          currentCourse
            .brochure_download_allowed
        )
      );

      if (
        currentCourse.brochure_url
      ) {
        setPreviewUrl(
          currentCourse.brochure_url
        );

        setPreviewType(
          currentCourse.brochure_type
        );
      } else {
        setPreviewUrl("");
        setPreviewType(null);
      }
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

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (
      !allowedMimeTypes.includes(
        file.type
      )
    ) {
      setSelectedFile(null);

      setError(
        "البروشور يجب أن يكون JPG أو PNG أو WebP أو PDF."
      );

      return;
    }

    if (
      file.size >
      MAX_FILE_SIZE
    ) {
      setSelectedFile(null);

      setError(
        "حجم البروشور يجب ألا يتجاوز 50 MB."
      );

      return;
    }

    if (
      previewUrl &&
      previewUrl.startsWith("blob:")
    ) {
      URL.revokeObjectURL(
        previewUrl
      );
    }

    const localPreview =
      URL.createObjectURL(file);

    setSelectedFile(file);

    setPreviewUrl(
      localPreview
    );

    setPreviewType(
      file.type ===
        "application/pdf"
        ? "pdf"
        : "image"
    );
  }

  async function uploadBrochure(
    file: File
  ) {
    const supabaseUrl =
      process.env
        .NEXT_PUBLIC_SUPABASE_URL!;

    const supabaseKey =
      process.env
        .NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    const accessToken =
      getAccessToken()!;

    /*
      اسم التخزين لا يعتمد على الاسم الأصلي نهائيًا.
    */
    const fileName =
      safeFileName(file);

    const storagePath =
      `${courseId}/${fileName}`;

    const response =
      await fetch(
        `${supabaseUrl}/storage/v1/object/course-brochures/${encodeStoragePath(
          storagePath
        )}`,
        {
          method: "POST",

          headers: {
            apikey: supabaseKey,

            Authorization:
              `Bearer ${accessToken}`,

            "Content-Type":
              file.type,

            "x-upsert":
              "false",
          },

          body: file,
        }
      );

    if (!response.ok) {
      const result =
        await response
          .json()
          .catch(() => null);

      throw new Error(
        result?.message ||
          "تعذر رفع البروشور."
      );
    }

    const publicUrl =
      `${supabaseUrl}/storage/v1/object/public/course-brochures/${encodeStoragePath(
        storagePath
      )}`;

    return {
      storagePath,
      publicUrl,
    };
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

    const response =
      await fetch(
        `${supabaseUrl}/storage/v1/object/course-brochures/${encodeStoragePath(
          storagePath
        )}`,
        {
          method: "DELETE",

          headers: {
            apikey: supabaseKey,

            Authorization:
              `Bearer ${accessToken}`,
          },
        }
      );

    if (!response.ok) {
      throw new Error(
        "تعذر حذف ملف البروشور من التخزين."
      );
    }
  }

  async function handleSave() {
    setError("");
    setSuccess("");

    if (!selectedFile) {
      if (
        !course?.brochure_url
      ) {
        setError(
          "يرجى اختيار صورة أو PDF للبروشور."
        );

        return;
      }

      await saveDownloadSetting();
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

    let newStoragePath:
      | string
      | null = null;

    try {
      const oldUrl =
        course?.brochure_url ||
        null;

      const uploaded =
        await uploadBrochure(
          selectedFile
        );

      newStoragePath =
        uploaded.storagePath;

      const brochureType:
        | "image"
        | "pdf" =
        selectedFile.type ===
        "application/pdf"
          ? "pdf"
          : "image";

      const updateResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}`,
          {
            method: "PATCH",

            headers: {
              apikey: supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,

              "Content-Type":
                "application/json",

              Prefer:
                "return=representation",
            },

            body:
              JSON.stringify({
                brochure_url:
                  uploaded.publicUrl,

                brochure_type:
                  brochureType,

                brochure_download_allowed:
                  downloadAllowed,
              }),
          }
        );

      if (
        !updateResponse.ok
      ) {
        const result =
          await updateResponse
            .json()
            .catch(
              () => null
            );

        throw new Error(
          result?.message ||
            "تعذر ربط البروشور بالدورة."
        );
      }

      if (oldUrl) {
        const oldPath =
          getStoragePathFromPublicUrl(
            oldUrl
          );

        if (
          oldPath &&
          oldPath !==
            uploaded.storagePath
        ) {
          try {
            await deleteStorageFile(
              oldPath
            );
          } catch {}
        }
      }

      setSelectedFile(null);

      setSuccess(
        "تم حفظ بروشور الدورة بنجاح."
      );

      await loadCourse();
    } catch (err) {
      if (
        newStoragePath
      ) {
        try {
          await deleteStorageFile(
            newStoragePath
          );
        } catch {}
      }

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ البروشور."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveDownloadSetting() {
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
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}`,
          {
            method: "PATCH",

            headers: {
              apikey: supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,

              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                brochure_download_allowed:
                  downloadAllowed,
              }),
          }
        );

      if (!response.ok) {
        throw new Error(
          "تعذر تحديث إعدادات البروشور."
        );
      }

      setSuccess(
        "تم حفظ إعدادات البروشور."
      );

      await loadCourse();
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

  async function handleDelete() {
    if (
      !course?.brochure_url
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        "هل تريدين حذف بروشور هذه الدورة؟"
      );

    if (!confirmed) return;

    setDeleting(true);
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

      setDeleting(false);
      return;
    }

    try {
      const oldUrl =
        course.brochure_url;

      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}`,
          {
            method: "PATCH",

            headers: {
              apikey: supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,

              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                brochure_url:
                  null,

                brochure_type:
                  null,

                brochure_download_allowed:
                  false,
              }),
          }
        );

      if (!response.ok) {
        throw new Error(
          "تعذر حذف البروشور من الدورة."
        );
      }

      const oldPath =
        getStoragePathFromPublicUrl(
          oldUrl
        );

      if (oldPath) {
        try {
          await deleteStorageFile(
            oldPath
          );
        } catch {}
      }

      setSelectedFile(null);
      setPreviewUrl("");
      setPreviewType(null);
      setDownloadAllowed(false);

      setSuccess(
        "تم حذف بروشور الدورة."
      );

      await loadCourse();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حذف البروشور."
      );
    } finally {
      setDeleting(false);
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
            size={34}
            className="mx-auto animate-spin text-[#2a6670]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل البروشور...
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
      <div className="mx-auto max-w-[1300px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mb-7">
          <Link
            href={`/trainer/courses/${courseId}`}
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى إدارة الدورة
          </Link>

          <p className="text-sm font-bold text-[#2a6670]">
            بروشور البرنامج
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            {course?.title ||
              "الدورة"}
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-7 text-[#4a6470]">
            ارفعي صورة عالية الجودة أو ملف PDF ليظهر للزوار
            والمتدربين ضمن تفاصيل الدورة.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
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

        <div className="grid gap-6 xl:grid-cols-[430px_1fr]">
          {/* التحكم */}
          <section className="rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
                <Upload
                  size={21}
                />
              </div>

              <div>
                <h2 className="font-bold">
                  رفع البروشور
                </h2>

                <p className="mt-1 text-xs text-[#4a6470]">
                  صورة أو PDF حتى 50 MB
                </p>
              </div>
            </div>

            <label className="mt-6 flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#cfe0dc] bg-[#f2f7f6] p-5 text-center">
              <Upload
                size={36}
                className="text-[#2a6670]"
              />

              <p className="mt-4 font-bold">
                اختيار البروشور من الجهاز
              </p>

              <p className="mt-2 text-xs leading-6 text-[#4a6470]">
                JPG / PNG / WebP / PDF
              </p>

              {selectedFile && (
                <div className="mt-4 w-full rounded-xl bg-white p-3">
                  <p className="break-all text-sm font-bold">
                    {selectedFile.name}
                  </p>

                  <p className="mt-1 text-xs text-[#4a6470]">
                    {formatFileSize(
                      selectedFile.size
                    )}
                  </p>
                </div>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={
                  handleFileChange
                }
                className="hidden"
              />
            </label>

            {course?.brochure_url &&
              !selectedFile && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#f4f7f9] p-4 text-sm">
                  {course.brochure_type ===
                  "pdf" ? (
                    <FileText
                      size={18}
                      className="text-[#2a6670]"
                    />
                  ) : (
                    <ImageIcon
                      size={18}
                      className="text-[#2a6670]"
                    />
                  )}

                  <span className="font-bold">
                    يوجد بروشور حالي للدورة
                  </span>
                </div>
              )}

            <div className="mt-6 rounded-2xl bg-[#f2f7f6] p-4">
              <Toggle
                checked={
                  downloadAllowed
                }
                onChange={
                  setDownloadAllowed
                }
                label="إظهار زر تحميل البروشور"
              />

              <p className="mt-3 text-xs leading-6 text-[#4a6470]">
                إذا كان مغلقًا سيظهر للزائر زر العرض فقط.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d3540] px-5 py-4 font-bold text-white disabled:opacity-60"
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

                  حفظ البروشور
                </>
              )}
            </button>

            {course?.brochure_url && (
              <button
                type="button"
                onClick={
                  handleDelete
                }
                disabled={
                  deleting
                }
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 font-bold text-red-600 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2
                    size={17}
                  />
                )}

                حذف البروشور
              </button>
            )}
          </section>

          {/* المعاينة */}
          <section className="rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">
                  معاينة البروشور
                </h2>

                <p className="mt-1 text-sm text-[#4a6470]">
                  هكذا سيظهر عند فتحه.
                </p>
              </div>

              {previewUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setShowLargePreview(
                      true
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2a6670] px-4 py-2.5 text-sm font-bold text-[#2a6670]"
                >
                  <Maximize2
                    size={16}
                  />

                  تكبير
                </button>
              )}
            </div>

            {!previewUrl ? (
              <div className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl bg-[#f2f7f6] text-center">
                <ImageIcon
                  size={50}
                  className="text-[#d2b98f]"
                />

                <h3 className="mt-4 font-bold">
                  لم يتم إضافة بروشور بعد
                </h3>

                <p className="mt-2 text-sm text-[#4a6470]">
                  ارفعي صورة أو PDF لمعاينته هنا.
                </p>
              </div>
            ) : previewType ===
              "pdf" ? (
              <div className="overflow-hidden rounded-2xl border border-[#cfe0dc]">
                <iframe
                  src={
                    previewUrl
                  }
                  title="معاينة بروشور الدورة"
                  className="h-[650px] w-full"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setShowLargePreview(
                    true
                  )
                }
                className="block w-full"
              >
                <img
                  src={
                    previewUrl
                  }
                  alt="بروشور الدورة"
                  className="mx-auto max-h-[720px] w-auto max-w-full rounded-2xl object-contain"
                />
              </button>
            )}

            {course?.brochure_url &&
              !selectedFile && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={
                      course.brochure_url
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#e3efec] px-4 py-3 text-sm font-bold text-[#2a6670]"
                  >
                    <Eye
                      size={17}
                    />

                    فتح البروشور
                  </a>

                  {downloadAllowed && (
                    <a
                      href={
                        course.brochure_url
                      }
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="inline-flex items-center gap-2 rounded-xl border border-[#cfe0dc] px-4 py-3 text-sm font-bold"
                    >
                      <Download
                        size={17}
                      />

                      تحميل
                    </a>
                  )}
                </div>
              )}
          </section>
        </div>

        <div className="mt-6 rounded-2xl border border-[#cfe0dc] bg-[#f2f7f6] p-5 text-sm leading-7 text-[#4a6470]">
          <strong className="text-[#1d3540]">
            ملاحظة:
          </strong>{" "}
          نحفظ البروشور بجودته الأصلية العالية. في بطاقة الدورة
          سنعرضه بحجم مناسب للشاشة، وعند الضغط عليه يستطيع
          الزائر تكبيره ومشاهدته بوضوح.
        </div>

        <ExtraBrochures courseId={courseId} />
      </div>

      {/* نافذة التكبير */}
      {showLargePreview &&
        previewUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6">
            <div className="relative h-full w-full max-w-6xl overflow-hidden rounded-2xl bg-white">
              <button
                type="button"
                onClick={() =>
                  setShowLargePreview(
                    false
                  )
                }
                className="absolute left-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow"
              >
                <X
                  size={21}
                />
              </button>

              {previewType ===
              "pdf" ? (
                <iframe
                  src={
                    previewUrl
                  }
                  title="بروشور الدورة"
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center overflow-auto bg-[#f4f4f4] p-4">
                  <img
                    src={
                      previewUrl
                    }
                    alt="بروشور الدورة بالحجم الكامل"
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
        onChange(!checked)
      }
      className="flex w-full items-center justify-between gap-4 text-right"
    >
      <span className="text-sm font-bold">
        {label}
      </span>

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
    </button>
  );
}
