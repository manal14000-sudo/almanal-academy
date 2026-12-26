import { ImageResponse } from "next/og";

// أيقونة التطبيق بنفس شعار أعماق (3 موجات)
export const dynamic = "force-static";

function svg(maskable: boolean) {
  const wave = (y: number) => `M18 ${y}q10.5-9 21 0t21 0t21 0t21 0`;
  const vb = maskable ? "-20 -20 160 160" : "0 0 120 120";
  const bg = maskable
    ? '<rect x="-20" y="-20" width="160" height="160" fill="url(#d)"/>'
    : '<rect x="2" y="2" width="116" height="116" rx="30" fill="url(#d)"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="512" height="512"><defs><radialGradient id="p" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#f7f9fb"/><stop offset=".8" stop-color="#dee4ed"/><stop offset="1" stop-color="#b5c2d5"/></radialGradient><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#052a60"/><stop offset=".55" stop-color="#064a78"/><stop offset="1" stop-color="#0b8a7a"/></linearGradient><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#b8ffe8" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${bg}<path d="${wave(32)}" fill="none" stroke="#9bd8f5" stroke-width="6.5" stroke-linecap="round"/><path d="${wave(48)}" fill="none" stroke="#2fb59a" stroke-width="6.5" stroke-linecap="round"/><path d="${wave(64)}" fill="none" stroke="#1a82d6" stroke-width="6.5" stroke-linecap="round"/><circle cx="60" cy="90" r="24" fill="url(#g)"/><circle cx="60" cy="90" r="13" fill="url(#p)"/><ellipse cx="55.5" cy="85" rx="4" ry="2.6" fill="#fff" transform="rotate(-30 55.5 85)"/></svg>`;
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  const s = Math.min(512, Math.max(64, Number(u.searchParams.get("s")) || 512));
  const maskable = u.searchParams.get("m") === "1";
  const src = "data:image/svg+xml;base64," + Buffer.from(svg(maskable)).toString("base64");
  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} width={s} height={s} alt="" />
    ),
    { width: s, height: s },
  );
}
