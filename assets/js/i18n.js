/* ==========================================================================
   노선영교육연구소 — KOR / ENG 전환 (i18n)
   - 한국어 원문은 HTML 에 그대로 두고, 영어일 때만 문장 단위로 바꿔 끼웁니다.
   - 문장이 <strong> 등으로 쪼개진 곳은 요소에 data-en-html 로 영어 원문을 적습니다.
   - 선택 언어는 localStorage(sunedu:lang) 에 저장되고, 기본은 한국어입니다.
   ========================================================================== */
(function () {
  "use strict";

  var KEY = "sunedu:lang";
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* ---------------- 문장 사전 (한국어 → English) ---------------- */
  var DICT = {
    /* 헤더 · 내비게이션 · 검색 · 푸터 */
    "노선영교육연구소 | 청각장애 당사자 장애인식개선교육": "Sun Education Research Institute | Disability Awareness Education",
    "소개": "About",
    "프로그램": "Programs",
    "후기": "Reviews",
    "소식": "News",
    "교육 문의": "Contact",
    "노선영 대표": "Director Sunyoung Roh",
    "저서출간": "Books",
    "연구소 소개": "About the Institute",
    "스토리": "Story",
    "교육서비스 소개": "Education Services",
    "프로그램 내용": "Program Details",
    "진행 안내": "How It Works",
    "강의 활동 사진": "Lecture Gallery",
    "언론보도 및 후기": "Press & Reviews",
    "소식 전체": "All News",
    "작가에게 물어보기": "Ask the Author",
    "자주 묻는 질문": "FAQ",
    "교육의뢰": "Request a Program",
    "교육의뢰 신청서": "Request Form",
    "닫기": "Close",
    "검색": "Search",
    "문의": "Inquiry",
    "연락처": "Contact",
    "전화로 연락 주세요. 카카오톡도 가능합니다.": "Please call us — KakaoTalk works too.",
    "📞 전화하기": "📞 Call us",
    "이용약관": "Terms of Use",
    "개인정보처리방침": "Privacy Policy",
    "노선영교육연구소": "Sun Education Research Institute",
    "대표자 : 노선영 | 소재지 : 서울 마포구 서교동 월드컵북로 45":
      "Representative: Sunyoung Roh | 45 World Cup buk-ro, Seogyo-dong, Mapo-gu, Seoul",
    "Copyright ⓒ 2026 노선영교육연구소 All rights reserved.":
      "© 2026 Sun Education Research Institute. All rights reserved.",

    /* 히어로 */
    "청각장애 당사자 교육전문가": "A Deaf educator, speaking from lived experience",
    "800+기관 현장과 연구로 다름을 잇습니다.": "Connecting differences through research and 800+ trainings.",
    "연구·접근성 자문 기반 소통·다양성 강연": "Communication & diversity talks grounded in research and accessibility consulting",
    "교육의뢰 하기": "Request a Program",
    "프로그램 보기": "Explore Programs",
    "소개 보기": "Meet the Director",
    "강연과 책으로 소통 교육과 장애인식개선교육을 전해 왔습니다. 서울대학교 교육학과 박사과정에 재학 중입니다.":
      "I have been sharing communication education and disability awareness education through lectures and books, and I am currently a PhD student in Education at Seoul National University.",

    /* 대표 소개 */
    "서울대학교 교육학과 석사 졸업 · 박사과정": "MA in Education, Seoul National University (Aug 2026) · PhD candidate",
    "세바시 378회 · 525회 강연 / KBS 「여유만만」 출연":
      "Sebasi Talks #378 & #525 · KBS “Yeo Yu Man Man”",
    "저서 3권 출간 (『국제수어를 배우고 세계로 GO』 외 2권)":
      "Three books, including “International Sign: Learn It and Go Global”",
    "보건복지부 장애인식개선 전문강사":
      "Certified disability-awareness instructor, Ministry of Health and Welfare",
    "한국장애인고용공단 직장 내 장애인식개선 전문강사":
      "Certified workplace disability-awareness instructor, Korea Employment Agency for Persons with Disabilities",
    "전체 경력 · 학력 · 자격 · 수상 더보기": "Full career, education, credentials and awards",
    "연구 · 전시 · 해외연수까지": "research, exhibitions and study visits abroad",
    "“다름을 넘어,": "“Beyond differences,",
    "함께": "together",
    "배우는 세상을 만듭니다.”": "we build a world where everyone learns.”",
    "경력": "Career",
    "학력": "Education",
    "연구 · 전시": "Research & Exhibitions",
    "자격 · 수상": "Credentials & Awards",
    "해외연수": "Study Visits Abroad",
    "노선영교육연구소 대표": "Director, Sun Education Research Institute",
    "교육서비스 콘텐츠 개발 및 전시": "Education content development and exhibitions",
    "서울대학교 인권센터 옴부즈퍼슨": "Ombudsperson, Seoul National University Human Rights Center",
    "(주) BOIDA 보이다 대표": "CEO, BOIDA Co., Ltd.",
    "교육·전시 기업": "Education and exhibition company",
    "교육콘텐츠 제작 및 기획": "Education content production and planning",
    "한국여성정책연구원": "Korean Women's Development Institute",
    "롯데정보통신": "Lotte Information & Communication",
    "서울대학교 사범대학 교육학과 박사과정":
      "PhD in Education, College of Education, Seoul National University",
    "서울대학교 사범대학 교육학과 박사과정 재학 중":
      "PhD in Education, College of Education, Seoul National University (in progress)",
    "연구주제 : 장애인식개선교육, 장애인 평생교육":
      "Research: disability-awareness education, lifelong education for people with disabilities",
    "서울대학교 사범대학 교육학과 석사":
      "MA in Education, College of Education, Seoul National University",
    "서울대학교 사범대학 교육학과 석사 졸업":
      "MA in Education, College of Education, Seoul National University (Aug 2026)",
    "학위논문 : 청각장애 성인의 학습 경험에 관한 질적 연구":
      "Thesis: A qualitative study of the learning experiences of Deaf adults",
    "성균관대학교 영상예술학과 이음 예술창작자 과정":
      "Arts Creator Program “Ieum”, Dept. of Film, Television and Multimedia, Sungkyunkwan University",
    "동국대학교 창작작가과정": "Creative Writing Program, Dongguk University",
    "수어 예술과 ICT 융·복합 기술을 기반으로 한 체험형 전시 공간의 교육적 효과 및 활용 가능성에 대한 연구":
      "Educational effects and potential of immersive exhibition spaces built on sign-language art and ICT convergence",
    "인문사회 21, 14(1), 147-162 (KCI 등재) · 2023": "Humanities and Social Sciences 21, 14(1), 147–162 (KCI) · 2023",
    "전시 기획": "Exhibition Planning",
    "대덕구청 《마음의 대화》": "Daedeok-gu Office, 《Conversations of the Heart》",
    "국립한글박물관 《7부 편안케 하고자 할 따름이니라》":
      "National Hangeul Museum, 《Only That It Be Made Comfortable, Part 7》",
    "용산": "Yongsan",
    "의정부시 《장애인 평생학습 공유회》": "Uijeongbu City, 《Lifelong Learning for People with Disabilities》",
    "의정부 예술의 전당": "Uijeongbu Arts Center",
    "온라인 VR 체험교육 전시 《같은사람, 다른감각》": "Online VR exhibition 《Same People, Different Senses》",
    "종로": "Jongno",
    "《헬로미디어아트전》 프로젝션맵핑 디지털미디어아트": "《Hello Media Art》, projection-mapping digital media art",
    "혜화": "Daehangno",
    "대학로": "Daehangno",
    "ICT융복합 미디어아트 체험교육 전시": "ICT convergence media-art experiential exhibition",
    "교육콘텐츠 제작 · 기획": "Education Content Production & Planning",
    "문화체육관광부 한국장애인예술문화원 인문예술 연구":
      "Humanities and arts research, Korea Disability Arts & Culture Center (MCST)",
    "창작공연예술특성화지원사업 공연개발 워크숍 기획":
      "Performance development workshop, Creative Performing Arts Support Program",
    "서대문농아인복지관 문자해득교육프로그램 기획":
      "Literacy program planning, Seodaemun Deaf Welfare Center",
    "서울시 장애체험 증강현실(VR) 교육서비스 전시 기획":
      "AR/VR disability-experience education service, City of Seoul",
    "문화체육관광부 비대면 장애인 예술 활동지원사업 제작":
      "Non-contact arts support program for disabled artists (MCST)",
    "서울도서관 서울청각장애인학습지원센터 북콘서트 기획":
      "Book concert, Seoul Library Deaf Learning Support Center",
    "한국출판산업진흥원 모바일 학습 앱 개발 사업 제작":
      "Mobile learning app development, Korea Publishing Industry Promotion Agency",
    "함께일하는재단 장애인식개선 교육 콘텐츠 제작":
      "Disability-awareness education content, Work Together Foundation",
    "하이런 EBS 영어학습 영상 콘텐츠 기획": "English-learning video content, Hi-Learn · EBS",
    "한국장애인예술문화원 예술교육프로그램 기획":
      "Arts education program, Korea Disability Arts & Culture Center",
    "중소벤처기업부 기술혁신형 지원사업 수행":
      "Technology innovation program, Ministry of SMEs and Startups",
    "자격증": "Certifications",
    "한국장애인고용공단 직장 내 장애인식개선 전문 강사":
      "Workplace disability-awareness instructor, Korea Employment Agency for Persons with Disabilities",
    "보건복지부 장애인식개선전문강사": "Disability-awareness instructor, Ministry of Health and Welfare",
    "SMAT 서비스": "SMAT Service",
    "CS 리더스 관리사": "CS Leaders Management",
    "수상 내역": "Awards",
    "서울대학교 글로벌창업경진대회 우수상":
      "Excellence Award, Seoul National University Global Startup Competition",
    "서울대학교 휴먼튜브 영상 우수상":
      "Excellence Award, Seoul National University HumanTube Video Contest",
    "도전! K-Startup 경진대회 본선": "Finalist, K-Startup Challenge",
    "서울대학교 QoLT 산업기술지원센터 ICT 창업캠프 최우수상":
      "Grand Prize, ICT Startup Camp, SNU QoLT Center",
    "문예글짓기대회 대한민국 국회 보건복지위원회 대상":
      "Grand Prize, Health and Welfare Committee of the National Assembly, Literary Writing Contest",

    /* WHY 비교표 (2026-12-29 노션 _Business-PLAN-SunEduLab 반영) */
    "항목": "Topic",
    "일반 교육": "General training",
    "기존 교육과 노선영교육연구소 비교": "Comparison: General training vs Sun Education Research Institute",
    "내용 전달 방식": "How it is delivered",
    "반복적인 이론 위주": "Repetitive, theory-heavy lectures",
    "경험 기반의 참여형·소통형, 스토리텔링을 활용한 몰입형 교육, 수어 체험으로 손으로 말하는 새로운 경험 제공":
      "Experience-based participatory dialogue and storytelling, plus hands-on sign language — a new way of speaking with your hands",
    "학습 효과": "Learning impact",
    "단발성, 체화 어려움": "One-off, hard to retain",
    "학습 몰입도 UP! 장기 기억에 남는 사례 기반 강의 + 공감형 소통":
      "High engagement and long-term retention through case-based lectures and empathetic dialogue",
    "동기 부여": "Motivation",
    "강의 후 흥미 유발 X": "Little lasting interest afterwards",
    "스스로 변화하고자 하는 동기와 열정을 심어줌":
      "Instils the drive and passion to change on one's own",
    "교육 퀄리티": "Quality",
    "교육자 역량에 따라 상이": "Varies by the instructor",
    "서울대 석·박사 기반 + 검증된 커리큘럼":
      "Grounded in Seoul National University master's and PhD research with a proven curriculum",
    "차별성": "What sets it apart",
    "일반적인 시각": "A conventional perspective",
    "장애 당사자가 직접 참여해 설계한 강연으로, 독창적이고 현실적인 시각 제공":
      "A talk designed with Deaf lived experience at its centre — original and grounded in reality",
    "국제적 관점": "Global perspective",
    "국내 사례 중심": "Domestic cases only",
    "해외 연수 및 국제 프로젝트 경험을 살려, 글로벌 시각을 반영한 교육 제공":
      "International training and project experience brought into a global perspective",
    "고객 지원": "Client support",
    "느린 피드백, 낮은 답변 신뢰도": "Slow replies, low trust in answers",
    "CS 전문가의 신속·정확 응대 (SMAT 1급, CS 리더스 관리사 보유)":
      "Fast, accurate responses from CS specialists (SMAT Level 1, CS Leaders Manager)",
    "🇦🇺 호주": "🇦🇺 Australia",
    "🇯🇵 일본": "🇯🇵 Japan",
    "🇺🇸 미국": "🇺🇸 United States",
    "🇮🇪 아일랜드": "🇮🇪 Ireland",
    "🇻🇳🇰🇭 베트남·캄보디아": "🇻🇳🇰🇭 Vietnam & Cambodia",
    "🇰🇵 북한": "🇰🇵 North Korea",
    "🇬🇷 그리스": "🇬🇷 Greece",
    "🇧🇪 벨기에": "🇧🇪 Belgium",
    "🇹🇷 터키": "🇹🇷 Türkiye",
    "🇬🇧 영국": "🇬🇧 United Kingdom",
    "🇩🇪 독일": "🇩🇪 Germany",
    "🇻🇳 베트남": "🇻🇳 Vietnam",
    "🇵🇭 필리핀": "🇵🇭 Philippines",

    /* 대상별 맞춤 교육 */
    "대상별 맞춤 교육 프로그램": "Tailored Education Programs",
    "대상마다 다른 고민, 그 고민에서 교육이 시작됩니다.":
      "Every audience brings a different question — and education begins with that question.",
    "공공기관 · 기업 조직": "Public Institutions & Organizations",
    "“매년 반복되는 교육, 바뀌지 않는 조직문화 — 노선영교육연구소가 해결합니다.”":
      "“Year after year of the same training, a culture that never changes — Sun Education Research Institute solves it.”",
    "초 · 중 · 고 · 대학 · 청년": "K–12, University & Youth",
    "“장애 친구한테 어떻게 다가가야 할지 모르겠어요.”":
      "“I'm not sure how to approach a friend with a disability.”",
    "장애인 당사자": "People with Disabilities",
    "“내 이야기를 이해하는 코치, 어디서 찾을 수 있을까요?”":
      "“Where can I find a coach who understands my story?”",
    "장애 자녀 부모": "Parents of Children with Disabilities",
    "“내 아이, 세상과 함께 걸을 수 있을까요?”": "“Will my child be able to walk through the world alongside others?”",

    /* 숫자 */
    "누적 수강생": "Participants",
    "누적 후기": "Reviews received",
    "재초청률": "Re-invitation rate",
    "출강 기관": "Organizations visited",

    /* 교육 프로그램 */
    "교육 프로그램": "Programs",
    "당사자만이 전할 수 있는 이야기로, 삶과 책 이야기를 담은 스토리텔링 강연을 기관의 목적과 대상에 맞춰 설계합니다.":
      "Through stories only someone who has lived it can tell, we design storytelling lectures that weave life and books together, shaped to each organization's purpose and audience.",
    "장애인식개선": "Disability Awareness",
    "동기부여 · 리더십": "Motivation & Leadership",
    "한국수어": "Korean Sign Language",
    "창작 글쓰기": "Creative Writing",
    "전시 · 행사": "Exhibitions & Events",
    "교육 서비스 소개": "Education Services",
    "수어 · 북콘서트 · 글쓰기": "Sign Language · Book Concerts · Writing",
    "진행 방식 · 맞춤 설계": "How It Runs · Tailored Design",
    "교육 시간": "Session length",
    "진행 절차 · STEP 1–8": "How it runs · STEP 1–8",
    "준비물": "What to prepare",
    "전시 · 포럼 기획 이력": "Exhibitions & forums we have planned",
    "전시": "Exhibition",
    "KCI 등재 논문 발표 · VR·미디어아트 전시와 맞춤형 교육콘텐츠 기획":
      "KCI-indexed article · VR/media-art exhibitions and tailored education content",
    "KCI 등재 논문 발표 · VR·미디어아트 전시와 맞춤형 교육콘텐츠 다수 기획":
      "KCI-indexed article · VR/media-art exhibitions and tailored education content",
    "작가와의 만남 & 창작 글쓰기 체험. 책을 읽고, 쓰고, 이야기하는 시간.":
      "Meeting the author and a creative writing workshop — a time to read, write and tell.",
    "공공기관 · 기업": "Public Institutions & Companies",
    "장애인식개선교육": "Disability Awareness Education",
    "법정 의무교육부터 관리자 워크숍까지, 당사자가 직접 전하는 60분의 강연.":
      "From statutory training to manager workshops — sixty minutes delivered by someone who lives it.",
    "공공기관 · 기업 · 병원 · 협회 · 60~120분": "Public institutions · companies · hospitals · associations · 60–120 min",
    "학교": "Schools",
    "학생 장애이해 · 감각다양성": "Understanding Disability & Sensory Diversity",
    "수어·문자통역·보청기·인공와우 — ‘듣는 방식’의 다양성을 학생 눈높이에서.":
      "Sign language, captioning, hearing aids, cochlear implants — the diversity of how we listen, at a student's eye level.",
    "초 · 중 · 고 · 대학 · 40~90분": "Elementary to university · 40–90 min",
    "체험형": "Hands-on",
    "감각다양성 워크숍": "Sensory Diversity Workshop",
    "소리 대신 눈과 손으로 대화하는 체험. 교실과 조직에서 바로 쓰는 소통법.":
      "A workshop where eyes and hands take the place of sound — communication you can use at once in class or at work.",
    "전 대상 · 90~120분": "All audiences · 90–120 min",
    "장애는 몸이 아니라 환경에 있다": "Disability lies in the environment, not in the body",
    "진로 · 리더십": "Careers & Leadership",
    "도전하는 열정에 장애는 없다": "No disability can stop a determined heart",
    "세바시 378회의 메시지. 두려움을 넘어 자기 방식으로 날갯짓하는 법.":
      "The message of Sebasi #378: how to move past fear and take wing in your own way.",
    "중 · 고 · 대학 · 청년 기관 · 60분": "Middle school to university · youth organizations · 60 min",
    "자기회복": "Resilience",
    "장애인 리더십 · 자기회복": "Leadership & Resilience for People with Disabilities",
    "당사자의 다음 걸음을 함께 설계하는 시간. 강점을 언어로 바꿉니다.":
      "Designing the next step together, and turning strength into language.",
    "장애인 당사자 · 기관 · 60~120분": "People with disabilities · organizations · 60–120 min",
    "부모 · 가족": "Parents & Families",
    "장애 자녀와 함께 성장하는 부모 교육": "Parenting a Child with a Disability, Growing Together",
    "불안 대신 가능성을 이야기합니다. 가족이 함께 걷는 방법.":
      "We talk about possibility instead of anxiety — how a family walks forward together.",
    "부모 · 가족 · 60~120분": "Parents · families · 60–120 min",
    "수어 · 농문화": "Sign Language & Deaf Culture",
    "수어로 만나는 감각다양성": "Sensory Diversity through Sign Language",
    "손으로 전하는 언어, 마음으로 전하는 소통. 수어 첫걸음과 농 문화 이야기.":
      "A language carried by hands, a conversation carried by heart — first steps in sign, and stories of Deaf culture.",
    "초 · 중 · 고 · 대학 · 기관 · 40~90분": "Elementary to university · institutions · 40–90 min",
    "국제수어": "International Sign",
    "국제수어 첫걸음": "First Steps in International Sign",
    "『국제수어를 배우고 세계로 GO』 기반. 여행·국제 교류 현장에서 바로 쓰는 표현.":
      "Based on “International Sign: Learn It and Go Global” — expressions to use straight away while travelling or at international exchanges.",
    "성인 · 기관 · 60~120분": "Adults · institutions · 60–120 min",
    "농인 교육": "Deaf Learners",
    "농인의 영어교육 · 킥오프특강": "English for Deaf Learners · Kickoff Lecture",
    "영어를 배우는 데 장애가 걸림돌이 되지 않는다는 것을 경험으로 보여 줍니다.":
      "Showing, through experience, that disability need not stand in the way of learning English.",
    "농인 성인 학습자 · 관계자 · 60분": "Deaf adult learners · staff · 60 min",
    "북콘서트": "Book Concerts",
    "작가와의 만남 · 북콘서트": "Meet the Author · Book Concert",
    "『고요 속의 대화』를 함께 읽고 이야기하는 시간. 독서 토론과 낭독.":
      "Reading “Conversations in Silence” together — discussion and readings.",
    "학교 · 도서관 · 기관 · 60~90분": "Schools · libraries · institutions · 60–90 min",
    "글쓰기": "Writing",
    "창작 글쓰기 체험": "Creative Writing Workshop",
    "삶의 한 장면을 글로 남기는 워크숍. 잘 쓰기보다 오래 남기기.":
      "A workshop that turns one scene of your life into words — written to last, not to impress.",
    "청소년 · 성인 · 90~120분": "Youth · adults · 90–120 min",
    "집필 협업": "Writing Collaboration",
    "인터뷰 · 원고 협업": "Interviews & Manuscripts",
    "인터뷰, 원고, 감수까지. 기록이 필요한 기관과 함께합니다.":
      "Interviews, manuscripts and editorial review — for organizations that need their story recorded.",
    "기관 · 출판사 · 협의": "Institutions · publishers · by arrangement",
    "전시와 행사는 ‘다름’을 직접 만지고 느끼게 하는 방식으로 기획해 왔습니다. 기관의 공간과 예산에 맞춰 함께 설계합니다.":
      "We have designed exhibitions and events so that difference can be touched and felt — planned with you around your space and budget.",
    "삶으로 증명하고, 연구로 잇는 장애인식개선교육. 대상과 목적에 맞춰 1:1로 설계합니다.":
      "Disability-awareness education proven by lived experience and connected through research — designed one to one around your audience and purpose.",
    "공공기관 · 조직": "Public Institutions & Organizations",
    "동기부여·리더십 / 소통 교육, 공공기관·학교 대상 장애인식개선 교육. 조직 문화를 바꾸는 첫 시간.":
      "Motivation, leadership and communication, and disability awareness for institutions and schools — the first hour that changes a culture.",
    "공공기관": "Public institutions",
    "직원교육": "Staff training",
    "리더십": "Leadership",
    "초 · 중 · 고 · 대학": "Schools & Universities",
    "학생 대상 장애이해 및 감각 다양성 교육. 교실에서 만나는 ‘다름’을 함께 이야기합니다.":
      "Understanding disability and sensory diversity for students — talking together about the difference we meet in class.",
    "특수교육": "Special education",
    "장애이해": "Disability understanding",
    "진로 및 커리어 코칭, 리더십 및 자기회복 교육. 당사자의 다음 걸음을 함께 설계합니다.":
      "Career coaching, leadership and resilience — designing the next step together.",
    "장애인교육": "Disability education",
    "평생교육": "Lifelong education",
    "진로": "Career",
    "장애 자녀와 함께 성장하는 부모 교육. 불안 대신 가능성을 이야기합니다.":
      "Parent education that grows alongside a child with a disability — possibility instead of anxiety.",
    "부모교육": "Parent education",
    "가족": "Family",
    "작가와의 만남 · 글쓰기": "Author Events & Writing",
    "인터뷰 · 방송 섭외": "Interviews & Broadcast",
    "세바시 378·525회, KBS 《여유만만》 등 방송 경험 다수.":
      "Extensive broadcast experience — Sebasi #378 & #525, KBS “Yeo Yu Man Man” and more.",
    "인터뷰": "Interviews",
    "방송": "Broadcast",
    "40분": "40 min",
    "핵심 체험 · 소규모 · 간단 진행": "Essential experience · small groups · light setup",
    "60분": "60 min",
    "표준 과정 · 가장 많이 선택": "Standard program · most requested",
    "120분": "120 min",
    "심화 과정 · 깊이 있는 변화": "In-depth program · lasting change",
    "간편 신청": "Simple inquiry",
    "온라인 폼 / 이메일 / 카카오톡": "Online form / email / KakaoTalk",
    "맞춤 상담": "Tailored consultation",
    "교육 목표와 대상 파악": "Understanding your goals and audience",
    "일정 협의": "Scheduling",
    "날짜·시간·장소 확정": "Confirming date, time and place",
    "계약 체결": "Agreement",
    "명확한 조건으로 안심": "Clear terms, no surprises",
    "사전 준비": "Preparation",
    "자료·교구 모두 준비": "All materials and props provided",
    "교육 진행": "The session",
    "40 / 60 / 120분": "40 / 60 / 120 min",
    "만족도 조사": "Feedback survey",
    "효과 측정과 피드백": "Measuring impact, gathering feedback",
    "사후 지원": "Follow-up",
    "궁금증 해소와 지속 관리": "Questions answered, support continued",
    "교육 장소, 마이크, 화이트보드(또는 칠판)만 준비해 주세요. 콘텐츠와 교구·활동 자료·수료증 템플릿은 저희가 전부 준비합니다.":
      "Please prepare only a room, a microphone and a whiteboard (or blackboard). Content, props, activity materials and certificate templates come with us.",

    /* 저서 */
    "저서 소개": "Books",
    "나비와 책을 모티브로 살아온 세 권의 기록. 교사, 부모, 그리고 ‘다름’을 이해하고 싶은 모든 이에게 건네는 책입니다.":
      "Three books shaped by butterflies and books — for teachers, for parents, and for everyone who wants to understand difference.",
    "『국제수어를 배우고 세계로 GO』": "“International Sign: Learn It and Go Global”",
    "노선영 · 조희경 공저 | 교우사": "Sunyoung Roh & Heekyung Cho | Gyowoosa",
    "국제수어에 처음 입문하는 분들을 위한 안내서. 여행과 국제 교류 현장에서 바로 쓰는 표현, 세계 농인 문화를 담았습니다.":
      "A guide for anyone setting out in International Sign — expressions for travel and international exchange, and the cultures of Deaf communities around the world.",
    "구매하기 →": "Buy the book →",
    "세종도서 선정 · 2018": "Sejong Book · 2018",
    "『고요 속의 대화』": "“Conversations in Silence”",
    "노선영 | 좋은땅": "Sunyoung Roh | Joheunttang",
    "작가의 나라 아일랜드에서 작가 수업을 받으며 쓴 에세이. 다름을 넘어 마음으로 소통하는 유쾌하고 따뜻한 일상을 담았습니다.":
      "An essay written during writing classes in Ireland, the land of writers, capturing joyful everyday moments of heart-to-heart communication beyond differences.",
    "작가의 나라 아일랜드 유네스코 작가센터에서 수업을 들으며 쓴 에세이집입니다. 한국 수어·아일랜드 수어·국제 수어를 익히며 넓혀 간 소통의 가능성과 아일랜드의 유쾌하고 따뜻한 일상을 담았습니다.":
      "A collection of essays written while taking classes at the UNESCO Irish Writers Centre in Ireland, the land of writers. It captures the possibilities of communication broadened through Korean Sign Language, Irish Sign Language and International Sign, along with the joyful, warm everyday life of Ireland.",
    "아일랜드 더블린 유학 시절의 작가 수업과 일상 기록":
      "Writer's classes and everyday life while studying in Dublin, Ireland",
    "한국·아일랜드·국제 수어를 아우르며 넓힌 소통의 시선":
      "A view of communication broadened across Korean, Irish and International Sign",
    "‘장애의 가능성’을 유쾌하고 따뜻하게 풀어낸 자전적 에세이":
      "An autobiographical essay on “the possibilities of disability,” told with warmth and wit",
    "노선영 | 좋은땅 | 2018": "Sunyoung Roh | Joheunttang | 2018",
    "노선영 | 가교출판 | 2014": "Sunyoung Roh | Gagyopublishing | 2014",
    "교과서 수록 · 2014": "In the national textbook · 2014",
    "『보이는 소리 들리는 마음』": "“Visible Sound, Audible Heart”",
    "노선영 | 가교출판": "Sunyoung Roh | Gagyopublishing",
    "국어 교과서에도 실린 노선영 작가의 첫 이야기. 들리지 않는 세계에서 눈으로 읽고 마음으로 듣는 삶의 기록입니다.":
      "Her first book, included in the Korean language textbook — a life read with the eyes and heard with the heart.",
    "또는": "or",

    /* 대표 강의 */
    "대표 강의": "Signature Talks",
    "세바시 525회": "Sebasi #525",
    "보이는 소리 들리는 마음": "Visible Sound, Audible Heart",
    "KBS 「여유만만」 2688회": "KBS “Yeo-yu Man-man” #2688",
    "한계를 넘어 꿈을 이뤄낸 사람들": "People who reached their dreams beyond limits",
    "강연 언어": "Languages",
    "한국어 · 영어 · 일본어 · 프랑스어": "Korean · English · Japanese · French",
    "대표강의 전체 보기 →": "All signature talks →",

    /* 후기 */
    "기관 후기": "What Organizations Say",
    "작가님은 귀가 안 들리시지만 시각, 촉감 등으로 느낄 수 있잖아요. 저는 작가님의 마음을 충분히 이해할 수 있어요. 입모양, 글씨, 수어로 알 수 있죠?":
      "The author cannot hear, but she feels through sight and touch. I think I understand her heart fully — through lip-reading, writing and sign.",
    "신기초 학생": "A student, Singi Elementary School",
    "오늘처럼 수어로 직접 인사를 나누는 순간이 올 줄은 몰랐기에 더없이 벅차고 설레는 시간이었습니다. 스스로를 믿고 도전하는 삶의 자세까지 알려주셔서 정말 감사드립니다.":
      "I never imagined a day when we would greet each other in sign language — it was overwhelming and thrilling. Thank you for teaching us to trust ourselves and keep trying.",
    "덕은한강중학교 2학년 학생": "A second-year student, Deogeun Hangang Middle School",
    "평소 장애인 분들을 대할 때 조심스러웠는데, 오늘 배운 내용이 정말 도움이 될 것 같아요. 이런 교육이라면 매년 들어도 좋겠어요!":
      "I used to be cautious around people with disabilities, but what I learned today will truly help. I would gladly take this class every year.",
    "서울본부세관 교육": "Seoul Main Customs, staff training",
    "강의 시간 내내 감동적이었습니다. 제 자신을 되돌아보며 마음을 새롭게 하는 계기가 되었습니다. 따스한 강의 감사드립니다.":
      "I was moved throughout the lecture. It gave me a chance to look back at myself and begin again. Thank you for such a warm class.",
    "행정안전부 4급 공무원 교육": "Ministry of the Interior and Safety, Grade 4 officials",
    "강연이 너무 퀄리티가 좋아 감동적이었다고 생각합니다. 강의 비용 대비 강연 내용의 깊이와 감동이 훨씬 컸습니다. 이런 명강연을 들을 수 있어 매우 뜻깊은 시간이었습니다. 앞으로도 이런 강연이 지속되길 바랍니다.":
      "The lecture was of such quality that I was moved. Its depth and feeling far exceeded the fee. It was a meaningful hour, and I hope lectures like this continue.",
    "국방부 교육담당자": "Training officer, Ministry of National Defense",
    "2024.5.24(금) 행안부 지방자치인재개발원 고위정책과정~ 명강연 감사드립니다~ 😊👍👏✌️ 늘 건행하시길요 🍀🍀🍀":
      "24 May 2024 (Fri), senior policy course at the Local Government Officials Development Institute — thank you for a superb lecture 😊👍👏✌️ Stay well 🍀🍀🍀",
    "행안부 지방자치인재개발원 관계자": "Local Government Officials Development Institute, MOIS",
    "어제 저의 찌그러진 한 부분이 퍼졌답니다. 장애는 그렇게 우리의 시각을 비추는 존재들이더군요. 감사했고, 여태 알고 있던 편견의 껍질들이 우르르 떨어져나가는 소리에 가슴 벅찼습니다!":
      "Yesterday a dented part of me spread outward. Disability is a presence that reflects our own gaze. I was grateful, and my heart swelled at the sound of old shells of prejudice falling away.",
    "북포럼 톡스 후기 (1)": "Book Forum Talks, review (1)",
    "좋은 강의를 해 주셔서 제가 감사드립니다. 연수생들이 강의에 깊은 감동을 받았습니다.":
      "Thank you for a fine lecture. Our trainees were deeply moved.",
    "충남인재개발원 관계자": "Chungnam Human Resources Development Institute",
    "오늘 강의를 통해 직원들이 정말 많은 것을 배웠습니다. 반응도 너무 좋았고, 강의 내용 또한 유익하고 흥미로웠다는 피드백이 이어졌습니다. 강사님의 명강의 덕분에 모두에게 의미 있는 시간이 되었습니다. 정말 감사드립니다!":
      "Our staff learned so much today. The response was excellent, and feedback kept coming that the content was useful and engaging. Thanks to your superb lecture it was a meaningful time for everyone. Thank you.",
    "수원교육지원청 담당자": "Suwon Office of Education",
    "제 삶을 진지하게 되돌아보게 되었고, 글로는 표현할 수 없는 정말 큰 감동을 느꼈습니다. 이런 좋은 강연을 해주셔서 진심으로 고맙습니다.":
      "It made me look seriously at my life, and moved me beyond words. Thank you sincerely for such a good lecture.",
    "북포럼 톡스 후기 (2)": "Book Forum Talks, review (2)",
    "오늘 서울고검에서 강연해주신 것을 보고 너무 감동받고 감사해서 마음 전하고 싶어 연락드렸습니다. 마음에 남는 좋은 강연 말씀해주셔서 정말 감사합니다.":
      "After your lecture at the Seoul High Prosecutors' Office I was so moved and grateful that I wanted to send my thanks. Thank you for a lecture that stays with me.",
    "서울고등검찰청 관계자": "Seoul High Prosecutors' Office",
    "장애에 대해 더 이해가 되었다면서 앞으로 장애인을 대상으로 하는 보건 정책 연구 수립에 큰 도움이 되겠습니다. 좋은 강의를 통해 신규 입사자분들에게 유의미한 시간을 제공해주셔서 다시 한번 너무 감사합니다, 강사님^^":
      "Staff say they understand disability better now, and that this will greatly help our health policy research for people with disabilities. Thank you again for giving our new colleagues such a meaningful hour.",
    "한국보건의료연구원 교육담당자": "National Evidence-based Healthcare Collaborating Agency",
    "혼자 간직하고 행동으로 표현하려다 고백드립니다~^^ 너무도 훌륭한 감동을 주셨습니다. 오랜만에 눈에서 뜨거운 액체가 몇 cc 흘러내렸습니다.":
      "I meant to keep it to myself and show it through actions, but I have to confess — you moved me deeply. For the first time in a long while, a few drops of something hot ran down my face.",
    "북포럼 톡스 후기 (3)": "Book Forum Talks, review (3)",
    "오늘 명강의 감사합니다. 내년에 또 봬요.": "Thank you for today's superb lecture. See you next year.",
    "가톨릭대학교 교육담당자": "The Catholic University of Korea, training officer",
    "녹화하여 재학생들에게 보여주고 싶을 정도로 완벽한 특강이었습니다. '장애는 몸이 아니라 환경에 있다'는 말이 가장 와닿았습니다. 장애인을 위한 환경을 만들기 위해 더욱 노력하겠습니다.":
      "It was flawless enough that I wanted to record it for our students. “Disability lies in the environment, not in the body” stayed with me most. We will work harder to build that environment.",
    "성신여대 특강 강연 후기": "Sungshin Women's University, special lecture",
    "저도 오랜만에 따뜻한 사람을 만나 감동이었습니다. 함께 감사한 시간을 갖게 된 것만으로도 큰 선물의 하루였어요.":
      "I too was moved to meet someone warm after a long time. Sharing that grateful hour was a gift of a day.",
    "고척고등학교 장애인식 강연": "Gocheok High School, disability awareness lecture",
    "선생님 안녕하세요, 신능초 특수교사입니다. 이번에도 와주셔서 너무 감사드립니다. 선생님들도 엄청 좋다고 하셨어요. 아이들 집중하는 모습도 너무 예쁘네요^^":
      "Hello, this is a special education teacher at Sinneung Elementary. Thank you again for coming. The teachers loved it too, and the children were lovely in how they listened^^",
    "신능초등학교 특수교사": "Special education teacher, Sinneung Elementary School",
    "강사님~ 덕풍중학교입니다. 오늘 고생 많으셨어요. 재미있고 유익한 강의 감사합니다.":
      "This is Deokpung Middle School. Thank you for your hard work today — an enjoyable and useful lecture.",
    "덕풍중학교": "Deokpung Middle School",
    "노선영 강사님의 강연이 재미있었고 유익했습니다. 유익한 시간이었습니다. 노선영 선생님 짱~":
      "Ms. Roh's lecture was enjoyable and informative — a worthwhile hour. Ms. Roh, you're the best!",
    "장애인 평생교육 관계자": "A lifelong education practitioner",
    "영어를 배우는 데 장애가 더 이상 걸림돌이 되지 않는다는 점을 깨달았습니다. 특히 강사님의 경험담은 제가 영어를 도전해볼 용기를 얻는 데 큰 힘이 되었습니다.":
      "I realized that disability is no longer an obstacle to learning English. Hearing about the instructor's own experience gave me the courage to try.",
    "킥오프 특강: 농인 대상 영어교육 프로그램 수강생": "Kickoff lecture: English program for Deaf learners, participant",
    "3시간 연강이었음에도 불구하고 밝고 차분하게 수업해주셔서 감사드립니다.":
      "Even though it was a three-hour back-to-back session, thank you for teaching us so brightly and calmly.",
    "중동중학교 · 2026.12": "Joongdong Middle School · Dec 2026",
    "#초등학교": "#Elementary",
    "#학생후기": "#StudentReview",
    "#감동후기": "#Moved",
    "#학교": "#School",
    "#수어": "#SignLanguage",
    "#공공기관": "#PublicInstitution",
    "#세관": "#Customs",
    "#만족도": "#Satisfaction",
    "#행정안전부": "#MOIS",
    "#교육": "#Education",
    "#리더십": "#Leadership",
    "#정책과정": "#PolicyCourse",
    "#고위과정": "#SeniorCourse",
    "#포럼": "#Forum",
    "#장애인식개선": "#DisabilityAwareness",
    "#연수": "#Training",
    "#교육기관": "#EducationOffice",
    "#직원교육": "#StaffTraining",
    "#피드백": "#Feedback",
    "#자기성찰": "#Reflection",
    "#법조계": "#Legal",
    "#정책연구": "#PolicyResearch",
    "#대학교": "#University",
    "#정기강연": "#RecurringLecture",
    "#특강": "#SpecialLecture",
    "#특수교육": "#SpecialEducation",
    "#교사피드백": "#TeacherFeedback",
    "#평생교육": "#LifelongEducation",
    "#장애인교육": "#DisabilityEducation",
    "#영어교육": "#EnglishEducation",

    /* 언론보도 · 최신 글 */
    "언론보도": "Press",
    "KBS 「여유만만」": "KBS “Yeo-yu Man-man”",
    "청각장애인 최초 전문강사 스토리": "Story of the First Deaf Professional Lecturer",
    "국어·진로 교과서 수록": "Featured in National Korean & Career Textbooks",
    "『보이는 소리 들리는 마음』 수록 본문": "Excerpt from “Visible Sound, Audible Heart”",
    "채널예스 · 한국장애인고용공단 · 에듀진로": "Channel Yes24 · KEAD · EduJinro",
    "도전과 강연 인터뷰": "Interviews on Challenge and Inclusion",
    "도전과 교육 활동 인터뷰": "Interviews on her journey and her work",
    "에스24 · 아시아경제 · 여성신문": "S24 · Asia Economy · Women's News",
    "세바시": "Sebasi",
    "378회 · 525회 강연": "Talks #378 & #525",
    "최신 글": "Latest Posts",
    "소식 전체 보기 →": "All posts →",
    "배리어프리 세계여행": "Barrier-Free Travel",
    "교육현장 르포": "Field Notes from the Classroom",
    "강연 소식": "Lecture Notes",
    "배움의 동행": "Learning Together",
    "전시 프로젝트": "Exhibition Project",
    "커리어 여정": "Career Journey",
    "함께 해온 클라이언트": "Organizations We Have Worked With",

    /* FAQ */
    "의뢰 전에 가장 많이 물어보시는 일곱 가지입니다. 궁금한 항목을 눌러 펼쳐 보세요.":
      "The seven questions we are asked most before an inquiry. Tap one to open it.",
    "청각장애 강사님과 강연 중 소통·질의응답은 어떻게 진행되나요?":
      "How do communication and Q&A work during a lecture with a Deaf instructor?",
    "사전 협의와 교육 의뢰는 어떻게 연락드리면 되나요?":
      "How should we get in touch to discuss a program?",
    "예약은 최소 2주 전을 권장하고, 성수기(3~6월 · 9~11월)에는 1개월 전이 안전합니다.":
      "We recommend booking at least two weeks ahead; in peak seasons (March–June, September–November) a month ahead is safer.",
    "강연할 때 수어통역사나 문자통역이 꼭 필요한가요?":
      "Do we need a sign language interpreter or captioning for the lecture?",
    "교육 시간은 어떻게 정하나요?": "How is the length of a session decided?",
    "40분(집중형) · 60분(기본) · 90~120분(워크숍) 중에서 기관 일정과 목적에 맞춰 정합니다. 학교 정규 수업은 40~50분에 맞추고, 관리자 워크숍은 90~120분으로 진행합니다.":
      "Choose 40 minutes (focused), 60 minutes (standard) or 90–120 minutes (workshop) to suit your schedule and purpose. Regular school periods run 40–50 minutes; manager workshops run 90–120.",
    "교육비는 어떻게 책정되나요?": "How are fees set?",
    "온라인 교육도 가능한가요?": "Do you offer online sessions?",
    "네, 가능합니다. Zoom · Teams 등 기관의 화상 도구로 라이브 진행하며, 녹화본 제공도 협의해 드립니다. 여러 지역이 동시에 참여하는 교육에도 잘 맞습니다.":
      "Yes. We run live sessions on your organization's platform — Zoom, Teams and others — and can discuss providing a recording. It works especially well when several regions join at once.",
    "준비물과 출장 지역은 어떻게 되나요?": "What should we prepare, and where do you travel?",
    "교육 장소 · 마이크(무선 권장) · 화이트보드(또는 칠판) · 슬라이드를 띄울 화면이면 충분합니다. 콘텐츠와 교구, 활동 자료는 연구소에서 준비합니다.":
      "A room, a microphone (wireless preferred), a whiteboard (or blackboard) and a screen for slides are enough. Content, props and activity materials come with us.",
    "출장은 전국 어디든 가능합니다(제주 · 도서지역 포함). 수도권은 출장비가 없고, 지방은 교통비 · 숙박비를 실비로 정산하며 도서지역은 별도 협의합니다.":
      "We travel anywhere in Korea, Jeju and the islands included. No travel fee in the Seoul metropolitan area; elsewhere transport and accommodation are billed at cost, and islands are arranged separately.",

    /* 교육의뢰 */
    "빠른 시일 내에 직원을 통해 메일로 연락드리겠습니다.":
      "Our staff will reach out to you via email shortly.",
    "평일 10:00 ~ 18:00 / 점심 12:00 ~ 13:00": "Weekdays 10:00–18:00 / lunch 12:00–13:00",
    "토, 일, 공휴일 휴무": "Closed Saturdays, Sundays and public holidays",
    "이메일 :": "Email:",
    "카카오톡 상담": "KakaoTalk chat",

    /* 미니앱 신청 카드 */
    "교육 의뢰 신청서": "Education request form",
    "기본 정보": "Basics",
    "기관명 · 담당자 · 연락처 · 이메일": "Organization · contact · phone · email",
    "교육 내용": "The program",
    "주제 · 대상 · 인원 · 예산": "Topic · audience · size · budget",
    "일정 · 요청": "Dates · requests",
    "희망 일시 · 장소 · 문의사항": "Preferred date · venue · questions",
    "신청서 열기 →": "Open the form →",
    "버튼을 누르면 브라우저에서 신청서가 열립니다. 접수 후": "The form opens in your browser. Once you send it, a confirmation arrives by",
    "으로 알림이 오고, 하루 안에 회신드립니다.": "and we reply within a day.",
  };

  /* ---------------- 문장 틀 (날짜·숫자가 섞인 문장) ---------------- */
  var PATTERNS = [
    [/^최신 글 자동 반영 · 기준 (.+)$/, function (m) { return "Updated automatically · " + m[1]; }]
  ];

  /* ---------------- 날짜 표기 (2019.05 ~ 현재 → May 2019 – Present) ---------------- */
  function periodEN(s) {
    var m;
    if ((m = s.match(/^(\d{4})\.(\d{2})\s*~\s*현재$/))) {
      return MONTHS[parseInt(m[2], 10) - 1] + " " + m[1] + " – Present";
    }
    if ((m = s.match(/^(\d{4})\.(\d{2})\s*~\s*(\d{4})\.(\d{2})$/))) {
      return MONTHS[parseInt(m[2], 10) - 1] + " " + m[1] + " – " + MONTHS[parseInt(m[4], 10) - 1] + " " + m[3];
    }
    if ((m = s.match(/^(\d{4})\.(\d{2})\s*~\s*(\d{2})$/))) {
      return MONTHS[parseInt(m[2], 10) - 1] + " " + m[1] + " – " + MONTHS[parseInt(m[3], 10) - 1];
    }
    if ((m = s.match(/^(\d{4})\.(\d{2})$/))) {
      return MONTHS[parseInt(m[2], 10) - 1] + " " + m[1];
    }
    return null;
  }

  var ORIG_TEXT = new WeakMap();   // textNode → 한국어 원문
  var ORIG_HTML = new WeakMap();   // element → 한국어 innerHTML
  var ATTRS = [
    ["data-en-aria", "aria-label"],
    ["data-en-placeholder", "placeholder"],
    ["data-en-title-attr", "title"],
    ["data-en-alt", "alt"]
  ];
  var ORIG_ATTR = new WeakMap();   // element → {name: value}
  var current = "ko";

  function skipParent(p) {
    if (!p || p.nodeType !== 1) return false;
    var tag = p.nodeName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TEXTAREA") return true;
    if (p.closest && p.closest("[data-en], [data-en-html], [data-i18n-skip]")) return true;
    return false;
  }

  function eachTextNode(root, fn) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue) return NodeFilter.FILTER_REJECT;
        // 영어로 바뀌어 있는 노드도 되돌릴 수 있도록 원문이 있으면 통과시킨다
        if (!/[가-힣]/.test(n.nodeValue) && !ORIG_TEXT.has(n)) return NodeFilter.FILTER_REJECT;
        if (skipParent(n.parentNode)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var batch = [], n;
    while ((n = walker.nextNode())) batch.push(n);
    batch.forEach(fn);
  }

  function toEN() {
    var els = document.querySelectorAll("[data-en], [data-en-html]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!ORIG_HTML.has(el)) ORIG_HTML.set(el, el.innerHTML);
      var v = el.getAttribute("data-en-html");
      if (v == null) {
        v = el.getAttribute("data-en") || "";
      }
      el.innerHTML = v;
    }
    eachTextNode(document.body, function (n) {
      if (!ORIG_TEXT.has(n)) ORIG_TEXT.set(n, n.nodeValue);
      var raw = n.nodeValue;
      var key = raw.trim();
      if (!key) return;
      var en = DICT[key];
      if (en == null) en = periodEN(key);
      if (en == null) {
        for (var q = 0; q < PATTERNS.length; q++) {
          var m = key.match(PATTERNS[q][0]);
          if (m) { en = PATTERNS[q][1](m); break; }
        }
      }
      if (en == null) return;
      var lead = raw.slice(0, raw.indexOf(key));
      var tail = raw.slice(raw.indexOf(key) + key.length);
      n.nodeValue = lead + en + tail;
    });
    for (var a = 0; a < ATTRS.length; a++) {
      var sel = document.querySelectorAll("[" + ATTRS[a][0] + "]");
      for (var k = 0; k < sel.length; k++) {
        var node = sel[k], attr = ATTRS[a][1];
        var store = ORIG_ATTR.get(node) || {};
        if (!(attr in store)) { store[attr] = node.getAttribute(attr); ORIG_ATTR.set(node, store); }
        node.setAttribute(attr, node.getAttribute(ATTRS[a][0]) || "");
      }
    }
    var html = document.documentElement;
    if (html.getAttribute("data-en-title")) document.title = html.getAttribute("data-en-title");
    html.lang = "en";
  }

  function toKO() {
    eachTextNode(document.body, function (n) {
      if (ORIG_TEXT.has(n)) n.nodeValue = ORIG_TEXT.get(n);
    });
    var els = document.querySelectorAll("[data-en], [data-en-html]");
    for (var i = 0; i < els.length; i++) {
      if (ORIG_HTML.has(els[i])) els[i].innerHTML = ORIG_HTML.get(els[i]);
    }
    for (var a = 0; a < ATTRS.length; a++) {
      var sel = document.querySelectorAll("[" + ATTRS[a][0] + "]");
      for (var k = 0; k < sel.length; k++) {
        var node = sel[k], attr = ATTRS[a][1];
        var store = ORIG_ATTR.get(node);
        if (store && attr in store && store[attr] != null) node.setAttribute(attr, store[attr]);
      }
    }
    var html = document.documentElement;
    if (html.getAttribute("data-ko-title")) document.title = html.getAttribute("data-ko-title");
    else {
      var t = DICT[html.getAttribute("data-en-title") || ""];
      if (t) document.title = t;
    }
    html.lang = "ko";
  }

  function apply(lang) {
    current = lang === "en" ? "en" : "ko";
    if (current === "en") toEN(); else toKO();
    var btns = document.querySelectorAll("button[data-lang]");
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-lang") === current;
      btns[i].classList.toggle("is-active", on);
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
    document.documentElement.setAttribute("data-lang", current);
    try { localStorage.setItem(KEY, current); } catch (e) { /* 사생활 보호 모드 등 */ }
  }

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }
    var qp = null;
    try {
      var m = (window.location && window.location.search || "").match(/[?&]lang=(en|ko)(?:&|$)/i);
      if (m) qp = m[1].toLowerCase();
    } catch (e) {}
    if (!document.documentElement.getAttribute("data-ko-title")) {
      document.documentElement.setAttribute("data-ko-title", document.title);
    }
    document.addEventListener("click", function (e) {
      /* 언어 버튼(button[data-lang])만 잡는다.
         예전에는 [data-lang] 이라 <html data-lang="ko"> 까지 걸려서
         언어를 한 번이라도 바꾼 뒤에는 페이지 안의 모든 링크 클릭이
         preventDefault 되어 아무 데도 이동하지 않았다. (2026-12-17 수정) */
      var b = e.target && e.target.closest ? e.target.closest("button[data-lang]") : null;
      if (!b) return;
      e.preventDefault();
      apply(b.getAttribute("data-lang"));
    });
    var initial = qp || (saved === "en" ? "en" : "ko");
    if (initial === "en") apply("en");
    else {
      current = "ko";
      if (qp === "ko") {
        document.documentElement.setAttribute("data-lang", "ko");
        try { localStorage.setItem(KEY, "ko"); } catch (e) {}
      }
    }
  }

  window.SunEduI18N = {
    apply: function () { apply(current); },
    lang: function () { return current; },
    set: apply,
    category: function (ko) { return DICT[ko] || ko; },
    t: function (ko) { return DICT[ko] || ko; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
