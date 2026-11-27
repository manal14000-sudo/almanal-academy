const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

function parts(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return { d: d.getDate(), m: d.getMonth(), y: d.getFullYear() };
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
