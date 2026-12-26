import { useId } from "react";

// شعار أعماق: ثلاث موجات تخفت كلما نزلت، ولؤلؤة بيضاء لامعة في القاع
export function BrandMark({
  size = 44,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const gid = "pearl" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const wave = (y: number) => `M18 ${y}q10.5-9 21 0t21 0t21 0t21 0`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="شعار أعماق"
      className={`brand-mark ${className}`}
      style={{ flexShrink: 0 }}
    >
      <defs>
        <radialGradient id={gid} cx="36%" cy="32%" r="72%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#f7f9fb" />
          <stop offset="0.8" stopColor="#dee4ed" />
          <stop offset="1" stopColor="#b5c2d5" />
        </radialGradient>
        <linearGradient id={gid + "d"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#042b62" />
          <stop offset="1" stopColor="#041939" />
        </linearGradient>
        <radialGradient id={gid + "g"} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="116" height="116" rx="30" fill={`url(#${gid}d)`} />
      <path d={wave(20)} fill="none" stroke="#e6f6ff" strokeWidth="5.5" strokeLinecap="round" />
      <path d={wave(35)} fill="none" stroke="#8fd3f4" strokeWidth="5.5" strokeLinecap="round" />
      <path d={wave(50)} fill="none" stroke="#2fb59a" strokeWidth="5.5" strokeLinecap="round" />
      <path d={wave(65)} fill="none" stroke="#0a7bd0" strokeWidth="5.5" strokeLinecap="round" />
      <circle className="brand-glow" cx="60" cy="90" r="24" fill={`url(#${gid}g)`} />
      <circle cx="60" cy="90" r="13" fill={`url(#${gid})`} />
      <ellipse cx="55.5" cy="85" rx="4" ry="2.6" fill="#fff" transform="rotate(-30 55.5 85)" />
      <path className="brand-spark brand-spark-a" d="M78 76l1.6 4.4L84 82l-4.4 1.6L78 88l-1.6-4.4L72 82l4.4-1.6z" fill="#ffffff" />
      <path className="brand-spark brand-spark-b" d="M42 97l1.1 3L46 101l-2.9 1L42 105l-1.1-3L38 101l2.9-1z" fill="#ffffff" />
    </svg>
  );
}
