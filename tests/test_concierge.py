"""Exercise the real dashboard cards and their simulated forecast offline."""

from playwright.sync_api import sync_playwright

from tools.living_preview import preview


def test_concierge_and_living_card(tmp_path):
    file = tmp_path / "living.html"
    file.write_text(preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport=dict(width=1140, height=1000))
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(file.as_uri(), timeout=60000)
        page.set_default_timeout(12000)
        page.locator(".horizonHome").wait_for()
        page.click('[data-mode="new"]')
        page.locator("#movie .cinemaCard").wait_for()
        page.click('[data-mode="overview"]')
        page.locator("#compact .briefCard").wait_for()
        page.wait_for_function("()=>el('headline').textContent.includes('Big Bay')")
        assert "15:19" in page.locator("#summary").inner_text()
        page.select_option("#prep", "30")
        assert "15:04" in page.locator("#summary").inner_text()
        assert "15:34" in page.locator("#summary").inner_text()
        assert "18:26" in page.locator("#summary").inner_text()
        page.select_option("#prep", "15")
        page.select_option("#planningTime", "15:10")
        assert "Get ready in 9 min" in page.locator("#compact .briefCard").inner_text()
        page.select_option("#planningTime", "15:19")
        assert "Get ready now" in page.locator("#compact .briefCard").inner_text()
        page.select_option("#planningTime", "21:00")
        assert "No matching time" in page.locator("#compact .briefCard").inner_text()
        page.select_option("#planningTime", "09:30")
        assert "rated" not in page.locator("#summary").inner_text()
        original = page.evaluate("compact.shortlist[0].w.score")
        page.check("#journal")
        assert "4.5/5" in page.locator("#summary").inner_text()
        assert page.evaluate("compact.shortlist[0].w.score") == original
        page.uncheck("#journal")
        page.click("#scenario")
        assert "Thunderstorms" in page.locator("#reasons").inner_text()
        assert page.evaluate("compact.shortlist.every(p=>p.k!=='big-bay')")
        page.click("#scenario")
        page.evaluate("""()=>{window.secondary=compact.briefSlots.find(x=>
            compact.planLink(x)===compact.el.querySelector('.backupLine').dataset.a)}""")
        page.click("#compact .backupLine")
        assert page.evaluate("""()=>compact.slug===secondary.k&&
            compact.activityPlan().best.start===secondary.w.start&&
            compact.activityPlan().best.end===secondary.w.end""")
        page.click("#closeCompact")
        page.click("#weekend")
        assert page.locator(".weekPair>div").count() == 2
        assert "Saturday" in page.locator(".weekPair").inner_text()
        assert "Sunday" in page.locator(".weekPair").inner_text()
        page.locator(".weekPair button").last.click()
        assert page.evaluate("card.activityPlan().day") == "2026-12-20"
        page.click('[data-mode="living"]')
        page.emulate_media(reduced_motion="reduce")
        for name in ("Sunrise", "Sunset", "Daylight", "Storm", "Night"):
            page.locator("#skyOptions").get_by_text(name, exact=True).click()
            assert page.locator("#living .panorama").get_attribute("data-sky") == (
                "fair" if name in ("Night", "Daylight") else name.lower()
            )
            # Water highlights belong in the masked surf layer, never in the sky SVG.
            assert page.locator("#living .glint, #living .sunPath").count() == 0
            assert page.locator("#living bwza-surf canvas").count() == 1
            assert not page.locator("#living .panorama").evaluate(
                "n=>n.getAnimations({subtree:true}).length"
            )
        assert page.locator("#living .lunarDisc").count() == 1
        assert page.locator("#living bwza-action").count() == 0
        page.evaluate("living.saveView({motion:'Auto'});living.draw()")
        assert page.evaluate("['Lite','Balanced'].includes(living.el.dataset.motion)")
        page.set_viewport_size(dict(width=320, height=840))
        page.click('[data-mode="overview"]')
        assert page.evaluate("""()=>[document.documentElement,compact.el,living.el].every(
            e=>e.scrollWidth<=e.clientWidth+1)""")
        page.click('[data-mode="card"]')
        page.click("#outlook .outlookCard>button")
        assert page.evaluate("""()=>el('outlook').tab==='activities' &&
            !!el('outlook').activityPlan().best""")
        page.click('[data-mode="overview"]')
        page.click('[data-mode="activities"]')
        dashboard = page.locator("beach-watch-cape-town")
        picker = dashboard.locator(".picker select")
        activity = dashboard.locator(".sport")
        assert picker.input_value() == "tableview"
        original_sites = page.evaluate("card.data.selected")
        assert picker.locator("option").count() == 221
        assert page.evaluate("""()=>Object.keys(card.data.sites).every(k=>
            document.getElementById("hd-"+k))""")
        assert activity.locator("option").count() == 13
        for sport in activity.locator("option").evaluate_all("os=>os.map(o=>o.value)"):
            activity.select_option(sport)
            assert dashboard.locator("bwza-action").get_attribute("data-sport") == sport
            assert dashboard.locator(".activityBrowse .packList").inner_text()
            assert dashboard.locator(".activityHour").count() == 0
        for key in ("kzn-margate", "tableview"):
            picker.select_option(key)
            assert page.evaluate("card.tab") == "activities"
            dashboard.locator('nav [data-a="tab:guide"]').click()
            dashboard.locator('.guideBanner [data-a="tab:activities"]').click()
            assert picker.input_value() == key
            assert dashboard.locator(".panorama").get_attribute("data-art") == key
            assert page.evaluate("card.el.scrollWidth<=card.el.clientWidth+1")
        dashboard.locator('[data-a="za:confirm"]').click()
        picker.select_option("kzn-margate")
        assert dashboard.locator(".zaConfirm").count() == 0
        assert page.evaluate("card.data.selected") == original_sites
        picker.select_option("big-bay")
        assert dashboard.locator(".activityHour").count() == 1
        picker.select_option("tableview")
        dashboard.locator('[data-a="za:confirm"]').click()
        dashboard.locator('[data-a="za:save"]').click()
        assert page.evaluate("card.data.selected") == [*original_sites, "tableview"]
        assert dashboard.locator(".activityHour").count() == 1
        picker.select_option("kzn-margate")
        assert "16 forecast slots" in dashboard.locator(".forecastInvite").inner_text()
        assert not errors
        browser.close()
