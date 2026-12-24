#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
네이버 블로그(sunedukr) 중 '교육현장 르포' 카테고리 글 → data/blog-posts.json 갱신

- 표준 라이브러리만 사용합니다. (GitHub Actions에서 별도 설치 불필요)
- 실행: python3 scripts/update_blog.py
- 카테고리: 155 '현장 속으로' > 58 '교육현장 르포'  (2026-12-10 사용자 요청으로 여행 카테고리 대신 사용)
  1) 네이버 블로그 모바일 글목록 API 로 카테고리 글을 최신순으로 읽고
  2) 그것이 막히면 RSS 전체 글에서 같은 카테고리 이름만 걸러 냅니다.
"""
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from html import unescape

BLOG_ID = "sunedukr"
PARENT_CATEGORY_NAME = "현장 속으로"     # site '최신 글' 이 보는 상위 카테고리
PARENT_CATEGORY_NO = 155                 # 위 카테고리 번호 (교육현장 르포·강연 소식·배움의 동행 등을 포함)
# 상위 카테고리에는 개인 기록·전시 등이 섞여 있어, 아래 두 카테고리 글만 남깁니다.
INCLUDE_CATEGORIES = {"강연 소식", "교육현장 르포"}
EXCLUDE_CATEGORIES = set()          # (예전 이름 호환용)
CATEGORY_NAME = PARENT_CATEGORY_NAME     # (기존 코드 호환용 이름)
CATEGORY_NO = PARENT_CATEGORY_NO
PAGES_TO_READ = 4                        # 최신순으로 이만큼 페이지를 읽으며 MAX_ITEMS 개를 모읍니다
RSS_URL = f"https://rss.blog.naver.com/{BLOG_ID}.xml"
BLOG_HOME = f"https://blog.naver.com/{BLOG_ID}"
OUT_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "blog-posts.json")
MAX_ITEMS = 12
KST = timezone(timedelta(hours=9))
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"

TAG_RE = re.compile(r"<[^>]+>")
IMG_RE = re.compile(r"<img[^>]+src=[\"']([^\"']+)[\"']", re.I)


def fetch(url: str, accept: str = "*/*") -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": accept,
            "Accept-Language": "ko-KR,ko;q=0.9",
            "Referer": f"https://m.blog.naver.com/{BLOG_ID}",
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


def cdata(pattern: str, block: str) -> str:
    m = re.search(pattern, block, re.S)
    return m.group(1).strip() if m else ""


def text_of(html_fragment: str) -> str:
    txt = IMG_RE.sub(" ", html_fragment)
    txt = TAG_RE.sub(" ", txt)
    txt = unescape(txt)
    return re.sub(r"\s+", " ", txt).strip()


def big_thumb(url: str) -> str:
    """네이버 썸네일 주소를 카드에 쓰기 좋은 크기(s3, 365px)로 맞춥니다."""
    if not url:
        return ""
    url = url.replace("http://", "https://")
    # 모바일 도메인 썸네일도 referrerpolicy=no-referrer 로 그대로 보이지만, 기존 카드와 같은 도메인으로 통일
    url = url.replace("//mblogthumb-phinf.pstatic.net/", "//blogthumb.pstatic.net/")
    url = re.sub(r"\?type=[^&]*", "?type=s3", url)
    if "type=" not in url:
        url += ("&" if "?" in url else "?") + "type=s3"
    return url


def summary_of(body: str) -> str:
    summary = body[:170].rstrip()
    if len(body) > 170:
        summary += "…"
    return summary


def iso_from_ms(ms) -> str:
    try:
        return datetime.fromtimestamp(int(ms) / 1000, KST).isoformat()
    except Exception:
        return ""


def iso_date(pub: str) -> str:
    try:
        dt = parsedate_to_datetime(pub)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=KST)
        return dt.astimezone(KST).isoformat()
    except Exception:
        return pub


def from_category_api() -> list:
    """모바일 글목록 API — 상위 카테고리 글을 최신순으로, 개인 기록 카테고리는 빼고."""
    posts, seen = [], set()
    for page in range(1, PAGES_TO_READ + 1):
        url = (f"https://m.blog.naver.com/api/blogs/{BLOG_ID}/post-list"
               f"?categoryNo={PARENT_CATEGORY_NO}&countPerPage=10&page={page}")
        raw = fetch(url, accept="application/json")
        data = json.loads(raw)
        items = (data.get("result") or {}).get("items") or []
        if not items:
            break
        for it in items:
            log_no = it.get("logNo")
            title = text_of(it.get("titleWithInspectMessage") or it.get("title") or "")
            cat = (it.get("categoryName") or "").strip()
            if not log_no or not title or log_no in seen:
                continue
            if INCLUDE_CATEGORIES and cat not in INCLUDE_CATEGORIES:
                continue
            seen.add(log_no)
            thumbs = it.get("thumbnailList") or []
            thumb = ""
            for t in thumbs:
                if t.get("encodedThumbnailUrl"):
                    thumb = t["encodedThumbnailUrl"]
                    break
            if not thumb:
                thumb = it.get("thumbnailUrl") or ""
            posts.append({
                "title": title,
                "link": f"{BLOG_HOME}/{log_no}",
                "date": iso_from_ms(it.get("addDate")),
                "category": cat or PARENT_CATEGORY_NAME,
                "summary": summary_of(text_of(it.get("briefContents") or "")),
                "tags": [],
                "thumbnail": big_thumb(thumb),
            })
        if len(posts) >= MAX_ITEMS:
            break
    return posts[:MAX_ITEMS]


def from_rss() -> list:
    """RSS 전체 글에서 '현장 속으로' 계열 카테고리만 (API가 막힐 때 대비)."""
    xml = fetch(RSS_URL, accept="application/rss+xml, application/xml, text/xml")
    posts = []
    for block in re.findall(r"<item>(.*?)</item>", xml, re.S):
        category = text_of(cdata(r"<category><!\[CDATA\[(.*?)\]\]></category>", block)
                           or cdata(r"<category>(.*?)</category>", block))
        if INCLUDE_CATEGORIES and category.strip() not in INCLUDE_CATEGORIES:
            continue
        title = text_of(cdata(r"<title><!\[CDATA\[(.*?)\]\]></title>", block)
                        or cdata(r"<title>(.*?)</title>", block))
        link = cdata(r"<link><!\[CDATA\[(.*?)\]\]></link>", block) or cdata(r"<link>(.*?)</link>", block)
        link = link.split("?")[0]
        if not title or not link:
            continue
        raw_desc = (cdata(r"<description><!\[CDATA\[(.*?)\]\]></description>", block)
                    or cdata(r"<description>(.*?)</description>", block))
        m = IMG_RE.search(raw_desc)
        posts.append({
            "title": title,
            "link": link,
            "date": iso_date(cdata(r"<pubDate>(.*?)</pubDate>", block)),
            "category": category,
            "summary": summary_of(text_of(raw_desc)),
            "tags": [],
            "thumbnail": big_thumb(m.group(1)) if m else "",
        })
        if len(posts) >= MAX_ITEMS:
            break
    return posts


def main() -> int:
    posts, via = [], ""
    try:
        posts = from_category_api()
        via = "카테고리 API"
    except Exception as exc:                       # noqa: BLE001 — 어떤 실패든 RSS로 물러난다
        print(f"카테고리 API 실패({exc}) → RSS로 시도", file=sys.stderr)

    if not posts:
        posts = from_rss()
        via = "RSS"
    if not posts:
        print("'%s' 카테고리 글을 찾지 못했습니다. 기존 파일을 유지합니다." % PARENT_CATEGORY_NAME, file=sys.stderr)
        return 1

    posts.sort(key=lambda p: p.get("date") or "", reverse=True)
    data = {
        "source": f"https://m.blog.naver.com/api/blogs/{BLOG_ID}/post-list?categoryNo={PARENT_CATEGORY_NO}",
        "blog": BLOG_HOME,
        "category": PARENT_CATEGORY_NAME,
        "categoryNo": PARENT_CATEGORY_NO,
        "includeCategories": sorted(INCLUDE_CATEGORIES),
        "updated": datetime.now(KST).isoformat(timespec="seconds"),
        "count": len(posts),
        "items": posts,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    tmp = OUT_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp, OUT_PATH)
    print(f"{OUT_PATH} ← '{PARENT_CATEGORY_NAME}' {len(posts)}개 글 갱신 완료 ({via})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
