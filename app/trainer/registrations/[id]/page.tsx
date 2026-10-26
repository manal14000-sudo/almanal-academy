"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  PackageCheck,
  Phone,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  UserRound,
  WalletCards,
  XCircle,
} from "lucide-react";

import {
  useParams,
} from "next/navigation";

type Registration = {
  id: string;
  trainee_id: string;
  course_id: string;
  package_id: string | null;

  status:
    | "pending_payment"
    | "payment_uploaded"
    | "under_review"
    | "approved"
    | "rejected"
    | "cancelled"
    | string;

  payment_status:
    | "unpaid"
    | "receipt_uploaded"
    | "paid"
    | "rejected"
    | "refunded"
    | string
    | null;

  amount_due: number | null;
  created_at: string | null;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  national_id: string | null;
  qualification: string | null;
  employer: string | null;
};

type Course = {
  id: string;
  title: string;
  short_description: string | null;
  training_type: string | null;
};

type CoursePackage = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  includes_certificate: boolean;
  includes_materials: boolean;
  includes_recordings: boolean;
};

type ReceiptRecord = {
  [key: string]: unknown;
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

function formatMoney(
  value: number | null
) {
  if (
    value === null ||
    value === undefined
  ) {
    return "—";
  }

  if (
    Number(value) === 0
  ) {
    return "مجاني";
  }

  return `${Number(
    value
  ).toLocaleString(
    "ar-SA"
  )} ر.س`;
}

function formatDate(
  value: string | null
) {
  if (!value) {
    return "—";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return value;
  }
}

function getTrainingTypeLabel(
  value: string | null
) {
  if (
    value === "live_remote"
  ) {
    return "عن بُعد مباشر";
  }

  if (
    value === "in_person"
  ) {
    return "حضوري";
  }

  if (
    value === "asynchronous"
  ) {
    return "غير متزامن";
  }

  return (
    value ||
    "غير محدد"
  );
}

function getRegistrationLabel(
  value: string
) {
  if (
    value === "approved"
  ) {
    return "معتمد";
  }

  if (
    value === "under_review"
  ) {
    return "قيد المراجعة";
  }

  if (
    value === "payment_uploaded"
  ) {
    return "تم رفع الإيصال";
  }

  if (
    value === "pending_payment"
  ) {
    return "بانتظار السداد";
  }

  if (
    value === "rejected"
  ) {
    return "مرفوض";
  }

  if (
    value === "cancelled"
  ) {
    return "ملغي";
  }

  return value;
}

function getPaymentLabel(
  value: string | null
) {
  if (
    value === "paid"
  ) {
    return "مسدد";
  }

  if (
    value === "receipt_uploaded"
  ) {
    return "تم رفع الإيصال";
  }

  if (
    value === "unpaid"
  ) {
    return "غير مسدد";
  }

  if (
    value === "rejected"
  ) {
    return "مرفوض";
  }

  if (
    value === "refunded"
  ) {
    return "مسترد";
  }

  return (
    value ||
    "غير محدد"
  );
}

function firstString(
  object:
    | ReceiptRecord
    | null,
  keys: string[]
) {
  if (!object) {
    return "";
  }

  for (
    const key of keys
  ) {
    const value =
      object[key];

    if (
      typeof value ===
        "string" &&
      value.trim()
    ) {
      return value;
    }
  }

  return "";
}

export default function RegistrationDetailsPage() {
  const params =
    useParams();

  const rawId =
    Array.isArray(
      params?.id
    )
      ? params.id[0]
      : params?.id;

  const registrationId =
    String(
      rawId || ""
    );

  const [
    registration,
    setRegistration,
  ] =
    useState<Registration | null>(
      null
    );

  const [
    trainee,
    setTrainee,
  ] =
    useState<Profile | null>(
      null
    );

  const [
    course,
    setCourse,
  ] =
    useState<Course | null>(
      null
    );

  const [
    coursePackage,
    setCoursePackage,
  ] =
    useState<CoursePackage | null>(
      null
    );

  const [
    receipt,
    setReceipt,
  ] =
    useState<ReceiptRecord | null>(
      null
    );

  const [
    receiptUrl,
    setReceiptUrl,
  ] =
    useState("");

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    actionLoading,
    setActionLoading,
  ] =
    useState<
      "approve" |
      "reject" |
      ""
    >("");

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

  const isApproved =
    useMemo(() => {
      return (
        registration?.status ===
          "approved" &&
        registration
          ?.payment_status ===
          "paid"
      );
    }, [
      registration,
    ]);

  const canReview =
    useMemo(() => {
      if (
        !registration
      ) {
        return false;
      }

      return (
        registration.status ===
          "payment_uploaded" ||
        registration.status ===
          "under_review" ||
        registration
          .payment_status ===
          "receipt_uploaded"
      );
    }, [
      registration,
    ]);

  useEffect(() => {
    if (
      !registrationId
    ) {
      return;
    }

    loadPage();
  }, [
    registrationId,
  ]);

  async function loadPage() {
    setLoading(true);
    setError("");
    setSuccess("");
    setReceiptUrl("");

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

    try {
      const headers = {
        apikey:
          supabaseKey,

        Authorization:
          `Bearer ${accessToken}`,
      };

      /*
        1 ـ التحقق من الحساب
      */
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
        window.location.href =
          "/login";

        return;
      }

      /*
        2 ـ تحميل التسجيل
      */
      const registrationResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_registrations?id=eq.${encodeURIComponent(
            registrationId
          )}&select=*&limit=1`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        !registrationResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل طلب التسجيل."
        );
      }

      const registrations:
        Registration[] =
        await registrationResponse.json();

      if (
        !registrations.length
      ) {
        throw new Error(
          "طلب التسجيل غير موجود."
        );
      }

      const currentRegistration =
        registrations[0];

      setRegistration(
        currentRegistration
      );

      /*
        3 ـ تحميل البيانات المرتبطة
      */
      const requests:
        Promise<Response>[] =
        [
          fetch(
            `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(
              currentRegistration.trainee_id
            )}&select=id,full_name,email,phone,national_id,qualification,employer&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
              currentRegistration.course_id
            )}&select=id,title,short_description,training_type&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ];

      if (
        currentRegistration.package_id
      ) {
        requests.push(
          fetch(
            `${supabaseUrl}/rest/v1/course_packages?id=eq.${encodeURIComponent(
              currentRegistration.package_id
            )}&select=id,name,description,price,includes_certificate,includes_materials,includes_recordings&limit=1`,
            {
              headers,
              cache:
                "no-store",
            }
          )
        );
      }

      const results =
        await Promise.all(
          requests
        );

      const profileResponse =
        results[0];

      const courseResponse =
        results[1];

      if (
        profileResponse.ok
      ) {
        const profiles:
          Profile[] =
          await profileResponse.json();

        setTrainee(
          profiles[0] ||
            null
        );
      }

      if (
        courseResponse.ok
      ) {
        const courses:
          Course[] =
          await courseResponse.json();

        setCourse(
          courses[0] ||
            null
        );
      }

      if (
        currentRegistration.package_id &&
        results[2]?.ok
      ) {
        const packages:
          CoursePackage[] =
          await results[
            2
          ].json();

        setCoursePackage(
          packages[0] ||
            null
        );
      } else {
        setCoursePackage(
          null
        );
      }

      /*
        4 ـ تحميل الإيصال.

        نستخدم select=* حتى تعمل الصفحة
        مع الحقول الموجودة في جدولك الحالي.
      */
      const receiptResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/payment_receipts?registration_id=eq.${encodeURIComponent(
            registrationId
          )}&select=*&order=created_at.desc&limit=1`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        receiptResponse.ok
      ) {
        const receipts:
          ReceiptRecord[] =
          await receiptResponse.json();

        const currentReceipt =
          receipts[0] ||
          null;

        setReceipt(
          currentReceipt
        );

        if (
          currentReceipt
        ) {
          const filePath =
            firstString(
              currentReceipt,
              [
                "file_path",
                "receipt_file_path",
                "storage_path",
                "path",
              ]
            );

          if (filePath) {
            await createReceiptUrl(
              filePath,
              accessToken,
              supabaseUrl,
              supabaseKey
            );
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل بيانات التسجيل."
      );
    } finally {
      setLoading(false);
    }
  }

  async function createReceiptUrl(
    filePath: string,
    accessToken: string,
    supabaseUrl: string,
    supabaseKey: string
  ) {
    try {
      const encodedPath =
        filePath
          .split("/")
          .map(
            (part) =>
              encodeURIComponent(
                part
              )
          )
          .join("/");

      const response =
        await fetch(
          `${supabaseUrl}/storage/v1/object/sign/payment-receipts/${encodedPath}`,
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
                  3600,
              }),
          }
        );

      if (
        !response.ok
      ) {
        return;
      }

      const result =
        await response.json();

      const signed =
        result?.signedURL ||
        result?.signedUrl ||
        "";

      if (!signed) {
        return;
      }

      if (
        signed.startsWith(
          "http"
        )
      ) {
        setReceiptUrl(
          signed
        );
      } else {
        setReceiptUrl(
          `${supabaseUrl}/storage/v1${signed}`
        );
      }
    } catch {
      /*
        لا نوقف الصفحة إذا فشل
        إنشاء رابط الإيصال.
      */
    }
  }

  async function handleApprove() {
    if (
      !registration
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        "هل تريد اعتماد السداد وتفعيل تسجيل المتدرب في البرنامج؟"
      );

    if (!confirmed) {
      return;
    }

    await runAction(
      "approve"
    );
  }

  async function handleReject() {
    if (
      !registration
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        "هل تريد رفض السداد؟ سيتمكن المتدرب بعد ذلك من رفع إيصال جديد."
      );

    if (!confirmed) {
      return;
    }

    await runAction(
      "reject"
    );
  }

  async function runAction(
    action:
      | "approve"
      | "reject"
  ) {
    setError("");
    setSuccess("");
    setActionLoading(
      action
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
        "انتهت جلسة الدخول. يرجى تسجيل الدخول مرة أخرى."
      );

      setActionLoading(
        ""
      );

      return;
    }

    try {
      const rpcName =
        action ===
        "approve"
          ? "approve_course_registration"
          : "reject_course_registration";

      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/${rpcName}`,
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
                p_registration_id:
                  registrationId,
              }),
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
            "تعذر تنفيذ العملية."
        );
      }

      setSuccess(
        action ===
          "approve"
          ? "تم اعتماد السداد وتفعيل التسجيل بنجاح."
          : "تم رفض السداد، ويمكن للمتدرب رفع إيصال جديد."
      );

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تنفيذ العملية."
      );
    } finally {
      setActionLoading(
        ""
      );
    }
  }

  const receiptFileName =
    firstString(
      receipt,
      [
        "file_name",
        "receipt_file_name",
        "original_file_name",
        "original_name",
      ]
    );

  const paymentDate =
    firstString(
      receipt,
      [
        "payment_date",
        "paid_at",
      ]
    );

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
            جاري تحميل طلب التسجيل...
          </p>
        </div>
      </main>
    );
  }

  if (
    !registration
  ) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f8f5ef] px-4 py-12 text-[#102f4c]"
      >
        <div className="mx-auto max-w-xl rounded-3xl border border-[#eee3d3] bg-white p-8 text-center shadow-sm">
          <XCircle
            size={42}
            className="mx-auto text-red-500"
          />

          <h1 className="mt-5 text-2xl font-bold">
            تعذر فتح التسجيل
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            {error ||
              "طلب التسجيل غير موجود."}
          </p>

          <Link
            href="/trainer/registrations"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
          >
            <ArrowRight
              size={17}
            />

            العودة إلى التسجيلات
          </Link>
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
        {/* رأس الصفحة */}
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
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

            <p className="text-sm font-bold text-[#b88739]">
              مراجعة تسجيل متدرب
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              {course?.title ||
                "طلب التسجيل"}
            </h1>

            <p className="mt-2 text-sm text-[#758397]">
              رقم الطلب:
              <span
                dir="ltr"
                className="mr-2 font-bold"
              >
                {registration.id}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={
              loadPage
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ded5c7] bg-white px-4 py-3 text-sm font-bold"
          >
            <RefreshCw
              size={17}
            />

            تحديث البيانات
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-bold leading-7 text-green-700">
            <CheckCircle2
              size={20}
              className="mt-1 shrink-0"
            />

            {success}
          </div>
        )}

        {/* حالة الطلب */}
        <StatusBanner
          registration={
            registration
          }
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            {/* بيانات المتدرب */}
            <Card
              icon={
                <UserRound
                  size={21}
                />
              }
              title="بيانات المتدرب"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Info
                  label="الاسم"
                  value={
                    trainee?.full_name ||
                    "—"
                  }
                />

                <Info
                  label="رقم الهوية"
                  value={
                    trainee?.national_id ||
                    "—"
                  }
                />

                <Info
                  label="البريد الإلكتروني"
                  value={
                    trainee?.email ||
                    "—"
                  }
                  icon={
                    <Mail
                      size={16}
                    />
                  }
                />

                <Info
                  label="رقم الجوال"
                  value={
                    trainee?.phone ||
                    "—"
                  }
                  icon={
                    <Phone
                      size={16}
                    />
                  }
                />

                <Info
                  label="المؤهل"
                  value={
                    trainee?.qualification ||
                    "—"
                  }
                />

                <Info
                  label="جهة العمل"
                  value={
                    trainee?.employer ||
                    "—"
                  }
                />
              </div>
            </Card>

            {/* بيانات البرنامج */}
            <Card
              icon={
                <GraduationCap
                  size={21}
                />
              }
              title="بيانات البرنامج"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Info
                  label="اسم البرنامج"
                  value={
                    course?.title ||
                    "—"
                  }
                />

                <Info
                  label="نوع التدريب"
                  value={getTrainingTypeLabel(
                    course?.training_type ||
                      null
                  )}
                />

                <Info
                  label="تاريخ التسجيل"
                  value={formatDate(
                    registration.created_at
                  )}
                />

                <Info
                  label="حالة التسجيل"
                  value={getRegistrationLabel(
                    registration.status
                  )}
                />
              </div>
            </Card>

            {/* الباقة */}
            <Card
              icon={
                <PackageCheck
                  size={21}
                />
              }
              title="الباقة والسداد"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Info
                  label="الباقة"
                  value={
                    coursePackage?.name ||
                    "—"
                  }
                />

                <Info
                  label="قيمة الباقة"
                  value={formatMoney(
                    coursePackage?.price ??
                      registration.amount_due
                  )}
                />

                <Info
                  label="المبلغ المطلوب"
                  value={formatMoney(
                    registration.amount_due
                  )}
                />

                <Info
                  label="حالة السداد"
                  value={getPaymentLabel(
                    registration.payment_status
                  )}
                />
              </div>

              {coursePackage && (
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <PackageFeature
                    label="الشهادة"
                    active={
                      coursePackage.includes_certificate
                    }
                  />

                  <PackageFeature
                    label="الحقيبة"
                    active={
                      coursePackage.includes_materials
                    }
                  />

                  <PackageFeature
                    label="التسجيلات"
                    active={
                      coursePackage.includes_recordings
                    }
                  />
                </div>
              )}
            </Card>

            {/* الإيصال */}
            {Number(
              registration.amount_due
            ) > 0 && (
              <Card
                icon={
                  <ReceiptText
                    size={21}
                  />
                }
                title="إيصال السداد"
              >
                {receipt ? (
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Info
                        label="اسم الملف"
                        value={
                          receiptFileName ||
                          "إيصال السداد"
                        }
                        icon={
                          <FileText
                            size={16}
                          />
                        }
                      />

                      <Info
                        label="تاريخ التحويل"
                        value={
                          paymentDate ||
                          "غير محدد"
                        }
                      />
                    </div>

                    {receiptUrl ? (
                      <a
                        href={
                          receiptUrl
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3.5 font-bold text-white"
                      >
                        <ExternalLink
                          size={18}
                        />

                        فتح إيصال السداد
                      </a>
                    ) : (
                      <div className="rounded-xl bg-[#fff8ed] p-4 text-sm font-bold leading-7 text-[#9d6d2a]">
                        بيانات الإيصال موجودة، لكن تعذر إنشاء رابط المعاينة حاليًا.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#fff8ed] p-4 text-sm font-bold leading-7 text-[#9d6d2a]">
                    لم يتم العثور على إيصال مرتبط بهذا الطلب.
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* العمود الجانبي */}
          <aside className="space-y-6">
            <div className="rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm lg:sticky lg:top-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  <WalletCards
                    size={22}
                  />
                </div>

                <div>
                  <p className="text-xs text-[#758397]">
                    ملخص الطلب
                  </p>

                  <h2 className="mt-1 font-bold">
                    مراجعة التسجيل
                  </h2>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <SummaryRow
                  label="المتدرب"
                  value={
                    trainee?.full_name ||
                    "—"
                  }
                />

                <SummaryRow
                  label="الباقة"
                  value={
                    coursePackage?.name ||
                    "—"
                  }
                />

                <SummaryRow
                  label="المبلغ"
                  value={formatMoney(
                    registration.amount_due
                  )}
                />

                <SummaryRow
                  label="التسجيل"
                  value={getRegistrationLabel(
                    registration.status
                  )}
                />

                <SummaryRow
                  label="السداد"
                  value={getPaymentLabel(
                    registration.payment_status
                  )}
                />
              </div>

              <div className="my-6 h-px bg-[#eee3d3]" />

              {isApproved ? (
                <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-center">
                  <BadgeCheck
                    size={32}
                    className="mx-auto text-green-700"
                  />

                  <p className="mt-3 font-bold text-green-800">
                    التسجيل معتمد
                  </p>

                  <p className="mt-2 text-sm leading-6 text-green-700">
                    تم تفعيل وصول المتدرب إلى محتوى البرنامج.
                  </p>
                </div>
              ) : canReview ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={
                      handleApprove
                    }
                    disabled={
                      Boolean(
                        actionLoading
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3.5 font-bold text-white disabled:opacity-50"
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

                    اعتماد السداد والتسجيل
                  </button>

                  <button
                    type="button"
                    onClick={
                      handleReject
                    }
                    disabled={
                      Boolean(
                        actionLoading
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-300 bg-red-50 px-5 py-3.5 font-bold text-red-700 disabled:opacity-50"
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

                  <div className="rounded-xl bg-[#faf8f4] p-4 text-xs leading-6 text-[#758397]">
                    عند الرفض سيتمكن المتدرب من رفع إيصال جديد من صفحة تسجيل البرنامج.
                  </div>
                </div>
              ) : Number(
                  registration.amount_due
                ) === 0 &&
                registration.status ===
                  "approved" ? (
                <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-center">
                  <CheckCircle2
                    size={30}
                    className="mx-auto text-green-700"
                  />

                  <p className="mt-3 font-bold text-green-800">
                    تسجيل مجاني معتمد
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-[#ead8b9] bg-[#fff8ed] p-4">
                  <div className="flex items-start gap-3">
                    <Clock3
                      size={20}
                      className="mt-1 shrink-0 text-[#b88739]"
                    />

                    <p className="text-sm font-bold leading-7 text-[#8a682f]">
                      هذا الطلب غير جاهز للاعتماد حاليًا.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-5 rounded-xl bg-[#f8f5ef] p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={18}
                    className="mt-1 shrink-0 text-[#b88739]"
                  />

                  <p className="text-xs leading-6 text-[#758397]">
                    الاعتماد والرفض يتمان من خلال دوال آمنة في قاعدة البيانات ومقيدان بصلاحية الإدارة.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function StatusBanner({
  registration,
}: {
  registration: Registration;
}) {
  const approved =
    registration.status ===
      "approved" &&
    registration.payment_status ===
      "paid";

  const rejected =
    registration.status ===
      "rejected" ||
    registration.payment_status ===
      "rejected";

  if (approved) {
    return (
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-5">
        <CheckCircle2
          size={22}
          className="mt-1 shrink-0 text-green-700"
        />

        <div>
          <p className="font-bold text-green-800">
            تم اعتماد التسجيل
          </p>

          <p className="mt-1 text-sm leading-7 text-green-700">
            أصبح المتدرب قادرًا على الدخول إلى محتوى البرنامج حسب صلاحيات الباقة.
          </p>
        </div>
      </div>
    );
  }

  if (rejected) {
    return (
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
        <XCircle
          size={22}
          className="mt-1 shrink-0 text-red-600"
        />

        <div>
          <p className="font-bold text-red-700">
            تم رفض السداد
          </p>

          <p className="mt-1 text-sm leading-7 text-red-600">
            يمكن للمتدرب الآن العودة إلى صفحة التسجيل ورفع إيصال جديد.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#ead8b9] bg-[#fff8ed] p-5">
      <Clock3
        size={22}
        className="mt-1 shrink-0 text-[#b88739]"
      />

      <div>
        <p className="font-bold text-[#9d6d2a]">
          الطلب بانتظار المراجعة
        </p>

        <p className="mt-1 text-sm leading-7 text-[#80683e]">
          راجعي بيانات التسجيل وإيصال السداد قبل اتخاذ قرار الاعتماد أو الرفض.
        </p>
      </div>
    </div>
  );
}

function Card({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </div>

        <h2 className="text-lg font-bold sm:text-xl">
          {title}
        </h2>
      </div>

      {children}
    </section>
  );
}

function Info({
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
      <div className="flex items-center gap-2 text-xs text-[#7c8898]">
        {icon}

        <span>
          {label}
        </span>
      </div>

      <p className="mt-2 break-words font-bold">
        {value}
      </p>
    </div>
  );
}

function PackageFeature({
  label,
  active,
}: {
  label: string;
  active: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl p-3 text-sm font-bold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-[#f3f4f6] text-[#8a96a5]"
      }`}
    >
      {active ? (
        <CheckCircle2
          size={16}
        />
      ) : (
        <XCircle
          size={16}
        />
      )}

      {label}
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f0ebe3] pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-[#7c8898]">
        {label}
      </span>

      <span className="max-w-[190px] text-left text-sm font-bold">
        {value}
      </span>
    </div>
  );
}
