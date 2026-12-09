import asyncio, os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
        for f in ["index.html","request.html"]:
            await pg.goto("file:///workspace/sunedulab-site/"+f, wait_until="load")
            h = await pg.evaluate("document.body.scrollHeight"); y=0
            while y<h:
                await pg.evaluate(f"window.scrollTo(0,{y})"); await pg.wait_for_timeout(180); y+=600
                h = await pg.evaluate("document.body.scrollHeight")
            await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(600)
            out=f"/workspace/sitedulab-mobile.png" if False else f"/workspace/sunedulab-site/_backup/mobile_{os.path.splitext(f)[0]}.png"
            await pg.screenshot(path=out, full_page=True); print(out)
        await b.close()
asyncio.run(main())
