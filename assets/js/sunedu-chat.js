/*!
 * sunedu-chat.js — 노선영교육연구소 무료 정적 상담 챗봇 (시안 · 2026-12-29)
 * ---------------------------------------------------------------------------
 * · 100% 자체 호스팅 · 외부 요청 0 · 의존성 0 · 비용 0원 · 순수 JS
 * · 정적 시나리오(질문 카드 6개) + 키워드 매칭 — 서버·LLM·키 없음
 * · UI 레퍼런스: pungnyeonjesa.com 상담 위젯 (오른쪽 풀-높이 드로어) — 버튼 문구 '빠른 상담' / 'Quick Chat' (2026-12-29)
 * · 접근성: role=dialog · Escape 닫기 · 포커스 트랩/복귀 · aria-live ·
 *           prefers-reduced-motion · 사이트 data-a11y-* 설정 연동
 * · 언어: html[lang] / html[data-lang] (사이트 KR|EN 토글, sunedu:lang) 감지
 * ---------------------------------------------------------------------------
 * 사용법 (HTML에 2줄만):
 *   <link rel="stylesheet" href="assets/css/sunedu-chat.css">
 *   <script src="assets/js/sunedu-chat.js" defer></script>
 * ---------------------------------------------------------------------------
 * 오픈소스 패턴 참고 (코드 복사 없음, 구조만 참고 · 모두 MIT):
 *   - andookg/agentic-chat-widget — 패턴→응답→후속 칩 KB 구조, 모바일 바텀시트
 *   - ViraBuilds/website-chatbot-widget — "적힌 것만 답하고 모르면 솔직히 연결"
 *   - kiingxo/chat-ai (ChatPilot) — 스크립트 한 줄 부착·설정 객체·CSS 변수 테마
 *   - neikiri/neiki-assistant — 제로 의존성 단일 파일·i18n·키보드 친화
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';

  if (window.__suneduChatLoaded) return;
  window.__suneduChatLoaded = true;

  /* ====================== 1) 사실 기반 연락처·링크 (라이브 328523dd 확인) ====================== */
  var TALLY = 'https://tally.so/r/LDbNNv';            // 교육 의뢰서(신청서) — sunedu.kr 전 페이지 공용
  var KAKAO = 'https://pf.kakao.com/_KxoSws';          // 카카오톡 채널 상담
  var MAILTO = 'mailto:contact@sunedu.kr';
  var PAGE_KEYNOTE = '/keynote.html';                  // 동기부여 강연 · 명사특강
  var PAGE_PROGRAMS = '/programs.html';                // 교육 프로그램
  var PAGE_BOOKS = '/books.html';                      // 저서출간
  var PAGE_SENSORY = '/sensory.html';                  // 감각다양성 교육 · 소통 접근성
  var PAGE_SCHOOL = '/school.html';                    // 학교 장애이해교육
  var PAGE_FAQ = '/faq.html';                          // 자주 묻는 질문
  var PAGE_PROPOSAL = '/proposal.html';                // 강연·워크숍 공식 제안서(품의용)
  var PAGE_CASES = '/cases.html';                      // 대표 강연·교육 사례
  var PAGE_EN = '/en/';                                // Global Speaking (ENG)
  var NEWSLETTER = '/#newsletter';                     // 뉴스레터 구독

  /* ====================== 2) 시나리오 데이터 (KO / EN) ====================== */

  var KO = {
    ui: {
      trigger: '빠른 상담',
      brand: '노선영교육연구소 빠른 상담',
      close: '상담 창 닫기',
      dialog: '노선영교육연구소 빠른 상담',
      title: '무엇이 궁금하세요?',
      sub: '골라 주시거나 적어 주시면 바로 답해 드립니다.',
      grid: '자주 묻는 질문',
      placeholder: '궁금한 것을 적어 주세요',
      send: '보내기',
      note: '자주 묻는 내용에 바로 답해 드립니다. 상세 견적은 카카오톡·신청서로 연결해 드려요.',
      home: '처음으로',
      newWin: '(새 창에서 열림)'
    },
    cards: [
      { to: 'talks', label: '어떤 강연을 하세요?' },
      { to: 'fee', label: '강연료·견적이 궁금해요' },
      { to: 'access', label: '접근성 자문도 가능해요?' },
      { to: 'recommend', label: '기업·대학 추천해 주세요' },
      { to: 'schedule', label: '일정·예약은 어떻게 해요?' },
      { to: 'books', label: '도서·뉴스레터 보고 싶어요' }
    ],
    nodes: {
      talks: {
        text: '<strong>노선영교육연구소의 강연은 네 갈래예요.</strong><br>' +
          '• <strong>동기부여·명사특강</strong> — 소통, 관계, 다시 시작하는 힘 (기업·공공기관·대학·지자체)<br>' +
          '• <strong>소통·감각다양성 워크숍</strong> — 무음 소통 미션, 역할 바꿔 보기 (40·60·90~120분)<br>' +
          '• <strong>학교 장애이해교육</strong> — 초·중·고·교직원 체험 특강 (40·60·90분)<br>' +
          '• <strong>직장 내 장애인식개선교육</strong> — 법정 의무교육 대응<br>' +
          '어떤 대상인지 알려 주시면 맞춰서 추천해 드릴게요.',
        links: [
          { label: '신청서 작성 · 탈리', href: TALLY, primary: true, ext: true },
          { label: '명사특강 안내', href: PAGE_KEYNOTE },
          { label: '교육 프로그램', href: PAGE_PROGRAMS },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: '기업·공공기관', to: 'corp' },
          { label: '대학·청년', to: 'uni' },
          { label: '학교·학생', to: 'school' },
          { label: '법정의무교육 안내', to: 'law' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      fee: {
        text: '<strong>강연료는 대상·시간·지역·형식에 따라 달라요.</strong><br>' +
          '예산 범위를 알려 주시면 빠르게 회신드립니다.<br>' +
          '• 수도권(서울·경기·인천): 출장비 없음<br>' +
          '• 지방: 교통비만 실비 정산 (제주·도서지역은 별도 협의)<br>' +
          '• 예약: 최소 2주 전 권장 · 성수기(3~6월·9~11월)는 1개월 전이 안전해요.',
        links: [
          { label: '신청서 작성 · 탈리', href: TALLY, primary: true, ext: true },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true },
          { label: '자주 묻는 질문 (비용·일정)', href: PAGE_FAQ }
        ],
        quick: [
          { label: '일정·예약은 어떻게 해요?', to: 'schedule' },
          { label: '어떤 강연을 하세요?', to: 'talks' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      access: {
        text: '<strong>네, 가능합니다. 접근성·소통 자문</strong><br>' +
          '전화·자막·키오스크·교육자료의 청각·감각 접근성을 4개 영역으로 점검하고, P0/P1/P2 우선순위 리포트와 Before→After 문구를 드립니다.<br>' +
          '• 1회 진단: 5~10쪽 PDF (5~7영업일) · 1개월 뒤 재점검<br>' +
          '• 영역: ① 음성·전화·상담 동선 ② 영상·오디오·자막·실시간 문자통역 ③ 화면·안내문·알림 ④ 교육콘텐츠·워크숍 자료<br>' +
          '참고용 자문 리포트로, 공식 접근성 인증 심사·코드 수정·시각장애 스크린리더 점검은 다루지 않습니다.',
        links: [
          { label: '신청서 작성 · 탈리', href: TALLY, primary: true, ext: true },
          { label: '감각다양성 교육 · 소통 접근성', href: PAGE_SENSORY },
          { label: '이메일 문의', href: MAILTO }
        ],
        quick: [
          { label: '기업·대학 추천해 주세요', to: 'recommend' },
          { label: '강연료·견적이 궁금해요', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      recommend: {
        text: '<strong>대상에 따라 이렇게 추천해 드려요.</strong><br>' +
          '• <strong>기업·공공기관</strong> — 조직 소통·리더십, 감각다양성 워크숍, 직장 내 장애인식개선교육<br>' +
          '• <strong>대학·청년</strong> — 동기부여·진로, 국제수어, 세바시 378·525회 이야기<br>' +
          '• <strong>학교</strong> — 초·중·고·교직원 장애이해교육 (40·60·90분)<br>' +
          '어느 쪽이 더 궁금하세요?',
        links: [
          { label: '명사특강 안내', href: PAGE_KEYNOTE },
          { label: '학교 장애이해교육', href: PAGE_SCHOOL },
          { label: '감각다양성 교육', href: PAGE_SENSORY }
        ],
        quick: [
          { label: '기업·공공기관', to: 'corp' },
          { label: '대학·청년', to: 'uni' },
          { label: '학교·학생', to: 'school' },
          { label: '법정의무교육 안내', to: 'law' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      schedule: {
        text: '<strong>예약은 최소 2주 전을 권장해요.</strong><br>' +
          '성수기(3~6월·9~11월)에는 1개월 전이 안전합니다.<br>' +
          '• 해외 대면 행사는 2~3개월 전, 글로벌 온라인 키노트는 3~4주 전<br>' +
          '• 진행 시간: 40분(집중형) · 60분(기본) · 90~120분(워크숍)<br>' +
          '• 대면(전국 출장) · 온라인(Zoom·Teams) 모두 가능합니다.',
        links: [
          { label: '신청서 작성 · 탈리', href: TALLY, primary: true, ext: true },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true },
          { label: '자주 묻는 질문', href: PAGE_FAQ }
        ],
        quick: [
          { label: '강연료·견적이 궁금해요', to: 'fee' },
          { label: '어떤 강연을 하세요?', to: 'talks' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      books: {
        text: '<strong>노선영 대표의 책 3권</strong><br>' +
          '• 국제수어를 배우고 세계로 GO (2024) — 국제수어 입문 안내서<br>' +
          '• 고요 속의 대화 (2018) — 세종도서 선정, 아일랜드 작가 수업 에세이<br>' +
          '• 보이는 소리 들리는 마음 (2014) — 국어 교과서에 실린 첫 이야기<br><br>' +
          '<strong>뉴스레터</strong> — 매월 1일, 감성 에세이와 강연·신간 소식을 가볍게 보내 드립니다.',
        links: [
          { label: '도서·뉴스레터 보기', href: PAGE_BOOKS },
          { label: '뉴스레터 구독', href: NEWSLETTER }
        ],
        quick: [
          { label: '어떤 강연을 하세요?', to: 'talks' },
          { label: '강연료·견적이 궁금해요', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      corp: {
        text: '<strong>기업·공공기관 강연</strong><br>' +
          '소통·접근성, 감각다양성, 리더십·동기부여를 주제로 기관의 목적과 대상에 맞춰 1:1로 설계합니다.<br>' +
          '• 시간: 40분(집중형) · 60분(기본) · 90~120분(워크숍)<br>' +
          '• 형식: 대면(전국 출장) · 온라인(Zoom·Teams)<br>' +
          '• 품의·결재용 공식 제안서를 드립니다.',
        links: [
          { label: '신청서 작성 · 탈리', href: TALLY, primary: true, ext: true },
          { label: '명사특강 안내', href: PAGE_KEYNOTE },
          { label: '강연·워크숍 공식 제안서', href: PAGE_PROPOSAL },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: '대학·청년', to: 'uni' },
          { label: '법정의무교육 안내', to: 'law' },
          { label: '강연료·견적이 궁금해요', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      uni: {
        text: '<strong>대학·청년 강연</strong><br>' +
          '동기부여·진로, 소통·감각다양성, 국제수어를 주제로 세바시 378회·525회와 KBS 「여유만만」에서 만난 이야기를 강연에 맞게 구성합니다.<br>' +
          '• 시간: 40분 · 60분 · 90~120분<br>' +
          '• 대면·온라인 모두 가능합니다.',
        links: [
          { label: '신청서 작성 · 탈리', href: TALLY, primary: true, ext: true },
          { label: '명사특강 안내', href: PAGE_KEYNOTE },
          { label: '대표 강연 사례', href: PAGE_CASES }
        ],
        quick: [
          { label: '기업·공공기관', to: 'corp' },
          { label: '강연료·견적이 궁금해요', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      school: {
        text: '<strong>학교 장애이해교육</strong><br>' +
          '불쌍함이 아니라 다르게 듣는 법을 함께 배우는 시간입니다. 초·중·고·교직원을 대상으로 40·60·90분 맞춤형 체험 특강을 진행합니다.',
        links: [
          { label: '신청서 작성 · 탈리', href: TALLY, primary: true, ext: true },
          { label: '학교 장애이해교육', href: PAGE_SCHOOL }
        ],
        quick: [
          { label: '기업·공공기관', to: 'corp' },
          { label: '법정의무교육 안내', to: 'law' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      law: {
        text: '<strong>직장 내 장애인식개선교육 (법정 의무교육)</strong><br>' +
          '• 모든 사업주: 연 1회 이상 실시<br>' +
          '• 상시 50명 이상 사업주: 전년도 결과를 다음 해 1월 31일까지 한국장애인고용공단에 제출<br>' +
          '• 국가기관·공공기관·학교: 매년 1회 이상<br>' +
          '노선영 대표가 청각장애 당사자 강사로 직접 강연하고, 수료증 템플릿·강의계획서·강사확인서를 지원합니다.',
        links: [
          { label: '신청서 작성 · 탈리', href: TALLY, primary: true, ext: true },
          { label: '교육 프로그램', href: PAGE_PROGRAMS },
          { label: '자주 묻는 질문', href: PAGE_FAQ }
        ],
        quick: [
          { label: '기업·공공기관', to: 'corp' },
          { label: '강연료·견적이 궁금해요', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      contact: {
        text: '<strong>담당자에게 바로 연결해 드릴게요.</strong><br>' +
          '• 카카오톡 채널 상담<br>' +
          '• 이메일 contact@sunedu.kr<br>' +
          '• 전화 010-2025-9684<br>' +
          '• 교육 의뢰서(신청서) 작성',
        links: [
          { label: '카카오톡 채널 상담', href: KAKAO, primary: true, ext: true },
          { label: '이메일 보내기', href: MAILTO },
          { label: '전화 010-2025-9684', href: 'tel:010-2025-9684' },
          { label: '교육 의뢰서 작성 (탈리)', href: TALLY, ext: true }
        ],
        quick: [
          { label: '어떤 강연을 하세요?', to: 'talks' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      global: {
        text: '<strong>해외 강연 · 영문 안내</strong><br>' +
          '국제 컨퍼런스, 해외 대학, 글로벌 기업 DEI 행사와 시차에 맞춘 글로벌 온라인 키노트·워크숍이 가능합니다.<br>' +
          '• 해외 대면 행사: 2~3개월 전 · 글로벌 온라인 키노트: 3~4주 전<br>' +
          '영문 페이지와 Speaker Kit에서 자세히 안내합니다.',
        links: [
          { label: 'Global Speaking (ENG)', href: PAGE_EN },
          { label: '이메일 문의', href: MAILTO },
          { label: '신청서 작성 · 탈리', href: TALLY, ext: true }
        ],
        quick: [
          { label: '어떤 강연을 하세요?', to: 'talks' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      greet: {
        text: '안녕하세요, 노선영교육연구소입니다.<br>아래 질문을 골라 주시거나 궁금한 점을 적어 주세요.',
        quick: [{ label: '처음으로', to: 'home', home: true }]
      },
      fallback: {
        text: '정확한 안내를 위해 아래 질문을 골라 주시거나 카카오톡 채널로 문의해 주세요.',
        links: [
          { label: '카카오톡 채널 상담', href: KAKAO, primary: true, ext: true },
          { label: '이메일 문의', href: MAILTO }
        ],
        quick: [{ label: '처음으로', to: 'home', home: true }]
      },
      thanks: {
        text: '감사합니다. 도움이 더 필요하시면 언제든 다시 불러 주세요.',
        quick: [{ label: '처음으로', to: 'home', home: true }]
      }
    }
  };

  var EN = {
    ui: {
      trigger: 'Quick Chat',
      brand: 'Sun Education Research Institute Quick Chat',
      close: 'Close chat',
      dialog: 'Sun Education Research Institute Quick Chat',
      title: 'What are you curious about?',
      sub: 'Pick a question or type your own — we answer right away.',
      grid: 'Frequently asked questions',
      placeholder: 'Type your question',
      send: 'Send',
      note: 'Frequently asked questions are answered right away. For a detailed quote, connect via KakaoTalk or the request form.',
      home: 'Back to start',
      newWin: '(opens in a new window)'
    },
    cards: [
      { to: 'talks', label: 'What talks do you give?' },
      { to: 'fee', label: 'How much does a talk cost?' },
      { to: 'access', label: 'Do you advise on accessibility?' },
      { to: 'recommend', label: 'What fits companies or universities?' },
      { to: 'schedule', label: 'How do I book a date?' },
      { to: 'books', label: "I'd like to see your books & newsletter" }
    ],
    nodes: {
      talks: {
        text: '<strong>Our talks fall into four tracks.</strong><br>' +
          '• <strong>Keynote & motivational talks</strong> — communication, relationships, starting again (companies, public bodies, universities)<br>' +
          '• <strong>Sensory diversity & communication workshops</strong> — silent communication missions, role swap (40 · 60 · 90–120 min)<br>' +
          '• <strong>School disability-awareness sessions</strong> — hands-on sessions for students and staff (40 · 60 · 90 min)<br>' +
          '• <strong>Workplace disability-awareness training</strong> — for statutory requirements<br>' +
          "Tell us your audience and we'll suggest what fits.",
        links: [
          { label: 'Request form (Tally)', href: TALLY, primary: true, ext: true },
          { label: 'Keynote & speaking', href: PAGE_KEYNOTE },
          { label: 'Programs', href: PAGE_PROGRAMS },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'Companies & public', to: 'corp' },
          { label: 'Universities & youth', to: 'uni' },
          { label: 'Schools', to: 'school' },
          { label: 'Statutory training', to: 'law' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      fee: {
        text: '<strong>Fees depend on audience, length, location and format.</strong><br>' +
          "Share your budget range and we'll reply quickly.<br>" +
          '• Seoul metropolitan area: no travel fee<br>' +
          '• Outside it: transportation at cost (Jeju and islands by arrangement)<br>' +
          '• Booking: at least 2 weeks ahead · in peak season (Mar–Jun, Sep–Nov) a month ahead is safer.',
        links: [
          { label: 'Request form (Tally)', href: TALLY, primary: true, ext: true },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true },
          { label: 'FAQ (fees & scheduling)', href: PAGE_FAQ }
        ],
        quick: [
          { label: 'How do I book a date?', to: 'schedule' },
          { label: 'What talks do you give?', to: 'talks' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      access: {
        text: '<strong>Yes — communication access advisory.</strong><br>' +
          'We review hearing and sensory access across phone flows, captions, kiosks and training materials, and deliver a P0/P1/P2 priority report with Before→After wording.<br>' +
          '• One-time audit: 5–10-page PDF (5–7 business days) · re-check after one month<br>' +
          '• Areas: ① voice, phone and inquiry flows ② video, audio, captions and live captioning ③ on-screen copy, notices and notifications ④ training content and workshop materials<br>' +
          'A reference advisory report — not an official certification audit, code fix, or screen-reader testing.',
        links: [
          { label: 'Request form (Tally)', href: TALLY, primary: true, ext: true },
          { label: 'Sensory diversity & communication access', href: PAGE_SENSORY },
          { label: 'Email us', href: MAILTO }
        ],
        quick: [
          { label: 'What fits companies or universities?', to: 'recommend' },
          { label: 'How much does a talk cost?', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      recommend: {
        text: '<strong>What we recommend by audience</strong><br>' +
          '• <strong>Companies & public bodies</strong> — organisation communication & leadership, sensory diversity workshop, workplace disability-awareness training<br>' +
          '• <strong>Universities & youth</strong> — motivation & career, International Sign, stories from Sebasi #378 & #525<br>' +
          '• <strong>Schools</strong> — disability-awareness sessions for students and staff (40 · 60 · 90 min)<br>' +
          'Which one would you like to hear about?',
        links: [
          { label: 'Keynote & speaking', href: PAGE_KEYNOTE },
          { label: 'School programs', href: PAGE_SCHOOL },
          { label: 'Sensory diversity', href: PAGE_SENSORY }
        ],
        quick: [
          { label: 'Companies & public', to: 'corp' },
          { label: 'Universities & youth', to: 'uni' },
          { label: 'Schools', to: 'school' },
          { label: 'Statutory training', to: 'law' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      schedule: {
        text: '<strong>We recommend booking at least two weeks ahead.</strong><br>' +
          'In peak season (March–June, September–November) a month ahead is safer.<br>' +
          '• International in person: 2–3 months ahead · global virtual keynote: 3–4 weeks<br>' +
          '• Length: 40 min (focused) · 60 min (standard) · 90–120 min (workshop)<br>' +
          '• In person across Korea · online (Zoom, Teams)',
        links: [
          { label: 'Request form (Tally)', href: TALLY, primary: true, ext: true },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true },
          { label: 'FAQ', href: PAGE_FAQ }
        ],
        quick: [
          { label: 'How much does a talk cost?', to: 'fee' },
          { label: 'What talks do you give?', to: 'talks' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      books: {
        text: '<strong>Three books</strong><br>' +
          '• International Sign: Learn It and Go Global (2024) — a guide for anyone starting out in International Sign<br>' +
          '• Conversations in Silence (2018) — Sejong Book selection; essays from writing classes in Ireland<br>' +
          '• Visible Sound, Audible Heart (2014) — her first book, included in a Korean language textbook<br><br>' +
          '<strong>Newsletter</strong> — on the 1st of every month: essays, talk notes and book news.',
        links: [
          { label: 'Books & newsletter', href: PAGE_BOOKS },
          { label: 'Subscribe to the newsletter', href: NEWSLETTER }
        ],
        quick: [
          { label: 'What talks do you give?', to: 'talks' },
          { label: 'How much does a talk cost?', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      corp: {
        text: '<strong>Corporate & public keynotes</strong><br>' +
          'Communication and inclusion, sensory diversity, leadership and motivation — tailored 1:1 to your goals and audience.<br>' +
          '• Length: 40 min (focused) · 60 min (standard) · 90–120 min (workshop)<br>' +
          '• Format: in person anywhere in Korea · online (Zoom, Teams)<br>' +
          '• A formal proposal is available for internal approval.',
        links: [
          { label: 'Request form (Tally)', href: TALLY, primary: true, ext: true },
          { label: 'Keynote & speaking', href: PAGE_KEYNOTE },
          { label: 'Talk & workshop proposal', href: PAGE_PROPOSAL },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'Universities & youth', to: 'uni' },
          { label: 'Statutory training', to: 'law' },
          { label: 'How much does a talk cost?', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      uni: {
        text: '<strong>Universities & youth</strong><br>' +
          'Motivation and career, communication and sensory diversity, International Sign — built around stories from Sebasi #378 & #525 and KBS “Yeo Yu Man Man”.<br>' +
          '• Length: 40 · 60 · 90–120 min<br>' +
          '• In person or online',
        links: [
          { label: 'Request form (Tally)', href: TALLY, primary: true, ext: true },
          { label: 'Keynote & speaking', href: PAGE_KEYNOTE },
          { label: 'Case studies', href: PAGE_CASES }
        ],
        quick: [
          { label: 'Companies & public', to: 'corp' },
          { label: 'How much does a talk cost?', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      school: {
        text: '<strong>School disability-awareness sessions</strong><br>' +
          'Not pity, but learning how to listen differently. 40 · 60 · 90-minute hands-on sessions for elementary, middle and high school students and staff.',
        links: [
          { label: 'Request form (Tally)', href: TALLY, primary: true, ext: true },
          { label: 'School programs', href: PAGE_SCHOOL }
        ],
        quick: [
          { label: 'Companies & public', to: 'corp' },
          { label: 'Statutory training', to: 'law' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      law: {
        text: '<strong>Workplace disability-awareness training (statutory)</strong><br>' +
          '• Every employer: at least once a year<br>' +
          "• 50+ regular employees: submit last year's results to the Korea Employment Agency for Persons with Disabilities by January 31<br>" +
          '• National and public institutions and schools: at least once a year<br>' +
          'Sunyoung Roh, a Deaf trainer, delivers the session in person; we provide certificate templates, a lesson plan and a trainer confirmation letter.',
        links: [
          { label: 'Request form (Tally)', href: TALLY, primary: true, ext: true },
          { label: 'Programs', href: PAGE_PROGRAMS },
          { label: 'FAQ', href: PAGE_FAQ }
        ],
        quick: [
          { label: 'Companies & public', to: 'corp' },
          { label: 'How much does a talk cost?', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      contact: {
        text: "<strong>Here's the fastest way to reach us.</strong><br>" +
          '• KakaoTalk channel<br>' +
          '• Email contact@sunedu.kr<br>' +
          '• Phone +82-10-2025-9684<br>' +
          '• Request form (Tally)',
        links: [
          { label: 'KakaoTalk channel', href: KAKAO, primary: true, ext: true },
          { label: 'Email us', href: MAILTO },
          { label: 'Phone +82-10-2025-9684', href: 'tel:+82-10-2025-9684' },
          { label: 'Request form (Tally)', href: TALLY, ext: true }
        ],
        quick: [
          { label: 'What talks do you give?', to: 'talks' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      global: {
        text: '<strong>International speaking</strong><br>' +
          'In-person international conferences, universities and corporate DEI events, plus live global virtual keynotes across time zones.<br>' +
          '• International in person: 2–3 months ahead · global virtual keynote: 3–4 weeks<br>' +
          'See the English page and Speaker Kit for details.',
        links: [
          { label: 'Global Speaking & Speaker Kit', href: PAGE_EN },
          { label: 'Email us', href: MAILTO },
          { label: 'Request form (Tally)', href: TALLY, ext: true }
        ],
        quick: [
          { label: 'What talks do you give?', to: 'talks' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      greet: {
        text: 'Hello, this is Sun Education Research Institute.<br>Pick a question below or type your own.',
        quick: [{ label: 'Back to start', to: 'home', home: true }]
      },
      fallback: {
        text: 'For an exact answer, please pick a question below or reach us on the KakaoTalk channel.',
        links: [
          { label: 'KakaoTalk channel', href: KAKAO, primary: true, ext: true },
          { label: 'Email us', href: MAILTO }
        ],
        quick: [{ label: 'Back to start', to: 'home', home: true }]
      },
      thanks: {
        text: 'Thank you. Come back any time you need help.',
        quick: [{ label: 'Back to start', to: 'home', home: true }]
      }
    }
  };

  var SCENARIO = { ko: KO, en: EN };

  /* ====================== 3) 키워드 매칭 규칙 (구체 → 일반 순) ====================== */
  /* 자유 입력 시 주요 키워드(강연·특강·세바시·비용·강연료·견적·자문·접근성·배리어프리·자막·수어·
     인식개선·법정·일정·예약·책·도서·뉴스레터·메일·카톡·연락·영어·영문·EN) + 영문 키워드 */
  var RULES = [
    [/(법정|의무\s?교육|인식\s?개선|장애인식|장애이해|1월\s?31|고용공단|statutory|compliance|disability\s?awareness|awareness\s?training|january\s?31)/i, 'law'],
    [/(대학|청년|대학생|학생|동아리|캠퍼스|진로|취준|국제\s?수어|universit|college|youth|campus|career|international\s?sign)/i, 'uni'],
    [/(학교|초등|중등|중학|고등|교직원|학부모|school|elementary|middle\s?school|high\s?school|teacher)/i, 'school'],
    [/(자문|접근성|배리어\s?프리|barrier|자막|수어|통역|문자통역|\bcart\b|컨설팅|감각\s?다양성|키오스크|스크린\s?리더|진단|accessib|advis|advisory|audit|consult|caption|sign\s?language|interpreter|kiosk|screen\s?reader|sensory)/i, 'access'],
    [/(강연료|비용|견적|가격|단가|얼마|예산|출장비|경비|교육비|수강료|\bfees?\b|\bcost\b|price|pricing|quote|quotation|budget|rate|honorarium|charge)/i, 'fee'],
    [/(일정|예약|날짜|스케줄|언제|schedul|booking|book\s?a|reserv|availab|\bdate\b)/i, 'schedule'],
    [/(뉴스레터|구독|소식지|newsletter|subscribe|subscription)/i, 'books'],
    [/(책|도서|저서|출간|신간|\bbooks?\b|author)/i, 'books'],
    [/(영어|영문|해외|글로벌|english|global|international|overseas|abroad|speaker\s?kit)/i, 'global'],
    [/(기업|공공|기관|회사|조직|리더십|임직원|corporate|compan(y|ies)|public\s?(institution|sector)|government|organi[sz]ation|leadership)/i, 'corp'],
    [/(강연|특강|강의|섭외|명사|강사|동기부여|세바시|워크숍|keynote|speaker|speak|lecture|talk|workshop|seminar)/i, 'talks'],
    [/(메일|이메일|카톡|카카오|연락|전화|담당|상담|문의|신청|의뢰|contact|email|e-mail|kakao|phone|call|inquir|reach)/i, 'contact'],
    [/^(처음|메뉴|홈|시작|home|start|menu|back)/i, 'home'],
    [/(감사|고마|수고|thank|thx)/i, 'thanks'],
    [/^(안녕|반가|하이|헬로|hello|hi\b|hey\b)/i, 'greet']
  ];

  /* ====================== 4) 상태·DOM ====================== */
  var state = { lang: 'ko', open: false, view: 'welcome' };
  var data = KO;
  var root, trigger, triggerLabel, drawer, brandEl, closeBtn, titleEl, subEl, gridEl,
    bodyEl, welcomeEl, threadEl, formEl, inputEl, sendBtn, noteEl;
  var barBtn = null, barLabel = null, opener = null; /* barBtn: 모바일 하단 고정바 첫 칸 '빠른 상담' (2026-12-29) */
  var pcDock = null, pcChatBtn = null, pcChatLabel = null, pcContactBtn = null, pcContactLabel = null, pcContactShort = null, pcTalkBtn = null; /* 하단 도크(2026-12-30) — PC 중앙 알약 / 모바일 플로팅 알약 공용 */
  var SVGS = {
    chat: '<svg class="se-trigger__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.5 11.3a8 8 0 0 1-11.6 7.1L4 19.8l1.4-4.6A8 8 0 1 1 20.5 11.3Z"/><path d="M8.8 11.3h.01M12 11.3h.01M15.2 11.3h.01" stroke-width="2.4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5.5"/><path d="M6.5 11 12 5.5 17.5 11"/></svg>',
    form: '<svg class="pc-dock__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.5 3.5h8.6l4.4 4.4V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z"/><path d="M15 3.6V8h4.4"/><path d="M8.8 12.6h6.4M8.8 16.1h4.2"/></svg>',
    talk: '<svg class="pc-dock__ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 3.3C7.05 3.3 3 6.45 3 10.35c0 2.2 1.2 4.16 3.14 5.47-.1 1.02-.6 2.2-1.6 3.2 1.85-.2 3.4-.9 4.5-1.85.94.27 1.93.43 2.96.43 4.95 0 9-3.15 9-7.25S16.95 3.3 12 3.3Z"/></svg>'
  };

  function detectLang() {
    var h = document.documentElement;
    var lang = (h.getAttribute('lang') || '').toLowerCase();
    var dl = (h.getAttribute('data-lang') || '').toLowerCase();
    if (lang.indexOf('en') === 0 || dl.indexOf('en') === 0) return 'en';
    /* i18n.js가 아직 적용되기 전 첫 조회에서도 저장된 설정(sunedu:lang)을 반영 */
    if (!lang && !dl) {
      try { if (localStorage.getItem('sunedu:lang') === 'en') return 'en'; } catch (e) {}
    }
    return 'ko';
  }

  function build() {
    root = document.createElement('div');
    root.className = 'se-root';
    root.id = 'suneduChat';
    root.innerHTML =
      '<button type="button" class="se-trigger" id="seTrigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="seDrawer">' +
        SVGS.chat + '<span class="se-trigger__label" id="seTriggerLabel"></span>' +
      '</button>' +
      '<div class="se-drawer" id="seDrawer" role="dialog" aria-modal="true" aria-label="" tabindex="-1">' +
        '<div class="se-top"><div class="se-top__inner">' +
          '<span class="se-brand" id="seBrand"></span>' +
          '<button type="button" class="se-close" id="seClose" aria-label="">' + SVGS.close + '</button>' +
        '</div></div>' +
        '<div class="se-body" id="seBody">' +
          '<div class="se-welcome" id="seWelcome">' +
            '<div class="se-welcome__inner">' +
              '<h2 class="se-h" id="seTitle"></h2>' +
              '<p class="se-sub" id="seSub"></p>' +
              '<div class="se-grid" id="seGrid" role="group" aria-label=""></div>' +
            '</div>' +
          '</div>' +
          '<div class="se-thread" id="seThread" role="log" aria-live="polite" aria-relevant="additions" hidden></div>' +
        '</div>' +
        '<div class="se-foot"><div class="se-foot__inner">' +
          '<form class="se-form" id="seForm" novalidate>' +
            '<input class="se-input" id="seInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="">' +
            '<button type="submit" class="se-send" id="seSend" aria-label="" disabled>' + SVGS.send + '</button>' +
          '</form>' +
          '<p class="se-note" id="seNote"></p>' +
        '</div></div>' +
      '</div>';
    document.body.appendChild(root);

    mountBarButton();
    mountPcDock();

    trigger = root.querySelector('#seTrigger');
    triggerLabel = root.querySelector('#seTriggerLabel');
    drawer = root.querySelector('#seDrawer');
    brandEl = root.querySelector('#seBrand');
    closeBtn = root.querySelector('#seClose');
    titleEl = root.querySelector('#seTitle');
    subEl = root.querySelector('#seSub');
    gridEl = root.querySelector('#seGrid');
    bodyEl = root.querySelector('#seBody');
    welcomeEl = root.querySelector('#seWelcome');
    threadEl = root.querySelector('#seThread');
    formEl = root.querySelector('#seForm');
    inputEl = root.querySelector('#seInput');
    sendBtn = root.querySelector('#seSend');
    noteEl = root.querySelector('#seNote');
  }

  /* ---- 모바일 하단 고정바(.float-stack) 맨 앞에 '빠른 상담' 칸 삽입 ----
     · 기존 HTML은 건드리지 않고 JS로만 삽입 · 이미 있으면 중복 삽입하지 않음
     · PC(≥901px)에서는 CSS로 display:none — PC는 우하단 알약 트리거 그대로 */
  function mountBarButton() {
    var stack = document.querySelector('.float-stack');
    if (!stack) return; /* 플로팅 바 없는 페이지(proposal.html 등)는 알약 트리거만 사용 */
    if (document.getElementById('seBarBtn')) { barBtn = document.getElementById('seBarBtn'); barLabel = barBtn.querySelector('.se-bar-btn__label'); return; }
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'se-bar-btn';
    btn.id = 'seBarBtn';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'seDrawer');
    btn.innerHTML =
      '<span class="se-bar-btn__ico" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><path d="M20.5 11.3a8 8 0 0 1-11.6 7.1L4 19.8l1.4-4.6A8 8 0 1 1 20.5 11.3Z"/><path d="M8.8 11.3h.01M12 11.3h.01M15.2 11.3h.01" stroke-width="2.4"/></svg>' +
      '</span>' +
      '<span class="se-bar-btn__label" id="seBarLabel"></span>';
    btn.addEventListener('click', function () { openDrawer(btn); });
    stack.insertBefore(btn, stack.firstChild);
    barBtn = btn;
    barLabel = btn.querySelector('.se-bar-btn__label');
    barLabel.textContent = (data && data.ui) ? data.ui.trigger : '';
    btn.setAttribute('aria-label', barLabel.textContent);
    btn.setAttribute('aria-expanded', state.open ? 'true' : 'false');
  }

  /* ---- 하단 슬림 알약 도크(2026-12-30) — PC 중앙 알약(A안) / 모바일 플로팅 알약 공용 ----
     · .float-stack 이 있는 페이지에서만 만든다(proposal.html 등 없음).
     · PC(≥901px): [빠른 상담] [교육 문의] [TALK] 3버튼 중앙 알약(높이 52px).
     · 모바일(≤900px): 같은 도크를 플로팅 알약(높이 60px)으로 — 라벨은 [빠른 상담] [문의] [TALK]
       (CSS가 .pc-dock__lbl-short 로 '문의'를 보여준다. EN은 Contact).
     · 문의·카톡 주소는 .float-stack 의 기존 버튼 href 를 그대로 쓴다. */
  function mountPcDock() {
    var stack = document.querySelector('.float-stack');
    if (!stack) return;
    var old = document.getElementById('pcDock');
    if (old) {
      pcDock = old;
      pcChatBtn = old.querySelector('#pcDockChat');
      pcChatLabel = old.querySelector('#pcDockChatLabel');
      pcContactBtn = old.querySelector('#pcDockContact');
      pcContactLabel = old.querySelector('#pcDockContactLabel');
      pcContactShort = old.querySelector('#pcDockContactShort');
      pcTalkBtn = old.querySelector('#pcDockTalk');
      return;
    }
    var inquiry = stack.querySelector('a.float-btn--inquiry');
    var kakao = stack.querySelector('a.float-btn--kakao');
    var inquiryHref = (inquiry && inquiry.getAttribute('href')) || '#contact';
    var talkHref = (kakao && kakao.getAttribute('href')) || 'https://pf.kakao.com/_KxoSws';

    pcDock = document.createElement('div');
    pcDock.className = 'pc-dock';
    pcDock.id = 'pcDock';
    pcDock.setAttribute('role', 'navigation');
    pcDock.setAttribute('aria-label', '빠른 메뉴');
    pcDock.setAttribute('data-i18n-skip', ''); /* i18n 텍스트 치환에서 제외 — 라벨은 refreshDockTexts()가 관리 */
    pcDock.innerHTML =
      '<button type="button" class="pc-dock__btn pc-dock__btn--chat" id="pcDockChat" aria-haspopup="dialog" aria-expanded="false" aria-controls="seDrawer">' +
        SVGS.chat + '<span class="pc-dock__label" id="pcDockChatLabel"></span>' +
      '</button>' +
      '<a class="pc-dock__btn pc-dock__btn--contact" id="pcDockContact" href="' + inquiryHref + '">' +
        SVGS.form + '<span class="pc-dock__label"><span class="pc-dock__lbl-full" id="pcDockContactLabel"></span><span class="pc-dock__lbl-short" id="pcDockContactShort" aria-hidden="true"></span></span>' +
      '</a>' +
      '<a class="pc-dock__btn pc-dock__btn--talk" id="pcDockTalk" href="' + talkHref + '" target="_blank" rel="noopener">' +
        SVGS.talk + '<span class="pc-dock__label">TALK</span>' +
      '</a>';
    document.body.appendChild(pcDock);

    pcChatBtn = pcDock.querySelector('#pcDockChat');
    pcChatLabel = pcDock.querySelector('#pcDockChatLabel');
    pcContactBtn = pcDock.querySelector('#pcDockContact');
    pcContactLabel = pcDock.querySelector('#pcDockContactLabel');
    pcContactShort = pcDock.querySelector('#pcDockContactShort');
    pcTalkBtn = pcDock.querySelector('#pcDockTalk');
    pcChatBtn.addEventListener('click', function () { openDrawer(pcChatBtn); });
    document.documentElement.classList.add('pc-dock-active');
    refreshDockTexts();
  }

  /* 도크 라벨 — PC KO '빠른 상담 · 교육 문의 · TALK' / 모바일 KO '빠른 상담 · 문의 · TALK'
     / EN 'Quick Chat · Contact · TALK' */
  function refreshDockTexts() {
    if (!pcDock) return;
    var en = state.lang === 'en';
    var ui = (data && data.ui) || KO.ui;
    if (pcChatLabel) pcChatLabel.textContent = ui.trigger;
    if (pcContactLabel) pcContactLabel.textContent = en ? 'Contact' : '교육 문의';
    if (pcContactShort) pcContactShort.textContent = en ? 'Contact' : '문의';
    if (pcContactBtn) pcContactBtn.setAttribute('aria-label', en ? 'Contact' : '교육 문의');
    if (pcTalkBtn) pcTalkBtn.setAttribute('aria-label', en ? 'KakaoTalk channel chat' : '카카오톡 채널 상담');
    pcDock.setAttribute('aria-label', en ? 'Quick menu' : '빠른 메뉴');
  }

  /* ---- 모바일 하단바 활성 상태 동기화 ----
     · .float-stack 이 실제로 보이는(모바일 ≤900px && display≠none) 경우에만 알약 트리거를 숨긴다
     · /en/ 모바일처럼 바가 display:none 인 페이지에서는 알약이 그대로 남는다 */
  function syncBarState() {
    var stack = document.querySelector('.float-stack');
    var active = false;
    if (stack && window.matchMedia('(max-width: 900px)').matches) {
      var cs = window.getComputedStyle(stack);
      active = cs.display !== 'none' && cs.visibility !== 'hidden';
    }
    document.documentElement.classList.toggle('se-bar-active', active);
  }

  /* ---- 텍스트(UI 언어) 반영 ---- */
  function refreshTexts() {
    var ui = data.ui;
    triggerLabel.textContent = ui.trigger;
    if (barBtn && barLabel) {
      barLabel.textContent = ui.trigger;           /* KO '빠른 상담' → EN 'Quick Chat' 자동 전환 */
      barBtn.setAttribute('aria-label', ui.trigger);
    }
    refreshDockTexts();
    drawer.setAttribute('aria-label', ui.dialog);
    brandEl.textContent = ui.brand;
    closeBtn.setAttribute('aria-label', ui.close);
    titleEl.textContent = ui.title;
    subEl.textContent = ui.sub;
    gridEl.setAttribute('aria-label', ui.grid);
    inputEl.setAttribute('placeholder', ui.placeholder);
    inputEl.setAttribute('aria-label', ui.placeholder);
    sendBtn.setAttribute('aria-label', ui.send);
    noteEl.textContent = ui.note;

    gridEl.innerHTML = '';
    data.cards.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'se-card';
      b.setAttribute('data-node', c.to);
      b.textContent = c.label;
      gridEl.appendChild(b);
    });
  }

  /* ---- 대화 메시지 ---- */
  function srOnly(text) {
    var s = document.createElement('span');
    s.className = 'se-sr';
    s.textContent = text;
    return s;
  }

  function buildLinks(links) {
    var box = document.createElement('div');
    box.className = 'se-links';
    links.forEach(function (l) {
      var a = document.createElement('a');
      a.className = 'se-link' + (l.primary ? ' se-link--primary' : '');
      a.setAttribute('href', l.href);
      if (l.ext) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
      var label = document.createElement('span');
      label.textContent = l.label;
      a.appendChild(label);
      if (l.ext) a.appendChild(srOnly(' ' + data.ui.newWin));
      var arrow = document.createElement('span');
      arrow.className = 'se-link__arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      a.appendChild(arrow);
      box.appendChild(a);
    });
    return box;
  }

  function buildFollow(items) {
    var box = document.createElement('div');
    box.className = 'se-follow';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'se-chip' + (it.home ? ' se-chip--home' : '');
      b.setAttribute('data-to', it.to);
      b.textContent = it.label;
      box.appendChild(b);
    });
    return box;
  }

  function pushUser(text) {
    var wrap = document.createElement('div');
    wrap.className = 'se-msg se-msg--user se-msg--in';
    var b = document.createElement('div');
    b.className = 'se-bubble';
    b.textContent = text;
    wrap.appendChild(b);
    threadEl.appendChild(wrap);
  }

  function pushNode(id) {
    var node = data.nodes[id] || data.nodes.fallback;
    var wrap = document.createElement('div');
    wrap.className = 'se-msg se-msg--bot se-msg--in';
    var bubble = document.createElement('div');
    bubble.className = 'se-bubble';
    bubble.innerHTML = formatBody(node.text); /* 정적 상수만 삽입 — 사용자 입력은 절대 넣지 않음 */
    if (node.links && node.links.length) bubble.appendChild(buildLinks(node.links));
    wrap.appendChild(bubble);
    threadEl.appendChild(wrap);
    if (node.quick && node.quick.length) threadEl.appendChild(buildFollow(node.quick));
  }

  /* 정적 답변 본문을 문단(.se-p)·불릿(.se-li)·빈줄(.se-gap) 블록으로 나눠 줄바꿈 들여쓰기를 맞춘다 */
  function formatBody(html) {
    var parts = String(html || '').split(/<br\s*\/?>/i);
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i].replace(/^\s+|\s+$/g, '');
      if (!t) { if (out) out += '<span class="se-gap"></span>'; continue; }
      if (t.charAt(0) === '\u2022') out += '<span class="se-li">' + t.replace(/^\u2022\s*/, '') + '</span>';
      else out += '<span class="se-p">' + t + '</span>';
    }
    return out;
  }

  function removeFollow() {
    var f = threadEl.querySelector('.se-follow');
    if (f) f.parentNode.removeChild(f);
  }

  function scrollToEnd() {
    if (!bodyEl) return;
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function showView(view) {
    state.view = view;
    welcomeEl.hidden = view !== 'welcome';
    threadEl.hidden = view !== 'thread';
    bodyEl.scrollTop = 0;
  }

  function goHome() {
    threadEl.innerHTML = '';
    showView('welcome');
    var first = gridEl.querySelector('.se-card');
    if (first && state.open) first.focus({ preventScroll: true });
  }

  function askNode(nodeId, userLabel, moveFocus) {
    if (nodeId === 'home') { goHome(); return; }
    if (state.view !== 'thread') showView('thread');
    removeFollow();
    if (userLabel != null) pushUser(userLabel);
    pushNode(nodeId);
    scrollToEnd();
    if (moveFocus) {
      window.requestAnimationFrame(function () {
        var c = threadEl.querySelector('.se-follow .se-chip:not(.se-chip--home)') ||
          threadEl.querySelector('.se-follow .se-chip');
        if (c) c.focus({ preventScroll: true });
        scrollToEnd();
      });
    }
  }

  function matchNode(text) {
    var t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return null;
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(t)) return RULES[i][1];
    }
    return null;
  }

  /* ====================== 5) 열기·닫기·포커스 ====================== */
  function isMobile() {
    return window.matchMedia('(max-width: 900px)').matches;
  }

  function lockScroll(on) {
    /* 모바일은 풀스크린이므로 뒤 배경 스크롤 잠금 (스크롤바 없는 오버레이 스크롤바라 레이아웃 이동 없음) */
    if (isMobile()) document.body.style.overflow = on ? 'hidden' : '';
  }

  function setExpanded(on) {
    var v = on ? 'true' : 'false';
    if (trigger) trigger.setAttribute('aria-expanded', v);
    if (barBtn) barBtn.setAttribute('aria-expanded', v);
    if (pcChatBtn) pcChatBtn.setAttribute('aria-expanded', v);
  }

  function openDrawer(source) {
    if (state.open) return;
    state.open = true;
    opener = (source === barBtn && barBtn) ? barBtn : ((source === pcChatBtn && pcChatBtn) ? pcChatBtn : trigger);
    root.classList.add('is-open');
    document.documentElement.classList.add('se-open');
    setExpanded(true);
    lockScroll(true);
    if (state.view !== 'thread' || !threadEl.children.length) showView('welcome');
    document.addEventListener('keydown', onKeyDown, true);
    window.requestAnimationFrame(function () {
      try { drawer.focus({ preventScroll: true }); } catch (e) { drawer.focus(); }
    });
  }

  function isShown(el) {
    if (!el) return false;
    return !!(el.getClientRects && el.getClientRects().length);
  }

  function closeDrawer() {
    if (!state.open) return;
    state.open = false;
    root.classList.remove('is-open');
    document.documentElement.classList.remove('se-open');
    setExpanded(false);
    lockScroll(false);
    document.removeEventListener('keydown', onKeyDown, true);
    /* 포커스 복귀 — 연 트리거로. 그 트리거가 숨김(모바일 알약 등)이면 보이는 쪽으로 */
    var target = opener;
    if (!isShown(target)) target = isShown(trigger) ? trigger : (isShown(barBtn) ? barBtn : trigger);
    window.requestAnimationFrame(function () {
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    });
  }

  function focusables() {
    var nodes = drawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.hidden) continue;
      if (el.offsetParent === null && el !== drawer) continue;
      list.push(el);
    }
    return list;
  }

  function onKeyDown(e) {
    if (!state.open) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      e.stopPropagation();
      closeDrawer();
      return;
    }
    if (e.key === 'Tab') {
      var f = focusables();
      if (!f.length) { e.preventDefault(); drawer.focus(); return; }
      var first = f[0], last = f[f.length - 1];
      var active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || active === drawer || !drawer.contains(active)) {
          e.preventDefault(); last.focus();
        }
      } else {
        if (active === last || !drawer.contains(active)) {
          e.preventDefault(); first.focus();
        }
      }
    }
  }

  /* ====================== 6) 이벤트 ====================== */
  function bind() {
    trigger.addEventListener('click', function () { openDrawer(trigger); });
    closeBtn.addEventListener('click', closeDrawer);

    gridEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-node]') : null;
      if (!b) return;
      askNode(b.getAttribute('data-node'), b.textContent, true);
    });

    threadEl.addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('button[data-to]') : null;
      if (chip) {
        var to = chip.getAttribute('data-to');
        if (to === 'home') { goHome(); return; }
        var label = chip.textContent.replace(/^←\s*/, '');
        askNode(to, label, true);
        return;
      }
      var a = e.target.closest ? e.target.closest('a.se-link') : null;
      if (a) {
        var href = a.getAttribute('href') || '';
        /* 같은 페이지 안 앵커(#newsletter 등)로 이동하면 드로어를 닫아 배경을 보여 준다 */
        if (href.indexOf('/#') === 0) {
          lockScroll(false);
          closeDrawer();
        }
      }
    });

    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = (inputEl.value || '').replace(/\s+/g, ' ').trim();
      if (!text) { inputEl.focus(); return; }
      inputEl.value = '';
      updateSend();
      var nodeId = matchNode(text);
      if (nodeId === 'home') { goHome(); return; }
      if (state.view !== 'thread') showView('thread');
      removeFollow();
      pushUser(text);
      pushNode(nodeId || 'fallback');
      scrollToEnd();
    });

    inputEl.addEventListener('input', updateSend);

    /* 사이트 KR|EN 토글: html[lang] / html[data-lang] 변화 감지 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        var l = detectLang();
        if (l !== state.lang) setLang(l);
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-lang'] });
    }

    window.addEventListener('resize', syncBarState, { passive: true });
    window.addEventListener('orientationchange', syncBarState, { passive: true });

    /* 사이트가 나중에 .float-stack 을 다시 그리는 경우에도 버튼이 사라지지 않게 */
    if (window.MutationObserver) {
      var mo2 = new MutationObserver(function () {
        if (!document.querySelector('.float-stack')) return;
        if (!document.getElementById('seBarBtn')) { mountBarButton(); syncBarState(); }
        if (!document.getElementById('pcDock')) mountPcDock();
      });
      mo2.observe(document.body, { childList: true, subtree: true });
    }
  }

  function updateSend() {
    sendBtn.disabled = !(inputEl.value || '').trim();
  }

  function setLang(lang) {
    state.lang = lang;
    data = SCENARIO[lang] || KO;
    refreshTexts();
    if (state.open) goHome();
    else { threadEl.innerHTML = ''; showView('welcome'); }
    updateSend();
  }

  /* ====================== 7) 시작 ====================== */
  function init() {
    build();
    state.lang = detectLang();
    data = SCENARIO[state.lang] || KO;
    refreshTexts();
    bind();
    syncBarState();
    updateSend();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
