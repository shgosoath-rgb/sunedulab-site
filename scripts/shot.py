import asyncio, sys, os
from playwright.async_api import async_playwright

async def main():
    pages = sys.argv[1:] or ["index.html"]
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":1440,"height":900})
        for f in pages:
            url = "file:///workspace/sunedulab-site/" + f
            await pg.goto(url, wait_until="load")
            # lazy 이미지 로딩을 위해 끝까지 스크롤
            h = await pg.evaluate("document.body.scrollHeight")
            y = 0
            while y < h:
                await pg.evaluate(f"window.scrollTo(0,{y})")
                await pg.wait_for_timeout(220)
                y += 700
                h = await pg.evaluate("document.body.scrollHeight")
            await pg.evaluate("window.scrollTo(0,0)")
            await pg.wait_for_timeout(900)
            out = "/workspace/sunedulab-site/_backup/shot_" + os.path.splitext(f)[0] + ".png"
            await pg.screenshot(path=out, full_page=True)
            # 콘솔 오류 수집
            print(out, os.path.getsize(out))
        await b.close()

asyncio.run(main())
