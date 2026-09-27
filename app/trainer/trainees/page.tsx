"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Download,
  Eye,
  GraduationCap,
  IdCard,
  Mail,
  Phone,
  Search,
  UserRound,
  Users,
} from "lucide-react";

type Trainee = {
  id: number;
  name: string;
  nationalId: string;
  phone: string;
  email: string;
  gender: "ذكر" | "أنثى";
  qualification:
    | "ابتدائي"
    | "متوسط"
    | "ثانوي"
    | "دبلوم"
    | "بكالوريوس"
    | "ماجستير"
    | "دكتوراه";
  course: string;
  registrationDate: string;
  paymentStatus: "مسدد" | "غير مسدد" | "قيد المراجعة";
  certificateStatus: "صدرت" | "لم تصدر" | "غير مؤهل";
  profileStatus: "مكتمل" | "ناقص";
};

const trainees: Trainee[] = [
  {
    id: 1,
    name: "سارة محمد العتيبي",
    nationalId: "10********",
    phone: "0551234567",
    email: "sara@example.com",
    gender: "أنثى",
    qualification: "بكالوريوس",
    course: "تطبيقات الذكاء الاصطناعي في التعليم",
    registrationDate: "27 سبتمبر 2026",
    paymentStatus: "مسدد",
    certificateStatus: "لم تصدر",
    profileStatus: "مكتمل",
  },
  {
    id: 2,
    name: "نورة أحمد القحطاني",
    nationalId: "10********",
    phone: "0509876543",
    email: "noura@example.com",
    gender: "أنثى",
    qualification: "ماجستير",
    course: "استراتيجيات التدريب الحديثة",
    registrationDate: "26 سبتمبر 2026",
    paymentStatus: "مسدد",
    certificateStatus: "صدرت",
    profileStatus: "مكتمل",
  },
  {
    id: 3,
    name: "محمد عبدالله الشهري",
    nationalId: "10********",
    phone: "0535554321",
    email: "mohammed@example.com",
    gender: "ذكر",
    qualification: "دبلوم",
    course: "تصميم الحقائب التدريبية",
    registrationDate: "25 سبتمبر 2026",
    paymentStatus: "قيد المراجعة",
    certificateStatus: "لم تصدر",
    profileStatus: "مكتمل",
  },
  {
    id: 4,
    name: "ريم عبدالله الزهراني",
    nationalId: "10********",
    phone: "0567890123",
    email: "reem@example.com",
    gender: "أنثى",
    qualification: "بكالوريوس",
    course: "التقويم ونواتج التعلم",
    registrationDate: "24 سبتمبر 2026",
    paymentStatus: "غير مسدد",
    certificateStatus: "غير مؤهل",
    profileStatus: "ناقص",
  },
];

export default function TraineesPage() {
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("الكل");
  const [qualification, setQualification] = useState("الكل");

  const filteredTrainees = useMemo(() => {
    return trainees.filter((trainee) => {
      const matchesSearch =
        trainee.name.includes(search) ||
        trainee.phone.includes(search) ||
        trainee.nationalId.includes(search);

      const matchesGender =
        gender === "الكل" || trainee.gender === gender;

      const matchesQualification =
        qualification === "الكل" ||
        trainee.qualification === qualification;

      return matchesSearch && matchesGender && matchesQualification;
    });
  }, [search, gender, qualification]);

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-[1600px] px-5 py-8 lg:px-10">

        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى لوحة المدرب
            </Link>

            <h1 className="text-3xl font-bold lg:text-4xl">
              المتدربون والمتدربات
            </h1>

            <p className="mt-2 text-[#758397]">
              إدارة بيانات المتدربين ومتابعة الملفات والتسجيلات.
            </p>
          </div>

          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-6 py-3 font-bold text-white"
          >
            <Download size={18} />
            تصدير Excel
          </button>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="إجمالي المتدربين"
            value="4"
            icon={<Users size={22} />}
          />

          <StatCard
            title="الملفات المكتملة"
            value="3"
            icon={<UserRound size={22} />}
          />

          <StatCard
            title="الملفات الناقصة"
            value="1"
            icon={<IdCard size={22} />}
          />

          <StatCard
            title="الشهادات الصادرة"
            value="1"
            icon={<GraduationCap size={22} />}
          />
        </section>

        <section className="mb-7 rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
          <div className="grid gap-4 xl:grid-cols-[2fr_1fr_1fr]">

            <div className="relative">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث بالاسم أو الجوال أو الهوية..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="input-style"
            >
              <option>الكل</option>
              <option>ذكر</option>
              <option>أنثى</option>
            </select>

            <select
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="input-style"
            >
              <option>الكل</option>
              <option>ابتدائي</option>
              <option>متوسط</option>
              <option>ثانوي</option>
              <option>دبلوم</option>
              <option>بكالوريوس</option>
              <option>ماجستير</option>
              <option>دكتوراه</option>
            </select>

          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm">

          <div className="border-b border-[#eee8df] px-6 py-5">
            <h2 className="text-xl font-bold">سجل المتدربين</h2>
            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredTrainees.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1450px]">

              <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                <tr>
                  <th className="px-5 py-4 text-right">الاسم</th>
                  <th className="px-5 py-4 text-right">الهوية</th>
                  <th className="px-5 py-4 text-right">الجوال</th>
                  <th className="px-5 py-4 text-right">البريد</th>
                  <th className="px-5 py-4 text-right">النوع</th>
                  <th className="px-5 py-4 text-right">المؤهل</th>
                  <th className="px-5 py-4 text-right">الدورة</th>
                  <th className="px-5 py-4 text-right">تاريخ التسجيل</th>
                  <th className="px-5 py-4 text-right">السداد</th>
                  <th className="px-5 py-4 text-right">الشهادة</th>
                  <th className="px-5 py-4 text-right">الملف</th>
                  <th className="px-5 py-4 text-right">الإجراء</th>
                </tr>
              </thead>

              <tbody>
                {filteredTrainees.map((trainee) => (
                  <tr
                    key={trainee.id}
                    className="border-t border-[#f0ebe3] text-sm"
                  >
                    <td className="px-5 py-4 font-bold">
                      {trainee.name}
                    </td>

                    <td className="px-5 py-4">
                      {trainee.nationalId}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Phone size={14} />
                        {trainee.phone}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Mail size={14} />
                        {trainee.email}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {trainee.gender}
                    </td>

                    <td className="px-5 py-4">
                      {trainee.qualification}
                    </td>

                    <td className="max-w-[260px] px-5 py-4">
                      {trainee.course}
                    </td>

                    <td className="px-5 py-4">
                      {trainee.registrationDate}
                    </td>

                    <td className="px-5 py-4">
                      <Badge
                        value={trainee.paymentStatus}
                        kind="payment"
                      />
                    </td>

                    <td className="px-5 py-4">
                      <Badge
                        value={trainee.certificateStatus}
                        kind="certificate"
                      />
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          trainee.profileStatus === "مكتمل"
                            ? "bg-[#eaf6ef] text-[#3d875f]"
                            : "bg-[#fff4df] text-[#ad772c]"
                        }`}
                      >
                        {trainee.profileStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        className="flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 font-bold"
                      >
                        <Eye size={15} />
                        فتح الملف
                      </button>
                    </td>
                  </tr>
                ))}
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

      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}

function Badge({
  value,
  kind,
}: {
  value: string;
  kind: "payment" | "certificate";
}) {
  let className = "bg-[#f1f1f1] text-[#666]";

  if (kind === "payment") {
    if (value === "مسدد") {
      className = "bg-[#eaf6ef] text-[#3d875f]";
    } else if (value === "قيد المراجعة") {
      className = "bg-[#fff4df] text-[#ad772c]";
    } else {
      className = "bg-[#fdecec] text-[#b94a4a]";
    }
  }

  if (kind === "certificate") {
    if (value === "صدرت") {
      className = "bg-[#eaf6ef] text-[#3d875f]";
    } else if (value === "لم تصدر") {
      className = "bg-[#eef4ff] text-[#37689d]";
    }
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}