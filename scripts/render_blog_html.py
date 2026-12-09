#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
data/blog-posts.json → news.html·index.html 의 최신 블로그 글 카드(정적 폴백) 렌더링

- 자바스크립트가 켜져 있으면 main.js 가 최신 JSON 으로 다시 그립니다.
- 이 스크립트는 JS 없이도(검색엔진 포함) 최신 글이 보이도록 HTML에도 심어 둡니다.
- 메인(index.html)에서 '최신 글' 섹션을 뺀 뒤에는 news.html 만 갱신하고,
  index.html 에 blog-grid 가 없어도 에러 없이 조용히 건너뜁니다.
- 실행: python3 scripts/render_blog_html.py
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = os.path.join(ROOT, "data", "blog-posts.json")

# (파일, 카드 수, 글 목록이 끝나는 지점을 알려 주는 다음 마커)
TARGETS = [
    ("news.html", 6, '<p class="updated" data-blog-updated'),
    ("index.html", 4, '<div class="blog-latest__foot">'),
]

GRID_OPEN = re.compile(r'<div class="blog-grid" data-blog-grid[^>]*>')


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


def stage_for_actions_commit(fname: str) -> None:
    """GitHub Actions 러너에서만: 자동 갱신 워크플로의 커밋 단계가 이 파일도 함께 커밋하도록 스테이징합니다.

    워크플로는 `git add data/blog-posts.json index.html` 로 고정되어 있는데, 메인에서 '최신 글' 섹션을 뺀 뒤로는
    index.html 은 바뀌지 않고 news.html 만 바뀝니다. 그래서 여기서 news.html 을 스테이징해 두면
    같은 실행에서 이어지는 git commit 이 news.html 까지 담습니다. 로컬 실행에서는 아무 것도 하지 않습니다.
    """
    if os.environ.get("GITHUB_ACTIONS") != "true":
        return
    try:
        subprocess.run(
            ["git", "add", "--", fname],
            cwd=ROOT,
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except Exception:
        pass


def render_file(fname: str, limit: int, end_marker: str, items: list, stamp: str) -> str:
    """한 파일을 갱신합니다. blog-grid 가 없으면 'skipped' 를 돌려주고 파일은 그대로 둡니다."""
    path = os.path.join(ROOT, fname)
    if not os.path.exists(path):
        return "missing"
    with open(path, encoding="utf-8") as f:
        html = f.read()

    m = GRID_OPEN.search(html)
    if not m:
        return "skipped"
    tail = html[m.end():]
    end = tail.find(end_marker)
    if end < 0:
        return "skipped"

    # blog-grid 안쪽(카드 영역)만 갈아끼우고, 카드 목록을 닫는 </div> 와 들여쓰기는 그대로 둡니다.
    region = tail[:end]
    close = region.rfind("</div>")
    if close < 0:
        return "skipped"
    inner = region[:close]
    lead = inner[: len(inner) - len(inner.lstrip())]
    trail = inner[len(inner.rstrip()):]
    cards_html = "\n        ".join(card(p) for p in items[:limit])
    html = html[: m.end()] + lead + cards_html + trail + region[close:] + tail[end:]

    html = re.sub(
        r'(<p class="updated" data-blog-updated[^>]*>).*?(</p>)',
        lambda mm: mm.group(1) + f"네이버 블로그(sunedukr) 최신 글 자동 반영 · 기준 {stamp}" + mm.group(2),
        html,
        flags=re.S,
    )

    with open(path, "w", encoding="utf-8") as f:
        f.write(html)
    stage_for_actions_commit(fname)
    return "updated"


def main() -> int:
    if not os.path.exists(JSON_PATH):
        print("data/blog-posts.json 이 없습니다. 먼저 update_blog.py 를 실행하세요.", file=sys.stderr)
        return 1
    with open(JSON_PATH, encoding="utf-8") as f:
        data = json.load(f)
    items = data.get("items") or []
    if not items:
        print("data/blog-posts.json 에 글이 없습니다. 그대로 둡니다.")
        return 0
    stamp = fmt_date(data.get("updated") or items[0].get("date", ""))

    for fname, limit, end_marker in TARGETS:
        result = render_file(fname, limit, end_marker, items, stamp)
        if result == "updated":
            print(f"{fname}: 블로그 카드 {min(limit, len(items))}개 반영 (기준 {stamp})")
        else:
            # 메인에서 '최신 글' 섹션을 뺀 경우 등 — 실패가 아니라 건너뜀으로 처리
            print(f"{fname}: blog-grid 없음({result}) → 건너뜀")
    return 0


if __name__ == "__main__":
    sys.exit(main())
