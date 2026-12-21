"""The all-in-one card and offline review use the same custom element."""

from playwright.sync_api import sync_playwright

from tools.day_preview import preview


def test_beach_day(tmp_path):
    review = tmp_path / "review.html"
    review.write_text(preview(hd=False), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport={"width": 390, "height": 840})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(review.as_uri())
        page.wait_for_function("window.ready")
        js = page.evaluate

        def tap(cmd):
            page.locator(f'[data-a="{cmd}"]').first.click()

        assert page.locator(".quickSwitch button").count() == 5
        assert page.locator(".bdTrack i").count() == 48
        assert page.locator(".bdPick").count() == 1
        page.click("#theme")
        assert (
            js("""getComputedStyle(card.el.querySelector('.bdRange')).backgroundColor""")
            == "rgba(0, 0, 0, 0)"
        )
        tap("bdJump:24")
        assert js("card.dayOffset") == 24
        tap("quickPanel:map")
        assert js("card.wxOffset") == 24
        js("card.horizonClick('wxSite:camps-bay-central')")
        tap("quickPanel:sports")
        assert page.locator(".quickBeach").input_value() == "camps-bay-central"
        page.locator(".compareActivity").select_option("surf")
        assert js("card.look.lastSport") == "surf"
        tap("bdPlay")
        page.wait_for_function("card.dayOffset===25")
        tap("bdJump:0")
        assert not js("card.dayTimer")
        tap("quickPanel:departure")
        assert "120 min" in page.locator(".bdArrival").inner_text()
        tap("quickPanel:compare")
        tap("bdRank:1")
        assert 0 < page.locator(".pairTiles button").count() <= 3
        tap("bdRank:manual")
        assert page.locator(".pairTiles button").count() == 3
        for index in range(13):
            js("i=>show('sport',i)", index)
            assert js("card.el.querySelector('bwza-action').dataset.sport===card.activity")
            assert js("card.el.scrollWidth<=card.el.clientWidth+1")
        for index, sky in enumerate(
            ["sunrise", "fair", "fog", "cloudy", "storm", "sunset", "fair"]
        ):
            js("i=>show('weather',i)", index)
            assert page.locator(".bdHero .panorama").first.get_attribute("data-sky") == sky
        tap("quickPanel:sports")
        assert "Night" in page.locator(".sceneNote").inner_text()
        tap("quickPanel:now")
        tap("bdCompact")
        assert page.locator(".bdCompact").count() == 1
        js("""()=>{delete mock.air[card.slug];card.draw()}""")
        assert "Feed unavailable" in page.locator(".dayStatus summary").inner_text()
        assert "Forecast unavailable" in page.locator(".bdFit").inner_text()
        js("""()=>{show('weather',1);card.hass={...card.h,connected:false}}""")
        assert not js("card.data")
        js("""()=>{let first=true;card.hass={...card.h,connected:true,callWS:async()=>{
          if(first){first=false;throw new Error("Core starting")}return mock
        }}}""")
        page.wait_for_function("card.data && !card.recoverAttempts")
        page.emulate_media(reduced_motion="reduce")
        js("card.draw()")
        assert page.locator('[data-a="bdPlay"]').count() == 0
        assert not errors
        browser.close()


def test_concierge_trips_and_tours(tmp_path):
    review = tmp_path / "review.html"
    review.write_text(preview(hd=False), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport={"width": 390, "height": 840})
        page.set_default_timeout(8000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(review.as_uri())
        page.wait_for_function("window.ready")
        js = page.evaluate

        def tap(cmd):
            page.locator(f'[data-a="{cmd}"]').first.click()

        heart = page.locator(".dayHeart")
        saved = heart.get_attribute("aria-pressed")
        heart.click()
        assert heart.get_attribute("aria-pressed") != saved
        heart.click()
        assert page.locator(".dayAmenities b").count() == 8
        layer = page.locator(".dayLayer select")
        assert layer.locator("option").count() == 9
        for index in range(9):
            layer.select_option(index=index)
            assert js("card.dayLayer") == layer.input_value()
            assert "NaN" not in page.locator("ha-card").inner_text()
        page.click(".dayPrefs summary")
        # An absolutely positioned form was clipped by the card on tall displays.
        for width in (320, 1080):
            page.set_viewport_size({"width": width, "height": 2060})
            assert js("""() => {
                const q = s => card.el.querySelector(s).getBoundingClientRect();
                const box = q('.bdAdvice'), form = q('.dayForm');
                return form.bottom <= box.bottom && form.right <= box.right &&
                    q('[data-a=bdApply]').bottom <= box.bottom &&
                    card.el.scrollWidth <= card.el.clientWidth + 1;
            }""")
        page.set_viewport_size({"width": 390, "height": 840})
        page.fill('.dayPrefs [name="radius"]', "100")
        tap("bdApply")
        assert js("card.look.dayPrefs.radius") == 100
        page.click(".dayPrefs summary")
        tap("bdReset")
        tap("bdSlot:pm")
        tap("bdWhy")
        assert "Ranked" in page.locator(".dayExplain").inner_text()
        js("card.data.book.trips=[];card.draw()")
        page.locator('.dayActions [data-a^="bdSave:"]').click()
        assert js(
            "card.trips.length===1 && card.trips[0].pack.length>0 && !card.trips[0].alerts.length"
        )
        page.click(".dayReminders summary")
        remind = page.locator('.dayReminders [data-a^="bdAlert:"]')
        remind.click()
        assert js("card.trips[0].alerts") == ["remind"]
        remind.click()
        assert not js("card.trips[0].alerts")
        page.click("#mapTour")
        assert page.locator(".wxKey").count() and page.locator(".wxScene").count()
        page.click("#wallTour")
        assert page.locator(".wallScene").is_visible()
        page.click(".wallScene")
        page.click("#hazardTour")
        assert js("card.activity") == "run"
        assert "Water quality advisory" in page.locator(".dayStatus").inner_text()
        page.locator(".compareActivity").select_option("swim")
        assert not js("card.dayHour(0).fit.score")
        assert not errors
        browser.close()
