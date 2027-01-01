/*!
 * sunedu-chat.js — 노선영교육연구소 '빠른 상담' (정적 시나리오 챗봇 · A안 8카드 · 18노드 · 2027-01-01)
 * ---------------------------------------------------------------------------
 * · 100% 자체 호스팅 · 외부 요청 0 · 의존성 0 · 순수 JS
 * · 정적 시나리오(질문 카드 8개 = 고객여정 5단계) + 키워드 매칭 — 서버·LLM·키 없음
 * · UI: 오른쪽 풀-높이 드로어, 버튼 문구 '빠른 상담' / 'Quick Chat'
 * · 접근성: role=dialog · Escape 닫기 · 포커스 트랩/복귀 · aria-live ·
 *           prefers-reduced-motion · 사이트 data-a11y-* 설정 연동
 * · 언어: html[lang] / html[data-lang] (사이트 KR|EN 토글, sunedu:lang) 감지 — KO/EN 동일 구조
 * ---------------------------------------------------------------------------
 * 사용법 (HTML에 2줄만):
 *   <link rel="stylesheet" href="assets/css/sunedu-chat.css">
 *   <script src="assets/js/sunedu-chat.js" defer></script>
 * ---------------------------------------------------------------------------
 * 2027-01-01 개편 (A안 · 고객여정 5단계):
 *   · 카드 6 → 8장(fit·how·fee·law·access·ai·docs·apply), 노드 15 → 18개
 *   · 신청서 링크를 실제 폼 앵커 #request(EN /en/#request)로 수정
 *   · 맞춤 시간표 추천기(/planner.html) 연결 · 메일 템플릿(mailto) + 본문 복사 버튼
 *   · 행정 서류 노드: 사업소득 원천징수 2.2%(2027년 지급분 기준) 안내 · 전화 010-2025-9684
 *   · EN 뉴스레터 링크 /en/#newsletter 수정 · EN/국문 구조 동일 미러링
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';

  if (window.__suneduChatLoaded) return;
  window.__suneduChatLoaded = true;

  /* ====================== 1) 사실 기반 연락처·링크 ====================== */
  var CONTACT = '/#request';                           // 교육 의뢰 신청서 폼 (홈 index.html #request)
  var CONTACT_EN = '/en/#request';                     // English request form (en/index.html #request)
  var PLANNER = '/planner.html';                       // 맞춤 시간표 추천기(1분 커리큘럼)
  var KAKAO = 'https://pf.kakao.com/_KxoSws';          // 카카오톡 채널 상담
  var MAIL = 'contact@sunedu.kr';                      // 대표 메일
  var PHONE = '010-2025-9684';                         // 대표 전화 (국문 표기)
  var PHONE_TEL = 'tel:010-2025-9684';
  var PHONE_EN = '+82-10-2025-9684';                   // English 표기
  var PHONE_TEL_EN = 'tel:+82-10-2025-9684';
  var PAGE_KEYNOTE = '/keynote.html';                  // 동기부여 강연 · 명사특강
  var PAGE_PROGRAMS = '/programs.html';                // 교육 프로그램
  var PAGE_BOOKS = '/books.html';                      // 저서출간
  var PAGE_SENSORY = '/sensory.html';                  // 감각다양성 교육 · 소통 접근성
  var PAGE_SCHOOL = '/school.html';                    // 학교 장애이해교육
  var PAGE_FAQ = '/faq.html';                          // 자주 묻는 질문
  var PAGE_PROPOSAL = '/proposal.html';                // 강연·워크숍 공식 제안서(품의용)
  var PAGE_CASES = '/cases.html';                      // 대표 강연·교육 사례
  var PAGE_EN = '/en/';                                // Global Speaking (ENG)
  var PAGE_AUDIENCE = '/#audience';                    // 대상별 맞춤 교육(홈 #audience)
  var NEWSLETTER = '/#newsletter';                     // 뉴스레터 구독(국문)
  var NEWSLETTER_EN = '/en/#newsletter';               // 뉴스레터 구독(영문)

  /* ---- '메일 신청' 템플릿 (제목·본문 자동 채움 · 2027-01-01) ---- */
  function mailto(subject, body) {
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(String(body || '').replace(/\r?\n/g, '\r\n'));
  }

  var BODY_APPLY_KO = [
    '안녕하세요. 아래와 같이 교육을 문의드립니다.',
    '',
    '· 기관명:',
    '· 담당자 / 직책:',
    '· 연락처(이메일 · 전화):',
    '· 희망 주제: (예: 직장 내 장애인식개선교육 / 명사특강 / 접근성 · 소통 자문 / AI 에이전트 활용 교육)',
    '· 대상 · 인원:',
    '· 희망 일정 · 시간:',
    '· 진행 방식: 대면 / 온라인',
    '· 예산 범위(선택):',
    '· 요청 서류(선택): 강연·워크숍 공식 제안서 / 회사소개서 / 사전기획안 / 사업자등록증 / 통장사본',
    '· 문의 사항:'
  ].join('\n');
  var BODY_DOCS_KO = [
    '안녕하세요. 아래 자료를 요청드립니다.',
    '',
    '· 기관명:',
    '· 담당자 / 직책:',
    '· 연락처(이메일 · 전화):',
    '· 요청 자료: 회사소개서 / 사전기획안 / 사업자등록증 / 통장사본 (필요한 항목만 남겨 주세요)',
    '· 교육 일정(예정):',
    '· 문의 사항:'
  ].join('\n');
  var BODY_APPLY_EN = [
    'Hello,',
    '',
    'I would like to inquire about a talk or workshop.',
    '',
    '· Organization:',
    '· Contact (email · phone):',
    '· Topic: (e.g. workplace disability-awareness training / keynote / communication access advisory / AI Agent Literacy)',
    '· Audience & size:',
    '· Preferred date & time:',
    '· Format: in person / online',
    '· Budget (optional):',
    '· Documents needed (optional): talk & workshop proposal / company profile / pre-planning brief / business registration / bank account copy',
    '· Notes:'
  ].join('\n');
  var BODY_DOCS_EN = [
    'Hello,',
    '',
    'I would like to request the following documents.',
    '',
    '· Organization:',
    '· Contact (email · phone):',
    '· Documents: company profile / pre-planning brief / business registration / bank account copy (keep the ones you need)',
    '· Planned date:',
    '· Notes:'
  ].join('\n');

  var MAILTO_APPLY = mailto('[교육의뢰] 기관명 / 담당자', BODY_APPLY_KO);
  var MAILTO_DOCS = mailto('[자료 요청] 회사소개서·사전기획안·사업자등록증·통장사본', BODY_DOCS_KO);
  var MAILTO_APPLY_EN = mailto('[Speaking Inquiry] Organization — Sunyoung Roh', BODY_APPLY_EN);
  var MAILTO_DOCS_EN = mailto('[Document Request] Company profile, pre-planning brief, business registration, bank account copy', BODY_DOCS_EN);

  /* ====================== 2) 시나리오 데이터 (KO / EN) ====================== */

  var KO = {
    ui: {
      trigger: '빠른 상담',
      brand: '노선영교육연구소 빠른 상담',
      close: '상담 창 닫기',
      dialog: '노선영교육연구소 빠른 상담',
      title: '무엇이 궁금하세요?',
      sub: '기관·기업 교육 담당자님이 자주 묻는 순서로 모았습니다. 골라 주시거나 적어 주세요.',
      trust: '2015~2027 누적 · 출강 기관 800+ · 재초청률 65% · 수상 5건 · 《평생교육학연구》 게재 확정',
      planner: '맞춤 시간표 추천기로 내 기관에 맞는 안 찾기 →',
      grid: '자주 묻는 질문',
      placeholder: '궁금한 것을 적어 주세요',
      send: '보내기',
      note: '바로 답이 어려운 내용은 신청서·메일·카카오톡으로 이어 드립니다. 영업일 기준 1~2일 안에 회신드려요. 대표 전화 010-2025-9684',
      home: '처음으로',
      newWin: '(새 창에서 열림)',
      copied: '복사됨',
      copiedAnnounce: '메일 본문을 클립보드에 복사했습니다.',
      copyFail: '복사되지 않았습니다. 본문을 길게 눌러 직접 복사해 주세요.'
    },
    cards: [
      { to: 'fit', label: '우리 기관에 맞는 교육은 뭔가요?' },
      { to: 'how', label: '소통·질의응답·통역은 어떻게 하나요?' },
      { to: 'fee', label: '강연료·출장비는 어떻게 되나요?' },
      { to: 'law', label: '1월 31일 법정교육, 준비되셨나요?' },
      { to: 'access', label: '접근성 · 소통 자문이 궁금해요' },
      { to: 'ai', label: 'AI 에이전트 활용 교육이 뭔가요?' },
      { to: 'docs', label: '강의계획서·세금계산서 등 서류' },
      { to: 'apply', label: '지금 신청·문의하기' }
    ],
    nodes: {
      fit: {
        text: '<strong>대상별로 네 가지, 그리고 공통 프로그램이 있어요.</strong><br>' +
          '• <strong>01 공공기관·기업 조직</strong> — 접근성 · 소통 자문(신규), 장애인식개선교육, 감각다양성 워크숍<br>' +
          '• <strong>02 초·중·고·대학·청년</strong> — 학생 장애이해·감각다양성, 도전하는 열정에 장애는 없다<br>' +
          '• <strong>03 장애인 당사자</strong> — 장애인 리더십·자기회복, AI 에이전트 활용 교육(신규)<br>' +
          '• <strong>04 장애 자녀 부모</strong> — 장애 자녀와 함께 성장하는 부모 교육<br>' +
          '• <strong>공통</strong> — 수어·국제수어 체험 특강, 작가와의 만남·북콘서트, 창작 글쓰기·농인 학습자 특강<br>' +
          '기관 목적과 대상만 알려 주시면 1:1로 맞춰 추천해 드립니다. 1분이면 되는 맞춤 시간표 추천기도 있어요.',
        links: [
          { label: '맞춤 시간표 추천기로 내 기관안 찾기', href: PLANNER, primary: true },
          { label: '대상별 맞춤 교육 보기', href: PAGE_AUDIENCE },
          { label: '신청서 작성', href: CONTACT },
          { label: '대표 강연 사례', href: PAGE_CASES }
        ],
        quick: [
          { label: '공공기관·기업 조직', to: 'corp' },
          { label: '초·중·고·대학·청년', to: 'edu' },
          { label: '장애인 당사자', to: 'peer' },
          { label: '장애 자녀 부모', to: 'parent' },
          { label: '접근성 · 소통 자문', to: 'access' },
          { label: 'AI 에이전트 활용 교육', to: 'ai' },
          { label: '강연 주제 한눈에 보기', to: 'talks' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      how: {
        text: '<strong>통역사 없이도 단독 강연이 가능합니다.</strong><br>' +
          '노선영 대표는 또박또박한 구어에 수어·몸짓, 이미지 중심의 PPT를 함께 쓰는 멀티모달 소통으로 강연합니다.<br>' +
          '• <strong>소통</strong> — 말한 내용을 AI 실시간 음성→텍스트 자막으로 화면에 바로 띄우고, AI 번역·요약과 슬라이드를 함께 안내합니다.<br>' +
          '• <strong>질의응답</strong> — QR 코드로 여는 실시간 문자 Q&amp;A 보드에 질문을 모아 누구나 함께 읽습니다. 마이크 질문은 AI 자막 앱으로 바로 확인해 답합니다.<br>' +
          '• <strong>통역 조율</strong> — 행사 규모와 성격에 맞춰 수어통역·문자통역(속기)을 함께 조율합니다. 청각장애 참여자가 있거나 토론이 길면 미리 알려 주세요.<br>' +
          '• <strong>온라인</strong> — Zoom·Teams 등 기관의 화상 도구로 라이브 진행하고, 녹화본 제공도 협의합니다.<br>' +
          '• <strong>해외</strong> — 국제 컨퍼런스·해외 대학·글로벌 기업 DEI 행사, 시차에 맞춘 글로벌 온라인 키노트 모두 가능합니다.',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '자주 묻는 질문', href: PAGE_FAQ },
          { label: '감각다양성 교육 · 소통 접근성', href: PAGE_SENSORY },
          { label: 'Global Speaking (ENG)', href: PAGE_EN }
        ],
        quick: [
          { label: '강연료·출장비', to: 'fee' },
          { label: '1월 31일 법정교육', to: 'law' },
          { label: '서류·결재', to: 'docs' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      fee: {
        text: '<strong>강연료는 대상·시간·지역·형식에 따라 달라요.</strong><br>' +
          '• 수도권(서울·경기·인천): 출장비 없음<br>' +
          '• 지방: 교통비만 실비 정산 (제주·도서지역은 별도 협의)<br>' +
          '• 법정 의무교육도 같은 기준으로 안내드립니다.<br>' +
          '• 예약: 최소 2주 전 권장 · 성수기(3~6월·9~11월)는 1개월 전이 안전해요.<br>' +
          '• 해외 대면 2~3개월 전 · 글로벌 온라인 키노트 3~4주 전<br>' +
          '• 진행 시간: 40분(집중형) · 60분(기본) · 90~120분(워크숍), 대면(전국)·온라인(Zoom·Teams)<br>' +
          '• 일정이 확정되지 않았어도 희망 시기·대상·인원만 알려 주시면 가능 일정을 먼저 안내드립니다.<br>' +
          '예산 범위를 알려 주시면 견적서로 회신드립니다.',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '메일로 견적 문의 (템플릿)', href: MAILTO_APPLY },
          { label: '본문 복사', copy: BODY_APPLY_KO },
          { label: '강연·워크숍 공식 제안서', href: PAGE_PROPOSAL },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: '1월 31일 법정교육', to: 'law' },
          { label: '소통·통역', to: 'how' },
          { label: '서류·결재', to: 'docs' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      law: {
        text: '<strong>직장 내 장애인식개선교육 (법정 의무교육)</strong><br>' +
          '• 모든 사업주: 연 1회 이상 실시<br>' +
          '• 상시 50명 이상 사업주: 전년도 결과를 다음 해 <strong>1월 31일까지</strong> 한국장애인고용공단에 제출<br>' +
          '• 국가기관·공공기관·학교: 매년 1회 이상<br>' +
          '• 1월 31일 제출 기한 전에 교육을 마쳐야 한다면, 가능한 이른 날짜로 문의해 주세요.<br>' +
          '노선영 대표가 청각장애 당사자 강사로 직접 강연합니다. 인원·시간·목적을 알려 주시면 1:1로 설계하고 견적을 드립니다.<br>' +
          '• 강의 후: 수료증 템플릿 · 강의계획서 · 강사확인서 지원<br>' +
          '• 품의용: 강연·워크숍 공식 제안서(PDF) 제공',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '맞춤 시간표 추천기', href: PLANNER },
          { label: '교육 프로그램', href: PAGE_PROGRAMS },
          { label: '자주 묻는 질문', href: PAGE_FAQ }
        ],
        quick: [
          { label: '서류·결재', to: 'docs' },
          { label: '강연료·출장비', to: 'fee' },
          { label: '소통·통역', to: 'how' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      access: {
        text: '<strong>네, 접근성 · 소통 자문이 가능합니다. (신규)</strong><br>' +
          '• <strong>진행</strong> — 사전 미팅(30분) → 4대 영역 진단 → P0/P1/P2 우선순위 리포트·디브리핑(30분) → 1개월 뒤 재점검<br>' +
          '• <strong>1회 진단</strong> — 5~10쪽 PDF (5~7영업일)<br>' +
          '• <strong>분기·연간 자문</strong> — 분기 점검·감수 4건, 자문회의 90분<br>' +
          '• <strong>4대 영역</strong> — ① 음성·전화·상담 동선 ② 영상·오디오·자막·실시간 문자통역 ③ 화면 문구·안내문·알림 ④ 교육콘텐츠·워크숍 자료<br>' +
          '담당자가 다음 날 바로 고칠 수 있도록 위치·이유·대안 문구(Before→After)를 담은 리포트를 드립니다.<br>' +
          '참고용 자문 리포트로, 공식 접근성 인증 심사·코드 수정·시각장애 스크린리더 점검은 다루지 않습니다.',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '메일로 자문 문의 (템플릿)', href: MAILTO_APPLY },
          { label: '본문 복사', copy: BODY_APPLY_KO },
          { label: '감각다양성 교육 · 소통 접근성', href: PAGE_SENSORY },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'AI 에이전트 활용 교육', to: 'ai' },
          { label: '강연료·출장비', to: 'fee' },
          { label: '서류·결재', to: 'docs' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      ai: {
        text: '<strong>03 장애인 당사자 · AI 에이전트 활용 교육 (신규)</strong><br>' +
          '장애인 당사자가 AI 에이전트로 문서·메일·일정·정보 탐색을 직접 자동화하고, 일과 일상의 자율성을 넓히는 실습형 교육입니다.<br>' +
          '• 내게 가장 손이 가는 일 찾기 15′<br>' +
          '• 말이나 글로 AI 에이전트에게 지시하는 법 20′<br>' +
          '• 문서·메일·일정·정보 탐색 자동화 실습 30′<br>' +
          '• 일상에 적용할 루틴 정하기 25′<br>' +
          '• 시간: 60·90·120분 (90분 기준, 60분은 핵심 실습만, 120분은 개인별 자동화 구축까지)',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '교육 프로그램', href: PAGE_PROGRAMS },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: '장애인 리더십·자기회복', to: 'peer' },
          { label: '접근성 · 소통 자문', to: 'access' },
          { label: '강연료·출장비', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      docs: {
        text: '<strong>품의·결재에 필요한 서류를 드립니다.</strong><br>' +
          '• <strong>품의용</strong> — 강연·워크숍 공식 제안서(PDF, 아래 버튼)<br>' +
          '• <strong>자료 요청</strong> — 회사소개서 · 사전기획안 · 사업자등록증 · 통장사본 (요청 시 메일 발송)<br>' +
          '• <strong>교육 후</strong> — 수료증 템플릿 · 강의계획서 · 강사확인서<br>' +
          '• <strong>정산</strong> — 세금계산서 발행, 사업소득 원천징수(2027년 지급분 기준 2.2%, 소득세 2% + 지방소득세 0.2%) — 강연·원고 등 일반 인적용역 지급분 기준이며, 세무·기관별 세부 처리는 협의해 안내드립니다.<br>' +
          '• <strong>일정이 확정되지 않아도</strong> 희망 시기·대상·인원만 알려 주시면 가능 일정을 먼저 안내드립니다. 내부 결재 뒤에 편하게 확정하셔도 됩니다.<br>' +
          '• <strong>문의</strong> — contact@sunedu.kr · 010-2025-9684 · 카카오톡 채널',
        links: [
          { label: '자료 요청 메일 (템플릿)', href: MAILTO_DOCS, primary: true },
          { label: '본문 복사', copy: BODY_DOCS_KO },
          { label: '강연·워크숍 공식 제안서', href: PAGE_PROPOSAL },
          { label: '신청서 작성', href: CONTACT },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: '1월 31일 법정교육', to: 'law' },
          { label: '강연료·출장비', to: 'fee' },
          { label: '소통·통역', to: 'how' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      apply: {
        text: '<strong>세 가지 방법으로 바로 접수하실 수 있습니다.</strong><br>' +
          '• <strong>신청서</strong> — 온라인 신청서. 영업일 기준 1~2일 안에 입력하신 이메일로 회신드립니다.<br>' +
          '• <strong>메일</strong> — contact@sunedu.kr 로 아래 항목을 적어 보내 주세요. (기관명 / 담당자 성함·직책 / 연락처 / 희망 주제 / 대상·인원 / 희망 일정·시간 / 대면·온라인 / 예산 범위)<br>' +
          '• <strong>카카오톡 채널</strong> — 짧은 질문에 가장 빠릅니다.<br>' +
          '• <strong>전화</strong> — 010-2025-9684<br>' +
          '• 정산·서류가 필요하시면 신청서의 요청사항에 함께 적어 주세요.',
        links: [
          { label: '신청서 작성 (온라인)', href: CONTACT, primary: true },
          { label: '메일로 신청 (본문 템플릿)', href: MAILTO_APPLY },
          { label: '본문 복사', copy: BODY_APPLY_KO },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true },
          { label: '자주 묻는 질문', href: PAGE_FAQ }
        ],
        quick: [
          { label: '강연료·출장비', to: 'fee' },
          { label: '서류·결재', to: 'docs' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      talks: {
        text: '<strong>강연은 대상에 맞춰 네 갈래, 그리고 공통 프로그램이 있어요.</strong><br>' +
          '• <strong>공공기관·기업 조직</strong> — 장애인식개선교육, 감각다양성 워크숍, 접근성 · 소통 자문<br>' +
          '• <strong>초·중·고·대학·청년</strong> — 학생 장애이해·감각다양성, 도전하는 열정에 장애는 없다(세바시 378회)<br>' +
          '• <strong>장애인 당사자</strong> — 장애인 리더십·자기회복, AI 에이전트 활용 교육<br>' +
          '• <strong>장애 자녀 부모</strong> — 장애 자녀와 함께 성장하는 부모 교육<br>' +
          '• <strong>공통</strong> — 수어·국제수어 체험 특강, 작가와의 만남·북콘서트, 창작 글쓰기·농인 학습자 특강<br>' +
          '대표 강연으로 세바시 378회·525회, KBS 「여유만만」이 있습니다.',
        links: [
          { label: '맞춤 시간표 추천기', href: PLANNER, primary: true },
          { label: '대표 강연 사례', href: PAGE_CASES },
          { label: '명사특강 안내', href: PAGE_KEYNOTE },
          { label: '신청서 작성', href: CONTACT }
        ],
        quick: [
          { label: '공공기관·기업 조직', to: 'corp' },
          { label: '초·중·고·대학·청년', to: 'edu' },
          { label: '장애인 당사자', to: 'peer' },
          { label: '장애 자녀 부모', to: 'parent' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      corp: {
        text: '<strong>01 공공기관·기업 조직</strong><br>' +
          '• <strong>접근성 · 소통 자문</strong>(신규) — 전화·자막·키오스크·교육자료의 청각·감각 접근성 점검<br>' +
          '• <strong>장애인식개선교육</strong>(인기) — 당사자가 직접 전하는 법정 의무교육·관리자 특강 (60~120분)<br>' +
          '• <strong>감각다양성 워크숍</strong> — 무음 소통 미션, 역할 바꿔 보기 (90~120분)<br>' +
          '기관의 목적과 대상에 맞춰 1:1로 설계하고, 품의·결재용 공식 제안서를 드립니다.',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '강연·워크숍 공식 제안서', href: PAGE_PROPOSAL },
          { label: '접근성 · 소통 자문', href: PAGE_AUDIENCE },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: '초·중·고·대학·청년', to: 'edu' },
          { label: '1월 31일 법정교육', to: 'law' },
          { label: '강연료·출장비', to: 'fee' },
          { label: '서류·결재', to: 'docs' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      edu: {
        text: '<strong>02 초·중·고·대학·청년</strong><br>' +
          '• <strong>학생 장애이해 · 감각다양성</strong> — 수어·문자통역·보청기 체험, 또래 소통법 (40~90분, 초·중·고·대학)<br>' +
          '• <strong>도전하는 열정에 장애는 없다</strong>(인기) — 세바시 378회 메시지, 강점으로 진로 세우기 (60분, 중·고·대·청년)<br>' +
          '• <strong>수어 · 국제수어 체험 특강</strong> — 한국수어·국제수어 첫걸음과 농문화 (40~90분)<br>' +
          '학교 정규 수업은 40~50분에 맞춰 진행합니다.',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '학교 장애이해교육', href: PAGE_SCHOOL },
          { label: '대표 강연 사례', href: PAGE_CASES },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: '공공기관·기업 조직', to: 'corp' },
          { label: '장애 자녀 부모', to: 'parent' },
          { label: '강연료·출장비', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      peer: {
        text: '<strong>03 장애인 당사자</strong><br>' +
          '• <strong>장애인 리더십 · 자기회복</strong>(인기) — 경험을 강점의 언어로 바꾸고 커리어 로드맵 그리기 (60~120분)<br>' +
          '• <strong>AI 에이전트 활용 교육</strong>(신규) — 문서·메일·일정·정보 탐색을 직접 자동화하는 실습 (60~120분)<br>' +
          '주요 협업: 에이유디(AUD) 사회적협동조합 · 서대문농아인복지관 · 서울광역청년센터 · 예산군',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '대표 강연 사례', href: PAGE_CASES },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'AI 에이전트 활용 교육', to: 'ai' },
          { label: '장애 자녀 부모', to: 'parent' },
          { label: '접근성 · 소통 자문', to: 'access' },
          { label: '강연료·출장비', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
      },
      parent: {
        text: '<strong>04 장애 자녀 부모</strong><br>' +
          '• <strong>장애 자녀와 함께 성장하는 부모 교육</strong> — 부모의 질문 정리 20′ · 자립을 돕는 대화 연습 25′ · 가정에서 해 볼 작은 실험 정하기 15′ (60분)<br>' +
          '아이의 다름을 이해하고 자립을 응원하는 현실적인 소통법을 함께 만듭니다.',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true },
          { label: '대표 강연 사례', href: PAGE_CASES }
        ],
        quick: [
          { label: '초·중·고·대학·청년', to: 'edu' },
          { label: '장애인 당사자', to: 'peer' },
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
          { label: '우리 기관에 맞는 교육은?', to: 'fit' },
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
          { label: 'Global Speaking & Speaker Kit', href: PAGE_EN, primary: true },
          { label: '메일로 문의 (템플릿)', href: MAILTO_APPLY },
          { label: '본문 복사', copy: BODY_APPLY_KO },
          { label: '신청서 작성', href: CONTACT }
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
        text: '정확한 안내를 위해 아래 질문을 골라 주시거나, 신청서·카카오톡으로 문의해 주세요.',
        links: [
          { label: '신청서 작성', href: CONTACT, primary: true },
          { label: '카카오톡 채널 상담', href: KAKAO, ext: true },
          { label: '메일로 문의 (템플릿)', href: MAILTO_APPLY },
          { label: '자주 묻는 질문', href: PAGE_FAQ }
        ],
        quick: [
          { label: '우리 기관에 맞는 교육은?', to: 'fit' },
          { label: '소통·통역은 어떻게?', to: 'how' },
          { label: '강연료·출장비', to: 'fee' },
          { label: '처음으로', to: 'home', home: true }
        ]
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
      sub: 'The questions education and HR managers ask most, in order. Pick one or type your own.',
      trust: '2015–2027 · 800+ organizations · 65% re-invitation rate · 5 awards · KCI journal article accepted',
      planner: 'Find the right fit — 1-minute timetable recommender →',
      grid: 'Frequently asked questions',
      placeholder: 'Type your question',
      send: 'Send',
      note: 'If a question needs a fuller answer, we continue by request form, email or KakaoTalk. We reply within 1–2 business days. Phone +82-10-2025-9684',
      home: 'Back to start',
      newWin: '(opens in a new window)',
      copied: 'Copied',
      copiedAnnounce: 'Email message copied to the clipboard.',
      copyFail: 'Copy failed. Please select and copy the text manually.'
    },
    cards: [
      { to: 'fit', label: 'What program fits our organization?' },
      { to: 'how', label: 'How do communication, Q&A and interpretation work?' },
      { to: 'fee', label: 'How are fees and travel costs set?' },
      { to: 'law', label: 'Ready for the January 31 workplace training deadline?' },
      { to: 'access', label: 'Do you offer communication access advisory?' },
      { to: 'ai', label: 'What is the AI Agent Literacy workshop?' },
      { to: 'docs', label: 'Paperwork: lesson plans, invoices and more' },
      { to: 'apply', label: 'Apply or ask now' }
    ],
    nodes: {
      fit: {
        text: '<strong>Four audiences, plus shared programs.</strong><br>' +
          '• <strong>01 Public bodies &amp; corporate teams</strong> — communication access advisory (New), disability-awareness training, sensory diversity workshop<br>' +
          '• <strong>02 Schools, universities &amp; youth</strong> — student disability-awareness &amp; sensory diversity, “With passion, disability is no barrier”<br>' +
          '• <strong>03 People with disabilities</strong> — disability leadership &amp; self-recovery, AI Agent Literacy &amp; Workflow (New)<br>' +
          '• <strong>04 Parents of children with disabilities</strong> — Growing Together: Parent Education<br>' +
          '• <strong>Shared</strong> — Korean &amp; International Sign taster sessions, author talks &amp; book concerts, creative writing &amp; Deaf learner sessions<br>' +
          'Tell us your goal and audience and we tailor a 1:1 recommendation. There is also a 1-minute timetable recommender.',
        links: [
          { label: 'Find the fit with the timetable recommender', href: PLANNER, primary: true },
          { label: 'Programs by audience', href: PAGE_AUDIENCE },
          { label: 'Request form', href: CONTACT_EN },
          { label: 'Case studies', href: PAGE_CASES }
        ],
        quick: [
          { label: 'Public bodies & corporates', to: 'corp' },
          { label: 'Schools, universities & youth', to: 'edu' },
          { label: 'People with disabilities', to: 'peer' },
          { label: 'Parents', to: 'parent' },
          { label: 'Communication access advisory', to: 'access' },
          { label: 'AI Agent Literacy', to: 'ai' },
          { label: 'All talk topics', to: 'talks' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      how: {
        text: '<strong>She can deliver a talk on her own — interpreters are not required.</strong><br>' +
          'Sunyoung Roh uses multimodal communication: clear, measured speech with sign language and gesture, and image-led slides.<br>' +
          '• <strong>Communication</strong> — spoken content appears on screen through real-time AI speech-to-text captioning, with AI-powered live translation and summarisation and the matching slides.<br>' +
          '• <strong>Q&amp;A</strong> — questions are collected on a live text Q&amp;A board opened by QR code, so everyone can read them together. Microphone questions are read right away through the live AI captioning app.<br>' +
          '• <strong>Interpreters</strong> — we coordinate sign-language and live captioning (stenography / CART) support to suit the size and nature of the event. Tell us in advance if Deaf participants are attending or the discussion will run long.<br>' +
          '• <strong>Online</strong> — live on your platform (Zoom, Teams and others); recording can be arranged.<br>' +
          '• <strong>International</strong> — international conferences, universities and corporate DEI events, plus global virtual keynotes across time zones.',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'FAQ', href: PAGE_FAQ },
          { label: 'Sensory diversity & communication access', href: PAGE_SENSORY },
          { label: 'Global Speaking (ENG)', href: PAGE_EN }
        ],
        quick: [
          { label: 'Fees & travel', to: 'fee' },
          { label: 'January 31 statutory training', to: 'law' },
          { label: 'Paperwork for approval', to: 'docs' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      fee: {
        text: '<strong>Fees depend on audience, length, location and format.</strong><br>' +
          '• Seoul metropolitan area: no travel fee<br>' +
          '• Outside it: transportation at cost (Jeju and islands by arrangement)<br>' +
          '• Statutory training follows the same basis.<br>' +
          '• Booking: at least 2 weeks ahead recommended · in peak season (Mar–Jun, Sep–Nov) a month ahead is safer.<br>' +
          '• International in person: 2–3 months ahead · global virtual keynote: 3–4 weeks<br>' +
          '• Length: 40 min (focused) · 60 min (standard) · 90–120 min (workshop) · in person across Korea or online (Zoom, Teams)<br>' +
          '• Even if your date is not fixed yet, tell us the preferred period, audience and size and we will share available dates first.<br>' +
          'Share your budget range and we will reply with a quote.',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'Email for a quote (template)', href: MAILTO_APPLY_EN },
          { label: 'Copy message', copy: BODY_APPLY_EN },
          { label: 'Talk & workshop proposal', href: PAGE_PROPOSAL },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'January 31 statutory training', to: 'law' },
          { label: 'Communication & interpreters', to: 'how' },
          { label: 'Paperwork for approval', to: 'docs' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      law: {
        text: '<strong>Workplace disability-awareness training (statutory)</strong><br>' +
          '• Every employer: at least once a year<br>' +
          '• 50+ regular employees: submit last year’s results to the Korea Employment Agency for Persons with Disabilities by <strong>January 31</strong><br>' +
          '• National and public institutions and schools: at least once a year<br>' +
          '• If training must be completed before the January 31 deadline, ask us for the earliest available dates.<br>' +
          'Sunyoung Roh, a Deaf trainer, delivers the session in person. Tell us the size, length and purpose and we will design it 1:1 and send a quote.<br>' +
          '• After the session: certificate template · lesson plan · trainer confirmation letter<br>' +
          '• For internal approval: Talk &amp; Workshop Proposal (PDF)',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'Timetable recommender', href: PLANNER },
          { label: 'Programs', href: PAGE_PROGRAMS },
          { label: 'FAQ', href: PAGE_FAQ }
        ],
        quick: [
          { label: 'Paperwork for approval', to: 'docs' },
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Communication & interpreters', to: 'how' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      access: {
        text: '<strong>Yes — communication access advisory (New).</strong><br>' +
          '• <strong>Process</strong> — pre-meeting (30 min) → four-area audit → P0/P1/P2 priority report &amp; debrief (30 min) → re-check after one month<br>' +
          '• <strong>One-time audit</strong> — 5–10-page PDF (5–7 business days)<br>' +
          '• <strong>Quarterly / annual advisory</strong> — quarterly review &amp; proofreading (4 items), 90-minute advisory meeting<br>' +
          '• <strong>Four areas</strong> — ① voice, phone and inquiry flows ② video, audio, captions and live captioning ③ on-screen copy, notices and notifications ④ training content and workshop materials<br>' +
          'We deliver a report with location, reason and alternative wording (Before→After) so your team can fix it the next day.<br>' +
          'This is a reference advisory report — not an official certification audit, code fix or screen-reader testing.',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'Email an advisory inquiry (template)', href: MAILTO_APPLY_EN },
          { label: 'Copy message', copy: BODY_APPLY_EN },
          { label: 'Sensory diversity & communication access', href: PAGE_SENSORY },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'AI Agent Literacy', to: 'ai' },
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Paperwork for approval', to: 'docs' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      ai: {
        text: '<strong>03 People with disabilities · AI Agent Literacy &amp; Workflow (New)</strong><br>' +
          'A hands-on workshop where people with disabilities use AI agents to automate documents, email, schedules and information search — widening autonomy at work and in daily life.<br>' +
          '• Finding the task that takes the most out of me 15′<br>' +
          '• Directing an AI agent by voice or text 20′<br>' +
          '• Hands-on automation of documents, email, schedules and information search 30′<br>' +
          '• Choosing a routine for daily life 25′<br>' +
          '• Length: 60 · 90 · 120 min (based on 90 min; 60 min covers the core practice, 120 min builds your own automations)',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'Programs', href: PAGE_PROGRAMS },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'Disability leadership', to: 'peer' },
          { label: 'Communication access advisory', to: 'access' },
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      docs: {
        text: '<strong>Everything you need for internal approval and records.</strong><br>' +
          '• <strong>For internal approval</strong> — Talk &amp; Workshop Proposal (PDF, button below)<br>' +
          '• <strong>Document request</strong> — company profile · pre-planning brief · business registration · bank account copy (sent by email on request)<br>' +
          '• <strong>After the session</strong> — certificate template · lesson plan · trainer confirmation letter<br>' +
          '• <strong>Invoicing &amp; tax</strong> — tax invoice; business-income withholding in Korea is 2.2% for payments made in 2027 (income tax 2% + local income tax 0.2%), for general personal-service payments such as talks and manuscripts. Details are confirmed with each organisation at the quote and contract stage.<br>' +
          '• <strong>Even before your date is fixed</strong> — tell us the preferred period, audience and size and we will share available dates first. You can confirm after internal approval.<br>' +
          '• <strong>Contact</strong> — contact@sunedu.kr · +82-10-2025-9684 · KakaoTalk channel',
        links: [
          { label: 'Document request email (template)', href: MAILTO_DOCS_EN, primary: true },
          { label: 'Copy message', copy: BODY_DOCS_EN },
          { label: 'Talk & workshop proposal', href: PAGE_PROPOSAL },
          { label: 'Request form', href: CONTACT_EN },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'January 31 statutory training', to: 'law' },
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Communication & interpreters', to: 'how' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      apply: {
        text: '<strong>Three ways to reach us right away.</strong><br>' +
          '• <strong>Request form</strong> — the online form. We reply to the email you enter within 1–2 business days.<br>' +
          '• <strong>Email</strong> — write to contact@sunedu.kr with: organization / name &amp; title / contact / topic / audience &amp; size / preferred date &amp; time / in person or online / budget range.<br>' +
          '• <strong>KakaoTalk channel</strong> — fastest for short questions.<br>' +
          '• <strong>Phone</strong> — +82-10-2025-9684<br>' +
          '• If you need documents or invoicing, add them in the notes field of the request form.',
        links: [
          { label: 'Request form (online)', href: CONTACT_EN, primary: true },
          { label: 'Email us (message template)', href: MAILTO_APPLY_EN },
          { label: 'Copy message', copy: BODY_APPLY_EN },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true },
          { label: 'FAQ', href: PAGE_FAQ }
        ],
        quick: [
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Paperwork for approval', to: 'docs' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      talks: {
        text: '<strong>Four audiences, plus shared programs.</strong><br>' +
          '• <strong>Public bodies &amp; corporate teams</strong> — disability-awareness training, sensory diversity workshop, communication access advisory<br>' +
          '• <strong>Schools, universities &amp; youth</strong> — student disability-awareness &amp; sensory diversity, “With passion, disability is no barrier” (Sebasi #378)<br>' +
          '• <strong>People with disabilities</strong> — disability leadership &amp; self-recovery, AI Agent Literacy &amp; Workflow<br>' +
          '• <strong>Parents of children with disabilities</strong> — Growing Together: Parent Education<br>' +
          '• <strong>Shared</strong> — Korean &amp; International Sign taster sessions, author talks &amp; book concerts, creative writing &amp; Deaf learner sessions<br>' +
          'Signature talks include Sebasi #378 and #525 and KBS “Yeo Yu Man Man”.',
        links: [
          { label: 'Timetable recommender', href: PLANNER, primary: true },
          { label: 'Case studies', href: PAGE_CASES },
          { label: 'Keynote & speaking', href: PAGE_KEYNOTE },
          { label: 'Request form', href: CONTACT_EN }
        ],
        quick: [
          { label: 'Public bodies & corporates', to: 'corp' },
          { label: 'Schools, universities & youth', to: 'edu' },
          { label: 'People with disabilities', to: 'peer' },
          { label: 'Parents', to: 'parent' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      corp: {
        text: '<strong>01 Public bodies &amp; corporate teams</strong><br>' +
          '• <strong>Communication access advisory</strong> (New) — hearing and sensory access review of phone, captions, kiosks and training materials<br>' +
          '• <strong>Disability-awareness training</strong> (Popular) — statutory training and manager sessions delivered by a Deaf trainer (60–120 min)<br>' +
          '• <strong>Sensory diversity workshop</strong> — silent communication missions, role swap (90–120 min)<br>' +
          'We design 1:1 to your goal and audience, with a formal proposal for internal approval.',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'Talk & workshop proposal', href: PAGE_PROPOSAL },
          { label: 'Programs by audience', href: PAGE_AUDIENCE },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'Schools, universities & youth', to: 'edu' },
          { label: 'January 31 statutory training', to: 'law' },
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Paperwork for approval', to: 'docs' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      edu: {
        text: '<strong>02 Schools, universities &amp; youth</strong><br>' +
          '• <strong>Student disability-awareness &amp; sensory diversity</strong> — sign language, live captioning and hearing-aid experience, peer communication (40–90 min; elementary to university)<br>' +
          '• <strong>With passion, disability is no barrier</strong> (Popular) — the Sebasi #378 message, building a career on strengths (60 min)<br>' +
          '• <strong>Korean &amp; International Sign taster</strong> — first steps in Korean Sign Language and International Sign, Deaf culture (40–90 min)<br>' +
          'School lessons are adapted to 40–50-minute periods.',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'School programs', href: PAGE_SCHOOL },
          { label: 'Case studies', href: PAGE_CASES },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'Public bodies & corporates', to: 'corp' },
          { label: 'Parents', to: 'parent' },
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      peer: {
        text: '<strong>03 People with disabilities</strong><br>' +
          '• <strong>Disability leadership &amp; self-recovery</strong> (Popular) — turning experience into the language of strengths, building a career roadmap (60–120 min)<br>' +
          '• <strong>AI Agent Literacy &amp; Workflow</strong> (New) — hands-on practice automating documents, email, schedules and information search (60–120 min)<br>' +
          'Recent partners: AUD Social Cooperative · Seodaemun Deaf Welfare Center · Seoul Youth Center · Yesan County',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'Case studies', href: PAGE_CASES },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true }
        ],
        quick: [
          { label: 'AI Agent Literacy', to: 'ai' },
          { label: 'Parents', to: 'parent' },
          { label: 'Communication access advisory', to: 'access' },
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      parent: {
        text: '<strong>04 Parents of children with disabilities</strong><br>' +
          '• <strong>Growing Together: Parent Education</strong> — sorting the parent’s questions 20′ · practising conversations that support independence 25′ · choosing a small experiment at home 15′ (60 min)<br>' +
          'We build practical communication habits together — understanding the child’s difference and supporting independence.',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true },
          { label: 'Case studies', href: PAGE_CASES }
        ],
        quick: [
          { label: 'Schools, universities & youth', to: 'edu' },
          { label: 'People with disabilities', to: 'peer' },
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
          { label: 'Subscribe to the newsletter', href: NEWSLETTER_EN }
        ],
        quick: [
          { label: 'What fits our organization?', to: 'fit' },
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
          { label: 'Global Speaking & Speaker Kit', href: PAGE_EN, primary: true },
          { label: 'Email us (template)', href: MAILTO_APPLY_EN },
          { label: 'Copy message', copy: BODY_APPLY_EN },
          { label: 'Request form', href: CONTACT_EN }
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
        text: 'For an exact answer, please pick a question below, or reach us by request form, email or KakaoTalk.',
        links: [
          { label: 'Request form', href: CONTACT_EN, primary: true },
          { label: 'KakaoTalk channel', href: KAKAO, ext: true },
          { label: 'Email us (template)', href: MAILTO_APPLY_EN },
          { label: 'FAQ', href: PAGE_FAQ }
        ],
        quick: [
          { label: 'What fits our organization?', to: 'fit' },
          { label: 'Communication & interpreters', to: 'how' },
          { label: 'Fees & travel', to: 'fee' },
          { label: 'Back to start', to: 'home', home: true }
        ]
      },
      thanks: {
        text: 'Thank you. Come back any time you need help.',
        quick: [{ label: 'Back to start', to: 'home', home: true }]
      }
    }
  };

  /* PHONE·PHONE_TEL은 문구(apply·docs·note)에 직접 표기하고, EN 표기는 PHONE_EN·PHONE_TEL_EN 상수를 쓴다 */
  var SCENARIO = { ko: KO, en: EN };

  /* ====================== 3) 키워드 매칭 규칙 (좁고 확실한 의도 → 비용·일정 → 대상 → 일반) ====================== */
  var RULES = [
    /* 1) 행정 서류 — '강의계획서'가 강연으로 가던 문제 해결 */
    [/(세금계산서|원천\s?징수|2\.2\s*%|수료증|강의\s?계획서|강사\s?확인서|사업자\s?등록증|통장\s?사본|회사\s?소개서|사전\s?기획안|공문|품의|결재|제안서|견적서|서류|invoice|tax\s?invoice|receipt|certificate|syllabus|proposal|document)/i, 'docs'],
    /* 2) 법정 의무교육 */
    [/(법정|의무\s?교육|인식\s?개선|장애인식|장애이해|1월\s?31|고용공단|statutory|workplace\s?(disability|training)|compliance|disability\s?awareness|awareness\s?training|january\s?31)/i, 'law'],
    /* 3) AI 에이전트 활용 교육 */
    [/(AI\s?에이전트|에이전트|자동화|AI\s?리터러시|AI\s?(agent|literacy|workflow)|AI\s?(활용\s?)?교육|automation)/i, 'ai'],
    /* 3.5) 수어 체험·국제수어 예외 — how·global보다 먼저 */
    [/(수어\s?(체험|특강|배우|입문|강의)|국제\s?수어|international\s?sign|korean\s?sign|sign\s?language\s?(class|taster|workshop))/i, 'edu'],
    /* 4) 해외·글로벌 */
    [/(영어|영문|해외|글로벌|english|global|international|overseas|abroad|speaker\s?kit)/i, 'global'],
    /* 5) 소통·질의응답·통역·온라인 (통역·자막·수어를 접근성 자문에서 분리) */
    [/(통역|문자\s?통역|속기|\bcart\b|자막|수어\s?통역|질의\s?응답|Q\s?&\s?A|소통\s?(방식|은|이|에)|멀티모달|온라인|비대면|화상|zoom|teams|녹화|caption|interpret|online|virtual|record)/i, 'how'],
    /* 6) 접근성 · 소통 자문 */
    [/(자문|접근성|배리어\s?프리|barrier|키오스크|스크린\s?리더|감각\s?다양성\s?(자문|진단)|진단|advis|accessib|audit|consult|kiosk|screen\s?reader)/i, 'access'],
    /* 7) 비용·일정 (강사료 추가 · schedule 흡수) */
    [/(강연료|강사료|강의료|비용|견적|가격|단가|얼마|예산|출장비|경비|교육비|수강료|일정|예약|날짜|스케줄|언제|가예약|교육\s?시간|강연\s?시간|소요\s?시간|출장\s?(지역|가능|범위)|준비물|schedul|book(ing|\s?a\b)|reserv|availab|\bfees?\b|\bcost\b|price|pricing|quote|budget|rate|honorarium)/i, 'fee'],
    /* 8) 장애 자녀 부모 */
    [/(부모|학부모|자녀|양육|parent|family)/i, 'parent'],
    /* 9) 장애인 당사자 (일반 '리더십'은 corp로) */
    [/(당사자|장애인\s?리더십|자기\s?회복|peer|people\s?with\s?disabilit)/i, 'peer'],
    /* 10) 맞춤 추천·시간표 (corp·edu보다 위) */
    [/(맞는\s?교육|맞춤|기관에\s?맞|추천|커리큘럼|시간표|planner|recommend|어떤\s?교육|무슨\s?교육|\bfits?\b)/i, 'fit'],
    /* 11) 기업·공공기관 */
    [/(기업|공공|기관|회사|조직|리더십|임직원|corporate|compan(y|ies)|public\s?(institution|sector)|government|organi[sz]ation|leadership)/i, 'corp'],
    /* 12) 초·중·고·대학·청년 (uni+school 통합) */
    [/(초등|중등|중학|고등|교직원|학생|학교|대학|대학생|청년|동아리|캠퍼스|진로|취준|수어|school|elementary|middle\s?school|high\s?school|teacher|universit|college|youth|campus|career|student)/i, 'edu'],
    /* 13) 도서·뉴스레터 */
    [/(뉴스레터|구독|소식지|newsletter|subscribe|subscription)/i, 'books'],
    [/(책|도서|저서|출간|신간|\bbooks?\b|author)/i, 'books'],
    /* 14) 강연 일반 */
    [/(강연|특강|강의|섭외|명사|강사|동기부여|세바시|워크숍|감각\s?다양성|keynote|speaker|speak|lecture|talk|workshop|seminar)/i, 'talks'],
    /* 15) 연락·신청 */
    [/(메일|이메일|카톡|카카오|연락|전화|담당|상담|문의|신청|의뢰|contact|email|e-mail|kakao|phone|call|inquir|reach|\bapply\b|application|request)/i, 'apply'],
    /* 16~18) 홈·감사·인사 */
    [/^(처음|메뉴|홈|시작|home|start|menu|back)/i, 'home'],
    [/(감사|고마|수고|thank|thx)/i, 'thanks'],
    [/^(안녕|반가|하이|헬로|hello|hi\b|hey\b)/i, 'greet']
  ];

  /* ====================== 4) 상태·DOM ====================== */
  var state = { lang: 'ko', open: false, view: 'welcome' };
  var data = KO;
  var root, trigger, triggerLabel, drawer, brandEl, closeBtn, titleEl, subEl, trustEl, plannerEl, gridEl,
    bodyEl, welcomeEl, threadEl, formEl, inputEl, sendBtn, noteEl, liveEl;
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

  /* 2027-01-01 A안: 신뢰 한 줄(.se-trust) · 추천기 링크(.se-planner) · '본문 복사' 버튼(button.se-link) 스타일.
     sunedu-chat.css 는 건드리지 않고 JS가 한 번만 <style>을 넣는다. */
  function injectStyle() {
    if (document.getElementById('seStyle')) return;
    var css = [
      '.se-root .se-trust{margin:14px 0 0;font-size:calc(12px * var(--a11y-scale,1));line-height:1.5;letter-spacing:-.01em;color:var(--se-mute);word-break:keep-all}',
      '.se-root .se-trust[hidden]{display:none}',
      '.se-root .se-planner{display:inline-flex;align-items:center;align-self:flex-start;min-height:44px;margin-top:12px;font-size:calc(13.5px * var(--a11y-scale,1));font-weight:700;line-height:1.4;letter-spacing:-.01em;color:var(--se-blue);text-decoration:none;word-break:keep-all}',
      '.se-root .se-planner:hover{text-decoration:underline;color:var(--se-blue-deep)}',
      '.se-root .se-planner:focus-visible{outline:2px solid var(--se-blue);outline-offset:2px;border-radius:6px}',
      '.se-root .se-planner[hidden]{display:none}',
      '.se-root button.se-link{width:100%;font-family:inherit;text-align:left;cursor:pointer}',
      '.se-root .se-link--copy{background:var(--se-surface);border-color:transparent;color:var(--se-ink-3);font-weight:600}',
      '.se-root .se-link--copy:hover{background:var(--se-blue-pale);border-color:var(--se-blue-soft);color:var(--se-blue-deep)}',
      '.se-root .se-link--copy.is-copied{background:var(--se-blue-pale);border-color:var(--se-blue-soft);color:var(--se-blue-deep)}',
      'html[data-a11y-contrast="on"] .se-root .se-trust{color:#000}',
      'html[data-a11y-contrast="on"] .se-root .se-planner{color:#0033CC}',
      'html[data-a11y-contrast="on"] .se-root button.se-link{background:#fff;border:2px solid #000;color:#0033CC}',
      '@media (max-width:900px){.se-root .se-trust{font-size:calc(11.5px * var(--a11y-scale,1));margin-top:10px}.se-root .se-planner{font-size:calc(13px * var(--a11y-scale,1))}}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'seStyle';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function build() {
    injectStyle();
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
              '<p class="se-trust" id="seTrust"></p>' +
              '<div class="se-grid" id="seGrid" role="group" aria-label=""></div>' +
              '<a class="se-planner" id="sePlanner" href="' + PLANNER + '"></a>' +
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
        '<span class="se-sr" id="seLive" role="status" aria-live="polite"></span>' +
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
    trustEl = root.querySelector('#seTrust');
    plannerEl = root.querySelector('#sePlanner');
    liveEl = root.querySelector('#seLive');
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
    if (trustEl) {
      trustEl.textContent = ui.trust || '';
      trustEl.hidden = !ui.trust;
    }
    if (plannerEl) {
      plannerEl.textContent = ui.planner || '';
      plannerEl.hidden = !ui.planner;
    }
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
      if (l.copy != null) {
        /* '본문 복사' — 메일 앱이 없는 웹메일 사용자를 위한 보조 버튼 */
        var cp = document.createElement('button');
        cp.type = 'button';
        cp.className = 'se-link se-link--copy';
        cp.setAttribute('data-copy', l.copy);
        var cl = document.createElement('span');
        cl.textContent = l.label;
        cp.appendChild(cl);
        box.appendChild(cp);
        return;
      }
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

  /* ---- 본문 복사(navigator.clipboard → 실패 시 execCommand 대체) ---- */
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copyBody(btn) {
    var text = btn.getAttribute('data-copy') || '';
    var label = btn.querySelector('span');
    var finish = function (ok) {
      if (!label) return;
      if (!ok) {
        if (liveEl) liveEl.textContent = data.ui.copyFail || '';
        return;
      }
      var original = btn.getAttribute('data-label') || label.textContent;
      btn.setAttribute('data-label', original);
      label.textContent = data.ui.copied || '복사됨';
      btn.classList.add('is-copied');
      if (liveEl) liveEl.textContent = data.ui.copiedAnnounce || '';
      window.clearTimeout(btn.__seCopyTimer);
      btn.__seCopyTimer = window.setTimeout(function () {
        label.textContent = original;
        btn.classList.remove('is-copied');
        if (liveEl) liveEl.textContent = '';
      }, 2400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { finish(true); }, function () { finish(legacyCopy(text)); });
    } else {
      finish(legacyCopy(text));
    }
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
      var copyBtn = e.target.closest ? e.target.closest('button[data-copy]') : null;
      if (copyBtn) { copyBody(copyBtn); return; }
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
        /* 홈 앵커(/#request·/#newsletter·/en/#request 등)로 이동하면 드로어를 닫아 배경을 보여 준다 */
        if (href.indexOf('/#') === 0 || href.indexOf('/en/#') === 0) {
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
