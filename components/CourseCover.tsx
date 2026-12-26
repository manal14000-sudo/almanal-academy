import { GraduationCap } from "lucide-react";

/** غلاف الدورة: صورة الدورة إن وُجدت، وإلا غلاف أنيق بديل بدل المساحة الفارغة */
export default function CourseCover({
  src,
  title,
  className = "",
}: {
  src: string | null | undefined;
  title: string;
  className?: string;
}) {
  if (src) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#0f2548] ${className}`}>
        {/* خلفية ضبابية بنفس ألوان الصورة، تملأ أي فراغ جانبي */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-xl"
        />
        {/* الصورة كاملة بدون أي قص */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={title}
          className="relative z-10 h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0b2236] via-[#1d3540] to-[#1d5a8a] ${className}`}
      aria-label={title}
    >
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#e3c27e]/15" />
      <div className="absolute -bottom-12 -left-8 h-44 w-44 rounded-full bg-white/10" />
      <div className="absolute left-1/3 top-6 h-3 w-3 rounded-full bg-[#e3c27e]/60" />
      <div className="absolute bottom-8 right-1/3 h-2 w-2 rounded-full bg-white/50" />

      <div className="relative flex flex-col items-center px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-[#e3c27e] ring-1 ring-[#e3c27e]/40">
          <GraduationCap size={34} />
        </span>

        <span className="mt-3 line-clamp-2 text-base font-bold leading-7 text-white">
          {title}
        </span>
      </div>
    </div>
  );
}
