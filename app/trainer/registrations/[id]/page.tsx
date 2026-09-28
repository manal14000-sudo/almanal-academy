"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Mail,
  Phone,
  UserRound,
  Video,
  WalletCards,
} from "lucide-react";

type TrainingType =
  | "حضوري مباشر"
  | "عن بُعد مباشر"
  | "غير متزامن";

type RegistrationStatus =
  | "مؤكد"
  | "بانتظار التأكيد"
  | "ملغي";

type PaymentStatus =
  | "مسدد"
  | "غير مسدد"
  | "مجاني";

type RegistrationDetails = {
  id: number;
  traineeName: string;
  email: string;
  phone: string;
  courseName: string;
  trainingType: TrainingType;
  registrationDate: string;
  courseStartDate: string;
  paymentStatus: PaymentStatus;
  amount: number;
  status: RegistrationStatus;
  paymentMethod: string;
  referenceNumber: string;
  notes: string;
};

const registrations: RegistrationDetails[] = [
  {
    id: 1,
    traineeName: "سارة محمد العتيبي",
    email: "sara@example.com",
    phone: "0551234567",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    trainingType: "عن بُعد مباشر",
    registrationDate: "28 سبتمبر 2026",
    courseStartDate: "5 أكتوبر 2026",
    paymentStatus: "مسدد",
    amount: 300,
    status: "مؤكد",
    paymentMethod: "تحويل بنكي",
    referenceNumber: "REG-2026-001",
    notes: "تم تأكيد التسجيل والسداد.",
  },
  {
    id: 2,
    traineeName: "نورة أحمد القحطاني",
    email: "noura@example.com",
    phone: "0509876543",
    courseName: "استراتيجيات التدريب الحديثة",
    trainingType: "حضوري مباشر",
    registrationDate: "27 سبتمبر 2026",
    courseStartDate: "10 أكتوبر 2026",
    paymentStatus: "مسدد",
    amount: 450,
    status: "مؤكد",
    paymentMethod: "تحويل بنكي",
    referenceNumber: "REG-2026-002",
    notes: "تم اعتماد التسجيل.",
  },
  {
    id: 3,
    traineeName: "محمد عبدالله الشهري",
    email: "mohammed@example.com",
    phone: "0535554321",
    courseName: "تصميم المحتوى التعليمي",
    trainingType: "غير متزامن",
    registrationDate: "27 سبتمبر 2026",
    courseStartDate: "متاح مباشرة",
    paymentStatus: "غير مسدد",
    amount: 200,
    status: "بانتظار التأكيد",
    paymentMethod: "غير محدد",
    referenceNumber: "REG-2026-003",
    notes: "بانتظار إتمام السداد.",
  },
];

export default function RegistrationDetailsPage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const registrationId = Number(rawId);

  const registration =
    registrations.find(
      (item) => item.id === registrationId
    ) ?? registrations[0];

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer/registrations"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى التسجيلات
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              تفاصيل التسجيل
            </h1>

            <p className="mt-2 text-sm leading-7 text-[#758397] sm:text-base">
              مراجعة بيانات تسجيل المتدرب في الدورة وحالة
              السداد والتأكيد.
            </p>
          </div>

          <RegistrationStatusBadge
            value={registration.status}
          />
        </div>

        {/* بطاقة المتدرب */}
        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#f4eadb] text-[#b88739] sm:h-20 sm:w-20 sm:rounded-3xl">
                <UserRound size={34} />
              </div>

              <div>
                <h2 className="text-xl font-bold sm:text-2xl">
                  {registration.traineeName}
                </h2>

                <p className="mt-2 text-sm text-[#758397]">
                  تسجيل رقم #{registration.id}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <InfoPill
                icon={<Mail size={15} />}
                text={registration.email}
              />

              <InfoPill
                icon={<Phone size={15} />}
                text={registration.phone}
              />

              <InfoPill
                icon={<CalendarDays size={15} />}
                text={registration.registrationDate}
              />
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* المحتوى الرئيسي */}
          <section className="space-y-6">
            {/* بيانات الدورة */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<GraduationCap size={20} />}
                title="بيانات الدورة"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="اسم الدورة"
                  value={registration.courseName}
                />

                <InfoItem
                  label="نوع التدريب"
                  value={registration.trainingType}
                  icon={<Video size={15} />}
                />

                <InfoItem
                  label="تاريخ التسجيل"
                  value={registration.registrationDate}
                  icon={<CalendarDays size={15} />}
                />

                <InfoItem
                  label="بداية الدورة"
                  value={registration.courseStartDate}
                  icon={<Clock3 size={15} />}
                />
              </div>
            </div>

            {/* بيانات السداد */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<WalletCards size={20} />}
                title="بيانات السداد"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="حالة السداد"
                  value={registration.paymentStatus}
                />

                <InfoItem
                  label="المبلغ"
                  value={
                    registration.amount === 0
                      ? "مجاني"
                      : `${registration.amount} ر.س`
                  }
                />

                <InfoItem
                  label="طريقة السداد"
                  value={registration.paymentMethod}
                />

                <InfoItem
                  label="الرقم المرجعي"
                  value={registration.referenceNumber}
                />
              </div>
            </div>

            {/* الملاحظات */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<BadgeCheck size={20} />}
                title="ملاحظات التسجيل"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-4 text-sm leading-7 text-[#6f7d8f]">
                {registration.notes}
              </div>
            </div>
          </section>

          {/* الجانب */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                حالة التسجيل
              </h3>

              <div className="mt-5 rounded-xl bg-[#faf8f4] p-5 text-center">
                <RegistrationStatusBadge
                  value={registration.status}
                />

                <p className="mt-3 text-sm leading-6 text-[#758397]">
                  {getRegistrationStatusDescription(
                    registration.status
                  )}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 text-lg font-bold">
                حالة السداد
              </h3>

              <PaymentStatusBadge
                value={registration.paymentStatus}
              />

              <p className="mt-3 text-sm leading-6 text-[#758397]">
                {registration.paymentStatus === "مسدد"
                  ? "تم تسجيل السداد لهذه الدورة."
                  : registration.paymentStatus === "مجاني"
                  ? "هذه الدورة مجانية ولا تتطلب سدادًا."
                  : "لم يتم تسجيل السداد حتى الآن."}
              </p>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 text-lg font-bold">
                إجراءات التسجيل
              </h3>

              {registration.status !== "مؤكد" && (
                <button
                  type="button"
                  className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 font-bold text-[#3d875f]"
                >
                  <CheckCircle2 size={18} />
                  تأكيد التسجيل
                </button>
              )}

              <button
                type="button"
                className="w-full rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a]"
              >
                تحديث بيانات التسجيل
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
  icon: ReactNode;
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
  icon?: ReactNode;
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

        <span>{value}</span>
      </div>
    </div>
  );
}

function InfoPill({
  icon,
  text,
}: {
  icon: ReactNode;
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
  value: RegistrationStatus;
}) {
  let className = "bg-[#f1f1f1] text-[#666]";

  if (value === "مؤكد") {
    className = "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "بانتظار التأكيد") {
    className = "bg-[#fff4df] text-[#ad772c]";
  }

  if (value === "ملغي") {
    className = "bg-[#fdecec] text-[#b94a4a]";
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
  value: PaymentStatus;
}) {
  let className = "bg-[#f1f1f1] text-[#666]";

  if (value === "مسدد") {
    className = "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "غير مسدد") {
    className = "bg-[#fdecec] text-[#b94a4a]";
  }

  if (value === "مجاني") {
    className = "bg-[#edf3fb] text-[#496d9b]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function getRegistrationStatusDescription(
  value: RegistrationStatus
) {
  if (value === "مؤكد") {
    return "تم تأكيد تسجيل المتدرب في هذه الدورة.";
  }

  if (value === "بانتظار التأكيد") {
    return "التسجيل بانتظار التأكيد أو استكمال السداد.";
  }

  return "تم إلغاء هذا التسجيل.";
}
