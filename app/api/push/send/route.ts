import { NextResponse } from "next/server";
import webpush from "web-push";

export const runtime = "nodejs";

type Row = {
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  unread: number;
  public_key: string;
  private_key: string;
  subject: string;
};

export async function POST(req: Request) {
  const secret = process.env.NOTIFY_SECRET;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!secret || !base || !anon) {
    return NextResponse.json({ error: "غير مفعّل" }, { status: 503 });
  }
  if (req.headers.get("x-notify-secret") !== secret) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  let b: {
    user_ids?: string[];
    audience?: string;
    title?: string;
    body?: string;
    url?: string;
    tag?: string;
  };
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }
  if (!b.title) return NextResponse.json({ error: "العنوان مطلوب" }, { status: 400 });

  const headers = {
    apikey: anon,
    Authorization: `Bearer ${anon}`,
    "content-type": "application/json",
  };

  const r = await fetch(`${base}/rest/v1/rpc/push_prepare`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      p_secret: secret,
      p_user_ids: b.user_ids?.length ? b.user_ids : null,
      p_audience: b.audience || null,
      p_title: b.title,
      p_body: b.body || "",
      p_url: b.url || "/student",
    }),
    cache: "no-store",
  });
  if (!r.ok) return NextResponse.json({ error: "تعذر التحضير" }, { status: 502 });
  const rows: Row[] = await r.json();
  if (!rows.length) return NextResponse.json({ ok: true, sent: 0 });

  webpush.setVapidDetails(rows[0].subject, rows[0].public_key, rows[0].private_key);

  let sent = 0;
  let failed = 0;
  await Promise.all(
    rows.map(async (row) => {
      try {
        await webpush.sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          JSON.stringify({
            title: b.title,
            body: b.body || "",
            url: b.url || "/student",
            tag: b.tag,
            badgeCount: row.unread,
          }),
          { TTL: 3600 }
        );
        sent++;
      } catch (e) {
        failed++;
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) {
          await fetch(`${base}/rest/v1/rpc/push_remove`, {
            method: "POST",
            headers,
            body: JSON.stringify({ p_secret: secret, p_endpoint: row.endpoint }),
          }).catch(() => {});
        }
      }
    })
  );

  return NextResponse.json({ ok: true, sent, failed });
}
