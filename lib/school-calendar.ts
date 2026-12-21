// التقويم الدراسي 1448 هـ للمنطقة الغربية (مكة المكرمة، المدينة المنورة، جدة، الطائف)
// المصدر: «التقويم الدراسي 1448 – 1449» الصادر عن الإدارة العامة للتعليم بمنطقة مكة المكرمة.
// ملاحظة: الملف يذكر بداية العام 1449 «الأحد 27 أغسطس 2027»، والأحد 27 ربيع الأول 1449 يوافق 29 أغسطس، فاعتمدنا 29.

export type DayKind = "study" | "exam" | "holiday" | "start" | "off" | "";

export type SchoolEvent = {
  start: string;
  end: string;
  kind: "start" | "holiday" | "exam";
  title: string;
  note?: string;
};

export const SCHOOL_YEAR_LABEL = "1448 هـ";

export const SCHOOL_EVENTS: SchoolEvent[] = [
  { start: "2026-08-16", end: "2026-08-16", kind: "start", title: "عودة الهيئة الإدارية والإشرافية", note: "المعلمات والطالبات ما زلن في الإجازة" },
  { start: "2026-08-23", end: "2026-08-23", kind: "start", title: "عودة المعلمين والمعلمات" },
  { start: "2026-08-30", end: "2026-08-30", kind: "start", title: "بداية الفصل الدراسي الأول", note: "عودة الطلاب والطالبات" },
  { start: "2026-09-23", end: "2026-09-26", kind: "holiday", title: "إجازة اليوم الوطني" },
  { start: "2026-11-20", end: "2026-11-28", kind: "holiday", title: "إجازة الخريف" },
  { start: "2027-01-03", end: "2027-01-07", kind: "exam", title: "اختبارات نهاية الفصل الأول" },
  { start: "2027-01-08", end: "2027-01-16", kind: "holiday", title: "إجازة منتصف العام" },
  { start: "2027-01-17", end: "2027-01-17", kind: "start", title: "بداية الفصل الدراسي الثاني" },
  { start: "2027-02-19", end: "2027-02-22", kind: "holiday", title: "إجازة يوم التأسيس" },
  { start: "2027-02-26", end: "2027-03-13", kind: "holiday", title: "إجازة عيد الفطر" },
  { start: "2027-03-14", end: "2027-03-14", kind: "start", title: "العودة للدراسة بعد عيد الفطر" },
  { start: "2027-04-30", end: "2027-05-22", kind: "holiday", title: "إجازة عيد الأضحى" },
  { start: "2027-05-23", end: "2027-05-23", kind: "start", title: "العودة للدراسة بعد عيد الأضحى" },
  { start: "2027-06-27", end: "2027-06-30", kind: "exam", title: "اختبارات نهاية الفصل الثاني" },
  { start: "2027-07-01", end: "2027-08-28", kind: "holiday", title: "إجازة نهاية العام الدراسي", note: "تبدأ الخميس" },
  { start: "2027-08-29", end: "2027-08-29", kind: "start", title: "بداية العام الدراسي 1449" },
];

const TERMS: [string, string][] = [
  ["2026-08-30", "2027-01-07"],
  ["2027-01-17", "2027-06-30"],
];

export const KIND_LABEL: Record<Exclude<DayKind, "">, string> = {
  study: "يوم دراسي",
  exam: "اختبارات",
  holiday: "إجازة",
  start: "بداية أو عودة",
  off: "نهاية الأسبوع",
};

export const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
export const SCHOOL_MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2026, 7 + i, 1, 12));
export const FIRST_MONTH = new Date(2026, 7, 1, 12);
export const LAST_MONTH = new Date(2027, 7, 1, 12);

const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const at = (s: string) => new Date(s + "T12:00:00");
const DAY = 864e5;

const H_NUM = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" });
const H_MONTH = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", { month: "long" });
const G_MONTH = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { month: "long" });

export function hijri(d: Date) {
  const p = H_NUM.formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value || "0";
  return { d: Number(get("day")), m: Number(get("month")), y: parseInt(get("year"), 10) };
}
export const hijriMonthName = (d: Date) => H_MONTH.format(d);
export const gregMonthName = (d: Date) => G_MONTH.format(d);
export const gFull = (d: Date) => `${d.getDate()} ${gregMonthName(d)} ${d.getFullYear()}`;
export const hFull = (d: Date) => { const h = hijri(d); return `${h.d} ${hijriMonthName(d)} ${h.y} هـ`; };
export const gShort = (d: Date) => `${d.getDate()} ${gregMonthName(d)}`;
export const hShort = (d: Date) => `${hijri(d).d} ${hijriMonthName(d)}`;
export const span = (a: string, b: string, f: (d: Date) => string) => (a === b ? f(at(a)) : `${f(at(a))} – ${f(at(b))}`);
export const eventDays = (e: SchoolEvent) => Math.round((at(e.end).getTime() - at(e.start).getTime()) / DAY) + 1;
export const daysWord = (n: number) => (n === 1 ? "يوم" : n === 2 ? "يومان" : n <= 10 ? `${n} أيام` : `${n} يومًا`);

export function hijriSpanOfMonth(y: number, m: number) {
  const a = new Date(y, m, 1, 12);
  const b = new Date(y, m + 1, 0, 12);
  const names = Array.from(new Set([hijriMonthName(a), hijriMonthName(b)])).join(" – ");
  return `${names} ${hijri(b).y} هـ`;
}

const FEAST: Record<string, string> = { "9-1": "أول رمضان", "10-1": "عيد الفطر", "12-9": "يوم عرفة", "12-10": "عيد الأضحى", "1-1": "رأس السنة الهجرية" };
const NATIONAL: Record<string, string> = { "9-23": "اليوم الوطني", "2-22": "يوم التأسيس", "3-11": "يوم العلم" };

export function dayInfo(d: Date) {
  const s = iso(d);
  const X = SCHOOL_EVENTS.filter((e) => e.start <= s && e.end >= s);
  const weekend = d.getDay() > 4;
  const h = hijri(d);
  const exam = X.find((e) => e.kind === "exam");
  const hol = X.find((e) => e.kind === "holiday");
  const st = X.find((e) => e.kind === "start");
  const inTerm = TERMS.some(([a, b]) => s >= a && s <= b);
  const kind: DayKind = exam && !weekend ? "exam" : hol ? "holiday" : st && !weekend ? "start" : weekend ? "off" : inTerm ? "study" : "";
  const label =
    FEAST[`${h.m}-${h.d}`] ||
    NATIONAL[`${d.getMonth() + 1}-${d.getDate()}`] ||
    (exam && !weekend ? (exam.start === s ? exam.title : "اختبار") : "") ||
    (hol ? (hol.start === s || d.getDate() === 1 ? hol.title : "إجازة") : "") ||
    (st && !weekend ? st.title : "");
  return { s, kind, label, h };
}

/** رقم الأسبوع الدراسي: تُعدّ الأسابيع التي فيها يوم دراسة واحد على الأقل */
export function weekOfTerm(d: Date) {
  const s = iso(d);
  const t = TERMS.findIndex(([a, b]) => s >= a && s <= iso(new Date(at(b).getTime() + 2 * DAY)));
  if (t < 0) return null;
  const sunday = new Date(d);
  sunday.setDate(d.getDate() - d.getDay());
  let n = 0;
  for (const w = at(TERMS[t][0]); w <= sunday; w.setDate(w.getDate() + 7)) {
    let study = false;
    for (let i = 0; i < 5; i++) {
      const x = new Date(w);
      x.setDate(w.getDate() + i);
      if (["study", "exam", "start"].includes(dayInfo(x).kind)) study = true;
    }
    if (study) n++;
  }
  return { term: t + 1, week: n };
}

export const TERM_NAME = ["", "الأول", "الثاني"];

export function monthCells(y: number, m: number) {
  const offset = new Date(y, m, 1).getDay();
  const count = new Date(y, m + 1, 0).getDate();
  return { offset, days: Array.from({ length: count }, (_, i) => new Date(y, m, i + 1, 12)) };
}

export function nextEvent(today: Date) {
  const s = iso(today);
  return SCHOOL_EVENTS.find((e) => e.start > s) || null;
}
export const daysUntil = (today: Date, s: string) => Math.max(0, Math.round((at(s).getTime() - today.getTime()) / DAY));
