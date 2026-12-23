// KataGo Cloud service worker. It caches nothing: every page and file still comes from the network, so a new deploy
// shows at once. It exists so the site can be installed as an app (홈 화면에 추가), so "GPU 준비 완료" notifications
// can be shown (Android shows them only through a worker) and open the site when tapped, so the admin's phone gets
// "충전 요청" push notifications (2026-09-30), and so a page opened with no connection says so instead of the
// browser's error page.
const OFFLINE = `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>연결 없음 · KataGo Cloud</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#fafbfd;color:#171a22;
font:16px/1.6 'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box">
<div><h1 style="font-size:22px;margin:0 0 8px">인터넷에 연결되어 있지 않습니다</h1>
<p style="color:#687082;margin:0 0 20px">연결되면 다시 시도하세요. 켜 둔 GPU는 10분 동안 입력이 없으면 스스로 꺼집니다.</p>
<button onclick="location.reload()" style="font:inherit;font-weight:600;border:0;border-radius:999px;padding:10px 22px;background:#2c5cf6;color:#fff">다시 시도</button></div>`;

const ASSET_CACHE = "kgv-assets-v1";
const cacheableAsset = path => (path.includes("/assets/") || path.includes("/icons/"));

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (ev) => ev.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("kgv-assets-") && k !== ASSET_CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
// The analysis screen is served cross-origin isolated (2026-10-05): only such a page may run 내 기기로 분석's engine on
// several CPU cores (WebAssembly threads), about 3x the visits of one core. The static host sends no such headers, so
// they are added here; a browser that does not know "credentialless" (Safari) just stays on one core.
const ISOLATE = { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "credentialless" };
function isolated(res) {   // the page, and the engine's worker script (an isolated page runs only a worker sent so)
  if (!res.ok) return res;
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(ISOLATE)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}
self.addEventListener("fetch", (ev) => {
  const path = new URL(ev.request.url).pathname;
  if (ev.request.destination === "worker" && path.endsWith("/localengine.js")) { ev.respondWith(fetch(ev.request).then(isolated)); return; }
  if (ev.request.method === "GET" && cacheableAsset(path)) {
    ev.respondWith((async () => {
      const cache = await caches.open(ASSET_CACHE);
      const hit = await cache.match(ev.request);
      if (hit) return hit;
      const res = await fetch(ev.request);
      if (res && res.ok && res.type === "basic") cache.put(ev.request, res.clone());
      return res;
    })());
    return;
  }
  if (ev.request.mode !== "navigate") return;   // files, API calls, the GPU connection: untouched
  const analysis = path.endsWith("/analysis.html");
  ev.respondWith(fetch(ev.request).then((res) => analysis ? isolated(res) : res)
    .catch(() => new Response(OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } })));
});
// a push from the server (충전 요청 to the admins): {title, body, url, tag}
self.addEventListener("push", (ev) => {
  let d = {};
  try { d = ev.data ? ev.data.json() : {}; } catch { d = { body: ev.data?.text() }; }
  ev.waitUntil(self.registration.showNotification(d.title || "KataGo Cloud", {
    body: d.body || "", tag: d.tag, renotify: !!d.tag, icon: "icons/icon-light-192.png", badge: "icons/badge-96.png",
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
