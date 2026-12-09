import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1123,'height':794})
        await pg.goto('file:///tmp/bro/b.html'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("[...document.querySelectorAll('.pg')].map(s=>[s.scrollHeight,s.clientHeight,[...s.querySelectorAll('.ft')].map(f=>Math.round(s.getBoundingClientRect().bottom-f.getBoundingClientRect().bottom))])"))
        await pg.pdf(path='KHBS 회사소개서 2026.pdf',width='297mm',height='210mm',print_background=True,prefer_css_page_size=True)
        await pg.screenshot(path='all.png',full_page=True)
        await b.close()
asyncio.run(main())
