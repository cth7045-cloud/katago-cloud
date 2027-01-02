// 읽을거리 목록 (2026-12-26 사용자 "AI정석,AI포석,최신 AI,최신 기보 소식,바둑계 이슈,프로기사 행보 … 카테고리 창"): 새 글을 위에 더한다.
// 회원 화면(index.html #read)과 로그인 없이 보는 read/index.html이 같은 목록을 쓴다. 글 = read/<id>.html, 한국어만.
// 화면 = 맨 위 새 글 표지 → 모음집(유료) → 새 글(분류 버튼 + 최신순). 글이 적어도 칸은 그대로 둔다 (사용자 2026-12-26 "예시로 보여준 사진처럼").
// 유료 모음집은 이름·값과 목차(갈래 → 방)만 여기 두고, 레포트의 제목·값·파는 상태는 DB piece_list()에서, 본문은 산 회원에게만 piece_open()으로(read/piece.html).
// 주소: 목록 '' · AI 정석 'joseki/2'(두 번째 갈래) · 방 'joseki/star-33'. 회원 화면은 #read/…, 로그인 없는 화면은 read/#….
{
  const ITEMS = [
    { id: "ai-rule", cat: "AI 소식", date: "2027-01-02", title: "AI를 보면 진다",
      sub: "2027년 중국 바둑의 새 규칙에 AI 조항이 들어갔습니다. 기보만 보고도 잡아낼 수 있을까요. 프로 대국 200판을 카타고에게 물었습니다.",
      // 카타고끼리 둔 바둑의 64수째 오른쪽 위. ai = 카타고가 고른 자리(파란 점)
      black: "cdcnddedfclqmcmdmomqnbnmnnnqocokoloooppcphpiplppqcqgqprcrgrirorq",
      white: "cccldcdpecfbmemrncndnhnjnonpnrodojonoqpdpkpqqdqiqkqlqnqqrhrjrrsq", ai: "rdnfmg", view: [10.3, .4, 18.7, 8.6] },
    { id: "komi-2027", cat: "AI 소식", date: "2026-12-27", title: "AI가 덤을 바꿨다",
      sub: "2027년 1월 1일부터 중국 바둑의 덤이 7집반에서 7집으로 줄고 무승부가 생깁니다. 바둑 AI는 무엇을 보았을까요.",
      // 카타고끼리 두어 흑 184칸·백 177칸으로 끝난 바둑의 왼쪽 위
      black: "fagahaebfbgbhbibecfcgcicddedfdmdaeeefeiejelemebfcfdfefhfifkflfmfagdggghgigkglgahbhhhihjhkhbiciiijikilibjjjkj",
      white: "iajajblbmbhcjckclcmcgdhdidjdkdldgehekeffgfbgcgegfgmgchdhehfhghlhmhdifigihimicjejfjijljmj", view: [-.7, -.7, 11.5, 8.6] },
    { id: "mystery-1", cat: "미스터리", date: "2026-12-26", title: "바둑 AI 미스터리",
      sub: "끝나지 않는 바둑, 신의 한 수, 귀가 붉어진 한 수. 전설로 남은 장면을 카타고에게 다시 물었습니다.",
      // 표지 그림: 흑·백 자리(두 글자씩)와 보이는 범위 [왼쪽, 위, 오른쪽, 아래] — 안성준–최철한 2013년의 장생
      black: "qddceqdhcdepiqicdddediegfgecfhfdgdidhehfbheibcbiadeeacedfbifjegacjbkbjclabccebda",
      white: "ppcpcekcdqcnocdgcgefdfgegcffhdhcibjcbgchbfaefcagfebdcigbhbckdjbebbcbdbba", view: [-.7, -.7, 11.5, 8.6] },
  ];
  const CATS = ["미스터리", "AI 소식", "기보 소식", "바둑계"];
  const PRICES = [["간단", "2,000원"], ["상세", "5,000원"]];   // 한 권에 두 가지 (사용자 2026-12-26 "5000원 하나 더 추가할까")
  const BOOKS = [   // 설명 문장은 넣지 않음 (사용자 2026-12-26 "설명을 빼자")
    { id: "joseki", title: "AI 정석", black: "ddcd", white: "ccdc", view: [-.7, -.7, 6.4, 8.4] },
    { title: "AI 포석", black: "ddpdcnqnqfjddk", white: "ppdpfqkqnccfpk", view: [-.7, -.7, 14, 18.7] },
  ];
  // AI 정석의 목차 (사용자 2026-12-31 "목차를 둬서 예쁘게 배열해야해 … 1. 화점정석 2.소목정석 3.삼삼정석 4.외목정석 5.고목정석 … 방을 또 만들고"):
  // 갈래 [이름, 귀의 돌, 방들], 방 [열쇠, 이름, 상대 돌]. 자리는 왼쪽 위 귀. 열쇠는 DB read_pieces.room이 가리키므로 바꾸지 않는다(이름·차례는 바꿔도 됨)
  const TOC = [
    ["화점 정석", "dd", [["star-33", "삼삼 침입", "cc"], ["star-keima", "날일자 걸침", "fc"]]],
    ["소목 정석", "cd", [["komoku-keima", "날일자 걸침", "ec"], ["komoku-one", "한 칸 걸침", "ed"], ["komoku-big", "눈목자 걸침", "fc"], ["komoku-two", "두 칸 걸침", "fd"]]],
    ["삼삼 정석", "cc", [["sansan-shoulder", "어깨짚기", "dd"], ["sansan-keima", "날일자 걸침", "ed"], ["sansan-one", "한 칸 걸침", "ec"], ["sansan-big", "눈목자 걸침", "fd"], ["sansan-two", "두 칸 걸침", "fc"]]],
    ["외목 정석", "ec", [["oemok-34", "소목 걸침", "cd"], ["oemok-33", "삼삼 침입", "cc"], ["oemok-44", "화점 걸침", "dd"]]],
    ["고목 정석", "ed", [["gomok-34", "소목 걸침", "cd"], ["gomok-33", "삼삼 침입", "cc"]]],
  ];
  const ROOMS = TOC.flatMap(([t, b, l], i) => l.map(([key, name, w], j) => ({ key, name, no: `${i + 1}-${j + 1}`, chapter: i, in: t, black: b, white: w })));
  const HOME = new URL(".", document.currentScript.src).href;
  const at = (s) => (s || "").match(/../g)?.map((p) => [p.charCodeAt(0) - 97, p.charCodeAt(1) - 97]) || [];
  function pic(it) {
    const [a, b, c, d] = it.view, line = [];
    for (let i = 0; i < 19; i++) line.push(`<path d="M${i} 0V18M0 ${i}H18" stroke="#5a3d12" stroke-width="${i % 18 ? .035 : .075}"/>`);
    for (const x of [3, 9, 15]) for (const y of [3, 9, 15]) line.push(`<circle cx="${x}" cy="${y}" r=".1" fill="#5a3d12"/>`);
    const stone = (fill) => ([x, y]) => `<circle cx="${x + .03}" cy="${y + .06}" r=".47" fill="#000" opacity=".19"/><circle cx="${x}" cy="${y}" r=".47" fill="${fill}"/>`;
    return `<svg viewBox="${a} ${b} ${c - a} ${d - b}" preserveAspectRatio="xMinYMin slice" aria-hidden="true">${line.join("")}${at(it.black).map(stone("#1b1a18")).join("")}${at(it.white).map(stone("#faf8f2")).join("")}${at(it.ai).map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".47" fill="#1f73d8"/>`).join("")}</svg>`;
  }
  // 정석 그림: 귀에서 x·y줄까지. 레포트의 표지는 DB의 그림(z 놓인 돌 + s 수순, 흑 대문자·백 소문자)
  const cut = (black, white, x = 6.45, y = 6.45) => pic({ black, white, view: [-.75, -.75, x, y] });
  const cover = (f) => { const m = `${f?.z || ""} ${f?.s || ""}`.match(/\b[A-Sa-s]{2}\b/g) || []; return cut(m.filter((k) => k[0] < "a").join("").toLowerCase(), m.filter((k) => k[0] >= "a").join(""), 8.25); };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), won = (n) => `${Number(n).toLocaleString("ko-KR")}원`, no = (n) => `<span class="rd-no">${n}</span>`;
  const day = (s) => { const [, m, d] = s.split("-").map(Number); return `${m}월 ${d}일`; };
  const url = (it) => `${HOME}${it.id}.html`;
  // pieces = piece_list()의 답(아직 못 읽었으면 null), to(주소) = 연결, op = 운영 관리자(숨김·준비 중인 글도 열림)
  const many = (l) => { const n = l.filter((x) => x.sale === "on" || x.owned).length; return n ? `레포트 ${n}편` : "준비 중"; };
  const book = (k, pieces, to) => { const body = `${pic(k)}<div><b>${k.title}</b><small>${k.id && !pieces ? "&nbsp;" : many((pieces || []).filter((x) => x.book === k.id))}</small><dl>${PRICES.map(([n, p]) => `<dt>${n}</dt><dd>${p}</dd>`).join("")}</dl></div>`;
    return k.id ? `<a class="rd-book" href="${to(k.id)}">${body}</a>` : `<div class="rd-book">${body}</div>`; };
  const rep = (x, i, op) => {   // 방 안의 한 편. 준비 중인 글은 못 누름
    const open = x.sale === "on" || x.owned || op, body = `${cover(x.cover)}<div><b>${i === null ? "" : no(i + 1)}${esc(x.title)}</b><p>${esc(x.lead)}</p></div><em>${x.owned ? "구매함" : x.sale === "on" ? won(x.price) : x.sale === "off" ? "숨김" : "준비 중"}</em>`;
    return open ? `<a class="rd-rep" href="${HOME}piece.html#${esc(x.id)}">${body}</a>` : `<div class="rd-rep wait">${body}</div>`;
  };
  function toc(pieces, c, to, op) {   // 갈래 다섯과 고른 갈래의 방들
    const mine = (pieces || []).filter((x) => x.owned);
    return `<nav class="rd-toc" aria-label="목차">${TOC.map(([t, b], i) => `<a href="${to(`joseki/${i + 1}`)}"${i === c ? ' aria-current="page"' : ""}>${cut(b, "")}<b>${no(i + 1)}${t}</b></a>`).join("")}</nav>`
      + `<h2 class="rd-h2">${no(c + 1)}${TOC[c][0]}</h2><div class="rd-rooms">${ROOMS.filter((r) => r.chapter === c).map((r) => {
        const l = (pieces || []).filter((x) => x.room === r.key), body = `${cut(r.black, r.white)}<span><b>${no(r.no)}${r.name}</b><small>${pieces ? many(l) : "&nbsp;"}</small></span>`;
        return l.length ? `<a class="rd-room" href="${to(`joseki/${r.key}`)}">${body}</a>` : `<div class="rd-room wait">${body}</div>`; }).join("")}</div>`
      + (mine.length ? `<h2 class="rd-h2">내 레포트</h2><div>${mine.map((x) => rep(x, null, op)).join("")}</div>` : "");
  }
  function room(pieces, r, op) {
    const l = (pieces || []).filter((x) => x.room === r.key), long = l.filter((x) => x.tier === "long");
    const vol = (x) => { const open = x && (x.sale === "on" || x.owned || op), body = `${cut(r.black, r.white)}<span><b>${x ? esc(x.title) : `${r.in.slice(0, 2)} ${r.name}`}</b><small>${x?.owned ? "구매함" : `5,000원${x?.sale === "on" ? "" : x?.sale === "off" ? " · 숨김" : " · 준비 중"}`}</small></span>`;
      return open ? `<a class="rd-vol" href="${HOME}piece.html#${esc(x.id)}">${body}</a>` : `<div class="rd-vol">${body}</div>`; };
    return `<div class="rd-reps">${l.filter((x) => x.tier !== "long").map((x, i) => rep(x, i, op)).join("") || `<p class="rd-none">${pieces ? "아직 레포트가 없습니다." : "불러오는 중…"}</p>`}</div>
      <h2 class="rd-h2">상세편</h2>${(long.length ? long : [null]).map(vol).join("")}`;
  }
  const row = (it) => `<a class="rd-row" href="${url(it)}"><span><small>${it.cat}<em>${day(it.date)}</em></small><b>${it.title}</b><span class="rd-sub">${it.sub}</span></span>${pic(it)}</a>`;
  // el에 그림. o = { path 주소, to 주소를 연결로, pieces, op, head 제목 자리, back 돌아가기 연결, items 시험용 글 목록 }
  window.kcRead = function (el, o = {}) {
    const items = o.items || ITEMS, to = o.to || ((p) => `#${p}`), [a, b] = (o.path || "").split("/");
    const r = a === "joseki" && ROOMS.find((x) => x.key === b), c = a !== "joseki" ? -1 : r ? r.chapter : TOC[b - 1] ? b - 1 : 0;
    if (o.head) o.head.innerHTML = r ? no(r.no) + r.name : c >= 0 ? "AI 정석" : "읽을거리";
    if (o.back) { o.back.classList.toggle("hidden", c < 0); if (c >= 0) { o.back.href = to(r ? `joseki/${c + 1}` : ""); o.back.textContent = `‹ ${r ? r.in : "읽을거리"}`; } }
    if (c >= 0) { el.innerHTML = r ? room(o.pieces, r, o.op) : toc(o.pieces, c, to, o.op); return; }
    const top = items[0], was = el.querySelector('.rd-cats [aria-pressed="true"]')?.dataset.c || "";   // 표지에 나온 글도 '전체'에 그대로 넣음 (사용자 2026-12-27 "이거도 전체 카테고리에 넣어줘")
    el.innerHTML = `<a class="rd-top" href="${url(top)}"><span class="rd-copy"><small>새 글 · ${top.cat}</small><b>${top.title}</b><span>${top.sub}</span></span>${pic(top)}</a>`
      + `<h2 class="rd-h2">모음집</h2><div class="rd-books">${BOOKS.map((k) => book(k, o.pieces, to)).join("")}</div>`
      + `<div class="rd-hd"><h2 class="rd-h2">새 글</h2><div class="rd-cats" role="group" aria-label="분류">${["", ...CATS].map((k) => `<button type="button" data-c="${k}">${k || "전체"}</button>`).join("")}</div></div><div class="rd-list" aria-live="polite"></div>`;
    const show = (cat) => {
      for (const k of el.querySelectorAll(".rd-cats button")) k.setAttribute("aria-pressed", k.dataset.c === cat);
      el.querySelector(".rd-list").innerHTML = items.filter((it) => !cat || it.cat === cat).map(row).join("") || `<p class="rd-none">아직 글이 없습니다.</p>`;
    };
    show(was);
    el.querySelector(".rd-cats").onclick = (e) => { const k = e.target.closest("button"); if (k) show(k.dataset.c); };
  };
  window.kcRead.ROOMS = ROOMS;   // 관리자 › 읽을거리(방 고르기)와 글 화면(돌아갈 방)
}
