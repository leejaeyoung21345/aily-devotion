self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {}
  const title = data.title || "오늘의 묵상";
  const body = [data.ref, data.verse].filter(Boolean).join("\n");
  event.waitUntil(
    self.registration.showNotification(title, {
      body: body || "오늘의 말씀이 도착했어요.",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: { url: "/" },
      tag: "daily-devotion"
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ("focus" in c) return c.focus(); }
      return self.clients.openWindow(event.notification.data?.url || "/");
    })
  );
});
