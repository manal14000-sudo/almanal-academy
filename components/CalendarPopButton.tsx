"use client";

// أيقونة التقويم في الشريط العلوي: تفتح الشهر بالتاريخين الميلادي والهجري، مع الإجازات والاختبارات ومواعيد دوراتي
import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { dayInfo, gFull, hFull, gregMonthName, hijriSpanOfMonth, iso, KIND_LABEL, monthCells, WEEKDAYS, SCHOOL_EVENTS, type DayKind } from "@/lib/school-calendar";
import { loadMyCourseEvents, riyadhDay, timeLabel, type CourseEvent } from "@/lib/my-course-events";

const COLORS: Record<Exclude<DayKind, "">, [string, string]> = {
  study: ["#e1edf0", "#1d3540"],
  holiday: ["#1f7a52", "#ffffff"],
  exam: ["#b8460e", "#ffffff"],
  start: ["#f3e6c6", "#6b4f12"],
  off: ["#f1efe9", "#5d6b70"],
};
const KEY: Exclude<DayKind, "">[] = ["study", "holiday", "exam", "start"];
const WD = new Intl.DateTimeFormat("ar-EG", { weekday: "long" });
let shone = false; // لمعتان على الأيقونة مرة واحدة كلما فُتحت المنصة
const SHINE_CSS = `.cal-shine{position:relative;overflow:hidden;animation:calGlow 1.6s ease-in-out .8s 2}.cal-shine::after{content:"";position:absolute;top:-40%;bottom:-40%;left:-80%;width:55%;transform:skewX(-22deg);background:linear-gradient(90deg,transparent,rgba(255,236,180,.95),transparent);animation:calSweep 1.6s ease-in-out .8s 2 both;pointer-events:none}@keyframes calSweep{from{left:-80%}to{left:140%}}@keyframes calGlow{0%,100%{box-shadow:none}50%{box-shadow:0 0 16px rgba(227,194,126,.9)}}@media(prefers-reduced-motion:reduce){.cal-shine,.cal-shine::after{animation:none}}`;

export default function CalendarPopButton({ shape = "round" }: { shape?: "round" | "square" }) {
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  const [sel, setSel] = useState("");
  const [events, setEvents] = useState<CourseEvent[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [shine, setShine] = useState(false);

  useEffect(() => {
    if (shone) return;
    shone = true;
    setShine(true);
    const t = setTimeout(() => setShine(false), 5000);
    return () => clearTimeout(t);
  }, []);

  function show() {
    const t = new Date();
    t.setHours(12, 0, 0, 0);
    setToday(t);
    setMonth(new Date(t.getFullYear(), t.getMonth(), 1, 12));
    setSel(iso(t));
    setOpen(true);
    if (!loaded) {
      setLoaded(true);
      loadMyCourseEvents()
        .then((r) => setEvents(r.events))
        .catch(() => setEvents([]));
    }
  }

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open]);

  const cls =
    shape === "round"
      ? "relative flex h-11 w-11 items-center justify-center rounded-full border border-[#e4dacb] bg-white text-[#2a6670]"
      : "relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#e7ddd0] bg-white text-[#2a6670]";

  return (
    <>
      {shine && <style>{SHINE_CSS}</style>}
      <button type="button" onClick={show} aria-label="التقويم الهجري والميلادي" title="التقويم" className={`${cls}${shine ? " cal-shine" : ""}`}>
        <CalendarDays size={19} strokeWidth={1.9} />
      </button>
      {open && today && month && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#0b1f27]/50 p-3 pt-16 sm:items-center sm:pt-3" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <section dir="rtl" role="dialog" aria-modal="true" aria-label="التقويم" className="w-[min(430px,100%)] rounded-[26px] border border-[#cfe0dc] bg-white p-4 text-[#1d3540] shadow-2xl">
            <Pop today={today} month={month} setMonth={setMonth} sel={sel} setSel={setSel} events={events} close={() => setOpen(false)} />
          </section>
        </div>
      )}
    </>
  );
}

function Pop({ today, month, setMonth, sel, setSel, events, close }: { today: Date; month: Date; setMonth: (d: Date) => void; sel: string; setSel: (s: string) => void; events: CourseEvent[]; close: () => void }) {
  const y = month.getFullYear();
  const m = month.getMonth();
  const { offset, days } = monthCells(y, m);
  const t = iso(today);
  const sd = new Date(sel + "T12:00:00");
  const si = dayInfo(sd);
  const school = SCHOOL_EVENTS.filter((e) => e.start <= sel && e.end >= sel);
  const mine = events.filter((e) => riyadhDay(e.starts) === sel);
  const nav = "grid h-10 w-10 place-items-center rounded-xl border border-[#cfe0dc] bg-[#f2f7f6]";
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold">التقويم</h2>
        <button type="button" onClick={close} aria-label="إغلاق" className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#f2f7f6]">
          <X size={18} />
        </button>
      </div>
      <div className="keep-colors flex items-center gap-3 rounded-2xl bg-gradient-to-l from-[#e6f3ee] to-[#f7eed6] px-4 py-3">
        <CalendarDays size={28} className="shrink-0 text-[#b38a33]" />
        <div>
          <b className="block text-[17px]">{WD.format(today)} {gFull(today)} م</b>
          <small className="text-sm font-bold text-[#7a3fa8]">{hFull(today)}</small>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={nav} onClick={() => setMonth(new Date(y, m - 1, 1, 12))} aria-label="الشهر السابق">
          <ChevronRight size={18} />
        </button>
        <div className="flex-1 text-center">
          <b className="block text-lg">{gregMonthName(month)} {y}</b>
          <small className="text-[13px] font-bold text-[#2a6670]">{hijriSpanOfMonth(y, m)}</small>
        </div>
        <button type="button" className={nav} onClick={() => setMonth(new Date(y, m + 1, 1, 12))} aria-label="الشهر التالي">
          <ChevronLeft size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1 text-xs font-bold text-[#718096]">{w.replace(/^ال/, "")}</span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={"e" + i} aria-hidden />
        ))}
        {days.map((d) => {
          const i = dayInfo(d);
          const [bg, ink] = i.kind ? COLORS[i.kind] : ["#ffffff", "#1d3540"];
          const has = !!i.label || events.some((e) => riyadhDay(e.starts) === i.s);
          const course = events.some((e) => riyadhDay(e.starts) === i.s);
          return (
            <button
              key={i.s}
              type="button"
              onClick={() => setSel(i.s)}
              aria-pressed={i.s === sel}
              aria-label={`${WD.format(d)} ${gFull(d)}، ${hFull(d)}${i.label ? "، " + i.label : ""}`}
              style={{ background: bg, color: ink }}
              className={`keep-colors relative grid min-h-[46px] content-start rounded-[10px] border p-1 text-start transition hover:-translate-y-0.5 ${i.s === sel ? "border-[#2a6670] ring-2 ring-[#2a6670]" : "border-[#e2ebe8]"} ${i.s === t ? "outline outline-[3px] outline-[#e3c27e]" : ""}`}
            >
              <b className="text-[16px] leading-tight">{d.getDate()}</b>
              <small className="text-[11px] opacity-80">{i.h.d}</small>
              {has && <i className="absolute bottom-1 left-1.5 h-1.5 w-1.5 rounded-full" style={{ background: course ? "#7a3fa8" : "currentColor" }} />}
            </button>
          );
        })}
      </div>
      <div className="grid gap-1.5 rounded-2xl border border-[#cfe0dc] bg-[#f6faf9] px-4 py-3 text-sm">
        <b className="text-[15px]">{sel === t ? "اليوم" : WD.format(sd)}: {gFull(sd)} م، {hFull(sd)}</b>
        {si.label && !school.some((e) => e.title === si.label) && <span>• {si.label}</span>}
        {school.map((e) => (
          <span key={e.title}>
            • {e.title} <small className="text-[#718096]">{KIND_LABEL[e.kind]}</small>
          </span>
        ))}
        {mine.map((e) => (
          <span key={e.id} className="font-bold text-[#7a3fa8]">
            • {e.kind === "session" ? `${e.course}: ${e.title} الساعة ${timeLabel(e.starts)}` : `${e.title}: ${e.course}`}
          </span>
        ))}
        {!si.label && !school.length && !mine.length && <small className="text-[#718096]">{si.kind ? KIND_LABEL[si.kind] + "، ولا مواعيد فيه" : "لا مواعيد في هذا اليوم"}</small>}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
        <span className="flex items-center gap-1"><b className="rounded bg-[#e9eef5] px-1.5 text-[#12304f]">12</b>ميلادي</span>
        <span className="flex items-center gap-1"><b className="rounded bg-[#f1eef7] px-1.5 text-[#7a3fa8]">12</b>هجري</span>
        {KEY.map((k) => (
          <span key={k} className="flex items-center gap-1">
            <i className="keep-colors h-3 w-3 rounded" style={{ background: COLORS[k][0], border: "1px solid #cfd8d6" }} />
            {KIND_LABEL[k]}
          </span>
        ))}
        {events.length > 0 && (
          <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[#7a3fa8]" />مواعيد دوراتي</span>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => { setMonth(new Date(today.getFullYear(), today.getMonth(), 1, 12)); setSel(t); }} className="min-h-10 rounded-xl border border-[#cfe0dc] px-4 text-sm font-bold">
          اليوم
        </button>
        <Link href="/calendar" onClick={close} className="flex min-h-10 items-center rounded-xl bg-[#2a6670] px-4 text-sm font-bold text-white">
          التقويم الدراسي كاملًا
        </Link>
      </div>
    </div>
  );
}
