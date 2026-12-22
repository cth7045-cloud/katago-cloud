// 바둑 복기 사이트(review/): 올린 기보 파일 → SGF 글 + 머리글(대국자·결과·날짜·판 크기) + 본선 수 (2026-12-21).
// 글자 집합 고르기(decodeKifu)와 타이젬 GIB·위바둑 NGF·판다넷 UGF → SGF 바꾸기는 분석 화면(remote/webui.html = analysis.html)의
// 같은 이름 함수를 그대로 옮긴 것 — 그쪽을 고치면 여기도 같게 고칠 것. 덤(한큐 KM 등)은 분석 화면이 열 때 바로잡으므로 여기선 그대로 둔다.
const SIZES = [19, 13, 9];
const HANDICAP_POINTS = {2: "tr bl", 3: "tr bl br", 4: "tr bl br tl", 5: "tr bl br tl c", 6: "tr bl br tl l r",
                         7: "tr bl br tl l r c", 8: "tr bl br tl l r t b", 9: "tr bl br tl l r t b c"};
const HANDICAP_FOX = {3: "tr bl tl"};
const isGib = text => /^\s*\\HS/.test(text) && text.includes("\\GS");
function gibToSgf(text) {
  const head = {};
  for (const m of text.matchAll(/\\\[([A-Z]+)=([^\r\n]*?)\\\]/g)) head[m[1]] = m[2].trim();
  const sub = (k, key) => ((head[k] || "").match(new RegExp(`(?:^|,)${key}:([^,]*)`)) || [])[1];
  const n = parseInt(sub("GAMEINFOMAIN", "LINE"), 10) || 19;
  const c = (x, y) => String.fromCharCode(97 + x, 97 + y);
  const esc = v => String(v).replace(/[\\\]]/g, "\\$&");
  let sgf = `(;GM[1]FF[4]CA[UTF-8]SZ[${n}]`;
  for (const [side, key] of [["B", "GAMEBLACKNAME"], ["W", "GAMEWHITENAME"]]) {
    const m = (head[key] || "").match(/^(.*?)\s*\(([^()]*)\)$/);
    if (head[key]) sgf += `P${side}[${esc(m ? m[1] : head[key])}]` + (m ? `${side}R[${esc(m[2])}]` : "");
  }
  const km = parseInt(head.GAMEGONGJE ?? sub("GAMEINFOMAIN", "GONGJE"), 10);
  const d = (head.GAMEDATE || "").split("-").map(s => parseInt(s, 10));
  if (d.length >= 3 && d[0]) sgf += `DT[${d[0]}-${String(d[1]).padStart(2, "0")}-${String(d[2]).padStart(2, "0")}]`;
  if (head.GAMENAME) sgf += `EV[${esc(head.GAMENAME)}]`;
  const r = (head.GAMERESULT || "").match(/^(흑|백)\s*(?:(불계)|(시간)|(\d+)\s*집(반)?)/);
  if (r) sgf += `RE[${r[1] === "흑" ? "B" : "W"}+${r[2] ? "R" : r[3] ? "T" : +r[4] + (r[5] ? .5 : 0)}]`;
  let ha = 0, moves = "";
  for (const line of text.slice(text.indexOf("\\GS")).split(/\r?\n/)) {
    const p = line.trim().split(/\s+/);
    if (p[0] === "INI") ha = parseInt(p[3], 10) || 0;
    else if (p[0] === "STO" && p.length >= 6) {
      const x = +p[4], y = +p[5];
      if (x >= 0 && x < n && y >= 0 && y < n) moves += `;${p[3] === "2" ? "W" : "B"}[${c(x, y)}]`;
    } else if (p[0] === "SKI") moves += `;${moves.lastIndexOf(";B") > moves.lastIndexOf(";W") ? "W" : "B"}[]`;
  }
  if (!Number.isNaN(km)) sgf += `KM[${ha >= 2 ? 0 : km / 10}]`;
  if (ha >= 2 && ha <= 9 && n >= 9) {
    const lo = n >= 13 ? 3 : 2, hi = n - 1 - lo, mid = (n - 1) / 2;
    const pt = {tr: c(hi, lo), bl: c(lo, hi), br: c(hi, hi), tl: c(lo, lo), c: c(mid, mid), l: c(lo, mid), r: c(hi, mid), t: c(mid, lo), b: c(mid, hi)};
    sgf += `HA[${ha}]AB` + (HANDICAP_FOX[ha] || HANDICAP_POINTS[ha]).split(" ").map(k => `[${pt[k]}]`).join("") + "PL[W]";
  }
  return sgf + moves + ")";
}
// 다른 바둑 사이트의 기보 파일(사용자 요청 2026-10-15 "다른 사이트들의 기보 파일도 전부"). 서버별 형식: 한큐·OGS·KGS·대부분 = SGF
// (.sgf, 옛 .mgt도 내용은 SGF), 타이젬 = GIB(위), 위바둑(옛 사이버오로) = NGF, 판다넷 = UGF(.ugf·.ugi). NGF·UGF는 공개 명세가 없어
// 공개 변환기 Sabaki(MIT)·gofish·sgfutils와 같게 읽는다(시험 파일도 Sabaki의 것). 모두 SGF로 바꿔 같은 길로 연다.
const kifuEsc = v => String(v).trim().replace(/[\\\]]/g, "\\$&");
const kifuXY = (x, y, n) => x >= 0 && x < n && y >= 0 && y < n ? String.fromCharCode(97 + x, 97 + y) : "";   // 판 밖 = 쉼
const kifuDate = s => { const d = (s || "").match(/(\d{4})\D?(\d{1,2})\D?(\d{1,2})/); return d ? `DT[${d[1]}-${d[2].padStart(2, "0")}-${d[3].padStart(2, "0")}]` : ""; };
function kifuRank(s) {   // "9DP"·"9p" 프로, "7D*"·"7d" 단, "15K"·"2k?" 급
  const m = (s || "").trim().match(/^(\d{1,2})\s*(DP|P|D|K)/i);
  if (!m) return "";
  const k = m[2].toUpperCase();
  return k === "K" ? `${m[1]}급` : k === "D" ? `${m[1]}단` : `프로 ${m[1]}단`;
}
const kifuPlayer = (side, name, rank) => (name ? `P${side}[${kifuEsc(name)}]` : "") + (kifuRank(rank) ? `${side}R[${kifuRank(rank)}]` : "");
// 위바둑 .ngf: 줄 단위 머리글 — 0 대국 이름, 1 판 크기, 2 백 "이름 9DP", 3 흑, 4 사이트, 5 접바둑 돌 수, 7 덤(정수면 반집: 6 → 6.5),
// 8 날짜 "20170316 [09:37]", 10 결과 "Black wins by 0.5!" · "White wins by  resign!" — 그다음 수순 "PM" + 수 번호 2글자 + 색 +
// 열·행(B = 첫 줄) + 같은 좌표 거꾸로. 옛 파일(머리글 줄마다 "GI")은 0 대국, 1·2 대국자, 5 날짜, 6 판 크기, 7 접바둑, 9 덤.
// 접바둑 돌은 적혀 있지 않다: HA만 넣으면 loadSgf가 놓는다(백 먼저).
const isNgf = text => !/\(\s*;/.test(text) && /(^|\n)\s*PM[A-Z]{2}[BW][A-Z]{2}/i.test(text);
function ngfToSgf(text) {
  const lines = text.split(/\r?\n/).map(s => s.trim()), old = /^GI/.test(lines[0]);
  const h = old ? lines.map(s => s.replace(/^GI/, "")) : lines;
  const [size, ha, km, date, white, black] = old ? [+h[6], +h[7], parseFloat(h[9]), h[5], h[1], h[2]] : [+h[1], +h[5], parseFloat(h[7]), h[8], h[2], h[3]];
  const n = SIZES.includes(size) ? size : 19;
  let sgf = `(;GM[1]FF[4]CA[UTF-8]SZ[${n}]`;
  const who = s => { const p = (s || "").split(/\s+/).filter(Boolean); return p.length > 1 && kifuRank(p[p.length - 1]) ? [p.slice(0, -1).join(" "), p[p.length - 1]] : [p.join(" "), ""]; };
  sgf += kifuPlayer("B", ...who(black)) + kifuPlayer("W", ...who(white)) + kifuDate(date);
  if (h[0] && !/^rated game$/i.test(h[0])) sgf += `EV[${kifuEsc(h[0])}]`;
  if (Number.isFinite(km)) sgf += `KM[${ha >= 2 ? km : km > 0 && Number.isInteger(km) ? km + .5 : km}]`;
  if (ha >= 2 && ha <= 9) sgf += `HA[${ha}]`;
  const res = old ? "" : h[10] || "";
  const win = /black\s+win|white\s+lose|흑\S*\s*승/i.test(res) ? "B" : /white\s+win|black\s+lose|백\S*\s*승/i.test(res) ? "W" : "";
  if (win) sgf += `RE[${win}+${/resign|불계/i.test(res) ? "R" : /time|시간/i.test(res) ? "T" : (res.match(/\d+(\.\d+)?/) || [""])[0]}]`;
  for (const line of lines) {
    const m = line.match(/^PM[A-Z]{2}([BW])([A-Z])([A-Z])/i);
    if (m) sgf += `;${m[1].toUpperCase()}[${kifuXY(m[2].toUpperCase().charCodeAt(0) - 66, m[3].toUpperCase().charCodeAt(0) - 66, n)}]`;
  }
  return sgf + ")";
}
// 판다넷 .ugf·.ugi: [Header] "이름=값"(Size, Hdcp=접바둑,덤 — 덤이 음수면 역덤, PlayerB=이름,급수,…, Date=2019/03/08,…, Winner=B,7.50,
// Title, Place) + [Data] "좌표,색n,수 번호,시간"(좌표 두 글자 A = 첫 줄, CoordinateType=IGS면 행을 아래에서부터 셈, YA처럼 판 밖 = 쉼,
// 수 번호 0 = 접바둑 돌). 검토 파일의 변화도·해설([ReviewNode]·[ReviewComment])은 읽지 않고 실제 대국 수순만.
const isUgf = text => /^\s*(#[^\n]*\n\s*)*\[Header\]/i.test(text) && /\[Data\]/i.test(text);
function ugfToSgf(text) {
  const head = {}, data = [];
  let section = "";
  for (const raw of text.split(/\r?\n|\r/)) {
    const line = raw.trim(), sec = line.match(/^\[(\w+)\]$/);
    if (sec) { section = sec[1].toLowerCase(); continue; }
    if (section === "header") { const i = line.indexOf("="); if (i > 0) head[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim(); }
    else if (section === "data" && line) data.push(line.split(","));
  }
  const size = parseInt(head.size, 10), n = SIZES.includes(size) ? size : 19, igs = /igs/i.test(head.coordinatetype || "");
  const [ha, km] = (head.hdcp || "").split(",").map(parseFloat);
  const xy = c => { const s = (c || "").toUpperCase(), x = s.charCodeAt(0) - 65, y = s.charCodeAt(1) - 65; return kifuXY(x, igs ? n - 1 - y : y, n); };
  let sgf = `(;GM[1]FF[4]CA[UTF-8]SZ[${n}]`;
  for (const [side, key] of [["B", "playerb"], ["W", "playerw"]]) { const p = (head[key] || "").split(","); sgf += kifuPlayer(side, p[0], p[1]); }
  sgf += kifuDate(head.date);
  const title = (head.title || "").split(",").filter(s => s && !/^\d{4}$/.test(s)).join(" ");
  if (title) sgf += `EV[${kifuEsc(title)}]`;
  if (Number.isFinite(km)) sgf += `KM[${km}]`;
  if (ha >= 2 && ha <= 9) sgf += `HA[${ha}]`;
  const w = (head.winner || "").split(","), margin = parseFloat(w[1]);
  if (/^[BW]$/i.test(w[0])) sgf += `RE[${w[0].toUpperCase()}+${Number.isFinite(margin) && margin > 0 ? margin : /r/i.test(w[1] || "") ? "R" : ""}]`;
  else if (/^D$/i.test(w[0])) sgf += "RE[0]";
  const stones = data.filter(d => +d[2] === 0 && /^B/i.test(d[1] || "")).map(d => xy(d[0])).filter(Boolean);
  if (stones.length) sgf += "AB" + stones.map(p => `[${p}]`).join("") + "PL[W]";
  for (const d of data) if (+d[2] > 0 && /^[BW]/i.test(d[1] || "")) sgf += `;${d[1][0].toUpperCase()}[${xy(d[0])}]`;
  return sgf + ")";
}
const kifuToSgf = text => isGib(text) ? gibToSgf(text) : isUgf(text) ? ugfToSgf(text) : isNgf(text) ? ngfToSgf(text) : text;
const KIFU_CHARSETS = {"euc-kr": "euc-kr", "ks_c_5601-1987": "euc-kr", cp949: "euc-kr", uhc: "euc-kr", gb2312: "gb18030", gbk: "gb18030",
  gb18030: "gb18030", cp936: "gb18030", big5: "big5", "shift_jis": "shift_jis", sjis: "shift_jis", cp932: "shift_jis", "windows-31j": "shift_jis",
  "euc-jp": "euc-jp", "utf-8": "utf-8", utf8: "utf-8", "iso-8859-1": "windows-1252", latin1: "windows-1252"};
const KO_COMMON = new Set("이가의는을를에서하고다지기사대한국정김박최조강윤장임신오권황안송류홍전고문양손배백흑승패단급집반불계시간바둑보님선수왕명인천원성배회결준예본리그타젬로큐위아마프민영현진호석철재동우상훈경희연주혜은미유용태수도");
function decodeKifu(buf) {
  const bytes = new Uint8Array(buf);
  try { return new TextDecoder("utf-8", {fatal: true}).decode(bytes); } catch { /* not UTF-8 */ }
  const head = new TextDecoder("windows-1252").decode(bytes.subarray(0, 8192));
  const hint = (head.match(/CA\[([^\]]+)\]/) || head.match(/^\s*Lang=([^\r\n,]+)/im) || [])[1];
  const named = hint && KIFU_CHARSETS[hint.trim().toLowerCase()];
  if (named) try { return new TextDecoder(named).decode(bytes); } catch { /* not known to this browser */ }
  const kr = new TextDecoder("euc-kr").decode(bytes), jp = new TextDecoder("shift_jis").decode(bytes);
  const hangul = kr.match(/[가-힣]/g) || [], kana = (jp.match(/[ぁ-ヿ]/g) || []).length;
  const korean = hangul.length > 0 && hangul.filter(c => KO_COMMON.has(c)).length >= hangul.length * .2;
  if (!korean && kana >= 2 && !jp.includes("�")) return jp;
  if (hangul.length ? !korean : /[一-鿿]/.test(kr)) return new TextDecoder("gb18030").decode(bytes);
  return kr;
}
// SGF 읽기 (= 분석 화면 parseSgf)
function parseSgf(text) {
  let i = 0;
  const skip = () => { while (i < text.length && /\s/.test(text[i])) i++; };
  function props() {
    const p = {}; skip();
    while (i < text.length && /[A-Za-z]/.test(text[i])) {
      let id = ""; while (/[A-Za-z]/.test(text[i])) id += text[i++];
      id = id.replace(/[a-z]/g, ""); skip();
      const vals = [];
      while (text[i] === "[") { i++; let v = ""; while (i < text.length && text[i] !== "]") { if (text[i] === "\\") i++; v += text[i++]; } i++; vals.push(v); skip(); }
      p[id] = (p[id] || []).concat(vals); skip();
    }
    return p;
  }
  function tree() {
    i++; skip(); const nodes = [], vars = [];
    while (text[i] === ";") { i++; nodes.push(props()); skip(); }
    while (text[i] === "(") { vars.push(tree()); skip(); }
    i++; return {nodes, vars};
  }
  i = text.indexOf("("); if (i < 0) throw new Error("SGF 형식이 아닙니다");
  return tree();
}

export const KIFU_ACCEPT = ".sgf,.gib,.ngf,.ugf,.ugi,.mgt";
const KIFU_FILE = /\.(sgf|gib|ngf|ugf|ugi|mgt)$/i;
const cut = (v, n) => (v ? String(v).trim().slice(0, n) || null : null);

// 파일 하나 → {sgf, title, black, white, result, game_date, moves, board_size}. 못 읽으면 회원에게 보여 줄 말로 throw.
export async function readKifuFile(file) {
  if (!KIFU_FILE.test(file.name)) throw new Error("SGF·GIB(타이젬)·NGF·UGF 기보 파일만 올릴 수 있습니다.");
  if (file.size > 4e6) throw new Error("기보 파일이 너무 큽니다.");
  const sgf = kifuToSgf(decodeKifu(await file.arrayBuffer()));
  let tree;
  try { tree = parseSgf(sgf); } catch { throw new Error("기보 파일을 읽지 못했습니다."); }
  const first = tree.nodes[0] || {}, one = (k) => (first[k] || [])[0];
  const size = parseInt(one("SZ") || "19", 10);
  if (!SIZES.includes(size)) throw new Error("19줄·13줄·9줄 기보만 올릴 수 있습니다.");
  let moves = 0;   // the main line: each first branch down to its end
  for (let t = tree; t; t = t.vars[0]) for (const n of t.nodes) if (n.B || n.W) moves++;
  if (!moves) throw new Error("수가 없는 기보입니다.");
  const black = cut(one("PB"), 100), white = cut(one("PW"), 100), date = cut(one("DT"), 40);
  const name = file.name.replace(/\.[^.]+$/, "").trim();
  const title = (black || white ? `${black || "흑"} vs ${white || "백"}${date ? " · " + date : ""}` : date ? "기보 " + date : name || "기보").slice(0, 100);
  return {sgf, title, black, white, result: cut(one("RE"), 60), game_date: date, moves: Math.min(moves, 2000), board_size: size};
}

// 내 기보에 넣는 모양 (= 분석 화면 gzip64): gzip을 base64로
export async function gzip64(text) {
  const buf = new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
  let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

// 내 기보에 저장한 모양(gzip-b64) → SGF 글 (= 분석 화면 gunzip64)
export async function gunzip64(b64) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
}
// SGF → board.js가 그리는 한 판: 본선(가지마다 첫 줄)의 놓은 돌(AB·AW·AE)과 수. 19·13·9줄이 아니면 null
export function mainLine(sgf) {
  const tree = parseSgf(sgf), size = parseInt((tree.nodes[0]?.SZ || ["19"])[0], 10) || 19;
  if (!SIZES.includes(size)) return null;
  const xy = (v) => [v.charCodeAt(0) - 97, v.charCodeAt(1) - 97], on = (v) => v.length === 2 && xy(v).every((i) => i >= 0 && i < size);
  const setup = [], moves = [];
  for (let t = tree; t; t = t.vars[0]) for (const n of t.nodes) {
    if (!moves.length) for (const [k, c] of [["AB", "B"], ["AW", "W"], ["AE", ""]]) for (const v of n[k] || []) {
      const [a, b] = v.split(":"); if (!on(a) || (b && !on(b))) continue;   // "aa:cc" = 네모 범위
      const [x0, y0] = xy(a), [x1, y1] = xy(b || a);
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) setup.push([x, y, c]);
    }
    for (const c of ["B", "W"]) for (const v of n[c] || []) moves.push(on(v) ? [c, ...xy(v)] : [c]);
  }
  return { size, setup, moves };
}
