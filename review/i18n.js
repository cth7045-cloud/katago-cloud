// 바둑 복기 사이트의 i18n.js (2026-12-21): 복기는 한국어로만 쓰므로 이 사이트는 한국어 화면만 둔다. 복사해 쓰는 분석 화면
// (analysis.html)이 읽는 window.kgvLang만 한국어 그대로 내준다 (KataGo Cloud의 i18n.js에서 lang = "ko"인 경우와 같음).
(function () {
  const api = { lang: "ko", locale: "ko-KR", list: [["ko", "한국어"]], set() {}, t: (s) => s, untr: (s) => s, picker() {} };
  window.kgvLang = api;
  document.documentElement.lang = "ko";
})();
