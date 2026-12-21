"""Exercise discovery, the cinematic forecast and dashboard cards offline."""

from playwright.sync_api import sync_playwright

from tools.living_preview import preview


def test_experience(tmp_path):
    file = tmp_path / "demo.html"
    file.write_text(preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport={"width": 1120, "height": 1000})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(file.as_uri(), timeout=90000)
        page.set_default_timeout(12000)
        page.locator(".horizonHome").wait_for()
        page.click('[data-mode="new"]')
        page.locator("#movie .cinemaCard").wait_for()
        assert page.locator("#quickFind .finderPick").count() == 3
        assert "3 of 5 packed" in page.locator("#dayTrip").locator(".dayCard").inner_text()
        page.click("#dayTrip [data-a=tripReview]")
        page.locator("#dayTrip .replacement button").first.click()
        page.locator(".moveForm").wait_for()
        assert page.evaluate("""()=>{const c=el("dayTrip"), f=c.el.querySelector(".moveForm").elements;
         return c.trips[0].site==="big-bay" && f.site.value===c.editing.site &&
           f.travel.value===String(c.travelFor(c.editing.site))}""")
        page.click("#dayTrip [data-a=applyTrip]")
        page.locator(".moveForm").wait_for(state="detached")
        assert page.evaluate(
            'el("dayTrip").trips.length===1 && (el("dayTrip").trips[0].site!=="big-bay" || el("dayTrip").trips[0].start!==960)'
        )
        page.click('[data-mode="new"]')
        for label, sky in (
            ("Sunrise", "sunrise"),
            ("Storm", "storm"),
            ("Sunset", "sunset"),
            ("Night", "fair"),
        ):
            page.locator("#weatherChips").get_by_text(label, exact=True).click()
            assert page.locator("#movie .panorama").first.get_attribute("data-sky") == sky
        page.click("#movie [data-a=speedDay]")
        page.click("#movie [data-a=speedDay]")
        page.click("#movie .playDay")
        page.wait_for_function("movie.runningDay && movie.reelHour>=1")
        page.click("#movie .playDay")
        assert not page.evaluate("movie.runningDay")
        initial = page.evaluate("card.data.selected")
        page.click('[data-mode="finder"]')
        page.locator(".finderPanel .finderPick").first.wait_for()
        assert page.evaluate("card.temporary.size===5 && Object.keys(waterMasks).length===229")
        page.fill(".finderPanel [name=term]", "Margate")
        page.select_option(".finderPanel [name=sport]", "photo")
        page.click('[data-a="findNow"]')
        assert page.evaluate('card.isTemporary("kzn-margate")')
        assert page.evaluate("card.data.selected") == initial
        page.fill(".finderPanel [name=term]", "")
        page.select_option(".finderPanel [name=sport]", "kite")
        page.fill(".finderPanel [name=radius]", "25")
        page.select_option(".finderPanel [name=start]", "13")
        page.select_option(".finderPanel [name=end]", "18")
        page.locator(".finderNeeds [value=wc]").check(force=True)
        page.click('[data-a="findNow"]')
        assert page.evaluate("""()=>card.findResults.length>0 && card.findResults.every(p=>
           p.km<=25 && p.w.start>=780 && p.w.end<=1080 && card.zaFeature(p.plan.site,p.k,"wc"))""")
        page.locator(".finderPanel .finderPick").first.click()
        assert page.evaluate("card.activityPlan().best.start===card.findResults[0].w.start")
        page.click("main .playDay")
        page.wait_for_function("card.runningDay && card.chosenHour===1")
        page.click("main .playDay")
        assert page.evaluate("!card.runningDay")
        page.set_viewport_size(dict(width=320, height=800))
        page.emulate_media(reduced_motion="reduce")
        page.click('[data-mode="new"]')
        assert page.locator("#movie .playDay").is_disabled()
        assert page.evaluate("""()=>["movie","quickFind","dayTrip"].every(id=>
            el(id).el.scrollWidth<=el(id).el.clientWidth+1)""")
        page.click('[data-mode="finder"]')
        assert page.locator(".finderPanel").evaluate("f=>f.scrollWidth<=f.clientWidth+1")
        page.keyboard.press("Escape")
        page.locator(".finderPanel").wait_for(state="detached")
        page.evaluate("card.choose('boulders-beach');card.click('tab:guide')")
        assert "Bellevue Road" in page.locator("main .routeLinks").inner_text()
        assert not errors
        browser.close()
