"""Trip discovery and the illustrated sample dashboard."""

from datetime import date

from playwright.sync_api import sync_playwright

from tools.preview import review_preview


def test_discovery(tmp_path):
    file = tmp_path / "preview.html"
    file.write_text(review_preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(offline=True, viewport=dict(width=1040, height=950))
        p.set_default_timeout(10000)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.goto(file.as_uri(), timeout=30000)
        p.locator(".hero").wait_for()

        def click(action):
            p.locator(f'[data-a="{action}"]').first.click()

        def tour(name):
            p.locator(f'[data-tour="{name}"]').click()

        original = p.evaluate("mock.selected")
        tour("family")
        assert p.locator(".zaGallery button").count() == 57
        assert p.evaluate("""()=>Object.entries(mock.sites).every(([k,s])=>
          card.zaIncludes(s,k)===["parking","wc","guard"].every(f=>card.zaFeature(s,k,f)))""")
        click("za:more")
        click("za:feature/access")
        assert 0 < p.locator(".zaGallery button").count() < 57
        click("za:rank")
        assert p.locator(".tripRank .sport").input_value() == "family"
        assert p.locator(".tripResult").count() < len(original)
        tour("compare")
        assert p.locator(".tripCards article").count() == 3
        assert (
            "Guide & activities · No forecast" in p.locator(".tripCards article").last.inner_text()
        )
        click("za:saveMine/boulders-beach")
        click("za:remove/boulders-beach")
        p.locator(".tripAdd").select_option("za-hobie")
        assert "Hobie" in p.locator(".tripCards article").last.inner_text()
        click("za:mine")
        assert p.locator(".zaTop small").first.inner_text().startswith("1 beach ")
        assert p.evaluate("card.slug") == "boulders-beach"
        assert p.evaluate("mock.selected") == original
        for width in (310, 375, 740):
            p.set_viewport_size(dict(width=width, height=880))
            p.wait_for_timeout(150)
            assert p.evaluate("card.el.scrollWidth<=card.el.clientWidth+1")
        tour("guide")
        assert "2026" in p.locator(".visitSources").inner_text()
        assert "Saved" in p.locator(".zaVisit").inner_text()
        tour("today")
        assert "Leave " in p.locator(".tripResult.pick").inner_text()
        assert p.evaluate("""()=>{const r=card.tripMatch("big-bay",0);
            return r.travel===25&&r.best&&r.rank<r.best.score}""")
        click("za:when/1")
        assert "tomorrow" in p.locator(".tripRank").inner_text()
        click("za:when/0")
        p.locator(".tripResult.pick button").first.click()
        p.locator(".sessionHero").wait_for()
        assert p.evaluate("card.tripStart===card.readyAt()")
        for sky in ("mist", "rain", "storm"):
            p.locator(f'[data-scene="{sky}"]').click()
            if sky == "mist":
                p.locator(".seaMist").wait_for()
            else:
                assert p.locator(".shower").get_attribute("data-intensity") == (
                    "1" if sky == "rain" else "3"
                )
        p.evaluate("card.saveView({artQuality:'Lite'});card.draw()")
        assert p.locator("bwza-surf").get_attribute("data-lite") == "true"
        assert not errors
        browser.close()


def test_new_guide_dates():
    from custom_components.ha_beach_watch_cape_town.const import catalogue

    sites = catalogue()
    entries = [v for s in sites.values() for v in s.get("visitor", {}).values() if v.get("checked")]
    assert len(entries) >= 18
    assert all(
        date.fromisoformat(v["checked"]) and v["url"].startswith("https://") for v in entries
    )
    assert sites["gr-santos"]["visitor"]["access"]["url"]
    assert "toilets" not in sites["gr-kleinkrantz"]["visitor"]
