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
            for view in ("coast", "tides", "guide", "cams"):
                click("tab:" + view)
                assert p.locator("ha-card").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        assert p.locator(".strip[href]").count() == 9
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
            """()=>{mock.alerts=null;mock.marine=null;mock.snap={};card.setConfig({knots:true,compact:true})}"""
        )
        assert "unavailable" in p.locator("main").inner_text()
        click("tab:coast")
        click("tab:tides")
        assert "Sea level unavailable" in p.locator("main").inner_text()
        assert (
            p.evaluate(
                """()=>{const e=card.constructor.getConfigElement();e.setConfig({});e.hass=card.h;return e.querySelector("ha-form").schema.length}"""
            )
            == 5
        )
        assert not errors
        b.close()
