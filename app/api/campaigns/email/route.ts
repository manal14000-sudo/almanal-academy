import { NextResponse } from "next/server";

export const runtime = "nodejs";

const SITE = "https://aamaq-academy.vercel.app";

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function toHtml(text: string, unsubUrl: string, courseMode: boolean) {
  const body = esc(text)
    .replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" style="color:#9d6d2a">$1</a>'
    )
    .replace(/\n/g, "<br>");
  return `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.9;color:#102f4c;max-width:560px;margin:auto;padding:16px">${body}
<hr style="border:none;border-top:1px solid #eadfce;margin:24px 0 12px">
<p style="font-size:12px;color:#8a96a5">${
    courseMode
      ? "وصلتك هذه الرسالة لأنك مسجّلة في أحد برامج أكاديمية أعماق."
      : `وصلتك هذه الرسالة لأنك وافقتِ على استقبال برامجنا وعروضنا. 
<a href="${unsubUrl}" style="color:#9d6d2a">إيقاف استقبال الرسائل</a>`
  }</p></div>`;
}

export async function POST(req: Request) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const brevoKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "أكاديمية أعماق";

  if (!base || !anon) {
    return NextResponse.json({ error: "إعدادات الموقع ناقصة." }, { status: 500 });
  }
  if (!brevoKey || !senderEmail) {
    return NextResponse.json(
      {
        error:
          "خدمة البريد غير مفعّلة بعد (BREVO_API_KEY و BREVO_SENDER_EMAIL في إعدادات Vercel).",
      },
      { status: 503 }
    );
  }

  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  const headers = { apikey: anon, Authorization: `Bearer ${token}` };

  const userRes = await fetch(`${base}/auth/v1/user`, { headers, cache: "no-store" });
  if (!userRes.ok) return NextResponse.json({ error: "انتهت الجلسة." }, { status: 401 });
  const user = await userRes.json();

  const meRes = await fetch(
    `${base}/rest/v1/profiles?id=eq.${user.id}&select=role&limit=1`,
    { headers, cache: "no-store" }
  );
  const me = meRes.ok ? await meRes.json() : [];
  if (me[0]?.role !== "admin") {
    return NextResponse.json({ error: "غير مصرح." }, { status: 403 });
  }

  const { subject, message, ids, test, courseMode } = (await req.json()) as {
    courseMode?: boolean;
    subject?: string;
    message?: string;
    ids?: string[];
    test?: boolean;
  };
  if (!subject?.trim() || !message?.trim()) {
    return NextResponse.json({ error: "اكتبي العنوان والنص." }, { status: 400 });
  }

  if (courseMode && !test && !ids?.length) {
    return NextResponse.json({ error: "حددي المستلمات أولًا." }, { status: 400 });
  }

  // المستلمات: فقط من وافقت، ومن الأسماء المحددة في الفلاتر
  const pRes = await fetch(
    `${base}/rest/v1/profiles?role=eq.trainee${courseMode ? "" : "&marketing_consent=eq.true"}&email=not.is.null&select=id,full_name,first_name,email,unsubscribe_token`,
    { headers, cache: "no-store" }
  );
  if (!pRes.ok) return NextResponse.json({ error: "تعذر تحميل المستلمات." }, { status: 500 });
  type P = {
    id: string;
    full_name: string | null;
    first_name: string | null;
    email: string;
    unsubscribe_token: string;
  };
  let recipients: P[] = await pRes.json();
  if (ids?.length) {
    const set = new Set(ids);
    recipients = recipients.filter((p) => set.has(p.id));
  }
  if (test) {
    recipients = [
      {
        id: user.id,
        full_name: "تجربة",
        first_name: "تجربة",
        email: user.email,
        unsubscribe_token: "test",
      },
    ];
  }
  if (recipients.length > 300) {
    return NextResponse.json({ error: "الحد الأقصى 300 مستلمة في المرة." }, { status: 400 });
  }

  let sent = 0;
  const failed: string[] = [];
  for (const p of recipients) {
    const name = p.first_name || (p.full_name || "").trim().split(/\s+/)[0] || "";
    const text = message.replace(/\{الاسم\}/g, name);
    const unsub = `${SITE}/unsubscribe?t=${p.unsubscribe_token}`;
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": brevoKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: p.email, name: p.full_name || undefined }],
        subject: subject.trim(),
        htmlContent: toHtml(text, unsub, !!courseMode),
        ...(courseMode ? {} : { headers: { "List-Unsubscribe": `<${unsub}>` } }),
      }),
    });
    if (r.ok) sent++;
    else failed.push(p.email);
  }

  return NextResponse.json({ sent, failed: failed.length, total: recipients.length });
}
