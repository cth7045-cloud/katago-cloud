// 읽을거리 목록 (2026-12-26 사용자 "AI정석,AI포석,최신 AI,최신 기보 소식,바둑계 이슈,프로기사 행보 … 카테고리 창"): 새 글을 위에 더한다.
// 회원 화면(index.html #read)과 로그인 없이 보는 read/index.html이 같은 목록을 쓴다. 글 = read/<id>.html, 한국어만.
// 화면 = 맨 위 새 글 표지 → 모음집(유료) → 새 글(분류 버튼 + 최신순). 글이 적어도 칸은 그대로 둔다 (사용자 2026-12-26 "예시로 보여준 사진처럼").
// 유료 모음집은 이름·값만 여기 두고, 본문은 공개되면 안 되므로 DB에 둔다. 아직 책이 없어 '준비 중'(누를 수 없음).
{
  const ITEMS = [
    { id: "komi-2027", cat: "AI 소식", date: "2026-12-27", title: "AI가 덤을 바꿨다",
      sub: "1월 1일부터 중국 바둑의 덤이 7집반에서 7집으로 줄고 무승부가 생깁니다. 바둑 AI는 무엇을 보았을까요.",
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
    { title: "AI 정석", black: "ddcd", white: "ccdc", view: [-.7, -.7, 6.4, 8.4] },
    { title: "AI 포석", black: "ddpdcnqnqfjddk", white: "ppdpfqkqnccfpk", view: [-.7, -.7, 14, 18.7] },
  ];
  const HOME = new URL(".", document.currentScript.src).href;
  const at = (s) => (s || "").match(/../g)?.map((p) => [p.charCodeAt(0) - 97, p.charCodeAt(1) - 97]) || [];
  function pic(it) {
    const [a, b, c, d] = it.view, line = [];
    for (let i = 0; i < 19; i++) line.push(`<path d="M${i} 0V18M0 ${i}H18" stroke="#5a3d12" stroke-width="${i % 18 ? .035 : .075}"/>`);
    for (const x of [3, 9, 15]) for (const y of [3, 9, 15]) line.push(`<circle cx="${x}" cy="${y}" r=".1" fill="#5a3d12"/>`);
    const stone = (fill) => ([x, y]) => `<circle cx="${x + .03}" cy="${y + .06}" r=".47" fill="#000" opacity=".19"/><circle cx="${x}" cy="${y}" r=".47" fill="${fill}"/>`;
    return `<svg viewBox="${a} ${b} ${c - a} ${d - b}" preserveAspectRatio="xMinYMin slice" aria-hidden="true">${line.join("")}${at(it.black).map(stone("#1b1a18")).join("")}${at(it.white).map(stone("#faf8f2")).join("")}</svg>`;
  }
  const day = (s) => { const [, m, d] = s.split("-").map(Number); return `${m}월 ${d}일`; };
  const url = (it) => `${HOME}${it.id}.html`;
  const book = (k) => `<div class="rd-book">${pic(k)}<div><b>${k.title}</b><small>준비 중</small><dl>${PRICES.map(([n, p]) => `<dt>${n}</dt><dd>${p}</dd>`).join("")}</dl></div></div>`;
  const row = (it) => `<a class="rd-row" href="${url(it)}"><span><small>${it.cat}<em>${day(it.date)}</em></small><b>${it.title}</b><span class="rd-sub">${it.sub}</span></span>${pic(it)}</a>`;
  window.kcRead = function (el, items = ITEMS) {
    const top = items[0], rest = items.length > 1 ? items.slice(1) : items;   // 표지에 나온 글은 '전체'에서 뺌 (한 편뿐이면 그대로)
    el.innerHTML = `<a class="rd-top" href="${url(top)}"><span class="rd-copy"><small>새 글 · ${top.cat}</small><b>${top.title}</b><span>${top.sub}</span></span>${pic(top)}</a>`
      + `<h2 class="rd-h2">모음집</h2><div class="rd-books">${BOOKS.map(book).join("")}</div>`
      + `<div class="rd-hd"><h2 class="rd-h2">새 글</h2><div class="rd-cats" role="group" aria-label="분류">${["", ...CATS].map((c) => `<button type="button" data-c="${c}">${c || "전체"}</button>`).join("")}</div></div><div class="rd-list" aria-live="polite"></div>`;
    const show = (cat) => {
      for (const b of el.querySelectorAll(".rd-cats button")) b.setAttribute("aria-pressed", b.dataset.c === cat);
      el.querySelector(".rd-list").innerHTML = (cat ? items.filter((it) => it.cat === cat) : rest).map(row).join("") || `<p class="rd-none">아직 글이 없습니다.</p>`;
    };
    show("");
    el.querySelector(".rd-cats").onclick = (e) => { const b = e.target.closest("button"); if (b) show(b.dataset.c); };
  };
}
