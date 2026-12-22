# KataGo 클라우드 (웹사이트)

회원마다 전용 GPU(Vast.ai)를 빌려 KataGo로 바둑을 분석하는 서비스의 정적 웹사이트입니다.

- `index.html` 회원가입·로그인, GPU 시작·종료, 사용 내역
- `admin.html` 관리자: 잔액 충전·차감, GPU 강제 종료
- `analysis.html` 분석 화면 (LizzieYzy Next와 같은 배치)
- `guide.html` 사용 가이드, `licenses.html` 오픈소스 고지
- `manifest.json`, `sw.js`, `icons/` 홈 화면에 앱으로 설치(PWA)와 GPU 준비 알림 — sw.js는 아무것도 캐시하지 않음
- 서버는 Supabase(로그인·DB·Edge Function)에 있습니다. `config.js`의 값은 공개용 키입니다.

이 폴더는 KataGoVast 프로젝트의 `web/`에서 만들어집니다 (`tools/build_web.py`).

## 라이선스
`analysis.html`과 `assets/`의 바둑판·돌·배경 그림은 LizzieYzy Next(GPL-3.0)에서 가져온 것이므로
GNU GPL v3.0을 따릅니다. 자세한 내용은 `assets/NOTICE.txt`, `assets/LICENSE-GPL-3.0.txt`를 보세요.

---

# 기보실 가져오기용 자료 (임시)

yenw/computer-go-dataset Professional(YuanYu) 1970~2017년 프로 기보를 연도별 JSON으로 정리한 것. DB public_kifu에 한 번 넣는 데만 씀(작업기록 2026-10-22).
