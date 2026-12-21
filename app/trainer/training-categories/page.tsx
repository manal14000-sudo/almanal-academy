"use client";

import Link from "next/link";
import { ChangeEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ImageIcon,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";

type TrainingCategory = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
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

function safeFileName(file: File) {
  const extension =
    file.name.split(".").pop()?.toLowerCase() || "jpg";

  const unique =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return `category-${unique}.${extension}`;
}

function encodeStoragePath(path: string) {
  return path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

export default function TrainingCategoriesPage() {
  const [categories, setCategories] = useState<
    TrainingCategory[]
  >([]);

  const [loading, setLoading] = useState(true);

  const [uploadingId, setUploadingId] = useState<
    string | null
  >(null);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken = getAccessToken();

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
      const response = await fetch(
        `${supabaseUrl}/rest/v1/training_categories?select=*&order=sort_order.asc`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          "تعذر تحميل المجالات التدريبية."
        );
      }

      const data: TrainingCategory[] =
        await response.json();

      setCategories(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل المجالات."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleImageUpload(
    category: TrainingCategory,
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) {
      return;
    }

    setError("");
    setSuccess("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        "الصورة يجب أن تكون JPG أو PNG أو WebP."
      );

      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(
        "حجم الصورة يجب ألا يتجاوز 10 MB."
      );

      return;
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken = getAccessToken();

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

    setUploadingId(category.id);

    try {
      const fileName = safeFileName(file);

      const storagePath =
        `${category.slug}/${fileName}`;

      const uploadResponse = await fetch(
        `${supabaseUrl}/storage/v1/object/category-images/${encodeStoragePath(
          storagePath
        )}`,
        {
          method: "POST",

          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": file.type,
            "x-upsert": "false",
          },

          body: file,
        }
      );

      if (!uploadResponse.ok) {
        const uploadError =
          await uploadResponse
            .json()
            .catch(() => null);

        throw new Error(
          uploadError?.message ||
            "تعذر رفع الصورة."
        );
      }

      const publicUrl =
        `${supabaseUrl}/storage/v1/object/public/category-images/${encodeStoragePath(
          storagePath
        )}`;

      const updateResponse = await fetch(
        `${supabaseUrl}/rest/v1/training_categories?id=eq.${encodeURIComponent(
          category.id
        )}`,
        {
          method: "PATCH",

          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type":
              "application/json",
            Prefer: "return=representation",
          },

          body: JSON.stringify({
            image_url: publicUrl,
          }),
        }
      );

      if (!updateResponse.ok) {
        const updateError =
          await updateResponse
            .json()
            .catch(() => null);

        throw new Error(
          updateError?.message ||
            "تم رفع الصورة ولكن تعذر ربطها بالمجال."
        );
      }

      const updatedRows: TrainingCategory[] =
        await updateResponse.json();

      if (updatedRows[0]) {
        setCategories((current) =>
          current.map((item) =>
            item.id === category.id
              ? updatedRows[0]
              : item
          )
        );
      }

      setSuccess(
        `تم تحديث صورة مجال "${category.title}" بنجاح.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء رفع الصورة."
      );
    } finally {
      setUploadingId(null);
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
            جاري تحميل المجالات...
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
        <Link
          href="/trainer"
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
        >
          <ArrowRight size={17} />

          العودة إلى لوحة المدربة
        </Link>

        <section className="mb-8 overflow-hidden rounded-3xl bg-[#22404c] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-bold text-[#e3c27e]">
                إعدادات الواجهة العامة
              </p>

              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                صور المجالات التدريبية
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">
                ارفعي صورة إنفوغرافيك مستقلة لكل مجال،
                وستستخدم لاحقًا في بطاقات الصفحة
                الرئيسية.
              </p>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-[#e3c27e]">
              <ImageIcon size={30} />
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
            <CheckCircle2 size={19} />

            {success}
          </div>
        )}

        <div className="mb-6 flex justify-end">
          <button
            type="button"
            onClick={loadCategories}
            className="inline-flex items-center gap-2 rounded-xl border border-[#ddd2c3] bg-white px-4 py-2.5 text-sm font-bold"
          >
            <RefreshCw size={16} />
            تحديث
          </button>
        </div>

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article
              key={category.id}
              className="overflow-hidden rounded-3xl border border-[#cfe0dc] bg-white shadow-sm"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[#22404c]">
                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt={category.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-white">
                    <ImageIcon
                      size={42}
                      className="text-[#e3c27e]"
                    />

                    <p className="mt-3 text-sm font-bold text-white/70">
                      لم يتم رفع صورة بعد
                    </p>
                  </div>
                )}

                <div className="absolute right-4 top-4 rounded-full bg-black/45 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                  {category.is_active
                    ? "نشط"
                    : "غير نشط"}
                </div>
              </div>

              <div className="p-5">
                <p className="text-xs font-bold text-[#2a6670]">
                  المجال {category.sort_order}
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  {category.title}
                </h2>

                {category.description && (
                  <p className="mt-3 min-h-[56px] text-sm leading-7 text-[#4a6470]">
                    {category.description}
                  </p>
                )}

                <label
                  className={`mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white ${
                    uploadingId === category.id
                      ? "cursor-not-allowed bg-[#7f8993]"
                      : "bg-[#1d3540]"
                  }`}
                >
                  {uploadingId === category.id ? (
                    <>
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                      جاري رفع الصورة...
                    </>
                  ) : (
                    <>
                      <Upload size={18} />

                      {category.image_url
                        ? "تغيير الصورة"
                        : "رفع صورة المجال"}
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={
                      uploadingId === category.id
                    }
                    onChange={(event) =>
                      handleImageUpload(
                        category,
                        event
                      )
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
