import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  MessageSquareText,
  Phone,
  RotateCcw,
  UserCheck,
  UserRound,
  UserRoundX,
  XCircle,
} from "lucide-react";

const request = {
  id: 1,
  name: "سارة محمد العتيبي",
  email: "sara@example.com",
  phone: "0551234567",
  requestDate: "27 سبتمبر 2026",
  status: "بانتظار القبول",
};

const statusHistory = [
  {
    id: 1,
    title: "تم إرسال طلب العضوية",
    date: "27 سبتمبر 2026 - 9:20 م",
    description: "تم استلام طلب العضوية وإضافته إلى قائمة المراجعة.",
    status: "completed",
  },
  {
    id: 2,
    title: "بانتظار مراجعة الإدارة",
    date: "27 سبتمبر 2026 - 9:21 م",
    description: "لم يتم اتخاذ قرار على الطلب حتى الآن.",
    status: "pending",
  },
];

export default function MembershipRequestPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-[1450px] px-5 py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer/memberships"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى طلبات العضوية
            </Link>

            <h1 className="text-3xl font-bold lg:text-4xl">
              تفاصيل طلب العضوية
            </h1>

            <p className="mt-2 text-[#758397]">
              مراجعة بيانات الطلب واتخاذ الإجراء المناسب.
            </p>
          </div>

          <MembershipStatus value={request.status} />
        </div>

        {/* بطاقة العضو */}
        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#f4eadb] text-[#b88739]">
                <UserRound size={36} />
              </div>

              <div>
                <h2 className="text-2xl font-bold">
                  {request.name}
                </h2>

                <p className="mt-2 text-sm text-[#758397]">
                  طلب عضوية رقم #{request.id}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <InfoPill
                icon={<CalendarDays size={15} />}
                text={request.requestDate}
              />

              <InfoPill
                icon={<Phone size={15} />}
                text={request.phone}
              />

              <InfoPill
                icon={<Mail size={15} />}
                text={request.email}
              />
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* المحتوى الرئيسي */}
          <section className="space-y-6">
            {/* بيانات الطلب */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <SectionHeader
                icon={<BadgeCheck size={20} />}
                title="بيانات طلب العضوية"
              />

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <InfoItem
                  label="الاسم"
                  value={request.name}
                />

                <InfoItem
                  label="رقم الجوال"
                  value={request.phone}
                  icon={<Phone size={15} />}
                />

                <InfoItem
                  label="البريد الإلكتروني"
                  value={request.email}
                  icon={<Mail size={15} />}
                />

                <InfoItem
                  label="تاريخ تقديم الطلب"
                  value={request.requestDate}
                  icon={<CalendarDays size={15} />}
                />
              </div>
            </div>

            {/* سجل الحالة */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <SectionHeader
                icon={<Clock3 size={20} />}
                title="سجل حالة الطلب"
              />

              <div className="mt-6 space-y-5">
                {statusHistory.map((item, index) => (
                  <div
                    key={item.id}
                    className="relative flex gap-4"
                  >
                    {index < statusHistory.length - 1 && (
                      <div className="absolute right-[17px] top-9 h-[calc(100%+4px)] w-px bg-[#e4dccf]" />
                    )}

                    <div
                      className={`relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        item.status === "completed"
                          ? "bg-[#eaf6ef] text-[#3d875f]"
                          : "bg-[#fff4df] text-[#ad772c]"
                      }`}
                    >
                      {item.status === "completed" ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <Clock3 size={18} />
                      )}
                    </div>

                    <div className="flex-1 rounded-xl bg-[#faf8f4] p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <h3 className="font-bold">
                          {item.title}
                        </h3>

                        <span className="text-xs text-[#8a96a5]">
                          {item.date}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-[#758397]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ملاحظات الإدارة */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <SectionHeader
                icon={<MessageSquareText size={20} />}
                title="ملاحظات الإدارة"
              />

              <textarea
                rows={5}
                placeholder="اكتبي ملاحظة داخلية عن طلب العضوية..."
                className="input-style mt-6 resize-none"
              />

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  className="rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white"
                >
                  حفظ الملاحظة
                </button>
              </div>
            </div>
          </section>

          {/* الإجراءات */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold">
                حالة الطلب
              </h3>

              <div className="mt-5 rounded-xl bg-[#faf8f4] p-5 text-center">
                <MembershipStatus value={request.status} />

                <p className="mt-3 text-sm leading-6 text-[#758397]">
                  هذا الطلب بانتظار اتخاذ قرار من الإدارة.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-bold">
                إجراءات الطلب
              </h3>

              <button
                type="button"
                className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 font-bold text-[#3d875f]"
              >
                <UserCheck size={18} />
                قبول العضوية
              </button>

              <button
                type="button"
                className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#fdecec] px-4 py-3 font-bold text-[#b94a4a]"
              >
                <XCircle size={18} />
                رفض الطلب
              </button>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#d66b6b] px-4 py-3 font-bold text-[#b94a4a]"
              >
                <UserRoundX size={18} />
                إيقاف العضوية
              </button>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <h3 className="mb-3 text-lg font-bold">
                بعد قبول العضوية
              </h3>

              <p className="text-sm leading-7 text-[#758397]">
                بعد الموافقة سيُطلب من المتدرب استكمال بياناته الشخصية:
                الهوية، تاريخ الميلاد، النوع، المؤهل وجهة العمل.
              </p>

              <Link
                href="/profile/complete"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a]"
              >
                معاينة صفحة استكمال البيانات
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <h3 className="mb-3 text-lg font-bold">
                إعادة التفعيل
              </h3>

              <p className="mb-4 text-sm leading-6 text-[#758397]">
                يظهر هذا الإجراء عند إيقاف العضوية.
              </p>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a]"
              >
                <RotateCcw size={17} />
                إعادة تفعيل العضوية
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
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </span>

      <h2 className="text-xl font-bold">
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
    <span className="inline-flex items-center gap-2 rounded-full bg-[#faf8f4] px-4 py-2 text-sm font-bold">
      <span className="text-[#b88739]">
        {icon}
      </span>
      {text}
    </span>
  );
}

function MembershipStatus({
  value,
}: {
  value: string;
}) {
  let className = "bg-[#f1f1f1] text-[#666]";

  if (value === "بانتظار القبول") {
    className = "bg-[#fff4df] text-[#ad772c]";
  }

  if (value === "مقبول") {
    className = "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "مرفوض") {
    className = "bg-[#fdecec] text-[#b94a4a]";
  }

  if (value === "موقوف") {
    className = "bg-[#eef0f3] text-[#5e6773]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-bold ${className}`}
    >
      {value}
    </span>
  );
}