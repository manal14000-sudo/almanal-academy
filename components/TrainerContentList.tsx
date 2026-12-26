"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Eye, EyeOff, FolderOpen, Loader2, Search } from "lucide-react";

type Item = {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  content_type: string;
  file_name: string | null;
  file_size: number | null;
  downloadable: boolean | null;
  visibility_rule: string | null;
  is_visible: boolean | null;
  created_at: string | null;
};
type Crs = { id: string; title: string };

const TYPE_LABEL: Record<string, string> = {
  video: "فيديو",
  pdf: "ملف PDF",
  word: "ملف Word",
  powerpoint: "عرض تقديمي",
  image: "صورة",
  zip: "ملف مضغوط",
  external_link: "رابط خارجي",
};
const RULE_LABEL: Record<string, string> = {
  manual: "يدوي",
  immediate: "فوري",
  after_session: "بعد اللقاء",
  after_course: "بعد انتهاء الدورة",
};
const FILE_TYPES = ["pdf", "word", "powerpoint", "zip"];

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function size(n: number | null) {
  if (!n) return "";
  return n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

export default function TrainerContentList({
  title,
  subtitle,
  filesOnly,
}: {
  title: string;
  subtitle: string;
  filesOnly?: boolean;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [courses, setCourses] = useState<Crs[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [courseId, setCourseId] = useState("all");
  const [type, setType] = useState("all");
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
    (async () => {
      try {
        const [i, c] = await Promise.all([
          fetch(
            `${base}/rest/v1/course_content_items?select=id,course_id,title,description,content_type,file_name,file_size,downloadable,visibility_rule,is_visible,created_at&order=created_at.desc`,
            { headers, cache: "no-store" }
          ),
          fetch(`${base}/rest/v1/courses?select=id,title&order=created_at.desc`, {
            headers,
            cache: "no-store",
          }),
        ]);
        if (i.status === 401) throw new Error("انتهت الجلسة. يُرجى تسجيل الدخول مرة أخرى.");
        if (!i.ok) throw new Error("تعذر تحميل البيانات.");
        setItems(await i.json());
        setCourses(c.ok ? await c.json() : []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "حدث خطأ.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const name = useMemo(() => Object.fromEntries(courses.map((c) => [c.id, c.title])), [courses]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((r) => {
      if (filesOnly && !FILE_TYPES.includes(r.content_type)) return false;
      if (courseId !== "all" && r.course_id !== courseId) return false;
      if (type !== "all" && r.content_type !== type) return false;
      if (term && !`${r.title} ${r.file_name || ""}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [items, filesOnly, courseId, type, q]);

  const typeOptions = filesOnly ? FILE_TYPES : Object.keys(TYPE_LABEL);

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
            <FolderOpen size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{title}</h1>
            <p className="text-sm text-[#4a6470]">{subtitle}</p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-3 rounded-2xl border border-[#cfe0dc] bg-white p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search size={16} className="absolute right-3 top-3 text-[#5d7682]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="البحث بالعنوان أو اسم الملف"
              className="w-full rounded-xl border border-[#cfe0dc] py-2.5 pr-9 pl-3 text-sm outline-none"
            />
          </div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-xl border border-[#cfe0dc] px-3 py-2.5 text-sm"
          >
            <option value="all">كل الأنواع</option>
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABEL[t]}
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

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" />
          </div>
        ) : error ? (
          <p className="rounded-2xl bg-rose-50 p-4 text-rose-700">{error}</p>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfe0dc] bg-white p-10 text-center text-[#4a6470]">
            لا يوجد محتوى مطابق. إضافة المحتوى من داخل الدورة: صفحة الدورة ← محتوى الدورة.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#cfe0dc] bg-white shadow-sm">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-[#f2f7f6] text-[#4a6470]">
                <tr className="text-right">
                  <th className="p-3">العنوان</th>
                  <th className="p-3">الدورة</th>
                  <th className="p-3">النوع</th>
                  <th className="p-3">الظهور</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-[#f1e9da]">
                    <td className="p-3 font-bold">
                      {r.title}
                      {r.file_name && (
                        <div className="text-xs font-normal text-[#5d7682]" dir="ltr">
                          {r.file_name} {size(r.file_size) && `· ${size(r.file_size)}`}
                        </div>
                      )}
                    </td>
                    <td className="p-3">{name[r.course_id] || "—"}</td>
                    <td className="p-3">{TYPE_LABEL[r.content_type] || r.content_type}</td>
                    <td className="p-3">{RULE_LABEL[r.visibility_rule || ""] || "—"}</td>
                    <td className="p-3">
                      {r.is_visible ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <Eye size={14} /> ظاهر
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <EyeOff size={14} /> مخفي
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <Link
                        href={`/trainer/courses/${r.course_id}/content`}
                        className="font-bold text-[#2a6670]"
                      >
                        إدارة
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
