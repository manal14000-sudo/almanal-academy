export type EvalQuestion = { key: string; text: string };
export type EvalSection = {
  id: "trainer" | "content" | "registration" | "platform" | "bag";
  title: string;
  questions: EvalQuestion[];
};

/** بنود تقييم البرنامج التدريبي. تغيير النص هنا يغيّر الاستبيان والنتائج. */
export function evalSections(opts: {
  guestTrainer?: string | null;
  hasBag?: boolean | null;
}): EvalSection[] {
  const guest = (opts.guestTrainer || "").trim();
  const sections: EvalSection[] = [
    {
      id: "trainer",
      title: guest ? `المدرب/ة: ${guest}` : "المدربة",
      questions: [
        { key: "t1", text: "وضوح الشرح وتسلسل الأفكار" },
        { key: "t2", text: "التمكن من المادة العلمية" },
        { key: "t3", text: "التفاعل مع أسئلة المتدربات" },
        { key: "t4", text: "الالتزام بالوقت" },
        { key: "t5", text: "التطبيقات العملية أثناء الدورة" },
        { key: "t6", text: "وضوح الأمثلة المستخدمة وقربها من الواقع" },
      ],
    },
    {
      id: "content",
      title: "المحتوى التدريبي",
      questions: [
        { key: "c1", text: "وضوح أهداف الدورة" },
        { key: "c2", text: "المحتوى كان واضحًا ومفهومًا" },
        { key: "c3", text: "مناسبة المحتوى لمستواي" },
        { key: "c4", text: "ارتباط المحتوى باحتياجي العملي" },
        { key: "c5", text: "التوازن بين الجانب النظري والتطبيقي" },
      ],
    },
    {
      id: "registration",
      title: "آلية التسجيل",
      questions: [
        { key: "r1", text: "سهولة التسجيل في الموقع" },
        { key: "r2", text: "وضوح خطوات السداد ورفع الإيصال" },
        { key: "r3", text: "سرعة الاعتماد والرد" },
        { key: "r4", text: "وضوح المعلومات (الموعد والأيام والرابط)" },
      ],
    },
    {
      id: "platform",
      title: "المنصة (الموقع)",
      questions: [
        { key: "p1", text: "سهولة التصفح" },
        { key: "p2", text: "سهولة الدخول إلى رابط اللقاء" },
        { key: "p5", text: "سهولة الوصول إلى المحتوى والملفات" },
        { key: "p3", text: "وضوح تصميم الصفحات" },
        { key: "p4", text: "الأداء (بدون بطء أو أعطال)" },
      ],
    },
  ];
  if (opts.hasBag) {
    sections.push({
      id: "bag",
      title: "الحقيبة التدريبية",
      questions: [
        { key: "b1", text: "جودة المادة العلمية في الحقيبة" },
        { key: "b2", text: "تنظيم الحقيبة وترتيب محتوياتها" },
        { key: "b3", text: "فائدتها بعد انتهاء الدورة" },
        { key: "b4", text: "سهولة استخدامها (الروابط والملفات)" },
      ],
    });
  }
  return sections;
}

export const ALL_SECTION_DEFS = evalSections({ hasBag: true, guestTrainer: null });
