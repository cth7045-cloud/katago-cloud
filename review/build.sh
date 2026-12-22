#!/bin/sh
# 바둑 복기 사이트(https://baduk-review.onrender.com, Render 정적 사이트 baduk-review) 빌드 — 2026-12-21.
# Render가 저장소 맨 위에서 `sh review/build.sh`를 돌리고 review/dist 를 올린다. 이 폴더의 파일 + KataGo Cloud와 함께 쓰는 파일
# (로그인·DB 연결 app.js·config.js, 모양 style.css·theme.js, 사업자 정보 biz.js, 앱 아이콘 icons/) + 리포트 보기·편집용 분석 화면(analysis.html, 그 그림 assets/).
# 2026-12-22: 첫 화면·요청 창의 바둑판 board.js, 예시 대국 sample.js, 리포트 보기 둘레 색 report.css(복사본 </head> 앞에 넣음), admin.html(예전 주소 → 메인 화면의 작업장).
# 분석 화면은 <html lang="ko">에 data-site="review"를 붙여 복사한다 — 그 표시가 있으면 복기 리포트 보기(#rvview=)와 관리자의 편집(#rvedit=)만 하는 화면이 된다(analysis.html REVIEW_SITE).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")
out="$here/dist"
rm -rf "$out"
mkdir -p "$out/icons"
cp "$here/index.html" "$here/admin.html" "$here/review.css" "$here/report.css" "$here/kifu.js" "$here/board.js" "$here/sample.js" "$here/i18n.js" "$here/sw.js" "$here/manifest.json" "$here/robots.txt" "$here/sitemap.xml" "$out/"
cp "$root"/icons/*.png "$out/icons/"
for f in app.js config.js style.css theme.js biz.js; do cp "$root/$f" "$out/"; done
cp -R "$root/assets" "$out/assets"
sed -e 's/^<html lang="ko">$/<html lang="ko" data-site="review">/' -e 's#^</head>$#<link rel="stylesheet" href="report.css">\n</head>#' "$root/analysis.html" > "$out/analysis.html"
grep -q '^<html lang="ko" data-site="review">$' "$out/analysis.html" || { echo 'build: analysis.html has no <html lang="ko"> line' >&2; exit 1; }
grep -q '^<link rel="stylesheet" href="report.css">$' "$out/analysis.html" || { echo 'build: analysis.html has no </head> line' >&2; exit 1; }
echo "build: $(find "$out" -type f | wc -l) files in review/dist"
