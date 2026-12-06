import { formatDateRangeDual } from "./dates";

export type WaTemplate = { id: string; title: string; text: string };

export const DEFAULT_WA_TEMPLATES: WaTemplate[] = [
  {
    id: "welcome",
    title: "ترحيب بعد الاعتماد",
    text:
      "السلام عليكم ورحمة الله وبركاته 🌸\n" +
      "أهلًا {الاسم}، تم اعتماد تسجيلك في دورة «{الدورة}» 🎉\n" +
      "📅 {الفترة}\n" +
      "🗓️ الأيام: {الأيام}\n" +
      "نسعد بانضمامك، وسأرسل لك رابط اللقاء قبل الموعد بإذن الله.\n\n" +
      "{التوقيع}",
  },
  {
    id: "reminder",
    title: "تذكير بموعد الدورة",
    text:
      "السلام عليكم ورحمة الله وبركاته 🌸\n" +
      "أهلًا {الاسم}، تذكير بموعد دورة «{الدورة}»:\n" +
      "📅 {الفترة}\n" +
      "🗓️ الأيام: {الأيام}\n" +
      "بانتظارك، ونتمنى لك فائدة عظيمة بإذن الله.\n\n" +
      "{التوقيع}",
  },
  {
    id: "zoom",
    title: "رابط الحضور (زوم)",
    text:
      "السلام عليكم ورحمة الله وبركاته 🌸\n" +
      "أهلًا {الاسم}، هذا رابط حضور دورة «{الدورة}»:\n" +
      "🔗 {رابط_الزوم}\n" +
      "يفضّل الدخول قبل الموعد بـ 10 دقائق للتأكد من الصوت والاتصال.\n\n" +
      "{التوقيع}",
  },
  {
    id: "payment",
    title: "طلب إكمال السداد",
    text:
      "السلام عليكم ورحمة الله وبركاته 🌸\n" +
      "أهلًا {الاسم}، تسجيلك في دورة «{الدورة}» لم يكتمل بعد، ننتظر سداد الرسوم.\n" +
      "💳 المبلغ المطلوب: {المبلغ} ريال\n" +
      "بعد التحويل ارفعي الإيصال من حسابك في الموقع:\n" +
      "{رابط_الموقع}\n\n" +
      "{التوقيع}",
  },
  {
    id: "thanks",
    title: "شكر بعد الدورة + الشهادة",
    text:
      "السلام عليكم ورحمة الله وبركاته 🌸\n" +
      "أهلًا {الاسم}، شكرًا لحضورك دورة «{الدورة}» 🎓\n" +
      "شهادتك جاهزة، تقدرين تحمّلينها من حسابك:\n" +
      "{رابط_الموقع}\n" +
      "ويسعدنا تقييمك للدورة، فرأيك يهمنا ويطوّرنا.\n\n" +
      "{التوقيع}",
  },
  {
    id: "free",
    title: "رسالة حرة",
    text: "السلام عليكم ورحمة الله وبركاته 🌸\nأهلًا {الاسم}،\n\n{التوقيع}",
  },
];

const STORAGE_KEY = "academy_wa_templates_v1";

export function loadTemplates(): WaTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WA_TEMPLATES;
    const saved: Record<string, string> = JSON.parse(raw);
    return DEFAULT_WA_TEMPLATES.map((t) => ({
      ...t,
      text: typeof saved[t.id] === "string" ? saved[t.id] : t.text,
    }));
  } catch {
    return DEFAULT_WA_TEMPLATES;
  }
}

export function saveTemplate(id: string, text: string) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved: Record<string, string> = raw ? JSON.parse(raw) : {};
    saved[id] = text;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    /* التخزين غير متاح */
  }
}

export function resetTemplate(id: string) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved: Record<string, string> = raw ? JSON.parse(raw) : {};
    delete saved[id];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    /* التخزين غير متاح */
  }
}

export type WaContext = {
  firstName: string;
  courseTitle: string;
  startAt: string | null;
  endAt: string | null;
  scheduleNote: string | null;
  meetingUrl: string | null;
  amountDue: number | null;
  siteUrl: string;
};

/** يملأ القالب. أي سطر فيه متغير بلا قيمة يُحذف حتى لا تظهر فراغات. */
export function fillTemplate(text: string, c: WaContext) {
  const values: Record<string, string> = {
    الاسم: c.firstName,
    الدورة: c.courseTitle,
    الفترة: formatDateRangeDual(c.startAt, c.endAt, ""),
    الأيام: c.scheduleNote || "",
    رابط_الزوم: c.meetingUrl || "",
    المبلغ: c.amountDue ? String(Number(c.amountDue)) : "",
    رابط_الموقع: c.siteUrl,
    التوقيع: "منال النمري\nأكاديمية أعماق للتدريب والتطوير",
  };

  const missing = new Set<string>();
  const out = text
    .split("\n")
    .filter((line) => {
      const vars = [...line.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      const empty = vars.filter((v) => v in values && !values[v]);
      empty.forEach((v) => missing.add(v));
      return empty.length === 0;
    })
    .map((line) =>
      line.replace(/\{([^}]+)\}/g, (m, v) => (v in values ? values[v] : m))
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { text: out, missing: [...missing] };
}

export const WA_VARIABLES = [
  "الاسم",
  "الدورة",
  "الفترة",
  "الأيام",
  "رابط_الزوم",
  "المبلغ",
  "رابط_الموقع",
  "التوقيع",
];
