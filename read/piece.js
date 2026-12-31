// AI 정석·AI 포석 글 한 편을 그리는 코드(2026-12-29). 본문(doc)은 파는 글이라 공개 파일에 두지 않고 DB read_pieces에서 받는다.
// doc = { small, title, lead, cover, sections: [{ id, part, toc, who, find, html }], figs: { id: 그림 } }. part = 큰 묶음의 이름(그 묶음이 시작하는 구역에만).
// 번호(2026-12-31): 글에 적지 않고 글의 차례대로 저절로 매김 — 정석마다 1, 2, 3 …, 그 자리에서 달리 둔 수는 그 뒤에 1-1, 1-2 ….
// 그림 = { z 놓인 돌, s 수순(흑 대문자·백 소문자, '--' 쉼), w·h 보이는 줄 수, from 이 수부터 1로 셈(앞의 돌은 번호 없이), tri·sq 세모·네모를 그릴 돌,
//          marks [[자리, 글자]], nav ‹ ›로 넘겨 보기, plain 번호 없이, live 따낸 돌 들어냄 }. 자리는 'dd'처럼 왼쪽 위부터 가로·세로.
window.kcPiece = (() => {
  const A = "abcdefghijklmnopqrs", KIND = { ok: "정석", fine: "둘 만한 수", odd: "변칙수", trick: "꼼수", bad: "악수" };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const list = (t) => (t || "").split(" ").filter(Boolean), own = (m) => m[0] < "a", same = (m) => m.toLowerCase();
  const xy = (m) => [A.indexOf(m[0].toLowerCase()), A.indexOf(m[1].toLowerCase())];
  const C = 30, P = 22;   // 한 칸, 가장자리

  // 수순대로 놓으며 활로가 없어진 상대 돌을 들어냄: 들어낸 돌의 차례 번호 모음
  function dead(ms) {
    const g = {}, out = new Set();
    const nb = (k) => { const [x, y] = k.split(",").map(Number); return [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < 19 && b < 19).map(String); };
    ms.forEach((m, n) => {
      if (m === "--") return;
      const b = own(m), k = String(xy(m));
      g[k] = { b, n };
      for (const q of nb(k)) if (g[q] && g[q].b !== b) {
        const seen = new Set([q]), go = [q]; let lib = 0;
        while (go.length) for (const r of nb(go.pop())) { if (!g[r]) lib++; else if (g[r].b !== b && !seen.has(r)) { seen.add(r); go.push(r); } }
        if (!lib) for (const r of seen) { out.add(g[r].n); delete g[r]; }
      }
    });
    return out;
  }
  // o.n = 이 수까지만(마지막 수에 표시, 따낸 돌 들어냄, 글자 없이)
  function board(f, o = {}) {
    const w = Math.min(19, f.w || 10), h = Math.min(19, f.h || 8), E = w > 18, z = list(f.z), s = list(f.s), step = o.n !== undefined, N = step ? o.n : s.length;
    const W = P + (w - 1) * C + (E ? P : 16), H = P + (h - 1) * C + (h > 18 ? P : 16), W1 = E ? W - P : W, H1 = h > 18 ? H - P : H, X = (i) => P + i * C;
    let t = "";
    for (let i = 0; i < w; i++) t += `<path d="M${X(i)} ${P}V${H1}" stroke="#3a2910" stroke-width="${i && i < 18 ? 1 : 2.2}"/>`;
    for (let j = 0; j < h; j++) t += `<path d="M${P} ${X(j)}H${W1}" stroke="#3a2910" stroke-width="${j && j < 18 ? 1 : 2.2}"/>`;
    for (const i of [3, 9, 15]) for (const j of [3, 9, 15]) if (i < w && j < h) t += `<circle cx="${X(i)}" cy="${X(j)}" r="3" fill="#3a2910"/>`;
    const tri = list(f.tri), sq = list(f.sq), from = f.from || 1;
    const all = [...z.map((m) => [m, 0]), ...s.slice(0, N).map((m, i) => [m, i + 1])];
    const gone = f.live || step || N < s.length ? dead(all.map((a) => a[0])) : new Set();
    all.forEach(([m, k], i) => {
      if (gone.has(i) || m === "--") return;
      const [x, y] = xy(m); if (x < 0 || y < 0 || x >= w || y >= h) return;
      const b = own(m), n = f.plain || k < from ? 0 : k - from + 1, hot = step && k && k === N, c = b ? 'fill="#fff" stroke="#fff"' : 'fill="none" stroke="#1b1a18"';
      t += `<g><circle cx="${X(x)}" cy="${X(y)}" r="13.8" fill="${b ? "#1b1a18" : "#f8f6f0"}" stroke="${b ? "#1b1a18" : "#6b6152"}" stroke-width=".8"/>`
        + (hot ? `<circle cx="${X(x)}" cy="${X(y)}" r="${n ? 12.2 : 6}" fill="none" stroke="#e07a1c" stroke-width="2.6"/>` : "")
        + (n ? `<text x="${X(x)}" y="${X(y) + 5}" text-anchor="middle" font-size="${n > 9 ? 13 : 14.5}" font-weight="600" fill="${b ? "#fff" : "#1b1a18"}">${n}</text>`
          : sq.includes(m) ? `<rect x="${X(x) - 5}" y="${X(y) - 5}" width="10" height="10" ${c} stroke-width="1.8"/>`
          : tri.includes(m) ? `<path d="M${X(x)} ${X(y) - 7}l6.4 11.2h-12.8z" ${c} stroke-width="1.8" stroke-linejoin="round"/>` : "") + "</g>";
    });
    if (!step || o.marks) for (const [m, l] of f.marks || []) {
      const [x, y] = xy(m); if (x >= w || y >= h) continue;
      t += `<g><circle cx="${X(x)}" cy="${X(y)}" r="11" fill="#e3b96f"/><text x="${X(x)}" y="${X(y) + 5}" text-anchor="middle" font-size="14.5" font-weight="600" fill="#17130d">${esc(l)}</text></g>`;
    }
    return `<svg class="go" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.t || "귀 그림")}">${t}</svg>`;
  }
  // 그림에서 누른 자리 → 'dd' (판 밖이면 null)
  function spot(svg, ev) {
    const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, k = v.width / r.width;
    const x = Math.round(((ev.clientX - r.left) * k - P) / C), y = Math.round(((ev.clientY - r.top) * k - P) / C);
    return x < 0 || y < 0 || P + x * C > v.width || P + y * C > v.height ? null : A[x] + A[y];
  }

  // 본문에 둘 수 있는 태그·속성만 남김: 저장할 때와 그릴 때 모두 거친다
  const TAG = new Set("h2 h3 p b i em a ul ol li figure figcaption div table thead tbody tr th td dl dt dd span strong article".split(" "));
  const CLASS = new Set("r v sub two s n h d fk find st stick m ok fine odd trick bad".split(" "));
  const DROP = new Set("script style iframe object embed template svg math noscript textarea select button input".split(" "));
  function clean(html) {
    const root = new DOMParser().parseFromString(`<body>${html}`, "text/html").body;
    const walk = (el) => {
      for (const c of [...el.childNodes]) {
        if (c.nodeType === 3) { if (c.data.includes("\u00a0")) c.data = c.data.replace(/\u00a0/g, " "); continue; }
        if (c.nodeType !== 1 || DROP.has(c.localName)) { c.remove(); continue; }
        walk(c);
        const keep = TAG.has(c.localName) && !(c.localName === "span" && !c.closest(".h"));
        if (!keep) { c.replaceWith(...c.childNodes); continue; }
        for (const { name, value } of [...c.attributes]) {
          if (name === "class") { const k = value.split(/\s+/).filter((x) => CLASS.has(x)).join(" "); k ? c.setAttribute("class", k) : c.removeAttribute("class"); continue; }
          const ok = name === "id" || name === "data-f" || name === "data-st" ? /^[\w-]{1,40}$/.test(value) : name === "href" ? /^#[\w-]{1,40}$/.test(value)
            : name === "data-k" ? /^\d{1,3}$/.test(value) : name === "data-who" ? value.length <= 40
            : name === "style" ? /^(\s*(--x|--a|--z|--lab|margin|margin-top|margin-bottom|max-width)\s*:\s*[\d.\s]*(em|px|%)?\s*;?)+$/.test(value) : false;
          if (!ok) c.removeAttribute(name);
        }
        if (c.localName === "a" && !c.hasAttribute("href")) c.replaceWith(...c.childNodes);
      }
    };
    walk(root); root.normalize();
    return root.innerHTML;
  }

  // 정석이 나올 때마다 새 번호, 그 뒤에 오는 변화는 그 번호에 이어서(둘 만한 수 → 변칙수 → 꼼수 → 악수 차례는 글의 차례가 지킴)
  function nums(arts) {
    let n = 0, m = 0; const o = {};
    for (const a of arts) o[a.id] = a.kind === "ok" ? (m = 0, String(++n)) : `${n || (n = 1)}-${++m}`;
    return o;
  }
  const tail = (n) => n.includes("-") ? `(${n})` : `(${n}번)`;   // 글 속에서 다른 변화를 가리킬 때 이름 뒤에
  const range = (l) => { const k = l.filter((x) => x && !x.includes("-")); return !k.length ? "" : k.length > 1 ? `${k[0]}~${k[k.length - 1]}` : k[0]; };
  const jn = (n) => n ? `<b class="jn">${n}</b>` : "";
  // 종류로 찾기: 토막(article)의 종류와, 구역 하나로 다루는 수(find)를 글의 차례대로
  function finds(sections, no = {}) {   // sections = [{ id, who, find: { k, n }, arts: [{ id, name, kind, who }] }]
    const all = [];
    for (const s of sections) {
      if (s.find?.k) all.push([s.find.k, s.id, s.find.n]);
      for (const a of s.arts) all.push([a.kind, a.id, a.name]);
    }
    return Object.keys(KIND).map((k) => [k, all.filter((x) => x[0] === k)]).filter(([, l]) => l.length)
      .map(([k, l]) => `<dt class="${k}">${KIND[k]}</dt><dd>${l.map(([, id, n]) => `<a href="#${esc(id)}">${jn(no[id])}${esc(n)}</a>`).join("")}</dd>`).join("");
  }
  // 차례: 큰 묶음(part) → 정석 → 그 자리에서 달리 둔 수. 변화가 없는 구역은 번호 없이 이름만. part를 안 쓴 글은 예전처럼 구역 이름만 한 줄로
  function toc(sections, no) {
    if (!sections.some((s) => s.part)) return sections.filter((s) => s.toc).map((s) => `<a href="#${esc(s.id)}">${esc(s.toc)}</a>`).join("");
    const G = [];
    for (const s of sections) {
      const top = s.part || !G.length; if (top) G.push({ id: s.id, name: s.part || s.toc, l: [], n: [] });
      const g = G[G.length - 1];
      if (!s.arts.length && (s.toc || s.h)) g.l.push(`<a href="#${esc(s.id)}" class="rd">${esc(top && s.toc === g.name ? s.h || s.toc : s.toc || s.h)}</a>`);
      for (const a of s.arts) {
        const n = no[a.id], ok = a.kind === "ok", who = a.who || s.who; g.n.push(n);
        g.l.push(`<a href="#${esc(a.id)}"${ok ? ' class="jm"' : ""}>${jn(n)}<span>${esc(a.name)}${ok ? (who ? `<small>${esc(who)}</small>` : "") : `<em class="${a.kind}">${KIND[a.kind]}</em>`}</span></a>`);
      }
    }
    const wide = window.innerWidth > 720;   // 폰에서는 묶음을 접어 두고 눌러서 폄
    return G.map((g) => g.n.length ? `<details${wide ? " open" : ""}><summary>${esc(g.name)}<span>${range(g.n)}</span></summary>${g.l.join("")}</details>` : `<a class="solo" href="#${esc(g.id)}">${esc(g.name)}</a>`).join("");
  }
  const lone = (t) => t.length === 1 && "가나다라마바사아자차카타파하·".includes(t);   // 갈림길 표의 글자(가·나·다)인지, 누가 둘 차례인지 적은 말인지
  const artOf = (el) => {
    const h = el.querySelector("h3"), i = h?.querySelector("i")?.textContent.trim() || "", em = h?.querySelector("em");
    const name = [...(h?.childNodes || [])].filter((n) => n !== em && n.localName !== "i").map((n) => n.textContent).join("").trim();
    return { id: el.id, name, kind: em?.className || "ok", letter: lone(i) ? i : "", who: el.dataset.who || (i && !lone(i) ? i : "") };
  };

  function render(doc, root) {
    root.classList.add("piece");
    root.innerHTML = `<header class="cover"><div class="in"><div><small>${esc(doc.small)}</small><h1>${esc(doc.title)}</h1><p>${esc(doc.lead)}</p></div><div data-f="${esc(doc.cover)}"></div></div></header>
      <main><div class="in"><nav class="toc" aria-label="차례"></nav></div>
      ${doc.sections.map((s) => `<section id="${esc(s.id)}"><div class="in">${clean(s.html)}</div></section>`).join("")}</main>`;
    const secs = [...root.querySelectorAll("section")];
    const S = doc.sections.map((s, i) => ({ ...s, h: secs[i].querySelector("h2")?.textContent, arts: [...secs[i].querySelectorAll("article")].map(artOf) })), no = nums(S.flatMap((s) => s.arts));
    const nav0 = root.querySelector(".toc"); nav0.innerHTML = toc(S, no); if (S.some((s) => s.part)) nav0.classList.add("num");
    for (const d of root.querySelectorAll("dl.find")) d.innerHTML = finds(S, no);
    S.forEach((s, i) => {   // 묶음의 이름, 변화 제목 앞의 번호와 그 아래 '몇째 수, 누가'
      if (s.part) { let j = i + 1; while (j < S.length && !S[j].part) j++; const r = range(S.slice(i, j).flatMap((x) => x.arts.map((a) => no[a.id]))); if (r) secs[i].querySelector("h2")?.insertAdjacentHTML("beforebegin", `<p class="part">${esc(s.part)}<span>${r}</span></p>`); }
      for (const a of s.arts) {
        const e = secs[i].querySelector(`article[id="${a.id}"]`), h = e.querySelector("h3"), at = [a.who || s.who, a.letter && `갈림길 그림의 ${a.letter}`].filter(Boolean).join(" · ");
        h.querySelector("i")?.remove(); h.insertAdjacentHTML("afterbegin", jn(no[a.id])); if (a.kind === "ok") e.classList.add("jm");
        if (at) h.insertAdjacentHTML("afterend", `<p class="at">${esc(at)}</p>`);
      }
    });
    for (const a of root.querySelectorAll('a[href^="#"]')) if (!root.querySelector(`[id="${a.getAttribute("href").slice(1)}"]`)) a.replaceWith(...a.childNodes);   // 없어진 곳을 가리키는 연결은 글자만
    for (const a of root.querySelectorAll('section a[href^="#"]')) {   // 표에서는 이름 앞에, 글에서는 이름 뒤에 번호
      const n = no[a.getAttribute("href").slice(1)]; if (!n || a.closest(".find")) continue;
      a.closest(".fk") ? a.insertAdjacentHTML("afterbegin", jn(n)) : a.append(tail(n));
    }
    // ▲로처럼 표시와 조사가 줄 끝에서 갈라지지 않게
    const w = document.createTreeWalker(root.querySelector("main"), NodeFilter.SHOW_TEXT), ts = [];
    while (w.nextNode()) if (/[▲△■□]/.test(w.currentNode.data)) ts.push(w.currentNode);
    for (const t of ts) { const s = document.createElement("template"); s.innerHTML = esc(t.data).replace(/(?:흑|백)?[▲△■□][가-힣]*/g, (m) => `<span class="nb">${m}</span>`); t.replaceWith(s.content); }
    const F = doc.figs, nav = (box) => {
      const n = document.createElement("div"); n.className = "nav";
      n.innerHTML = '<button type="button" aria-label="앞 수">‹</button><span></span><button type="button" aria-label="다음 수">›</button>';
      box.after(n); return [n.children[0], n.children[1], n.children[2]];
    };
    for (const e of root.querySelectorAll("[data-f]")) {
      const f = F[e.dataset.f]; if (!f) continue;
      e.innerHTML = board(f);
      if (!f.nav) continue;   // 변화도를 한 수씩: ‹ ›로 앞뒤, 처음에는 끝까지 놓인 그림
      const from = f.from || 1, ks = list(f.s).map((m, i) => [m, i + 1]).filter(([m, k]) => m !== "--" && k >= from).map((x) => x[1]), [p, t, q] = nav(e); let at;
      const go = (i) => {
        at = i; e.innerHTML = i === ks.length ? board(f) : board(f, { n: i ? ks[i - 1] : from - 1 });
        t.textContent = i === ks.length ? "변화도" : i ? `${ks[i - 1] - from + 1}수` : "시작"; p.disabled = !i; q.disabled = i === ks.length;
      };
      p.onclick = () => go(at - 1); q.onclick = () => go(at + 1); go(ks.length);
    }
    for (const ol of root.querySelectorAll("ol[data-st]")) {   // 한 수씩: 목록의 수를 누르거나 ‹ ›로 그 수까지 놓아 봄
      const f = F[ol.dataset.st], box = root.querySelector(`[data-f="${ol.dataset.st}"]`); if (!f || !box) continue;
      const li = [...ol.children], s = list(f.s), ks = li.map((l, i) => +(l.dataset.k || i + 1)), from = f.from || 1, [p, t, q] = nav(box); let at;
      li.forEach((l, i) => {
        const b = document.createElement("button"), k = document.createElement("span"), d = document.createElement("div"); b.type = "button";
        k.textContent = ks[i] - from + 1; k.className = own(s[ks[i] - 1] || "a") ? "k" : ""; d.append(...l.childNodes); b.append(k, d); l.append(b);
        b.onclick = (e) => { if (!e.target.closest("a")) go(i); };
      });
      const go = (i) => {
        at = i; box.innerHTML = i < 0 ? board(f) : board(f, { n: ks[i] }); li.forEach((l, j) => l.firstChild.classList.toggle("on", j === i));
        t.textContent = i < 0 ? "한 수씩 보기" : `${ks[i] - from + 1}수`; p.disabled = i < 0; q.disabled = i === ks.length - 1;
      };
      p.onclick = () => go(at - 1); q.onclick = () => go(at + 1); go(-1);
    }
    root.onclick = (ev) => {   // 글 안의 연결: 주소를 바꾸지 않고 그 자리로
      const a = ev.target.closest('a[href^="#"]'); if (!a) return;
      ev.preventDefault(); root.querySelector(`[id="${a.getAttribute("href").slice(1)}"]`)?.scrollIntoView({ block: "start" });
    };
  }
  return { board, clean, dead, esc, finds, toc, nums, tail, artOf, KIND, list, lone, own, same, render, spot, xy };
})();
