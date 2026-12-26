"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  FileImage,
  GraduationCap,
  Loader2,
  Pencil,
  ReceiptText,
  Settings,
  Users,
  Video,
  WalletCards,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
  short_description: string | null;
  description: string | null;
  training_type: string;
  price: number;
  seats: number | null;
  status: "draft" | "published" | "archived";
  registration_open: boolean;
  is_visible: boolean;
  start_at: string | null;
  end_at: string | null;
  certificate_enabled: boolean;
  brochure_url: string | null;
};

type Registration = {
  id: string;
  registration_status: string;
  payment_status: string;
};

type Session = {
  id: string;
  status: string;
};

type ContentItem = {
  id: string;
};

function getAccessToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function formatDate(value: string | null) {
  if (!value) return "غير محدد";

  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function getTrainingTypeLabel(type: string) {
  switch (type) {
    case "live_remote":
      return "متزامن عن بُعد";

    case "in_person":
      return "حضوري";

    case "asynchronous":
      return "غير متزامن";

    case "synchronous":
      return "متزامن";

    default:
      return type || "غير محدد";
  }
}

function getStatusInfo(status: Course["status"]) {
  if (status === "published") {
    return {
      label: "منشورة",
      className: "bg-green-50 text-green-700",
    };
  }

  if (status === "archived") {
    return {
      label: "مؤرشفة",
      className: "bg-slate-100 text-slate-600",
    };
  }

  return {
    label: "مسودة",
    className: "bg-[#e3efec] text-[#2a6670]",
  };
}

export default function TrainerCourseDashboardPage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const courseId = String(rawId || "");

  const [course, setCourse] = useState<Course | null>(null);

  const [registrations, setRegistrations] =
    useState<Registration[]>([]);

  const [sessions, setSessions] =
    useState<Session[]>([]);

  const [contentItems, setContentItems] =
    useState<ContentItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!courseId) return;

    loadPage();
  }, [courseId]);

  const registrationStats = useMemo(() => {
    const approved = registrations.filter(
      (item) =>
        item.registration_status === "approved"
    ).length;

    const waitingPayment = registrations.filter(
      (item) =>
        item.registration_status === "pending_payment"
    ).length;

    const receiptUploaded = registrations.filter(
      (item) =>
        item.registration_status === "payment_uploaded" ||
        item.payment_status === "receipt_uploaded"
    ).length;

    const paid = registrations.filter(
      (item) =>
        item.payment_status === "paid"
    ).length;

    return {
      total: registrations.length,
      approved,
      waitingPayment,
      receiptUploaded,
      paid,
    };
  }, [registrations]);

  const liveSession =
    sessions.find(
      (item) => item.status === "live"
    ) || null;

  async function loadPage() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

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
      apikey: supabaseKey,
      Authorization: `Bearer ${accessToken}`,
    };

    try {
      const [
        courseResponse,
        registrationsResponse,
        sessionsResponse,
        contentResponse,
      ] = await Promise.all([
        fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}&select=id,title,short_description,description,training_type,price,seats,status,registration_open,is_visible,start_at,end_at,certificate_enabled,brochure_url&limit=1`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
            courseId
          )}&select=id,registration_status,payment_status`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/course_sessions?course_id=eq.${encodeURIComponent(
            courseId
          )}&select=id,status`,
          {
            headers,
            cache: "no-store",
          }
        ),

        fetch(
          `${supabaseUrl}/rest/v1/course_content_items?course_id=eq.${encodeURIComponent(
            courseId
          )}&select=id`,
          {
            headers,
            cache: "no-store",
          }
        ),
      ]);

      if (!courseResponse.ok) {
        throw new Error(
          "تعذر تحميل بيانات الدورة."
        );
      }

      const courseData: Course[] =
        await courseResponse.json();

      if (!courseData.length) {
        throw new Error(
          "لم يتم العثور على الدورة."
        );
      }

      setCourse(courseData[0]);

      if (registrationsResponse.ok) {
        const registrationData: Registration[] =
          await registrationsResponse.json();

        setRegistrations(
          registrationData
        );
      }

      if (sessionsResponse.ok) {
        const sessionsData: Session[] =
          await sessionsResponse.json();

        setSessions(
          sessionsData
        );
      }

      if (contentResponse.ok) {
        const contentData: ContentItem[] =
          await contentResponse.json();

        setContentItems(
          contentData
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
            جاري تحميل الدورة...
          </p>
        </div>
      </main>
    );
  }

  if (!course) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f2f7f6] px-4 py-12"
      >
        <div className="mx-auto max-w-xl rounded-3xl border border-[#cfe0dc] bg-white p-7 text-center">
          <GraduationCap
            size={44}
            className="mx-auto text-[#2a6670]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#1d3540]">
            تعذر فتح الدورة
          </h1>

          <p className="mt-3 text-[#4a6470]">
            {error || "الدورة غير موجودة."}
          </p>
        </div>
      </main>
    );
  }

  const statusInfo =
    getStatusInfo(course.status);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f2f7f6] text-[#1d3540]"
    >
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-10">
        {/* الرأس */}
        <div className="mb-7">
          <Link
            href="/trainer/courses"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
          >
            <ArrowRight size={16} />
            العودة إلى الدورات
          </Link>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${statusInfo.className}`}
                >
                  {statusInfo.label}
                </span>

                <span className="rounded-full bg-[#e3efec] px-3 py-1 text-xs font-bold text-[#2a6670]">
                  {getTrainingTypeLabel(
                    course.training_type
                  )}
                </span>

                {course.registration_open ? (
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                    التسجيل مفتوح
                  </span>
                ) : (
                  <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                    التسجيل مغلق
                  </span>
                )}
              </div>

              <h1 className="keep-colors mt-4 inline-block rounded-full bg-[#e3c27e] px-7 py-2.5 text-2xl font-bold text-[#1d3540] shadow-[0_10px_24px_-10px_rgba(227,194,126,0.9)] sm:text-3xl lg:text-4xl">
                {course.title}
              </h1>

              {course.short_description && (
                <p className="mt-3 max-w-3xl text-sm leading-7 text-[#4a6470] sm:text-base">
                  {course.short_description}
                </p>
              )}
            </div>

            <Link
              href={`/trainer/courses/${courseId}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2a6670] bg-white px-5 py-3 font-bold text-[#2a6670]"
            >
              <Pencil size={17} />
              تعديل بيانات الدورة
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {/* اللقاء المباشر */}
        {liveSession && (
          <Link
            href={`/trainer/courses/${courseId}/sessions`}
            className="mb-7 flex items-center justify-between gap-4 rounded-2xl bg-red-600 p-5 text-white shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="relative flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-50" />
                <span className="relative inline-flex h-4 w-4 rounded-full bg-white" />
              </span>

              <div>
                <p className="font-bold">
                  يوجد لقاء مباشر الآن
                </p>

                <p className="mt-1 text-sm text-red-100">
                  الضغط على لإدارة اللقاء وإنهائه
                </p>
              </div>
            </div>

            <Video size={24} />
          </Link>
        )}

        {/* الإحصائيات */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            icon={<Users size={21} />}
            label="إجمالي المسجلين"
            value={registrationStats.total}
          />

          <StatCard
            icon={<CheckCircle2 size={21} />}
            label="المعتمدون"
            value={registrationStats.approved}
          />

          <StatCard
            icon={<ReceiptText size={21} />}
            label="إيصالات للمراجعة"
            value={registrationStats.receiptUploaded}
          />

          <StatCard
            icon={<CircleDollarSign size={21} />}
            label="تم السداد"
            value={registrationStats.paid}
          />

          <StatCard
            icon={<Video size={21} />}
            label="اللقاءات"
            value={sessions.length}
          />
        </div>

        {/* معلومات مختصرة */}
        <section className="mt-7 rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">
            معلومات الدورة
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoBox
              label="بداية الدورة"
              value={formatDate(course.start_at)}
            />

            <InfoBox
              label="نهاية الدورة"
              value={formatDate(course.end_at)}
            />

            <InfoBox
              label="السعر الأساسي"
              value={
                Number(course.price) === 0
                  ? "مجانية"
                  : `${Number(
                      course.price
                    ).toLocaleString()} ر.س`
              }
            />

            <InfoBox
              label="المقاعد"
              value={
                course.seats
                  ? `${course.seats} مقعد`
                  : "غير محدودة"
              }
            />
          </div>
        </section>

        {/* أدوات الإدارة */}
        <section className="mt-8">
          <div className="mb-5">
            <h2 className="text-xl font-bold">
              إدارة الدورة
            </h2>

            <p className="mt-1 text-sm text-[#4a6470]">
              جميع أدوات الدورة من مكان واحد.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <ManagementCard
              href={`/trainer/courses/${courseId}/sessions`}
              icon={<CalendarDays size={25} />}
              title="اللقاءات والمحاضرات"
              description="المواعيد، Zoom، التنبيهات، فتح وإغلاق اللقاء والتسجيلات."
              badge={`${sessions.length} لقاء`}
            />

            <ManagementCard
              href={`/trainer/courses/${courseId}/content`}
              icon={<BookOpen size={25} />}
              title="المحتوى والحقيبة"
              description="PDF وWord وPowerPoint والصور والروابط وملفات المحاضرات."
              badge={`${contentItems.length} عنصر`}
            />

            <ManagementCard
              href={`/trainer/courses/${courseId}/brochure`}
              icon={<FileImage size={25} />}
              title="بروشور الدورة"
              description="رفع بروشور عالي الجودة وعرضه للزوار والمتدربين."
              badge={
                course.brochure_url
                  ? "مضاف"
                  : "غير مضاف"
              }
            />

            <ManagementCard
              href={`/trainer/registrations?course=${courseId}`}
              icon={<Users size={25} />}
              title="المسجلون"
              description="عرض طلبات التسجيل وحالة كل متدرب واعتماد التسجيل."
              badge={`${registrationStats.total} مسجل`}
            />

            <ManagementCard
              href={`/trainer/payments?course=${courseId}`}
              icon={<WalletCards size={25} />}
              title="السداد والإيصالات"
              description="مراجعة إيصالات التحويل واعتماد السداد وتفعيل الدورة."
              badge={
                registrationStats.receiptUploaded > 0
                  ? `${registrationStats.receiptUploaded} للمراجعة`
                  : "لا توجد معلقة"
              }
            />

            <ManagementCard
              href={`/courses/${courseId}`}
              icon={<GraduationCap size={25} />}
              title="معاينة صفحة المتدرب"
              description="مشاهدة الدورة بالطريقة التي ستظهر بها للمتدرب."
              badge="معاينة"
            />
          </div>
        </section>

        {/* مراحل العمل */}
        <section className="mt-8 rounded-3xl border border-[#cfe0dc] bg-[#f2f7f6] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Settings
              size={22}
              className="mt-1 shrink-0 text-[#2a6670]"
            />

            <div>
              <h2 className="text-lg font-bold">
                تسلسل إدارة هذه الدورة
              </h2>

              <p className="mt-2 text-sm leading-7 text-[#4a6470]">
                تجهيز بيانات الدورة والبروشور، ثم إضافة اللقاءات
                والمحتوى والباقات. بعد فتح التسجيل ستظهر الطلبات
                والإيصالات هنا، وبعد اعتماد السداد يتم تفعيل
                الدورة للمتدرب.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[#4a6470]">
            {label}
          </p>

          <p className="mt-2 text-3xl font-bold text-[#1d3540]">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
          {icon}
        </div>
      </div>
    </div>
  );
}

function InfoBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-[#f2f7f6] p-4">
      <p className="text-xs text-[#4a6470]">
        {label}
      </p>

      <p className="mt-2 font-bold">
        {value}
      </p>
    </div>
  );
}

function ManagementCard({
  href,
  icon,
  title,
  description,
  badge,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  badge: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#d6bd96] hover:shadow-md sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e3efec] text-[#2a6670]">
          {icon}
        </div>

        <span className="rounded-full bg-[#f2f7f6] px-3 py-1 text-xs font-bold text-[#4a6470]">
          {badge}
        </span>
      </div>

      <h3 className="mt-5 text-lg font-bold group-hover:text-[#2a6670]">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-7 text-[#4a6470]">
        {description}
      </p>
    </Link>
  );
}
