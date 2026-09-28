"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Banknote,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Mail,
  Phone,
  ReceiptText,
  RotateCcw,
  UserRound,
  WalletCards,
} from "lucide-react";

type PaymentStatus =
  | "مسدد"
  | "بانتظار السداد"
  | "مسترد"
  | "ملغي";

type PaymentMethod =
  | "تحويل بنكي"
  | "بطاقة"
  | "نقدي"
  | "مجاني";

type PaymentDetails = {
  id: number;
  traineeName: string;
  email: string;
  phone: string;
  courseName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  paymentDate: string;
  referenceNumber: string;
  registrationNumber: string;
  createdAt: string;
  notes: string;
};

const payments: PaymentDetails[] = [
  {
    id: 1,
    traineeName: "سارة محمد العتيبي",
    email: "sara@example.com",
    phone: "0551234567",
    courseName: "تطبيقات الذكاء الاصطناعي في التعليم",
    amount: 300,
    paymentMethod: "تحويل بنكي",
    status: "مسدد",
    paymentDate: "28 سبتمبر 2026",
    referenceNumber: "PAY-2026-001",
    registrationNumber: "REG-2026-001",
    createdAt: "28 سبتمبر 2026 - 10:30 ص",
    notes: "تم تسجيل عملية السداد واعتمادها.",
  },
  {
    id: 2,
    traineeName: "نورة أحمد القحطاني",
    email: "noura@example.com",
    phone: "0509876543",
    courseName: "استراتيجيات التدريب الحديثة",
    amount: 450,
    paymentMethod: "بطاقة",
    status: "مسدد",
    paymentDate: "27 سبتمبر 2026",
    referenceNumber: "PAY-2026-002",
    registrationNumber: "REG-2026-002",
    createdAt: "27 سبتمبر 2026 - 7:45 م",
    notes: "تم السداد بنجاح.",
  },
  {
    id: 3,
    traineeName: "محمد عبدالله الشهري",
    email: "mohammed@example.com",
    phone: "0535554321",
    courseName: "تصميم المحتوى التعليمي",
    amount: 200,
    paymentMethod: "تحويل بنكي",
    status: "بانتظار السداد",
    paymentDate: "—",
    referenceNumber: "PAY-2026-003",
    registrationNumber: "REG-2026-003",
    createdAt: "27 سبتمبر 2026 - 5:15 م",
    notes: "لم يتم اعتماد السداد حتى الآن.",
  },
  {
    id: 4,
    traineeName: "ريم عبدالله الزهراني",
    email: "reem@example.com",
    phone: "0567890123",
    courseName: "مهارات الذكاء الاصطناعي للمدربين",
    amount: 0,
    paymentMethod: "مجاني",
    status: "مسدد",
    paymentDate: "26 سبتمبر 2026",
    referenceNumber: "FREE-2026-001",
    registrationNumber: "REG-2026-004",
    createdAt: "26 سبتمبر 2026 - 3:25 م",
    notes: "الدورة مجانية ولا تتطلب عملية سداد.",
  },
  {
    id: 5,
    traineeName: "خالد محمد الحربي",
    email: "khaled@example.com",
    phone: "0533332211",
    courseName: "التعلم المقلوب",
    amount: 150,
    paymentMethod: "بطاقة",
    status: "مسترد",
    paymentDate: "25 سبتمبر 2026",
    referenceNumber: "PAY-2026-004",
    registrationNumber: "REG-2026-005",
    createdAt: "25 سبتمبر 2026 - 1:10 م",
    notes: "تم تسجيل استرداد المبلغ.",
  },
];

export default function PaymentDetailsPage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const paymentId = Number(rawId);

  const payment =
    payments.find((item) => item.id === paymentId) ??
    payments[0];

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
              href="/trainer/payments"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى المدفوعات
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              تفاصيل عملية السداد
            </h1>

            <p className="mt-2 text-sm leading-7 text-[#758397] sm:text-base">
              مراجعة بيانات السداد المرتبطة بالمتدرب
              والدورة التدريبية.
            </p>
          </div>

          <PaymentStatusBadge value={payment.status} />
        </div>

        {/* بطاقة العملية */}
        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#f4eadb] text-[#b88739] sm:h-20 sm:w-20 sm:rounded-3xl">
                <WalletCards size={34} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#a8752e]">
                  {payment.referenceNumber}
                </p>

                <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                  {payment.traineeName}
                </h2>

                <p className="mt-2 text-sm text-[#758397]">
                  {payment.courseName}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#faf8f4] px-6 py-4">
              <p className="text-xs text-[#7c8898]">
                قيمة العملية
              </p>

              <p className="mt-1 text-2xl font-bold">
                {payment.amount === 0
                  ? "مجاني"
                  : `${payment.amount} ر.س`}
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* المحتوى الرئيسي */}
          <section className="space-y-6">
            {/* بيانات المتدرب */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<UserRound size={20} />}
                title="بيانات المتدرب"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="اسم المتدرب"
                  value={payment.traineeName}
                  icon={<UserRound size={15} />}
                />

                <InfoItem
                  label="البريد الإلكتروني"
                  value={payment.email}
                  icon={<Mail size={15} />}
                />

                <InfoItem
                  label="رقم الجوال"
                  value={payment.phone}
                  icon={<Phone size={15} />}
                />

                <InfoItem
                  label="رقم التسجيل"
                  value={payment.registrationNumber}
                  icon={<ReceiptText size={15} />}
                />
              </div>
            </div>

            {/* بيانات السداد */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<Banknote size={20} />}
                title="بيانات السداد"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoItem
                  label="قيمة العملية"
                  value={
                    payment.amount === 0
                      ? "مجاني"
                      : `${payment.amount} ر.س`
                  }
                  icon={<Banknote size={15} />}
                />

                <InfoItem
                  label="طريقة الدفع"
                  value={payment.paymentMethod}
                  icon={<CreditCard size={15} />}
                />

                <InfoItem
                  label="حالة السداد"
                  value={payment.status}
                  icon={<CheckCircle2 size={15} />}
                />

                <InfoItem
                  label="تاريخ السداد"
                  value={payment.paymentDate}
                  icon={<CalendarDays size={15} />}
                />

                <InfoItem
                  label="الرقم المرجعي"
                  value={payment.referenceNumber}
                  icon={<ReceiptText size={15} />}
                />

                <InfoItem
                  label="تاريخ إنشاء العملية"
                  value={payment.createdAt}
                  icon={<Clock3 size={15} />}
                />
              </div>
            </div>

            {/* الدورة */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<ReceiptText size={20} />}
                title="الدورة المرتبطة بالعملية"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-5">
                <p className="text-xs text-[#7c8898]">
                  اسم الدورة
                </p>

                <p className="mt-2 text-lg font-bold leading-7">
                  {payment.courseName}
                </p>
              </div>
            </div>

            {/* الملاحظات */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<ReceiptText size={20} />}
                title="الملاحظات"
              />

              <div className="mt-6 rounded-xl bg-[#faf8f4] p-4 text-sm leading-7 text-[#6f7d8f]">
                {payment.notes}
              </div>
            </div>
          </section>

          {/* الجانب */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                حالة العملية
              </h3>

              <div className="mt-5 rounded-xl bg-[#faf8f4] p-5 text-center">
                <PaymentStatusBadge value={payment.status} />

                <p className="mt-3 text-sm leading-6 text-[#758397]">
                  {getStatusDescription(payment.status)}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                ملخص السداد
              </h3>

              <div className="mt-5 space-y-4">
                <SummaryRow
                  label="المبلغ"
                  value={
                    payment.amount === 0
                      ? "مجاني"
                      : `${payment.amount} ر.س`
                  }
                />

                <SummaryRow
                  label="طريقة الدفع"
                  value={payment.paymentMethod}
                />

                <SummaryRow
                  label="تاريخ السداد"
                  value={payment.paymentDate}
                />

                <SummaryRow
                  label="الرقم المرجعي"
                  value={payment.referenceNumber}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 text-lg font-bold">
                إجراءات العملية
              </h3>

              {payment.status === "بانتظار السداد" && (
                <button
                  type="button"
                  className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 font-bold text-[#3d875f]"
                >
                  <CheckCircle2 size={18} />
                  تأكيد السداد
                </button>
              )}

              {payment.status === "مسدد" &&
                payment.amount > 0 && (
                  <button
                    type="button"
                    className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#edf3fb] px-4 py-3 font-bold text-[#496d9b]"
                  >
                    <RotateCcw size={18} />
                    تسجيل استرداد
                  </button>
                )}

              <button
                type="button"
                className="w-full rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a]"
              >
                تحديث بيانات العملية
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
          <span className="shrink-0 text-[#b88739]">
            {icon}
          </span>
        )}

        <span className="break-all">
          {value}
        </span>
      </div>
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

function PaymentStatusBadge({
  value,
}: {
  value: PaymentStatus;
}) {
  let className = "bg-[#f1f1f1] text-[#666]";

  if (value === "مسدد") {
    className = "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "بانتظار السداد") {
    className = "bg-[#fff4df] text-[#ad772c]";
  }

  if (value === "مسترد") {
    className = "bg-[#edf3fb] text-[#496d9b]";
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

function getStatusDescription(value: PaymentStatus) {
  if (value === "مسدد") {
    return "تم اعتماد عملية السداد لهذه الدورة.";
  }

  if (value === "بانتظار السداد") {
    return "العملية مسجلة وما زالت بانتظار إتمام أو اعتماد السداد.";
  }

  if (value === "مسترد") {
    return "تم تسجيل استرداد المبلغ لهذه العملية.";
  }

  return "تم إلغاء عملية السداد.";
}
