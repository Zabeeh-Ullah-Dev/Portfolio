"""Check the production build on localhost. Contact submission is intercepted."""
from pathlib import Path
from shutil import which
import json
from playwright.sync_api import sync_playwright, expect

data = json.loads((Path(__file__).resolve().parents[1]/"backend/seed.json").read_text())
base = "http://127.0.0.1:3100"

def check(browser, width, motion):
    page = browser.new_page(viewport={"width":width,"height":800}, reduced_motion=motion)
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror",lambda error: errors.append(error.stack))
    page.route("**/api/contact",lambda route: route.fulfill(status=201,json={"saved":True}))
    page.goto(base)
    loc = page.locator
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.body.scrollWidth<=innerWidth && document.querySelector('.reach').getBoundingClientRect().bottom<innerHeight")
    if motion == "no-preference":
        loc("#pause").click()
        expect(loc("html")).to_have_class("js paused")
    if width < 900:
        loc("#menu").click()
        expect(loc("nav a").first).to_be_focused()
        page.keyboard.press("Escape")
        expect(loc("#menu")).to_be_focused()
    expect(loc(".hero .reach .cv")).to_have_attribute("href",data["cv"])
    expect(loc(".hero [data-copy]")).to_be_visible()
    logo=loc(".brand img")
    initial=logo.evaluate("el=>getComputedStyle(el).filter")
    loc(".brand").hover()
    assert logo.evaluate("el=>getComputedStyle(el).filter")!=initial
    expect(loc(".glasses .pixel")).to_be_visible()
    loc("#styleMe").click()
    expect(loc(".glasses .pixel")).to_be_hidden()
    loc("#styleMe").click()
    expect(loc(".glasses .pixel")).to_be_visible()
    loc(".launch").click()
    expect(loc("#reel")).to_be_visible()
    loc("#filmPlay").click()
    for scene in range(15):
        loc("#scrub").evaluate("(el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))}",4*scene+1)
        loc(".frame:visible img").evaluate("img=>img.decode()")
    page.keyboard.press("Escape")
    loc(".hero .actions a").last.click()
    expect(loc("#work h2")).to_be_in_viewport()
    loc(".shot").first.focus()
    page.keyboard.press("Tab")
    expect(loc(".project .filmBtn").first).to_be_focused()
    page.keyboard.press("Enter")
    expect(loc("#scrub")).to_have_attribute("max","12")
    page.keyboard.press("Escape")
    page.keyboard.press("Tab")
    expect(loc(".project .links a").first).to_be_focused()
    loc(".shuffle").click()
    expect(loc(".project").first).to_be_hidden()
    loc(".maze").focus()
    page.keyboard.press("ArrowRight")
    expect(loc(".quest .feedback")).to_contain_text("Bug")
    for direction in "UUUUDDDRRURRURRDDDUUUU":
        page.keyboard.press("Arrow"+dict(U="Up",D="Down",R="Right")[direction])
    expect(loc(".quest .feedback")).to_contain_text("Merged in 22 moves")
    loc(".quest .reset").click()
    loc("[data-dir=Up]").click()
    expect(loc(".quest .score span")).to_have_text("1 move")
    for skill in ["React","Node.js","MongoDB","GitHub"]:
        for card in loc('[data-pair="'+skill+'"]').all():
            card.click()
    expect(loc(".pairs .feedback")).to_contain_text("All four pairs")
    loc(".pairs .reset").click()
    expect(loc(".deck .flipped")).to_have_count(0)
    loc(".archive summary").click()
    expect(loc(".history a")).to_have_count(data["merged"])
    loc("#repoFilter").select_option("flisk-sh/flisk-cli")
    loc("#searchPR").fill("#1585")
    expect(loc(".history a:visible")).to_have_count(1)
    loc("#searchPR").fill("absent-query-xyz")
    expect(loc("#resultCount")).to_have_text("No matches")
    loc(".archive summary").click()
    loc("[data-tool]").first.click()
    expect(loc(".tool-info a")).to_be_visible()
    for skill in loc(".ability").all():
        skill.focus()
        expect(skill.locator("p")).to_be_visible()
    for index,p in enumerate(data["projects"]):
        loc("[data-slide]").nth(index).click()
        card=loc(".project").nth(index)
        expect(card).to_be_visible()
        expect(loc(".project:visible")).to_have_count(1)
        expect(card.locator(".shot")).to_have_attribute("href","/work/"+p["slug"]+"/")
        expect(card.get_by_text("GitHub")).to_have_attribute("href",p["repo"])
        if p["link"]:
            expect(card.get_by_text("Live Demo")).to_have_attribute("href",p["link"])
        else:
            expect(card.get_by_text("Live Demo")).to_have_count(0)
    loc(".catalog summary").click()
    for btn in loc("[data-index]").all():
        btn.click()
        loc("dialog[open] img").evaluate("img=>img.decode()")
        page.keyboard.press("Escape")
    loc("[data-service]").first.click()
    expect(loc("[name=service]")).to_have_value("Business websites")
    loc("[value=Internship]").check()
    expect(loc("#freelance")).to_be_hidden()
    loc("[name=name]").fill("Test contact")
    loc("[name=email]").fill("test@example.com")
    loc("textarea").fill("Simulated contact form test.")
    loc("#inquiry button").click()
    expect(loc("#inquiry p")).to_contain_text("received")
    for p in data["projects"]:
        page.goto(base+"/work/"+p["slug"]+"/")
        expect(loc("h1")).to_have_text(p["title"])
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.body.scrollWidth<=innerWidth"),p["slug"]
        for img in loc(".case img").all():
            img.evaluate("i=>{i.loading='eager';return i.decode()}")
    assert not errors,errors
    print(width, motion, "passed")
    page.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which("chromium"))
    for width,motion in [(360,"reduce"),(1440,"no-preference")]:
        check(browser,width,motion)
    browser.close()
