// 바둑 복기 service worker (2026-12-21, 2026-12-23 푸시 알림 추가):
// 캐시는 쓰지 않고, 앱 설치(홈 화면에 추가)와 복기 요청·완료·반려 푸시 알림을 처리한다.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (ev) => ev.waitUntil(self.clients.claim()));
self.addEventListener("push", (ev) => {
  let d = {};
  try { d = ev.data ? ev.data.json() : {}; } catch { d = { body: ev.data?.text() }; }
  ev.waitUntil(self.registration.showNotification(d.title || "바둑 복기", {
    body: d.body || "", tag: d.tag, renotify: !!d.tag,
    icon: "icons/icon-light-192.png?v=3", badge: "icons/icon-light-96.png?v=3",
    data: { url: d.url || "./", exact: true },
  }));
});
self.addEventListener("notificationclick", (ev) => {
  ev.notification.close();
  const url = new URL(ev.notification.data?.url || "./", self.registration.scope).href;
  const target = new URL(url);
  ev.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const home = pages.find((c) => { const u = new URL(c.url); return u.origin === target.origin && u.pathname === target.pathname; })
      || (ev.notification.data?.exact ? null : pages[0]);
    if (home) { await home.focus(); if (ev.notification.data?.exact && home.url !== url) await home.navigate(url).catch(() => {}); return; }
    await self.clients.openWindow(url);
  })());
});
