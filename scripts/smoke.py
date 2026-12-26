"""Optional, read-only browser regression checks against the local production build."""

from pathlib import Path
from shutil import which
import json

from playwright.sync_api import expect, sync_playwright


def check(browser, width, height):
    errors = []
    page = browser.new_page(
        viewport={"width": width, "height": height},
        reduced_motion="reduce",
        has_touch=width < 768,
    )
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(8000)
    # Never send a contact inquiry during a regression run.
    page.route("**/api/contact", lambda route: route.abort())
    page.goto("http://localhost:3000/")
    page.evaluate("document.fonts.ready")
    locate = page.locator
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    for tone in ("mint", "rose", "gold", "lunar"):
        locate(".colorSwitch").first.click()
        expect(locate("html")).to_have_attribute("data-tone", tone)
    locate(".who").click()
    for command, expected in [
        ("whoami", "Zabeeh"),
        ("cd skills", "React"),
        ("cd projects", "FixNear"),
    ]:
        locate("#shellInput").fill(command)
        page.keyboard.press("Enter")
        expect(locate(".output").last).to_contain_text(expected)
    page.keyboard.press("Escape")
    expect(locate(".who")).to_be_focused()
    locate(".actionLine .hot").click()
    locate(".galleryTop button").first.press("ArrowLeft")
    expect(locate(".counter b")).to_have_text("05")
    data = json.loads(
        (Path(__file__).resolve().parents[1] / "backend/seed.json").read_text(
            encoding="utf-8"
        )
    )
    for index, item in enumerate(data["projects"]):
        locate(".thumbnails button").nth(index).click()
        expect(locate(".counter b")).to_have_text(f"{index+1:02}")
        page.wait_for_function(
            "document.querySelector('.projectScene img:last-of-type')?.naturalWidth === 1360"
        )
        locate(".projectScene").click()
        expect(locate("#studyName")).to_have_text(item["title"])
        expect(locate(".study .outlets a").first).to_have_attribute(
            "href", item["link"]
        )
        expect(locate(".study .outlets a").last).to_have_attribute("href", item["repo"])
        for tab in locate(".switches button").all():
            tab.click()
            page.wait_for_function(
                "document.querySelector('.enlarged img')?.naturalWidth > 0"
            )
        page.keyboard.press("Escape")
    for key in (".model button", ".graph button", ".categories button"):
        for button in locate(key).all():
            button.click()
            expect(button).to_have_attribute("aria-pressed", "true")
    locate(".categories button").first.click()
    expect(locate(".proofButton")).to_have_count(len(data["credentials"]))
    for button in locate(".proofButton").all():
        button.click()
        page.wait_for_function(
            "document.querySelector('.bigImage img')?.naturalWidth > 0"
        )
        page.keyboard.press("Escape")
    locate(".serviceRow h3 button").nth(2).click()
    locate(".serviceRow a").nth(2).click()
    expect(locate("select[name=type]")).to_have_value("React dashboards")
    locate("input[name=name]").fill("Test user")
    locate("input[name=email]").fill("browser@example.invalid")
    locate("textarea[name=message]").fill("This should never reach storage.")
    locate("#contact form button").click()
    expect(locate("#contact [role=status]")).to_contain_text("unconfirmed")
    assert not errors, errors
    page.close()
    print(f"{width} × {height} passed")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("chromium"))
        for size in [(1440, 900), (390, 844)]:
            check(browser, *size)
        browser.close()
