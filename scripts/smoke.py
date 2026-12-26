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
    page.keyboard.press("Control+k")
    locate("#shellInput").fill("github")
    page.keyboard.press("Enter")
    expect(locate(".output").last.locator("a")).to_have_attribute(
        "href", "https://github.com/Zabeeh-Ullah-Dev"
    )
    page.keyboard.press("Escape")
    locate(".toggle" if width < 1110 else "nav summary").click()
    locate('nav a[href="#education"]').click()
    expect(locate("#education")).to_be_in_viewport()
    locate(".actionLine .hot").click()
    data = json.loads(
        (Path(__file__).resolve().parents[1] / "backend/seed.json").read_text(
            encoding="utf-8"
        )
    )
    for index, item in enumerate(data["projects"]):
        image = locate(".projectScene").nth(index)
        image.scroll_into_view_if_needed()
        image.locator("img").evaluate("img=>img.decode()")
        image.click()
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
    locate(".projectScene").last.click()
    page.get_by_text("Next project", exact=True).click()
    expect(locate("#studyName")).to_have_text(data["projects"][0]["title"])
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
