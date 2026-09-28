"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  Filter,
  GraduationCap,
  Laptop2,
  Mail,
  Phone,
  Search,
  UserRound,
  Users,
  Video,
  WalletCards,
  XCircle,
} from "lucide-react";

type TrainingType = "حضوري مباشر" | "عن بُعد مباشر" | "غير متزامن";
type RegistrationStatus = "مؤكد" | "بانتظار التأكيد" | "ملغي";
type PaymentStatus = "مسدد" | "غير مسدد" | "مجاني";

type Registration = {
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
};

const registrations: Registration[] = [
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
  },
  {
    id: 4,
    traineeName: "ريم عبدالله الزهراني",
    email: "reem@example.com",
    phone: "0567890123",
    courseName: "مهارات الذكاء الاصطناعي للمدربين",
    trainingType: "عن بُعد مباشر",
    registrationDate: "26 سبتمبر 2026",
    courseStartDate: "12 أكتوبر 2026",
    paymentStatus: "مجاني",
    amount: 0,
    status: "مؤكد",
  },
  {
    id: 5,
    traineeName: "خالد محمد الحربي",
    email: "khaled@example.com",
    phone: "0533332211",
    courseName: "التعلم المقلوب",
    trainingType: "غير متزامن",
    registrationDate: "25 سبتمبر 2026",
    courseStartDate: "متاح مباشرة",
    paymentStatus: "غير مسدد",
    amount: 150,
    status: "ملغي",
  },
];

export default function RegistrationsPage() {
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("الكل");
  const [typeFilter, setTypeFilter] = useState("الكل");
  const [statusFilter, setStatusFilter] = useState("الكل");

  const courses = useMemo(() => {
    return Array.from(
      new Set(registrations.map((item) => item.courseName))
    );
  }, []);

  const filteredRegistrations = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return registrations.filter((registration) => {
      const matchesSearch =
        !normalizedSearch ||
        registration.traineeName
          .toLowerCase()
          .includes(normalizedSearch) ||
        registration.email
          .toLowerCase()
          .includes(normalizedSearch) ||
        registration.phone.includes(normalizedSearch) ||
        registration.courseName
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesCourse =
        courseFilter === "الكل" ||
        registration.courseName === courseFilter;

      const matchesType =
        typeFilter === "الكل" ||
        registration.trainingType === typeFilter;

      const matchesStatus =
        statusFilter === "الكل" ||
        registration.status === statusFilter;

      return (
        matchesSearch &&
        matchesCourse &&
        matchesType &&
        matchesStatus
      );
    });
  }, [search, courseFilter, typeFilter, statusFilter]);

  const statistics = useMemo(() => {
    return {
      total: registrations.length,
      confirmed: registrations.filter(
        (item) => item.status === "مؤكد"
      ).length,
      pending: registrations.filter(
        (item) => item.status === "بانتظار التأكيد"
      ).length,
      paid: registrations.filter(
        (item) => item.paymentStatus === "مسدد"
      ).length,
    };
  }, []);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1550px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى لوحة المدرب
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              التسجيلات
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-7 text-[#758397] sm:text-base">
              متابعة تسجيل المتدربين والمتدربات في الدورات،
              ونوع التدريب، وحالة التسجيل والسداد.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white transition hover:bg-[#173e61] sm:w-auto"
          >
            <Download size={18} />
            تصدير Excel
          </button>
        </div>

        {/* الإحصائيات */}
        <section className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="إجمالي التسجيلات"
            value={statistics.total}
            icon={<Users size={22} />}
          />

          <StatCard
            title="التسجيلات المؤكدة"
            value={statistics.confirmed}
            icon={<CheckCircle2 size={22} />}
          />

          <StatCard
            title="بانتظار التأكيد"
            value={statistics.pending}
            icon={<Clock3 size={22} />}
          />

          <StatCard
            title="التسجيلات المسددة"
            value={statistics.paid}
            icon={<WalletCards size={22} />}
          />
        </section>

        {/* البحث والفلترة */}
        <section className="mb-7 rounded-2xl border border-[#eee3d3] bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#a8752e]">
            <Filter size={17} />
            البحث والفلترة
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
            <div className="relative">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="ابحث بالاسم أو البريد أو الجوال أو اسم الدورة..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={courseFilter}
              onChange={(event) =>
                setCourseFilter(event.target.value)
              }
              className="input-style"
            >
              <option value="الكل">جميع الدورات</option>

              {courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
              className="input-style"
            >
              <option value="الكل">كل أنواع التدريب</option>
              <option value="حضوري مباشر">
                حضوري مباشر
              </option>
              <option value="عن بُعد مباشر">
                عن بُعد مباشر
              </option>
              <option value="غير متزامن">
                غير متزامن
              </option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="input-style"
            >
              <option value="الكل">كل الحالات</option>
              <option value="مؤكد">مؤكد</option>
              <option value="بانتظار التأكيد">
                بانتظار التأكيد
              </option>
              <option value="ملغي">ملغي</option>
            </select>
          </div>
        </section>

        {/* الجوال والآيباد */}
        <section className="space-y-4 lg:hidden">
          <div className="mb-2">
            <h2 className="text-xl font-bold">
              سجل التسجيلات
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredRegistrations.length}
            </p>
          </div>

          {filteredRegistrations.length === 0 ? (
            <EmptyState />
          ) : (
            filteredRegistrations.map((registration) => (
              <article
                key={registration.id}
                className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">
                      {registration.traineeName}
                    </h3>

                    <p className="mt-1 text-xs text-[#8a96a5]">
                      تسجيل رقم #{registration.id}
                    </p>
                  </div>

                  <RegistrationStatus
                    value={registration.status}
                  />
                </div>

                <div className="mb-4 rounded-xl bg-[#faf8f4] p-4">
                  <div className="flex items-start gap-3">
                    <GraduationCap
                      size={18}
                      className="mt-1 shrink-0 text-[#b88739]"
                    />

                    <div>
                      <p className="text-xs text-[#7c8898]">
                        الدورة
                      </p>

                      <p className="mt-1 font-bold leading-6">
                        {registration.courseName}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <MobileInfo
                    icon={<Mail size={15} />}
                    label="البريد"
                    value={registration.email}
                  />

                  <MobileInfo
                    icon={<Phone size={15} />}
                    label="الجوال"
                    value={registration.phone}
                  />

                  <MobileInfo
                    icon={<CalendarDays size={15} />}
                    label="تاريخ التسجيل"
                    value={registration.registrationDate}
                  />

                  <MobileInfo
                    icon={<Clock3 size={15} />}
                    label="بداية الدورة"
                    value={registration.courseStartDate}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee8df] pt-4">
                  <div className="flex flex-wrap gap-2">
                    <TrainingTypeBadge
                      value={registration.trainingType}
                    />

                    <PaymentStatusBadge
                      value={registration.paymentStatus}
                    />
                  </div>

                  <Link
                    href={`/trainer/registrations/${registration.id}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 text-sm font-bold"
                  >
                    <Eye size={15} />
                    فتح التسجيل
                  </Link>
                </div>
              </article>
            ))
          )}
        </section>

        {/* الكمبيوتر */}
        <section className="hidden overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm lg:block">
          <div className="border-b border-[#eee8df] px-6 py-5">
            <h2 className="text-xl font-bold">
              سجل التسجيلات
            </h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredRegistrations.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1350px]">
              <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                <tr>
                  <th className="px-5 py-4 text-right">
                    المتدرب
                  </th>

                  <th className="px-5 py-4 text-right">
                    التواصل
                  </th>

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
                    بداية الدورة
                  </th>

                  <th className="px-5 py-4 text-right">
                    السداد
                  </th>

                  <th className="px-5 py-4 text-right">
                    المبلغ
                  </th>

                  <th className="px-5 py-4 text-right">
                    الحالة
                  </th>

                  <th className="px-5 py-4 text-right">
                    الإجراء
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredRegistrations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-6 py-14 text-center text-[#7c8898]"
                    >
                      لا توجد تسجيلات مطابقة.
                    </td>
                  </tr>
                ) : (
                  filteredRegistrations.map(
                    (registration) => (
                      <tr
                        key={registration.id}
                        className="border-t border-[#f0ebe3] text-sm"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                              <UserRound size={17} />
                            </div>

                            <span className="font-bold">
                              {registration.traineeName}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Mail
                                size={13}
                                className="text-[#8a96a5]"
                              />
                              <span dir="ltr">
                                {registration.email}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <Phone
                                size={13}
                                className="text-[#8a96a5]"
                              />
                              <span dir="ltr">
                                {registration.phone}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="max-w-[260px] px-5 py-4 font-bold leading-6">
                          {registration.courseName}
                        </td>

                        <td className="px-5 py-4">
                          <TrainingTypeBadge
                            value={registration.trainingType}
                          />
                        </td>

                        <td className="px-5 py-4">
                          {registration.registrationDate}
                        </td>

                        <td className="px-5 py-4">
                          {registration.courseStartDate}
                        </td>

                        <td className="px-5 py-4">
                          <PaymentStatusBadge
                            value={registration.paymentStatus}
                          />
                        </td>

                        <td className="px-5 py-4 font-bold">
                          {registration.amount === 0
                            ? "—"
                            : `${registration.amount} ر.س`}
                        </td>

                        <td className="px-5 py-4">
                          <RegistrationStatus
                            value={registration.status}
                          />
                        </td>

                        <td className="px-5 py-4">
                          <Link
                            href={`/trainer/registrations/${registration.id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 font-bold transition hover:bg-[#faf7f1]"
                          >
                            <Eye size={15} />
                            فتح التسجيل
                          </Link>
                        </td>
                      </tr>
                    )
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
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
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee5d8] bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
        <span className="text-xs leading-5 text-[#728196] sm:text-sm">
          {title}
        </span>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739] sm:h-11 sm:w-11">
          {icon}
        </span>
      </div>

      <div className="text-2xl font-bold sm:text-3xl">
        {value}
      </div>
    </div>
  );
}

function RegistrationStatus({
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
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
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
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function TrainingTypeBadge({
  value,
}: {
  value: TrainingType;
}) {
  let icon = <Laptop2 size={13} />;

  if (value === "عن بُعد مباشر") {
    icon = <Video size={13} />;
  }

  if (value === "حضوري مباشر") {
    icon = <Users size={13} />;
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[#f4eadb] px-3 py-1 text-xs font-bold text-[#9d6d2a]">
      {icon}
      {value}
    </span>
  );
}

function MobileInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-3">
      <div className="mb-1 flex items-center gap-2 text-xs text-[#7c8898]">
        <span className="text-[#b88739]">
          {icon}
        </span>
        {label}
      </div>

      <p className="break-all text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white px-5 py-12 text-center shadow-sm">
      <XCircle
        size={34}
        className="mx-auto text-[#c7b7a1]"
      />

      <h3 className="mt-4 font-bold">
        لا توجد تسجيلات
      </h3>

      <p className="mt-2 text-sm text-[#7c8898]">
        لا توجد نتائج مطابقة لخيارات البحث الحالية.
      </p>
    </div>
  );
}
