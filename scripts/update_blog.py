#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
네이버 블로그(sunedukr) RSS → data/blog-posts.json 갱신 스크립트

- 표준 라이브러리만 사용합니다. (GitHub Actions에서 별도 설치 불필요)
- 실행: python3 scripts/update_blog.py
- RSS: https://rss.blog.naver.com/sunedukr.xml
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
RSS_URL = f"https://rss.blog.naver.com/{BLOG_ID}.xml"
BLOG_HOME = f"https://blog.naver.com/{BLOG_ID}"
OUT_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "blog-posts.json")
MAX_ITEMS = 12
KST = timezone(timedelta(hours=9))
UA = "Mozilla/5.0 (compatible; sunedu-site-bot/1.0; +https://sunedu.kr)"

TAG_RE = re.compile(r"<[^>]+>")
IMG_RE = re.compile(r"<img[^>]+src=[\"']([^\"']+)[\"']", re.I)


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/rss+xml, application/xml, text/xml"})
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
    url = re.sub(r"\?type=[^&]*", "?type=s3", url)
    if "type=" not in url:
        url += ("&" if "?" in url else "?") + "type=s3"
    return url


def clean_link(link: str) -> str:
    return link.split("?")[0]


def iso_date(pub: str) -> str:
    try:
        dt = parsedate_to_datetime(pub)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=KST)
        return dt.astimezone(KST).isoformat()
    except Exception:
        return pub


def main() -> int:
    xml = fetch(RSS_URL)
    items = re.findall(r"<item>(.*?)</item>", xml, re.S)
    if not items:
        print("RSS 항목을 찾지 못했습니다. 기존 파일을 유지합니다.", file=sys.stderr)
        return 1

    posts = []
    for block in items[:MAX_ITEMS]:
        title = text_of(cdata(r"<title><!\[CDATA\[(.*?)\]\]></title>", block) or cdata(r"<title>(.*?)</title>", block))
        link = clean_link(cdata(r"<link><!\[CDATA\[(.*?)\]\]></link>", block) or cdata(r"<link>(.*?)</link>", block))
        raw_desc = cdata(r"<description><!\[CDATA\[(.*?)\]\]></description>", block) or cdata(r"<description>(.*?)</description>", block)
        pub = cdata(r"<pubDate>(.*?)</pubDate>", block)
        category = text_of(cdata(r"<category><!\[CDATA\[(.*?)\]\]></category>", block))
        tags = text_of(cdata(r"<tag><!\[CDATA\[(.*?)\]\]></tag>", block))

        m = IMG_RE.search(raw_desc)
        thumb = big_thumb(m.group(1)) if m else ""

        body = text_of(raw_desc)
        summary = body[:170].rstrip()
        if len(body) > 170:
            summary += "…"

        if not title or not link:
            continue
        posts.append({
            "title": title,
            "link": link,
            "date": iso_date(pub),
            "category": category,
            "summary": summary,
            "tags": [t for t in tags.split(",") if t][:8],
            "thumbnail": thumb,
        })

    data = {
        "source": RSS_URL,
        "blog": BLOG_HOME,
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
    print(f"{OUT_PATH} ← {len(posts)}개 글 갱신 완료")
    return 0


if __name__ == "__main__":
    sys.exit(main())
