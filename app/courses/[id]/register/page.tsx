"use client";

import Link from "next/link";
import { formatDateRangeDual } from "@/lib/dates";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  MessageCircle,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Upload,
  WalletCards,
  XCircle,
} from "lucide-react";

import {
  useParams,
} from "next/navigation";

type Course = {
  id: string;
  title: string;
  short_description: string | null;
  training_type: string;
  registration_open: boolean;
  certificate_enabled: boolean;
  contact_whatsapp: string | null;
  contact_email: string | null;
  start_at: string | null;
  end_at: string | null;
  schedule_note: string | null;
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
  extra_benefits?: string | null;
  materials_download_allowed: boolean;
  is_active: boolean;
};

type AcademySettings = {
  academy_name: string | null;
  whatsapp_number: string | null;
  contact_email: string | null;
  bank_account_id: string | null;
  payment_instructions: string | null;
};

type BankAccount = {
  id: string;
  account_name: string;
  bank_name: string;
  beneficiary_name: string;
  iban: string;
  account_number: string | null;
  qr_code_url: string | null;
};

type Registration = {
  id: string;
  course_id: string;
  trainee_id: string;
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

function storagePathEncode(
  path: string
) {
  return path
    .split("/")
    .map(
      (part) =>
        encodeURIComponent(
          part
        )
    )
    .join("/");
}

function registrationStatusInfo(
  registration: Registration
) {
  if (
    registration.status ===
      "approved" ||
    registration.payment_status ===
      "paid"
  ) {
    return {
      title:
        "تم اعتماد التسجيل",
      description:
        "تم اعتماد تسجيلك وأصبح محتوى البرنامج متاحًا لك.",
      type: "approved" as const,
    };
  }

  if (
    registration.status ===
      "under_review" ||
    registration.status ===
      "payment_uploaded" ||
    registration.payment_status ===
      "receipt_uploaded"
  ) {
    return {
      title:
        "بانتظار مراجعة السداد",
      description:
        "تم استلام طلب التسجيل وإيصال السداد، وهو الآن بانتظار مراجعة الإدارة.",
      type: "review" as const,
    };
  }

  if (
    registration.status ===
      "pending_payment" ||
    registration.payment_status ===
      "unpaid"
  ) {
    return {
      title:
        "بانتظار السداد",
      description:
        "لديك تسجيل سابق في هذا البرنامج، ويمكنك إكمال السداد ورفع الإيصال.",
      type: "pending" as const,
    };
  }

  if (
    registration.status ===
      "rejected" ||
    registration.payment_status ===
      "rejected"
  ) {
    return {
      title:
        "تم رفض السداد السابق",
      description:
        "يمكنك مراجعة بيانات السداد ورفع إيصال جديد لإعادة إرسال الطلب.",
      type: "rejected" as const,
    };
  }

  if (
    registration.status ===
    "cancelled"
  ) {
    return {
      title:
        "تم إلغاء التسجيل السابق",
      description:
        "يمكنك التسجيل في البرنامج مرة أخرى إذا رغبت.",
      type: "rejected" as const,
    };
  }

  return {
    title:
      "حالة التسجيل",
    description:
      "يوجد لديك تسجيل سابق في هذا البرنامج.",
    type: "review" as const,
  };
}

export default function CourseRegistrationPage() {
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
    selectedPackageId,
    setSelectedPackageId,
  ] =
    useState("");

  const [
    settings,
    setSettings,
  ] =
    useState<AcademySettings | null>(
      null
    );

  const [
    bankAccount,
    setBankAccount,
  ] =
    useState<BankAccount | null>(
      null
    );

  const [
    existingRegistration,
    setExistingRegistration,
  ] =
    useState<Registration | null>(
      null
    );

  const [
    receiptFile,
    setReceiptFile,
  ] =
    useState<File | null>(
      null
    );

  const [
    paymentDate,
    setPaymentDate,
  ] =
    useState("");

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    submitting,
    setSubmitting,
  ] =
    useState(false);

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
    copied,
    setCopied,
  ] =
    useState(false);

  const [discountCode, setDiscountCode] = useState("");
  const [discountChecking, setDiscountChecking] = useState(false);
  const [discountMsg, setDiscountMsg] = useState("");
  const [discountInfo, setDiscountInfo] = useState<{
    discount: number;
    final_price: number;
    remaining: number | null;
  } | null>(null);

  const selectedPackage =
    useMemo(() => {
      return (
        packages.find(
          (item) =>
            item.id ===
            selectedPackageId
        ) || null
      );
    }, [
      packages,
      selectedPackageId,
    ]);

  const isFree =
    useMemo(() => {
      if (
        !selectedPackage
      ) {
        return false;
      }

      return (
        Number(
          selectedPackage.price
        ) === 0
      );
    }, [
      selectedPackage,
    ]);

  const registrationInfo =
    useMemo(() => {
      if (
        !existingRegistration
      ) {
        return null;
      }

      return registrationStatusInfo(
        existingRegistration
      );
    }, [
      existingRegistration,
    ]);

  const registrationLocked =
    useMemo(() => {
      if (
        !existingRegistration
      ) {
        return false;
      }

      return (
        existingRegistration.status ===
          "payment_uploaded" ||
        existingRegistration.status ===
          "under_review" ||
        existingRegistration.status ===
          "approved" ||
        existingRegistration.payment_status ===
          "receipt_uploaded" ||
        existingRegistration.payment_status ===
          "paid"
      );
    }, [
      existingRegistration,
    ]);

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
      !supabaseKey
    ) {
      setError(
        "إعدادات Supabase غير مكتملة."
      );

      setLoading(false);

      return;
    }

    if (!accessToken) {
      const next =
        `/courses/${courseId}/register`;

      localStorage.setItem(
        "academy_return_to",
        next
      );

      window.location.href =
        `/login?next=${encodeURIComponent(
          next
        )}`;

      return;
    }

    try {
      const headers = {
        apikey:
          supabaseKey,

        Authorization:
          `Bearer ${accessToken}`,
      };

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
        localStorage.setItem(
          "academy_return_to",
          `/courses/${courseId}/register`
        );

        window.location.href =
          `/login?next=${encodeURIComponent(
            `/courses/${courseId}/register`
          )}`;

        return;
      }

      const user =
        await userResponse.json();

      if (!user?.id) {
        throw new Error(
          "تعذر التعرف على حساب المستخدم."
        );
      }

      const courseResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}&status=eq.published&is_visible=eq.true&select=id,title,short_description,training_type,registration_open,certificate_enabled,contact_whatsapp,contact_email,start_at,end_at,schedule_note`,
          {
            headers,
            cache:
              "no-store",
          }
        );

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
          "الدورة غير موجودة أو غير متاحة للتسجيل."
        );
      }

      const currentCourse =
        courseData[0];

      if (
        !currentCourse.registration_open
      ) {
        throw new Error(
          "التسجيل في هذه الدورة مغلق حاليًا."
        );
      }

      setCourse(
        currentCourse
      );

      const packagesResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_packages?course_id=eq.${encodeURIComponent(
            courseId
          )}&is_active=eq.true&select=*&order=sort_order.asc`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        !packagesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل باقات الدورة."
        );
      }

      const packagesData:
        CoursePackage[] =
        await packagesResponse.json();

      setPackages(
        packagesData
      );

      if (
        packagesData.length >
        0
      ) {
        setSelectedPackageId(
          packagesData[0].id
        );
      }

      const registrationResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
            courseId
          )}&trainee_id=eq.${encodeURIComponent(
            user.id
          )}&select=*&order=created_at.desc&limit=1`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        registrationResponse.ok
      ) {
        const registrations:
          Registration[] =
          await registrationResponse.json();

        if (
          registrations.length >
          0
        ) {
          const registration =
            registrations[0];

          setExistingRegistration(
            registration
          );

          if (
            registration.package_id &&
            packagesData.some(
              (item) =>
                item.id ===
                registration.package_id
            )
          ) {
            setSelectedPackageId(
              registration.package_id
            );
          }
        } else {
          setExistingRegistration(
            null
          );
        }
      }

      const settingsResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/academy_settings?select=academy_name,whatsapp_number,contact_email,bank_account_id,payment_instructions&limit=1`,
          {
            headers,
            cache:
              "no-store",
          }
        );

      if (
        settingsResponse.ok
      ) {
        const settingsData:
          AcademySettings[] =
          await settingsResponse.json();

        if (
          settingsData.length >
          0
        ) {
          const currentSettings =
            settingsData[0];

          setSettings(
            currentSettings
          );

          if (
            currentSettings
              .bank_account_id
          ) {
            const bankResponse =
              await fetch(
                `${supabaseUrl}/rest/v1/bank_accounts?id=eq.${encodeURIComponent(
                  currentSettings.bank_account_id
                )}&is_active=eq.true&select=id,account_name,bank_name,beneficiary_name,iban,account_number,qr_code_url&limit=1`,
                {
                  headers,
                  cache:
                    "no-store",
                }
              );

            if (
              bankResponse.ok
            ) {
              const bankData:
                BankAccount[] =
                await bankResponse.json();

              if (
                bankData.length >
                0
              ) {
                setBankAccount(
                  bankData[0]
                );
              }
            }
          }
        }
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

  useEffect(() => {
    setDiscountInfo(null);
    setDiscountMsg("");
  }, [selectedPackageId]);

  async function applyDiscount() {
    const code = discountCode.trim();
    setDiscountInfo(null);
    setDiscountMsg("");
    if (!code || !selectedPackage) return;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const accessToken = getAccessToken();
    if (!supabaseUrl || !supabaseKey || !accessToken) {
      setDiscountMsg("انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول من جديد.");
      return;
    }
    setDiscountChecking(true);
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/rpc/validate_discount_code`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          p_course_id: courseId,
          p_package_id: selectedPackage.id,
          p_code: code,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.valid) {
        setDiscountInfo({
          discount: Number(data.discount),
          final_price: Number(data.final_price),
          remaining: data.remaining === null ? null : Number(data.remaining),
        });
        setDiscountMsg(data.message || "تم تطبيق الخصم");
      } else {
        setDiscountMsg(data?.message || "تعذر التحقق من كود الخصم.");
      }
    } catch {
      setDiscountMsg("تعذر التحقق من كود الخصم.");
    } finally {
      setDiscountChecking(false);
    }
  }

  async function copyIban() {
    if (
      !bankAccount?.iban
    ) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        bankAccount.iban
      );

      setCopied(true);

      window.setTimeout(
        () => {
          setCopied(false);
        },
        1800
      );
    } catch {
      setError(
        "تعذر نسخ الآيبان. يمكنك نسخه يدويًا."
      );
    }
  }

  function handleReceiptFile(
    event:
      React.ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target
        .files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
    ];

    if (
      !allowedTypes.includes(
        file.type
      )
    ) {
      setError(
        "الإيصال يجب أن يكون JPG أو PNG أو PDF."
      );

      setReceiptFile(
        null
      );

      return;
    }

    if (
      file.size >
      10 *
        1024 *
        1024
    ) {
      setError(
        "حجم الإيصال يجب ألا يتجاوز 10 MB."
      );

      setReceiptFile(
        null
      );

      return;
    }

    setReceiptFile(
      file
    );

    setError("");
  }

  async function handleFreeRegistration() {
    setError("");
    setSuccess("");

    if (
      !selectedPackage
    ) {
      setError(
        "يرجى اختيار الباقة."
      );

      return;
    }

    if (
      !isFree
    ) {
      setError(
        "هذه الباقة ليست مجانية."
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
        "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى."
      );

      return;
    }

    setSubmitting(true);

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/register_free_course`,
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
                p_course_id:
                  courseId,

                p_package_id:
                  selectedPackage.id,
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
            "تعذر إتمام التسجيل المجاني."
        );
      }

      setSuccess(
        result?.already_registered
          ? "أنت مسجل بالفعل في هذا البرنامج."
          : "تم تسجيلك في البرنامج المجاني بنجاح."
      );

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء التسجيل المجاني."
      );
    } finally {
      setSubmitting(
        false
      );
    }
  }

  async function handlePaidSubmit() {
    setError("");
    setSuccess("");

    if (
      registrationLocked
    ) {
      setError(
        "لديك طلب تسجيل قائم بالفعل في هذه الدورة."
      );

      return;
    }

    if (
      !selectedPackage
    ) {
      setError(
        "يرجى اختيار الباقة."
      );

      return;
    }

    if (
      isFree
    ) {
      await handleFreeRegistration();

      return;
    }

    if (
      !receiptFile
    ) {
      setError(
        "يرجى رفع إيصال السداد."
      );

      return;
    }

    if (
      !bankAccount
    ) {
      setError(
        "بيانات الحساب البنكي غير متاحة حاليًا."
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

    setSubmitting(true);

    let uploadedPath =
      "";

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

      if (!user?.id) {
        throw new Error(
          "تعذر التعرف على المستخدم."
        );
      }

      const checkResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
            courseId
          )}&trainee_id=eq.${encodeURIComponent(
            user.id
          )}&select=*&order=created_at.desc&limit=1`,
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
        checkResponse.ok
      ) {
        const checkData:
          Registration[] =
          await checkResponse.json();

        const latest =
          checkData[0];

        if (
          latest &&
          (
            latest.status ===
              "payment_uploaded" ||
            latest.status ===
              "under_review" ||
            latest.status ===
              "approved" ||
            latest.payment_status ===
              "receipt_uploaded" ||
            latest.payment_status ===
              "paid"
          )
        ) {
          setExistingRegistration(
            latest
          );

          throw new Error(
            "لديك طلب تسجيل قائم بالفعل لهذه الدورة."
          );
        }
      }

      const extension =
        receiptFile.name
          .split(".")
          .pop() ||
        "file";

      const safeFileName =
        `receipt-${Date.now()}.${extension}`;

      uploadedPath =
        `${user.id}/${courseId}/${safeFileName}`;

      const storageResponse =
        await fetch(
          `${supabaseUrl}/storage/v1/object/payment-receipts/${storagePathEncode(
            uploadedPath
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
                receiptFile.type,

              "x-upsert":
                "false",
            },

            body:
              receiptFile,
          }
        );

      if (
        !storageResponse.ok
      ) {
        const result =
          await storageResponse
            .json()
            .catch(
              () =>
                null
            );

        throw new Error(
          result?.message ||
            "تعذر رفع إيصال السداد."
        );
      }

      const rpcResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/submit_course_payment`,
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
                p_course_id:
                  courseId,

                p_package_id:
                  selectedPackage.id,

                p_receipt_file_path:
                  uploadedPath,

                p_receipt_file_name:
                  receiptFile.name,

                p_payment_date:
                  paymentDate ||
                  null,

                p_discount_code:
                  discountInfo
                    ? discountCode.trim()
                    : null,
              }),
          }
        );

      if (
        !rpcResponse.ok
      ) {
        const result =
          await rpcResponse
            .json()
            .catch(
              () =>
                null
            );

        try {
          await fetch(
            `${supabaseUrl}/storage/v1/object/payment-receipts/${storagePathEncode(
              uploadedPath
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
        } catch {}

        throw new Error(
          result?.message ||
            "تعذر إرسال طلب التسجيل."
        );
      }

      setSuccess(
        "تم رفع الإيصال وإرسال طلب التسجيل بنجاح. طلبك الآن بانتظار مراجعة واعتماد السداد."
      );

      setReceiptFile(
        null
      );

      await loadPage();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء إرسال الطلب."
      );
    } finally {
      setSubmitting(
        false
      );
    }
  }

  const whatsappNumber =
    course
      ?.contact_whatsapp ||
    settings
      ?.whatsapp_number ||
    "";

  const contactEmail =
    course
      ?.contact_email ||
    settings
      ?.contact_email ||
    "";

  const whatsappUrl =
    whatsappNumber
      ? `https://wa.me/${whatsappNumber.replace(
          /\D/g,
          ""
        )}?text=${encodeURIComponent(
          `السلام عليكم، لدي استفسار بخصوص دورة ${
            course?.title ||
            ""
          }`
        )}`
      : "";

  const emailUrl =
    contactEmail
      ? `mailto:${contactEmail}?subject=${encodeURIComponent(
          `استفسار بخصوص دورة ${
            course?.title ||
            ""
          }`
        )}`
      : "";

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
            جاري تحميل بيانات الدورة...
          </p>
        </div>
      </main>
    );
  }

  if (!course) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f8f5ef] px-4 py-12"
      >
        <div className="mx-auto max-w-xl rounded-3xl border border-[#eee3d3] bg-white p-7 text-center shadow-sm">
          <GraduationCap
            size={42}
            className="mx-auto text-[#b88739]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#102f4c]">
            تعذر فتح التسجيل
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            {error ||
              "الدورة غير متاحة للتسجيل حاليًا."}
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
      <div className="mx-auto max-w-[1350px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mb-7">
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
            التسجيل في البرنامج
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl lg:text-4xl">
            {course.title}
          </h1>

          {course.short_description && (
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              {
                course.short_description
              }
            </p>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold leading-7 text-green-700">
            <CheckCircle2
              size={20}
              className="mt-1 shrink-0"
            />

            {success}
          </div>
        )}

        {registrationInfo && (
          <RegistrationStatusCard
            info={
              registrationInfo
            }
            courseId={
              courseId
            }
          />
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_390px]">
          <section className="space-y-6">
            <Card
              icon={
                <PackageCheck
                  size={21}
                />
              }
              title="اختيار الباقة"
              subtitle={
                registrationLocked
                  ? "الباقة المرتبطة بطلب التسجيل الحالي"
                  : "اختر الباقة المناسبة لك"
              }
            >
              {packages.length ===
              0 ? (
                <div className="rounded-xl bg-[#fff4df] p-4 text-sm font-bold text-[#ad772c]">
                  لم تتم إضافة باقات لهذه
                  الدورة بعد.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {packages.map(
                    (
                      item
                    ) => {
                      const selected =
                        selectedPackageId ===
                        item.id;

                      return (
                        <button
                          key={
                            item.id
                          }
                          type="button"
                          disabled={
                            registrationLocked
                          }
                          onClick={() =>
                            setSelectedPackageId(
                              item.id
                            )
                          }
                          className={`rounded-2xl border p-5 text-right transition ${
                            selected
                              ? "border-[#b88739] bg-[#fffaf2] shadow-sm"
                              : "border-[#eee3d3] bg-white hover:border-[#c9aa78]"
                          } ${
                            registrationLocked
                              ? "cursor-not-allowed opacity-80"
                              : ""
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-lg font-bold">
                                {
                                  item.name
                                }
                              </h3>

                              {item.description && (
                                <p className="mt-2 text-sm leading-6 text-[#758397]">
                                  {
                                    item.description
                                  }
                                </p>
                              )}
                            </div>

                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                                selected
                                  ? "border-[#b88739] bg-[#b88739] text-white"
                                  : "border-[#d6cfc5]"
                              }`}
                            >
                              {selected && (
                                <Check
                                  size={14}
                                />
                              )}
                            </span>
                          </div>

                          <div className="mt-5 text-2xl font-bold">
                            {Number(
                              item.price
                            ) === 0
                              ? "مجانية"
                              : `${Number(
                                  item.price
                                ).toLocaleString()} ر.س`}
                          </div>

                          <div className="mt-4 space-y-2 text-sm text-[#657487]">
                            {item.includes_certificate && (
                              <Benefit text="تشمل الشهادة" />
                            )}

                            {item.includes_materials && (
                              <Benefit text="تشمل الحقيبة التدريبية" />
                            )}

                            {item.includes_recordings && (
                              <Benefit
                                text={
                                  item.recordings_access_days
                                    ? `تشمل التسجيلات لمدة ${item.recordings_access_days} يوم`
                                    : "تشمل تسجيلات الدورة"
                                }
                              />
                            )}

                            {(item.extra_benefits || "")
                              .split("\n")
                              .map((line) => line.trim())
                              .filter(Boolean)
                              .map((line) => (
                                <Benefit
                                  key={line}
                                  text={line}
                                />
                              ))}
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              )}
            </Card>

            {!registrationLocked &&
              isFree && (
                <div className="rounded-3xl border border-green-200 bg-green-50 p-6 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                      <Sparkles
                        size={23}
                      />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-green-800">
                        هذه الباقة مجانية
                      </h2>

                      <p className="mt-2 text-sm leading-7 text-green-800/80">
                        لا تحتاج إلى تحويل
                        بنكي أو رفع إيصال.
                        اضغط الزر أدناه لإتمام
                        التسجيل مباشرة.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={
                      submitting ||
                      !selectedPackage
                    }
                    onClick={
                      handleFreeRegistration
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          size={19}
                          className="animate-spin"
                        />

                        جاري التسجيل...
                      </>
                    ) : (
                      <>
                        <CheckCircle2
                          size={19}
                        />

                        التسجيل مجانًا
                      </>
                    )}
                  </button>
                </div>
              )}

            {!registrationLocked &&
              !isFree && (
                <>
                  <Card
                    icon={
                      <Banknote
                        size={21}
                      />
                    }
                    title="بيانات التحويل البنكي"
                    subtitle="حوّل قيمة الباقة ثم ارفع الإيصال"
                  >
                    {bankAccount ? (
                      <div className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                          <Info
                            label="البنك"
                            value={
                              bankAccount.bank_name
                            }
                          />

                          <Info
                            label="اسم المستفيد"
                            value={
                              bankAccount.beneficiary_name
                            }
                          />
                        </div>

                        <div className="rounded-2xl border border-[#eadfce] bg-[#fffaf2] p-5">
                          <p className="text-xs text-[#7c8898]">
                            رقم الآيبان
                          </p>

                          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p
                              dir="ltr"
                              className="break-all text-lg font-bold"
                            >
                              {
                                bankAccount.iban
                              }
                            </p>

                            <button
                              type="button"
                              onClick={
                                copyIban
                              }
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-2.5 text-sm font-bold text-[#9d6d2a]"
                            >
                              {copied ? (
                                <>
                                  <Check
                                    size={16}
                                  />

                                  تم النسخ
                                </>
                              ) : (
                                <>
                                  <Copy
                                    size={16}
                                  />

                                  نسخ الآيبان
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {bankAccount.account_number && (
                          <Info
                            label="رقم الحساب"
                            value={
                              bankAccount.account_number
                            }
                          />
                        )}

                        {bankAccount.qr_code_url && (
                          <div className="rounded-2xl bg-[#faf8f4] p-5 text-center">
                            <p className="mb-4 text-sm font-bold">
                              باركود التحويل
                            </p>

                            <img
                              src={
                                bankAccount.qr_code_url
                              }
                              alt="باركود التحويل"
                              className="mx-auto max-h-56 rounded-xl object-contain"
                            />
                          </div>
                        )}

                        {settings?.payment_instructions && (
                          <div className="rounded-xl bg-[#faf8f4] p-4 text-sm leading-7 text-[#657487]">
                            {
                              settings.payment_instructions
                            }
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-xl bg-[#fff4df] p-4 text-sm font-bold leading-7 text-[#ad772c]">
                        بيانات الحساب البنكي
                        غير متاحة حاليًا.
                      </div>
                    )}
                  </Card>

                  <Card
                    icon={
                      <ReceiptText
                        size={21}
                      />
                    }
                    title="رفع إيصال السداد"
                    subtitle="بعد التحويل ارفع صورة الإيصال أو PDF"
                  >
                    <div className="grid gap-5 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-bold">
                          إيصال السداد *
                        </label>

                        <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#ddccb5] bg-[#fcfaf6] p-5 text-center">
                          <Upload
                            size={32}
                            className="text-[#b88739]"
                          />

                          <p className="mt-3 font-bold">
                            اختيار الإيصال
                          </p>

                          <p className="mt-1 text-xs text-[#8a96a5]">
                            JPG أو PNG أو PDF
                            — بحد أقصى 10 MB
                          </p>

                          {receiptFile && (
                            <div className="mt-4 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold">
                              <FileText
                                size={15}
                              />

                              {
                                receiptFile.name
                              }
                            </div>
                          )}

                          <input
                            type="file"
                            accept="image/jpeg,image/png,application/pdf"
                            onChange={
                              handleReceiptFile
                            }
                            className="hidden"
                          />
                        </label>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-bold">
                          تاريخ التحويل
                        </label>

                        <input
                          type="date"
                          value={
                            paymentDate
                          }
                          onChange={(
                            event
                          ) =>
                            setPaymentDate(
                              event.target
                                .value
                            )
                          }
                          className="input-style"
                        />

                        <div className="mt-4 rounded-xl bg-[#faf8f4] p-4">
                          <p className="text-xs text-[#7c8898]">
                            بعد الإرسال
                          </p>

                          <p className="mt-2 font-bold text-[#ad772c]">
                            بانتظار اعتماد
                            السداد
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <div className="rounded-2xl border border-[#eadfce] bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3">
                      <ShieldCheck
                        size={22}
                        className="mt-1 shrink-0 text-[#b88739]"
                      />

                      <div>
                        <h3 className="font-bold">
                          بعد إرسال الطلب
                        </h3>

                        <p className="mt-2 text-sm leading-7 text-[#657487]">
                          تتم مراجعة إيصال
                          السداد، وبعد اعتماده
                          يتم تفعيل محتوى الدورة
                          والمواد التي تشملها
                          الباقة.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={
                        submitting ||
                        !selectedPackage ||
                        !receiptFile ||
                        !bankAccount
                      }
                      onClick={
                        handlePaidSubmit
                      }
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2
                            size={19}
                            className="animate-spin"
                          />

                          جاري إرسال الطلب...
                        </>
                      ) : (
                        <>
                          <CreditCard
                            size={19}
                          />

                          لقد سددت — إرسال
                          الطلب
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
          </section>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 xl:sticky xl:top-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  <WalletCards
                    size={23}
                  />
                </div>

                <div>
                  <p className="text-xs text-[#7c8898]">
                    ملخص التسجيل
                  </p>

                  <p className="mt-1 font-bold">
                    {course.title}
                  </p>

                  {(course.start_at || course.schedule_note) && (
                    <p className="mt-1 text-xs leading-6 text-[#7c8898]">
                      {formatDateRangeDual(course.start_at, course.end_at, "")}
                      {course.schedule_note
                        ? ` — ${course.schedule_note}`
                        : ""}
                    </p>
                  )}
                </div>
              </div>

              {selectedPackage ? (
                <div className="mt-6 space-y-4">
                  <SummaryRow
                    label="الباقة"
                    value={
                      selectedPackage.name
                    }
                  />

                  <SummaryRow
                    label="السعر"
                    value={
                      isFree
                        ? "مجانية"
                        : `${Number(
                            selectedPackage.price
                          ).toLocaleString()} ر.س`
                    }
                  />

                  {!isFree && (
                    <div className="rounded-xl bg-[#faf8f4] p-3">
                      <label className="mb-2 block text-xs font-bold text-[#657487]">
                        لديك كود خصم؟
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={discountCode}
                          onChange={(event) => {
                            setDiscountCode(event.target.value);
                            setDiscountInfo(null);
                            setDiscountMsg("");
                          }}
                          dir="ltr"
                          placeholder="CODE"
                          className="input-style min-w-0 flex-1 uppercase"
                        />
                        <button
                          type="button"
                          onClick={applyDiscount}
                          disabled={discountChecking || !discountCode.trim()}
                          className="rounded-xl bg-[#102f4c] px-4 text-sm font-bold text-white disabled:opacity-50"
                        >
                          {discountChecking ? "..." : "تطبيق"}
                        </button>
                      </div>
                      {discountMsg && (
                        <p
                          className={`mt-2 text-xs font-bold ${
                            discountInfo ? "text-green-700" : "text-red-600"
                          }`}
                        >
                          {discountMsg}
                          {discountInfo && discountInfo.remaining !== null
                            ? ` — متبقي ${discountInfo.remaining} مقعد بالخصم`
                            : ""}
                        </p>
                      )}
                    </div>
                  )}

                  {discountInfo && (
                    <>
                      <SummaryRow
                        label="الخصم"
                        value={`- ${discountInfo.discount.toLocaleString()} ر.س`}
                      />
                      <SummaryRow
                        label="المبلغ المطلوب تحويله"
                        value={`${discountInfo.final_price.toLocaleString()} ر.س`}
                      />
                    </>
                  )}

                  <SummaryRow
                    label="الحقيبة"
                    value={
                      selectedPackage.includes_materials
                        ? "مشمولة"
                        : "غير مشمولة"
                    }
                  />

                  <SummaryRow
                    label="التسجيلات"
                    value={
                      selectedPackage.includes_recordings
                        ? "مشمولة"
                        : "غير مشمولة"
                    }
                  />

                  <SummaryRow
                    label="الشهادة"
                    value={
                      selectedPackage.includes_certificate
                        ? "مشمولة"
                        : "غير مشمولة"
                    }
                  />
                </div>
              ) : (
                <p className="mt-5 text-sm text-[#7c8898]">
                  اختر إحدى الباقات.
                </p>
              )}
            </div>

            {(whatsappUrl ||
              emailUrl) && (
              <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
                <h3 className="font-bold">
                  تحتاج مساعدة؟
                </h3>

                <p className="mt-2 text-sm leading-7 text-[#7c8898]">
                  يمكن التواصل معنا بخصوص
                  التسجيل أو السداد.
                </p>

                <div className="mt-4 space-y-3">
                  {whatsappUrl && (
                    <a
                      href={
                        whatsappUrl
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 font-bold text-[#3d875f]"
                    >
                      <MessageCircle
                        size={18}
                      />

                      واتساب
                    </a>
                  )}

                  {emailUrl && (
                    <a
                      href={
                        emailUrl
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#ded5c7] px-4 py-3 font-bold"
                    >
                      <Mail
                        size={18}
                      />

                      البريد الإلكتروني
                    </a>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

function RegistrationStatusCard({
  info,
  courseId,
}: {
  info: {
    title: string;
    description: string;
    type:
      | "approved"
      | "review"
      | "pending"
      | "rejected";
  };

  courseId: string;
}) {
  const approved =
    info.type ===
    "approved";

  const rejected =
    info.type ===
    "rejected";

  return (
    <div
      className={`mb-6 rounded-2xl border p-5 shadow-sm ${
        approved
          ? "border-green-200 bg-green-50"
          : rejected
            ? "border-red-200 bg-red-50"
            : "border-[#ead8b9] bg-[#fff8ed]"
      }`}
    >
      <div className="flex items-start gap-3">
        {approved ? (
          <CheckCircle2
            size={23}
            className="mt-0.5 shrink-0 text-green-700"
          />
        ) : rejected ? (
          <XCircle
            size={23}
            className="mt-0.5 shrink-0 text-red-600"
          />
        ) : (
          <Clock3
            size={23}
            className="mt-0.5 shrink-0 text-[#b88739]"
          />
        )}

        <div className="flex-1">
          <h2
            className={`font-bold ${
              approved
                ? "text-green-800"
                : rejected
                  ? "text-red-700"
                  : "text-[#9d6d2a]"
            }`}
          >
            {info.title}
          </h2>

          <p
            className={`mt-2 text-sm leading-7 ${
              approved
                ? "text-green-800/80"
                : rejected
                  ? "text-red-700/80"
                  : "text-[#80683e]"
            }`}
          >
            {
              info.description
            }
          </p>

          {approved && (
            <Link
              href={`/courses/${courseId}/content`}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-bold text-white"
            >
              <GraduationCap
                size={17}
              />

              الدخول إلى محتوى البرنامج
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function Card({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </div>

        <div>
          <h2 className="text-lg font-bold sm:text-xl">
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-[#7c8898]">
            {subtitle}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

function Benefit({
  text,
}: {
  text: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2
        size={15}
        className="shrink-0 text-[#3d875f]"
      />

      {text}
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <p className="text-xs text-[#7c8898]">
        {label}
      </p>

      <p className="mt-2 break-all font-bold">
        {value}
      </p>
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

      <span className="text-left text-sm font-bold">
        {value}
      </span>
    </div>
  );
}
