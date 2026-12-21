// 바둑 복기 service worker (2026-12-21): 아무것도 저장하지 않는다 — 홈 화면에 추가(앱 설치)를 위해서만 있다.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (ev) => ev.waitUntil(self.clients.claim()));
