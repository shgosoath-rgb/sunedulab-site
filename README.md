# 노선영교육연구소 — 정적 웹사이트 (sunedu.kr)

기존 아임웹 사이트(`https://sunedu.kr`)를 **디자인·구성·사진·후기·클라이언트 로고를 그대로 살려** 무료 정적 호스팅(GitHub Pages 등)에서 돌아가도록 다시 만든 사이트입니다.
오래된 정보(학력·연락처·이메일·저서·2025년 이력)만 최신으로 고쳤습니다.

---

## 1. 폴더 구조

```
sunedulab-site/
├── index.html              메인 = 원페이지 (히어로 → 소개·저서·배지 → 프로그램 → 대표강의·후기·클라이언트 → 교육의뢰 폼·CS·자료실)
├── about.html              ABOUT (노선영 소장 프로필)
├── director.html           노선영 소장 소개 (소개·핵심 경력·대표강의, 전체 이력은 about.html)
├── books.html              저서출간 (3권)
├── research.html           연구소 소개 (About Us · Brand Voice · Brand Identity · Colors)
├── story.html              스토리
├── services.html           교육서비스 소개 (대상별 프로그램 · 시간 옵션 · 강연 과정)
├── programs.html           프로그램 내용 (킥오프특강 · 농인의 영어교육 …)
├── gallery.html            강의 활동 사진
├── news.html               소식 (최신 글 · 카카오톡 · 게시판)
├── ask.html                작가에게 물어보기
├── faq.html                자주 묻는 질문 9개 (아코디언)
├── press.html              언론보도 및 후기 (후기 16개 전체)
├── request.html            교육의뢰 (신청서 · 자료실)
├── policy.html             이용약관
├── privacy.html            개인정보처리방침
├── assets/
│   ├── css/style.css       디자인 시스템(색·서체·섹션·반응형)
│   ├── js/main.js          히어로 슬라이드(1초 자동·스와이프), 모바일 메뉴, 검색, 후기 필터·슬라이더,
│   │                       클라이언트 마퀴, 유튜브 모달, 최신 글 로딩
│   ├── js/i18n.js          KOR / ENG 전환 사전과 동작(문장 단위 교체, 선택은 localStorage 저장)
│   └── img/                원본 사이트에서 내려받은 이미지 51개 (19MB)
├── data/blog-posts.json    네이버 블로그 최신 글 (자동 갱신 데이터)
├── scripts/
│   ├── update_blog.py      RSS → data/blog-posts.json (표준 라이브러리만 사용)
│   ├── render_blog_html.py JSON → news.html·index.html 카드(검색엔진용 정적 폴백, 메인에 섹션이 없으면 건너뜀)
│   ├── build_pages.py      _src 조각 + index.html 헤더/푸터 → 각 페이지 생성
│   ├── shot.py             (개발용) 데스크톱 전체 스크린샷
│   └── shot_mobile.py      (개발용) 모바일 스크린샷
├── _src/                   각 페이지의 <main> 내용 조각 (build_pages.py 입력)
├── _backup/                ★ 원본 아임웹 사이트 백업 (아래 BACKUP.md 참고)
├── preview/                완성 화면 미리보기 이미지
└── .github/workflows/update-blog.yml   매일 블로그 글 자동 갱신
```

## 2. 로컬에서 보기

`index.html` 을 브라우저로 열면 됩니다. (소식 페이지의 최신 글은 `file://` 에서도 미리 렌더된 카드가 보입니다.)
서버로 띄우려면:

```bash
cd sunedulab-site
python3 -m http.server 8000
# http://localhost:8000
```

## 3. 수정 방법

- **페이지 내용** : `_src/*.html` 을 고친 뒤 `python3 scripts/build_pages.py`
- **헤더·푸터·메인** : `index.html` 직접 수정 (다른 페이지는 빌드 시 이 헤더/푸터를 공유합니다)
- **메인 구간** : `index.html` 의 `id="about" / "programs" / "reviews" / "request"` (`최신 글` 섹션은 2026-12-09 제거, 소식은 `news.html`) 섹션이 원페이지 앵커입니다. 헤더·푸터의 `#about` 앵커는 하위 페이지에서 `index.html#about` 로 자동 변환됩니다(build_pages.py).
- **색·여백·버튼** : `assets/css/style.css` 상단 `:root` 변수
- **이미지 교체** : `assets/img/` 에 같은 파일명으로 넣으면 그대로 반영
- **블로그 글** : 손으로 고치지 않습니다 — 아래 4번 참고

## 4. 네이버 블로그 최신 글 자동 반영 ('현장 속으로' 카테고리)

1. `data/blog-posts.json` — `sunedukr` 블로그의 **`현장 속으로`(카테고리 155)** 글을 최신순으로 저장 (최대 12개)
   - 상위 카테고리에 섞여 있는 개인 기록(`대학원 로그`·`커리어 여정`)은 빼고, 강연·교육 현장 글만 남깁니다 (`EXCLUDE_CATEGORIES`)
   - `scripts/update_blog.py` 가 네이버 블로그 모바일 글목록 API 로 카테고리 글을 읽고, 막히면 RSS 에서 같은 카테고리 이름만 걸러 냅니다
   - 카테고리를 바꾸려면 `update_blog.py` 상단의 `PARENT_CATEGORY_NO` 와 `EXCLUDE_CATEGORIES` 만 고칩니다
2. `index.html` 은 4개, `news.html` 은 6개 카드를 이 JSON 으로 그림
   (JS 가 꺼져 있어도 보이도록 같은 카드가 HTML 에도 심어져 있음)
3. `.github/workflows/update-blog.yml` — **매일 07:00(KST)** 에 다시 읽어 JSON 과 HTML 카드를 갱신하고 자동 커밋·푸시
   - 수동 실행: GitHub 저장소 → Actions → `네이버 블로그 최신 글 자동 갱신` → Run workflow
   - 로컬 갱신: `python3 scripts/update_blog.py && python3 scripts/render_blog_html.py`

## 5. GitHub Pages 배포 (2026-12-09 완료)

- **저장소** https://github.com/shgosoath-rgb/sunedulab-site (Public)
- **배포 주소** https://shgosoath-rgb.github.io/sunedulab-site/
- **배포 설정** Settings → Pages → `Deploy from a branch` / `main` / `/ (root)` (HTTPS 적용됨)
- **공개되지 않는 것** `_backup/`, `preview/` 는 `.gitignore` 로 제외되어 저장소·사이트에 올라가지 않습니다(로컬에만 보관).
- **수정 반영** 위 폴더에서 고치고 `git add -A && git commit -m "..." && git push` 하면 1~2분 뒤 사이트에 반영됩니다.

남은 단계는 도메인 연결입니다. 가비아 DNS 에서 `sunedu.kr` → GitHub Pages 로 CNAME/A 레코드를 바꾸고,
저장소 Settings → Pages → Custom domain 에 `sunedu.kr` 입력 → `Enforce HTTPS` 체크.
**기존 아임웹 사이트가 살아 있는 동안에는 DNS 를 바꾸지 말고**, 위 새 주소에서 먼저 확인하세요.

> 참고: 네이버 블로그 썸네일은 `blogthumb.pstatic.net` 이 Referer 를 막기 때문에 `referrerpolicy="no-referrer"` 를 붙여야 보입니다(2026-12-09 적용).

## 6. 원본과 달라진 점 (의도적 변경)

| 항목 | 원본 | 새 사이트 |
|---|---|---|
| 학력 | 서울대학교 대학원 교육학과 석사과정 | 서울대학교 대학원 교육학과 **평생교육전공 박사과정 (2026.9~)** + 2026.8 석사 졸업 |
| 연락처 | 010-2583-9684 | **010-2025-9684** (전 페이지 통일) |
| 이메일 | contact@sunedu.kr (종료) | **souldeaf@naver.com** |
| 저서 | 2권 표기 | **3권** (국제수어 2024 / 고요 속의 대화 2018 / 보이는 소리 2014) |
| 2025 이력 | 없음 | 대덕구청 《마음의 대화》 전시 등 반영 |
| 숫자 카운터 | 0 에서 애니메이션(스크롤 전 0으로 보임) | **50,000+ / 3,000+ / 85% / 1,000+ 즉시 표시** |
| 로그인/회원가입 | 아임웹 회원 기능 | 정적 호스팅에 회원 기능이 없어 `교육문의` 링크 + 사이트 검색으로 대체 |
| 자료실 PDF | 클릭해도 아무 동작 없음(원본에 파일 링크 자체가 없음) | 요청 시 메일 발송 안내 + 메일 링크 |
| 교육의뢰 폼 | 아임웹 입력폼(서버 저장) | 작성 내용을 그대로 담은 메일(mailto)로 전송 — 서버 없이 동작 |
| 최신 블로그 글 | 없음 | RSS 자동 반영 섹션 신설 |

## 7. 남은 확인 사항

- **자료실 PDF 4종(회사소개서·사전기획안·통장사본·사업자등록증)** : 원본 사이트에도 실제 파일 링크가 없어 백업할 파일이 없었습니다. 파일을 받으면 `assets/docs/` 에 넣고 `request.html`·`index.html` 의 자료실 링크를 `download` 속성으로 바꾸면 됩니다.
- 이용약관은 원본 아임웹 기본 약관을 불러올 수 없어, 실제 운영 정책(FAQ 의 변경·환불 규정)에 맞춰 새로 작성했습니다. 필요 시 법률 검토를 권합니다.
- 교육의뢰 폼을 메일이 아닌 서버 접수로 바꾸려면 Formspree·Google Forms 등을 연결하면 됩니다.
