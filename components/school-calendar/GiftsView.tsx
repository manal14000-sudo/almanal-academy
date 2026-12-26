"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Gift, Printer, X } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import SchoolHeader from "./SchoolHeader";
import { useGiftsAccess, canSeeGifts } from "@/components/useGiftsAccess";
import {
  KIND_LABEL,
  SCHOOL_MONTHS,
  WEEKDAYS,
  dayInfo,
  gregMonthName,
  hijriMonthName,
  hijriSpanOfMonth,
  iso,
  monthCells,
} from "@/lib/school-calendar";

// هديتي: أوراق A4 جاهزة للطباعة عليها اسم المتدربة وشعار أعماق (على فكرة هدية سَنَد)
const THEMES: Record<string, [string, string, string, string, string]> = {
  dive: ["رحلة الغوص", "#1d3540", "#356f78", "#e6f0ee", "#d6b878"],
  navy: ["كحلي أعماق", "#123552", "#2d5d8a", "#e9eff6", "#e3c27e"],
  rose: ["وردي ترابي", "#5b2d3d", "#a7566f", "#f7eaee", "#d4a86a"],
  plum: ["بنفسجي هادئ", "#37305f", "#6b5da8", "#eeebf8", "#d6b878"],
};

type Ctx = { name: string; theme: string; month: string };

const vars = (theme: string) => {
  const t = THEMES[theme];
  return { "--a": t[1], "--b": t[2], "--s": t[3], "--g": t[4] } as CSSProperties;
};

function Wave({ theme }: { theme: string }) {
  const t = THEMES[theme];
  return (
    <svg className="wv" viewBox="0 0 800 150" preserveAspectRatio="none" aria-hidden>
      <path d="M0 90c120-40 220 40 340 0s220-40 340 0 120 20 120 20V150H0z" fill={t[2]} fillOpacity=".08" />
      <path d="M0 115c130-30 230 30 360 0s230-30 360 0 80 10 80 10V150H0z" fill={t[4]} fillOpacity=".16" />
    </svg>
  );
}

function Sheet({ c, title, sub, land, children }: { c: Ctx; title: string; sub: string; land?: boolean; children: ReactNode }) {
  return (
    <div className={`gp ${land ? "" : "port"}`} style={vars(c.theme)}>
      <Wave theme={c.theme} />
      <div className="gh">
        <div>
          <b className="gt">{title}</b>
          <span>{sub}</span>
        </div>
        <div className="gn">
          <div>
            <b>{c.name || "اسمك هنا"}</b>
            <span>متدربة في أعماق</span>
          </div>
          <span style={{ background: "#fff", borderRadius: 16, padding: 4, display: "inline-flex" }}>
            <BrandMark size={52} />
          </span>
        </div>
      </div>
      <div className="gb">{children}</div>
      <div className="gf">
        <span>أعماق للتدريب والتطوير</span>
        <span>تعلّم • تطوير • انطلاق</span>
      </div>
    </div>
  );
}

const Lines = ({ n, check }: { n: number; check?: boolean }) => (
  <div className={`ln ${check ? "ck" : ""}`}>
    {Array.from({ length: n }, (_, i) => (
      <i key={i} />
    ))}
  </div>
);
const Box = ({ t, children, hl, style }: { t: string; children: ReactNode; hl?: boolean; style?: CSSProperties }) => (
  <div className={`bx ${hl ? "hl" : ""}`} style={style}>
    <b>{t}</b>
    {children}
  </div>
);
function Table({ head, rows, widths, first }: { head: (string | number)[]; rows: number; widths: number[]; first?: (i: number) => ReactNode }) {
  return (
    <table className="tb">
      <colgroup>
        {widths.map((w, i) => (
          <col key={i} style={{ width: `${w}%` }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, r) => (
          <tr key={r}>
            {head.map((_, j) => (
              <td key={j}>{j === 0 && first ? first(r) : null}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
const SheetKey = () => (
  <div className="gk">
    {(["study", "exam", "holiday", "start"] as const).map((k) => (
      <span key={k} className={`k-${k}`}>
        <i />
        {KIND_LABEL[k]}
      </span>
    ))}
  </div>
);

function MonthSheet({ c, d }: { c: Ctx; d: Date }) {
  const y = d.getFullYear();
  const m = d.getMonth();
  const { offset, days } = monthCells(y, m);
  const rows = Math.ceil((offset + days.length) / 7);
  return (
    <Sheet c={c} title={`${gregMonthName(d)} ${y}`} sub={hijriSpanOfMonth(y, m)} land>
      <div className="mg" style={{ gridTemplateRows: `auto repeat(${rows}, 1fr)` }}>
        {WEEKDAYS.map((w) => (
          <b key={w} className="w">{w}</b>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={"e" + i} className="e" />
        ))}
        {days.map((x) => {
          const i = dayInfo(x);
          return (
            <span key={i.s} className={`k-${i.kind}`}>
              <b>{x.getDate()}</b>
              <small>
                {i.h.d} {i.h.d === 1 || x.getDate() === 1 ? hijriMonthName(x) : ""}
              </small>
              <em>{i.label}</em>
            </span>
          );
        })}
      </div>
      <SheetKey />
    </Sheet>
  );
}

function YearSheet({ c }: { c: Ctx }) {
  return (
    <Sheet c={c} title="تقويم العام الدراسي" sub="1448 هـ · 2026 – 2027 م">
      <div className="yg">
        {SCHOOL_MONTHS.map((d) => {
          const { offset, days } = monthCells(d.getFullYear(), d.getMonth());
          return (
            <div key={iso(d)}>
              <b>
                {gregMonthName(d)} <small>{d.getFullYear()}</small>
              </b>
              <div className="mini7">
                {["ح", "ن", "ث", "ر", "خ", "ج", "س"].map((w) => (
                  <u key={w}>{w}</u>
                ))}
                {Array.from({ length: offset }, (_, i) => (
                  <span key={"e" + i} />
                ))}
                {days.map((x) => (
                  <span key={iso(x)} className={`k-${dayInfo(x).kind}`}>
                    {x.getDate()}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <SheetKey />
    </Sheet>
  );
}

type SheetDef = { title: string; sub: string; land?: boolean; render: (c: Ctx) => ReactNode };

const SHEETS: Record<string, SheetDef> = {
  cover: {
    title: "غلاف المفكرة",
    sub: "باسمك وشعار أعماق",
    render: (c) => (
      <div className="gp port cov" style={vars(c.theme)}>
        <Wave theme={c.theme} />
        <span style={{ background: "#fff", borderRadius: 28, padding: 8, display: "inline-flex" }}>
          <BrandMark size={110} />
        </span>
        <span className="c1">مفكرتي</span>
        <b className="c2">{c.name || "اسمك هنا"}</b>
        <span className="c3">متدربة في أعماق للتدريب والتطوير</span>
        <i className="c4" />
        <span className="c3">العام 1448 هـ · 2026 – 2027 م</span>
        <span className="c5">أعماق للتدريب والتطوير</span>
      </div>
    ),
  },
  year: { title: "تقويم العام في ورقة", sub: "الدراسة والإجازات والاختبارات بالألوان", render: (c) => <YearSheet c={c} /> },
  month: { title: "التقويم الشهري", sub: "شهر في كل ورقة بالتاريخين", land: true, render: (c) => <MonthSheet c={c} d={new Date(c.month + "-01T12:00:00")} /> },
  course: {
    title: "دفتر الدورة التدريبية",
    sub: "ملاحظاتك في كل لقاء",
    render: (c) => (
      <Sheet c={c} title="دفتر الدورة" sub="البرنامج ....................................  اللقاء رقم ........">
        <Box t="التاريخ" hl style={{ flex: "none" }}>
          <div style={{ display: "flex", gap: 30, paddingTop: 6, color: "#55616c" }}>
            <span>هجري ......../......../14..... هـ</span>
            <span>ميلادي ......../......../20.....</span>
          </div>
        </Box>
        <div className="two">
          <div>
            <Box t="أهم ما تعلمته اليوم"><Lines n={10} /></Box>
            <Box t="مصطلحات جديدة"><Lines n={4} /></Box>
          </div>
          <div>
            <Box t="فكرة أطبقها في عملي" hl><Lines n={6} /></Box>
            <Box t="أسئلة للمدربة"><Lines n={5} /></Box>
            <Box t="مهمة قبل اللقاء القادم"><Lines n={3} check /></Box>
          </div>
        </div>
      </Sheet>
    ),
  },
  week: {
    title: "المفكرة الأسبوعية",
    sub: "خمسة أيام وأولويات الأسبوع",
    render: (c) => (
      <Sheet c={c} title="مفكرة الأسبوع" sub="من ....................  إلى ....................">
        <Box t="أولويات هذا الأسبوع" hl><Lines n={3} check /></Box>
        <div className="two" style={{ flex: 4.2 }}>
          {WEEKDAYS.slice(0, 5).map((d) => (
            <Box key={d} t={d}><Lines n={5} /></Box>
          ))}
          <Box t="عطلة نهاية الأسبوع" hl><Lines n={5} /></Box>
        </div>
      </Sheet>
    ),
  },
  day: {
    title: "المفكرة اليومية",
    sub: "مهام اليوم ومواعيده",
    render: (c) => (
      <Sheet c={c} title="مفكرة اليوم" sub="اليوم ....................  التاريخ ....................">
        <div className="two">
          <div>
            <Box t="أهم ثلاثة أعمال" hl><Lines n={3} check /></Box>
            <Box t="قائمة المهام" style={{ flex: 2.4 }}><Lines n={9} check /></Box>
            <Box t="شيء أسعدني اليوم" hl><Lines n={3} /></Box>
          </div>
          <div>
            <Box t="جدول اليوم" style={{ flex: 2 }}>
              <div className="hr">
                {["7:00", "8:00", "9:00", "10:00", "11:00", "12:00", "1:00", "2:00", "3:00", "4:00", "7:00 م", "9:00 م"].map((x) => (
                  <span key={x}>
                    <u>{x}</u>
                    <i />
                  </span>
                ))}
              </div>
            </Box>
            <Box t="ملاحظات"><Lines n={6} /></Box>
          </div>
        </div>
      </Sheet>
    ),
  },
  goals: {
    title: "أهدافي وعاداتي",
    sub: "متابعة ثلاثين يومًا",
    land: true,
    render: (c) => (
      <Sheet c={c} title="أهدافي وعاداتي" sub="شهر ...................." land>
        <div className="w3">
          {["الأول", "الثاني", "الثالث"].map((x) => (
            <Box key={x} t={`الهدف ${x}`} hl><Lines n={4} /></Box>
          ))}
        </div>
        <div className="habits" aria-label="متابعة العادات لثلاثين يومًا">
          <b className="hh">العادة</b>
          {Array.from({ length: 30 }, (_, i) => (
            <b key={i} className="hd">{i + 1}</b>
          ))}
          {Array.from({ length: 8 }, (_, r) => (
            <div key={r} className="hr8">
              <span className="hn" />
              {Array.from({ length: 30 }, (_, i) => (
                <span key={i} className="hc" />
              ))}
            </div>
          ))}
        </div>
      </Sheet>
    ),
  },
  tasks: {
    title: "قائمة المهام",
    sub: "المهمة وموعدها وإنجازها",
    render: (c) => (
      <Sheet c={c} title="قائمة المهام" sub="البدء بالأهم">
        <div className="fill">
          <Table head={["تم", "المهمة", "الموعد", "ملاحظة"]} rows={20} widths={[8, 52, 16, 24]} first={() => <i className="sq" />} />
        </div>
      </Sheet>
    ),
  },
  sites: {
    title: "المواقع وكلمات المرور",
    sub: "اسم الموقع يُكتب، والباقي بخط اليد",
    render: (c) => (
      <Sheet c={c} title="المواقع وكلمات المرور" sub="تُحفظ هذه الورقة في مكان آمن">
        <div className="fill">
          <Table head={["الموقع", "اسم المستخدم", "كلمة المرور", "ملاحظة"]} rows={17} widths={[26, 26, 28, 20]} />
        </div>
        <Box t="تنبيه" hl style={{ flex: "none" }}>
          <p style={{ margin: 0, paddingTop: 4, color: "#55616c" }}>
            يُكتب اسم الموقع هنا، وكلمة المرور بخط اليد فقط. تُحفظ الورقة في مكان لا يطلع عليه أحد.
          </p>
        </Box>
      </Sheet>
    ),
  },
  notes: {
    title: "ورقة ملاحظات",
    sub: "صفحة مسطرة هادئة",
    render: (c) => (
      <Sheet c={c} title="ملاحظات" sub="التاريخ ....................">
        <Lines n={25} />
      </Sheet>
    ),
  },
};

const PACK = (c: Ctx) => [
  SHEETS.cover.render(c),
  SHEETS.year.render(c),
  ...SCHOOL_MONTHS.slice(0, 11).map((d) => <MonthSheet key={iso(d)} c={c} d={d} />),
  SHEETS.course.render(c),
  SHEETS.week.render(c),
  SHEETS.day.render(c),
  SHEETS.goals.render(c),
  SHEETS.tasks.render(c),
  SHEETS.notes.render(c),
];

async function loadName(): Promise<string> {
  try {
    const token = localStorage.getItem("academy_access_token");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!token || !url || !key) return "";
    const headers = { apikey: key, Authorization: `Bearer ${token}` };
    const u = await fetch(`${url}/auth/v1/user`, { headers, cache: "no-store" });
    if (!u.ok) return "";
    const user = await u.json();
    const p = await fetch(`${url}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=full_name&limit=1`, { headers, cache: "no-store" });
    if (!p.ok) return "";
    const rows = await p.json();
    return (rows?.[0]?.full_name as string) || "";
  } catch {
    return "";
  }
}

// مفتاح تشغيل هديتي للمتدربات (يظهر للمدربة فقط)
function VisibilityBar({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function toggle() {
    setBusy(true);
    setErr("");
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const token = localStorage.getItem("academy_access_token") || sessionStorage.getItem("academy_access_token");
      if (!url || !key || !token) throw new Error("x");
      const r = await fetch(`${url}/rest/v1/rpc/set_gifts_visible`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ p_on: !on }),
      });
      if (!r.ok) throw new Error("x");
      setOn(!on);
    } catch {
      setErr("تعذر الحفظ، أعيدي المحاولة.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto mt-6 flex max-w-[1240px] flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[var(--line)] bg-[var(--card)] px-5 py-4">
      <div>
        <b className="block">ظهور هديتي للمتدربات: {on ? "ظاهرة" : "مخفية"}</b>
        <span className="text-sm text-[var(--mut)]">هذا الشريط يظهر لك فقط. الصفحة مرئية لك دائمًا.</span>
        {err && <span className="block text-sm text-red-600">{err}</span>}
      </div>
      <button type="button" disabled={busy} onClick={toggle} className="min-h-11 rounded-xl bg-[var(--btn)] px-5 font-bold text-[var(--btn-ink)] disabled:opacity-50">
        {on ? "إخفاؤها عن المتدربات" : "إظهارها للمتدربات"}
      </button>
    </div>
  );
}

export default function GiftsView() {
  const access = useGiftsAccess();
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("dive");
  const [month, setMonth] = useState("2026-12");
  const [open, setOpen] = useState<{ title: string; sheets: ReactNode[] } | null>(null);
  const [printing, setPrinting] = useState<ReactNode[] | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = new Date();
    const v = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}`;
    if (SCHOOL_MONTHS.some((d) => iso(d).slice(0, 7) === v)) setMonth(v);
    loadName().then((n) => n && setName((cur) => cur || n));
  }, []);

  const c: Ctx = { name: name.trim(), theme, month };

  // تكبير الورقة لتملأ نافذة المعاينة
  useEffect(() => {
    if (!open) return;
    const fit = () => {
      const st = stage.current;
      const g = st?.querySelector<HTMLElement>(".gp");
      if (!st || !g || !st.parentElement) return;
      const w = Math.min(st.parentElement.clientWidth - 32, g.offsetWidth);
      const sc = w / g.offsetWidth;
      g.style.transform = `scale(${sc})`;
      st.style.width = `${w}px`;
      st.style.height = `${g.offsetHeight * sc}px`;
    };
    const id = requestAnimationFrame(fit);
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", fit);
    };
  }, [open, name, theme]);

  useEffect(() => {
    if (!printing) return;
    const id = setTimeout(() => {
      window.print();
      setPrinting(null);
    }, 150);
    return () => clearTimeout(id);
  }, [printing]);

  const show = (title: string, sheets: ReactNode[]) => {
    setOpen({ title, sheets });
    requestAnimationFrame(() => dlg.current?.showModal());
  };
  const close = () => {
    dlg.current?.close();
    setOpen(null);
  };

  if (!access.ready) return null;
  if (!canSeeGifts(access)) {
    return (
      <main dir="rtl" className="aamaq-home school-page min-h-screen bg-[var(--s1)] text-[var(--ink)]">
        <SchoolHeader current="gifts" />
        <div className="mx-auto max-w-[640px] px-4 py-24 text-center">
          <h1 className="dive-title text-3xl">هديتي</h1>
          <p className="mt-4 text-[var(--mut)]">هذه الخدمة ستتاح قريبًا بإذن الله.</p>
        </div>
      </main>
    );
  }

  return (
    <main dir="rtl" className="aamaq-home school-page min-h-screen bg-[var(--s1)] text-[var(--ink)]">
      <SchoolHeader current="gifts" />
      {access.admin && <VisibilityBar initial={access.visible} />}

      <section className="bg-[var(--s3)] text-[var(--s3-ink)]">
        <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-10">
          <span className="text-sm font-bold text-[var(--s3-mut)]">هدية من أعماق</span>
          <h1 className="dive-title mt-2 text-4xl sm:text-5xl">هديتي</h1>
          <p className="mt-4 max-w-[60ch] text-[var(--s3-mut)]">
            مفكرات وتقاويم أنيقة عليها اسمك، جاهزة للطباعة على ورق A4. يُرجى كتابة اسمك واختيار اللون، ثم طباعة الورقة المطلوبة أو المفكرة كاملة.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1240px] gap-6 px-4 py-8 sm:px-6 lg:px-10">
        <section className="flex flex-wrap items-center gap-5 rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-5">
          <span className="grid h-16 w-16 flex-none place-items-center rounded-[20px] bg-[var(--chip)] text-[var(--chip-ink)]">
            <Gift size={32} />
          </span>
          <div className="flex flex-1 flex-wrap gap-4">
            <label className="grid flex-[1_1_220px] gap-1.5 text-sm font-bold">
              الاسم على الأوراق
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                placeholder="كتابة اسمك"
                className="min-h-12 rounded-xl border border-[var(--line)] bg-[var(--s1)] px-3 text-base font-normal"
              />
            </label>
            <div className="grid flex-[1_1_220px] gap-1.5 text-sm font-bold">
              <span id="theme-label">اللون</span>
              <div className="flex min-h-12 items-center gap-2.5" role="group" aria-labelledby="theme-label">
                {Object.entries(THEMES).map(([k, t]) => (
                  <button
                    key={k}
                    type="button"
                    className="gift-swatch"
                    aria-pressed={k === theme}
                    aria-label={t[0]}
                    title={t[0]}
                    style={{ "--a": t[1], "--b": t[2] } as CSSProperties}
                    onClick={() => setTheme(k)}
                  />
                ))}
                <span className="text-sm font-normal text-[var(--mut)]">{THEMES[theme][0]}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => show(`مفكرتي الكاملة، ${PACK(c).length} ورقة`, PACK(c))}
            className="min-h-12 rounded-xl bg-[var(--btn)] px-5 font-bold text-[var(--btn-ink)]"
          >
            المفكرة الكاملة
          </button>
        </section>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
          {Object.entries(SHEETS).map(([k, s]) => (
            <article key={k} className="grid content-start justify-items-center gap-2 rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-4 text-center">
              <button type="button" className={`gift-thumb ${s.land ? "land" : ""}`} aria-label={`معاينة ${s.title}`} onClick={() => show(s.title, [s.render(c)])}>
                {s.render(c)}
              </button>
              <h2 className="dive-title text-lg">{s.title}</h2>
              <p className="text-sm text-[var(--mut)]">{s.sub}</p>
              {k === "month" && (
                <select
                  aria-label="اختيار الشهر"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--s1)] px-3"
                >
                  {SCHOOL_MONTHS.map((d) => (
                    <option key={iso(d)} value={iso(d).slice(0, 7)}>
                      {gregMonthName(d)} {d.getFullYear()}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => setPrinting([s.render(c)])}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] px-4 font-bold"
              >
                <Printer size={16} />
                طباعة
              </button>
            </article>
          ))}
        </div>
      </div>

      <dialog ref={dlg} className="gift-dialog" aria-labelledby="gift-dlg-title" onClose={() => setOpen(null)}>
        {open && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
              <b id="gift-dlg-title" className="dive-title text-lg">{open.title}</b>
              <div className="flex gap-2">
                <button type="button" onClick={() => setPrinting(open.sheets)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--btn)] px-4 font-bold text-[var(--btn-ink)]">
                  <Printer size={16} />
                  طباعة
                </button>
                <button type="button" onClick={close} aria-label="إغلاق" className="grid h-11 w-11 place-items-center rounded-xl border border-[var(--line)]">
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="gift-stage">
              <div className="gift-fit" ref={stage}>{open.sheets[0]}</div>
            </div>
            <p className="px-4 py-3 text-sm text-[var(--mut)]">
              {open.sheets.length > 1 ? `تظهر هنا أول ورقة، وتُطبع ${open.sheets.length} ورقة. ` : ""}
              اختيار «حفظ بصيغة PDF» في نافذة الطباعة للحصول على ملف.
            </p>
          </>
        )}
      </dialog>

      <div id="gift-print" aria-hidden>
        {printing?.map((s, i) => (
          <div key={i}>{s}</div>
        ))}
      </div>
    </main>
  );
}
