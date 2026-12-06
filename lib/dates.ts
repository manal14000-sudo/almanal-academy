const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

function parts(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return { d: d.getDate(), m: d.getMonth(), y: d.getFullYear() };
}

const HIJRI_FMT = new Intl.DateTimeFormat(
  "ar-SA-u-ca-islamic-umalqura-nu-latn",
  { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" }
);

function hijriParts(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const p = HIJRI_FMT.formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value || "";
  return {
    d: get("day"),
    m: get("month"),
    y: get("year").replace(/\D/g, ""),
    key: `${get("year")}-${get("month")}`,
  };
}

/** فترة هجرية: «من 3 إلى 8 رجب 1448هـ» */
export function formatHijriRange(start: string | null, end: string | null) {
  const s = start ? hijriParts(start) : null;
  const e = end ? hijriParts(end) : null;
  if (!s) return "";
  if (!e || (s.d === e.d && s.key === e.key)) return `${s.d} ${s.m} ${s.y}هـ`;
  if (s.key === e.key) return `من ${s.d} إلى ${e.d} ${e.m} ${e.y}هـ`;
  if (s.y === e.y) return `من ${s.d} ${s.m} إلى ${e.d} ${e.m} ${e.y}هـ`;
  return `من ${s.d} ${s.m} ${s.y}هـ إلى ${e.d} ${e.m} ${e.y}هـ`;
}

/** فترة الدورة بالتاريخين: ميلادي (الموافق هجري) */
export function formatDateRangeDual(
  start: string | null,
  end: string | null,
  empty = "يحدد لاحقًا"
) {
  const g = formatDateRange(start, end, empty);
  const h = formatHijriRange(start, end);
  return h ? `${g}م (هجريًا: ${h})` : g;
}

/** فترة الدورة من إلى: «من 13 إلى 18 ديسمبر 2026» أو «من 28 نوفمبر إلى 3 ديسمبر 2026» */
export function formatDateRange(
  start: string | null,
  end: string | null,
  empty = "يحدد لاحقًا"
) {
  const s = start ? parts(start) : null;
  const e = end ? parts(end) : null;
  if (!s) return empty;
  if (!e || (s.d === e.d && s.m === e.m && s.y === e.y)) {
    return `${s.d} ${MONTHS[s.m]} ${s.y}`;
  }
  if (s.y === e.y && s.m === e.m) {
    return `من ${s.d} إلى ${e.d} ${MONTHS[e.m]} ${e.y}`;
  }
  if (s.y === e.y) {
    return `من ${s.d} ${MONTHS[s.m]} إلى ${e.d} ${MONTHS[e.m]} ${e.y}`;
  }
  return `من ${s.d} ${MONTHS[s.m]} ${s.y} إلى ${e.d} ${MONTHS[e.m]} ${e.y}`;
}

/** عدد الأيام بصيغة عربية صحيحة: يوم / يومان / 3 أيام / 11 يومًا */
export function arabicDays(n: number) {
  if (n === 1) return "يوم واحد";
  if (n === 2) return "يومان";
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يومًا`;
}
