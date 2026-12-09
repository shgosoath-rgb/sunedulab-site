import asyncio, os
from playwright.async_api import async_playwright

async def main():
    out_dir = "/workspace/reports"
    os.makedirs(out_dir, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            pg = await b.new_page(viewport={"width": w, "height": h})
            await pg.goto("file:///workspace/sunedulab-site/index.html", wait_until="load")
            await pg.wait_for_timeout(2500)
            info = await pg.evaluate("""() => {
              const el = document.querySelector('.about-quote');
              const cs = el ? getComputedStyle(el) : null;
              return {
                text: el ? el.textContent : null,
                family: cs ? cs.fontFamily : null,
                size: cs ? cs.fontSize : null,
                weight: cs ? cs.fontWeight : null,
                loaded: document.fonts.check('16px "Nanum Brush Script"'),
                fonts: [...document.fonts].filter(f => f.family.includes('Nanum')).map(f => f.family + ':' + f.status),
                errs: window.__errs || null
              };
            }""")
            print(w, info)
            el = await pg.query_selector(".about-body h3")
            if el:
                await el.scroll_into_view_if_needed()
                await pg.wait_for_timeout(600)
                path = os.path.join(out_dir, f"2026-12-09-sunedu-calligraphy-local-{tag}.png")
                await el.screenshot(path=path)
                print(path, os.path.getsize(path))
            await pg.close()
        await b.close()

asyncio.run(main())
