import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Filter,
  GraduationCap,
  Plus,
  Search,
  Users,
  Video,
} from "lucide-react";

const courses = [
  {
    id: 1,
    title: "تطبيقات الذكاء الاصطناعي في التعليم",
    type: "متزامن",
    status: "حالية",
    trainees: 48,
    hours: 12,
    price: 350,
    startDate: "10 أكتوبر 2026",
    endDate: "13 أكتوبر 2026",
  },
  {
    id: 2,
    title: "استراتيجيات التدريب الحديثة",
    type: "غير متزامن",
    status: "حالية",
    trainees: 35,
    hours: 8,
    price: 250,
    startDate: "متاح الآن",
    endDate: "دائم",
  },
  {
    id: 3,
    title: "تصميم الحقائب التدريبية",
    type: "متزامن",
    status: "حالية",
    trainees: 27,
    hours: 10,
    price: 300,
    startDate: "15 أكتوبر 2026",
    endDate: "17 أكتوبر 2026",
  },
  {
    id: 4,
    title: "التقويم ونواتج التعلم",
    type: "متزامن",
    status: "قادمة",
    trainees: 19,
    hours: 9,
    price: 275,
    startDate: "22 أكتوبر 2026",
    endDate: "24 أكتوبر 2026",
  },
  {
    id: 5,
    title: "التعلم المقلوب في التعليم",
    type: "غير متزامن",
    status: "قادمة",
    trainees: 12,
    hours: 6,
    price: 200,
    startDate: "5 نوفمبر 2026",
    endDate: "دائم",
  },
  {
    id: 6,
    title: "تصميم ملف الإنجاز الإلكتروني",
    type: "غير متزامن",
    status: "مكتملة",
    trainees: 56,
    hours: 8,
    price: 220,
    startDate: "1 سبتمبر 2026",
    endDate: "10 سبتمبر 2026",
  },
];

export default function CoursesPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-[1500px] px-5 py-8 lg:px-10">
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
              الدورات التدريبية
            </h1>

            <p className="mt-2 text-[#758397]">
              إدارة جميع الدورات المتزامنة وغير المتزامنة من مكان واحد.
            </p>
          </div>

          <Link
            href="/trainer/courses/new"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-6 py-3 font-bold text-white"
          >
            <Plus size={19} />
            إنشاء دورة جديدة
          </Link>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="إجمالي الدورات"
            value="6"
            icon={<BookOpen size={22} />}
          />

          <StatCard
            title="الدورات الحالية"
            value="3"
            icon={<Video size={22} />}
          />

          <StatCard
            title="الدورات القادمة"
            value="2"
            icon={<CalendarDays size={22} />}
          />

          <StatCard
            title="الدورات المكتملة"
            value="1"
            icon={<CheckCircle2 size={22} />}
          />
        </section>

        <section className="mb-7 rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
              />

              <input
                type="text"
                placeholder="البحث باسم الدورة..."
                className="w-full rounded-xl border border-[#e7ded0] bg-[#fcfbf8] py-3 pl-4 pr-12 outline-none focus:border-[#b88739]"
              />
            </div>

            <select className="rounded-xl border border-[#e7ded0] bg-white px-5 py-3 outline-none">
              <option>جميع أنواع التدريب</option>
              <option>متزامن</option>
              <option>غير متزامن</option>
            </select>

            <select className="rounded-xl border border-[#e7ded0] bg-white px-5 py-3 outline-none">
              <option>جميع الحالات</option>
              <option>حالية</option>
              <option>قادمة</option>
              <option>مكتملة</option>
            </select>

            <button className="flex items-center justify-center gap-2 rounded-xl border border-[#b88739] px-5 py-3 font-bold text-[#9d6d2a]">
              <Filter size={17} />
              تصفية
            </button>
          </div>
        </section>

        <div className="mb-5">
          <h2 className="text-2xl font-bold">جميع الدورات</h2>
          <p className="mt-1 text-sm text-[#7c8898]">6 دورات تدريبية</p>
        </div>

        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm"
            >
              <div className="h-2 bg-[#b88739]" />

              <div className="p-6">
                <div className="mb-5 flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      course.status === "حالية"
                        ? "bg-[#eaf6ef] text-[#377d59]"
                        : course.status === "قادمة"
                        ? "bg-[#eef4ff] text-[#37689d]"
                        : "bg-[#f1f1f1] text-[#666]"
                    }`}
                  >
                    {course.status}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      course.type === "متزامن"
                        ? "bg-[#fff2e2] text-[#aa7029]"
                        : "bg-[#edf6f1] text-[#34825d]"
                    }`}
                  >
                    {course.type}
                  </span>
                </div>

                <h3 className="mb-6 min-h-14 text-xl font-bold leading-8">
                  {course.title}
                </h3>

                <div className="mb-6 grid grid-cols-2 gap-4 text-sm text-[#6d7a89]">
                  <div className="flex items-center gap-2">
                    <Users size={16} />
                    {course.trainees} متدرب
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock3 size={16} />
                    {course.hours} ساعة
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {course.startDate}
                  </div>

                  <div className="flex items-center gap-2">
                    <GraduationCap size={16} />
                    {course.price} ريال
                  </div>
                </div>

                <div className="mb-5 rounded-xl bg-[#faf7f1] px-4 py-3">
                  <div className="flex justify-between text-xs text-[#758397]">
                    <span>تاريخ البداية</span>
                    <span className="font-bold text-[#102f4c]">
                      {course.startDate}
                    </span>
                  </div>

                  <div className="mt-2 flex justify-between text-xs text-[#758397]">
                    <span>تاريخ النهاية</span>
                    <span className="font-bold text-[#102f4c]">
                      {course.endDate}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button className="rounded-xl bg-[#102f4c] px-4 py-3 text-sm font-bold text-white">
                    إدارة الدورة
                  </button>

                  <button className="flex items-center justify-center gap-2 rounded-xl border border-[#ded5c7] px-4 py-3 text-sm font-bold">
                    <Eye size={16} />
                    التفاصيل
                  </button>
                </div>
              </div>
            </article>
          ))}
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
        <span className="text-sm text-[#728196]">{title}</span>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>
      </div>

      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}