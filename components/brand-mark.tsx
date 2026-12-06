import { useId } from "react";

// شعار أعماق: موجات تنحني كصفحات كتاب مفتوح مع لؤلؤة ذهبية
export function BrandMark({
  size = 44,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const gid = "pearl" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="شعار أكاديمية أعماق"
      className={className}
      style={{ flexShrink: 0 }}
    >
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#fdf9f4" />
          <stop offset="0.7" stopColor="#e8e1e8" />
          <stop offset="1" stopColor="#b3aec3" />
        </radialGradient>
        <linearGradient id={gid + "d"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c4a70" />
          <stop offset="1" stopColor="#0a1f33" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="116" height="116" rx="30" fill={`url(#${gid}d)`} />
      <path d="M18 30 Q39 20 60 34 Q81 20 102 30" fill="none" stroke="#e7c78f" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 45 Q39 35 60 49 Q81 35 102 45" fill="none" stroke="#e7c78f" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      <path d="M18 60 Q39 50 60 64 Q81 50 102 60" fill="none" stroke="#e7c78f" strokeWidth="4" strokeLinecap="round" opacity="0.3" />
      <circle cx="60" cy="90" r="13" fill={`url(#${gid})`} />
      <ellipse cx="55.5" cy="85" rx="4" ry="2.6" fill="#fff" opacity="0.85" transform="rotate(-30 55.5 85)" />
    </svg>
  );
}
