import { useId } from "react";

// شعار أكاديمية أعماق: لؤلؤة ذهبية فوق موجات العمق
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
          <stop offset="0" stopColor="#fff6d3" />
          <stop offset="0.5" stopColor="#f3d27a" />
          <stop offset="1" stopColor="#b88739" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="116" height="116" rx="30" fill="#123552" />
      <circle cx="60" cy="42" r="18" fill={`url(#${gid})`} />
      <path d="M16 72 Q30 62 44 72 T72 72 T104 72" fill="none" stroke="#e7c78f" strokeWidth="4" strokeLinecap="round" />
      <path d="M16 87 Q30 77 44 87 T72 87 T104 87" fill="none" stroke="#e7c78f" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      <path d="M16 102 Q30 92 44 102 T72 102 T104 102" fill="none" stroke="#e7c78f" strokeWidth="4" strokeLinecap="round" opacity="0.3" />
    </svg>
  );
}
