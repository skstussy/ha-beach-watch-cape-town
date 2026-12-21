"""Exercise the v2 controls against the same local forecast snapshot as HA."""

from playwright.sync_api import sync_playwright

from tools.activity_preview import tour_data
from tools.preview import render


def test_beach_week_and_weather(tmp_path):
    path = tmp_path / "forecast.html"
    path.write_text(render(tour_data()), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport=dict(width=375, height=960))
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(path.as_uri(), timeout=60000)
        page.locator(".scenePanel").first.wait_for()
        page.evaluate(
            """()=>{card.click("tab:coast");card.look.interests=["kite","swim"];card.draw()}"""
        )
        assert page.locator(".hNav button").count() == 5
        assert page.locator(".hHours button").count() == 12
        assert page.evaluate(
            """()=>card.el.querySelector('.hBrief').offsetTop<card.el.querySelector('.grid').offsetTop"""
        )
        assert page.evaluate("""()=>["hero","week","weather","briefing"].every(type=>{
            const ctor=customElements.get("beach-watch-za-"+type);
            return ctor&&ctor.getConfigElement() instanceof HTMLElement;
        })""")
        assert page.evaluate("""()=>{
          const k=card.slug;card.c.start=k;card.c.travel_sensor="sensor.travel";
          const s=card.h.states["sensor.travel"]={state:"28.5",attributes:{unit_of_measurement:"min"}};
          if(card.travelFor(k)!==29)return false;
          s.state="unavailable";return card.routeMinutes(k)==null;
        }""")
        page.locator('[data-a="hPeriod:weekend"]').click()
        assert page.evaluate(
            """()=>card.hPicks.length>0&&card.hPicks.every(p=>[0,6].includes(new Date(p.day+"T00:00Z").getUTCDay()))"""
        )
        page.locator('nav [data-a="tab:week"]').click()
        assert page.locator(".hDay").count() == 7
        page.evaluate("""()=>{card.click("hGroup:swim");card.click("hGroup:family")}""")
        assert page.evaluate("""()=>card.hPicks.length>0&&card.hPicks.every(p=>
           ["swim","family"].every(id=>card.computePlan(card.ruleFor(p.k,id),p.k,p.day,
            card.readyAt(p.k,card.prepMinutes)).windows.some(w=>w.start<=p.w.start&&w.end>=p.w.end)))""")
        page.locator(".hPick").first.click()
        assert page.evaluate("card.tab==='activities'&&!!card.activityPlan().best")
        page.locator('nav [data-a="tab:weatherMap"]').click()
        for layer in ("wind", "waves", "rain", "clouds", "sea", "fit"):
            page.locator(f'[data-a="wxLayer:{layer}"]').click()
            assert page.evaluate("card.el.scrollWidth<=card.el.clientWidth+1")
        page.locator('[aria-label="Forecast hour"]').press("End")
        assert page.evaluate("card.wxOffset") == 47
        page.locator('[data-a="wxZoom"]').click()
        assert page.evaluate("card.wxZoom")
        page.locator('[data-a="wxPlay"]').click()
        page.wait_for_function("card.wxOffset===0", timeout=5500)
        page.evaluate("card.click('tab:mine')")
        assert page.evaluate("!card.wxTimer")
        page.locator(".hShelf button").first.click()
        page.locator(".hDestination").wait_for()
        page.evaluate("card.click('openFinder')")
        for preset in (
            "near",
            "sunset",
            "wind",
            "sea",
            "dog",
            "flag",
            "access",
            "weekend",
            "family",
            "surf",
        ):
            page.locator(f'[data-a="preset:{preset}"]').click()
            assert page.evaluate("card.findQuery.preset") == preset
        page.evaluate("card.click('close');card.click('tab:weatherMap')")
        page.emulate_media(reduced_motion="reduce")
        page.evaluate("card.draw()")
        assert not page.locator(".wxChart animateTransform").count()
        assert not errors
        browser.close()
