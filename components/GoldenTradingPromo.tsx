import { ArrowLeft, BellRing, GraduationCap, LineChart, TrendingUp } from "lucide-react";

const GOLDEN_URL = "https://golden-trading-xi.vercel.app/";

const FEATURES = [
  { icon: LineChart, label: "الأوبشن والأسهم" },
  { icon: BellRing, label: "تنبيهات الصفقات" },
  { icon: GraduationCap, label: "أكاديمية تعليمية" },
];

export default function GoldenTradingPromo() {
  return (
    <section id="our-projects" className="scroll-mt-24 bg-[var(--s2)] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold tracking-wide text-[var(--gold-ink)]">أعمال نفخر بها</p>
          <h2 className="mt-2 text-3xl font-black sm:text-4xl">من مشاريعنا</h2>
        </div>

        <a
          href={GOLDEN_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="الدخول إلى منصة التداول الذهبي"
          className="group relative block overflow-hidden rounded-[2rem] border border-[#d8b45e]/40 bg-gradient-to-br from-[#0b0b0d] via-[#14110a] to-[#2b2008] p-7 shadow-[0_28px_60px_-28px_rgba(0,0,0,0.65)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_34px_70px_-26px_rgba(216,180,94,0.45)] sm:p-10"
        >
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[#f4d27a]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-[#d9962a]/15 blur-3xl" />

          <svg
            aria-hidden="true"
            viewBox="0 0 320 200"
            className="pointer-events-none absolute -left-4 bottom-0 hidden h-56 w-80 opacity-80 transition duration-500 group-hover:opacity-100 md:block"
          >
            <defs>
              <linearGradient id="gtp-g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffe9a6" />
                <stop offset="1" stopColor="#d9962a" />
              </linearGradient>
            </defs>
            {[
              [40, 120, 70, 140],
              [90, 90, 55, 120],
              [140, 100, 80, 130],
              [190, 60, 75, 100],
              [240, 40, 90, 85],
            ].map(([x, top, h], i) => (
              <g key={i}>
                <line x1={x + 12} y1={top - 14} x2={x + 12} y2={top + h + 14} stroke="url(#gtp-g)" strokeWidth="3" strokeLinecap="round" opacity=".7" />
                <rect x={x} y={top} width="24" height={h * 0.62} rx="5" fill="url(#gtp-g)" opacity={i % 2 ? 0.55 : 0.95} />
              </g>
            ))}
            <polyline points="30,170 90,140 150,150 210,95 280,50" fill="none" stroke="#ffe9a6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          <div className="relative z-10 md:mr-auto md:max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d8b45e]/50 bg-[#d8b45e]/10 px-4 py-1.5 text-xs font-bold text-[#f4d27a]">
              <TrendingUp size={15} />
              منصة متخصصة في التداول
            </span>

            <h3 className="mt-4 text-3xl font-black text-[#f7dc8f] sm:text-4xl">التداول الذهبي</h3>
            <p className="mt-3 max-w-xl text-base leading-8 text-[#e9dfc4]">
              منصة تجمع المتابعة والتنبيهات وإدارة الصفقات مع محتوى تعليمي، ليكون تعلّم التداول أوضح وأقرب إليك.
            </p>

            <ul className="mt-5 flex flex-wrap gap-2.5">
              {FEATURES.map(({ icon: Icon, label }) => (
                <li key={label} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-[#f3ead2]">
                  <Icon size={16} className="text-[#f4d27a]" />
                  {label}
                </li>
              ))}
            </ul>

            <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-[#f4d27a] to-[#d9962a] px-7 py-3 text-base font-black text-[#2a1c04] shadow-lg transition group-hover:gap-3">
              ادخلي المنصة
              <ArrowLeft size={18} />
            </span>
          </div>
        </a>
      </div>
    </section>
  );
}
