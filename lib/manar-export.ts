import { buildXlsx } from "./xlsx-lite";

/** رؤوس الأعمدة كما في ملف المعهد (منصة منار) بنفس الترتيب */
export const MANAR_HEADERS = [
  "رقم الهوية",
  "الاسم الاول",
  "الاسم الثاني",
  "الاسم الثالث",
  "الاسم الاخير",
  "تاريخ الميلاد",
  "النوع ( ذكر / انثى)",
  "الجنسية",
  "المؤهل",
  "البريد الالكتروني",
  "رقم الجوال",
];

export type ManarProfile = {
  full_name: string | null;
  first_name?: string | null;
  second_name?: string | null;
  third_name?: string | null;
  last_name?: string | null;
  national_id: string | null;
  birth_date: string | null;
  gender: string | null;
  nationality: string | null;
  qualification: string | null;
  email: string | null;
  phone: string | null;
};

/** مؤهلات الموقع ← خيارات ملف المعهد الأربعة */
const QUALIFICATION_MAP: Record<string, string> = {
  phd: "بكالوريوس",
  master: "بكالوريوس",
  bachelor: "بكالوريوس",
  diploma: "دبلوم",
  secondary: "تعليم ثانوي",
  middle: "أقل من ابتدائي",
  primary: "أقل من ابتدائي",
};

export function splitName(fullName: string | null) {
  const words = (fullName || "").trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) return ["", "", "", ""];
  if (words.length === 1) return [words[0], "", "", ""];
  if (words.length === 2) return [words[0], "", "", words[1]];
  if (words.length === 3) return [words[0], words[1], "", words[2]];

  return [
    words[0],
    words[1],
    words.slice(2, -1).join(" "),
    words[words.length - 1],
  ];
}

function formatBirth(value: string | null) {
  if (!value) return "";

  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

  return m ? `${m[3]}/${m[2]}/${m[1]}` : value;
}

export function toManarRow(p: ManarProfile) {
  const [first, second, third, last] =
    p.first_name || p.last_name
      ? [
          p.first_name || "",
          p.second_name || "",
          p.third_name || "",
          p.last_name || "",
        ]
      : splitName(p.full_name);

  return [
    p.national_id || "",
    first,
    second,
    third,
    last,
    formatBirth(p.birth_date),
    p.gender === "male" ? "ذكر" : p.gender === "female" ? "أنثى" : "",
    p.nationality || "",
    QUALIFICATION_MAP[p.qualification || ""] || "",
    p.email || "",
    p.phone || "",
  ];
}

/** حقول ناقصة في الصف (للتنبيه قبل الرفع على منار) */
export function missingFields(row: string[]) {
  const missing: string[] = [];

  MANAR_HEADERS.forEach((h, i) => {
    // الاسم الثاني والثالث قد يكونان فارغين لأسماء قصيرة
    if ((i === 2 || i === 3) && !row[i]) return;
    if (!row[i]) missing.push(h);
  });

  return missing;
}

export function buildManarXlsx(rows: string[][]) {
  return buildXlsx(
    "البيانات",
    MANAR_HEADERS,
    rows,
    [19, 14, 15, 17, 16, 14, 14, 17, 18, 30, 19]
  );
}
