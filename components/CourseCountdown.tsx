"use client";

import { CalendarClock } from "lucide-react";

const dayKey = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(d); // YYYY-MM-DD

const dayNumber = (d: Date) => {
  const [y, m, dd] = dayKey(d).split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, dd) / 86400000);
};

function daysWord(n: number) {
  if (n === 1) return "يوم واحد";
  if (n === 2) return "يومين";
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يومًا`;
}

export function courseCountdown(start?: string | null, end?: string | null) {
  if (!start) return null;
  const s = new Date(start);
  if (Number.isNaN(s.getTime())) return null;
  const today = dayNumber(new Date());
  const toStart = dayNumber(s) - today;
  const e = end ? new Date(end) : null;
  const toEnd = e && !Number.isNaN(e.getTime()) ? dayNumber(e) - today : null;

  if (toStart > 0) {
    return {
      tone: "upcoming" as const,
      text:
        toStart === 1
          ? "يبدأ غدًا"
          : toStart === 2
          ? "يبدأ بعد يومين"
          : `يبدأ بعد ${daysWord(toStart)}`,
    };
  }
  if (toStart === 0) return { tone: "today" as const, text: "يبدأ اليوم" };
  if (toEnd !== null && toEnd < 0) return { tone: "ended" as const, text: "انتهى البرنامج" };
  if (toEnd !== null && toEnd === 0) return { tone: "running" as const, text: "آخر يوم في البرنامج" };
  return {
    tone: "running" as const,
    text:
      toEnd !== null
        ? `البرنامج جارٍ الآن — يتبقى ${daysWord(toEnd)}`
        : "البرنامج جارٍ الآن",
  };
}

const TONES = {
  upcoming: "bg-amber-50 text-amber-800 border-amber-200",
  today: "bg-red-50 text-red-700 border-red-200",
  running: "bg-emerald-50 text-emerald-800 border-emerald-200",
  ended: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function CourseCountdown({
  start,
  end,
}: {
  start?: string | null;
  end?: string | null;
}) {
  const c = courseCountdown(start, end);
  if (!c) return null;
  return (
    <div
      className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold ${TONES[c.tone]}`}
    >
      <CalendarClock size={17} />
      {c.text}
    </div>
  );
}
