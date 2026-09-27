import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  FileText,
  GraduationCap,
  IdCard,
  Mail,
  Pencil,
  Phone,
  Upload,
  UserRound,
  UsersRound,
} from "lucide-react";

const trainee = {
  id: 1,
  name: "سارة محمد العتيبي",
  nationalId: "10********",
  phone: "0551234567",
  email: "sara@example.com",
  birthDate: "15 مارس 1992",
  gender: "أنثى",
  qualification: "بكالوريوس",
  employer: "إدارة التعليم",
  registrationDate: "27 سبتمبر 2026",
  profileStatus: "مكتمل",
  membershipStatus: "مقبولة",
};

const traineeCourses = [
  {
    id: 1,
    title: "تطبيقات الذكاء الاصطناعي في التعليم",
    type: "متزامن",
    registrationDate: "27 سبتمبر 2026",
    amount: "350 ريال",
    paymentStatus: "مسدد",
    certificateStatus: "لم تصدر",
  },
  {
    id: 2,
    title: "استراتيجيات التدريب الحديثة",
    type: "غير متزامن",
    registrationDate: "10 أغسطس 2026",
    amount: "250 ريال",
    paymentStatus: "مسدد",
    certificateStatus: "صدرت",
  },
];

export default function TraineeProfilePage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-[1500px] px-5 py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer/trainees"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى المتدربين
            </Link>

            <h1 className="text-3xl font-bold lg:text-4xl">
              ملف المتدرب
            </h1>

            <p className="mt-2 text-[#758397]">
              عرض البيانات الشخصية والدورات والمدفوعات والشهادات.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-[#b88739] px-5 py-3 font-bold text-[#9d6d2a]"
            >
              <Pencil size={17} />
              تعديل البيانات
            </button>

            <button
              type="button"
              className="flex items-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white"
            >
              <Upload size={17} />
              رفع شهادة
            </button>
          </div>
        </div>

        {/* بطاقة المتدرب */}
        <section className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#f4eadb] text-[#b88739]">
                <UserRound size={36} />
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-bold">
                    {trainee.name}
                  </h2>

                  <StatusPill
                    value={trainee.membershipStatus}
                    variant="green"
                  />
                </div>

                <p className="text-sm text-[#758397]">
                  عضو منذ {trainee.registrationDate}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <StatusPill
                value={`الملف: ${trainee.profileStatus}`}
                variant="green"
              />

              <StatusPill
                value={trainee.gender}
                variant="blue"
              />

              <StatusPill
                value={trainee.qualification}
                variant="gold"
              />
            </div>
          </div>
        </section>

        {/* الإحصائيات */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="الدورات المسجل فيها"
            value="2"
            icon={<BookOpen size={22} />}
          />

          <StatCard
            title="المبالغ المسددة"
            value="600 ريال"
            icon={<CircleDollarSign size={22} />}
          />

          <StatCard
            title="الشهادات الصادرة"
            value="1"
            icon={<GraduationCap size={22} />}
          />

          <StatCard
            title="الدورات المكتملة"
            value="1"
            icon={<CheckCircle2 size={22} />}
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* المحتوى الرئيسي */}
          <section className="space-y-6">
            {/* البيانات الشخصية */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <SectionHeader
                icon={<IdCard size={20} />}
                title="البيانات الشخصية"
              />

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <InfoItem label="الاسم الرباعي" value={trainee.name} />
                <InfoItem label="رقم الهوية" value={trainee.nationalId} />

                <InfoItem
                  label="رقم الجوال"
                  value={trainee.phone}
                  icon={<Phone size={15} />}
                />

                <InfoItem
                  label="البريد الإلكتروني"
                  value={trainee.email}
                  icon={<Mail size={15} />}
                />

                <InfoItem
                  label="تاريخ الميلاد"
                  value={trainee.birthDate}
                  icon={<CalendarDays size={15} />}
                />

                <InfoItem
                  label="النوع"
                  value={trainee.gender}
                  icon={<UsersRound size={15} />}
                />

                <InfoItem
                  label="المؤهل العلمي"
                  value={trainee.qualification}
                  icon={<GraduationCap size={15} />}
                />

                <InfoItem
                  label="جهة العمل"
                  value={trainee.employer}
                />
              </div>
            </div>

            {/* الدورات */}
            <div className="overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm">
              <div className="border-b border-[#eee8df] px-6 py-5">
                <SectionHeader
                  icon={<BookOpen size={20} />}
                  title="الدورات المسجل فيها"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px]">
                  <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                    <tr>
                      <th className="px-5 py-4 text-right">
                        الدورة
                      </th>
                      <th className="px-5 py-4 text-right">
                        نوع التدريب
                      </th>
                      <th className="px-5 py-4 text-right">
                        تاريخ التسجيل
                      </th>
                      <th className="px-5 py-4 text-right">
                        الرسوم
                      </th>
                      <th className="px-5 py-4 text-right">
                        السداد
                      </th>
                      <th className="px-5 py-4 text-right">
                        الشهادة
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {traineeCourses.map((course) => (
                      <tr
                        key={course.id}
                        className="border-t border-[#f0ebe3] text-sm"
                      >
                        <td className="px-5 py-4 font-bold">
                          {course.title}
                        </td>

                        <td className="px-5 py-4">
                          {course.type}
                        </td>

                        <td className="px-5 py-4">
                          {course.registrationDate}
                        </td>

                        <td className="px-5 py-4">
                          {course.amount}
                        </td>

                        <td className="px-5 py-4">
                          <StatusPill
                            value={course.paymentStatus}
                            variant="green"
                          />
                        </td>

                        <td className="px-5 py-4">
                          <StatusPill
                            value={course.certificateStatus}
                            variant={
                              course.certificateStatus === "صدرت"
                                ? "green"
                                : "blue"
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ملاحظات الإدارة */}
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <SectionHeader
                icon={<FileText size={20} />}
                title="ملاحظات الإدارة"
              />

              <textarea
                rows={5}
                placeholder="اكتبي أي ملاحظات داخلية عن المتدرب..."
                className="input-style mt-6 resize-none"
              />

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  className="rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white"
                >
                  حفظ الملاحظات
                </button>
              </div>
            </div>
          </section>

          {/* العمود الجانبي */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <SectionHeader
                icon={<BadgeCheck size={20} />}
                title="حالة العضوية"
              />

              <div className="mt-5 space-y-4">
                <InfoItem
                  label="حالة العضوية"
                  value="مقبولة"
                />

                <InfoItem
                  label="حالة الملف"
                  value="مكتمل"
                />

                <InfoItem
                  label="تاريخ التسجيل"
                  value={trainee.registrationDate}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-bold">
                إجراءات العضوية
              </h3>

              <button
                type="button"
                className="mb-3 w-full rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a]"
              >
                إعادة إرسال طلب استكمال البيانات
              </button>

              <button
                type="button"
                className="w-full rounded-xl border border-[#d66b6b] px-4 py-3 font-bold text-[#b94a4a]"
              >
                إيقاف العضوية
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee5d8] bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-[#728196]">
          {title}
        </span>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>
      </div>

      <div className="text-3xl font-bold">
        {value}
      </div>
    </div>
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
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </span>

      <h3 className="text-xl font-bold">
        {title}
      </h3>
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

        <span>{value}</span>
      </div>
    </div>
  );
}

function StatusPill({
  value,
  variant,
}: {
  value: string;
  variant: "green" | "blue" | "gold";
}) {
  const styles = {
    green: "bg-[#eaf6ef] text-[#3d875f]",
    blue: "bg-[#eef4ff] text-[#37689d]",
    gold: "bg-[#fff4df] text-[#ad772c]",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${styles[variant]}`}
    >
      {value}
    </span>
  );
}