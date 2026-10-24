"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  PackageCheck,
  Phone,
  ReceiptText,
  RotateCcw,
  UserRound,
  Video,
  WalletCards,
  XCircle,
} from "lucide-react";

type RegistrationRow = {
  id: string;
  course_id: string;
  trainee_id: string;
  package_id: string | null;

  registration_status:
    | "pending_payment"
    | "payment_uploaded"
    | "under_review"
    | "approved"
    | "rejected"
    | "cancelled";

  payment_status:
    | "unpaid"
    | "receipt_uploaded"
    | "paid"
    | "rejected"
    | "refunded";

  amount_due:
    | number
    | string
    | null;

  notes: string | null;
  created_at: string;
  updated_at: string;
};

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  national_id: string | null;
};

type CourseRow = {
  id: string;
  title: string;

  training_type:
    | "live_remote"
    | "in_person"
    | "asynchronous";

  start_at: string | null;
  end_at: string | null;
};

type PackageRow = {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  includes_certificate: boolean;
  includes_materials: boolean;
  includes_recordings: boolean;
};

type ReceiptRow = {
  id: string;
  registration_id: string;
  trainee_id: string;
  amount: number | string | null;
  receipt_file_path: string;
  receipt_file_name: string | null;
  payment_date: string | null;

  status:
    | "uploaded"
    | "under_review"
    | "approved"
    | "rejected";

  created_at: string;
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
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    ).format(new Date(value));
  } catch {
    return "غير محدد";
  }
}

function trainingTypeLabel(
  value:
    | CourseRow["training_type"]
    | undefined
) {
  if (value === "live_remote") {
    return "عن بُعد مباشر";
  }

  if (value === "in_person") {
    return "حضوري مباشر";
  }

  if (
    value === "asynchronous"
  ) {
    return "غير متزامن";
  }

  return "غير محدد";
}

function registrationStatusLabel(
  value:
    | RegistrationRow["registration_status"]
    | undefined
) {
  if (value === "approved") {
    return "مؤكد";
  }

  if (value === "rejected") {
    return "مرفوض";
  }

  if (value === "cancelled") {
    return "ملغي";
  }

  if (value === "under_review") {
    return "قيد المراجعة";
  }

  if (
    value ===
    "payment_uploaded"
  ) {
    return "بانتظار التأكيد";
  }

  return "بانتظار السداد";
}

function paymentStatusLabel(
  value:
    | RegistrationRow["payment_status"]
    | undefined,
  amount: number
) {
  if (amount === 0) {
    return "مجاني";
  }

  if (value === "paid") {
    return "مسدد";
  }

  if (
    value ===
    "receipt_uploaded"
  ) {
    return "الإيصال مرفوع";
  }

  if (value === "rejected") {
    return "مرفوض";
  }

  if (value === "refunded") {
    return "مسترد";
  }

  return "غير مسدد";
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

export default function RegistrationDetailsPage() {
  const params = useParams();

  const rawId =
    Array.isArray(params?.id)
      ? params.id[0]
      : params?.id;

  const registrationId =
    typeof rawId === "string"
      ? rawId
      : "";

  const [
    registration,
    setRegistration,
  ] =
    useState<RegistrationRow | null>(
      null
    );

  const [profile, setProfile] =
    useState<ProfileRow | null>(
      null
    );

  const [course, setCourse] =
    useState<CourseRow | null>(
      null
    );

  const [coursePackage, setCoursePackage] =
    useState<PackageRow | null>(
      null
    );

  const [receipt, setReceipt] =
    useState<ReceiptRow | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [actionLoading, setActionLoading] =
    useState<
      "approve" | "reject" | "receipt" | null
    >(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  useEffect(() => {
    if (registrationId) {
      loadPage();
    }
  }, [registrationId]);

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
      !supabaseKey
    ) {
      setError(
        "إعدادات Supabase غير مكتملة."
      );
      setLoading(false);
      return;
    }

    if (!accessToken) {
      window.location.href =
        "/login";
      return;
    }

    const headers = {
      apikey: supabaseKey,
      Authorization:
        `Bearer ${accessToken}`,
    };

    try {
      const registrationResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_registrations?id=eq.${encodeURIComponent(
            registrationId
          )}&select=id,course_id,trainee_id,package_id,registration_status,payment_status,amount_due,notes,created_at,updated_at&limit=1`,
          {
            headers,
            cache: "no-store",
          }
        );

      if (
        registrationResponse.status ===
        401
      ) {
        window.location.href =
          "/login";
        return;
      }

      if (
        !registrationResponse.ok
      ) {
        const result =
          await registrationResponse
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر تحميل بيانات التسجيل."
        );
      }

      const registrationData:
        RegistrationRow[] =
        await registrationResponse.json();

      if (
        !registrationData.length
      ) {
        throw new Error(
          "التسجيل غير موجود."
        );
      }

      const currentRegistration =
        registrationData[0];

      setRegistration(
        currentRegistration
      );

      const requests:
        Promise<Response>[] = [
        fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(
            currentRegistration.trainee_id
          )}&select=id,full_name,email,phone,national_id&limit=1`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            currentRegistration.course_id
          )}&select=id,title,training_type,start_at,end_at&limit=1`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/payment_receipts?registration_id=eq.${encodeURIComponent(
            currentRegistration.id
          )}&select=id,registration_id,trainee_id,amount,receipt_file_path,receipt_file_name,payment_date,status,created_at&order=created_at.desc&limit=1`,
          {
            headers,
            cache: "no-store",
          }
        ),
      ];

      const [
        profileResponse,
        courseResponse,
        receiptResponse,
      ] = await Promise.all(
        requests
      );

      if (
        !profileResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات المتدرب."
        );
      }

      if (
        !courseResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات الدورة."
        );
      }

      const profileData:
        ProfileRow[] =
        await profileResponse.json();

      const courseData:
        CourseRow[] =
        await courseResponse.json();

      setProfile(
        profileData[0] || null
      );

      setCourse(
        courseData[0] || null
      );

      if (
        receiptResponse.ok
      ) {
        const receiptData:
          ReceiptRow[] =
          await receiptResponse.json();

        setReceipt(
          receiptData[0] || null
        );
      } else {
        setReceipt(null);
      }

      if (
        currentRegistration.package_id
      ) {
        const packageResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/course_packages?id=eq.${encodeURIComponent(
              currentRegistration.package_id
            )}&select=id,name,description,price,includes_certificate,includes_materials,includes_recordings&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          );

        if (
          packageResponse.ok
        ) {
          const packageData:
            PackageRow[] =
            await packageResponse.json();

          setCoursePackage(
            packageData[0] ||
              null
          );
        }
      } else {
        setCoursePackage(null);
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

  async function openReceipt() {
    if (
      !receipt?.receipt_file_path
    ) {
      setError(
        "لا يوجد إيصال مرفوع لهذا التسجيل."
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

    setActionLoading(
      "receipt"
    );
    setError("");

    try {
      const response =
        await fetch(
          `${supabaseUrl}/storage/v1/object/payment-receipts/${encodeStoragePath(
            receipt.receipt_file_path
          )}`,
          {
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
          "تعذر فتح إيصال السداد."
        );
      }

      const blob =
        await response.blob();

      const url =
        URL.createObjectURL(
          blob
        );

      window.open(
        url,
        "_blank",
        "noopener,noreferrer"
      );

      window.setTimeout(
        () => {
          URL.revokeObjectURL(
            url
          );
        },
        60000
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر فتح الإيصال."
      );
    } finally {
      setActionLoading(
        null
      );
    }
  }

  async function approveRegistration() {
    if (!registration) {
      return;
    }

    const confirmed =
      window.confirm(
        "هل تريدين اعتماد السداد وتفعيل الدورة لهذا المتدرب؟"
      );

    if (!confirmed) {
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

    const headers = {
      apikey: supabaseKey,
      Authorization:
        `Bearer ${accessToken}`,
      "Content-Type":
        "application/json",
    };

    setActionLoading(
      "approve"
    );
    setError("");
    setSuccess("");

    try {
      const registrationResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_registrations?id=eq.${encodeURIComponent(
            registration.id
          )}`,
          {
            method: "PATCH",
            headers: {
              ...headers,
              Prefer:
                "return=representation",
            },
            body: JSON.stringify({
              registration_status:
                "approved",

              payment_status:
                "paid",
            }),
          }
        );

      if (
        !registrationResponse.ok
      ) {
        const result =
          await registrationResponse
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر اعتماد التسجيل."
        );
      }

      if (receipt?.id) {
        const receiptResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/payment_receipts?id=eq.${encodeURIComponent(
              receipt.id
            )}`,
            {
              method:
                "PATCH",

              headers: {
                ...headers,
                Prefer:
                  "return=representation",
              },

              body:
                JSON.stringify({
                  status:
                    "approved",
                }),
            }
          );

        if (
          !receiptResponse.ok
        ) {
          throw new Error(
            "تم تحديث التسجيل ولكن تعذر تحديث حالة الإيصال."
          );
        }
      }

      setSuccess(
        "تم اعتماد السداد وتفعيل الدورة للمتدرب بنجاح."
      );

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء اعتماد التسجيل."
      );
    } finally {
      setActionLoading(
        null
      );
    }
  }

  async function rejectRegistration() {
    if (!registration) {
      return;
    }

    const confirmed =
      window.confirm(
        "هل تريدين رفض السداد لهذا التسجيل؟"
      );

    if (!confirmed) {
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

    const headers = {
      apikey: supabaseKey,
      Authorization:
        `Bearer ${accessToken}`,
      "Content-Type":
        "application/json",
    };

    setActionLoading(
      "reject"
    );
    setError("");
    setSuccess("");

    try {
      const registrationResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_registrations?id=eq.${encodeURIComponent(
            registration.id
          )}`,
          {
            method: "PATCH",
            headers: {
              ...headers,
              Prefer:
                "return=representation",
            },
            body: JSON.stringify({
              registration_status:
                "rejected",

              payment_status:
                "rejected",
            }),
          }
        );

      if (
        !registrationResponse.ok
      ) {
        const result =
          await registrationResponse
            .json()
            .catch(() => null);

        throw new Error(
          result?.message ||
            "تعذر رفض التسجيل."
        );
      }

      if (receipt?.id) {
        const receiptResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/payment_receipts?id=eq.${encodeURIComponent(
              receipt.id
            )}`,
            {
              method:
                "PATCH",

              headers: {
                ...headers,
                Prefer:
                  "return=representation",
              },

              body:
                JSON.stringify({
                  status:
                    "rejected",
                }),
            }
          );

        if (
          !receiptResponse.ok
        ) {
          throw new Error(
            "تم تحديث التسجيل ولكن تعذر تحديث حالة الإيصال."
          );
        }
      }

      setSuccess(
        "تم رفض السداد لهذا التسجيل."
      );

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء رفض التسجيل."
      );
    } finally {
      setActionLoading(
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
            size={38}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل تفاصيل التسجيل...
          </p>
        </div>
      </main>
    );
  }

  if (!registration) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f8f5ef] p-6 text-[#102f4c]"
      >
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#eee3d3] bg-white p-8 text-center shadow-sm">
          <XCircle
            size={42}
            className="mx-auto text-[#b94a4a]"
          />

          <h1 className="mt-4 text-2xl font-bold">
            التسجيل غير موجود
          </h1>

          <Link
            href="/trainer/registrations"
            className="mt-6 inline-flex rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
          >
            العودة إلى التسجيلات
          </Link>
        </div>
      </main>
    );
  }

  const amount =
    Number(
      registration.amount_due ||
        0
    );

  const registrationStatus =
    registrationStatusLabel(
      registration.registration_status
    );

  const paymentStatus =
    paymentStatusLabel(
      registration.payment_status,
      amount
    );

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer/registrations"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى التسجيلات
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              تفاصيل التسجيل
            </h1>

            <p className="mt-2 text-sm leading-7 text-[#758397] sm:text-base">
              مراجعة بيانات التسجيل وإيصال
              السداد ثم اعتماد الدورة أو رفض
              السداد.
            </p>
          </div>

          <RegistrationStatusBadge
            value={
              registrationStatus
            }
          />
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-[#f2cccc] bg-[#fdecec] px-5 py-4 text-sm font-bold leading-7 text-[#b94a4a]">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#cfe7d7] bg-[#eaf6ef] px-5 py-4 text-sm font-bold leading-7 text-[#3d875f]">
            <CheckCircle2
              size={20}
              className="mt-1 shrink-0"
            />

            {success}
          </div>
        )}

        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#f4eadb] text-[#b88739] sm:h-20 sm:w-20 sm:rounded-3xl">
                <UserRound
                  size={34}
                />
              </div>

              <div>
                <h2 className="text-xl font-bold sm:text-2xl">
                  {profile?.full_name ||
                    "متدرب"}
                </h2>

                <p className="mt-2 text-sm text-[#758397]">
                  رقم التسجيل:
                  <span
                    dir="ltr"
                    className="mr-2 font-bold"
                  >
                    {registration.id}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <InfoPill
                icon={
                  <Mail
                    size={15}
                  />
                }
                text={
                  profile?.email ||
                  "—"
                }
              />

              <InfoPill
                icon={
                  <Phone
                    size={15}
                  />
                }
                text={
                  profile?.phone ||
                  "—"
                }
              />

              <InfoPill
                icon={
                  <CalendarDays
                    size={15}
                  />
                }
                text={formatDate(
                  registration.created_at
                )}
              />
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_370px]">
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={
                  <GraduationCap
                    size={20}
                  />
                }
                title="بيانات الدورة"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="اسم الدورة"
                  value={
                    course?.title ||
                    "—"
                  }
                />

                <InfoItem
                  label="نوع التدريب"
                  value={trainingTypeLabel(
                    course?.training_type
                  )}
                  icon={
                    <Video
                      size={15}
                    />
                  }
                />

                <InfoItem
                  label="تاريخ التسجيل"
                  value={formatDate(
                    registration.created_at
                  )}
                  icon={
                    <CalendarDays
                      size={15}
                    />
                  }
                />

                <InfoItem
                  label="بداية الدورة"
                  value={
                    course?.training_type ===
                      "asynchronous" &&
                    !course?.start_at
                      ? "متاحة مباشرة"
                      : formatDate(
                          course?.start_at ||
                            null
                        )
                  }
                  icon={
                    <Clock3
                      size={15}
                    />
                  }
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={
                  <PackageCheck
                    size={20}
                  />
                }
                title="الباقة المختارة"
              />

              {coursePackage ? (
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <InfoItem
                    label="اسم الباقة"
                    value={
                      coursePackage.name
                    }
                  />

                  <InfoItem
                    label="سعر الباقة"
                    value={`${Number(
                      coursePackage.price
                    ).toLocaleString()} ر.س`}
                  />

                  <InfoItem
                    label="الشهادة"
                    value={
                      coursePackage.includes_certificate
                        ? "مشمولة"
                        : "غير مشمولة"
                    }
                  />

                  <InfoItem
                    label="الحقيبة"
                    value={
                      coursePackage.includes_materials
                        ? "مشمولة"
                        : "غير مشمولة"
                    }
                  />

                  <InfoItem
                    label="التسجيلات"
                    value={
                      coursePackage.includes_recordings
                        ? "مشمولة"
                        : "غير مشمولة"
                    }
                  />

                  <InfoItem
                    label="الوصف"
                    value={
                      coursePackage.description ||
                      "—"
                    }
                  />
                </div>
              ) : (
                <p className="mt-6 rounded-xl bg-[#faf8f4] p-4 text-sm text-[#758397]">
                  لا توجد بيانات باقة مرتبطة
                  بهذا التسجيل.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={
                  <WalletCards
                    size={20}
                  />
                }
                title="بيانات السداد"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="حالة السداد"
                  value={
                    paymentStatus
                  }
                />

                <InfoItem
                  label="المبلغ"
                  value={
                    amount === 0
                      ? "مجاني"
                      : `${amount.toLocaleString()} ر.س`
                  }
                />

                <InfoItem
                  label="طريقة السداد"
                  value={
                    amount === 0
                      ? "لا يتطلب سدادًا"
                      : "تحويل بنكي"
                  }
                />

                <InfoItem
                  label="تاريخ التحويل"
                  value={
                    receipt?.payment_date
                      ? formatDate(
                          receipt.payment_date
                        )
                      : "غير محدد"
                  }
                />
              </div>

              {receipt ? (
                <div className="mt-5 rounded-2xl border border-[#eadfce] bg-[#fffaf2] p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#b88739]">
                        <ReceiptText
                          size={21}
                        />
                      </span>

                      <div>
                        <p className="font-bold">
                          إيصال السداد
                        </p>

                        <p className="mt-1 text-xs text-[#758397]">
                          {receipt.receipt_file_name ||
                            "الإيصال المرفوع"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={
                        openReceipt
                      }
                      disabled={
                        actionLoading ===
                        "receipt"
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 text-sm font-bold text-white disabled:opacity-60"
                    >
                      {actionLoading ===
                      "receipt" ? (
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <Eye
                          size={17}
                        />
                      )}

                      عرض الإيصال
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-xl bg-[#fff4df] p-4 text-sm font-bold text-[#ad772c]">
                  لا يوجد إيصال سداد مرفوع.
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={
                  <BadgeCheck
                    size={20}
                  />
                }
                title="ملاحظات التسجيل"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-4 text-sm leading-7 text-[#6f7d8f]">
                {registration.notes ||
                  "لا توجد ملاحظات على هذا التسجيل."}
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                حالة التسجيل
              </h3>

              <div className="mt-5 rounded-xl bg-[#faf8f4] p-5 text-center">
                <RegistrationStatusBadge
                  value={
                    registrationStatus
                  }
                />

                <p className="mt-3 text-sm leading-6 text-[#758397]">
                  {registration.registration_status ===
                  "approved"
                    ? "تم اعتماد التسجيل وتفعيل الدورة للمتدرب."
                    : registration.registration_status ===
                        "rejected"
                      ? "تم رفض هذا التسجيل."
                      : "التسجيل بانتظار مراجعة الإدارة واعتماد السداد."}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 text-lg font-bold">
                حالة السداد
              </h3>

              <PaymentStatusBadge
                value={
                  paymentStatus
                }
              />

              <p className="mt-3 text-sm leading-6 text-[#758397]">
                {registration.payment_status ===
                "paid"
                  ? "تم اعتماد السداد لهذا التسجيل."
                  : registration.payment_status ===
                      "receipt_uploaded"
                    ? "تم رفع الإيصال وبانتظار مراجعة الإدارة."
                    : registration.payment_status ===
                        "rejected"
                      ? "تم رفض السداد."
                      : "لم يتم اعتماد السداد حتى الآن."}
              </p>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 text-lg font-bold">
                إجراءات التسجيل
              </h3>

              {registration.registration_status !==
                "approved" && (
                <>
                  <button
                    type="button"
                    onClick={
                      approveRegistration
                    }
                    disabled={
                      actionLoading !==
                      null
                    }
                    className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3d875f] px-4 py-3 font-bold text-white disabled:opacity-60"
                  >
                    {actionLoading ===
                    "approve" ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <CheckCircle2
                        size={18}
                      />
                    )}

                    اعتماد السداد وتفعيل الدورة
                  </button>

                  <button
                    type="button"
                    onClick={
                      rejectRegistration
                    }
                    disabled={
                      actionLoading !==
                      null
                    }
                    className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#d88f8f] bg-[#fff4f4] px-4 py-3 font-bold text-[#b94a4a] disabled:opacity-60"
                  >
                    {actionLoading ===
                    "reject" ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <XCircle
                        size={18}
                      />
                    )}

                    رفض السداد
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={
                  loadPage
                }
                disabled={
                  actionLoading !==
                  null
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a]"
              >
                <RotateCcw
                  size={17}
                />

                تحديث البيانات
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function SectionHeader({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </span>

      <h2 className="text-lg font-bold sm:text-xl">
        {title}
      </h2>
    </div>
  );
}

function InfoItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <p className="mb-2 text-xs text-[#7c8898]">
        {label}
      </p>

      <div className="flex items-center gap-2 font-bold">
        {icon && (
          <span className="text-[#b88739]">
            {icon}
          </span>
        )}

        <span>
          {value}
        </span>
      </div>
    </div>
  );
}

function InfoPill({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#faf8f4] px-4 py-2 text-sm font-bold">
      <span className="shrink-0 text-[#b88739]">
        {icon}
      </span>

      <span className="break-all">
        {text}
      </span>
    </span>
  );
}

function RegistrationStatusBadge({
  value,
}: {
  value: string;
}) {
  let className =
    "bg-[#f1f1f1] text-[#666]";

  if (value === "مؤكد") {
    className =
      "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (
    value === "بانتظار التأكيد" ||
    value === "قيد المراجعة" ||
    value === "بانتظار السداد"
  ) {
    className =
      "bg-[#fff4df] text-[#ad772c]";
  }

  if (
    value === "مرفوض" ||
    value === "ملغي"
  ) {
    className =
      "bg-[#fdecec] text-[#b94a4a]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function PaymentStatusBadge({
  value,
}: {
  value: string;
}) {
  let className =
    "bg-[#f1f1f1] text-[#666]";

  if (value === "مسدد") {
    className =
      "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (
    value === "الإيصال مرفوع"
  ) {
    className =
      "bg-[#fff4df] text-[#ad772c]";
  }

  if (value === "مجاني") {
    className =
      "bg-[#edf3fb] text-[#496d9b]";
  }

  if (value === "مرفوض") {
    className =
      "bg-[#fdecec] text-[#b94a4a]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-bold ${className}`}
    >
      {value}
    </span>
  );
}
