"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, MessageCircle, RotateCcw, Save, X } from "lucide-react";
import {
  WA_VARIABLES,
  fillTemplate,
  loadTemplates,
  resetTemplate,
  saveTemplate,
  type WaTemplate,
} from "@/lib/whatsapp-templates";

export type WaCourse = {
  id: string;
  title: string;
  start_at: string | null;
  end_at: string | null;
  schedule_note: string | null;
  meeting_url: string | null;
  amount_due: number | null;
};

export default function WhatsappComposer({
  traineeName,
  firstName,
  waNumber,
  courses,
  defaultCourseId,
  onClose,
}: {
  traineeName: string;
  firstName: string;
  waNumber: string;
  courses: WaCourse[];
  defaultCourseId: string | null;
  onClose: () => void;
}) {
  const [templates, setTemplates] = useState<WaTemplate[]>([]);
  const [templateId, setTemplateId] = useState("welcome");
  const [courseId, setCourseId] = useState(
    defaultCourseId || courses[0]?.id || ""
  );
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState("");
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTemplates(loadTemplates());
  }, []);

  const template = templates.find((t) => t.id === templateId);
  const course = courses.find((c) => c.id === courseId);

  const filled = useMemo(() => {
    if (!template) return { text: "", missing: [] as string[] };
    return fillTemplate(template.text, {
      firstName,
      courseTitle: course?.title || "",
      startAt: course?.start_at ?? null,
      endAt: course?.end_at ?? null,
      scheduleNote: course?.schedule_note ?? null,
      meetingUrl: course?.meeting_url ?? null,
      amountDue: course?.amount_due ?? null,
      siteUrl:
        typeof window !== "undefined"
          ? `${window.location.origin}/student/training-record`
          : "",
    });
  }, [template, course, firstName]);

  useEffect(() => {
    setMessage(filled.text);
    setDirty(false);
    setRaw(template?.text || "");
  }, [filled, template]);

  function persist() {
    saveTemplate(templateId, raw);
    setTemplates(loadTemplates());
    setEditing(false);
  }

  function reset() {
    resetTemplate(templateId);
    setTemplates(loadTemplates());
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* النسخ غير متاح */
    }
  }

  const link = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

  async function copyAndOpen() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      /* النسخ غير متاح */
    }
    window.open(`https://wa.me/${waNumber}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#102f4c]">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white">
                <MessageCircle size={18} />
              </span>
              رسالة واتساب إلى {traineeName}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#657487] hover:bg-[#f4efe6]"
            aria-label="إغلاق"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTemplateId(t.id);
                setEditing(false);
              }}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                t.id === templateId
                  ? "border-[#102f4c] bg-[#102f4c] text-white"
                  : "border-[#eadfce] bg-[#faf8f4] text-[#4a5a6e] hover:border-[#b88739]"
              }`}
            >
              {t.title}
            </button>
          ))}
        </div>

        {courses.length > 0 && (
          <div className="mb-3">
            <label className="mb-1 block text-xs font-bold text-[#657487]">
              الدورة
            </label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="input-style"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {filled.missing.length > 0 && !editing && (
          <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-800">
            حذفت من الرسالة الأسطر التي ينقصها: {filled.missing.join("، ")}.
            {filled.missing.includes("رابط_الزوم") &&
              " أضيفي رابط اللقاء من تعديل الدورة."}
          </div>
        )}

        {editing ? (
          <div>
            <label className="mb-1 block text-xs font-bold text-[#657487]">
              نص القالب (يُحفظ على هذا المتصفح لجميع المتدربات)
            </label>
            <textarea
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              rows={10}
              className="input-style w-full leading-7"
            />
            <p className="mt-2 text-xs leading-6 text-[#657487]">
              المتغيرات:{" "}
              {WA_VARIABLES.map((v) => (
                <code
                  key={v}
                  className="mx-0.5 rounded bg-[#f4efe6] px-1.5 py-0.5"
                >{`{${v}}`}</code>
              ))}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={persist}
                className="inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-4 py-2.5 text-sm font-bold text-white"
              >
                <Save size={16} /> حفظ القالب
              </button>
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-xl border border-[#eadfce] px-4 py-2.5 text-sm font-bold"
              >
                <RotateCcw size={16} /> استرجاع الأصل
              </button>
              <button
                onClick={() => setEditing(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-bold text-[#657487]"
              >
                رجوع
              </button>
            </div>
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-xs font-bold text-[#657487]">
              الرسالة (تقدرين تعدّلينها قبل الإرسال)
            </label>
            <textarea
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setDirty(true);
              }}
              rows={10}
              className="input-style w-full leading-7"
            />
            <p className="mt-2 text-xs leading-6 text-[#657487]">
              للإيموجي سليمة على ويندوز: اضغطي «نسخ الرسالة وفتح المحادثة» ثم الصقي بـ Ctrl+V في الواتساب وأرسلي.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                onClick={copyAndOpen}
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white shadow-sm"
              >
                <MessageCircle size={16} /> نسخ الرسالة وفتح المحادثة
              </button>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#25D366] px-4 py-2.5 text-sm font-bold text-[#1a9a4b]"
              >
                فتح مع النص
              </a>
              <button
                onClick={copy}
                className="inline-flex items-center gap-2 rounded-xl border border-[#eadfce] px-4 py-2.5 text-sm font-bold"
              >
                <Copy size={16} /> {copied ? "تم النسخ" : "نسخ"}
              </button>
              <button
                onClick={() => setEditing(true)}
                className="rounded-xl px-4 py-2.5 text-sm font-bold text-[#9d6d2a]"
              >
                تعديل القالب
              </button>
              {dirty && (
                <span className="text-xs text-[#657487]">
                  عدّلتِ الرسالة لهذه المرة فقط
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
