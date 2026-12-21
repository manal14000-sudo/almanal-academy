"use client";

import { useState } from "react";
import { Loader2, Save, X } from "lucide-react";

export type EditableTrainee = {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  birth_date: string | null;
  qualification: string | null;
  employer: string | null;
};

const QUALS: [string, string][] = [
  ["primary", "ابتدائي"],
  ["middle", "متوسط"],
  ["secondary", "ثانوي"],
  ["diploma", "دبلوم"],
  ["bachelor", "بكالوريوس"],
  ["master", "ماجستير"],
  ["phd", "دكتوراه"],
];

function getToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function normalizePhone(v: string) {
  const d = v
    .replace(/[٠-٩]/g, (x) => String("٠١٢٣٤٥٦٧٨٩".indexOf(x)))
    .replace(/\D/g, "");
  if (d.startsWith("966") && d.length === 12) return "0" + d.slice(3);
  if (d.startsWith("00966") && d.length === 14) return "0" + d.slice(5);
  if (d.length === 9 && d.startsWith("5")) return "0" + d;
  return d;
}

export default function EditTraineeModal({
  trainee,
  onClose,
  onSaved,
}: {
  trainee: EditableTrainee;
  onClose: () => void;
  onSaved: (t: EditableTrainee) => void;
}) {
  const [phone, setPhone] = useState(trainee.phone || "");
  const [email, setEmail] = useState(trainee.email || "");
  const [birth, setBirth] = useState(trainee.birth_date || "");
  const [qual, setQual] = useState(trainee.qualification || "");
  const [employer, setEmployer] = useState(trainee.employer || "");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  async function save() {
    setErr("");
    const ph = normalizePhone(phone);
    if (!/^05\d{8}$/.test(ph)) {
      setErr("رقم الجوال يجب أن يكون سعوديًا بصيغة 05xxxxxxxx.");
      return;
    }
    const em = email.trim().toLowerCase();
    if (em && !/^\S+@\S+\.\S+$/.test(em)) {
      setErr("البريد الإلكتروني غير صحيح.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/admin_update_trainee`,
        {
          method: "POST",
          headers: {
            apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
            Authorization: `Bearer ${getToken() || ""}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            p_id: trainee.id,
            p_phone: ph,
            p_email: em || null,
            p_birth_date: birth || null,
            p_qualification: qual || null,
            p_employer: employer.trim() || null,
          }),
        }
      );
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.message || "تعذر حفظ البيانات.");
      }
      onSaved({
        ...trainee,
        phone: ph,
        email: em || null,
        birth_date: birth || null,
        qualification: qual || null,
        employer: employer.trim() || null,
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "حدث خطأ.");
    } finally {
      setSaving(false);
    }
  }

  const input =
    "w-full rounded-xl border border-[#cfe0dc] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2a6670]";

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#1d3540]">تعديل بيانات المتدربة</h2>
            <p className="mt-1 text-sm text-[#4a6470]">{trainee.full_name}</p>
          </div>
          <button onClick={onClose} aria-label="إغلاق" className="rounded-full p-2 hover:bg-[#e3efec]">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 text-[#1d3540]">
          <label className="block text-sm font-bold">
            رقم الجوال
            <input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" className={`${input} mt-1`} />
          </label>
          <label className="block text-sm font-bold">
            البريد الإلكتروني
            <input value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" className={`${input} mt-1`} />
            <span className="mt-1 block text-xs font-normal text-[#4a6470]">
              يتغير بريد التواصل والحملات فقط. بريد تسجيل دخول المتدربة لا يتغير من هنا.
            </span>
          </label>
          <label className="block text-sm font-bold">
            تاريخ الميلاد
            <input type="date" value={birth} onChange={(e) => setBirth(e.target.value)} className={`${input} mt-1`} />
          </label>
          <label className="block text-sm font-bold">
            المؤهل الدراسي
            <select value={qual} onChange={(e) => setQual(e.target.value)} className={`${input} mt-1`}>
              <option value="">غير محدد</option>
              {QUALS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold">
            جهة العمل
            <input value={employer} onChange={(e) => setEmployer(e.target.value)} className={`${input} mt-1`} />
          </label>
          <p className="text-xs text-[#4a6470]">الاسم ورقم الهوية لا يُعدلان من هنا.</p>
        </div>

        {err && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}

        <div className="mt-5 flex gap-3">
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2a6670] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            حفظ
          </button>
          <button onClick={onClose} className="rounded-xl border border-[#cfe0dc] px-5 py-3 text-sm font-bold">
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
