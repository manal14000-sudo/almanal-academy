/* Service worker — أكاديمية أعماق: إشعارات + رقم على الأيقونة */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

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
      self.registration.showNotification(d.title || "أكاديمية أعماق", {
        body: d.body || "لديك تنبيه جديد",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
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
