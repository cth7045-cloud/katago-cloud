// 첫 화면 예시 대국: 야스다(혼인보) 슈사쿠 4단 대 이노우에 겐난 인세키 8단, 1846년 — 흑 127수 '이적(耳赤)의 수', 325수 흑 2집 승.
// 수순은 기보실 명국 'J02'(CWI Shusaku/126.sgf)와 같음. 흑부터 번갈아 두며 좌표 두 글자씩.
const SEQ =
  "qddcpqoccpcfepqopenppoppopqpoqoopnqqnqonpmomplmpmqolpklqlrkrlpkqqrrrrsmrnrprpsqsnomoqrrmrlqslomnqrqmorqlqjrjrirklnmmqirqjnlsnsgqgo" +
  "ckkcicpcnjkeogohpbqbngmimjndphqgpghqhririqhpjrfclcldmclbmbmdqfpfqhrgrhshrfsgpjpioiojniqkokqekbjbkajcobjaladbccfecngrisfqiojiebfbeg" +
  "djdkejcjdhijhmgjehflfgerdmfndngnjjjkkkiiikjlkliljhcodoihhnhlbldgghchigeccrfdgdedgcbkcmgsgplikginljlggmjfjgimfmkflfmflegfhfffgglkkj" +
  "kmlmlljmgeheefeacbfrfsdrqaraparbdagifjfifagaglekemhoelenjokncilhmhmgdieilgqnrnreslmgbmamlgeqesmghagblgdshsmgsjsilgsrsqmghdhblgroso" +
  "mgssqslgsnrpmgclbnlgmlmkmgpjsflgnnnlmgibialgncnbmgjdkdlgmanamgqcrclgjsksmghcidlgfkhjmghhhglggkhkmgaklgalbmnfodkimskpipjplrojmreasr";
export const SAMPLE = {
  size: 19, key: 127,
  moves: SEQ.match(/../g).map((m, i) => [i % 2 ? "W" : "B", m.charCodeAt(0) - 97, m.charCodeAt(1) - 97]),
};
