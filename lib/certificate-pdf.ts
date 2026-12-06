// مولّد شهادات PDF بدون أي مكتبات: يرسم الشهادة على canvas (يدعم العربية) ثم يغلّفها في ملف PDF.

export type CertificateData = {
  traineeName: string;
  courseTitle: string;
  hours: number | null;
  startDate?: string | null; // ISO
  endDate: string | null; // ISO
  days?: number | null;
  certificateNo: string;
  trainerName?: string;
  signatureText?: string;
};

const NAVY = "#123552";
const GOLD = "#b88739";
const GOLD_LIGHT = "#e7c78f";
const CREAM = "#fbf8f2";
const GRAY = "#5f6f82";

const W = 2339;
const H = 1654;

export function certificateNumber(registrationId: string) {
  return "AA-" + registrationId.replace(/-/g, "").slice(0, 8).toUpperCase();
}

import { arabicDays, formatDateRange } from "./dates";

function fmtDate(iso: string | null) {
  const d = iso ? new Date(iso) : new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  weight = "bold",
  minSize = 40
) {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px Arial, "Segoe UI", Tahoma, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 4;
  }
  ctx.font = `${weight} ${size}px Arial, "Segoe UI", Tahoma, sans-serif`;
  return size;
}

function drawLogo(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size / 120;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);

  ctx.fillStyle = NAVY;
  ctx.beginPath();
  ctx.roundRect(2, 2, 116, 116, 30);
  ctx.fill();

  const g = ctx.createRadialGradient(60 - 0.25 * 36, 42 - 0.2 * 36, 0, 60, 42, 27);
  g.addColorStop(0, "#fff6d3");
  g.addColorStop(0.5, "#f3d27a");
  g.addColorStop(1, GOLD);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(60, 42, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = GOLD_LIGHT;
  const waves: [number, number][] = [
    [72, 1],
    [87, 0.6],
    [102, 0.3],
  ];
  for (const [y, a] of waves) {
    ctx.globalAlpha = a;
    const p = new Path2D(`M16 ${y} Q30 ${y - 10} 44 ${y} T72 ${y} T104 ${y}`);
    ctx.stroke(p);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function cornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(0, 0);
  ctx.lineTo(150, 0);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, 110);
  ctx.lineTo(22, 22);
  ctx.lineTo(110, 22);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderCertificateCanvas(d: CertificateData) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // الخلفية
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);

  // الإطار الكحلي
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 28;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  // الإطار الذهبي الداخلي
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.strokeRect(92, 92, W - 184, H - 184);

  cornerOrnament(ctx, 120, 120, 1, 1);
  cornerOrnament(ctx, W - 120, 120, -1, 1);
  cornerOrnament(ctx, 120, H - 120, 1, -1);
  cornerOrnament(ctx, W - 120, H - 120, -1, -1);

  const cx = W / 2;

  // الشعار والاسم
  drawLogo(ctx, cx, 250, 170);
  ctx.fillStyle = NAVY;
  ctx.font = `bold 58px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText("أعماق للتدريب والتطوير", cx, 395);

  // العنوان
  ctx.fillStyle = GOLD;
  ctx.font = `bold 150px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText("شهادة إتمام", cx, 560);

  // فاصل
  ctx.strokeStyle = GOLD_LIGHT;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 260, 645);
  ctx.lineTo(cx + 260, 645);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(cx, 645, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = GRAY;
  ctx.font = `48px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText("تشهد أعماق بأن المتدربة", cx, 735);

  // اسم المتدربة
  ctx.fillStyle = NAVY;
  fitText(ctx, d.traineeName, 1700, 120);
  ctx.fillText(d.traineeName, cx, 855);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 700, 922);
  ctx.lineTo(cx + 700, 922);
  ctx.stroke();

  ctx.fillStyle = GRAY;
  ctx.font = `48px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText("قد أتمّت بنجاح البرنامج التدريبي", cx, 995);

  // اسم الدورة
  ctx.fillStyle = NAVY;
  fitText(ctx, d.courseTitle, 1750, 88);
  ctx.fillText(d.courseTitle, cx, 1095);

  // الفترة والأيام والساعات
  ctx.fillStyle = GRAY;
  ctx.font = `46px Arial, "Segoe UI", Tahoma, sans-serif`;
  const range = formatDateRange(d.startDate ?? null, d.endDate, "");
  const when = d.startDate || d.endDate ? (range.startsWith("من") ? `في الفترة ${range}` : `بتاريخ ${range}`) : `بتاريخ ${fmtDate(null)}`;
  ctx.fillText(when, cx, 1175);
  const dur: string[] = [];
  if (d.days) dur.push(`بواقع ${arabicDays(d.days)}`);
  if (d.hours) dur.push(`${d.hours} ساعة تدريبية`);
  if (dur.length) {
    ctx.font = `bold 46px Arial, "Segoe UI", Tahoma, sans-serif`;
    ctx.fillText(dur.join(" بإجمالي "), cx, 1240);
  }

  // التوقيع (يسار)
  const sigX = 560;
  ctx.fillStyle = NAVY;
  ctx.direction = "ltr";
  ctx.font = `italic 96px "Brush Script MT", "Segoe Script", "Lucida Handwriting", cursive`;
  ctx.fillText(d.signatureText || "Manal ALnemari", sigX, 1390);
  ctx.direction = "rtl";
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sigX - 260, 1440);
  ctx.lineTo(sigX + 260, 1440);
  ctx.stroke();
  ctx.fillStyle = GRAY;
  ctx.font = `bold 40px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText(`المدربة ${d.trainerName || "منال النمري"}`, sigX, 1490);

  // الختم (وسط)
  const sealY = 1435;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(cx, sealY, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff6d3";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, sealY, 73, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#fff6d3";
  ctx.font = `bold 34px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText("أعماق", cx, sealY - 4);
  ctx.font = `bold 26px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText("تدريب وتطوير", cx, sealY + 36);

  // رقم الشهادة (يمين)
  const noX = W - 560;
  ctx.fillStyle = GRAY;
  ctx.font = `bold 40px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText("رقم الشهادة", noX, 1375);
  ctx.fillStyle = NAVY;
  ctx.direction = "ltr";
  ctx.font = `bold 52px "Courier New", monospace`;
  ctx.fillText(d.certificateNo, noX, 1440);
  ctx.fillStyle = GRAY;
  ctx.font = `28px Arial, "Segoe UI", Tahoma, sans-serif`;
  ctx.fillText("aamaq-academy.vercel.app/verify", noX, 1500);
  ctx.direction = "rtl";

  return canvas;
}

function canvasToJpegBytes(canvas: HTMLCanvasElement): Uint8Array {
  const url = canvas.toDataURL("image/jpeg", 0.92);
  const bin = atob(url.split(",")[1]);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const enc = new TextEncoder();

function buildPdf(jpeg: Uint8Array, imgW: number, imgH: number): Uint8Array {
  // صفحة A4 أفقية بالنقاط
  const pw = 842;
  const ph = 595;
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let pos = 0;
  const push = (b: Uint8Array | string) => {
    const u = typeof b === "string" ? enc.encode(b) : b;
    chunks.push(u);
    pos += u.length;
  };
  const obj = (n: number, body: () => void) => {
    offsets[n] = pos;
    push(`${n} 0 obj\n`);
    body();
    push("\nendobj\n");
  };

  push("%PDF-1.4\n%âãÏÓ\n");
  obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  obj(3, () =>
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`
    )
  );
  obj(4, () => {
    push(
      `<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`
    );
    push(jpeg);
    push("\nendstream");
  });
  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
  obj(5, () => {
    push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  const xrefPos = pos;
  push(`xref\n0 6\n0000000000 65535 f \n`);
  for (let i = 1; i <= 5; i++) {
    push(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
  }
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

export function certificatePdfBlob(d: CertificateData): Blob {
  const canvas = renderCertificateCanvas(d);
  const jpeg = canvasToJpegBytes(canvas);
  const pdf = buildPdf(jpeg, canvas.width, canvas.height);
  return new Blob([pdf.buffer as ArrayBuffer], { type: "application/pdf" });
}

export function downloadCertificate(d: CertificateData, fileName?: string) {
  const blob = certificatePdfBlob(d);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName || `شهادة - ${d.traineeName}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
