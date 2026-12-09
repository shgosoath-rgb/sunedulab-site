#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
data/blog-posts.json → index.html 의 최신 블로그 글 카드(정적 폴백) 렌더링

- 자바스크립트가 켜져 있으면 main.js 가 최신 JSON 으로 다시 그립니다.
- 이 스크립트는 JS 없이도(검색엔진 포함) 최신 글이 보이도록 HTML에도 심어 둡니다.
- 실행: python3 scripts/render_blog_html.py
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = os.path.join(ROOT, "data", "blog-posts.json")
HTML_PATH = os.path.join(ROOT, "index.html")
LIMIT = 4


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


def main() -> int:
    if not os.path.exists(JSON_PATH):
        print("data/blog-posts.json 이 없습니다. 먼저 update_blog.py 를 실행하세요.", file=sys.stderr)
        return 1
    data = json.load(open(JSON_PATH, encoding="utf-8"))
    items = (data.get("items") or [])[:LIMIT]
    if not items:
        return 0
    html = open(HTML_PATH, encoding="utf-8").read()
    block = "\n        " + "\n        ".join(card(p) for p in items) + "\n        "
    pattern = re.compile(r'(<div class="blog-grid" data-blog-grid[^>]*>)(.*?)(</div>\s*\n\s*<div class="blog-latest__foot">)', re.S)
    if not pattern.search(html):
        print("index.html 에서 blog-grid 영역을 찾지 못했습니다.", file=sys.stderr)
        return 1
    html = pattern.sub(lambda m: m.group(1) + block + m.group(3), html)
    stamp = fmt_date(data.get("updated") or items[0].get("date", ""))
    html = re.sub(r'(<p class="updated" data-blog-updated>).*?(</p>)',
                  lambda m: m.group(1) + f"네이버 블로그(sunedukr) 최신 글 자동 반영 · 기준 {stamp}" + m.group(2),
                  html, flags=re.S)
    open(HTML_PATH, "w", encoding="utf-8").write(html)
    print(f"index.html 블로그 카드 {len(items)}개 반영 (기준 {stamp})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
