"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Banknote, Loader2, Search, WalletCards } from "lucide-react";

type Reg = {
  id: string;
  course_id: string;
  trainee_id: string;
  registration_status: string | null;
  payment_status: string | null;
  amount_due: number | null;
  created_at: string | null;
};
type Prof = { id: string; full_name: string | null; phone: string | null };
type Crs = { id: string; title: string };

const STATUS: Record<string, { label: string; cls: string }> = {
  paid: { label: "مسدد", cls: "bg-emerald-50 text-emerald-700" },
  receipt_uploaded: { label: "بانتظار المراجعة", cls: "bg-amber-50 text-amber-700" },
  unpaid: { label: "غير مسدد", cls: "bg-slate-100 text-slate-600" },
  rejected: { label: "مرفوض", cls: "bg-rose-50 text-rose-700" },
  refunded: { label: "مسترد", cls: "bg-sky-50 text-sky-700" },
};

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

const money = (n: number) => `${n.toLocaleString("en-US")} ر.س`;

export default function TrainerPaymentsPage() {
  const [regs, setRegs] = useState<Reg[]>([]);
  const [profs, setProfs] = useState<Record<string, Prof>>({});
  const [courses, setCourses] = useState<Crs[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("all");
  const [courseId, setCourseId] = useState("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
    const token = getToken();
    if (!token) {
      window.location.href = "/login";
      return;
    }
    const headers = { apikey: key, Authorization: `Bearer ${token}` };
    const fromUrl = new URLSearchParams(window.location.search).get("course");
    if (fromUrl) setCourseId(fromUrl);

    (async () => {
      try {
        const [r, c, p] = await Promise.all([
          fetch(
            `${base}/rest/v1/course_registrations?select=id,course_id,trainee_id,registration_status,payment_status,amount_due,created_at&order=created_at.desc`,
            { headers, cache: "no-store" }
          ),
          fetch(`${base}/rest/v1/courses?select=id,title&order=created_at.desc`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${base}/rest/v1/profiles?select=id,full_name,phone&role=eq.trainee`, {
            headers,
            cache: "no-store",
          }),
        ]);
        if (r.status === 401) throw new Error("انتهت الجلسة. يُرجى تسجيل الدخول مرة أخرى.");
        if (!r.ok) throw new Error("تعذر تحميل المدفوعات.");
        setRegs(await r.json());
        setCourses(c.ok ? await c.json() : []);
        const plist: Prof[] = p.ok ? await p.json() : [];
        setProfs(Object.fromEntries(plist.map((x) => [x.id, x])));
      } catch (e) {
        setError(e instanceof Error ? e.message : "حدث خطأ.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const courseName = useMemo(
    () => Object.fromEntries(courses.map((c) => [c.id, c.title])),
    [courses]
  );

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return regs.filter((r) => {
      if (status !== "all" && (r.payment_status || "unpaid") !== status) return false;
      if (courseId !== "all" && r.course_id !== courseId) return false;
      if (term) {
        const name = (profs[r.trainee_id]?.full_name || "").toLowerCase();
        const ph = profs[r.trainee_id]?.phone || "";
        if (!name.includes(term) && !ph.includes(term)) return false;
      }
      return true;
    });
  }, [regs, profs, status, courseId, q]);

  const sum = (st: string) =>
    rows
      .filter((r) => (r.payment_status || "unpaid") === st)
      .reduce((a, r) => a + (r.amount_due || 0), 0);
  const count = (st: string) =>
    rows.filter((r) => (r.payment_status || "unpaid") === st).length;

  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] text-[#1d3540]">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link
          href="/trainer"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
        >
          <ArrowRight size={16} /> العودة إلى لوحة المدربة
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e3efec] text-[#2a6670]">
            <WalletCards size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">المدفوعات</h1>
            <p className="text-sm text-[#4a6470]">
              كل عمليات السداد من التسجيلات. يُرجى فتح أي صف لمراجعة الإيصال واعتماده.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" />
          </div>
        ) : error ? (
          <p className="rounded-2xl bg-rose-50 p-4 text-rose-700">{error}</p>
        ) : (
          <>
            <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["مسدد", money(sum("paid")), `${count("paid")} عملية`],
                ["بانتظار المراجعة", money(sum("receipt_uploaded")), `${count("receipt_uploaded")} إيصال`],
                ["غير مسدد", money(sum("unpaid")), `${count("unpaid")} تسجيل`],
                ["مسترد", money(sum("refunded")), `${count("refunded")} عملية`],
              ].map(([t, v, s]) => (
                <div key={t} className="rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm">
                  <p className="text-xs text-[#4a6470]">{t}</p>
                  <p className="mt-1 text-xl font-extrabold">{v}</p>
                  <p className="text-xs text-[#5d7682]">{s}</p>
                </div>
              ))}
            </div>

            <div className="mb-4 flex flex-wrap gap-3 rounded-2xl border border-[#cfe0dc] bg-white p-4">
              <div className="relative min-w-[200px] flex-1">
                <Search size={16} className="absolute right-3 top-3 text-[#5d7682]" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="البحث بالاسم أو الجوال"
                  className="w-full rounded-xl border border-[#cfe0dc] py-2.5 pr-9 pl-3 text-sm outline-none"
                />
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-xl border border-[#cfe0dc] px-3 py-2.5 text-sm"
              >
                <option value="all">كل الحالات</option>
                {Object.entries(STATUS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="max-w-[260px] rounded-xl border border-[#cfe0dc] px-3 py-2.5 text-sm"
              >
                <option value="all">كل الدورات</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            {rows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#cfe0dc] bg-white p-10 text-center text-[#4a6470]">
                <Banknote className="mx-auto mb-2" />
                لا توجد عمليات مطابقة.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#cfe0dc] bg-white shadow-sm">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="bg-[#f2f7f6] text-[#4a6470]">
                    <tr className="text-right">
                      <th className="p-3">المتدربة</th>
                      <th className="p-3">الدورة</th>
                      <th className="p-3">المبلغ</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">تاريخ التسجيل</th>
                      <th className="p-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const st = STATUS[r.payment_status || "unpaid"] || STATUS.unpaid;
                      return (
                        <tr key={r.id} className="border-t border-[#f1e9da]">
                          <td className="p-3 font-bold">
                            {profs[r.trainee_id]?.full_name || "—"}
                            <div className="text-xs font-normal text-[#5d7682]" dir="ltr">
                              {profs[r.trainee_id]?.phone || ""}
                            </div>
                          </td>
                          <td className="p-3">{courseName[r.course_id] || "—"}</td>
                          <td className="p-3 font-bold">
                            {r.amount_due ? money(r.amount_due) : "مجاني"}
                          </td>
                          <td className="p-3">
                            <span className={`rounded-full px-3 py-1 text-xs font-bold ${st.cls}`}>
                              {st.label}
                            </span>
                          </td>
                          <td className="p-3 text-[#4a6470]">
                            {r.created_at
                              ? new Date(r.created_at).toLocaleDateString("ar-SA")
                              : "—"}
                          </td>
                          <td className="p-3">
                            <Link
                              href={`/trainer/registrations/${r.id}`}
                              className="font-bold text-[#2a6670]"
                            >
                              مراجعة
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
