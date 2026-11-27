"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Edit3,
  FileDown,
  GraduationCap,
  Loader2,
  PackagePlus,
  Power,
  Save,
  Video,
  X,
} from "lucide-react";

import {
  useParams,
} from "next/navigation";

type Course = {
  id: string;
  title: string;
};

type CoursePackage = {
  id: string;
  course_id: string;
  name: string;
  description: string | null;
  price: number;
  includes_certificate: boolean;
  includes_materials: boolean;
  includes_recordings: boolean;
  recordings_access_days: number | null;
  materials_download_allowed: boolean;
  extra_benefits?: string | null;
  is_active: boolean;
  sort_order: number | null;
};

type PackageNamePreset =
  | "bronze"
  | "silver"
  | "gold"
  | "platinum"
  | "custom";

type PackageForm = {
  package_name_preset: PackageNamePreset;
  custom_name: string;

  description: string;
  price: string;

  includes_certificate: boolean;
  includes_materials: boolean;
  includes_recordings: boolean;

  recordings_access_days: string;

  extra_benefits: string;

  materials_download_allowed: boolean;

  is_active: boolean;

  sort_order: string;
};

const packageNames: Record<
  Exclude<
    PackageNamePreset,
    "custom"
  >,
  string
> = {
  bronze:
    "الباقة البرونزية",

  silver:
    "الباقة الفضية",

  gold:
    "الباقة الذهبية",

  platinum:
    "الباقة البلاتينية",
};

const emptyForm: PackageForm = {
  package_name_preset:
    "bronze",

  custom_name: "",

  description: "",

  price: "",

  includes_certificate:
    false,

  includes_materials:
    false,

  includes_recordings:
    false,

  recordings_access_days:
    "",

  extra_benefits:
    "",

  materials_download_allowed:
    false,

  is_active:
    true,

  sort_order:
    "1",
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

function formatPrice(
  value: number
) {
  return Number(value) === 0
    ? "مجانية"
    : `${Number(
        value
      ).toLocaleString(
        "ar-SA"
      )} ر.س`;
}

function getPresetFromName(
  name: string
): PackageNamePreset {
  const entry =
    Object.entries(
      packageNames
    ).find(
      ([, value]) =>
        value === name
    );

  if (!entry) {
    return "custom";
  }

  return entry[0] as Exclude<
    PackageNamePreset,
    "custom"
  >;
}

function getFinalPackageName(
  form: PackageForm
) {
  if (
    form.package_name_preset ===
    "custom"
  ) {
    return form.custom_name.trim();
  }

  return packageNames[
    form.package_name_preset
  ];
}

export default function CoursePackagesPage() {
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
    packages,
    setPackages,
  ] =
    useState<
      CoursePackage[]
    >([]);

  const [
    form,
    setForm,
  ] =
    useState<PackageForm>({
      ...emptyForm,
    });

  const [
    editingId,
    setEditingId,
  ] =
    useState<string | null>(
      null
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
    togglingId,
    setTogglingId,
  ] =
    useState<string | null>(
      null
    );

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

  const activeCount =
    useMemo(
      () =>
        packages.filter(
          (item) =>
            item.is_active
        ).length,
      [packages]
    );

  useEffect(() => {
    if (!courseId) {
      return;
    }

    loadPage();
  }, [courseId]);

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
        "تعذر التحقق من جلسة الدخول."
      );

      setLoading(false);

      return;
    }

    try {
      const headers = {
        apikey:
          supabaseKey,

        Authorization:
          `Bearer ${accessToken}`,
      };

      const [
        courseResponse,
        packagesResponse,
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
            `${supabaseUrl}/rest/v1/course_packages?course_id=eq.${encodeURIComponent(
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

      const courseData:
        Course[] =
        await courseResponse.json();

      if (
        !courseData.length
      ) {
        throw new Error(
          "الدورة غير موجودة."
        );
      }

      setCourse(
        courseData[0]
      );

      if (
        !packagesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل الباقات."
        );
      }

      const packagesData:
        CoursePackage[] =
        await packagesResponse.json();

      setPackages(
        packagesData
      );

      if (!editingId) {
        setForm(
          (
            current
          ) => ({
            ...current,

            sort_order:
              String(
                packagesData.length +
                  1
              ),
          })
        );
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

  function updateField<
    K extends keyof PackageForm
  >(
    key: K,
    value: PackageForm[K]
  ) {
    setForm(
      (
        current
      ) => ({
        ...current,

        [key]:
          value,
      })
    );
  }

  function startEdit(
    item: CoursePackage
  ) {
    const preset =
      getPresetFromName(
        item.name
      );

    setEditingId(
      item.id
    );

    setForm({
      package_name_preset:
        preset,

      custom_name:
        preset ===
        "custom"
          ? item.name
          : "",

      description:
        item.description ||
        "",

      price:
        String(
          item.price ??
            0
        ),

      includes_certificate:
        Boolean(
          item.includes_certificate
        ),

      includes_materials:
        Boolean(
          item.includes_materials
        ),

      includes_recordings:
        Boolean(
          item.includes_recordings
        ),

      recordings_access_days:
        item.recordings_access_days
          ? String(
              item.recordings_access_days
            )
          : "",

      extra_benefits:
        item.extra_benefits ||
        "",

      materials_download_allowed:
        Boolean(
          item.materials_download_allowed
        ),

      is_active:
        Boolean(
          item.is_active
        ),

      sort_order:
        String(
          item.sort_order ??
            1
        ),
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior:
        "smooth",
    });
  }

  function cancelEdit() {
    setEditingId(
      null
    );

    setForm({
      ...emptyForm,

      sort_order:
        String(
          packages.length +
            1
        ),
    });

    setError("");
    setSuccess("");
  }

  async function handleSave() {
    setError("");
    setSuccess("");

    const packageName =
      getFinalPackageName(
        form
      );

    if (!packageName) {
      setError(
        "اكتبي اسم الباقة."
      );

      return;
    }

    const price =
      Number(
        form.price
      );

    if (
      Number.isNaN(
        price
      ) ||
      price < 0
    ) {
      setError(
        "السعر يجب أن يكون صفرًا أو رقمًا أكبر من صفر."
      );

      return;
    }

    const sortOrder =
      Number(
        form.sort_order ||
          1
      );

    if (
      Number.isNaN(
        sortOrder
      ) ||
      sortOrder < 1
    ) {
      setError(
        "ترتيب الباقة يجب أن يكون 1 أو أكثر."
      );

      return;
    }

    let recordingDays:
      | number
      | null =
      null;

    if (
      form.includes_recordings &&
      form.recordings_access_days.trim()
    ) {
      const parsed =
        Number(
          form.recordings_access_days
        );

      if (
        Number.isNaN(
          parsed
        ) ||
        parsed < 1
      ) {
        setError(
          "مدة الوصول للتسجيلات يجب أن تكون يومًا واحدًا أو أكثر."
        );

        return;
      }

      recordingDays =
        parsed;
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
        "انتهت جلسة الدخول."
      );

      return;
    }

    setSaving(true);

    try {
      const payload = {
        course_id:
          courseId,

        name:
          packageName,

        description:
          form.description.trim() ||
          null,

        price,

        includes_certificate:
          form.includes_certificate,

        includes_materials:
          form.includes_materials,

        includes_recordings:
          form.includes_recordings,

        recordings_access_days:
          form.includes_recordings
            ? recordingDays
            : null,

        extra_benefits:
          form.extra_benefits.trim() ||
          null,

        materials_download_allowed:
          form.includes_materials
            ? form.materials_download_allowed
            : false,

        is_active:
          form.is_active,

        sort_order:
          sortOrder,
      };

      const endpoint =
        editingId
          ? `${supabaseUrl}/rest/v1/course_packages?id=eq.${encodeURIComponent(
              editingId
            )}`
          : `${supabaseUrl}/rest/v1/course_packages`;

      const response =
        await fetch(
          endpoint,
          {
            method:
              editingId
                ? "PATCH"
                : "POST",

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

      const result =
        await response
          .json()
          .catch(
            () =>
              null
          );

      if (
        !response.ok
      ) {
        throw new Error(
          result?.message ||
            result?.details ||
            "تعذر حفظ الباقة."
        );
      }

      setSuccess(
        editingId
          ? "تم تحديث الباقة بنجاح."
          : "تمت إضافة الباقة بنجاح."
      );

      setEditingId(
        null
      );

      setForm({
        ...emptyForm,

        sort_order:
          String(
            packages.length +
              (editingId
                ? 1
                : 2)
          ),
      });

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ الباقة."
      );
    } finally {
      setSaving(false);
    }
  }

  async function togglePackage(
    item: CoursePackage
  ) {
    setError("");
    setSuccess("");

    setTogglingId(
      item.id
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
        "انتهت جلسة الدخول."
      );

      setTogglingId(
        null
      );

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/course_packages?id=eq.${encodeURIComponent(
            item.id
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
            },

            body:
              JSON.stringify({
                is_active:
                  !item.is_active,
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
              () =>
                null
            );

        throw new Error(
          result?.message ||
            "تعذر تحديث حالة الباقة."
        );
      }

      setSuccess(
        item.is_active
          ? "تم إيقاف الباقة."
          : "تم تفعيل الباقة."
      );

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحديث الباقة."
      );
    } finally {
      setTogglingId(
        null
      );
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
            جاري تحميل الباقات...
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
      <div className="mx-auto max-w-[1350px] px-4 py-7 sm:px-6 lg:px-10">
        <div className="mb-7">
          <Link
            href="/trainer"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى لوحة المدربة
          </Link>

          <p className="text-sm font-bold text-[#b88739]">
            إدارة باقات البرامج
          </p>

          <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {course?.title ||
                  "باقات الدورة"}
              </h1>

              <p className="mt-2 text-sm leading-7 text-[#758397]">
                اختاري اسم الباقة ثم حددي السعر والمزايا المناسبة لهذا البرنامج.
              </p>
            </div>

            <div className="flex gap-3">
              <StatBox
                label="إجمالي الباقات"
                value={String(
                  packages.length
                )}
              />

              <StatBox
                label="الباقات المفعلة"
                value={String(
                  activeCount
                )}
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
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-700">
            <CheckCircle2
              size={20}
            />

            {success}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[430px_1fr]">
          <section className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  {editingId ? (
                    <Edit3
                      size={21}
                    />
                  ) : (
                    <PackagePlus
                      size={21}
                    />
                  )}
                </div>

                <div>
                  <h2 className="font-bold">
                    {editingId
                      ? "تعديل الباقة"
                      : "إضافة باقة"}
                  </h2>

                  <p className="mt-1 text-xs text-[#758397]">
                    الاسم لا يحدد السعر؛ السعر يختلف حسب البرنامج.
                  </p>
                </div>
              </div>

              {editingId && (
                <button
                  type="button"
                  onClick={
                    cancelEdit
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f1ec] text-[#657487]"
                >
                  <X
                    size={18}
                  />
                </button>
              )}
            </div>

            <div className="mt-6 space-y-5">
              <Field
                label="اسم الباقة *"
              >
                <select
                  value={
                    form.package_name_preset
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "package_name_preset",
                      event.target
                        .value as PackageNamePreset
                    )
                  }
                  className="input-style"
                >
                  <option value="bronze">
                    الباقة البرونزية
                  </option>

                  <option value="silver">
                    الباقة الفضية
                  </option>

                  <option value="gold">
                    الباقة الذهبية
                  </option>

                  <option value="platinum">
                    الباقة البلاتينية
                  </option>

                  <option value="custom">
                    اسم مخصص
                  </option>
                </select>
              </Field>

              {form.package_name_preset ===
                "custom" && (
                <Field
                  label="اسم الباقة المخصص *"
                >
                  <input
                    value={
                      form.custom_name
                    }
                    onChange={(
                      event
                    ) =>
                      updateField(
                        "custom_name",
                        event.target
                          .value
                      )
                    }
                    placeholder="مثال: باقة الحضور فقط"
                    className="input-style"
                  />
                </Field>
              )}

              <Field
                label="وصف الباقة"
              >
                <textarea
                  value={
                    form.description
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "description",
                      event.target
                        .value
                    )
                  }
                  rows={3}
                  placeholder="مثال: تشمل الشهادة والحقيبة والتسجيلات"
                  className="input-style resize-none"
                />
              </Field>

              <Field
                label="مزايا إضافية (كل ميزة في سطر)"
              >
                <textarea
                  value={
                    form.extra_benefits
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "extra_benefits",
                      event.target
                        .value
                    )
                  }
                  rows={3}
                  placeholder={"مثال:\nداشبورد تفاعلي (قالب جاهز للتعديل — هدية)"}
                  className="input-style resize-none"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="السعر بالريال *"
                >
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      form.price
                    }
                    onChange={(
                      event
                    ) =>
                      updateField(
                        "price",
                        event.target
                          .value
                      )
                    }
                    placeholder="0 إذا كانت مجانية"
                    className="input-style"
                  />
                </Field>

                <Field
                  label="ترتيب الباقة"
                >
                  <input
                    type="number"
                    min="1"
                    value={
                      form.sort_order
                    }
                    onChange={(
                      event
                    ) =>
                      updateField(
                        "sort_order",
                        event.target
                          .value
                      )
                    }
                    className="input-style"
                  />
                </Field>
              </div>

              <div className="space-y-3">
                <ToggleRow
                  icon={
                    <Award
                      size={18}
                    />
                  }
                  title="تشمل الشهادة"
                  description="هذه الباقة مخصصة لمن يرغب في الشهادة."
                  checked={
                    form.includes_certificate
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "includes_certificate",
                      value
                    )
                  }
                />

                <ToggleRow
                  icon={
                    <BookOpen
                      size={18}
                    />
                  }
                  title="تشمل الحقيبة التدريبية"
                  description="تُتاح الحقيبة التدريبية للمسجلين بهذه الباقة."
                  checked={
                    form.includes_materials
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "includes_materials",
                      value
                    )
                  }
                />

                {form.includes_materials && (
                  <ToggleRow
                    icon={
                      <FileDown
                        size={18}
                      />
                    }
                    title="السماح بتحميل الحقيبة"
                    description="يمكن إيقاف التحميل والاكتفاء بعرضها داخل المنصة."
                    checked={
                      form.materials_download_allowed
                    }
                    onChange={(
                      value
                    ) =>
                      updateField(
                        "materials_download_allowed",
                        value
                      )
                    }
                  />
                )}

                <ToggleRow
                  icon={
                    <Video
                      size={18}
                    />
                  }
                  title="تشمل التسجيلات"
                  description="تتيح تسجيلات المحاضرات للمسجلين بهذه الباقة."
                  checked={
                    form.includes_recordings
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "includes_recordings",
                      value
                    )
                  }
                />

                {form.includes_recordings && (
                  <Field
                    label="مدة الوصول للتسجيلات بالأيام"
                  >
                    <input
                      type="number"
                      min="1"
                      value={
                        form.recordings_access_days
                      }
                      onChange={(
                        event
                      ) =>
                        updateField(
                          "recordings_access_days",
                          event.target
                            .value
                        )
                      }
                      placeholder="مثال: 30"
                      className="input-style"
                    />

                    <p className="mt-2 text-xs leading-6 text-[#7c8898]">
                      اتركيه فارغًا إذا لم يكن هناك حد زمني.
                    </p>
                  </Field>
                )}

                <ToggleRow
                  icon={
                    <Power
                      size={18}
                    />
                  }
                  title="الباقة مفعلة"
                  description="الباقات المتوقفة لا تظهر للمتدربين."
                  checked={
                    form.is_active
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "is_active",
                      value
                    )
                  }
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-4 font-bold text-white disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2
                      size={19}
                      className="animate-spin"
                    />

                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save
                      size={19}
                    />

                    {editingId
                      ? "حفظ التعديلات"
                      : "إضافة الباقة"}
                  </>
                )}
              </button>
            </div>
          </section>

          <section>
            {packages.length ===
            0 ? (
              <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-10 text-center">
                <GraduationCap
                  size={46}
                  className="mx-auto text-[#b88739]"
                />

                <h2 className="mt-4 text-xl font-bold">
                  لا توجد باقات بعد
                </h2>

                <p className="mt-2 text-sm leading-7 text-[#758397]">
                  أضيفي أول باقة وحددي سعرها ومزاياها لهذا البرنامج.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {packages.map(
                  (
                    item
                  ) => (
                    <article
                      key={
                        item.id
                      }
                      className={`rounded-3xl border bg-white p-5 shadow-sm ${
                        item.is_active
                          ? "border-[#eee3d3]"
                          : "border-gray-200 opacity-70"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-bold">
                              {
                                item.name
                              }
                            </h3>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                item.is_active
                                  ? "bg-green-50 text-green-700"
                                  : "bg-gray-100 text-gray-500"
                              }`}
                            >
                              {item.is_active
                                ? "مفعلة"
                                : "متوقفة"}
                            </span>

                            {Number(
                              item.price
                            ) ===
                              0 && (
                              <span className="rounded-full bg-[#fff2d8] px-3 py-1 text-xs font-bold text-[#a8752e]">
                                مجانية
                              </span>
                            )}
                          </div>

                          {item.description && (
                            <p className="mt-2 text-sm leading-6 text-[#758397]">
                              {
                                item.description
                              }
                            </p>
                          )}
                        </div>

                        <div className="text-left">
                          <p className="text-2xl font-bold text-[#102f4c]">
                            {formatPrice(
                              item.price
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 space-y-2">
                        <Feature
                          label="الشهادة"
                          enabled={
                            item.includes_certificate
                          }
                        />

                        <Feature
                          label="الحقيبة التدريبية"
                          enabled={
                            item.includes_materials
                          }
                        />

                        {item.includes_materials && (
                          <Feature
                            label="تحميل الحقيبة"
                            enabled={
                              item.materials_download_allowed
                            }
                          />
                        )}

                        <Feature
                          label={
                            item.includes_recordings &&
                            item.recordings_access_days
                              ? `التسجيلات — ${item.recordings_access_days} يوم`
                              : "التسجيلات"
                          }
                          enabled={
                            item.includes_recordings
                          }
                        />

                        {(item.extra_benefits || "")
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .map((line) => (
                            <Feature
                              key={line}
                              label={line}
                              enabled
                            />
                          ))}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#f0ebe3] pt-4">
                        <span className="text-xs text-[#8a96a5]">
                          ترتيب العرض:{" "}
                          {item.sort_order ??
                            "—"}
                        </span>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              startEdit(
                                item
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-[#ded5c7] px-3 py-2 text-sm font-bold"
                          >
                            <Edit3
                              size={15}
                            />

                            تعديل
                          </button>

                          <button
                            type="button"
                            disabled={
                              togglingId ===
                              item.id
                            }
                            onClick={() =>
                              togglePackage(
                                item
                              )
                            }
                            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${
                              item.is_active
                                ? "bg-red-50 text-red-700"
                                : "bg-green-50 text-green-700"
                            }`}
                          >
                            {togglingId ===
                            item.id ? (
                              <Loader2
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Power
                                size={15}
                              />
                            )}

                            {item.is_active
                              ? "إيقاف"
                              : "تفعيل"}
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">
        {label}
      </label>

      {children}
    </div>
  );
}

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (
    value: boolean
  ) => void;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        onChange(
          !checked
        )
      }
      className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-right transition ${
        checked
          ? "border-[#d6bd94] bg-[#fffaf2]"
          : "border-[#eee3d3] bg-white"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            checked
              ? "bg-[#f3e5cf] text-[#a8752e]"
              : "bg-[#f3f4f6] text-[#8a96a5]"
          }`}
        >
          {icon}
        </div>

        <div>
          <p className="font-bold">
            {title}
          </p>

          <p className="mt-1 text-xs leading-5 text-[#7c8898]">
            {description}
          </p>
        </div>
      </div>

      <span
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked
            ? "bg-[#b88739]"
            : "bg-[#d5d9df]"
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

function Feature({
  label,
  enabled,
}: {
  label: string;
  enabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-[#faf8f4] px-4 py-3">
      <span className="text-sm font-bold">
        {label}
      </span>

      <span
        className={`text-xs font-bold ${
          enabled
            ? "text-green-700"
            : "text-[#9aa3af]"
        }`}
      >
        {enabled
          ? "مشمولة"
          : "غير مشمولة"}
      </span>
    </div>
  );
}

function StatBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-[125px] rounded-2xl border border-[#eee3d3] bg-white px-4 py-3 shadow-sm">
      <p className="text-xs text-[#7c8898]">
        {label}
      </p>

      <p className="mt-1 text-xl font-bold">
        {value}
      </p>
    </div>
  );
}
