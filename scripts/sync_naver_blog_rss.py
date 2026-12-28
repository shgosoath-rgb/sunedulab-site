#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
네이버 블로그(sunedukr) 공식 RSS → sunedu.kr 국문 index.html #blog 최신 글 4개 자동 동기화

- 표준 라이브러리만 사용합니다. (GitHub Actions 러너에 python3 기본 설치)
- 실행: python3 scripts/sync_naver_blog_rss.py
- 갱신 대상 (변경이 있을 때만 파일을 다시 씁니다 — 변경 없으면 빈 커밋도 없음):
  1) data/blog-rss.json — 최신 글 4개 데이터 (index.html 의 main.js 가 읽는 JSON)
  2) index.html — <!-- BLOG_RSS_START --> … <!-- BLOG_RSS_END --> 사이의 카드 4개와
                  "최신 글 자동 반영 · 기준 YYYY.MM.DD" 문구
- 영문 en/index.html 과 news.html 은 번역/별도 편집 대상이므로 건드리지 않습니다.
- RSS: https://rss.blog.naver.com/sunedukr.xml
"""
import html as html_lib
import json
import os
import re
import sys
import urllib.request
from datetime import timedelta, timezone
from email.utils import parsedate_to_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RSS_URL = "https://rss.blog.naver.com/sunedukr.xml"
BLOG_HOME = "https://blog.naver.com/sunedukr"
JSON_PATH = os.path.join(ROOT, "data", "blog-rss.json")
INDEX_PATH = os.path.join(ROOT, "index.html")
LIMIT = 4
SUMMARY_LEN = 170
KST = timezone(timedelta(hours=9))
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
START_MARK = "<!-- BLOG_RSS_START -->"
END_MARK = "<!-- BLOG_RSS_END -->"

TAG_RE = re.compile(r"<[^>]+>")
IMG_RE = re.compile(r"<img[^>]+src=[\"']([^\"']+)[\"']", re.I)
MARKER_RE = re.compile(r"(" + re.escape(START_MARK) + r")(.*?)(" + re.escape(END_MARK) + r")", re.S)
STAMP_RE = re.compile(r'(<p class="updated" data-blog-updated>).*?(</p>)', re.S)


def fetch(url: str, accept: str = "*/*") -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": accept,
            "Accept-Language": "ko-KR,ko;q=0.9",
            "Referer": "https://blog.naver.com/sunedukr",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()
    for enc in ("utf-8", "cp949", "euc-kr"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", "replace")


def cdata(block: str, tag: str) -> str:
    """<tag><![CDATA[...]]></tag> 또는 <tag>...</tag> 안의 값을 돌려줍니다."""
    m = re.search(r"<%s>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*</%s>" % (tag, tag), block, re.S)
    return m.group(1).strip() if m else ""


def text_of(fragment: str) -> str:
    txt = IMG_RE.sub(" ", fragment)
    txt = TAG_RE.sub(" ", txt)
    txt = html_lib.unescape(txt)
    return re.sub(r"\s+", " ", txt).strip()


def clean_link(link: str) -> str:
    """RSS 링크의 ?fromRss=true&trackingCode=rss 같은 추적 쿼리를 떼어 냅니다."""
    return (link or "").strip().split("?")[0].split("#")[0]


def clean_summary(raw_desc: str) -> str:
    """HTML 태그·썸네일 img 를 지우고, 뒤에 붙는 '.......' 점을 정리해 170자 요약으로 만듭니다."""
    txt = text_of(raw_desc)
    # RSS 는 본문 미리보기 끝에 '.......' 를 붙입니다 — 마지막 점/공백을 떼어 냅니다.
    txt = re.sub(r"[\s.]+$", "", txt)
    if not txt:
        return ""
    if len(txt) > SUMMARY_LEN:
        return txt[:SUMMARY_LEN].rstrip() + "…"
    return txt


def big_thumb(url: str) -> str:
    """네이버 썸네일 주소를 카드에 쓰는 크기(s3)와 도메인으로 맞춥니다."""
    if not url:
        return ""
    url = url.replace("http://", "https://")
    url = url.replace("//mblogthumb-phinf.pstatic.net/", "//blogthumb.pstatic.net/")
    url = re.sub(r"\?type=[^&]*", "?type=s3", url)
    if "type=" not in url:
        url += ("&" if "?" in url else "?") + "type=s3"
    return url


def iso_kst(pub: str) -> str:
    try:
        dt = parsedate_to_datetime(pub)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=KST)
        return dt.astimezone(KST).isoformat(timespec="seconds")
    except Exception:
        return pub.strip()


def parse_rss(xml: str) -> list:
    posts = []
    for block in re.findall(r"<item>(.*?)</item>", xml, re.S):
        title = text_of(cdata(block, "title"))
        link = clean_link(cdata(block, "link") or cdata(block, "guid"))
        if not title or not link:
            continue
        category = text_of(cdata(block, "category"))
        raw_desc = cdata(block, "description")
        m = IMG_RE.search(raw_desc)
        posts.append({
            "title": title,
            "link": link,
            "date": iso_kst(cdata(block, "pubDate")),
            "category": category,
            "summary": clean_summary(raw_desc),
            "tags": [],
            "thumbnail": big_thumb(m.group(1)) if m else "",
        })
    # RSS 는 보통 최신순이지만, 게시 시각 기준으로 다시 정렬해 확실히 합니다.
    posts.sort(key=lambda p: p.get("date") or "", reverse=True)
    return posts


# ── HTML 카드 (기존 index.html 카드 마크업과 100% 동일) ──────────────────────

def esc(s: str) -> str:
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def fmt_date(d: str) -> str:
    if not d:
        return ""
    p = d[:10].split("-")
    return f"{p[0]}.{int(p[1])}.{int(p[2])}" if len(p) == 3 else d


def card(post: dict) -> str:
    thumb = post.get("thumbnail")
    if thumb:
        thumb_html = (
            '<img src="' + esc(thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer" '
            'onerror="this.parentNode.innerHTML=\'<div class=&quot;noimg&quot;>N</div>\'">'
        )
    else:
        thumb_html = '<div class="noimg">N</div>'
    cat = f'<span class="blog-card__cat">{esc(post.get("category", ""))}</span>' if post.get("category") else ""
    return (
        '<a class="blog-card" href="' + esc(post.get("link", "")) + '" target="_blank" rel="noopener">'
        '<div class="blog-card__thumb">' + thumb_html + "</div>"
        '<div class="blog-card__body">' + cat
        + '<h3 class="blog-card__title">' + esc(post.get("title", "")) + "</h3>"
        + '<p class="blog-card__desc">' + esc(post.get("summary", "")) + "</p>"
        + '<span class="blog-card__date">' + fmt_date(post.get("date", "")) + "</span>"
        "</div></a>"
    )


def render_index(html_text: str, items: list, stamp: str) -> str:
    m = MARKER_RE.search(html_text)
    if not m:
        raise RuntimeError(
            "index.html 에서 %s … %s 마커를 찾지 못했습니다." % (START_MARK, END_MARK)
        )
    cards = [card(p) for p in items[:LIMIT]]
    inner = "\n        " + "\n        ".join(cards) + "\n        "
    out = html_text[: m.start()] + m.group(1) + inner + m.group(3) + html_text[m.end():]

    if not STAMP_RE.search(out):
        raise RuntimeError('index.html 에서 data-blog-updated 문구를 찾지 못했습니다.')
    out = STAMP_RE.sub(
        lambda mm: mm.group(1) + "최신 글 자동 반영 · 기준 " + stamp + mm.group(2),
        out,
        count=1,
    )
    return out


def write_if_changed(path: str, new_text: str) -> bool:
    old = None
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            old = f.read()
    if old == new_text:
        return False
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(new_text)
    os.replace(tmp, path)
    return True


def main() -> int:
    try:
        xml = fetch(RSS_URL, accept="application/rss+xml, application/xml, text/xml, */*")
    except Exception as exc:  # noqa: BLE001
        print(f"RSS 를 불러오지 못했습니다: {exc}", file=sys.stderr)
        return 1

    posts = parse_rss(xml)
    if not posts:
        print("RSS 에서 글을 찾지 못했습니다. 기존 파일을 그대로 둡니다.", file=sys.stderr)
        return 1

    items = posts[:LIMIT]
    data = {
        "source": RSS_URL,
        "blog": BLOG_HOME,
        "generator": "scripts/sync_naver_blog_rss.py",
        "updated": items[0]["date"],
        "count": len(items),
        "items": items,
    }
    json_text = json.dumps(data, ensure_ascii=False, indent=2) + "\n"

    if not os.path.exists(INDEX_PATH):
        print("index.html 이 없습니다.", file=sys.stderr)
        return 1
    with open(INDEX_PATH, encoding="utf-8") as f:
        index_text = f.read()
    stamp = fmt_date(data["updated"])
    new_index = render_index(index_text, items, stamp)

    changed_json = write_if_changed(JSON_PATH, json_text)
    changed_index = write_if_changed(INDEX_PATH, new_index)

    print("RSS 최신 글 %d개: %s" % (len(items), " / ".join(p["title"] for p in items)))
    print("data/blog-rss.json:", "갱신" if changed_json else "변경 없음")
    print("index.html (#blog):", "갱신" if changed_index else "변경 없음")
    return 0


if __name__ == "__main__":
    sys.exit(main())
