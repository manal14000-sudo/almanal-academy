"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  FileText,
  GraduationCap,
  ImageIcon,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Save,
  Upload,
  Users,
  Video,
} from "lucide-react";

type SaveStatus = "draft" | "published";

type TrainingType =
  | "live_remote"
  | "in_person"
  | "asynchronous";

type ProposedProgram = {
  id: string;
  program_code: string | null;
  title: string;
  description: string | null;
  category: string | null;
  proposed_training_type: TrainingType | null;
  proposed_duration_hours: number | null;
  proposed_price: number | null;
  voting_status: string;
  converted_course_id: string | null;
};

const MAX_IMAGE_SIZE =
  10 * 1024 * 1024;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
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

function safeImageName(
  originalName: string
) {
  const extension =
    originalName
      .split(".")
      .pop()
      ?.toLowerCase() ||
    "jpg";

  const unique =
    typeof crypto !==
      "undefined" &&
    crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`;

  return `course-cover-${unique}.${extension}`;
}

export default function NewCoursePage() {
  const router =
    useRouter();

  const [
    proposalId,
    setProposalId,
  ] = useState("");

  const [
    proposalCode,
    setProposalCode,
  ] = useState("");

  const [
    loadingProposal,
    setLoadingProposal,
  ] = useState(false);

  const [title, setTitle] =
    useState("");

  const [
    category,
    setCategory,
  ] =
    useState(
      "التطوير المهني"
    );

  const [
    shortDescription,
    setShortDescription,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    trainingType,
    setTrainingType,
  ] =
    useState<TrainingType>(
      "live_remote"
    );

  const [
    objectives,
    setObjectives,
  ] = useState("");

  const [
    targetAudience,
    setTargetAudience,
  ] = useState("");

  const [
    courseTopics,
    setCourseTopics,
  ] = useState("");

  const [
    trainingHours,
    setTrainingHours,
  ] = useState("");

  const [
    trainingDays,
    setTrainingDays,
  ] = useState("");

  const [
    scheduleNote,
    setScheduleNote,
  ] = useState("");

  const [guestTrainer, setGuestTrainer] = useState("");

  const [hasBag, setHasBag] = useState(false);


  const [price, setPrice] =
    useState("0");

  const [seats, setSeats] =
    useState("");

  const [
    providerName,
    setProviderName,
  ] = useState("");

  const [
    accreditationNumber,
    setAccreditationNumber,
  ] = useState("");

  const [
    startAt,
    setStartAt,
  ] = useState("");

  const [endAt, setEndAt] =
    useState("");

  const [
    meetingUrl,
    setMeetingUrl,
  ] = useState("");

  const [
    certificateEnabled,
    setCertificateEnabled,
  ] = useState(false);

  const [
    certificateIssuer,
    setCertificateIssuer,
  ] = useState("");

  const [
    certificateNotes,
    setCertificateNotes,
  ] = useState("");

  const [
    allowRecordings,
    setAllowRecordings,
  ] = useState(false);

  const [
    allowMaterials,
    setAllowMaterials,
  ] = useState(true);

  const [
    contactWhatsapp,
    setContactWhatsapp,
  ] = useState("");

  const [
    contactEmail,
    setContactEmail,
  ] = useState("");

  const [
    registrationOpen,
    setRegistrationOpen,
  ] = useState(true);

  const [
    isVisible,
    setIsVisible,
  ] = useState(true);

  const [
    imageFile,
    setImageFile,
  ] =
    useState<File | null>(
      null
    );

  const [
    imagePreview,
    setImagePreview,
  ] =
    useState<
      string | null
    >(null);

  const [
    saving,
    setSaving,
  ] =
    useState<
      SaveStatus | null
    >(null);

  const [error, setError] =
    useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  useEffect(() => {
    if (
      typeof window ===
      "undefined"
    ) {
      return;
    }

    const params =
      new URLSearchParams(
        window.location.search
      );

    const proposal =
      params.get(
        "proposal"
      );

    if (!proposal) {
      return;
    }

    setProposalId(
      proposal
    );

    loadProposal(
      proposal
    );
  }, []);

  async function loadProposal(
    id: string
  ) {
    setLoadingProposal(
      true
    );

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
        "تعذر تحميل البرنامج المقترح. يرجى تسجيل الدخول من جديد."
      );

      setLoadingProposal(
        false
      );

      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/proposed_training_programs?id=eq.${encodeURIComponent(
            id
          )}&select=id,program_code,title,description,category,proposed_training_type,proposed_duration_hours,proposed_price,voting_status,converted_course_id&limit=1`,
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

      if (
        !response.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات البرنامج المقترح."
        );
      }

      const data:
        ProposedProgram[] =
        await response.json();

      const program =
        data[0];

      if (!program) {
        throw new Error(
          "لم يتم العثور على البرنامج المقترح."
        );
      }

      if (
        program.converted_course_id
      ) {
        setError(
          "هذا البرنامج تم تحويله إلى دورة سابقًا."
        );

        return;
      }

      setProposalCode(
        program.program_code ||
          ""
      );

      setTitle(
        program.title ||
          ""
      );

      setCategory(
        program.category ||
          "التطوير المهني"
      );

      setShortDescription(
        program.description ||
          program.title ||
          ""
      );

      setDescription(
        program.description ||
          ""
      );

      setTrainingType(
        program.proposed_training_type ||
          "live_remote"
      );

      setTrainingHours(
        program.proposed_duration_hours !==
          null
          ? String(
              program.proposed_duration_hours
            )
          : ""
      );

      setPrice(
        program.proposed_price !==
          null
          ? String(
              program.proposed_price
            )
          : "0"
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل البرنامج المقترح."
      );
    } finally {
      setLoadingProposal(
        false
      );
    }
  }

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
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
      !allowedImageTypes.includes(
        file.type
      )
    ) {
      setImageFile(null);

      setError(
        "صورة الدورة يجب أن تكون JPG أو PNG أو WebP."
      );

      return;
    }

    if (
      file.size >
      MAX_IMAGE_SIZE
    ) {
      setImageFile(null);

      setError(
        "حجم صورة الدورة يجب ألا يتجاوز 10 MB."
      );

      return;
    }

    if (
      imagePreview
    ) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    const previewUrl =
      URL.createObjectURL(
        file
      );

    setImageFile(
      file
    );

    setImagePreview(
      previewUrl
    );
  }

  function removeImage() {
    if (
      imagePreview
    ) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    setImageFile(
      null
    );

    setImagePreview(
      null
    );
  }

  async function uploadCourseImage(
    file: File,
    userId: string,
    supabaseUrl: string,
    supabaseKey: string,
    accessToken: string
  ) {
    const fileName =
      safeImageName(
        file.name
      );

    const storagePath =
      `${userId}/${fileName}`;

    const response =
      await fetch(
        `${supabaseUrl}/storage/v1/object/course-images/${encodeStoragePath(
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
              file.type,

            "x-upsert":
              "false",
          },

          body: file,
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
          "تعذر رفع صورة الدورة."
      );
    }

    return {
      storagePath,

      publicUrl:
        `${supabaseUrl}/storage/v1/object/public/course-images/${encodeStoragePath(
          storagePath
        )}`,
    };
  }

  async function deleteUploadedImage(
    storagePath: string,
    supabaseUrl: string,
    supabaseKey: string,
    accessToken: string
  ) {
    try {
      await fetch(
        `${supabaseUrl}/storage/v1/object/course-images/${encodeStoragePath(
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
    } catch {
      // لا نوقف العملية إذا تعذر تنظيف الملف.
    }
  }

  async function saveCourse(
    status: SaveStatus
  ) {
    setError("");
    setSuccess("");

    if (
      !title.trim()
    ) {
      setError(
        "يرجى كتابة اسم الدورة."
      );

      return;
    }

    if (
      !shortDescription.trim()
    ) {
      setError(
        "يرجى كتابة وصف مختصر للدورة."
      );

      return;
    }

    const numericPrice =
      Number(
        price
      );

    if (
      Number.isNaN(
        numericPrice
      ) ||
      numericPrice < 0
    ) {
      setError(
        "قيمة رسوم الدورة غير صحيحة."
      );

      return;
    }

    const numericSeats =
      seats.trim() ===
      ""
        ? null
        : Number(
            seats
          );

    if (
      numericSeats !==
        null &&
      (
        Number.isNaN(
          numericSeats
        ) ||
        numericSeats <=
          0
      )
    ) {
      setError(
        "عدد المقاعد يجب أن يكون أكبر من صفر."
      );

      return;
    }

    const numericHours =
      trainingHours.trim() ===
      ""
        ? null
        : Number(
            trainingHours
          );

    if (
      numericHours !==
        null &&
      (
        Number.isNaN(
          numericHours
        ) ||
        numericHours <=
          0
      )
    ) {
      setError(
        "عدد الساعات التدريبية يجب أن يكون أكبر من صفر."
      );

      return;
    }

    const numericDays =
      trainingDays.trim() ===
      ""
        ? null
        : Number(
            trainingDays
          );

    if (
      numericDays !==
        null &&
      (
        Number.isNaN(
          numericDays
        ) ||
        numericDays <=
          0 ||
        !Number.isInteger(
          numericDays
        )
      )
    ) {
      setError(
        "عدد أيام التدريب يجب أن يكون رقمًا صحيحًا أكبر من صفر."
      );

      return;
    }

    if (
      startAt &&
      endAt &&
      new Date(
        endAt
      ).getTime() <=
        new Date(
          startAt
        ).getTime()
    ) {
      setError(
        "نهاية الدورة يجب أن تكون بعد بداية الدورة."
      );

      return;
    }

    if (
      certificateEnabled &&
      !certificateIssuer.trim()
    ) {
      setError(
        "يرجى كتابة جهة إصدار الشهادة أو إلغاء خيار الشهادة."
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
      !supabaseKey
    ) {
      setError(
        "إعدادات Supabase غير مكتملة."
      );

      return;
    }

    if (
      !accessToken
    ) {
      setError(
        "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى."
      );

      return;
    }

    setSaving(
      status
    );

    let uploadedStoragePath:
      | string
      | null =
      null;

    let courseCreated =
      false;

    try {
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            method:
              "GET",

            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,
            },
          }
        );

      if (
        !userResponse.ok
      ) {
        throw new Error(
          "تعذر التحقق من جلسة تسجيل الدخول."
        );
      }

      const user =
        await userResponse.json();

      let imageUrl:
        | string
        | null =
        null;

      if (
        imageFile
      ) {
        const uploaded =
          await uploadCourseImage(
            imageFile,
            user.id,
            supabaseUrl,
            supabaseKey,
            accessToken
          );

        uploadedStoragePath =
          uploaded.storagePath;

        imageUrl =
          uploaded.publicUrl;
      }

      const payload = {
        title:
          title.trim(),

        category:
          category.trim() ||
          null,

        short_description:
          shortDescription.trim(),

        description:
          description.trim() ||
          null,

        training_type:
          trainingType,

        price:
          numericPrice,

        seats:
          numericSeats,

        image_url:
          imageUrl,

        provider_name:
          providerName.trim() ||
          null,

        accreditation_number:
          accreditationNumber.trim() ||
          null,

        objectives:
          objectives.trim() ||
          null,

        target_audience:
          targetAudience.trim() ||
          null,

        course_topics:
          courseTopics.trim() ||
          null,

        training_hours:
          numericHours,

        training_days:
          numericDays,

        schedule_note:
          scheduleNote.trim() ||
          null,

        guest_trainer_name:
          guestTrainer.trim() ||
          null,

        has_training_bag:
          hasBag,

        meeting_url:
          meetingUrl.trim() ||
          null,

        certificate_enabled:
          certificateEnabled,

        certificate_issuer:
          certificateEnabled
            ? certificateIssuer.trim() ||
              null
            : null,

        certificate_notes:
          certificateEnabled
            ? certificateNotes.trim() ||
              null
            : null,

        allow_recordings:
          allowRecordings,

        allow_materials:
          allowMaterials,

        contact_whatsapp:
          contactWhatsapp.trim() ||
          null,

        contact_email:
          contactEmail.trim() ||
          null,

        registration_open:
          registrationOpen,

        is_visible:
          isVisible,

        status,

        start_at:
          startAt
            ? new Date(
                startAt
              ).toISOString()
            : null,

        end_at:
          endAt
            ? new Date(
                endAt
              ).toISOString()
            : null,

        created_by:
          user.id,
      };

      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses`,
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
              () =>
                null
            );

        throw new Error(
          result?.message ||
            "حدث خطأ أثناء حفظ الدورة."
        );
      }

      const createdCourses =
        await response.json();

      const createdCourse =
        createdCourses?.[0];

      if (
        !createdCourse?.id
      ) {
        throw new Error(
          "تم الحفظ ولكن تعذر تحديد رقم الدورة."
        );
      }

      courseCreated =
        true;

      if (
        proposalId
      ) {
        const proposalResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/proposed_training_programs?id=eq.${encodeURIComponent(
              proposalId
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
                  {
                    converted_course_id:
                      createdCourse.id,

                    voting_status:
                      "converted_to_course",

                    is_visible:
                      false,
                  }
                ),
            }
          );

        if (
          !proposalResponse.ok
        ) {
          const result =
            await proposalResponse
              .json()
              .catch(
                () =>
                  null
              );

          throw new Error(
            result?.message ||
              "تم إنشاء الدورة، لكن تعذر ربطها بالبرنامج المقترح."
          );
        }
      }

      setSuccess(
        proposalId
          ? "تم إنشاء الدورة وربطها بالبرنامج المقترح بنجاح."
          : status ===
              "published"
            ? "تم إنشاء ونشر الدورة بنجاح."
            : "تم حفظ الدورة كمسودة بنجاح."
      );

      window.setTimeout(
        () => {
          router.push(
            `/trainer/courses/${createdCourse.id}`
          );
        },
        900
      );
    } catch (err) {
      if (
        uploadedStoragePath &&
        !courseCreated
      ) {
        await deleteUploadedImage(
          uploadedStoragePath,
          supabaseUrl,
          supabaseKey,
          accessToken
        );
      }

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ الدورة."
      );
    } finally {
      setSaving(
        null
      );
    }
  }

  if (
    loadingProposal
  ) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef] text-[#102f4c]"
      >
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل بيانات البرنامج المقترح...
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
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mb-8">
          <Link
            href={
              proposalId
                ? "/trainer/proposed-programs"
                : "/trainer/courses"
            }
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight
              size={16}
            />

            {proposalId
              ? "العودة إلى البرامج المقترحة"
              : "العودة إلى الدورات"}
          </Link>

          <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
            {proposalId
              ? "تحويل برنامج مقترح إلى دورة"
              : "إنشاء دورة تدريبية جديدة"}
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
            {proposalId
              ? "تم نقل البيانات الأساسية من البرنامج المقترح، ويمكنك إكمال بقية بيانات الدورة قبل الحفظ."
              : "أدخلي بيانات الدورة التدريبية، ويمكنك حفظها كمسودة قبل نشرها."}
          </p>

          {proposalCode && (
            <div className="mt-4 inline-flex rounded-full border border-[#e2c999] bg-[#fff8eb] px-4 py-2 text-sm font-bold text-[#9a6b27]">
              رقم البرنامج:{" "}
              {
                proposalCode
              }
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-800">
            <CheckCircle2
              size={19}
            />

            {success}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <aside className="space-y-6">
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
                    src={
                      imagePreview
                    }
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
                      JPG أو PNG أو WebP
                    </p>
                  </div>
                )}
              </div>

              <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 text-sm font-bold text-[#a8752e]">
                <Upload
                  size={17}
                />

                {imageFile
                  ? "تغيير الصورة"
                  : "اختيار صورة"}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={
                    handleImageChange
                  }
                  className="hidden"
                />
              </label>

              {imageFile && (
                <button
                  type="button"
                  onClick={
                    removeImage
                  }
                  className="mt-3 w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600"
                >
                  إزالة الصورة
                </button>
              )}
            </section>

            <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-5 text-lg font-bold">
                حالة الدورة
              </h2>

              <div className="space-y-5">
                <CheckboxRow
                  title="متاحة للتسجيل"
                  description="يسمح للمتدربين بالتسجيل"
                  checked={
                    registrationOpen
                  }
                  onChange={
                    setRegistrationOpen
                  }
                />

                <CheckboxRow
                  title="إظهار في الموقع"
                  description="تظهر ضمن الدورات المتاحة"
                  checked={
                    isVisible
                  }
                  onChange={
                    setIsVisible
                  }
                />

                <CheckboxRow
                  title="تشمل شهادة"
                  description="هذه الدورة مؤهلة لشهادة"
                  checked={
                    certificateEnabled
                  }
                  onChange={
                    setCertificateEnabled
                  }
                />

                <CheckboxRow
                  title="تشمل مواد تدريبية"
                  description="يمكن إتاحة ملفات وحقيبة للمتدربين"
                  checked={
                    allowMaterials
                  }
                  onChange={
                    setAllowMaterials
                  }
                />

                <CheckboxRow
                  title="تشمل تسجيلات"
                  description="يمكن إتاحة تسجيلات اللقاءات"
                  checked={
                    allowRecordings
                  }
                  onChange={
                    setAllowRecordings
                  }
                />
              </div>
            </section>

            <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 text-lg font-bold">
                حفظ الدورة
              </h2>

              <div className="space-y-3">
                <button
                  type="button"
                  disabled={
                    saving !==
                    null
                  }
                  onClick={() =>
                    saveCourse(
                      "draft"
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a] disabled:opacity-60"
                >
                  {saving ===
                  "draft" ? (
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <Save
                      size={18}
                    />
                  )}

                  حفظ كمسودة
                </button>

                <button
                  type="button"
                  disabled={
                    saving !==
                    null
                  }
                  onClick={() =>
                    saveCourse(
                      "published"
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 font-bold text-white disabled:opacity-60"
                >
                  {saving ===
                  "published" ? (
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <CheckCircle2
                      size={18}
                    />
                  )}

                  نشر الدورة
                </button>
              </div>
            </section>
          </aside>

          <section className="space-y-6">
            <CourseSection
              icon={
                <BookOpen
                  size={21}
                />
              }
              title="البيانات الأساسية"
              description="المعلومات الرئيسية التي ستظهر للمتدربين"
            >
              <div className="grid gap-5 md:grid-cols-2">
                <FieldGroup
                  label="اسم الدورة"
                  required
                >
                  <input
                    value={
                      title
                    }
                    onChange={(
                      event
                    ) =>
                      setTitle(
                        event.target
                          .value
                      )
                    }
                    className="input-style"
                    placeholder="مثال: تطبيقات الذكاء الاصطناعي في التعليم"
                  />
                </FieldGroup>

                <FieldGroup label="التصنيف">
                  <select
                    value={
                      category
                    }
                    onChange={(
                      event
                    ) =>
                      setCategory(
                        event.target
                          .value
                      )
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
                    value={
                      shortDescription
                    }
                    onChange={(
                      event
                    ) =>
                      setShortDescription(
                        event.target
                          .value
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
                    rows={6}
                    className="input-style resize-none"
                    placeholder="تفاصيل الدورة ومحتواها وطريقة تقديمها..."
                  />
                </FieldGroup>
              </div>
            </CourseSection>

            <CourseSection
              icon={
                <FileText
                  size={21}
                />
              }
              title="تفاصيل البرنامج"
              description="الأهداف والفئة المستهدفة ومحاور الدورة"
            >
              <div className="grid gap-5 lg:grid-cols-2">
                <FieldGroup label="أهداف الدورة">
                  <textarea
                    value={
                      objectives
                    }
                    onChange={(
                      event
                    ) =>
                      setObjectives(
                        event.target
                          .value
                      )
                    }
                    rows={6}
                    className="input-style resize-none"
                    placeholder="اكتبي أهداف الدورة..."
                  />
                </FieldGroup>

                <FieldGroup label="الفئة المستهدفة">
                  <textarea
                    value={
                      targetAudience
                    }
                    onChange={(
                      event
                    ) =>
                      setTargetAudience(
                        event.target
                          .value
                      )
                    }
                    rows={6}
                    className="input-style resize-none"
                    placeholder="مثال: المعلمون، المدربون، المشرفون..."
                  />
                </FieldGroup>
              </div>

              <div className="mt-5">
                <FieldGroup label="محاور الدورة">
                  <textarea
                    value={
                      courseTopics
                    }
                    onChange={(
                      event
                    ) =>
                      setCourseTopics(
                        event.target
                          .value
                      )
                    }
                    rows={7}
                    className="input-style resize-none"
                    placeholder="اكتبي محاور الدورة..."
                  />
                </FieldGroup>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <FieldGroup label="عدد الساعات التدريبية">
                  <div className="relative">
                    <Clock3
                      size={17}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b88739]"
                    />

                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={
                        trainingHours
                      }
                      onChange={(
                        event
                      ) =>
                        setTrainingHours(
                          event.target
                            .value
                        )
                      }
                      className="input-style pr-11"
                      placeholder="مثال: 12"
                    />
                  </div>
                </FieldGroup>

                <FieldGroup label="عدد أيام التدريب">
                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b88739]"
                    />

                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={
                        trainingDays
                      }
                      onChange={(
                        event
                      ) =>
                        setTrainingDays(
                          event.target
                            .value
                        )
                      }
                      className="input-style pr-11"
                      placeholder="مثال: 3"
                    />
                  </div>
                </FieldGroup>

                <FieldGroup label="أيام إقامة البرنامج (تظهر للمتدربة)">
                  <input
                    value={scheduleNote}
                    onChange={(event) =>
                      setScheduleNote(event.target.value)
                    }
                    placeholder="مثال: الأحد والاثنين والثلاثاء من كل أسبوع"
                    className="input-style"
                  />
                </FieldGroup>

                <FieldGroup label="مدرب ضيف أو مشارك (اختياري، يظهر في تقييم الدورة)">
                  <input
                    value={guestTrainer}
                    onChange={(event) =>
                      setGuestTrainer(event.target.value)
                    }
                    placeholder="اتركيه فارغًا إذا كنتِ المدربة"
                    className="input-style"
                  />
                </FieldGroup>

                <label className="flex items-center gap-3 rounded-xl border border-[#eadfce] bg-[#faf8f4] px-4 py-3 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={hasBag}
                    onChange={(event) => setHasBag(event.target.checked)}
                    className="h-4 w-4"
                  />
                  يوجد حقيبة تدريبية لهذه الدورة (يظهر قسمها في التقييم)
                </label>
              </div>
            </CourseSection>

            <CourseSection
              icon={
                <Building2
                  size={21}
                />
              }
              title="الجهة التدريبية"
              description="بيانات المعهد أو المركز المرتبط بالدورة"
            >
              <div className="grid gap-5 md:grid-cols-2">
                <FieldGroup label="اسم المعهد أو المركز">
                  <input
                    value={
                      providerName
                    }
                    onChange={(
                      event
                    ) =>
                      setProviderName(
                        event.target
                          .value
                      )
                    }
                    className="input-style"
                    placeholder="مثال: معهد التدريب..."
                  />
                </FieldGroup>

                <FieldGroup label="رقم اعتماد الدورة أو البرنامج">
                  <input
                    value={
                      accreditationNumber
                    }
                    onChange={(
                      event
                    ) =>
                      setAccreditationNumber(
                        event.target
                          .value
                      )
                    }
                    className="input-style"
                    placeholder="اختياري"
                  />
                </FieldGroup>
              </div>
            </CourseSection>

            <CourseSection
              icon={
                <GraduationCap
                  size={21}
                />
              }
              title="نوع التدريب"
              description="اختاري طريقة تقديم الدورة"
            >
              <div className="grid gap-4 md:grid-cols-3">
                <TrainingOption
                  title="عن بُعد مباشر"
                  description="لقاءات مباشرة عبر الإنترنت"
                  selected={
                    trainingType ===
                    "live_remote"
                  }
                  onClick={() =>
                    setTrainingType(
                      "live_remote"
                    )
                  }
                />

                <TrainingOption
                  title="حضوري مباشر"
                  description="تدريب حضوري في مقر"
                  selected={
                    trainingType ===
                    "in_person"
                  }
                  onClick={() =>
                    setTrainingType(
                      "in_person"
                    )
                  }
                />

                <TrainingOption
                  title="غير متزامن"
                  description="محتوى مسجل متاح للمتدرب"
                  selected={
                    trainingType ===
                    "asynchronous"
                  }
                  onClick={() =>
                    setTrainingType(
                      "asynchronous"
                    )
                  }
                />
              </div>
            </CourseSection>

            <CourseSection
              icon={
                <DollarSign
                  size={21}
                />
              }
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
                      value={
                        price
                      }
                      onChange={(
                        event
                      ) =>
                        setPrice(
                          event.target
                            .value
                        )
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
                      value={
                        seats
                      }
                      onChange={(
                        event
                      ) =>
                        setSeats(
                          event.target
                            .value
                        )
                      }
                      className="input-style pr-11"
                      placeholder="اتركيه فارغًا إذا كان العدد مفتوحًا"
                    />
                  </div>
                </FieldGroup>
              </div>
            </CourseSection>

            <CourseSection
              icon={
                <CalendarDays
                  size={21}
                />
              }
              title="موعد الدورة"
              description="يمكن ترك المواعيد فارغة وإضافتها لاحقًا"
            >
              <div className="grid gap-5 md:grid-cols-2">
                <FieldGroup label="بداية الدورة">
                  <input
                    type="datetime-local"
                    value={
                      startAt
                    }
                    onChange={(
                      event
                    ) =>
                      setStartAt(
                        event.target
                          .value
                      )
                    }
                    className="input-style"
                  />
                </FieldGroup>

                <FieldGroup label="نهاية الدورة">
                  <input
                    type="datetime-local"
                    value={
                      endAt
                    }
                    onChange={(
                      event
                    ) =>
                      setEndAt(
                        event.target
                          .value
                      )
                    }
                    className="input-style"
                  />
                </FieldGroup>
              </div>
            </CourseSection>

            <CourseSection
              icon={
                <Video
                  size={21}
                />
              }
              title="رابط اللقاء"
              description="يمكن وضع رابط أساسي للدورة وإضافة رابط مستقل لكل لقاء لاحقًا"
            >
              <FieldGroup label="رابط Zoom / Teams / القاعة">
                <div className="relative">
                  <Link2
                    size={17}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b88739]"
                  />

                  <input
                    type="url"
                    value={
                      meetingUrl
                    }
                    onChange={(
                      event
                    ) =>
                      setMeetingUrl(
                        event.target
                          .value
                      )
                    }
                    className="input-style pr-11"
                    placeholder="https://..."
                  />
                </div>
              </FieldGroup>
            </CourseSection>

            <CourseSection
              icon={
                <GraduationCap
                  size={21}
                />
              }
              title="بيانات الشهادة"
              description="الشهادة تصدر من الجهة التدريبية المرتبطة بالدورة"
            >
              {!certificateEnabled ? (
                <div className="rounded-2xl bg-[#faf8f4] p-5 text-sm leading-7 text-[#6f7e8f]">
                  خيار الشهادة غير مفعل حاليًا. يمكنك تفعيله من بطاقة «حالة الدورة».
                </div>
              ) : (
                <>
                  <FieldGroup
                    label="جهة إصدار الشهادة"
                    required
                  >
                    <input
                      value={
                        certificateIssuer
                      }
                      onChange={(
                        event
                      ) =>
                        setCertificateIssuer(
                          event.target
                            .value
                        )
                      }
                      className="input-style"
                      placeholder="مثال: معهد ..."
                    />
                  </FieldGroup>

                  <div className="mt-5">
                    <FieldGroup label="ملاحظات الشهادة">
                      <textarea
                        value={
                          certificateNotes
                        }
                        onChange={(
                          event
                        ) =>
                          setCertificateNotes(
                            event.target
                              .value
                          )
                        }
                        rows={4}
                        className="input-style resize-none"
                        placeholder="مثال: تصدر الشهادة بعد استيفاء الحضور..."
                      />
                    </FieldGroup>
                  </div>
                </>
              )}
            </CourseSection>

            <CourseSection
              icon={
                <MessageCircle
                  size={21}
                />
              }
              title="التواصل والاستفسارات"
              description="بيانات تواصل خاصة بهذه الدورة، ويمكن تركها فارغة لاستخدام بيانات الأكاديمية العامة"
            >
              <div className="grid gap-5 md:grid-cols-2">
                <FieldGroup label="رقم واتساب الدورة">
                  <div className="relative">
                    <MessageCircle
                      size={17}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b88739]"
                    />

                    <input
                      type="tel"
                      value={
                        contactWhatsapp
                      }
                      onChange={(
                        event
                      ) =>
                        setContactWhatsapp(
                          event.target
                            .value
                        )
                      }
                      className="input-style pr-11"
                      placeholder="9665XXXXXXXX"
                    />
                  </div>
                </FieldGroup>

                <FieldGroup label="البريد الإلكتروني للدورة">
                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b88739]"
                    />

                    <input
                      type="email"
                      value={
                        contactEmail
                      }
                      onChange={(
                        event
                      ) =>
                        setContactEmail(
                          event.target
                            .value
                        )
                      }
                      className="input-style pr-11"
                      placeholder="example@email.com"
                    />
                  </div>
                </FieldGroup>
              </div>
            </CourseSection>
          </section>
        </div>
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
          <span className="mr-1 text-red-500">
            *
          </span>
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
  onChange: (
    value: boolean
  ) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={
          checked
        }
        onChange={(
          event
        ) =>
          onChange(
            event.target
              .checked
          )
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
      onClick={
        onClick
      }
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
