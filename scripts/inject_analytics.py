#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
모든 페이지에 GA4(gtag.js)와 네이버 애널리틱스 스니펫을 심습니다. 여러 번 실행해도 중복 삽입되지 않습니다.

- GA4: <head> 바로 아래
- 네이버: </body> 바로 앞

실행: python3 scripts/inject_analytics.py
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

GA4_ID = "G-S9RY4HHR6L"
NAVER_WA = "34321dc6e28392"

GA4 = """<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id={gid}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', '{gid}');
</script>
""".format(gid=GA4_ID)

NAVER = """<script type="text/javascript" src="//wcs.pstatic.net/wcslog.js"></script>
<script type="text/javascript">
if(!wcs_add) var wcs_add = {{}};
wcs_add["wa"] = "{wa}";
if(window.wcs) {{
  wcs_do();
}}
</script>
""".format(wa=NAVER_WA)

PAGES = [
    "index.html", "about.html", "director.html", "books.html", "research.html", "story.html",
    "services.html", "programs.html", "gallery.html", "news.html", "ask.html", "faq.html",
    "press.html", "request.html", "policy.html", "privacy.html",
]


def inject(html):
    if GA4_ID not in html:
        html = re.sub(r"<head>\s*\n", "<head>\n" + GA4, html, count=1)
    if NAVER_WA not in html:
        html = re.sub(r"</body>", NAVER + "</body>", html, count=1)
    return html


def main():
    done = []
    for name in PAGES:
        p = os.path.join(ROOT, name)
        with open(p, encoding="utf-8") as f:
            html = f.read()
        new = inject(html)
        if new != html:
            with open(p, "w", encoding="utf-8") as f:
                f.write(new)
            done.append(name)
    print("삽입:", ", ".join(done) if done else "(변경 없음 — 이미 모두 삽입됨)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
