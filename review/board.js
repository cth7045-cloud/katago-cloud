// 바둑 복기 사이트의 바둑판 (2026-12-22 새 디자인): 첫 화면 예시 대국과 요청 창의 고른 기보를 한 수씩 다시 놓아 본다.
// 돌·나무 그림은 분석 화면과 같은 assets/(YZY, GPL-3.0 — assets/NOTICE.txt). 분석은 하지 않고 놓은 순서만 보여 준다.
const NS = "http://www.w3.org/2000/svg", CELL = 20, PAD = 14;
const LETTERS = "ABCDEFGHJKLMNOPQRST";
export const pointName = (x, y, size) => LETTERS[x] + (size - y);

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

// host 안에 판을 그린다. show(n, {drop, ring, num}): n수째 판, 바뀐 돌만 갈아 끼움
export function goban(host, game) {
  const { size, moves } = game, all = positions(game), W = (size - 1) * CELL + PAD * 2, at = (i) => PAD + i * CELL;
  host.replaceChildren();
  const svg = el("svg", { viewBox: `0 0 ${W} ${W}`, role: "img" }, host);
  let d = "";
  for (let i = 1; i < size - 1; i++) d += `M${at(0)} ${at(i)}H${at(size - 1)}M${at(i)} ${at(0)}V${at(size - 1)}`;
  el("path", { d, class: "gb-line" }, svg);
  el("rect", { x: PAD, y: PAD, width: W - PAD * 2, height: W - PAD * 2, class: "gb-edge" }, svg);
  const s = size === 19 ? [3, 9, 15] : size === 13 ? [3, 6, 9] : [2, 4, 6];
  for (const x of s) for (const y of s) if (size === 19 || (x === s[1]) === (y === s[1])) el("circle", { cx: at(x), cy: at(y), r: 1.7, class: "gb-star" }, svg);
  const shade = el("g", { class: "gb-shade" }, svg), stones = el("g", {}, svg), marks = el("g", {}, svg);
  const on = new Array(size * size).fill(null);
  let now = -1;
  function show(n, { drop = false, ring = "", num = false } = {}) {
    n = Math.max(0, Math.min(moves.length, n));
    const g = all[n];
    for (let p = 0; p < g.length; p++) {
      if ((on[p] ? on[p].c : 0) === g[p]) continue;
      if (on[p]) { on[p].stone.remove(); on[p].sh.remove(); on[p] = null; }
      if (!g[p]) continue;
      const x = at(p % size), y = at(Math.floor(p / size));
      on[p] = { c: g[p], sh: el("circle", { cx: x + .9, cy: y + 1.3, r: 9.5 }, shade),
                stone: el("image", { href: g[p] === 1 ? "assets/black0.png" : "assets/white0.png", x: x - 9.7, y: y - 9.7, width: 19.4, height: 19.4, ...(drop && n === now + 1 ? { class: "gb-drop" } : {}) }, stones) };
    }
    marks.replaceChildren();
    const m = n ? moves[n - 1] : null;
    if (m && m[1] !== undefined && g[m[2] * size + m[1]]) {
      const x = at(m[1]), y = at(m[2]), dark = m[0] === "B";
      if (ring) el("circle", { cx: x, cy: y, r: 11.6, class: `gb-ring ${ring}` }, marks);
      if (num) { const t = el("text", { x, y: y + 3.1, class: `gb-num ${dark ? "on-b" : "on-w"}` }, marks); t.textContent = n; }
      else el("circle", { cx: x, cy: y, r: 4.2, class: `gb-last ${dark ? "on-b" : "on-w"}` }, marks);
    }
    now = n;
    svg.setAttribute("aria-label", n ? `${n}수째 국면` : "빈 판");
    return n;
  }
  return { show, get now() { return now; }, total: moves.length };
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
