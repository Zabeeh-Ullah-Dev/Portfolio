"""Check the production build on localhost. Contact submission is intercepted."""
from pathlib import Path
from shutil import which
import json
from playwright.sync_api import sync_playwright, expect

data = json.loads((Path(__file__).resolve().parents[1]/"backend/seed.json").read_text())
base = "http://127.0.0.1:3100"

def check(browser, width, motion):
    page = browser.new_page(viewport={"width":width,"height":800}, reduced_motion=motion)
    page.set_default_timeout(30000)
    errors = []
    page.on("pageerror",lambda error: errors.append(str(error)))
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
    for a in loc("nav a").all():
        assert loc(a.get_attribute("href")[1:]).count()==1
    assert page.evaluate("""Array.from(document.querySelectorAll("use")).every(el => document.querySelector(el.getAttribute("href")))""")
    expect(loc(".bar img")).to_have_attribute("src","/zu.svg")
    loc("#still").evaluate("i=>i.decode()")
    expect(loc("h1")).to_contain_text("Building software")
    for button in loc("[data-repo]").all():
        button.focus()
        page.keyboard.press("Enter")
        repo=button.get_attribute("data-repo")
        expected=[r["link"] for r in data["featured"] if repo in r["link"]]
        assert [a.get_attribute("href") for a in loc("[data-source]:not([hidden])").all()]==expected
    expect(loc(".hero .actions a").last).to_have_attribute("href",data["cv"])
    expect(loc(".hero [data-copy]")).to_be_visible()
    loc(".hero .actions a").first.click()
    expect(loc("#work h2")).to_be_in_viewport()
    loc(".shot").first.focus()
    page.keyboard.press("Tab")
    expect(loc(".project .links a").first).to_be_focused()
    for skill in loc(".ability").all():
        skill.focus()
        expect(skill.locator("p")).to_be_visible()
    for index,p in enumerate(data["projects"]):
        card=loc(".project").nth(index)
        expect(card.locator(".shot")).to_have_attribute("href","/work/"+p["slug"]+"/")
        expect(card.get_by_text("GitHub")).to_have_attribute("href",p["repo"])
        if p["link"]:
            expect(card.get_by_text("Live Demo")).to_have_attribute("href",p["link"])
        else:
            expect(card.get_by_text("Live Demo")).to_have_count(0)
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
    page.route("**/api/contact",lambda route: route.fulfill(status=201,json={"saved":False}), times=1)
    loc("#inquiry button").click()
    expect(loc("#inquiry p")).to_contain_text("could not be confirmed")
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
    for width,motion in [(360,"reduce"),(390,"reduce"),(768,"reduce"),(1024,"reduce"),(1440,"no-preference")]:
        check(browser,width,motion)
    browser.close()
