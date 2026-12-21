"use client";

import { useEffect, useState } from "react";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";

type Extra = { url: string; type: "image" | "pdf" };

const MAX = 2;
const MAX_SIZE = 50 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

function token() {
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token") ||
    ""
  );
}

const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

function pathFromUrl(url: string) {
  const marker = "/storage/v1/object/public/course-brochures/";
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

export default function ExtraBrochures({ courseId }: { courseId: string }) {
  const [items, setItems] = useState<Extra[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const headers = () => ({
    apikey: key,
    Authorization: `Bearer ${token()}`,
  });

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(
          `${base}/rest/v1/courses?id=eq.${courseId}&select=extra_brochures&limit=1`,
          { headers: headers(), cache: "no-store" }
        );
        if (r.ok) {
          const rows = await r.json();
          setItems(Array.isArray(rows[0]?.extra_brochures) ? rows[0].extra_brochures : []);
        }
      } catch {
        /* تجاهل */
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function persist(next: Extra[]) {
    const r = await fetch(`${base}/rest/v1/courses?id=eq.${courseId}`, {
      method: "PATCH",
      headers: { ...headers(), "content-type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ extra_brochures: next }),
    });
    if (!r.ok) throw new Error("تعذر حفظ البروشور.");
    setItems(next);
  }

  async function onPick(file: File | undefined) {
    if (!file) return;
    setErr("");
    setMsg("");
    if (!OK_TYPES.includes(file.type)) {
      setErr("الملف يجب أن يكون JPG أو PNG أو WebP أو PDF.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setErr("حجم الملف أكبر من 50 ميجابايت.");
      return;
    }
    setBusy(true);
    try {
      const ext = file.type === "application/pdf" ? "pdf" : file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${courseId}/extra-${Date.now()}.${ext}`;
      const up = await fetch(`${base}/storage/v1/object/course-brochures/${path}`, {
        method: "POST",
        headers: { ...headers(), "Content-Type": file.type, "x-upsert": "false" },
        body: file,
      });
      if (!up.ok) throw new Error("تعذر رفع الملف.");
      const url = `${base}/storage/v1/object/public/course-brochures/${path}`;
      await persist([...items, { url, type: file.type === "application/pdf" ? "pdf" : "image" }]);
      setMsg("تم رفع البروشور ✓");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "حدث خطأ.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(i: number) {
    if (!window.confirm("حذف هذا البروشور؟")) return;
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const item = items[i];
      await persist(items.filter((_, k) => k !== i));
      const p = pathFromUrl(item.url);
      if (p) {
        await fetch(`${base}/storage/v1/object/course-brochures/${p}`, {
          method: "DELETE",
          headers: headers(),
        }).catch(() => {});
      }
      setMsg("تم الحذف.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "حدث خطأ.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return null;

  return (
    <section dir="rtl" className="mt-8 rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-[#1d3540]">بروشورات إضافية</h2>
      <p className="mt-1 text-sm text-[#4a6470]">
        تقدرين تضيفين بروشورين آخرين بجانب البروشور الأساسي (الإجمالي 3). تظهر كلها للزوار في صفحة
        البروشور.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {items.map((it, i) => (
          <div key={it.url} className="rounded-2xl border border-[#cfe0dc] p-3">
            <p className="mb-2 text-sm font-bold text-[#2a6670]">بروشور {i + 2}</p>
            {it.type === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={it.url} alt={`بروشور ${i + 2}`} className="max-h-72 w-full rounded-xl object-contain" />
            ) : (
              <a
                href={it.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-xl bg-[#f2f7f6] p-4 font-bold text-[#1d3540]"
              >
                <FileText size={20} className="text-[#2a6670]" /> فتح ملف PDF
              </a>
            )}
            <button
              onClick={() => remove(i)}
              disabled={busy}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#e8c4c0] px-3 py-2 text-sm font-bold text-[#b4413a] disabled:opacity-50"
            >
              <Trash2 size={15} /> حذف
            </button>
          </div>
        ))}

        {items.length < MAX && (
          <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#cfe0dc] bg-[#f2f7f6] p-4 text-center">
            {busy ? <Loader2 className="animate-spin" /> : <Upload className="text-[#2a6670]" />}
            <span className="font-bold text-[#1d3540]">إضافة بروشور {items.length + 2}</span>
            <span className="text-xs text-[#4a6470]">JPG / PNG / WebP / PDF</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              disabled={busy}
              onChange={(e) => {
                void onPick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>

      {err && <p className="mt-3 text-sm font-bold text-[#b4413a]">{err}</p>}
      {msg && <p className="mt-3 text-sm font-bold text-[#34825d]">{msg}</p>}
    </section>
  );
}
