// 바둑 복기 사이트의 바둑판 (2026-12-22 새 디자인): goban = 요청 창에서 고른 기보를 한 수씩 다시 놓아 보기, figure = 첫 화면 예시 리포트의 그림.
// 돌·나무 그림은 분석 화면과 같은 assets/(YZY, GPL-3.0 — assets/NOTICE.txt). 분석은 하지 않고 놓은 순서만 보여 준다.
const NS = "http://www.w3.org/2000/svg", CELL = 20, PAD = 14;

// 한 판 {size, setup: [[x, y, "B"|"W"|""]], moves: [[색, x, y] | [색]]} → 0수부터 끝까지의 판 (따낸 돌 뺌)
export function positions({ size, setup = [], moves }) {
  const start = new Uint8Array(size * size);
  for (const [x, y, c] of setup) if (x < size && y < size) start[y * size + x] = c === "B" ? 1 : c === "W" ? 2 : 0;
  const out = [start], next = (p) => {
    const x = p % size, y = (p - x) / size, n = [];
    if (x) n.push(p - 1); if (x < size - 1) n.push(p + 1); if (y) n.push(p - size); if (y < size - 1) n.push(p + size);
    return n;
  };
  const dead = (g, p) => {   // the group at p when it has no liberty, else null
    const c = g[p], seen = new Set([p]), todo = [p];
    while (todo.length) for (const q of next(todo.pop())) {
      if (!g[q]) return null;
      if (g[q] === c && !seen.has(q)) { seen.add(q); todo.push(q); }
    }
    return seen;
  };
  for (const [c, x, y] of moves) {
    const g = out[out.length - 1].slice();
    if (x !== undefined && x < size && y < size) {
      const p = y * size + x, me = c === "B" ? 1 : 2;
      g[p] = me;
      for (const q of next(p)) if (g[q] === 3 - me) { const d = dead(g, q); if (d) for (const s of d) g[s] = 0; }
      const own = dead(g, p); if (own) for (const s of own) g[s] = 0;
    }
    out.push(g);
  }
  return out;
}

const el = (tag, attrs, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.append(e);
  return e;
};

// 줄·화점만 있는 빈 판
const at = (i) => PAD + i * CELL;
function blank(host, size) {
  const W = (size - 1) * CELL + PAD * 2;
  host.replaceChildren();
  const svg = el("svg", { viewBox: `0 0 ${W} ${W}`, role: "img" }, host);
  let d = "";
  for (let i = 1; i < size - 1; i++) d += `M${at(0)} ${at(i)}H${at(size - 1)}M${at(i)} ${at(0)}V${at(size - 1)}`;
  el("path", { d, class: "gb-line" }, svg);
  el("rect", { x: PAD, y: PAD, width: W - PAD * 2, height: W - PAD * 2, class: "gb-edge" }, svg);
  const s = size === 19 ? [3, 9, 15] : size === 13 ? [3, 6, 9] : [2, 4, 6];
  for (const x of s) for (const y of s) if (size === 19 || (x === s[1]) === (y === s[1])) el("circle", { cx: at(x), cy: at(y), r: 1.7, class: "gb-star" }, svg);
  return { svg, shade: el("g", { class: "gb-shade" }, svg), stones: el("g", {}, svg), marks: el("g", {}, svg) };
}
const shadeOf = (x, y, parent) => el("circle", { cx: at(x) + .9, cy: at(y) + 1.3, r: 9.5 }, parent);
const stoneOf = (c, x, y, parent, cls = "") => el("image", { href: c === 1 ? "assets/black0.png" : "assets/white0.png", x: at(x) - 9.7, y: at(y) - 9.7, width: 19.4, height: 19.4, ...(cls ? { class: cls } : {}) }, parent);

// host 안에 판을 그린다. show(n, {drop, num}): n수째 판, 바뀐 돌만 갈아 끼움
export function goban(host, game) {
  const { size, moves } = game, all = positions(game), { svg, shade, stones, marks } = blank(host, size);
  const on = new Array(size * size).fill(null);
  let now = -1;
  function show(n, { drop = false, num = false } = {}) {
    n = Math.max(0, Math.min(moves.length, n));
    const g = all[n];
    for (let p = 0; p < g.length; p++) {
      if ((on[p] ? on[p].c : 0) === g[p]) continue;
      if (on[p]) { on[p].stone.remove(); on[p].sh.remove(); on[p] = null; }
      if (!g[p]) continue;
      const x = p % size, y = Math.floor(p / size);
      on[p] = { c: g[p], sh: shadeOf(x, y, shade), stone: stoneOf(g[p], x, y, stones, drop && n === now + 1 ? "gb-drop" : "") };
    }
    marks.replaceChildren();
    const m = n ? moves[n - 1] : null;
    if (m && m[1] !== undefined && g[m[2] * size + m[1]]) {
      const x = at(m[1]), y = at(m[2]), on = m[0] === "B" ? "on-b" : "on-w";
      if (num) el("text", { x, y: y + 3.1, class: `gb-num ${on}` }, marks).textContent = n;
      else el("circle", { cx: x, cy: y, r: 4.2, class: `gb-last ${on}` }, marks);
    }
    now = n;
    svg.setAttribute("aria-label", n ? `${n}수째 국면` : "빈 판");
    return n;
  }
  return { show, get now() { return now; }, total: moves.length };
}

// 복기 리포트의 그림 한 장 (분석 화면 rvBoard·rvItemsSvg와 같은 규칙): 국면 위에 수순을 놓고 기호·화살표를 얹는다. 그림이므로 따낸 돌도 그대로 둔다.
// show({grid, line: [{c, x, y, no, ring}], items, crop: [x0, x1, y0, y1], label}, {step: 한 수씩 놓는 간격(ms), zoom: 부드럽게 당기기, done})
const INK = { red: "#e5484d", blue: "#2c5cf6", green: "#1f9d55" };
export function figure(host, size) {
  const { svg, shade, stones, marks } = blank(host, size), on = new Map();
  let box = [0, 0, (size - 1) * CELL + PAD * 2], timer = 0, raf = 0;
  const view = (b) => { box = b; svg.setAttribute("viewBox", `${b[0].toFixed(2)} ${b[1].toFixed(2)} ${b[2].toFixed(2)} ${b[2].toFixed(2)}`); };
  const stop = () => { clearTimeout(timer); cancelAnimationFrame(raf); timer = raf = 0; };
  const put = (c, x, y, cls) => { const p = y * size + x; on.set(p, { c, sh: shadeOf(x, y, shade), stone: stoneOf(c, x, y, stones, cls) }); };
  const mark = (it) => {
    const col = INK[it.c] || (it.p && on.get(it.p[1] * size + it.p[0])?.c === 1 ? "#fff" : "#171a22");
    const line = (d, w, extra = {}) => el("path", { d, fill: "none", stroke: col, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...extra }, marks);
    const halo = (d, w) => line(d, w + 2, { stroke: "#fff", opacity: .85 });
    if (it.k === "dim") el("circle", { cx: at(it.p[0]), cy: at(it.p[1]), r: 10.4, class: "gb-dim" }, marks);
    else if (it.k === "tr") { const x = at(it.p[0]), y = at(it.p[1]), r = 6; line(`M${x} ${y - r}L${x - r * .866} ${y + r / 2}L${x + r * .866} ${y + r / 2}Z`, 1.8); }
    else if (it.k === "sq") { const x = at(it.p[0]), y = at(it.p[1]), r = 4; line(`M${x - r} ${y - r}H${x + r}V${y + r}H${x - r}Z`, 1.8); }
    else if (it.k === "pen") { const d = "M" + it.pts.map(([x, y]) => `${at(x).toFixed(1)} ${at(y).toFixed(1)}`).join("L"); halo(d, 2.4); line(d, 2.4); }
    else if (it.k === "ar") {
      const [ax, ay, bx, by] = [...it.a, ...it.b].map(at), l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l, h = Math.min(11, l / 2), w = h / 2;
      const hx = bx - ux * (h + 2), hy = by - uy * (h + 2), d = `M${ax + ux * 2.4} ${ay + uy * 2.4}L${hx + ux * 2} ${hy + uy * 2}`;
      const head = `M${bx - ux * 2} ${by - uy * 2}L${hx - uy * w} ${hy + ux * w}L${hx + uy * w} ${hy - ux * w}Z`;
      halo(d, 2.4); halo(head, 0); line(d, 2.4); line(head, .8, { fill: col });
    }
  };
  function show({ grid, line = [], items = [], crop = [0, size - 1, 0, size - 1], label = "" }, { step = 0, zoom = false, done } = {}) {
    stop(); marks.replaceChildren();
    for (const [p, s] of on) if (s.c !== grid[p] || s.no) { s.stone.remove(); s.sh.remove(); on.delete(p); }   // 수순으로 놓은 돌은 번호가 다시 붙으므로 새로
    for (let p = 0; p < grid.length; p++) if (grid[p] && !on.has(p)) put(grid[p], p % size, Math.floor(p / size));
    const [x0, x1, y0, y1] = crop, to = [at(x0) - PAD, at(y0) - PAD, (x1 - x0) * CELL + PAD * 2], from = box;
    const cut = () => { for (const [p, s] of on) { const x = p % size, y = Math.floor(p / size), off = x < x0 || x > x1 || y < y0 || y > y1; s.stone.classList.toggle("gb-off", off); s.sh.classList.toggle("gb-off", off); } };
    if (zoom && to.some((v, i) => v !== from[i])) {
      const t0 = performance.now(), go = (t) => {
        const k = Math.min(1, Math.max(0, (t - t0) / 380)), e = 1 - (1 - k) ** 3;
        view(from.map((v, i) => v + (to[i] - v) * e));
        if (k < 1) raf = requestAnimationFrame(go);
      };
      raf = requestAnimationFrame(go);
    } else view(to);
    cut();
    svg.setAttribute("aria-label", label);
    let i = 0;
    const next = () => {
      const m = line[i++]; if (!m) { items.forEach(mark); done?.(); return false; }
      put(m.c, m.x, m.y, step ? "gb-drop" : ""); on.get(m.y * size + m.x).no = true;
      if (m.ring) el("circle", { cx: at(m.x), cy: at(m.y), r: 11.4, class: `gb-ring ${m.ring}` }, marks);
      if (m.no) el("text", { x: at(m.x), y: at(m.y) + (m.no > 99 ? 2.8 : 3.6), class: `gb-num ${m.c === 1 ? "on-b" : "on-w"}${m.no > 99 ? " s3" : ""}` }, marks).textContent = m.no;
      return true;
    };
    if (!step) while (next());
    else { const tick = () => { if (next()) timer = setTimeout(tick, step); }; timer = setTimeout(tick, zoom ? 300 : step); }
  }
  return { show, stop };
}

// 판 아래 막대: ‹ 수 › (범위 막대는 화살표 키로도 움직임)
export function scrubber(box, total, onMove) {
  const range = box.querySelector("input"), [prev, next] = box.querySelectorAll("button");
  range.max = total;
  const paint = (n) => { range.value = n; box.style.setProperty("--p", total ? n / total : 0); prev.disabled = n <= 0; next.disabled = n >= total; };
  range.oninput = () => onMove(Number(range.value));
  prev.onclick = () => onMove(Number(range.value) - 1);
  next.onclick = () => onMove(Number(range.value) + 1);
  return paint;
}
