"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import WhatsappComposer from "@/components/WhatsappComposer";
import EditTraineeModal from "@/components/EditTraineeModal";
import {
  ArrowRight,
  Download,
  Eye,
  IdCard,
  Pencil,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Search,
  UserRound,
  Users,
} from "lucide-react";

type Profile = {
  id: string;
  full_name: string | null;
  first_name?: string | null;
  second_name?: string | null;
  third_name?: string | null;
  last_name?: string | null;
  email: string | null;
  phone: string | null;
  national_id: string | null;
  qualification: string | null;
  training_record_number: string | null;
  birth_date: string | null;
  gender: string | null;
  nationality: string | null;
  employer?: string | null;
};

type Reg = {
  id: string;
  trainee_id: string;
  course_id: string;
  payment_status: string | null;
  registration_status: string | null;
  created_at: string | null;
  amount_due: number | null;
};

type CourseLite = {
  id: string;
  title: string;
  start_at: string | null;
  end_at: string | null;
  schedule_note: string | null;
  meeting_url: string | null;
};

function getToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

/** يحوّل رقم الجوال إلى صيغة واتساب الدولية (السعودية افتراضيًا) */
function toWhatsappNumber(phone: string | null) {
  if (!phone) return null;

  let digits = phone
    .replace(/[٠-٩]/g, (d) =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(d))
    )
    .replace(/\D/g, "");

  if (digits.startsWith("00")) digits = digits.slice(2);

  if (digits.startsWith("966")) {
    // جاهز
  } else if (digits.startsWith("05") && digits.length === 10) {
    digits = "966" + digits.slice(1);
  } else if (digits.startsWith("5") && digits.length === 9) {
    digits = "966" + digits;
  }

  return digits.length >= 9 ? digits : null;
}

const QUAL_LABELS: Record<string, string> = {
  primary: "ابتدائي",
  middle: "متوسط",
  secondary: "ثانوي",
  diploma: "دبلوم",
  bachelor: "بكالوريوس",
  master: "ماجستير",
  phd: "دكتوراه",
};

const GENDER_LABELS: Record<string, string> = {
  male: "ذكر",
  female: "أنثى",
};

function maskId(id: string | null) {
  if (!id) return "—";
  if (id.length <= 4) return id;

  return id.slice(0, 2) + "*".repeat(id.length - 4) + id.slice(-2);
}

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default function TraineesPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [regs, setRegs] = useState<Reg[]>([]);
  const [courses, setCourses] = useState<CourseLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [exportCourse, setExportCourse] = useState("");
  const [paidOnly, setPaidOnly] = useState(true);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [waTarget, setWaTarget] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const token = getToken();

      if (!url || !key || !token) {
        setError("انتهت جلسة الدخول.");
        setLoading(false);
        return;
      }

      const headers = {
        apikey: key,
        Authorization: `Bearer ${token}`,
      };

      try {
        const [pRes, rRes, cRes] = await Promise.all([
          fetch(
            `${url}/rest/v1/profiles?role=eq.trainee&select=id,full_name,email,phone,national_id,qualification,training_record_number,birth_date,gender,nationality,employer,first_name,second_name,third_name,last_name&order=full_name.asc`,
            { headers }
          ),
          fetch(
            `${url}/rest/v1/course_registrations?select=id,trainee_id,course_id,payment_status,registration_status,created_at,amount_due&order=created_at.desc`,
            { headers }
          ),
          fetch(`${url}/rest/v1/courses?select=id,title,start_at,end_at,schedule_note,meeting_url`, {
            headers,
          }),
        ]);

        if (!pRes.ok) throw new Error("تعذر تحميل المتدربين.");

        setProfiles(await pRes.json());
        setRegs(rRes.ok ? await rRes.json() : []);
        setCourses(cRes.ok ? await cRes.json() : []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "حدث خطأ أثناء التحميل."
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const courseTitle = useMemo(
    () => Object.fromEntries(courses.map((c) => [c.id, c.title])),
    [courses]
  );

  const rows = useMemo(() => {
    return profiles.map((p) => {
      const mine = regs.filter((r) => r.trainee_id === p.id);
      const complete = Boolean(
        p.full_name && p.phone && p.national_id && p.qualification
      );

      return {
        profile: p,
        regs: mine,
        latest: mine[0] || null,
        complete,
        hasUnpaid: mine.some((r) => r.payment_status !== "paid"),
      };
    });
  }, [profiles, regs]);

  const filtered = rows.filter((row) => {
    const q = search.trim();
    const p = row.profile;

    const matchesSearch =
      !q ||
      (p.full_name || "").includes(q) ||
      (p.phone || "").includes(q) ||
      (p.national_id || "").includes(q) ||
      (p.training_record_number || "").includes(q);

    const matchesCourse =
      courseFilter === "all" ||
      row.regs.some((r) => r.course_id === courseFilter);

    return matchesSearch && matchesCourse;
  });

  const completeCount = rows.filter((r) => r.complete).length;

  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] text-[#1d3540]">
      <div className="mx-auto max-w-[1600px] px-5 py-8 lg:px-10">
        <div className="mb-8">
          <Link
            href="/trainer"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
          >
            <ArrowRight size={16} />
            العودة إلى لوحة المدربة
          </Link>

          <h1 className="text-3xl font-bold lg:text-4xl">
            المتدربون والمتدربات
          </h1>

          <p className="mt-2 text-[#4a6470]">
            بيانات المتدربات المسجلات، وتواصل مباشر عبر الواتساب.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <StatCard
            title="إجمالي المتدربين"
            value={rows.length}
            icon={<Users size={22} />}
          />

          <StatCard
            title="الملفات المكتملة"
            value={completeCount}
            icon={<UserRound size={22} />}
          />

          <StatCard
            title="الملفات الناقصة"
            value={rows.length - completeCount}
            icon={<IdCard size={22} />}
          />
        </section>

        <section className="mb-7 rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm">
          <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
            <div className="relative">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4a6470]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحثي بالاسم أو الجوال أو الهوية أو رقم السجل..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="input-style"
            >
              <option value="all">جميع الدورات</option>

              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#cfe0dc] bg-white shadow-sm">
          <div className="border-b border-[#e6efed] px-6 py-5">
            <h2 className="text-xl font-bold">سجل المتدربين</h2>

            <p className="mt-1 text-sm text-[#4a6470]">
              عدد النتائج: {filtered.length}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 p-14 text-[#4a6470]">
              <Loader2 className="animate-spin" size={20} />
              جاري التحميل...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-14 text-center text-sm text-[#4a6470]">
              لا يوجد متدربون مطابقون.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1200px]">
                <thead className="bg-[#f2f7f6] text-sm text-[#4a6470]">
                  <tr>
                    <th className="px-5 py-4 text-right">الاسم</th>
                    <th className="px-5 py-4 text-right">رقم السجل</th>
                    <th className="px-5 py-4 text-right">الهوية</th>
                    <th className="px-5 py-4 text-right">الجوال</th>
                    <th className="px-5 py-4 text-right">البريد</th>
                    <th className="px-5 py-4 text-right">النوع</th>
                    <th className="px-5 py-4 text-right">المؤهل</th>
                    <th className="px-5 py-4 text-right">الدورات</th>
                    <th className="px-5 py-4 text-right">آخر تسجيل</th>
                    <th className="px-5 py-4 text-right">السداد</th>
                    <th className="px-5 py-4 text-right">الملف</th>
                    <th className="px-5 py-4 text-right">الإجراء</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((row) => {
                    const p = row.profile;
                    const wa = toWhatsappNumber(p.phone);

                    return (
                      <tr
                        key={p.id}
                        className="border-t border-[#e6efed] text-sm"
                      >
                        <td className="px-5 py-4 font-bold">
                          {p.full_name || "—"}
                        </td>

                        <td
                          dir="ltr"
                          className="px-5 py-4 text-right"
                        >
                          {p.training_record_number || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {maskId(p.national_id)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Phone size={14} />

                            <span dir="ltr">{p.phone || "—"}</span>

                            {wa && (
                              <button
                                type="button"
                                onClick={() => setWaTarget(p.id)}
                                title="رسالة واتساب جاهزة"
                                aria-label={`مراسلة ${
                                  p.full_name || "المتدربة"
                                } عبر الواتساب`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition hover:scale-110"
                              >
                                <MessageCircle size={16} />
                              </button>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Mail size={14} />
                            {p.email || "—"}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          {GENDER_LABELS[p.gender || ""] || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {QUAL_LABELS[p.qualification || ""] ||
                            p.qualification ||
                            "—"}
                        </td>

                        <td className="max-w-[260px] px-5 py-4">
                          {row.regs.length === 0
                            ? "—"
                            : row.regs
                                .map(
                                  (r) =>
                                    courseTitle[r.course_id] || "دورة"
                                )
                                .join("، ")}
                        </td>

                        <td className="px-5 py-4">
                          {formatDate(row.latest?.created_at ?? null)}
                        </td>

                        <td className="px-5 py-4">
                          {row.regs.length === 0 ? (
                            "—"
                          ) : (
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                row.hasUnpaid
                                  ? "bg-[#e3efec] text-[#2a6670]"
                                  : "bg-[#eaf6ef] text-[#3d875f]"
                              }`}
                            >
                              {row.hasUnpaid ? "بانتظار السداد" : "مسدد"}
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              row.complete
                                ? "bg-[#eaf6ef] text-[#3d875f]"
                                : "bg-[#e3efec] text-[#2a6670]"
                            }`}
                          >
                            {row.complete ? "مكتمل" : "ناقص"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setEditTarget(p.id)}
                            className="mb-2 inline-flex items-center gap-2 rounded-lg border border-[#cfe0dc] px-3 py-2 font-bold"
                          >
                            <Pencil size={15} />
                            تعديل
                          </button>
                          <br />
                          {row.latest ? (
                            <Link
                              href={`/trainer/registrations/${row.latest.id}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-[#cfe0dc] px-3 py-2 font-bold"
                            >
                              <Eye size={15} />
                              فتح التسجيل
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {(() => {
        const t = profiles.find((x) => x.id === editTarget);
        if (!t) return null;
        return (
          <EditTraineeModal
            trainee={{
              id: t.id,
              full_name: t.full_name,
              phone: t.phone,
              email: t.email,
              birth_date: t.birth_date,
              qualification: t.qualification,
              employer: t.employer ?? null,
            }}
            onClose={() => setEditTarget(null)}
            onSaved={(u) => {
              setProfiles((list) =>
                list.map((x) => (x.id === u.id ? { ...x, ...u } : x))
              );
              setEditTarget(null);
            }}
          />
        );
      })()}

      {(() => {
        const row = rows.find((r) => r.profile.id === waTarget);
        if (!row) return null;
        const p = row.profile;
        const wa = toWhatsappNumber(p.phone);
        if (!wa) return null;
        const waCourses = row.regs
          .map((r) => {
            const c = courses.find((x) => x.id === r.course_id);
            return c
              ? {
                  id: c.id,
                  title: c.title,
                  start_at: c.start_at,
                  end_at: c.end_at,
                  schedule_note: c.schedule_note,
                  meeting_url: c.meeting_url,
                  amount_due: r.amount_due,
                }
              : null;
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);
        const defaultCourse =
          courseFilter !== "all" && waCourses.some((c) => c.id === courseFilter)
            ? courseFilter
            : waCourses[0]?.id || null;
        const first =
          p.first_name || (p.full_name || "").trim().split(/\s+/)[0] || "";
        return (
          <WhatsappComposer
            traineeName={p.full_name || "المتدربة"}
            firstName={first}
            waNumber={wa}
            courses={waCourses}
            defaultCourseId={defaultCourse}
            onClose={() => setWaTarget(null)}
          />
        );
      })()}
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
    <div className="rounded-2xl border border-[#cfe0dc] bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-[#4a6470]">{title}</span>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
          {icon}
        </span>
      </div>

      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}
