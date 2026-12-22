/* Service worker — أعماق: إشعارات + رقم على الأيقونة */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

/* يجعل المتصفح يعامل أعماق كتطبيق قابل للتثبيت: الصفحات تُجلب من الشبكة دائمًا،
   وإذا انقطع الاتصال تظهر رسالة بسيطة بدل صفحة الخطأ */
const OFFLINE_HTML =
  '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>أعماق</title>' +
  '<body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#edf4f2;color:#1d3540;font-family:Tahoma,Arial,sans-serif;text-align:center">' +
  '<div><h1 style="font-size:22px">لا يوجد اتصال بالإنترنت</h1><p>تأكد من الاتصال ثم أعد المحاولة.</p>' +
  '<button onclick="location.reload()" style="padding:10px 22px;border:0;border-radius:999px;background:#e3c27e;color:#1d3540;font-weight:700">إعادة المحاولة</button></div></body></html>';

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } })
    )
  );
});

async function setBadge(n) {
  try {
    const c = Number(n);
    if ("setAppBadge" in self.navigator) {
      if (Number.isFinite(c) && c > 0) await self.navigator.setAppBadge(c);
      else if ("clearAppBadge" in self.navigator) await self.navigator.clearAppBadge();
    }
  } catch (e) {}
}

self.addEventListener("push", (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch (e) {
    d = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(d.title || "أعماق", {
        body: d.body || "لديك تنبيه جديد",
        icon: "/icons/icon-192-v2.png",
        badge: "/icons/icon-192-v2.png",
        dir: "rtl",
        lang: "ar",
        tag: d.tag || undefined,
        data: { url: d.url || "/student" },
      }),
      setBadge(d.badgeCount || 1),
    ])
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/student";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ("focus" in c) {
          c.navigate(url);
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "clear-badge") event.waitUntil(setBadge(0));
});
