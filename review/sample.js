// 첫 화면 예시 리포트 (2026-12-22 사용자 "내가 직접 만든거야 이걸 토대로 만들어줘"): 운영자가 쓴 복기 리포트에서 장면 4개를 그대로 옮긴 것.
// 해설·제목·등급·참고도 수순·그림은 운영자의 글이므로 고치거나 새로 지어 넣지 않는다. 대국자 이름은 어디에도 적지 않는다(흑·백으로만).
// SEQ = 2점 접바둑의 1~208수(마지막 장면까지), 백부터 번갈아 두며 좌표 두 글자씩.
const SEQ =
  "ppdccefdcccbddeccnclenfpdkdleldmeodndocpepcobnbjcidrereqfqdqfremgofnfonqfmflgmeknplqlpkpmqmrmpkqnrhpgphqkojojnknloiniojmiphoiqirbl" +
  "djbkckcjbicrdsbqbpaqapbmhngnancsamesalakchqfndefehgfidifqhpgqkqmokpjqjpkpiojoinjngqdqcrcpcrdkekflfjejdlekdlgmflhjgjfmmnlminiljkjlk" +
  "llkkkljkjlbcbdcdilhmikijhjiihihhihghjjjhigmhnhlikhkijimknkmlrgohogqlqirmqnrnroriphrkqipisksjsnslsosmplccedbecfbfgcfcfegdhcicibjbkb" +
  "jclnlroqnnnmmnonheggrbsbqb";
const LETTERS = "ABCDEFGHJKLMNOPQRST";
const line = (names) => names.split(" ").map((s, i) => [i % 2 ? "W" : "B", LETTERS.indexOf(s[0]), 19 - Number(s.slice(1))]);   // 참고도 수순 (모두 흑부터)

export const SAMPLE = {
  size: 19,
  setup: [[15, 3, "B"], [3, 15, "B"]],
  moves: SEQ.match(/../g).map((m, i) => [i % 2 ? "B" : "W", m.charCodeAt(0) - 97, m.charCodeAt(1) - 97]),
  // no = 리포트의 장면 번호, crop = 보이는 줄 [x0, x1, y0, y1] (없으면 판 전체), items = 운영자가 얹은 그림
  scenes: [
    { no: 1, move: 16, grade: "blunder", text: "이 정석을 처음 접할 때 많이 나오는 실수이다. 어떻게 받아야 하는지 알아보자.", refs: [
      { title: "왜 안 좋은가?", line: line("D7 D6 E7 F7 E9 C9 F8 B8"), crop: [0, 10, 8, 18], items: [{ k: "dim", p: [4, 11] }],
        text: "흑은 빈삼각을 둔 이유가 3,5로 끊고 백이 7로 이을 때 한점을 잡겠단 뜻인데 이는 백이 6으로 한점을 버리는 수가 있어 통하지 않는다. 애초에 빈삼각 형태는 좋지 않다." },
      { title: "어떻게 두어야 하는가?", line: line("C9 D10 C10 D11 C12"), crop: [0, 8, 4, 12],
        text: "가장 많이 나오는 정석 형태이다. 흑은 실리를 차지하고 백은 세력을 얻는 진행이다." },
    ] },
    { no: 6, move: 48, grade: "mistake", text: "약간 미흡한 지킴이다.", refs: [
      { title: "왜 미흡한가?", line: line("L3 O2 P3 M2"), crop: [8, 18, 8, 18], items: [{ k: "tr", p: [13, 16] }, { k: "sq", p: [12, 17] }],
        text: "백이 2로 끊을 때 □가 끊기는 것이 남아 있기 때문에 △를 살릴 수 없다." },
      { title: "흑의 최선", line: line("L2 O2 P3"), crop: [8, 18, 8, 18], items: [{ k: "sq", p: [12, 17] }, { k: "tr", p: [13, 16] }],
        text: "아까와 달리 □가 끊기는 것이 사라져서 △를 살릴 수 있다." },
    ] },
    { no: 8, move: 90, grade: "mistake", text: "지킬 필요가 없는 자리", refs: [
      { title: "양수겸장", line: line("G14"), items: [
          { k: "tr", c: "green", p: [2, 2] }, { k: "tr", c: "green", p: [3, 3] }, { k: "tr", c: "green", p: [2, 4] }, { k: "tr", c: "green", p: [4, 5] },
          { k: "pen", c: "green", pts: [[4.49, 1.65], [4.57, 1.72], [4.64, 1.8], [4.75, 1.88], [4.89, 1.95], [5.01, 2.03], [5.1, 2.11], [5.2, 2.19], [5.3, 2.27], [5.39, 2.35], [5.48, 2.43], [5.58, 2.5],
            [5.67, 2.59], [5.78, 2.71], [5.86, 2.8], [5.93, 2.89], [6, 2.99], [6.07, 3.09], [6.14, 3.2], [6.2, 3.31], [6.27, 3.42], [6.33, 3.53], [6.39, 3.64], [6.46, 3.72], [6.53, 3.81], [6.59, 3.92],
            [6.66, 4.02], [6.72, 4.13], [6.78, 4.24], [6.85, 4.35], [6.89, 4.46], [6.93, 4.56], [6.97, 4.66], [7.02, 4.84], [7.06, 5.03], [7.07, 5.19], [7.06, 5.33], [7.04, 5.46], [7.03, 5.57]] },
          { k: "ar", c: "green", a: [6, 3], b: [8, 2] }, { k: "ar", c: "green", a: [7, 5], b: [9, 4] }, { k: "ar", c: "green", a: [7, 4], b: [9, 3] }],
        text: "흑 1로 두면서 좌상귀 백을 압박하면서 동시에 상변쪽에 힘을 실어줄 수 있다." },
      { title: "참고", line: line("G14 D11 E12 E10 E11 D9 D12"), crop: [0, 12, 0, 12],
        text: "백이 두점을 살리는 건 장문으로 잡힌다." },
    ] },
    { no: 18, move: 208, grade: "mistake", text: "끝내기의 작은 디테일", refs: [
      { title: "실전의 문제점", line: line("R18 S19 R19 T17"), crop: [10, 18, 0, 8],
        text: "백이 2로 젖혀서 반집짜리 패를 만들 수 있다." },
      { title: "올바른 끝내기", line: line("S19 T17 R18"), crop: [10, 18, 0, 8],
        text: "1로 빠져야 패 없이 완전한 한집을 얻을 수 있다." },
    ] },
  ],
};
