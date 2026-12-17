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
        p.evaluate("card.setConfig({})")

        def click(action):
            p.locator(f'button[data-a="{action}"]').first.click()

        for width in (720, 375, 310):
            p.set_viewport_size({"width": width, "height": 900})
            for view in ("coast", "tides", "guide", "atlas", "best", "cams"):
                click("tab:" + view)
                assert p.locator("ha-card").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        assert p.locator(".strip[href]").count() == 11
        click("tab:atlas")
        assert p.locator(".sea g[stroke-linejoin] path").count() > 0
        assert p.locator(".mapInfo").get_by_text("Tableview").count() == 1

        def sat():
            return p.locator(".mapInfo .satellite").get_attribute("href")

        assert "zoom=18&basemap=satellite" in sat() and "-33.82303%2C18.4761" in sat()
        p.locator(".facility button").first.click()
        assert "-33.82731%2C18.47976" in sat()
        click("layer:wc")
        assert not p.locator(".facility").count() and "18.4761" in sat()
        click("zoom:reset")
        click("zoom:coast")
        assert p.locator("svg image").count() == 1
        click("layer:all")
        p.locator(".sea g[role=button]").first.press("Enter")
        assert p.locator("button.row").count() > 1
        p.locator("button.row").last.click()
        assert p.locator(".mapInfo .satellite").count() == 1
        click("zoom:in")
        click("zoom:reset")
        p.locator(".picker select").select_option("muizenberg-surfers-corner")
        assert "Muizenberg" in p.locator(".mapInfo").inner_text()
        assert p.locator(".sea g[stroke-linejoin] path").count()
        assert p.locator('[data-a="layer:wc"]').get_attribute("aria-pressed") == "false"
        p.locator(".picker select").select_option("tableview")
        click("tab:best")
        click("compare:quick")
        assert p.locator(".rank.first").count() == 1
        assert "Review City notice" in p.locator(".rank").first.locator("xpath=..").inner_text()
        click("mode:warm")
        click("next")
        click("dialog:bell")
        assert p.locator("form input").count() == 16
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
        click("compare:quick")
        assert "Best beach tomorrow" in p.locator("main").inner_text()
        p.evaluate("""()=>{card.setConfig({sea_min:26})}""")
        click("tab:best")
        click("compare:quick")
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
            == 10
        )
        click("tab:best")
        click("compare:quick")
        assert p.locator(".rank.first").count() == 0
        assert not errors
        b.close()


def test_local_shore_fetch():
    """HA serves one local geometry file lazily. Exercise every directory entry."""
    from tools.preview import WEB

    html = render()
    start = html.index("const embeddedShore = ")
    html = (
        html[:start] + "const embeddedShore = null;" + html[html.index("let gardenMap =", start) :]
    )
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport=dict(width=720, height=960))
        page.set_default_timeout(5500)
        requests = []
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))

        def respond(route):
            url = route.request.url
            if url == "https://home.test/":
                route.fulfill(content_type="text/html; charset=utf-8", body=html)
            else:
                requests.append(url)
                if "/ha_beach_watch_cape_town/shore.json" in url:
                    route.fulfill(path=WEB / "shore.json", content_type="application/json")
                else:
                    route.abort()

        page.route("**/*", respond)
        page.goto("https://home.test/")
        assert not requests
        page.locator('nav button[data-a="tab:atlas"]').click()
        page.locator(".sea .road").first.wait_for()
        result = page.evaluate("""()=>{
            const keys=Object.keys(mock.sites)
            return keys.filter(k=>{
              card.choose(k)
              const site=mock.sites[k], root=card.shadowRoot
              const url=new URL(root.querySelector(".satellite").href)
              return url.searchParams.get("center")!==site.lat+","+site.lon||
                !root.querySelector(".sea .centreDot")||
                !root.querySelector(".sea a[href*='openstreetmap']")||
                root.querySelectorAll(".facility").length!==site.wc.length
            })
        }""")
        assert result == []
        assert len(requests) == 1
        assert not errors
        browser.close()
