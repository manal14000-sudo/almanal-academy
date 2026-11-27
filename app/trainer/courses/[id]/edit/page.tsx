"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  useParams,
  useRouter,
} from "next/navigation";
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
  Trash2,
  Upload,
  Users,
  Video,
} from "lucide-react";

type CourseStatus =
  | "draft"
  | "published"
  | "archived";

type TrainingType =
  | "live_remote"
  | "in_person"
  | "asynchronous";

type Course = {
  id: string;
  title: string;
  category: string | null;
  short_description: string | null;
  description: string | null;

  training_type: TrainingType;

  price: number;
  seats: number | null;

  image_url: string | null;

  provider_name: string | null;
  accreditation_number: string | null;

  objectives: string | null;
  target_audience: string | null;
  course_topics: string | null;

  training_hours: number | null;
  training_days: number | null;
  schedule_note: string | null;
  guest_trainer_name?: string | null;
  has_training_bag?: boolean | null;

  meeting_url: string | null;

  certificate_enabled: boolean;
  certificate_issuer: string | null;
  certificate_notes: string | null;

  allow_recordings: boolean;
  allow_materials: boolean;

  contact_whatsapp: string | null;
  contact_email: string | null;

  registration_open: boolean;
  is_visible: boolean;
  is_featured?: boolean | null;

  status: CourseStatus;

  start_at: string | null;
  end_at: string | null;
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
      encodeURIComponent(
        part
      )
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

function toDatetimeLocal(
  value: string | null
) {
  if (!value) return "";

  const date =
    new Date(value);

  const offset =
    date.getTimezoneOffset();

  const localDate =
    new Date(
      date.getTime() -
        offset *
          60 *
          1000
    );

  return localDate
    .toISOString()
    .slice(0, 16);
}

function extractCourseImagePath(
  imageUrl: string | null
) {
  if (!imageUrl) {
    return null;
  }

  const marker =
    "/storage/v1/object/public/course-images/";

  const index =
    imageUrl.indexOf(
      marker
    );

  if (index === -1) {
    return null;
  }

  const encodedPath =
    imageUrl.slice(
      index +
        marker.length
    );

  try {
    return encodedPath
      .split("/")
      .map((part) =>
        decodeURIComponent(
          part
        )
      )
      .join("/");
  } catch {
    return encodedPath;
  }
}

export default function EditCoursePage() {
  const params =
    useParams();

  const router =
    useRouter();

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
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  const [
    title,
    setTitle,
  ] = useState("");

  const [
    category,
    setCategory,
  ] = useState(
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
    price,
    setPrice,
  ] = useState("0");

  const [
    seats,
    setSeats,
  ] = useState("");

  const [
    providerName,
    setProviderName,
  ] = useState("");

  const [
    accreditationNumber,
    setAccreditationNumber,
  ] = useState("");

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

  const [isFeatured, setIsFeatured] = useState(false);

  const [
    status,
    setStatus,
  ] =
    useState<CourseStatus>(
      "draft"
    );

  const [
    startAt,
    setStartAt,
  ] = useState("");

  const [
    endAt,
    setEndAt,
  ] = useState("");

  const [
    currentImageUrl,
    setCurrentImageUrl,
  ] =
    useState<
      string | null
    >(null);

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
    removeCurrentImage,
    setRemoveCurrentImage,
  ] = useState(false);

  useEffect(() => {
    if (!courseId) {
      return;
    }

    loadCourse();
  }, [courseId]);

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
          )}&select=*`,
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

      const course =
        data[0];

      setTitle(
        course.title || ""
      );

      setCategory(
        course.category ||
          "التطوير المهني"
      );

      setShortDescription(
        course.short_description ||
          ""
      );

      setDescription(
        course.description ||
          ""
      );

      setTrainingType(
        course.training_type ||
          "live_remote"
      );

      setPrice(
        String(
          course.price ?? 0
        )
      );

      setSeats(
        course.seats ===
          null
          ? ""
          : String(
              course.seats
            )
      );

      setProviderName(
        course.provider_name ||
          ""
      );

      setAccreditationNumber(
        course.accreditation_number ||
          ""
      );

      setObjectives(
        course.objectives ||
          ""
      );

      setTargetAudience(
        course.target_audience ||
          ""
      );

      setCourseTopics(
        course.course_topics ||
          ""
      );

      setTrainingHours(
        course.training_hours ===
          null
          ? ""
          : String(
              course.training_hours
            )
      );

      setTrainingDays(
        course.training_days ===
          null
          ? ""
          : String(
              course.training_days
            )
      );

      setScheduleNote(
        course.schedule_note || ""
      );

      setGuestTrainer(
        course.guest_trainer_name || ""
      );

      setHasBag(
        !!course.has_training_bag
      );

      setMeetingUrl(
        course.meeting_url ||
          ""
      );

      setCertificateEnabled(
        Boolean(
          course.certificate_enabled
        )
      );

      setCertificateIssuer(
        course.certificate_issuer ||
          ""
      );

      setCertificateNotes(
        course.certificate_notes ||
          ""
      );

      setAllowRecordings(
        Boolean(
          course.allow_recordings
        )
      );

      setAllowMaterials(
        Boolean(
          course.allow_materials
        )
      );

      setContactWhatsapp(
        course.contact_whatsapp ||
          ""
      );

      setContactEmail(
        course.contact_email ||
          ""
      );

      setRegistrationOpen(
        Boolean(
          course.registration_open
        )
      );

      setIsVisible(
        Boolean(
          course.is_visible
        )
      );

      setIsFeatured(Boolean(course.is_featured));

      setStatus(
        course.status ||
          "draft"
      );

      setStartAt(
        toDatetimeLocal(
          course.start_at
        )
      );

      setEndAt(
        toDatetimeLocal(
          course.end_at
        )
      );

      setCurrentImageUrl(
        course.image_url ||
          null
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل الدورة."
      );
    } finally {
      setLoading(false);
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

    setImageFile(file);
    setImagePreview(
      previewUrl
    );

    setRemoveCurrentImage(
      false
    );
  }

  function clearNewImage() {
    if (
      imagePreview
    ) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    setImageFile(null);
    setImagePreview(null);
  }

  function requestRemoveCurrentImage() {
    clearNewImage();

    setRemoveCurrentImage(
      true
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

          body:
            file,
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

  async function deleteStorageImage(
    storagePath: string,
    supabaseUrl: string,
    supabaseKey: string,
    accessToken: string
  ) {
    const response =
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

    if (
      !response.ok
    ) {
      throw new Error(
        "تعذر حذف الصورة القديمة."
      );
    }
  }

  async function handleSave() {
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
      Number(price);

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
      seats.trim() === ""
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
        numericSeats <= 0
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
        numericHours <= 0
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
        numericDays <= 0 ||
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
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول من جديد."
      );

      return;
    }

    setSaving(true);

    let newlyUploadedPath:
      | string
      | null = null;

    try {
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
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
          "تعذر التحقق من الحساب."
        );
      }

      const user =
        await userResponse.json();

      let finalImageUrl =
        currentImageUrl;

      /*
        رفع صورة جديدة إن اختارت المدربة صورة.
      */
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

        newlyUploadedPath =
          uploaded.storagePath;

        finalImageUrl =
          uploaded.publicUrl;
      } else if (
        removeCurrentImage
      ) {
        finalImageUrl =
          null;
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
          finalImageUrl,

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

        is_featured: isFeatured,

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
      };

      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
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
            "تعذر تحديث الدورة."
        );
      }

      /*
        بعد نجاح تحديث قاعدة البيانات
        نحذف الصورة القديمة إذا تم استبدالها أو إزالتها.
      */
      if (
        currentImageUrl &&
        (
          imageFile ||
          removeCurrentImage
        )
      ) {
        const oldPath =
          extractCourseImagePath(
            currentImageUrl
          );

        if (
          oldPath &&
          oldPath !==
            newlyUploadedPath
        ) {
          try {
            await deleteStorageImage(
              oldPath,
              supabaseUrl,
              supabaseKey,
              accessToken
            );
          } catch {
            /*
              تحديث الدورة نجح.
              عدم حذف الملف القديم لا يمنع نجاح العملية.
            */
          }
        }
      }

      setCurrentImageUrl(
        finalImageUrl
      );

      clearNewImage();

      setRemoveCurrentImage(
        false
      );

      setSuccess(
        "تم حفظ تعديلات الدورة بنجاح."
      );

      window.setTimeout(
        () => {
          router.push(
            `/trainer/courses/${courseId}`
          );
        },
        900
      );
    } catch (err) {
      /*
        إذا رُفعت صورة جديدة ثم فشل تحديث الدورة،
        نحذف الصورة الجديدة حتى لا يبقى ملف يتيم.
      */
      if (
        newlyUploadedPath
      ) {
        try {
          await deleteStorageImage(
            newlyUploadedPath,
            supabaseUrl,
            supabaseKey,
            accessToken
          );
        } catch {}
      }

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ التعديلات."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCourse() {
    const confirmed =
      window.confirm(
        "هل أنتِ متأكدة من حذف هذه الدورة؟ لا تستخدمي الحذف إذا كانت الدورة تحتوي على تسجيلات أو بيانات مهمة."
      );

    if (!confirmed) {
      return;
    }

    const secondConfirm =
      window.confirm(
        `سيتم حذف الدورة "${title}". هل تريدين المتابعة؟`
      );

    if (
      !secondConfirm
    ) {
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

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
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
            "تعذر حذف الدورة. قد تكون مرتبطة ببيانات أخرى."
        );
      }

      if (
        currentImageUrl
      ) {
        const oldPath =
          extractCourseImagePath(
            currentImageUrl
          );

        if (
          oldPath
        ) {
          try {
            await deleteStorageImage(
              oldPath,
              supabaseUrl,
              supabaseKey,
              accessToken
            );
          } catch {}
        }
      }

      router.push(
        "/trainer/courses"
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حذف الدورة."
      );
    } finally {
      setDeleting(false);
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
            size={36}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل بيانات الدورة...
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
            href={`/trainer/courses/${courseId}`}
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight
              size={16}
            />

            العودة إلى إدارة الدورة
          </Link>

          <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
            تعديل بيانات الدورة
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
            يمكنك تعديل بيانات الدورة
            وصورتها وحالة النشر
            وإعدادات التسجيل والشهادة.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-700">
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
                    alt="الصورة الجديدة"
                    className="aspect-video w-full object-cover"
                  />
                ) : currentImageUrl &&
                  !removeCurrentImage ? (
                  <img
                    src={
                      currentImageUrl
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
                      لا توجد صورة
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

                {currentImageUrl ||
                imageFile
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
                    clearNewImage
                  }
                  className="mt-3 w-full rounded-xl border border-[#ded5c7] px-4 py-2.5 text-sm font-bold"
                >
                  إلغاء الصورة الجديدة
                </button>
              )}

              {currentImageUrl &&
                !removeCurrentImage &&
                !imageFile && (
                  <button
                    type="button"
                    onClick={
                      requestRemoveCurrentImage
                    }
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600"
                  >
                    <Trash2
                      size={16}
                    />

                    حذف صورة الدورة
                  </button>
                )}

              {removeCurrentImage && (
                <button
                  type="button"
                  onClick={() =>
                    setRemoveCurrentImage(
                      false
                    )
                  }
                  className="mt-3 w-full rounded-xl border border-[#b88739] px-4 py-2.5 text-sm font-bold text-[#a8752e]"
                >
                  التراجع عن حذف الصورة
                </button>
              )}

              <p className="mt-3 text-xs leading-6 text-[#8a96a5]">
                الحد الأقصى 10 MB.
                الصورة الجديدة لن تستبدل
                القديمة إلا بعد حفظ
                التعديلات.
              </p>
            </section>

            <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-5 text-lg font-bold">
                حالة الدورة
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-bold">
                    حالة النشر
                  </label>

                  <select
                    value={
                      status
                    }
                    onChange={(
                      event
                    ) =>
                      setStatus(
                        event.target
                          .value as CourseStatus
                      )
                    }
                    className="input-style"
                  >
                    <option value="draft">
                      مسودة
                    </option>

                    <option value="published">
                      منشورة
                    </option>

                    <option value="archived">
                      مؤرشفة
                    </option>
                  </select>
                </div>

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
                  title="برنامج مميز ✨"
                  description="تظهر عليه شارة «مميز» في الدورات المتاحة"
                  checked={isFeatured}
                  onChange={setIsFeatured}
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
                  description="إتاحة ملفات وحقيبة للمتدربين"
                  checked={
                    allowMaterials
                  }
                  onChange={
                    setAllowMaterials
                  }
                />

                <CheckboxRow
                  title="تشمل تسجيلات"
                  description="إمكانية إتاحة تسجيلات اللقاءات"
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
                حفظ التعديلات
              </h2>

              <button
                type="button"
                disabled={
                  saving ||
                  deleting
                }
                onClick={
                  handleSave
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 font-bold text-white disabled:opacity-50"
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

                    حفظ التعديلات
                  </>
                )}
              </button>
            </section>

            <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-bold text-red-700">
                حذف الدورة
              </h2>

              <p className="mt-2 text-xs leading-6 text-[#7c8898]">
                لا تحذفي دورة تحتوي على
                تسجيلات أو بيانات مهمة.
                يفضل استخدام «مؤرشفة»
                للدورات القديمة.
              </p>

              <button
                type="button"
                onClick={
                  handleDeleteCourse
                }
                disabled={
                  deleting ||
                  saving
                }
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-300 px-4 py-3 font-bold text-red-600 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2
                    size={18}
                  />
                )}

                حذف الدورة
              </button>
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
              description="المعلومات الرئيسية التي تظهر للمتدربين"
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
              description="طريقة تقديم الدورة"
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
              description="قيمة الدورة والطاقة الاستيعابية"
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
                      placeholder="فارغ = غير محدود"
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
              description="تاريخ بداية ونهاية البرنامج"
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
                      className="input-style pr-11"
                    />
                  </div>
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
              description="رابط أساسي للدورة، مع إمكانية وضع رابط مختلف لكل لقاء"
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
                  خيار الشهادة غير مفعل.
                  يمكنك تفعيله من قسم
                  «حالة الدورة».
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
              description="بيانات تواصل خاصة بهذه الدورة"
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
        checked={checked}
        onChange={(event) =>
          onChange(
            event.target.checked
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
