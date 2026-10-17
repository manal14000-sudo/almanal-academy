"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  GraduationCap,
  ImageIcon,
  Loader2,
  Save,
  Upload,
  Users,
} from "lucide-react";

type SaveStatus = "draft" | "published";

function getAccessToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

export default function NewCoursePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("التطوير المهني");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");

  const [trainingType, setTrainingType] =
    useState("live_remote");

  const [price, setPrice] = useState("0");
  const [seats, setSeats] = useState("");

  const [providerName, setProviderName] = useState("");
  const [accreditationNumber, setAccreditationNumber] =
    useState("");

  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  const [certificateEnabled, setCertificateEnabled] =
    useState(false);
  const [registrationOpen, setRegistrationOpen] =
    useState(true);
  const [isVisible, setIsVisible] = useState(true);

  const [imagePreview, setImagePreview] = useState<
    string | null
  >(null);

  const [saving, setSaving] =
    useState<SaveStatus | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("يرجى اختيار صورة صحيحة.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setError("");
  }

  async function saveCourse(
    event: FormEvent,
    status: SaveStatus
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("يرجى كتابة اسم الدورة.");
      return;
    }

    if (!shortDescription.trim()) {
      setError("يرجى كتابة وصف مختصر للدورة.");
      return;
    }

    const numericPrice = Number(price);

    if (
      Number.isNaN(numericPrice) ||
      numericPrice < 0
    ) {
      setError("قيمة رسوم الدورة غير صحيحة.");
      return;
    }

    const numericSeats =
      seats.trim() === "" ? null : Number(seats);

    if (
      numericSeats !== null &&
      (Number.isNaN(numericSeats) ||
        numericSeats <= 0)
    ) {
      setError("عدد المقاعد يجب أن يكون أكبر من صفر.");
      return;
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      setError("إعدادات Supabase غير مكتملة.");
      return;
    }

    const accessToken = getAccessToken();

    if (!accessToken) {
      setError(
        "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى."
      );

      return;
    }

    try {
      setSaving(status);

      /*
        نحصل أولًا على حساب المستخدم الحالي
        حتى نحفظ created_by داخل الدورة.
      */
      const userResponse = await fetch(
        `${supabaseUrl}/auth/v1/user`,
        {
          method: "GET",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!userResponse.ok) {
        throw new Error(
          "تعذر التحقق من جلسة تسجيل الدخول."
        );
      }

      const user = await userResponse.json();

      const payload = {
        title: title.trim(),
        category: category.trim() || null,
        short_description:
          shortDescription.trim(),
        description:
          description.trim() || null,

        training_type: trainingType,

        price: numericPrice,
        seats: numericSeats,

        /*
          سنربط رفع الصورة الحقيقي بـ Supabase Storage
          في الخطوة القادمة.
        */
        image_url: null,

        provider_name:
          providerName.trim() || null,

        accreditation_number:
          accreditationNumber.trim() || null,

        certificate_enabled:
          certificateEnabled,

        registration_open:
          registrationOpen,

        is_visible: isVisible,

        status,

        start_at: startAt
          ? new Date(startAt).toISOString()
          : null,

        end_at: endAt
          ? new Date(endAt).toISOString()
          : null,

        created_by: user.id,
      };

      const response = await fetch(
        `${supabaseUrl}/rest/v1/courses`,
        {
          method: "POST",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        let message =
          "حدث خطأ أثناء حفظ الدورة.";

        try {
          const result = await response.json();

          if (result?.message) {
            message = result.message;
          }
        } catch {}

        throw new Error(message);
      }

      setSuccess(
        status === "published"
          ? "تم إنشاء ونشر الدورة بنجاح."
          : "تم حفظ الدورة كمسودة بنجاح."
      );

      window.setTimeout(() => {
        router.push("/trainer/courses");
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ الدورة."
      );
    } finally {
      setSaving(null);
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-8">
          <Link
            href="/trainer/courses"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight size={16} />
            العودة إلى الدورات
          </Link>

          <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
            إنشاء دورة تدريبية جديدة
          </h1>

          <p className="mt-2 text-sm leading-7 text-[#758397] sm:text-base">
            أدخلي بيانات الدورة التدريبية، ويمكنك حفظها
            كمسودة قبل نشرها.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-[#f1caca] bg-[#fdecec] px-5 py-4 text-sm font-bold text-[#b94a4a]">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-[#cfe7d7] bg-[#eaf6ef] px-5 py-4 text-sm font-bold text-[#3d875f]">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <form
          onSubmit={(event) =>
            saveCourse(event, "draft")
          }
        >
          <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
            {/* الجانب */}
            <aside className="space-y-6">
              {/* صورة الدورة */}
              <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-2">
                  <ImageIcon
                    size={20}
                    className="text-[#b88739]"
                  />

                  <h2 className="text-lg font-bold">
                    صورة الدورة
                  </h2>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-dashed border-[#ddccb5] bg-[#fcfaf6]">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="صورة الدورة"
                      className="aspect-video w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-video flex-col items-center justify-center px-4 text-center">
                      <ImageIcon
                        size={40}
                        className="text-[#b88739]"
                      />

                      <p className="mt-3 font-bold">
                        رفع صورة الدورة
                      </p>

                      <p className="mt-1 text-xs text-[#8a96a5]">
                        PNG أو JPG
                      </p>
                    </div>
                  )}
                </div>

                <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 text-sm font-bold text-[#a8752e]">
                  <Upload size={17} />
                  اختيار صورة

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                <p className="mt-3 text-xs leading-6 text-[#8a96a5]">
                  حاليًا تظهر الصورة كمعاينة فقط. سنربط رفع
                  الصورة إلى Supabase Storage في الخطوة
                  التالية.
                </p>
              </section>

              {/* حالة الدورة */}
              <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
                <h2 className="mb-5 text-lg font-bold">
                  حالة الدورة
                </h2>

                <div className="space-y-5">
                  <CheckboxRow
                    title="متاحة للتسجيل"
                    description="يسمح للمتدربين بالتسجيل"
                    checked={registrationOpen}
                    onChange={setRegistrationOpen}
                  />

                  <CheckboxRow
                    title="إظهار في الموقع"
                    description="تظهر ضمن الدورات المتاحة"
                    checked={isVisible}
                    onChange={setIsVisible}
                  />

                  <CheckboxRow
                    title="تشمل شهادة"
                    description="هذه الدورة مؤهلة لشهادة"
                    checked={certificateEnabled}
                    onChange={setCertificateEnabled}
                  />
                </div>
              </section>

              {/* الحفظ */}
              <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
                <h2 className="mb-4 text-lg font-bold">
                  حفظ الدورة
                </h2>

                <div className="space-y-3">
                  <button
                    type="submit"
                    disabled={saving !== null}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a] disabled:opacity-60"
                  >
                    {saving === "draft" ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={18} />
                    )}

                    حفظ كمسودة
                  </button>

                  <button
                    type="button"
                    disabled={saving !== null}
                    onClick={(event) =>
                      saveCourse(
                        event as unknown as FormEvent,
                        "published"
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 font-bold text-white disabled:opacity-60"
                  >
                    {saving === "published" ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}

                    نشر الدورة
                  </button>
                </div>
              </section>
            </aside>

            {/* المحتوى الرئيسي */}
            <section className="space-y-6">
              {/* البيانات الأساسية */}
              <CourseSection
                icon={<BookOpen size={21} />}
                title="البيانات الأساسية"
                description="المعلومات الرئيسية التي ستظهر للمتدربين"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <FieldGroup label="اسم الدورة" required>
                    <input
                      value={title}
                      onChange={(event) =>
                        setTitle(event.target.value)
                      }
                      className="input-style"
                      placeholder="مثال: تطبيقات الذكاء الاصطناعي في التعليم"
                    />
                  </FieldGroup>

                  <FieldGroup label="التصنيف">
                    <select
                      value={category}
                      onChange={(event) =>
                        setCategory(event.target.value)
                      }
                      className="input-style"
                    >
                      <option value="التطوير المهني">
                        التطوير المهني
                      </option>
                      <option value="تقنيات التعليم">
                        تقنيات التعليم
                      </option>
                      <option value="الذكاء الاصطناعي">
                        الذكاء الاصطناعي
                      </option>
                      <option value="التدريب">
                        التدريب
                      </option>
                      <option value="التصميم">
                        التصميم
                      </option>
                      <option value="أخرى">
                        أخرى
                      </option>
                    </select>
                  </FieldGroup>
                </div>

                <div className="mt-5">
                  <FieldGroup
                    label="وصف مختصر للدورة"
                    required
                  >
                    <textarea
                      value={shortDescription}
                      onChange={(event) =>
                        setShortDescription(
                          event.target.value
                        )
                      }
                      rows={3}
                      className="input-style resize-none"
                      placeholder="اكتبي وصفًا مختصرًا يظهر في بطاقة الدورة..."
                    />
                  </FieldGroup>
                </div>

                <div className="mt-5">
                  <FieldGroup label="الوصف التفصيلي">
                    <textarea
                      value={description}
                      onChange={(event) =>
                        setDescription(event.target.value)
                      }
                      rows={6}
                      className="input-style resize-none"
                      placeholder="تفاصيل الدورة ومحاورها والفئة المستهدفة..."
                    />
                  </FieldGroup>
                </div>
              </CourseSection>

              {/* الجهة التدريبية */}
              <CourseSection
                icon={<Building2 size={21} />}
                title="الجهة التدريبية"
                description="بيانات المعهد أو المركز المرتبط بالدورة"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <FieldGroup label="اسم المعهد أو المركز">
                    <input
                      value={providerName}
                      onChange={(event) =>
                        setProviderName(
                          event.target.value
                        )
                      }
                      className="input-style"
                      placeholder="مثال: معهد التدريب..."
                    />
                  </FieldGroup>

                  <FieldGroup label="رقم اعتماد الدورة أو البرنامج">
                    <input
                      value={accreditationNumber}
                      onChange={(event) =>
                        setAccreditationNumber(
                          event.target.value
                        )
                      }
                      className="input-style"
                      placeholder="اختياري"
                    />
                  </FieldGroup>
                </div>
              </CourseSection>

              {/* نوع التدريب */}
              <CourseSection
                icon={<GraduationCap size={21} />}
                title="نوع التدريب"
                description="اختاري طريقة تقديم الدورة"
              >
                <div className="grid gap-4 md:grid-cols-3">
                  <TrainingOption
                    title="عن بُعد مباشر"
                    description="لقاءات مباشرة عبر الإنترنت"
                    selected={
                      trainingType === "live_remote"
                    }
                    onClick={() =>
                      setTrainingType("live_remote")
                    }
                  />

                  <TrainingOption
                    title="حضوري مباشر"
                    description="تدريب حضوري في مقر"
                    selected={
                      trainingType === "in_person"
                    }
                    onClick={() =>
                      setTrainingType("in_person")
                    }
                  />

                  <TrainingOption
                    title="غير متزامن"
                    description="محتوى مسجل متاح للمتدرب"
                    selected={
                      trainingType === "asynchronous"
                    }
                    onClick={() =>
                      setTrainingType("asynchronous")
                    }
                  />
                </div>
              </CourseSection>

              {/* الرسوم والمقاعد */}
              <CourseSection
                icon={<DollarSign size={21} />}
                title="الرسوم والمقاعد"
                description="تحديد قيمة الدورة والطاقة الاستيعابية"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <FieldGroup label="رسوم الدورة">
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={price}
                        onChange={(event) =>
                          setPrice(event.target.value)
                        }
                        className="input-style pl-16"
                      />

                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#7c8898]">
                        ر.س
                      </span>
                    </div>
                  </FieldGroup>

                  <FieldGroup label="عدد المقاعد">
                    <div className="relative">
                      <Users
                        size={17}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b88739]"
                      />

                      <input
                        type="number"
                        min="1"
                        value={seats}
                        onChange={(event) =>
                          setSeats(event.target.value)
                        }
                        className="input-style pr-11"
                        placeholder="اتركيه فارغًا إذا كان العدد مفتوحًا"
                      />
                    </div>
                  </FieldGroup>
                </div>
              </CourseSection>

              {/* الجدول */}
              <CourseSection
                icon={<CalendarDays size={21} />}
                title="موعد الدورة"
                description="يمكن ترك المواعيد فارغة وإضافتها لاحقًا"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <FieldGroup label="بداية الدورة">
                    <div className="relative">
                      <CalendarDays
                        size={17}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b88739]"
                      />

                      <input
                        type="datetime-local"
                        value={startAt}
                        onChange={(event) =>
                          setStartAt(event.target.value)
                        }
                        className="input-style pr-11"
                      />
                    </div>
                  </FieldGroup>

                  <FieldGroup label="نهاية الدورة">
                    <div className="relative">
                      <Clock3
                        size={17}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b88739]"
                      />

                      <input
                        type="datetime-local"
                        value={endAt}
                        onChange={(event) =>
                          setEndAt(event.target.value)
                        }
                        className="input-style pr-11"
                      />
                    </div>
                  </FieldGroup>
                </div>
              </CourseSection>
            </section>
          </div>
        </form>
      </div>
    </main>
  );
}

function CourseSection({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-7">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>

        <div>
          <h2 className="text-lg font-bold sm:text-xl">
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-[#7c8898]">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

function FieldGroup({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">
        {label}

        {required && (
          <span className="mr-1 text-red-500">*</span>
        )}
      </label>

      {children}
    </div>
  );
}

function CheckboxRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) =>
          onChange(event.target.checked)
        }
        className="mt-1 h-4 w-4 accent-[#102f4c]"
      />

      <span>
        <span className="block text-sm font-bold">
          {title}
        </span>

        <span className="mt-1 block text-xs leading-5 text-[#8a96a5]">
          {description}
        </span>
      </span>
    </label>
  );
}

function TrainingOption({
  title,
  description,
  selected,
  onClick,
}: {
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-right transition ${
        selected
          ? "border-[#b88739] bg-[#fffaf2]"
          : "border-[#eee3d3] bg-[#faf8f4]"
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`h-4 w-4 rounded-full border-4 ${
            selected
              ? "border-[#b88739]"
              : "border-[#c9c0b5]"
          }`}
        />

        <span className="font-bold">
          {title}
        </span>
      </div>

      <p className="mt-2 text-xs leading-6 text-[#7c8898]">
        {description}
      </p>
    </button>
  );
}
