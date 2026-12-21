"""Interactive Beach Day 2.5 regression coverage with synthetic forecasts."""

from playwright.sync_api import sync_playwright

from tools.day_preview import preview


def test_beach_tools(tmp_path):
    html = tmp_path / "living.html"
    html.write_text(preview(hd=False), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport={"width": 390, "height": 900})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(html.as_uri())
        page.wait_for_function("window.ready")
        page.set_default_timeout(7000)
        js = page.evaluate

        def tap(name):
            page.locator(f'[data-a="{name}"]').first.click()

        book = js("JSON.stringify(card.book)")
        page.click(".bdConfidence summary")
        assert "Gusts" in page.locator(".bdChanges").inner_text()
        tap("bdTool:trial")
        assert "90% fit" in page.locator(".trialResult").inner_text()
        page.fill('.trialGrid [name="leave"]', "08:00")
        assert "future" in page.locator(".trialResult").inner_text()
        page.fill('.trialGrid [name="leave"]', "23:40")
        page.fill('.trialGrid [name="drive"]', "40")
        assert "18 Dec · 00:20" in page.locator(".trialResult").inner_text()
        page.fill('.trialGrid [name="drive"]', "241")
        assert "240 minutes" in page.locator(".trialResult").inner_text()
        page.fill('.trialGrid [name="drive"]', "20")
        page.select_option('.trialGrid [name="sport"]', "swim")
        page.fill('.trialGrid [name="leave"]', "14:30")
        assert "14:50" in page.locator(".trialResult").inner_text()
        assert js("JSON.stringify(card.book)") == book
        tap("bdTool:explore")
        assert page.locator(".beachReel button").count() == js("mock.selected.length")
        assert page.locator(".beachReel button").first.evaluate(
            """e=>e.querySelector('.findArt').clientWidth >= e.clientWidth-2
               && e.querySelector('b').offsetTop >= 108 && e.scrollWidth <= e.clientWidth+1"""
        )
        tap("bdExplore:camps-bay-central")
        assert js("card.slug==='camps-bay-central' && card.dayOffset===0")
        tap("bdTool:life")
        tap("bdLife:Off")
        assert page.locator(".bdHero bwza-action").count() == 0
        tap("bdLife:Busy")
        assert page.locator(".bdHero bwza-action").get_attribute("data-density") == "busy"
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({"width": width, "height": 900})
            for action in ("trial", "explore", "life"):
                tap("bdTool:" + action)
                assert js("card.el.scrollWidth<=card.el.clientWidth+1")
        page.click("#shoreTour")
        actor = page.locator(".bdHero bwza-action")
        assert actor.get_attribute("data-density") == "busy"
        assert actor.evaluate("e=>Boolean(e.sand)")
        page.click("#mapTour")
        tap("wxStep:now")
        assert page.locator(".wxReadings section").count() == 3
        for layer in ("wind", "waves", "sea", "rain", "clouds", "fit"):
            tap("wxLayer:" + layer)
            assert not js("/NaN|undefined/.test(card.el.querySelector('.wxReadings').innerText)")
        tap("wxPair:big-bay")
        assert page.locator(".wxReadings section").count() == 2
        assert not errors
        browser.close()
