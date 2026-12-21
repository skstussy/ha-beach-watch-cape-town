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
        p.goto(file.as_uri(), timeout=30000)
        p.evaluate("card.setConfig({})")

        def click(action):
            p.locator(f'button[data-a="{action}"]').first.click()

        for width in (720, 375, 310):
            p.set_viewport_size({"width": width, "height": 900})
            for view in ("coast", "tides", "guide", "atlas", "best", "cams"):
                click("tab:" + view)
                assert p.locator("ha-card").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        assert p.locator(".strip[href]").count() == 13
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
        assert p.locator("form input[name=events],form input[name=beaches]").count() == 19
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
        p.evaluate(
            """()=>{card.data.demo=mock.demo=true;card.data.now=mock.now="2026-12-17T21:00:00+02:00"}"""
        )
        click("tab:best")
        click("compare:quick")
        assert "Best beach tomorrow" in p.locator("main").inner_text()
        p.evaluate("""()=>{card.setConfig({sea_min:26})}""")
        click("tab:best")
        click("compare:quick")
        assert p.locator(".rank.first").count() == 0
        click("tab:guide")
        p.locator(".picker select").select_option("fish-hoek-beach")
        flags = p.locator("details").filter(has_text="Shark Spotters")
        flags.locator("summary").click()
        assert "Full award" in p.locator("main").inner_text()
        assert "07:00" in flags.inner_text()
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
            == 16
        )
        click("tab:best")
        click("compare:quick")
        assert p.locator(".rank.first").count() == 0
        assert not errors
        b.close()


def test_today_sast_and_missing_feeds(tmp_path):
    from tools.preview import review_preview

    file = tmp_path / "review.html"
    file.write_text(review_preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(viewport={"width": 375, "height": 880}, timezone_id="America/New_York")
        p.set_default_timeout(5000)
        errors = []
        external = []
        p.on("pageerror", lambda error: errors.append(str(error)))
        p.route("https://**/*", lambda route: (external.append(route.request.url), route.abort()))
        p.goto(file.as_uri(), timeout=30000)
        hero = p.locator(".hero")
        assert hero.get_attribute("data-light") == "day"
        assert p.locator(".trend").count() == 4
        assert "High in 2h 30m" in p.locator(".grid").inner_text()
        day_icon = hero.locator(".line path").get_attribute("d")
        p.get_by_label("Previous favourite").click()
        assert "Port Nolloth" in hero.inner_text()
        p.get_by_label("Next favourite").click()
        assert "Big Bay" in hero.inner_text()
        p.get_by_role("button", name="Night", exact=True).click()
        assert hero.get_attribute("data-light") == "night"
        assert hero.locator(".line path").get_attribute("d") != day_icon
        assert p.locator(".trend").count() == 4
        p.get_by_role("button", name="Overcast night").click()
        assert "Overcast" in hero.inner_text()
        assert not hero.locator('circle[r="33"]').count()
        assert "High in 53m" in p.locator(".grid").inner_text()
        p.locator(".grid button").first.click()
        assert "00:30" in p.locator(".turns .upNext").inner_text()
        assert p.locator(".turn").count() == p.locator(".turns div").count()
        p.get_by_role("button", name="Day", exact=True).click()
        for stamp, expected in [
            ("05:27", "night"),
            ("05:28", "day"),
            ("19:53", "day"),
            ("19:54", "night"),
        ]:
            p.evaluate("""t=>{mock.now='2026-12-17T'+t+':00+02:00';card.draw()}""", stamp)
            assert hero.get_attribute("data-light") == expected
        for width in (310, 375, 610, 720, 1030):
            p.set_viewport_size({"width": width, "height": 900})
            assert p.evaluate("""()=>mock.selected.every(k=>{
                card.choose(k)
                const root=card.shadowRoot;
                const labels=root.querySelectorAll('.columnLabels span');
                const row=root.querySelector('.compare.row');
                return [...root.querySelectorAll('nav button,.grid button,ha-card')].every(e=>e.scrollWidth<=e.clientWidth+1)
                && [...labels].every((e,i)=>Math.abs(e.getBoundingClientRect().right-row.children[i].getBoundingClientRect().right)<2);
            })""")
        p.evaluate(
            """()=>{mock.air[card.slug].hours['2026-12-18T03:00'].uv_index=null;card.draw()}"""
        )
        assert p.locator(".trend").count() == 3
        p.evaluate("""()=>{mock.air=null;mock.marine=null;mock.snap={};card.draw()}""")
        assert hero.get_attribute("data-light") == "unknown"
        assert "Forecast unavailable" in hero.inner_text()
        assert not p.locator(".trend,.sunline").count()
        assert "NaN" not in p.locator("ha-card").inner_text()
        assert not errors and not external
        browser.close()


def test_local_minute_clock(tmp_path):
    """Exercise a live card on a non-SA client without new HA or provider reads."""
    from datetime import datetime

    from tools.preview import demo

    data = demo()
    data["demo"] = False
    data["now"] = "2026-12-17T05:17:00+02:00"
    data["air"]["tableview"]["sun"]["2026-12-17"] = [
        "2026-12-17T05:30",
        "2026-12-17T19:54",
    ]
    data["marine"]["tableview"]["turns"] = [
        {"time": "2026-12-17T09:20", "kind": "High", "level": 0.18},
        {"time": "2026-12-17T16:00", "kind": "Low", "level": -0.60},
        {"time": "2026-12-18T00:30", "kind": "High", "level": 0.30},
    ]
    file = tmp_path / "live.html"
    file.write_text(
        render(data).replace('tab:"activities",start:"big-bay"', 'tab:"coast",start:"tableview"'),
        encoding="utf8",
    )
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(timezone_id="America/New_York")
        p.set_default_timeout(5000)
        errors, requests = [], []
        p.on("pageerror", lambda error: errors.append(str(error)))
        p.route(
            "**/*",
            lambda route: (
                route.continue_()
                if route.request.url.startswith("file:")
                else (requests.append(route.request.url), route.abort())
            ),
        )

        p.clock.install(time=datetime.fromisoformat("2026-12-17T05:28:00+02:00"))
        p.clock.pause_at(datetime.fromisoformat("2026-12-17T05:29:43+02:00"))
        p.goto(file.as_uri(), timeout=30000)
        p.evaluate("""()=>{
            window.reads=0;
            card.h.callWS=async()=>{reads++;return mock};
            window.picker=card.el.querySelector(".picker select");
        }""")
        hero = p.locator(".hero")
        tide = p.locator('[data-a="turn"]')

        def check(at, light, view):
            assert hero.locator("time").text_content() == at
            assert hero.get_attribute("data-light") == light
            assert view in tide.inner_text()

        check("05:29", "night", "High in 3h 51m")
        night_icon = hero.locator(".line path").get_attribute("d")
        p.clock.run_for(16999)
        check("05:29", "night", "High in 3h 51m")
        p.clock.run_for(1)
        check("05:30", "day", "High in 3h 50m")
        assert hero.locator(".line path").get_attribute("d") != night_icon
        assert p.evaluate('picker === card.el.querySelector(".picker select")')
        p.clock.fast_forward("01:49:00")
        check("07:19", "day", "High in 2h 1m")
        p.clock.run_for(60000)
        check("07:20", "day", "High in 2h")
        p.clock.run_for(60000)
        check("07:21", "day", "High in 1h 59m")
        p.evaluate("""()=>{card.click("dialog:bell"); const input=card.el.querySelector('input[name=beaches]');
            input.checked=false; window.pendingInput=input}""")
        p.clock.fast_forward("01:59:00")
        check("09:20", "day", "Low in 6h 40m")
        assert "falling" in tide.inner_text()
        assert p.evaluate("pendingInput.isConnected && !pendingInput.checked")
        p.evaluate('card.click("close");card.click("turn")')
        assert "16:00" in p.locator(".upNext").inner_text()
        assert "Falling" in p.locator(".rolling .capsule").inner_text()
        assert "09:20" in p.locator(".rolling .capsule").inner_text()
        p.clock.fast_forward("06:40:00")
        assert "Rising" in p.locator(".rolling .capsule").inner_text()
        assert "00:30" in p.locator(".tideBoxes").inner_text()
        assert not p.locator(".upNext").count()
        p.evaluate('card.setConfig({start:"tableview",compact:true})')
        p.clock.fast_forward("03:53:00")
        check("19:53", "day", "High in 4h 37m")
        p.clock.run_for(60000)
        check("19:54", "night", "High in 4h 36m")
        assert hero.locator(".line path").get_attribute("d") == night_icon
        p.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});
            document.dispatchEvent(new Event("visibilitychange"))}""")
        assert p.evaluate("card.minuteTimer === undefined")
        p.clock.fast_forward("04:06:00")
        p.evaluate(
            """()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))}"""
        )
        check("00:00", "night", "High in 30m")
        assert "05:28" in hero.inner_text()
        p.clock.fast_forward("30:00")
        check("00:30", "night", "No turn data")
        p.evaluate("card.remove();window.dispatchEvent(new Event('pageshow'))")
        assert p.evaluate("card.minuteTimer === undefined && reads===0")
        assert not errors and not requests
        browser.close()


def test_local_shore_fetch():
    """HA serves one local geometry file lazily. Exercise every directory entry."""
    from tools.preview import WEB

    html = render()
    start = html.index("const embeddedShore = ")
    html = html[:start] + "const embeddedShore = null;" + html[html.index("const maps =", start) :]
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
        # Playwright transfers the entire embedded demo through route.fulfill.
        # Allow its normal navigation budget while keeping the shorter UI waits.
        page.goto("https://home.test/", timeout=30_000)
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
