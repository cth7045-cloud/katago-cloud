// 바둑 복기 앱 아이콘 만들기 (2026-12-23 사용자 "아이콘이 똑같으면 아무래도 헷갈리는 거 같아" → 시안 5개 중 "1번으로 적용": 표시한 한 수 —
// 가까이 당긴 나무 판, 리포트의 악수 표시처럼 빨간 테두리를 두른 흑돌). 사용: node review/icons/make.js [점검 그림 자리] → 이 폴더에 PNG 12개.
// 그림을 바꾸면 review/build.sh의 V(아이콘 버전)와 index.html·manifest.json의 ?v= 를 올린다. 다른 시안은 katagovast 저장소 research/review-icon-2026-12-23/.
const { chromium } = require("playwright"), path = require("path");
const WOOD = { light: ["#f3d596", "#e6bd72", "#d6a251", "#6d4a1c", .5], dark: ["#b98c50", "#94692f", "#6f4b1f", "#2f1c08", .6] };
function svg({ dark = false, small = false, zoom = 1 } = {}) {   // small = 탭·위 막대 크기: 줄·테두리를 굵게, 흰 돌이 가장자리에 닿지 않게(흰 화면에서 모서리가 파여 보임), zoom = maskable은 조금 멀리서
  const [a, b, c, line, grain] = WOOD[dark ? "dark" : "light"], X = small ? 350 : 446, D = small ? 424 : 464, r = small ? 204 : 214, sh = dark ? "rgba(18,8,0,.62)" : "rgba(50,28,4,.5)";
  const stone = (k, x, y) => `<circle cx="${x + r * .1}" cy="${y + r * .17}" r="${r * .97}" fill="${sh}" filter="url(#far)"/><circle cx="${x + r * .03}" cy="${y + r * .05}" r="${r}" fill="${sh}" filter="url(#near)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${k})"/>`;
  const far = small ? 26 : 13, ls = [X - 2 * D, X - D, X, X + D, X + 2 * D];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs>
  <radialGradient id="b" cx=".35" cy=".27" r=".8"><stop offset="0" stop-color="#666b76"/><stop offset=".3" stop-color="#30333b"/><stop offset=".72" stop-color="#15161b"/><stop offset="1" stop-color="#08090b"/></radialGradient>
  <radialGradient id="w" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f8f7f4"/><stop offset=".82" stop-color="#dfdcd5"/><stop offset="1" stop-color="#c3bfb5"/></radialGradient>
  <linearGradient id="wood" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0016 .038" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 ${dark ? .16 : .42}  0 0 0 0 ${dark ? .08 : .25}  0 0 0 0 ${dark ? .01 : .06}  1.5 0 0 0 -.62"/></filter>
  <filter id="far" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="26"/></filter><filter id="near" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter><filter id="glow" x="-60%" y="-90%" width="220%" height="280%"><feGaussianBlur stdDeviation="14"/></filter></defs>
  <rect width="1024" height="1024" fill="url(#wood)"/>${small ? "" : `<rect width="1024" height="1024" filter="url(#grain)" opacity="${grain}"/>`}
  <g transform="translate(512 512) scale(${zoom}) translate(-512 -512)"><path d="${ls.map((v) => `M${v} -600V1700M-600 ${v}H1700`).join("")}" stroke="${line}" stroke-width="${far}" opacity=".9"/>
  ${stone("w", X + D, X)}${stone("w", X, X + D)}${stone("b", X, X)}<ellipse cx="${X - r * .34}" cy="${X - r * .44}" rx="${r * .27}" ry="${r * .15}" transform="rotate(-38 ${X - r * .34} ${X - r * .44})" fill="#fff" opacity=".34" filter="url(#glow)"/>
  <circle cx="${X}" cy="${X}" r="${r - 3}" fill="none" stroke="#e8393d" stroke-width="${small ? 66 : 46}"/></g></svg>`;
}
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1024, height: 1024 } }), url = (png) => "data:image/png;base64," + png.toString("base64"), made = [];
  const draw = async (o) => { await p.setViewportSize({ width: 1024, height: 1024 }); await p.setContent(`<body style="margin:0">${svg(o)}</body>`); return url(await p.screenshot()); };
  const save = async (src, size, round, file) => {   // 크게 그린 것을 줄여서: 단계마다 절반씩이라 작은 크기도 또렷함
    const data = await p.evaluate(async ([src, size, round]) => { const im = new Image(); im.src = src; await im.decode(); let c = im, n = 1024;
      const cv = (m) => Object.assign(document.createElement("canvas"), { width: m, height: m });
      while (n > size) { const m = Math.max(size, n / 2), t = cv(m), g = t.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, m, m); c = t; n = m; }
      const o = cv(size), g = o.getContext("2d"); if (round) { g.beginPath(); g.roundRect(0, 0, size, size, size * .225); g.clip(); } g.drawImage(c, 0, 0, size, size); return o.toDataURL("image/png"); }, [src, size, round]);
    require("fs").writeFileSync(path.join(__dirname, file), Buffer.from(data.split(",")[1], "base64")); made.push(data);
  };
  for (const name of ["light", "dark"]) {
    const dark = name === "dark", full = await draw({ dark }), small = await draw({ dark, small: true }), mask = await draw({ dark, zoom: .86 });
    await save(small, 32, true, `icon-${name}-32.png`); await save(small, 96, true, `icon-${name}-96.png`); await save(full, 192, true, `icon-${name}-192.png`); await save(full, 512, true, `icon-${name}-512.png`);
    await save(full, 180, false, `icon-${name}-180.png`); await save(mask, 512, false, `icon-${name}-512-maskable.png`);
  }
  if (process.argv[2]) {   // 점검: 512·180·maskable(원으로 자름)·192·96(위 막대 26px)·32·16
    const row = (i, bg) => `<div style="background:${bg};padding:20px;display:flex;gap:24px;align-items:center"><img src="${made[i + 3]}" width="230"><img src="${made[i + 4]}" width="180" style="border-radius:40px"><img src="${made[i + 5]}" width="230" style="border-radius:50%"><img src="${made[i + 2]}" width="96"><img src="${made[i + 1]}" width="26"><img src="${made[i]}" width="32"><img src="${made[i]}" width="16"></div>`;
    await p.setViewportSize({ width: 1080, height: 540 }); await p.setContent(`<body style="margin:0">${row(0, "#fff")}${row(6, "#1b1d22")}</body>`); await p.waitForTimeout(200); await p.screenshot({ path: process.argv[2] });
  }
  await b.close(); console.log(made.length + " files");
})();
