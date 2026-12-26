"""Exercise motion, fallback and keyboard controls against the preview server."""
from shutil import which

from playwright.sync_api import expect, sync_playwright


def check(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=width < 700)
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("**/api/contact", lambda route: route.fulfill(status=201, json={"saved": True}))
    page.goto("http://localhost:3000/")
    locate = page.locator
    page.wait_for_function("document.fonts.status === 'loaded'")
    expect(locate("#home h1")).to_be_visible()
    expect(locate(".horizon")).to_have_css("background-image", 'url("http://localhost:3000/eclipse.webp")')
    expect(locate(".chrome canvas")).to_have_count(0)
    assert page.evaluate("document.body.scrollWidth <= innerWidth")

    assert page.evaluate("""[...document.querySelectorAll('.actionLine a')].every(a => {
        const rect = a.getBoundingClientRect()
        return rect.left >= 0 && rect.right <= innerWidth
    })""")
    locate(".actionLine .hot").click()
    page.wait_for_function("""() => Math.abs(document.querySelector('#projects')
      .getBoundingClientRect().top - document.querySelector('header').offsetHeight)<2""")
    locate(".selector button").last.focus()
    page.keyboard.press("ArrowRight")
    expect(locate(".selector .micro")).to_have_text("02 / 05")
    locate(".destinations button").last.click()
    expect(locate(".selector .micro")).to_have_text("05 / 05")
    locate(".projectScene").last.click()
    page.keyboard.press("Escape")

    locate(".ring").focus()
    page.keyboard.press("ArrowRight")
    assert "--turn" in locate(".ring").get_attribute("style")
    if width < 700:
        locate(".toggle").click()
    locate('nav a[href="#contact"]').click()
    page.wait_for_function("""() => Math.abs(document.querySelector('#contact')
      .getBoundingClientRect().top - document.querySelector('header').offsetHeight)<2""")
    locate("input[name=name]").fill("Test user")
    locate("input[name=email]").fill("browser@example.invalid")
    locate("select[name=type]").select_option(label="Internship")
    locate("textarea").fill("Simulated transmission for browser testing.")
    locate("#contact form button").click()
    locate(".takeoff").wait_for(state="attached")
    expect(locate("form [role=status]")).to_contain_text("Thanks")
    assert not errors, errors
    page.close()
    print(f"{width} × {height} motion checks passed")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("chromium"), args=["--disable-webgl"])
        for size in [(1280, 800), (390, 844), (320, 710)]:
            check(browser, *size)
        browser.close()
