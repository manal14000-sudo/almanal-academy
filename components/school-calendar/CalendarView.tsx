"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing, ChevronLeft, ChevronRight, Video } from "lucide-react";
import { loadMyCourseEvents, reminderText, riyadhDay, timeLabel, type CourseEvent } from "@/lib/my-course-events";
import SchoolHeader from "./SchoolHeader";
import {
  FIRST_MONTH,
  KIND_LABEL,
  LAST_MONTH,
  SCHOOL_EVENTS,
  SCHOOL_YEAR_LABEL,
  TERM_NAME,
  WEEKDAYS,
  at,
  dayInfo,
  daysUntil,
  daysWord,
  eventDays,
  gFull,
  gShort,
  gregMonthName,
  hFull,
  hShort,
  hijriMonthName,
  hijriSpanOfMonth,
  iso,
  monthCells,
  nextEvent,
  span,
  weekOfTerm,
} from "@/lib/school-calendar";

const KEY_ORDER = ["study", "exam", "holiday", "start", "off"] as const;

export default function CalendarView() {
  // «اليوم» يُحسب في المتصفح فقط، حتى يطابق تاريخ جهاز المتدربة
  const [today, setToday] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  const [mine, setMine] = useState<{ signedIn: boolean; trainer: boolean; events: CourseEvent[] } | null>(null);

  useEffect(() => {
    const t = new Date();
    t.setHours(12, 0, 0, 0);
    setToday(t);
    const m = new Date(t.getFullYear(), t.getMonth(), 1, 12);
    setMonth(m < FIRST_MONTH ? FIRST_MONTH : m > LAST_MONTH ? LAST_MONTH : m);
    loadMyCourseEvents()
      .then(setMine)
      .catch(() => setMine({ signedIn: false, trainer: false, events: [] }));
  }, []);
  const events = mine?.events || [];

  return (
    <main dir="rtl" className="aamaq-home school-page min-h-screen bg-[var(--s1)] text-[var(--ink)]">
      <SchoolHeader current="calendar" />
      {events.length > 0 && <ReminderBanner events={events} />}

      <section className="bg-[var(--s3)] text-[var(--s3-ink)]">
        <div className="mx-auto grid max-w-[1240px] items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-10">
          <div>
            <span className="text-sm font-bold text-[var(--s3-mut)]">جدول العام</span>
            <h1 className="dive-title mt-2 text-4xl leading-[1.3] sm:text-5xl">التقويم الدراسي {SCHOOL_YEAR_LABEL}</h1>
            <p className="mt-4 max-w-[56ch] text-[var(--s3-mut)]">
              الأيام الدراسية والإجازات والاختبارات بالتاريخين الهجري والميلادي، حسب تقويم إدارات التعليم في مكة المكرمة والمدينة المنورة وجدة والطائف.
            </p>
          </div>
          {today && <TodayCard today={today} />}
        </div>
      </section>

      <div className="mx-auto grid max-w-[1240px] gap-6 px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5">
            {month && today && <MonthGrid month={month} today={today} setMonth={setMonth} events={events} />}
          </section>
          <div className="grid gap-6">
            {mine && <MyCourses mine={mine} />}
            {today && <Upcoming today={today} />}
          </div>
        </div>

        <section className="rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5">
          <h2 className="dive-title mb-3 text-xl">مواعيد العام الدراسي كاملة</h2>
          <table className="sc-table w-full border-collapse text-[15px]">
            <thead>
              <tr className="text-right text-[13px] text-[var(--mut)]">
                <th className="border-b border-[var(--line)] p-2">المناسبة</th>
                <th className="border-b border-[var(--line)] p-2">الميلادي</th>
                <th className="border-b border-[var(--line)] p-2">الهجري</th>
                <th className="border-b border-[var(--line)] p-2">المدة</th>
              </tr>
            </thead>
            <tbody>
              {SCHOOL_EVENTS.map((e) => (
                <tr key={e.start + e.title} className={`k-${e.kind} align-top`}>
                  <td className="border-b border-[var(--line)] p-2 font-bold">
                    <span className="sc-sw" aria-hidden />
                    {e.title}
                    {e.note && <span className="block text-[13px] font-normal text-[var(--mut)]">{e.note}</span>}
                  </td>
                  <td className="border-b border-[var(--line)] p-2">{span(e.start, e.end, (d) => `${WEEKDAYS[d.getDay()]} ${gFull(d)}`)}</td>
                  <td className="border-b border-[var(--line)] p-2">{span(e.start, e.end, hFull)}</td>
                  <td className="border-b border-[var(--line)] p-2 text-[var(--mut)]">{e.start === e.end ? "—" : daysWord(eventDays(e))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[13.5px] text-[var(--mut)]">
            المصدر: التقويم الدراسي 1448 – 1449 هـ الصادر عن الإدارة العامة للتعليم بمنطقة مكة المكرمة. التاريخ الهجري حسب تقويم أم القرى، والأعياد قد تتغير بيوم حسب رؤية الهلال.
          </p>
        </section>
      </div>
    </main>
  );
}

function TodayCard({ today }: { today: Date }) {
  const info = dayInfo(today);
  const w = weekOfTerm(today);
  const nx = nextEvent(today);
  const chip: Record<string, string> = { study: "يوم دراسي", start: "يوم دراسي", exam: "يوم اختبار", holiday: "إجازة", off: "نهاية الأسبوع", "": "خارج العام الدراسي" };
  const left = nx ? daysUntil(today, nx.start) : 0;
  return (
    <div className="grid gap-2 rounded-[22px] border border-[var(--s3-line)] bg-white/10 p-5">
      <span className="text-[var(--s3-mut)]">اليوم {WEEKDAYS[today.getDay()]}</span>
      <span className="dive-title text-2xl">{gFull(today)} م</span>
      <span className="text-lg font-bold text-[var(--gold)]">{hFull(today)}</span>
      <span className={`k-${info.kind || "off"} w-fit rounded-full bg-[var(--yb)] px-3 py-1 text-[15px] font-bold text-[var(--yc)]`}>
        {chip[info.kind]}
        {w && info.kind !== "holiday" ? ` · الأسبوع ${w.week} من الفصل ${TERM_NAME[w.term]}` : ""}
      </span>
      {nx && (
        <p className="mt-1 border-t border-[var(--s3-line)] pt-3 text-[var(--s3-mut)]">
          باقي <b className="text-xl text-[var(--s3-ink)]">{left}</b> {left > 10 ? "يومًا" : left > 2 ? "أيام" : left === 2 ? "يومان" : "يوم"} على {nx.title}
          <br />
          <small>
            {WEEKDAYS[at(nx.start).getDay()]} {gFull(at(nx.start))} · {hFull(at(nx.start))}
          </small>
        </p>
      )}
    </div>
  );
}

function MonthGrid({ month, today, setMonth, events }: { month: Date; today: Date; setMonth: (d: Date) => void; events: CourseEvent[] }) {
  const y = month.getFullYear();
  const m = month.getMonth();
  const { offset, days } = monthCells(y, m);
  const go = (n: number) => setMonth(new Date(y, m + n, 1, 12));
  const thisMonth = () => {
    const t = new Date(today.getFullYear(), today.getMonth(), 1, 12);
    setMonth(t < FIRST_MONTH ? FIRST_MONTH : t > LAST_MONTH ? LAST_MONTH : t);
  };
  const btn = "grid h-11 w-11 place-items-center rounded-xl border border-[var(--line)] bg-[var(--s1)] disabled:opacity-40";
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="dive-title text-2xl">
          {gregMonthName(month)} {y}
          <small className="block text-[15px] font-bold text-[var(--accent)]">{hijriSpanOfMonth(y, m)}</small>
        </h2>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => go(-1)} disabled={month <= FIRST_MONTH} aria-label="الشهر السابق">
            <ChevronRight size={20} />
          </button>
          <button type="button" className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--s1)] px-4 font-bold" onClick={thisMonth}>
            هذا الشهر
          </button>
          <button type="button" className={btn} onClick={() => go(1)} disabled={month >= LAST_MONTH} aria-label="الشهر التالي">
            <ChevronLeft size={20} />
          </button>
        </div>
      </div>
      <div className="sc-grid">
        {WEEKDAYS.map((w) => (
          <div key={w} className="w">{w.replace(/^ال/, "")}</div>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <div key={"e" + i} className="sc-day empty" aria-hidden />
        ))}
        {days.map((d) => {
          const i = dayInfo(d);
          const now = i.s === iso(today);
          const mineToday = events.filter((e) => riyadhDay(e.starts) === i.s);
          return (
            <div key={i.s} className={`sc-day k-${i.kind}${now ? " now" : ""}`} title={i.kind ? KIND_LABEL[i.kind] : undefined}>
              <b>{d.getDate()}</b>
              <small>
                {i.h.d} {i.h.d === 1 || d.getDate() === 1 ? hijriMonthName(d) : ""}
              </small>
              {i.label && <em>{i.label}</em>}
              {mineToday.map((e) => (
                <span key={e.id} className="sc-course" title={`${e.course}: ${e.title}`}>
                  {e.kind === "session" ? `${e.course} ${timeLabel(e.starts)}` : `${e.title}: ${e.course}`}
                </span>
              ))}
            </div>
          );
        })}
      </div>
      <div className="sc-key mt-4">
        {KEY_ORDER.map((k) => (
          <span key={k} className={`k-${k}`}>
            <i />
            {KIND_LABEL[k]}
          </span>
        ))}
        {events.length > 0 && (
          <span>
            <span className="sc-course" aria-hidden>
              دورة
            </span>
            مواعيد دوراتي
          </span>
        )}
      </div>
    </>
  );
}

function Upcoming({ today }: { today: Date }) {
  const s = iso(today);
  const list = SCHOOL_EVENTS.filter((e) => e.end >= s).slice(0, 5);
  return (
    <aside className="rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5">
      <h2 className="dive-title mb-3 text-xl">المواعيد القادمة</h2>
      <ol className="grid gap-2.5">
        {list.map((e) => {
          const l = daysUntil(today, e.start);
          return (
            <li key={e.start + e.title} className={`k-${e.kind} grid grid-cols-[54px_minmax(0,1fr)] items-center gap-3 rounded-2xl bg-[var(--s1)] p-2.5`}>
              <span className="rounded-xl bg-[var(--yb)] py-2 text-center font-bold text-[var(--yc)]">
                {l ? <>{l}<small className="block text-[11px]">يوم</small></> : "الآن"}
              </span>
              <span>
                <b className="block text-[15px]">{e.title}</b>
                <span className="text-[13px] text-[var(--mut)]">
                  {span(e.start, e.end, gShort)} · {span(e.start, e.end, hShort)}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

/** شريط التذكير أعلى الصفحة: قبل 3 أيام، يوم، يوم اللقاء، ساعة، 5 دقائق، دقيقة، ووقت البدء */
function ReminderBanner({ events }: { events: CourseEvent[] }) {
  const [now, setNow] = useState(() => Date.now());
  const items = events
    .filter((e) => e.kind === "session")
    .map((e) => ({ e, r: reminderText(e, now) }))
    .filter((x): x is { e: CourseEvent; r: NonNullable<ReturnType<typeof reminderText>> } => !!x.r)
    .sort((a, b) => a.e.starts.localeCompare(b.e.starts))
    .slice(0, 2);
  const fast = items.some((x) => x.r.urgent);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), fast ? 1000 : 30000);
    return () => clearInterval(id);
  }, [fast]);
  if (!items.length) return null;
  return (
    <div className="mx-auto grid max-w-[1240px] gap-2 px-4 pt-4 sm:px-6 lg:px-10" role="status">
      {items.map(({ e, r }) => (
        <div
          key={e.id}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
            r.urgent ? "border-[#b8460e] bg-[#b8460e] text-white" : "border-[var(--line)] bg-[var(--chip)] text-[var(--chip-ink)]"
          }`}
        >
          <span className="flex items-center gap-2 font-bold">
            <BellRing size={18} aria-hidden />
            <span>
              {e.course}: {r.text}
            </span>
          </span>
          {e.url && (r.urgent || r.live) ? (
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-bold text-[#7a2d06]">
              <Video size={16} aria-hidden />
              {e.joinText || "دخول القاعة"}
            </a>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function MyCourses({ mine }: { mine: { signedIn: boolean; trainer: boolean; events: CourseEvent[] } }) {
  if (!mine.signedIn)
    return (
      <aside className="rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-4 text-[15px] sm:p-5">
        <h2 className="dive-title mb-2 text-xl">مواعيد دوراتي</h2>
        <p className="text-[var(--mut)]">
          <Link href="/login" className="font-bold text-[var(--accent)] underline">سجّلي دخولك</Link> لتظهر لقاءات دوراتك في التقويم مع رابط الدخول والتذكيرات.
        </p>
      </aside>
    );
  const nowIso = new Date().toISOString();
  const list = mine.events.filter((e) => (e.ends || e.starts) >= nowIso).sort((a, b) => a.starts.localeCompare(b.starts)).slice(0, 6);
  return (
    <aside className="rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-4 sm:p-5">
      <h2 className="dive-title mb-3 text-xl">{mine.trainer ? "لقاءات دوراتك" : "مواعيد دوراتي"}</h2>
      {list.length === 0 ? (
        <p className="text-[15px] text-[var(--mut)]">ما فيه لقاءات قادمة في دوراتك الآن.</p>
      ) : (
        <ol className="grid gap-2.5">
          {list.map((e) => {
            return (
              <li key={e.id} className="rounded-2xl bg-[var(--s1)] p-3">
                <b className="block text-[15px]">{e.course}</b>
                <span className="block text-[14px]">{e.title}</span>
                <span className="block text-[13px] text-[var(--mut)]">
                  {WEEKDAYS[new Date(riyadhDay(e.starts) + "T12:00:00").getDay()]} {gShort(at(riyadhDay(e.starts)))} · {hShort(at(riyadhDay(e.starts)))}
                  {e.kind === "session" ? ` · ${timeLabel(e.starts)}` : ""}
                </span>
                {e.kind === "session" && e.url && (
                  <a href={e.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--btn)] px-3 text-sm font-bold text-[var(--btn-ink)]">
                    <Video size={15} aria-hidden />
                    {e.joinText || "دخول القاعة"}
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </aside>
  );
}
