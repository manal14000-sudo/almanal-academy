import { NextResponse } from "next/server";

export const runtime = "nodejs";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string)
  );

export async function POST(req: Request) {
  const secret = process.env.NOTIFY_SECRET;
  const brevoKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "أكاديمية أعماق";

  if (!secret || !brevoKey || !senderEmail) {
    return NextResponse.json({ error: "غير مفعّل" }, { status: 503 });
  }
  if (req.headers.get("x-notify-secret") !== secret) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  let b: {
    event?: string;
    to?: string;
    name?: string;
    course?: string;
    phone?: string;
  };
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const to = (b.to || "").trim();
  if (!/^\S+@\S+\.\S+$/.test(to)) {
    return NextResponse.json({ error: "بريد غير صالح" }, { status: 400 });
  }

  const name = b.name || "متدربة";
  const course = b.course || "";
  let subject = "تنبيه من أكاديمية أعماق";
  let line = "";
  let link = "https://aamaq-academy.vercel.app/trainer/registrations";

  if (b.event === "receipt") {
    subject = `إيصال ينتظر الاعتماد: ${name}`;
    line = `رفعت ${name} إيصال السداد لدورة «${course}» وينتظر اعتمادك.`;
  } else if (b.event === "registration") {
    subject = `تسجيل جديد: ${name}`;
    line = `سجّلت ${name} في دورة «${course}».`;
  } else if (b.event === "membership") {
    subject = `طلب عضوية جديد: ${name}`;
    line = `وصل طلب عضوية جديد من ${name}${b.phone ? ` (${b.phone})` : ""}.`;
    link = "https://aamaq-academy.vercel.app/trainer/memberships";
  } else {
    return NextResponse.json({ error: "حدث غير معروف" }, { status: 400 });
  }

  const html = `<div dir="rtl" style="font-family:Arial,Tahoma,sans-serif;line-height:1.9;color:#102f4c">
<p style="font-size:16px"><b>${esc(line)}</b></p>
<p><a href="${link}" style="background:#b88739;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none">فتح لوحة المدربة</a></p>
<p style="color:#8a96a5;font-size:12px">يمكنك تغيير بريد التنبيهات أو إيقافها من: الإعدادات ← تنبيهات المدربة.</p>
</div>`;

  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": brevoKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
