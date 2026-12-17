from playwright.sync_api import sync_playwright

from tools.preview import render


def test_visual_card(tmp_path):
    file = tmp_path / "demo.html"
    file.write_text(render(), encoding="utf8")
    errors = []
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        p = b.new_page()
        p.set_default_timeout(3500)
        p.on("pageerror", lambda err: errors.append(str(err)))
        p.goto(file.as_uri())

        def click(action):
            p.locator(f'button[data-a="{action}"]').first.click()

        for width in (720, 375, 310):
            p.set_viewport_size({"width": width, "height": 900})
            for view in ("coast", "tides", "guide", "atlas", "best", "cams"):
                click("tab:" + view)
                assert p.locator("ha-card").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        assert p.locator(".strip[href]").count() == 9
        click("tab:atlas")
        assert p.locator("svg image").count() == 1
        click("layer:wc")
        click("layer:all")
        click("zoom:in")
        p.locator(".sea g").first.press("Enter")
        assert p.locator("button.row,a.row").count() > 0
        click("zoom:reset")
        click("tab:best")
        assert p.locator(".rank.first").count() == 1
        assert "Review City notice" in p.locator(".rank").first.locator("xpath=..").inner_text()
        click("mode:warm")
        click("next")
        click("dialog:bell")
        assert p.locator("form input").count() == 14
        click("push:test")
        assert "Preview" in p.locator("output").inner_text()
        click("close")
        p.evaluate(
            """()=>{mock.demo=false;card.h.callWS=async m=>{window.sent=m;return {...mock,phone:m.action==="off"?null:m.phone,watched:m.beaches,events:m.events}}}"""
        )
        click("dialog:bell")
        click("push:save")
        assert p.evaluate("sent.beaches") == ["tableview"]
        assert "Alerts saved" in p.locator("output").inner_text()
        click("push:off")
        assert p.evaluate("sent.action") == "off"
        click("close")
        p.evaluate("""()=>{card.data.now=mock.now="2026-12-17T21:00:00+02:00"}""")
        click("tab:best")
        assert "Best beach tomorrow" in p.locator("main").inner_text()
        p.evaluate("""()=>{card.setConfig({sea_min:26})}""")
        click("tab:best")
        assert p.locator(".rank.first").count() == 0
        click("tab:guide")
        p.locator(".picker select").select_option("fish-hoek-beach")
        p.locator("summary").click()
        assert "Full award" in p.locator("main").inner_text()
        assert "07:00" in p.locator("details").inner_text()
        click("tab:tides")
        click("day:2")
        assert p.locator("tbody tr").count() == 24
        assert p.locator(".turns div").count() >= 3
        click("dialog:sos")
        assert p.locator("dialog a[href^='tel:']").count() == 4
        click("close")
        click("dialog:feeds")
        assert "Open-Meteo" in p.locator("dialog").inner_text()
        click("close")
        p.locator("select").select_option("llandudno")
        assert "Llandudno" in p.locator("main").inner_text()
        assert p.locator("main a[href*='google.com']").count() >= 2
        click("tab:coast")
        click("site:big-bay")
        assert "Big Bay" in p.locator(".hero").inner_text()
        p.evaluate(
            """()=>{card.data.alerts=null;card.data.marine=null;card.data.snap={};card.setConfig({knots:true,compact:true})}"""
        )
        assert "unavailable" in p.locator("main").inner_text()
        click("tab:coast")
        click("tab:tides")
        assert "Sea level unavailable" in p.locator("main").inner_text()
        assert (
            p.evaluate(
                """()=>{const e=card.constructor.getConfigElement();e.setConfig({});e.hass=card.h;return e.querySelector("ha-form").schema.length}"""
            )
            == 8
        )
        click("tab:best")
        assert p.locator(".rank.first").count() == 0
        assert not errors
        b.close()
