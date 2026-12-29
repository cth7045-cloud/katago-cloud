#!/bin/sh
# 바둑 복기 사이트(https://baduk-review.onrender.com, Render 정적 사이트 baduk-review) 빌드 — 2026-12-21.
# Render가 저장소 맨 위에서 `sh review/build.sh`를 돌리고 review/dist 를 올린다. 이 폴더의 파일 + KataGo Cloud와 함께 쓰는 파일
# (로그인·DB 연결 app.js·config.js, 모양 style.css·theme.js, 사업자 정보 biz.js) + 리포트 보기·편집용 분석 화면(analysis.html, 그 그림 assets/).
# 2026-12-22: 첫 화면·요청 창의 바둑판 board.js, 예시 대국 sample.js, 리포트 보기 둘레 색 report.css(복사본 </head> 앞에 넣음), admin.html(예전 주소 → 메인 화면의 작업장).
# 분석 화면은 <html lang="ko">에 data-site="review"를 붙여 복사한다 — 그 표시가 있으면 복기 리포트 보기(#rvview=)와 관리자의 편집(#rvedit=)만 하는 화면이 된다(analysis.html REVIEW_SITE).
# 앱 아이콘은 이 사이트 것(review/icons/, 2026-12-23 "아이콘이 똑같으면 … 헷갈리는 거 같아"): 파일 이름이 KataGo Cloud의 icons/와 같아서 함께 쓰는 style.css·analysis.html이
# 그대로 가리킨다. 복사할 때 버전(V, index.html·manifest.json의 ?v=와 같게)을 붙이고, 위 막대 로고(.mark)는 작은 크기용 96px 그림으로 바꾼다.
set -eu
V=3
here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")
out="$here/dist"
rm -rf "$out"
mkdir -p "$out/icons"
cp "$here/index.html" "$here/admin.html" "$here/review.css" "$here/report.css" "$here/kifu.js" "$here/board.js" "$here/sample.js" "$here/i18n.js" "$here/sw.js" "$here/manifest.json" "$here/robots.txt" "$here/sitemap.xml" "$out/"
cp "$here"/icons/*.png "$out/icons/"
for f in app.js config.js theme.js biz.js; do cp "$root/$f" "$out/"; done
icons="s#icons/icon-\([a-z]*\)-192\.png#icons/icon-\1-96.png#g; s#icons/icon-\([a-z0-9-]*\)\.png#icons/icon-\1.png?v=$V#g"
sed -e "$icons" "$root/style.css" > "$out/style.css"
cp -R "$root/assets" "$out/assets"
mkdir -p "$out/read"; cp "$root/read/edit.html" "$root/read/edit.js" "$root/read/piece.css" "$root/read/piece.js" "$out/read/"   # 정석 글 편집 화면(운영 관리자만, 2026-12-29) — 두 사이트 어디서든 열리게
sed -e "$icons" -e 's/^<html lang="ko">$/<html lang="ko" data-site="review">/' -e 's#^</head>$#<link rel="stylesheet" href="report.css">\n</head>#' "$root/analysis.html" > "$out/analysis.html"
grep -q '^<html lang="ko" data-site="review">$' "$out/analysis.html" || { echo 'build: analysis.html has no <html lang="ko"> line' >&2; exit 1; }
grep -q '^<link rel="stylesheet" href="report.css">$' "$out/analysis.html" || { echo 'build: analysis.html has no </head> line' >&2; exit 1; }
for f in index.html manifest.json style.css analysis.html; do   # 가리키는 아이콘이 모두 있는지, 버전이 같은지
  for i in $(grep -o 'icons/icon-[a-z0-9-]*\.png[?v=0-9]*' "$out/$f" | sort -u); do
    [ -f "$out/${i%%\?*}" ] && [ "${i##*\?}" = "v=$V" ] || { echo "build: $f -> $i" >&2; exit 1; }
  done
done
echo "build: $(find "$out" -type f | wc -l) files in review/dist"
