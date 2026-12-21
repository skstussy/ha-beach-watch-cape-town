"""Offline end-to-end checks for the local travel and activity shortlist."""

from playwright.sync_api import sync_playwright

from tools.activity_preview import preview


def test_recommendations(tmp_path):
    html = tmp_path / "suggestions.html"
    html.write_text(preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport=dict(width=1060, height=920))
        page.set_default_timeout(10000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(html.as_uri(), timeout=30000)
        page.locator("#view bwza-action").wait_for()
        page.select_option("#wildlife", "Whale season")
        assert page.locator("#view bwza-action").get_attribute("data-season") == "true"
        page.click("#cycle")
        assert page.locator("#view .panorama").first.get_attribute("data-sky") == "sunrise"
        page.click("#cycle")
        page.emulate_media(reduced_motion="reduce")
        page.select_option("#sky", "Night")
        assert page.locator("#view .skyFade, #view bwza-action").count() == 0
        page.click("#recommend")
        tiles = page.locator(".itinerary")
        assert tiles.count() == 3
        assert page.evaluate("new Set(card.shortlist.map(p=>p.k)).size") == 3
        assert "Big Bay" in tiles.first.inner_text()
        for when in ("15:34", "16:00–18:00", "18:26"):
            assert when in tiles.first.inner_text()
        page.click("#changeForecast")
        assert "Thunderstorms" in page.locator(".pickNotice").inner_text()
        assert "Camps Bay" in tiles.first.inner_text()
        assert "Big Bay" not in page.locator(".itineraries").inner_text()
        page.click("#changeForecast")
        tiles.first.locator("button").first.click()
        page.click('[data-a="book:0"]')
        assert page.locator('.bookForm [name="start"]').input_value() == "16:00"
        assert page.locator('.bookForm [name="end"]').input_value() == "18:00"
        page.keyboard.press("Escape")
        page.click("#familyExample")
        assert page.evaluate("""()=>card.shortlist.length>0&&card.shortlist.every(p=>
          [2,3].includes(p.offset)&&p.rule.wc&&p.rule.family_limits.park&&
          p.rule.family_limits.roster&&p.sport==="family"&&p.w.start>=600&&p.w.end<=1080)""")
        tiles.first.locator("button").first.click()
        assert page.evaluate("card.selectedFamily.rule.family_limits.roster")
        page.click('[data-a="compare:you"]')
        page.click('[data-a="outingMode:today"]')
        page.click('[data-a="preferences"]')
        page.click('[data-a="interest:kite"]')
        assert page.evaluate(
            "!card.interests.includes('kite')&&card.shortlist.every(p=>p.sport!=='kite')"
        )
        page.click('[data-a="onlySaved"]')
        assert page.evaluate("card.shortlist.every(p=>card.myBeaches.includes(p.k))")
        page.set_viewport_size(dict(width=320, height=900))
        assert page.evaluate("card.el.scrollWidth<=card.el.clientWidth+1")
        page.evaluate("""()=>{card.data.now='2026-12-17T23:55:00+02:00';card.draw()}""")
        assert tiles.count() == 0
        assert "No qualifying time" in page.locator(".forYou").inner_text()
        assert not errors
        browser.close()
