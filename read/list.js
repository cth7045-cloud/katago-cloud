// 읽을거리 목록 (2026-12-26 사용자 "AI정석,AI포석,최신 AI,최신 기보 소식,바둑계 이슈,프로기사 행보 … 카테고리 창"): 새 글을 위에 더한다.
// 회원 화면(index.html #read)과 로그인 없이 보는 read/index.html이 같은 목록을 쓴다. 글 = read/<id>.html, 한국어만.
// cat = 미스터리 · AI 소식 · 기보 소식 · 바둑계 (글이 두 분류 이상일 때 분류 버튼이 나옴). 유료 모음집(AI 정석·AI 포석, 2,000원)은
// 본문이 공개되면 안 되므로 여기 두지 않고, 만들 때 DB에서 읽는다.
{
  const ITEMS = [
    { id: "mystery-1", cat: "미스터리", date: "2026-12-26", title: "바둑 AI 미스터리",
      sub: "끝나지 않는 바둑, 신의 한 수, 귀가 붉어진 한 수. 전설로 남은 장면을 카타고에게 다시 물었습니다.",
      // 표지 그림: 흑·백 자리(두 글자씩)와 보이는 범위 [왼쪽, 위, 오른쪽, 아래] — 안성준–최철한 2013년의 장생
      black: "qddceqdhcdepiqicdddediegfgecfhfdgdidhehfbheibcbiadeeacedfbifjegacjbkbjclabccebda",
      white: "ppcpcekcdqcnocdgcgefdfgegcffhdhcibjcbgchbfaefcagfebdcigbhbckdjbebbcbdbba", view: [-.7, -.7, 11.5, 8.6],
      parts: [["ko3", "승자 없이 끝난 바둑"], ["m37", "1만분의 1이던 수, 지금은 1순위"], ["m78", "신의 한 수는 통하지 않는 수였다"], ["ear", "귀가 붉어진 한 수, AI의 눈에는"],
        ["h120", "300년째 풀고 있는 한 문제"], ["ring", "AI에게 아홉 점을 접어 주고 이긴 사람"], ["master", "정체를 숨긴 60연승"], ["komi", "완벽한 덤은 몇 집일까"]] },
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
  const url = (it, part) => `${HOME}${it.id}.html${part ? "#" + part : ""}`;
  const row = (it) => `<a class="rd-row" href="${url(it)}"><span><small>${it.cat}<em>${day(it.date)}</em></small><b>${it.title}</b><span class="rd-sub">${it.sub}</span></span>${pic(it)}</a>`;
  window.kcRead = function (el, items = ITEMS) {
    const [top, ...rest] = items, cats = [...new Set(items.map((it) => it.cat))];
    let cat = "";
    const list = () => { el.querySelector(".rd-list").innerHTML = (cat ? items.filter((it) => it.cat === cat) : rest).map(row).join(""); };
    el.innerHTML = `<a class="rd-top" href="${url(top)}"><span class="rd-copy"><small>새 글 · ${top.cat}</small><b>${top.title}</b><span>${top.sub}</span></span>${pic(top)}</a>`
      + (top.parts ? `<nav class="rd-parts" aria-label="${top.title} 차례">${top.parts.map(([id, t]) => `<a href="${url(top, id)}">${t}</a>`).join("")}</nav>` : "")
      + (rest.length ? `<div class="rd-hd"><h2>지난 글</h2>${cats.length > 1 ? `<div class="rd-cats" role="group" aria-label="분류">${["", ...cats].map((c) => `<button type="button" data-c="${c}" aria-pressed="${!c}">${c || "전체"}</button>`).join("")}</div>` : ""}</div><div class="rd-list"></div>` : "");
    if (!rest.length) return;
    list();
    el.querySelector(".rd-cats")?.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      cat = b.dataset.c;
      for (const x of b.parentNode.children) x.setAttribute("aria-pressed", x === b);
      list();
    });
  };
}
