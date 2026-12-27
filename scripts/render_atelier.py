"""Refresh the WebP stills using the same WebGL geometry as the desktop."""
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
        const {atelier} = await import(document.querySelector('.studio canvas').dataset.module)
        window.canvas = document.createElement('canvas')
        window.scene = await atelier(canvas, canvas.getContext('webgl2', {antialias:true,alpha:false}))
    }""")
    for width, name in [(750, "atelier-small"), (1250, "atelier")]:
        result = page.evaluate("""width=>{
            scene.size(width)
            scene.draw()
            return canvas.toDataURL("image/webp",0.86)
        }""", width)
        assert result.startswith("data:image/webp;base64,")
        (assets / (name + ".webp")).write_bytes(base64.b64decode(result.split(",")[1]))
    page.evaluate("scene.dispose()")
    browser.close()
