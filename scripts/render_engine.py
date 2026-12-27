"""Refresh fallback WebPs from the built scene. Run after npm run build with localhost:3100 serving dist."""
import base64
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

assets = Path(__file__).resolve().parents[1] / "frontend/public"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"), args=[
        "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"
    ])
    page = browser.new_page(reduced_motion="reduce")
    page.goto("http://127.0.0.1:3100")
    page.evaluate("""async () => {
        const {engine} = await import(document.querySelector('canvas').dataset.module)
        window.c = document.createElement('canvas')
        window.e = engine(c)
        e.size(1200)
    }""")
    for spread, name in enumerate(["assembled", "expanded"]):
        result = page.evaluate("""i=>{
            e.draw(0,0,0,i)
            return c.toDataURL("image/webp",0.9)
        }""", spread)
        assert result.startswith("data:image/webp;base64,")
        (assets / (name + ".webp")).write_bytes(base64.b64decode(result.split(",")[1]))
    browser.close()
