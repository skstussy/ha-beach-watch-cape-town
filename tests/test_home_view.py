"""Account layout, companion card gallery and alert scheduling."""

from datetime import datetime

from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town.outlook import notifications, valid_plan
from tools.activity_preview import tour_data
from tools.preview import render


def test_weekend_clock():
    plan = dict(daily="07:00", rest_day="09:00", grouped=True, important=True)
    assert valid_plan(plan)
    assert not valid_plan(dict(plan, rest_day="26:30"))
    assert not valid_plan(dict(plan, grouped="on"))
    data = tour_data()
    pref = dict(plan=plan, beaches=data["selected"])

    def due(hour):
        now = datetime.fromisoformat(f"2026-12-19T{hour}:00:00+02:00")
        return notifications(data, pref, now, (-33.92, 18.42))

    assert not due("07")
    assert due("09")[0][0] == "Daily outlook"
    assert not due("09")


def test_personal_dashboard(tmp_path):
    data = tour_data()
    data["book"]["trips"] = [
        dict(
            id="review",
            site="big-bay",
            day="2026-12-17",
            sport="kite",
            start=960,
            end=1050,
            travel=30,
            score=87,
            initial=87,
            alerts=[],
            pack=[dict(text="Water", done=False)],
        )
    ]
    path = tmp_path / "today.html"
    path.write_text(render(data), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport=dict(width=375, height=850))
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(path.as_uri(), timeout=60000)
        page.locator(".scenePanel").first.wait_for()

        def click(action):
            page.evaluate("a=>card.click(a)", action)

        click("tab:coast")
        assert page.evaluate(
            "card.zaFeature(card.data.sites['za-humewood'],'za-humewood','access')"
        )
        click("dialog:arrange")
        page.locator('[name="layout"][value="Compact"]').check()
        page.locator('[name="pins"]').first.check()
        page.locator('[name="sports"][value="surf"]').check()
        click("saveToday")
        assert page.evaluate("card.homeMode") == "Compact"
        assert page.evaluate("card.interests") == ["surf"]
        assert page.locator(".pinRail button").count() == 2
        click("dialog:gallery")
        assert page.locator(".tryCard option").count() == 17
        for variant in ("now", "compare", "departure"):
            page.locator(".tryCard").select_option(variant)
            assert page.locator(".tryHere .shorePanel").count() == 1
            if variant == "compare":
                page.locator(".compareActivity").select_option("run")
                assert page.locator(".compareActivity").input_value() == "run"
            assert (
                "custom:beach-watch-za-" + variant
                in page.locator(".setToday textarea").input_value()
            )
        click("close")
        click("openJourney")
        click("toggleGear:0")
        assert page.evaluate("card.trips[0].pack[0].done")
        with page.expect_download() as download:
            click("offline21")
        copy = download.value.path().read_text("utf8")
        assert "OFFLINE" in copy and "Water" in copy and "<script" not in copy
        click("close")
        click("tab:weatherMap")
        for k in data["selected"][:3]:
            click("wxSite:" + k)
            click("wxPair:" + k)
        assert page.locator(".wxDetails .pairTiles button").count() == 3
        page.evaluate("""()=>{
          const quick=document.createElement("beach-watch-za-now");
          document.body.replaceChildren(quick);
          quick.setConfig({quick_switch:true,start:"big-bay",activity:"run"});
          quick.hass=card.h;
        }""")
        panel = page.locator(".quickSwitch")
        panel.wait_for()
        page.locator(".quickBeach").select_option("camps-bay-central")
        assert page.locator(".quickBeach").input_value() == "camps-bay-central"
        panel.get_by_text("Compare", exact=True).click()
        assert page.locator(".pairTiles button").count() == 3
        page.locator(".compareActivity").select_option("surf")
        panel.get_by_text("Departure", exact=True).click()
        assert page.locator(".shorePanel").count() == 1
        page.locator('.quickLinks [data-a="tab:coast"]').click()
        page.locator('.quickLinks [data-a="compact"]').click()
        assert panel.locator('[aria-pressed="true"]').inner_text() == "Departure"
        panel.get_by_text("Compare", exact=True).click()
        assert page.locator(".compareActivity").input_value() == "surf"
        assert not errors
        browser.close()
