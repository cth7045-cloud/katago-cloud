// AI 정석·AI 포석 글 편집(2026-12-29 사용자 "정석 편집좀 내가 해서 올리고싶은데 편집할 수 있게 해줘"). 운영 관리자만: 본문은 DB read_pieces(RLS).
// 읽는 모양 그대로 그려 놓고 글은 눌러서, 그림은 눌러서 여는 창에서 고친다. 고친 것은 저절로 저장되고(rev로 다른 화면과 겹치는 것을 막음),
// 예전 저장본은 DB가 10분마다 하나씩 남긴다. 화면(DOM)이 원본이고 저장할 때 collect()가 doc으로 되돌린다. 덧그린 것은 모두 data-ui.
import { sb } from "../app.js";
const P = window.kcPiece, { board, clean, esc, KIND, list, lone, own } = P;
const $ = (id) => document.getElementById(id), page = $("edPage"), LET = "가나다라마바사아자차카타파하", RANK = { ok: 0, fine: 1, odd: 2, trick: 3, bad: 4 };
const pid = location.hash.slice(1);
let FIG = {}, META = {}, rev = 0, cur = "", undo = [], redo = [], timer = 0, saving = false, again = false, host = null, range = null;

const rid = (p) => p + Math.random().toString(36).slice(2, 8);
const make = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const all = (el, q) => [...el.querySelectorAll(q)];
function toast(text) { const t = $("edToast"); t.textContent = text; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200); }
function state(text, bad) { $("edState").textContent = text; $("edState").className = bad ? "bad" : ""; }

// ---------- 그리기 ----------
const kindSel = (k) => `<select class="kd ${k}" data-v="${k}" aria-label="종류">${Object.entries(KIND).map(([v, n]) => `<option value="${v}"${v === k ? " selected" : ""}>${n}</option>`).join("")}</select>`;
const bar = (buttons) => { const d = document.createElement("div"); d.className = "eu"; d.dataset.ui = ""; d.innerHTML = buttons.map(([k, t, l]) => `<button type="button" class="eb sm" data-do="${k}"${l ? ` aria-label="${l}"` : ""}>${t}</button>`).join(""); return d; };
const MOVE = [["up", "↑", "위로"], ["down", "↓", "아래로"]];
const draw = (box) => { const f = FIG[box.dataset.f]; box.innerHTML = f ? board(f) : ""; };
const redraw = (id) => all(page, `[data-f="${id}"]`).forEach(draw);
const PH = { h2: "구역 제목", h3: "작은 제목", p: "글", li: "글", figcaption: "그림 설명", td: "—", th: "—" };
function text(el, ph) { if (!el.isContentEditable) { el.contentEditable = "true"; el.dataset.ph = ph; } }
function decorate(root) {
  const q = (s) => [...(root.matches?.(s) ? [root] : []), ...all(root, s)];
  for (const b of q("[data-f]")) { b.tabIndex = 0; draw(b); }
  for (const a of q("article")) {
    const h = a.querySelector("h3"); if (h.classList.contains("ed-h")) continue;
    const i = P.artOf(a), t = h.querySelector("i")?.textContent.trim() || ""; h.classList.add("ed-h");
    h.innerHTML = `<i>${esc(t)}</i><span>${esc(i.name)}</span>${kindSel(i.kind in KIND ? i.kind : "ok")}`;
    if (!lone(t)) text(h.children[0], "누구"); text(h.children[1], "수의 이름");
  }
  for (const td of q("table.fk tbody td:nth-child(3)")) if (!td.querySelector("select")) td.innerHTML = kindSel(td.className in KIND ? td.className : "ok");
  for (const ol of q("ol.st")) numbers(ol);
  for (const e of q("h2, h3:not(.ed-h), p, ul li, figcaption, table:not(.fk) :is(td, th), .fk td:nth-child(2), .fk td:nth-child(4), .h strong, .h b, .h span"))
    text(e, e.closest(".fk") ? (e.cellIndex === 1 ? "수의 이름" : "—") : e.closest(".h") ? "—" : PH[e.localName] || "");
  for (const h of q(".h.d")) for (const r of all(h, "i")) {   // 가운데에서 양쪽으로 뻗는 막대: 1집의 너비
    const v = num(r.nextElementSibling.textContent), w = parseFloat(r.style.getPropertyValue("--z")) - parseFloat(r.style.getPropertyValue("--a")); if (v && w) h.dataset.u ??= Math.abs(w / v);
  }
  for (const s of q("section > .in")) {
    if (!s.querySelector(":scope > .eu")) {
      s.prepend(bar([...MOVE, ["set", "구역 설정"], ["sort", "좋은 수부터 줄 세우기"], ["sec", "＋ 구역"], ["del", "구역 지우기"]]));
      const b = bar([["add", "＋ 넣기"]]); b.classList.add("endadd"); b.dataset.end = ""; s.append(b);
    }
  }
  for (const b of q("article, .in > .r, .in > .two, .in > .h")) if (!b.querySelector(":scope > .eu"))
    b.prepend(bar([...MOVE, ["copy", "복제"], ...(b.localName === "article" ? [["sub", "＋ 곁그림"]] : []), ["add", "＋ 아래에 넣기"], ["del", "지우기"]]));
  for (const f of q(".sub > figure")) if (!f.querySelector(":scope > .eu")) f.append(bar([["up", "←", "앞으로"], ["down", "→", "뒤로"], ["del", "지우기"]]));
}
function numbers(ol) {   // 한 수씩 설명하는 목록: 수의 번호는 그림에서
  const f = FIG[ol.dataset.st]; if (!f) return; const s = list(f.s);
  [...ol.children].forEach((li, i) => {
    const k = +(li.dataset.k || i + 1); li.dataset.k = k;
    if (!li.querySelector(".tx")) { const d = document.createElement("div"); d.className = "tx"; d.append(...li.childNodes); li.append(d); text(d, "이 수의 설명"); }
    li.querySelector(".no")?.remove(); const n = document.createElement("span"); n.dataset.ui = ""; n.textContent = k - (f.from || 1) + 1; n.className = own(s[k - 1] || "a") ? "no k" : "no"; li.prepend(n);
  });
}
function secEl(s) {
  const e = make(`<section id="${esc(s.id)}"><div class="in"></div></section>`); e.firstChild.innerHTML = clean(s.html);
  e.dataset.toc = s.toc || ""; e.dataset.who = s.who || ""; e.dataset.fk = s.find?.k || ""; e.dataset.fn = s.find?.n || ""; e.dataset.part = s.part || "";
  return e;
}
function build(doc) {
  const y = scrollY; FIG = structuredClone(doc.figs); META = { v: doc.v || 1, cover: doc.cover }; host = null; tools();
  page.innerHTML = `<header class="cover"><div class="in"><div><small data-top="small"></small><h1 data-top="title"></h1><p data-top="lead"></p></div><div data-f="${esc(doc.cover)}"></div></div></header><main><div class="in"><nav class="toc" aria-label="차례"></nav></div></main>`;
  for (const e of all(page, "[data-top]")) { e.textContent = doc[e.dataset.top] || ""; text(e, { small: "묶음 이름", title: "제목", lead: "소개" }[e.dataset.top]); }
  page.querySelector("main").append(...doc.sections.map(secEl)); decorate(page); auto(); scrollTo(0, y);
}
const secs = () => all(page, "main > section");
const artIn = (el) => ({ id: el.id, name: el.querySelector(".ed-h span").textContent.trim(), kind: el.querySelector(".ed-h select").dataset.v, who: el.dataset.who || whoOf(el.querySelector(".ed-h i")) });
const whoOf = (i) => { const t = i.textContent.trim(); return lone(t) ? "" : t; };
function auto() {   // 번호·차례·종류로 찾기·구역 고르기
  const S = secs().map((s) => ({ el: s, id: s.id, part: s.dataset.part, toc: s.dataset.toc, who: s.dataset.who, h: s.querySelector("h2")?.textContent, find: s.dataset.fk && { k: s.dataset.fk, n: s.dataset.fn }, arts: all(s, "article").map(artIn) }));
  const no = P.nums(S.flatMap((s) => s.arts)), t = page.querySelector(".toc"); t.innerHTML = P.toc(S, no); t.classList.toggle("num", S.some((s) => s.part));
  const f = P.finds(S, no); for (const d of all(page, "dl.find")) d.innerHTML = f;
  for (const a of all(page, "article")) { a.classList.toggle("jm", !no[a.id].includes("-")); a.querySelector(".ed-h").dataset.no = no[a.id]; }
  for (const a of all(page, 'section a[href^="#"]')) { const n = !a.closest(".find") && no[a.getAttribute("href").slice(1)]; if (n) a.dataset.no = a.closest(".fk") ? n : P.tail(n); else delete a.dataset.no; }   // 보이기만 하고 글에는 안 남음(clean이 뺌)
  const j = $("edJump"); j.innerHTML = `<option value="">구역으로 가기</option>` + S.map((s) => `<option value="${s.id}">${esc(secName(s.el))}</option>`).join("");
}
const secName = (s) => s.dataset.toc || s.querySelector("h2")?.textContent || "이름 없는 구역";

// ---------- 화면 → doc, 저장 ----------
function collect() {
  const used = new Set([META.cover]);
  const sections = secs().map((sec) => {
    const c = sec.firstElementChild.cloneNode(true);
    all(c, "[data-ui]").forEach((e) => e.remove());
    for (const e of all(c, "[data-f]")) { e.innerHTML = ""; used.add(e.dataset.f); }
    for (const h of all(c, ".ed-h")) { const [i, n, s] = h.children, t = i.textContent.trim(); h.innerHTML = `${t ? `<i>${esc(t)}</i>` : ""}${esc(n.textContent.trim())}<em class="${s.dataset.v}">${KIND[s.dataset.v]}</em>`; }
    for (const s of all(c, "td select")) { const td = s.parentNode; td.className = s.dataset.v; td.textContent = KIND[s.dataset.v]; }
    for (const t of all(c, "ol.st .tx")) t.replaceWith(...t.childNodes);
    for (const o of all(c, "ol.st")) if ([...o.children].every((l, i) => +l.dataset.k === i + 1)) for (const l of o.children) delete l.dataset.k;   // 1부터 차례대로면 안 적음
    for (const d of all(c, "dl.find")) d.innerHTML = "";
    const d = sec.dataset, x = { id: sec.id, toc: d.toc, who: d.who, html: clean(c.innerHTML).trim() };
    if (d.fk) x.find = { k: d.fk, n: d.fn }; if (d.part) x.part = d.part;
    return x;
  });
  const top = Object.fromEntries(all(page, "[data-top]").map((e) => [e.dataset.top, e.textContent.replace(/\s+/g, " ").trim()]));
  return { v: META.v, small: top.small, title: top.title, lead: top.lead, cover: META.cover, sections, figs: Object.fromEntries(Object.entries(FIG).filter(([k]) => used.has(k))) };
}
function touched(now) { state("고치는 중"); clearTimeout(timer); timer = setTimeout(commit, now ? 0 : 1200); if (now) { clearTimeout(timer); commit(); } }
function commit() {
  clearTimeout(timer); timer = 0;
  const j = JSON.stringify(collect()); if (j === cur) { if (!saving && !again) state("저장됨"); return; }
  undo.push(cur); if (undo.length > 80) undo.shift(); redo = []; cur = j; auto(); steps(); save();
}
const steps = () => { $("edUndo").disabled = !undo.length; $("edRedo").disabled = !redo.length; };
function jump(from, to) { if (timer) commit(); if (!from.length) return; to.push(cur); cur = from.pop(); build(JSON.parse(cur)); steps(); save(); }
async function save() {
  if (saving) { again = true; return; }
  saving = true; again = false; state("저장하는 중");
  const doc = JSON.parse(cur); let bad = "";
  try {
    const { data, error } = await sb.from("read_pieces").update({ doc, title: doc.title || "제목 없음" }).eq("id", pid).eq("rev", rev).select("rev").maybeSingle();
    if (error) bad = error.message; else if (!data) bad = "rev"; else rev = data.rev;
  } catch (e) { bad = e.message; }
  saving = false;
  if (bad === "rev") { state("저장 안 됨", true); return clash(); }
  if (bad) { again = true; state("저장하지 못했습니다. 다시 시도합니다", true); clearTimeout(save.t); save.t = setTimeout(save, 8000); return; }
  if (again) return save();
  if (!timer) state("저장됨");
}
function clash() {   // 다른 화면(폰·다른 탭)에서 먼저 저장됨
  pick("다른 화면에서 먼저 고친 글입니다", [{ t: "그 화면에서 고친 글 열기", go: () => { again = false; location.reload(); } },
    { t: "이 화면의 글로 저장하기", go: async () => { const { data } = await sb.from("read_pieces").select("rev").eq("id", pid).maybeSingle(); if (data) { rev = data.rev; save(); } } }]);
}
addEventListener("beforeunload", (e) => { if (timer || saving || again) e.preventDefault(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && timer) commit(); });

// ---------- 고르는 창 ----------
function pick(title, rows, search) {   // rows = [{ t, small, sub, go }]
  const d = $("edPick"), box = d.querySelector(".pick"), inp = d.querySelector("input"); d.querySelector("h4").textContent = title; inp.hidden = !search; inp.value = "";
  const show = () => {
    const w = inp.value.trim(); box.innerHTML = "";
    for (const r of rows.filter((x) => !w || (x.t + (x.small || "")).includes(w))) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = r.t; if (r.sub) b.className = "in2";
      if (r.small) { const s = document.createElement("small"); s.textContent = r.small; b.append(s); }
      b.onclick = () => { d.close(); r.go(); }; box.append(b);
    }
  };
  inp.oninput = show; show(); if (!d.open) d.showModal();
}
$("edPick").querySelector("[data-x]").onclick = () => $("edPick").close();

// ---------- 갈림길 표와 변화 ----------
const tables = (sec) => all(sec, "table.fk"), rowsOf = (sec, id) => all(sec, "table.fk tbody tr").filter((r) => r.querySelector(`a[href="#${id}"]`));
const sceneOf = (table) => table.closest(".r")?.querySelector(":scope > figure [data-f]")?.dataset.f;
const cellL = (tr) => tr.cells[0].querySelector("b") || tr.cells[0];
const firstMove = (f) => list(f.s)[(f.from || 1) - 1];
function reletter(table) {   // 표의 차례대로 가·나·다를 다시 매기고, 갈림길 그림·그 옆의 글·변화 이름 앞의 글자를 같이 바꿈
  const rows = all(table, "tbody tr"), map = {}, sec = table.closest("section"), id = sceneOf(table), f = FIG[id]; let n = 0;
  for (const r of rows) { const b = cellL(r), o = b.textContent.trim(); if (o === "·") continue; const l = LET[n++] || "·"; map[o] = l; b.textContent = l; }
  if (f?.marks) { f.marks = f.marks.map(([p, l]) => [p, map[l] || l]).sort((a, b) => a[1] < b[1] ? -1 : 1); redraw(id); }
  for (const b of all(table.closest(".r"), "p b, figcaption b")) if (map[b.textContent.trim()]) b.textContent = map[b.textContent.trim()];
  for (const a of all(sec, "article")) { const r = rowsOf(sec, a.id)[0], i = a.querySelector(".ed-h i"); if (r && r.closest("table") === table && !whoOf(i)) { const l = cellL(r).textContent; i.textContent = l === "·" ? "" : l; } }
}
function dropRow(tr) {
  const t = tr.closest("table"), l = cellL(tr).textContent.trim(), f = FIG[sceneOf(t)];
  if (f?.marks && l !== "·") f.marks = f.marks.filter((m) => m[1] !== l);
  tr.remove(); reletter(t);
}
function newRow(table, id, name, kind) {
  const tr = make(`<table><tbody><tr><td><b>·</b></td><td>${id ? `<a href="#${id}">${esc(name || "새 변화")}</a>` : ""}</td><td class="${kind}">${KIND[kind]}</td><td>—</td></tr></tbody></table>`).querySelector("tr");
  table.tBodies[0].append(tr); decorate(tr); return tr;
}
function markRow(art) {   // 변화 그림의 첫 수 자리를 갈림길 그림의 글자로
  const sec = art.closest("section"), tr = rowsOf(sec, art.id)[0]; if (!tr) return;
  const t = tr.closest("table"), f = FIG[sceneOf(t)], m = firstMove(FIG[art.querySelector("[data-f]").dataset.f]), b = cellL(tr), l = b.textContent.trim(); if (!f || !m) return;
  if (m === "--") { if (l !== "·") { f.marks = (f.marks || []).filter((x) => x[1] !== l); b.textContent = "·"; reletter(t); } return; }
  const p = P.same(m), at = (f.marks || []).find((x) => x[0] === p); if (at && at[1] !== l) return;
  const key = l === "·" ? "new" : l; b.textContent = key; f.marks = [...(f.marks || []).filter((x) => x[1] !== l), [p, key]]; reletter(t);
}
const baseFig = (f) => { const s = list(f.s).slice(0, (f.from || 1) - 1); return posFig(f, s); };
function posFig(f, s = list(f.s)) {   // 이 장면에서 다음 수를 1로 두는 새 그림
  const on = [...list(f.z), ...s], gone = P.dead(on), last = on.filter((m, i) => m !== "--" && !gone.has(i) && (s.length ? i >= list(f.z).length : false)).pop();
  return { z: f.z, s: s.join(" "), w: f.w, h: f.h, ...(s.length ? { from: s.length + 1 } : {}), ...(last ? { tri: last } : {}) };
}
const BLANK = () => ({ z: "DD", s: "cc", w: 10, h: 8, from: 2, tri: "cc" });
function lastFig(el) { const b = all(el.closest("section"), "[data-f]").map((x) => x.dataset.f).filter((k) => FIG[k]); return b.length ? FIG[b[b.length - 1]] : null; }
const newFig = (f) => { const k = rid("g"); FIG[k] = f; return k; };
const figHtml = (k) => `<figure><div data-f="${k}"></div><figcaption></figcaption></figure>`;

function addVar(sec, after) {
  const t = tables(sec)[0], sc = t && FIG[sceneOf(t)], near = after?.localName === "article" ? after : all(sec, "article").pop();
  const f = sc ? posFig(sc) : near ? baseFig(FIG[near.querySelector("[data-f]").dataset.f]) : lastFig(sec.firstElementChild) ? posFig(lastFig(sec.firstElementChild)) : BLANK();
  const id = rid("x"), a = make(`<article class="v r" id="${id}">${figHtml(newFig(f))}<div><h3><em class="odd"></em></h3><p></p></div></article>`);
  put(sec, after, a); if (t) newRow(t, id, "", "odd");
  editFig(a.querySelector("[data-f]"), () => a.querySelector(".ed-h span").focus(), () => { rowsOf(sec, id).forEach(dropRow); a.remove(); });
}
function put(sec, after, el) { const box = sec.firstElementChild; after && after.parentNode === box ? after.after(el) : box.querySelector("[data-end]").before(el); decorate(el); }
function addMenu(sec, after) {
  const near = () => { const f = lastFig(sec.firstElementChild) || FIG[META.cover]; return f ? posFig(f) : BLANK(); };
  const fig = (html, focus) => { const e = make(html); put(sec, after, e); editFig(e.querySelector("[data-f]"), () => e.querySelector(focus)?.focus(), () => e.remove()); };
  const txt = (html) => { const e = make(html); put(sec, after, e); (e.isContentEditable ? e : e.querySelector("[contenteditable]")).focus(); touched(); };
  pick("넣기", [
    { t: "변화", small: "그림·이름·종류·글", go: () => addVar(sec, after) },
    { t: "그림과 글", go: () => fig(`<div class="r">${figHtml(newFig(near()))}<div><p></p></div></div>`, "figcaption") },
    { t: "갈림길", small: "그림과 표", go: () => fig(`<div class="r">${figHtml(newFig(near()))}<div><p></p><table class="fk"><thead><tr><th>자리</th><th>수</th><th>종류</th><th>손해</th></tr></thead><tbody></tbody></table></div></div>`, "p") },
    { t: "한 수씩 설명", small: "그림과 수마다의 글", go: () => { const k = newFig(near()); fig(`<div class="r"><figure class="stick"><div data-f="${k}"></div></figure><div><ol class="st" data-st="${k}"></ol></div></div>`, ".tx"); } },
    { t: "그림 두 장", go: () => fig(`<div class="two">${figHtml(newFig(near()))}${figHtml(newFig(near()))}</div>`, "figcaption") },
    { t: "문단", go: () => txt("<p></p>") }, { t: "작은 제목", go: () => txt("<h3></h3>") }, { t: "점 목록", go: () => txt("<ul><li></li></ul>") }]);
}
function sortFork(sec) {   // 정석 → 둘 만한 수 → 변칙수 → 꼼수 → 악수, 같은 종류끼리는 손해가 적은 것부터(정석끼리는 지금 차례대로). 한 자리에 정석이 둘이면 변화는 앞 정석에 딸리고 다음 정석이 그 뒤
  for (const t of tables(sec)) {
    const rs = all(t, "tbody tr").map((r, i) => { const k = r.querySelector("select").dataset.v; return { r, i, k: RANK[k], l: k === "ok" ? 0 : num(r.cells[3].textContent) || 0 }; });
    t.tBodies[0].append(...rs.sort((a, b) => a.k - b.k || a.l - b.l || a.i - b.i).map((x) => x.r)); reletter(t);
  }
  const arts = all(sec, "article"), who = (a) => artIn(a).who, done = new Set(), rowAt = (a) => { const r = rowsOf(sec, a.id)[0]; return r ? all(sec, "table.fk tbody tr").indexOf(r) : 999; };
  for (const a of arts) {
    const w = who(a); if (done.has(w)) continue; done.add(w);
    const g = arts.filter((x) => who(x) === w), slots = g.map((x) => { const m = document.createComment(""); x.before(m); return m; });
    const by = (p, q) => p.k - q.k || p.r - q.r || p.i - q.i, s = g.map((x, i) => ({ x, i, k: RANK[artIn(x).kind], r: rowAt(x) })).sort(by);
    s.forEach((o, i) => { if (i && !o.k) o.k = 9; }); s.sort(by);
    slots.forEach((m, i) => m.replaceWith(s[i].x));
  }
}
const num = (t) => parseFloat(String(t).replace(/[−–]/g, "-").replace(/[^\d.-]/g, ""));

// ---------- 덩어리 옮기기·지우기 ----------
const real = (e) => e && e.dataset.ui === undefined && e.localName !== "h2" && !e.classList.contains("ed-h");
function shift(el, d) {
  let o = el; do o = d < 0 ? o.previousElementSibling : o.nextElementSibling; while (o && o.dataset.ui !== undefined && !("end" in o.dataset));
  if (!real(o)) return false;
  d < 0 ? o.before(el) : o.after(el);
  if (el.localName === "article" && o.localName === "article") {   // 갈림길 표의 두 줄도 같은 차례로
    const s = el.closest("section"), a = rowsOf(s, el.id), b = rowsOf(s, o.id);
    if (a.length && b.length && a[0].closest("table") === b[0].closest("table")) { d < 0 ? b[0].before(...a) : b[b.length - 1].after(...a); reletter(a[0].closest("table")); }
  }
  return true;
}
function copyEl(el) {
  const c = el.cloneNode(true), ids = {};
  all(c, "[data-ui]").forEach((e) => e.remove());
  for (const b of all(c, "[data-f]")) { const k = newFig(structuredClone(FIG[b.dataset.f])); ids[b.dataset.f] = k; b.dataset.f = k; }
  for (const o of all(c, "ol[data-st]")) if (ids[o.dataset.st]) o.dataset.st = ids[o.dataset.st];
  if (c.id) c.id = rid("x");
  el.after(c); decorate(c);
  if (el.localName === "article") { const r = rowsOf(el.closest("section"), el.id)[0], i = c.querySelector(".ed-h i"); if (lone(i.textContent)) i.textContent = ""; if (r) { const a = artIn(c); r.after(newRow(r.closest("table"), c.id, a.name, a.kind)); } }
  return c;
}
page.addEventListener("click", (ev) => {
  const a = ev.target.closest('a[href^="#"]'); if (a) { ev.preventDefault(); if (a.closest(".toc")) go(a.getAttribute("href").slice(1)); }
  const b = ev.target.closest("[data-do]");
  if (!b) { const f = ev.target.closest("[data-f]"); if (f) editFig(f); return; }
  const k = b.dataset.do, el = b.closest(".eu").parentNode, inSec = el.parentNode.matches?.("main > section"), sec = el.closest("section"), blk = inSec ? sec : el;
  if (timer) commit();
  if (k === "add") return addMenu(sec, inSec ? null : el);
  if (k === "set") return setSec(sec);
  if (k === "sec") { const s = secEl({ id: rid("s"), html: "<h2></h2>" }); sec.after(s); decorate(s); return setSec(s, () => s.querySelector("h2").focus()); }
  if (k === "sub") {
    let box = el.querySelector(".sub"); if (!box) { box = make('<div class="sub"></div>'); el.lastElementChild.append(box); }
    const f = make(figHtml(newFig(baseFig(FIG[el.querySelector("[data-f]").dataset.f])))); box.append(f); decorate(f); return editFig(f.querySelector("[data-f]"), () => f.querySelector("figcaption").focus(), () => { f.remove(); if (!box.querySelector("figure")) box.remove(); });
  }
  if (k === "up" || k === "down") { if (!shift(blk, k === "up" ? -1 : 1)) return; blk.scrollIntoView({ block: "nearest" }); }
  if (k === "copy") copyEl(blk).scrollIntoView({ block: "nearest" });
  if (k === "sort") sortFork(sec);
  if (k === "del") {
    if (inSec && secs().length < 2) return;
    if (blk.localName === "article") rowsOf(sec, blk.id).forEach(dropRow);
    const box = blk.parentNode; blk.remove(); if (box.matches?.(".sub") && !box.querySelector("figure")) box.remove(); toast("지웠습니다. ↶로 되돌릴 수 있습니다");
  }
  touched(true);
});
page.addEventListener("keydown", (ev) => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.("[data-f]")) { ev.preventDefault(); editFig(ev.target); } });
page.addEventListener("change", (ev) => {
  const s = ev.target; if (!s.matches("select.kd")) return;
  const old = s.dataset.v; s.dataset.v = s.value; s.className = `kd ${s.value}`;
  if (s.parentNode.localName === "td") s.parentNode.className = s.value;
  const a = s.closest("article"); if (a) for (const r of rowsOf(page, a.id)) { const x = r.querySelector("select"); if (x.dataset.v === old) { x.value = x.dataset.v = s.value; x.className = s.className; x.parentNode.className = s.value; } }
  touched();
});
const go = (id) => page.querySelector(`[id="${id}"]`)?.scrollIntoView({ block: "start" });

function setSec(sec, done) {
  const d = $("edSec"), v = sec.dataset; $("scPart").value = v.part; $("scToc").value = v.toc; $("scWho").value = v.who; $("scKind").value = v.fk; $("scName").value = v.fn; d.returnValue = "";
  d.onclose = () => { if (d.returnValue === "ok") { v.part = $("scPart").value.trim(); v.toc = $("scToc").value.trim(); v.who = $("scWho").value.trim(); v.fk = $("scName").value.trim() ? $("scKind").value : ""; v.fn = $("scName").value.trim(); } touched(true); done?.(); };
  d.showModal();
}
$("scKind").insertAdjacentHTML("beforeend", Object.entries(KIND).map(([k, n]) => `<option value="${k}">${n}</option>`).join(""));

// ---------- 글 고치기 ----------
const lineOf = (h) => h?.closest("tbody tr, .h > div"), paraOf = (h) => h && (h.matches("p:not([data-top]), h3, ul li") ? h : null);
function tools() {
  const t = $("edTools"); if (!host) { t.hidden = true; return; }
  const b = (k, n, l) => `<button type="button" class="eb" data-w="${k}"${l ? ` aria-label="${l}"` : ""}>${n}</button>`, line = lineOf(host), para = paraOf(host), rich = host.matches("p:not([data-top]), li, .tx, figcaption, td");
  t.innerHTML = (rich ? b("bold", "<b>굵게</b>") + b("link", "연결") + b("unlink", "연결 풀기") : "") + ["▲", "△", "■", "□"].map((c) => b("c" + c, c)).join("")
    + (line ? b("up", "줄 ↑", "줄 위로") + b("down", "줄 ↓", "줄 아래로") + (line.closest(".fk") ? "" : b("new", "＋ 줄")) + b("del", "줄 지우기") : "")
    + (para ? b("up", "글 ↑", "글 위로") + b("down", "글 ↓", "글 아래로") + b("new", para.localName === "li" ? "＋ 줄" : "＋ 문단") + b("del", "지우기") : "");
  t.hidden = false;
}
page.addEventListener("focusin", (ev) => { const h = ev.target.closest?.("[contenteditable]"); host = h || null; if (h) h.dataset.was = h.textContent; tools(); });
page.addEventListener("focusout", (ev) => {
  const h = ev.target; if (!h.matches?.("[contenteditable]")) return;
  setTimeout(() => { if (!page.contains(document.activeElement) && !$("edTools").contains(document.activeElement) && !document.querySelector("dialog[open]")) { host = null; tools(); } }, 150);
});
document.addEventListener("selectionchange", () => { const s = getSelection(); if (s.rangeCount && host?.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); });
$("edTools").addEventListener("mousedown", (ev) => ev.preventDefault());   // 글에서 고른 자리를 잃지 않게
const caret = (el, end) => { el.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(!end); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
const back = () => { host.focus(); if (range && host.contains(range.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); } };
const ins = (t) => document.execCommand("insertText", false, t);
$("edTools").onclick = (ev) => {
  const k = ev.target.closest("[data-w]")?.dataset.w; if (!k || !host) return;
  back(); const line = lineOf(host), el = line || paraOf(host);
  if (k === "bold") document.execCommand("bold");
  else if (k[0] === "c") ins(k.slice(1));
  else if (k === "link") return linkTo();
  else if (k === "unlink") { const a = getSelection().anchorNode?.parentElement?.closest("a"); if (a && host.contains(a)) a.replaceWith(...a.childNodes); }
  else if (k === "up" || k === "down") {
    const o = k === "up" ? el.previousElementSibling : el.nextElementSibling;
    if (line ? o?.localName === el.localName : real(o)) { k === "up" ? o.before(el) : o.after(el); if (line?.closest(".fk")) follow(line, o, k); host.focus(); } else return;
  } else if (k === "new") { const n = line ? el.cloneNode(true) : document.createElement(el.localName === "h3" ? "p" : el.localName); if (line) all(n, "[contenteditable]").forEach((c) => { c.textContent = ""; }); el.after(n); decorate(n); (n.isContentEditable ? n : n.querySelector("[contenteditable]")).focus(); }
  else if (k === "del") {
    if (line?.closest(".fk")) dropRow(line); else { const box = el.parentNode; el.remove(); if (box.localName === "ul" && !box.children.length) box.remove(); }
    host = null; tools();
  }
  touched(k !== "bold" && k[0] !== "c");
};
function follow(tr, o, k) {   // 표의 줄을 옮기면 같은 구역의 변화도 따라 옮김
  const sec = tr.closest("section"), of = (r) => { const h = r.querySelector("a")?.getAttribute("href"); return h && sec.querySelector(`article[id="${h.slice(1)}"]`); }, a = of(tr), b = of(o);
  if (a && b && a !== b) k === "up" ? b.before(a) : b.after(a); reletter(tr.closest("table"));
}
function targets() { return secs().flatMap((s) => [{ id: s.id, t: secName(s) }, ...all(s, "article").map((a) => ({ id: a.id, t: artIn(a).name || "이름 없는 변화", sub: true, small: `${a.querySelector(".ed-h").dataset.no || ""} ${KIND[artIn(a).kind]}` }))]); }
function linkTo() {
  const h = host; pick("어디로 연결할까요", targets().map((x) => ({ ...x, go: () => {
    host = h; back(); const s = getSelection(), a = s.anchorNode?.parentElement?.closest("a");
    if (a && h.contains(a)) a.setAttribute("href", "#" + x.id);
    else if (s.isCollapsed) { const n = make(`<a href="#${x.id}">${esc(x.t)}</a>`); s.getRangeAt(0).insertNode(n); s.collapse(n, 1); }
    else document.execCommand("createLink", false, "#" + x.id);
    touched(true);
  } })), true);
}
function split(el) {   // Enter: 이 자리에서 문단을 둘로
  const r = getSelection().getRangeAt(0); r.deleteContents(); r.setEndAfter(el.lastChild || el); if (!el.lastChild) r.setEnd(el, 0);
  const n = document.createElement(el.localName === "h3" ? "p" : el.localName); n.append(r.extractContents());
  if (!n.textContent) n.innerHTML = ""; if (!el.textContent) el.innerHTML = "";
  el.after(n); decorate(n); caret(n);
}
page.addEventListener("beforeinput", (ev) => {
  const h = ev.target.closest?.("[contenteditable]"), t = ev.inputType; if (!h) return;
  if (t === "insertParagraph" || t === "insertLineBreak") { ev.preventDefault(); if (paraOf(h)) { split(h); touched(true); } return; }
  if (/^format(?!Bold)/.test(t) || (t === "formatBold" && !h.matches("p, li, .tx, figcaption, td"))) { ev.preventDefault(); return; }
  if (t === "deleteContentBackward" && paraOf(h) && getSelection().isCollapsed) {   // 문단 맨 앞에서 지우면 앞 문단에 붙임
    const r = getSelection().getRangeAt(0).cloneRange(); r.setStart(h, 0); if (r.toString()) return;
    const o = h.previousElementSibling; if (!o || o.localName !== h.localName || !o.isContentEditable) { if (!h.textContent && real(o)) { ev.preventDefault(); h.remove(); touched(true); } return; }
    ev.preventDefault(); const at = o.childNodes.length; o.append(...h.childNodes); h.remove(); o.focus(); const s = getSelection(); s.collapse(o, at); touched(true);
  }
});
page.addEventListener("paste", (ev) => {
  const h = ev.target.closest?.("[contenteditable]"); if (!h) return; ev.preventDefault();
  const ls = (ev.clipboardData.getData("text/plain") || "").split(/\r?\n+/).map((x) => x.trim()).filter(Boolean); if (!ls.length) return;
  if (!paraOf(h) || ls.length < 2) return void ins(ls.join(" "));
  ins(ls[0]); let e = h; for (const l of ls.slice(1)) { const n = document.createElement(h.localName === "h3" ? "p" : h.localName); n.textContent = l; e.after(n); decorate(n); e = n; } caret(e, true); touched();
});
page.addEventListener("drop", (ev) => ev.preventDefault());
page.addEventListener("input", (ev) => {
  const h = ev.target.closest?.("[contenteditable]"); if (!h) return;
  if (!h.textContent && h.innerHTML) h.innerHTML = "";
  if (h.matches(".ed-h span")) {   // 변화 이름을 바꾸면 같은 이름으로 적힌 표의 줄도
    const was = (h.dataset.was || "").trim() || "새 변화", now = h.textContent.trim() || "새 변화", id = h.closest("article").id; h.dataset.was = h.textContent;
    for (const a of all(page, `.fk a[href="#${id}"]`)) if (a.textContent.trim() === was) a.textContent = now;
  }
  const i = h.matches(".h b") && h.previousElementSibling, v = i ? num(h.textContent) : NaN;   // 막대 그림: 숫자를 고치면 막대도
  if (i && !Number.isNaN(v)) {
    const box = h.closest(".h");
    if (!box.classList.contains("d")) i.style.setProperty("--x", `${Math.max(0, Math.min(100, v))}%`);
    else { const w = Math.min(50, Math.abs(v) * (+box.dataset.u || 7)); i.className = v < 0 ? "m" : ""; i.style.setProperty("--a", `${v < 0 ? (50 - w).toFixed(1) : "50.0"}%`); i.style.setProperty("--z", `${v < 0 ? "50.0" : (50 + w).toFixed(1)}%`); }
  }
  touched();
});

// ---------- 그림 편집 창 ----------
let G = null;
const sectOl = (id) => page.querySelector(`ol[data-st="${id}"]`);
function editFig(box, done, fresh) {   // fresh: 새로 넣는 중이면, 취소할 때 넣던 것을 빼는 일
  const id = box.dataset.f, f = FIG[id], m = list(f.s); if (timer) commit();
  const cnt = m.slice((f.from || 1) - 1).filter((x) => x !== "--").length;
  G = { id, box, done, fresh, z: list(f.z), m, from: f.from || 1, tri: new Set(list(f.tri)), sq: new Set(list(f.sq)), marks: (f.marks || []).map((x) => [...x]), w: f.w, h: f.h, live: !!f.live, t: f.t, at: m.length, tool: "play", col: null, nav: cnt >= 3 || f.nav ? !!f.nav : null };
  $("fgNum").checked = !f.plain; $("fgLive").checked = G.live; drawFig(); $("edFig").showModal();
}
const now = () => [...G.z, ...G.m.slice(0, G.at)];
function onBoard() { const a = now(), gone = P.dead(a), o = {}; a.forEach((m, i) => { if (m !== "--" && !gone.has(i)) o[P.same(m)] = [m, i]; }); return o; }
function nextBlack() {
  if (G.col !== null) return G.col;
  const a = G.m.slice(0, G.at); for (let j = a.length - 1; j >= 0; j--) if (a[j] !== "--") return (a.length - 1 - j) % 2 ? own(a[j]) : !own(a[j]);
  return G.z.length ? !own(G.z[G.z.length - 1]) : true;
}
const numbered = () => G.m.slice(G.from - 1).filter((x) => x !== "--").length;
const navOn = () => !sectOl(G.id) && $("fgNum").checked && (G.nav ?? numbered() >= 3);
function drawFig() {
  const f = figOut(false); $("fgBox").innerHTML = G.at < G.m.length ? board(f, { n: G.at, marks: 1 }) : board(f);
  const v = $("fgBox").firstChild.viewBox.baseVal; $("fgBox").style.setProperty("--ar", v.width / v.height);
  const n = G.at - G.from + 1; $("fgAt").textContent = G.at < G.from ? (G.m.length < G.from ? "놓인 장면" : "시작") : `${n}수 / ${G.m.length - G.from + 1}수`;
  for (const b of all($("fgTool"), "button")) { const on = b.dataset.t === G.tool; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }
  $("fgTool").children[0].innerHTML = `<span><span class="ston${nextBlack() ? " k" : ""}"></span>${nextBlack() ? "흑" : "백"} 두기</span>`;
  $("fgNav").checked = navOn(); $("fgNav").disabled = !!sectOl(G.id) || !$("fgNum").checked;
}
function figOut(final) {
  const on = new Set([...G.z, ...G.m]), keep = (s) => [...s].filter((m) => on.has(m)).join(" "), f = { z: G.z.join(" "), s: G.m.join(" "), w: G.w, h: G.h };
  if (G.from > 1) f.from = G.from; if (keep(G.tri)) f.tri = keep(G.tri); if (keep(G.sq)) f.sq = keep(G.sq); if (G.marks.length) f.marks = G.marks;
  if (!$("fgNum").checked) f.plain = 1; if ($("fgLive").checked) f.live = 1; if (final && navOn()) f.nav = 1; if (G.t) f.t = G.t;
  return f;
}
$("fgBox").onclick = (ev) => {
  const svg = ev.target.closest("svg"), p = svg && P.spot(svg, ev); if (!p) return; const o = onBoard()[p];
  if (G.tool === "play") {
    if (o) return; const b = nextBlack(); if (now().some((m) => P.same(m) === p)) $("fgLive").checked = true;   // 따낸 자리에 다시 둠
    G.m = [...G.m.slice(0, G.at), b ? p.toUpperCase() : p]; G.at = G.m.length; G.col = null; G.from = Math.min(G.from, G.m.length);
  } else if (G.tool === "mark") {
    const i = G.marks.findIndex((x) => x[0] === p); if (i >= 0) G.marks.splice(i, 1); else { if (o) return; const l = [...LET].find((c) => !G.marks.some((x) => x[1] === c)); if (l) G.marks.push([p, l]); }
  } else if (G.tool === "tri" || G.tool === "sq") {
    if (!o) return; if ($("fgNum").checked && o[1] - G.z.length + 1 >= G.from) return toast("번호가 붙은 돌에는 표시할 수 없습니다");
    const a = G[G.tool], b = G[G.tool === "tri" ? "sq" : "tri"]; b.delete(o[0]); a.has(o[0]) ? a.delete(o[0]) : a.add(o[0]);
  } else {
    const m = G.tool === "zb" ? p.toUpperCase() : p, i = G.z.findIndex((x) => P.same(x) === p);
    if (i >= 0) G.z[i] === m ? G.z.splice(i, 1) : (G.z[i] = m); else if (!G.m.some((x) => P.same(x) === p)) G.z.push(m);
  }
  drawFig();
};
$("fgTool").onclick = (ev) => { const t = ev.target.closest("[data-t]")?.dataset.t; if (!t) return; if (t === "play" && G.tool === "play") G.col = !nextBlack(); G.tool = t; drawFig(); };
$("fgNum").onchange = $("fgLive").onchange = () => drawFig();
$("fgNav").onchange = () => { G.nav = $("fgNav").checked; drawFig(); };
const FG = {
  first() { G.at = Math.min(G.from - 1, G.m.length); }, last() { G.at = G.m.length; }, prev() { if (G.at) G.at--; }, next() { if (G.at < G.m.length) G.at++; },
  pop() { if (!G.at) return; G.m = G.m.slice(0, G.at - 1); G.at = G.m.length; G.from = Math.min(G.from, G.m.length + 1); },
  pass() { G.m = [...G.m.slice(0, G.at), "--"]; G.at = G.m.length; G.from = Math.min(G.from, G.m.length); },
  from() { const o = Object.values(onBoard()).filter((x) => x[1] >= G.z.length).sort((a, b) => a[1] - b[1]).pop(); G.from = G.at + 1; G.tri = new Set(o ? [o[0]] : []); $("fgNum").checked = true; },
  "w-"() { G.w = Math.max(5, G.w - 1); }, "w+"() { G.w = Math.min(19, G.w + 1); }, "h-"() { G.h = Math.max(5, G.h - 1); }, "h+"() { G.h = Math.min(19, G.h + 1); },
};
$("edFig").onclick = (ev) => {
  const k = ev.target.closest("[data-g]")?.dataset.g; if (!k) return;
  if (k === "no") return $("edFig").close();
  if (k !== "ok") { G.col = null; FG[k](); return drawFig(); }
  G.fresh = null; const { id, box, done } = G, old = firstMove(FIG[id]); FIG[id] = figOut(true); redraw(id); $("edFig").close();
  const ol = sectOl(id); if (ol) stepsOf(ol);
  const art = box.closest("article"); if (art && art.querySelector("[data-f]") === box && firstMove(FIG[id]) !== old) markRow(art);
  touched(true); done?.();
};
$("edFig").addEventListener("keydown", (ev) => { const k = { ArrowLeft: "prev", ArrowRight: "next", Home: "first", End: "last" }[ev.key]; if (k) { ev.preventDefault(); FG[k](); drawFig(); } });
$("edFig").onclose = () => { if (G?.fresh) { G.fresh(); G = null; touched(true); return; } if (page.contains(G?.box)) G.box.scrollIntoView({ block: "nearest" }); };
function stepsOf(ol) {   // 그림의 수순이 바뀌면 수마다의 설명 줄도: 있던 글은 두고, 늘어난 수는 빈 줄로, 없어진 수는 뺌
  const f = FIG[ol.dataset.st], s = list(f.s), have = new Map([...ol.children].map((l, i) => [+(l.dataset.k || i + 1), l])), max = Math.max(0, ...have.keys());
  const ks = s.map((m, i) => i + 1).filter((k) => (have.has(k) || (k > max && (max || k >= (f.from || 1)))));
  ol.replaceChildren(...ks.map((k) => { const l = have.get(k) || document.createElement("li"); l.dataset.k = k; return l; })); numbers(ol);
}

// ---------- 점검 ----------
function check() {
  const out = [], add = (el, t) => out.push([el, t]);
  for (const s of secs()) {
    const n = secName(s), rank = (ks) => ks.some((x, i) => i && (x[0] < ks[i - 1][0] || (x[0] === ks[i - 1][0] && x[0] && x[1] < ks[i - 1][1])));
    if (!s.querySelector("h2")?.textContent.trim()) add(s, `${n}: 구역 제목이 비어 있음`);
    for (const t of tables(s)) {
      const rs = all(t, "tbody tr"), ls = rs.map((r) => cellL(r).textContent.trim()), mk = (FIG[sceneOf(t)]?.marks || []).map((x) => x[1]);
      if (rank(rs.map((r) => [RANK[r.querySelector("select").dataset.v], num(r.cells[3].textContent) || 0]))) add(t, `${n}: 표가 좋은 수부터가 아님`);
      for (const l of ls) if (l !== "·" && !mk.includes(l)) add(t, `${n}: 표의 '${l}'가 그림에 없음`);
      for (const l of mk) if (!ls.includes(l)) add(t, `${n}: 그림의 '${l}'가 표에 없음`);
      for (const b of all(t.closest(".r"), "p b")) if (lone(b.textContent) && !mk.includes(b.textContent)) add(b, `${n}: 글에 적힌 '${b.textContent}'가 그림에 없음`);
    }
    const g = []; for (const a of all(s, "article")) {
      const x = artIn(a); if (x.kind === "ok" || !g.length) g.push([]); g[g.length - 1].push([RANK[x.kind], 0]); const nm = x.name || "이름 없는 변화";
      if (!x.name) add(a, `${n}: 이름이 비어 있는 변화`);
      if (!all(a, "p").some((p) => p.textContent.trim())) add(a, `${nm}: 글이 비어 있음`);
      if (!firstMove(FIG[a.querySelector("[data-f]").dataset.f])) add(a, `${nm}: 그림에 둔 수가 없음`);
      for (const r of rowsOf(s, a.id)) if (r.querySelector("select").dataset.v !== x.kind) add(r, `${nm}: 표에 적힌 종류와 다름`);
    }
    if (g.some(rank)) add(s, `${n}: 변화가 좋은 수부터가 아님`);
    for (const c of all(s, "figcaption, .tx, .in > p, li")) if (!c.textContent.trim()) add(c, `${n}: 빈 글이 있음`);
    for (const a of all(s, '.in a[href^="#"]')) if (!page.querySelector(`[id="${a.getAttribute("href").slice(1)}"]`)) add(a, `${n}: '${a.textContent}'의 연결이 끊김`);
  }
  pick(out.length ? `고칠 곳 ${out.length}군데` : "고칠 곳이 없습니다", out.map(([el, t]) => ({ t, go: () => { el.scrollIntoView({ block: "center" }); el.isContentEditable && el.focus?.(); } })));
}

// ---------- 위쪽 막대 ----------
$("edUndo").onclick = () => jump(undo, redo); $("edRedo").onclick = () => jump(redo, undo); $("edCheck").onclick = check;
$("edMore").onclick = () => pick("더 보기", [{ t: "점검", go: check }, { t: "예전 저장본", go: () => $("edHist").onclick() }, ...secs().map((s) => ({ t: secName(s), small: "구역으로", go: () => go(s.id) }))]);
$("edJump").onchange = (ev) => { go(ev.target.value); ev.target.value = ""; };
$("edHist").onclick = async () => {
  const { data, error } = await sb.from("read_piece_history").select("id,rev,saved_at").eq("piece", pid).order("id", { ascending: false });
  if (error) return toast("불러오지 못했습니다: " + error.message);
  pick(data.length ? "예전 저장본" : "아직 예전 저장본이 없습니다", data.map((h) => ({ t: new Date(h.saved_at).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }) + "에 고치기 전", go: async () => {
    const { data: d } = await sb.from("read_piece_history").select("doc").eq("id", h.id).maybeSingle(); if (!d) return toast("불러오지 못했습니다");
    if (timer) commit(); undo.push(cur); redo = []; build(d.doc); cur = JSON.stringify(collect()); steps(); save(); toast("예전 저장본으로 바꿨습니다. ↶로 되돌릴 수 있습니다");
  } })));
};
$("edShow").onclick = () => {   // 미리 보기 ↔ 편집: 보던 구역에서
  const on = $("edView").hidden; if (on && timer) commit();
  const from = on ? page : $("edView"), at = all(from, "main > section, article").filter((s) => s.getBoundingClientRect().top < 160).pop()?.id;
  if (on) P.render(JSON.parse(cur), $("edView"));
  $("edView").hidden = !on; page.hidden = on; $("edOnly").style.display = on ? "none" : "contents"; host = null; tools();
  $("edShow").textContent = on ? "편집하기" : "미리 보기"; scrollTo(0, 0); if (at) (on ? $("edView") : page).querySelector(`[id="${at}"]`)?.scrollIntoView({ block: "start" });
};
addEventListener("keydown", (ev) => {
  if (!(ev.ctrlKey || ev.metaKey) || document.querySelector("dialog[open]")) return; const k = ev.key.toLowerCase();
  if (k === "s") { ev.preventDefault(); if (timer) commit(); }
  if ((k === "z" || k === "y") && !document.activeElement?.isContentEditable) { ev.preventDefault(); k === "y" || ev.shiftKey ? jump(redo, undo) : jump(undo, redo); }
});

// ---------- 시작 ----------
const fail = (t) => { $("edMsg").textContent = t; $("edOnly").style.display = "none"; $("edShow").hidden = true; };
const { data: { session } } = await sb.auth.getSession();
if (!pid) location.replace("../admin.html#read");
else if (!session) { try { sessionStorage.setItem("kgv.pieceBack", pid); } catch {} location.replace("../index.html"); }   // 로그인하면 이 글로 돌아옴(index.html)
else {
  const { data, error } = await sb.from("read_pieces").select("doc,rev").eq("id", pid).maybeSingle();
  if (error) fail("불러오지 못했습니다: " + error.message);
  else if (!data) {   // 볼 권한이 없어도 빈 답이 옴(RLS) — 운영 관리자가 아니면 그렇게 말하고 그 자리에서 계정을 바꾸게(2026-12-29)
    const { data: me } = await sb.from("profiles").select("is_admin,admin_limited").eq("id", session.user.id).maybeSingle();
    const op = me?.is_admin && !me.admin_limited;
    fail(op ? "글을 찾지 못했습니다." : "지금 로그인한 계정으로는 편집할 수 없습니다. 운영 관리자 계정으로 로그인해 주세요.");
    if (!op) {
      const b = document.createElement("button"); b.className = "btn"; b.id = "edSwitch"; b.textContent = "다른 계정으로 로그인"; b.style.cssText = "display:block;margin:20px auto 0";
      b.onclick = async () => { b.disabled = true; await sb.auth.signOut({ scope: "local" }); try { sessionStorage.setItem("kgv.pieceBack", pid); } catch {} location.replace("../index.html"); };
      $("edMsg").append(b);
    }
  }
  else {
    try { document.execCommand("styleWithCSS", false, false); } catch { /* 지원하지 않는 브라우저 */ }
    $("edMsg").hidden = true; page.hidden = false; rev = data.rev; build(data.doc); cur = JSON.stringify(collect()); document.title = `${data.doc.title} 편집 · KataGo Cloud`; state("저장됨"); steps();
  }
}
addEventListener("hashchange", () => location.reload());
