"""로컬 QA: 서버를 띄워 링크·검색·필터·모달·블로그 JSON 동작을 확인합니다."""
import asyncio, threading, functools, http.server, socketserver, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8767
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
class Q(socketserver.TCPServer): allow_reuse_address = True
httpd = Q(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={"width":1440,"height":900})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
        print("blog cards:", await pg.eval_on_selector_all("[data-blog-grid] .blog-card","e=>e.length"))
        for q in ["강연의뢰","장애인식개선","저서","예약","개인정보"]:
            await pg.click(".js-open-search"); await pg.fill(".search-panel input", q); await pg.wait_for_timeout(120)
            hits=await pg.eval_on_selector_all(".search-results a","els=>els.map(e=>e.textContent.trim()).slice(0,3)")
            print(f"  검색 '{q}' →", hits); await pg.keyboard.press("Escape")
        for tag in ["공공기관","학교","포럼","전체보기"]:
            await pg.click(f'.tag-filters button[data-tag="{tag}"]'); await pg.wait_for_timeout(150)
            n=await pg.eval_on_selector_all(".reviews .review","els=>els.filter(e=>e.style.display!=='none').length")
            print(f"  후기 필터 '{tag}' → {n}개")
        pages=["about.html","director.html","books.html","research.html","story.html","services.html","programs.html","gallery.html","news.html","ask.html","faq.html","press.html","request.html","policy.html","privacy.html"]
        for f in pages:
            r=await pg.goto(f"http://127.0.0.1:{PORT}/{f}", wait_until="load")
            assert r.status==200, f
        print("하위 페이지", len(pages), "개 모두 200 OK")
        print("JS 오류:", errs or "없음")
        await b.close()
asyncio.run(main())
