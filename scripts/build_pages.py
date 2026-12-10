#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
_src/*.html 조각 + index.html 의 헤더/푸터로 정적 페이지를 생성합니다.

실행: python3 scripts/build_pages.py
- index.html 은 손으로 관리(헤더/푸터/메인의 원본).
- 나머지 페이지는 index.html 의 <main> 앞/뒤를 그대로 가져와 감쌉니다.

⚠️ 2026-12 현재 이 스크립트는 최신 상태가 아닙니다(_src 조각과 생성본이 어긋남).
   그대로 실행하면 하위 페이지에 직접 반영해 둔 접근성 수정
   (<main id="main" tabindex="-1">, aria-modal, a11y 패널 절대 링크 등)이 되돌아갑니다.
   다시 쓰기 전에 _src/*.html 을 현재 HTML 과 대조해 먼저 맞춰 주세요.
   (방문자 통계 태그는 index.html 의 <head>/</body> 에 있으므로 재생성해도 유지됩니다.)
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "_src")

PAGES = [
    # file, title, description, nav-group, source-fragment, canonical(optional)
    ("about.html", "노선영 소장 | 노선영교육연구소", "청각장애 당사자 전문 강사 노선영 소장의 프로필, 대표강의, 경력, 학력, 수상, 해외 연수, 저서.", "about", "about.html", None),
    ("director.html", "노선영 소장 소개 | 노선영교육연구소", "노선영 소장의 소개, 핵심 경력과 대표강의. 청각장애 당사자 강사·작가.", "about", "director.html", None),
    ("books.html", "저서출간 | 노선영교육연구소", "『국제수어를 배우고 세계로 GO』(2024), 『고요 속의 대화』(2018, 세종도서), 『보이는 소리 들리는 마음』(2014, 교과서 수록).", "about", "books.html", None),
    ("research.html", "연구소 소개 | 노선영교육연구소", "나비와 책을 모티브로 한 노선영교육연구소의 브랜드 스토리, 보이스, 아이덴티티와 컬러.", "about", "research.html", None),
    ("story.html", "스토리 | 노선영교육연구소", "장애는 결핍이 아니라 세상을 다른 방식으로 마주하는 또 하나의 가능성 — 노선영교육연구소 브랜드 스토리.", "about", "story.html", None),
    ("services.html", "교육서비스 소개 | 노선영교육연구소", "공공기관·학교·기업·장애인 당사자·부모 대상 장애인식개선교육과 맞춤 프로그램, 교육 시간, 강연 과정 안내.", "service", "services.html", None),
    ("programs.html", "프로그램 내용 | 노선영교육연구소", "킥오프특강, 농인의 영어교육 등 현재 운영 중인 교육 프로그램과 자주 요청받는 주제.", "service", "programs.html", None),
    ("gallery.html", "강의 활동 사진 | 노선영교육연구소", "전국 기관에서 진행한 장애인식개선교육·강연 현장 사진.", "service", "gallery.html", None),
    ("news.html", "소식 | 노선영교육연구소", "최신 글과 카카오톡 채널 소식, 게시판 안내.", "news", "news.html", None),
    ("ask.html", "작가에게 물어보기 | 노선영교육연구소", "작가 노선영에게 강연·책·인터뷰·연구 관련 질문을 남기는 방법 안내.", "news", "ask.html", None),
    ("faq.html", "자주 묻는 질문 | 노선영교육연구소", "맞춤 구성, 지역, 준비사항, 온라인 교육, 일정 변경, 예약 시기, 교육비, 설득 자료 등 9가지 질문과 답변.", "news", "faq.html", None),
    ("press.html", "언론보도 및 후기 | 노선영교육연구소", "KBS·에스24·아시아경제·여성신문 등 언론보도와 교육 현장 후기 3,000+.", "news", "press.html", None),
    ("request.html", "교육의뢰 | 노선영교육연구소", "장애인식개선교육·강연 의뢰 신청서. 주제, 형태, 장소, 예산, 연락처를 남겨 주시면 상담해 드립니다.", "request", "request.html", None),
    ("policy.html", "이용약관 | 노선영교육연구소", "노선영교육연구소 웹사이트 및 교육 서비스 이용약관.", None, "policy.html", None),
    ("privacy.html", "개인정보처리방침 | 노선영교육연구소", "노선영교육연구소 개인정보처리방침.", None, "privacy.html", None),
]

NAV_MARK = {
    "about": 'href="about.html">ABOUT',
    "service": 'href="services.html">교육서비스 소개',
    "news": 'href="index.html#blog">소식',
    "request": 'href="request.html">교육의뢰',
}


def render_news_blog():
    """news.html 의 blog-grid 에 data/blog-posts.json 카드를 심습니다(JS 없이도 보이도록)."""
    jp = os.path.join(ROOT, "data", "blog-posts.json")
    np_ = os.path.join(ROOT, "news.html")
    if not (os.path.exists(jp) and os.path.exists(np_)):
        return
    data = json.load(open(jp, encoding="utf-8"))
    items = (data.get("items") or [])[:6]

    def esc(t):
        return (t or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

    def fmt(d):
        p = (d or "")[:10].split("-")
        return f"{p[0]}.{int(p[1])}.{int(p[2])}" if len(p) == 3 else d

    cards = []
    for it in items:
        thumb = (
            '<img src="' + esc(it.get("thumbnail")) + '" alt="" loading="lazy" referrerpolicy="no-referrer" '
            'onerror="this.parentNode.innerHTML=\'<div class=&quot;noimg&quot;>N</div>\'">'
        ) if it.get("thumbnail") else '<div class="noimg">N</div>'
        cat = ('<span class="blog-card__cat">' + esc(it.get("category")) + "</span>") if it.get("category") else ""
        cards.append(
            '<a class="blog-card" href="' + esc(it.get("link")) + '" target="_blank" rel="noopener">'
            '<div class="blog-card__thumb">' + thumb + "</div>"
            '<div class="blog-card__body">' + cat
            + '<h3 class="blog-card__title">' + esc(it.get("title")) + "</h3>"
            + '<p class="blog-card__desc">' + esc(it.get("summary")) + "</p>"
            + '<span class="blog-card__date">' + fmt(it.get("date")) + "</span></div></a>"
        )
    block = "\n        " + "\n        ".join(cards) + "\n        "
    html = load(np_)
    html = re.sub(r'(<div class="blog-grid" data-blog-grid>)(.*?)(</div>\s*\n\s*<p class="updated")',
                  lambda m: m.group(1) + block + m.group(3), html, flags=re.S)
    html = re.sub(r'(<p class="updated" data-blog-updated[^>]*>).*?(</p>)',
                  lambda m: m.group(1) + "최신 글 자동 반영 · 기준 " + fmt(data.get("updated")) + m.group(2),
                  html, flags=re.S, count=1)
    open(np_, "w", encoding="utf-8").write(html)


def load(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def main():
    index = load(os.path.join(ROOT, "index.html"))
    i_open = index.index("<main>")
    i_close = index.index("</main>") + len("</main>")
    pre, post = index[:i_open], index[i_close:]

    # 검색 인덱스 스크립트는 index.html 에만 있으므로 다른 페이지용으로 별도 주입
    made = []
    for fname, title, desc, group, frag, canonical in PAGES:
        if fname == "index.html":
            continue
        body = load(os.path.join(SRC, frag))
        html = pre + "\n<main>\n" + body + "\n</main>" + post

        # title / description / canonical / og
        html = re.sub(r"<title>.*?</title>", "<title>" + title + "</title>", html, count=1, flags=re.S)
        html = re.sub(r'<meta name="description" content=".*?">',
                      '<meta name="description" content="' + desc + '">', html, count=1, flags=re.S)
        html = re.sub(r'<meta property="og:title" content=".*?">',
                      '<meta property="og:title" content="' + title + '">', html, count=1, flags=re.S)
        html = re.sub(r'<meta property="og:description" content=".*?">',
                      '<meta property="og:description" content="' + desc + '">', html, count=1, flags=re.S)
        canon = "https://sunedu.kr/" + (canonical or fname)
        html = re.sub(r'<link rel="canonical" href=".*?">',
                      '<link rel="canonical" href="' + canon + '">', html, count=1)
        html = re.sub(r'<meta property="og:url" content=".*?">',
                      '<meta property="og:url" content="' + canon + '">', html, count=1)

        # 원페이지 앵커(#about 등)는 하위 페이지에서는 메인으로 이동하도록 절대 링크로 바꾼다
        html = re.sub(r'href="#(about|programs|reviews|request|blog)"',
                      r'href="index.html#\1"', html)

        # 현재 메뉴 강조
        if group and group in NAV_MARK:
            html = html.replace(NAV_MARK[group], 'class="is-active" ' + NAV_MARK[group], 1)

        out = os.path.join(ROOT, fname)
        with open(out, "w", encoding="utf-8") as f:
            f.write(html)
        made.append(fname)

    # news.html 은 최신 글 카드도 정적 렌더
    render_news_blog()
    print("생성:", ", ".join(made))
    return 0


if __name__ == "__main__":
    sys.exit(main())
