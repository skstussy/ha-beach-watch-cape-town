"""Exercise the actual split modules with only HA-local assets and simulated forecasts."""

from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town.model import notices
from tools.preview import WEB, demo


def test_activity_planner():
    sample = demo(kzn=True)
    assert len(sample["sites"]) == 221
    assert sum((s.get("region") == "Garden Route") for s in sample["sites"].values()) == 32
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(viewport=dict(width=375, height=900))
        p.set_default_timeout(5500)
        errors = []
        fetched = []
        p.on("pageerror", lambda e: errors.append(str(e)))

        def respond(route):
            url = urlsplit(route.request.url)
            if url.hostname != "home.test":
                errors.append(url.hostname)
                return route.abort()
            if url.path == "/":
                return route.fulfill(
                    content_type="text/html",
                    body="""<beach-watch-cape-town></beach-watch-cape-town><script type="module" src="/ha_beach_watch_cape_town/beach-watch.js?v=2.4.0"></script>""",
                )
            asset = url.path.split("/")[-1]
            fetched.append(asset)
            return route.fulfill(path=WEB / "hd" / asset if "/hd/" in url.path else WEB / asset)

        p.route("**/*", respond)
        p.goto("https://home.test/")
        p.evaluate(
            """mock=>{
        window.card=document.querySelector("beach-watch-cape-town")
        window.mock=mock
        card.setConfig({tab:"activities",start:"big-bay"})
        window.calls=0
        card.hass={user:{id:"guest"},config:{latitude:-33.92,longitude:18.42},states:{demo:{attributes:{beach_watch_cape_town:true}}},callWS:async()=>{calls++;return mock}}
        }""",
            sample,
        )

        def click(action):
            p.locator(f'button[data-a="{action}"]').first.click()

        p.locator(".sessionHero").wait_for()
        assert "activities.js" in fetched
        assert p.locator("header strong").inner_text() == "Beach Watch ZA"
        assert p.locator(".week button").count() == 7
        assert p.locator(".window").count() == 1
        assert p.locator(".windBars button").count() == 12
        assert p.locator(".sport option").count() == 13
        # Run the actual City parser output through the browser planner.
        page = (
            '<span class="alerts-page__count">1</span><article class="alert-card">'
            '<h3 class="alert-card__title">Local notice</h3>'
            '<a href="/strand-pipe-surfing/"></a></article>'
        )
        alerts = notices(page, sample["sites"])
        check = """data=>{
            const old=card.data;
            card.data=data;
            const reasons=["big-bay","strand-lifesaving-club","gr-wilderness"].map(
                k=>card.personalPlan(k,"run",card.now.slice(0,10)).reason
            );
            card.data=old;
            return reasons;
        }"""
        review = "Review City notice"
        assert p.evaluate(check, dict(demo(), alerts=alerts)) == ["", review, ""]
        mixed = notices(
            page.replace("</article>", '<a href="/unknown/"></a></article>'), sample["sites"]
        )
        assert p.evaluate(check, dict(demo(), alerts=mixed)) == [review, review, ""]
        click("sessionDay:6")
        click("slot:14")
        assert "23 Dec" in p.locator(".sessionTitle").inner_text()
        assert "14:00" in p.locator(".sessionTitle").inner_text()
        click("sessionDay:0")
        click("dialog:prefs")
        p.locator("[name=level]").select_option("beginner")
        assert p.locator("[name=high]").input_value() == "18"
        p.locator("[name=low]").fill("25")
        click("savePrefs")
        assert "range order" in p.locator("output").inner_text()
        p.locator("[name=low]").fill("12")
        p.locator("[name=days]").select_option("weekend")
        click("savePrefs")
        assert "Outside selected days" in p.locator(".caveat").inner_text()
        assert p.evaluate("()=>{card.readPrefs();return card.prefs.days}") == "weekend"
        click("dialog:prefs")
        click("resetPrefs")
        assert p.locator(".window").count() == 1
        click("tab:best")
        assert p.locator(".rank").count() == 8
        click("pickSession:gr-wilderness")
        assert "Weather only" in p.locator(".caveat").inner_text()
        assert p.locator(".feeds").inner_text() == "2/2"
        assert p.locator(".window").count() == 1
        click("dialog:feeds")
        assert "Cape Town" not in p.locator("dialog").inner_text()
        click("close")
        click("dialog:sos")
        assert p.locator("dialog a[href^='tel:']").count() == 3
        assert "George Fire and Rescue" in p.locator("dialog a[href='tel:0448016311']").inner_text()
        click("close")
        assert p.evaluate("""()=>{
           const k=card.slug, rows=Object.values(mock.air[k].hours), orig=structuredClone(rows)
           const check=field=>{rows.forEach((r,i)=>Object.assign(r,orig[i],field));return card.plan().reason}
           const reasons=[check({wind_direction_10m:4}),check({wind_direction_10m:184}),check({weather_code:95}),check({wind_gusts_10m:null})]
           check({})
           return reasons
        }""") == [
            "Offshore wind component",
            "Direct onshore wind",
            "Thunderstorms forecast",
            "Incomplete forecast",
        ]
        for angle, phrase in [(184, "Direct onshore wind"), (4, "Offshore wind component")]:
            warnings = p.evaluate(
                """angle=>{
                const a=mock.air[card.slug],orig=structuredClone(a.hours)
                Object.values(a.hours).forEach(r=>r.wind_direction_10m=angle)
                card.draw()
                const message=card.el.querySelector(".caveat").innerText
                a.hours=orig
                return message
            }""",
                angle,
            )
            assert warnings.count(phrase) == 1 and "Excluded from session matches" in warnings
        assert p.evaluate("""()=>{
            const k=card.slug; card.activeSport="swim"
            Object.values(mock.air[k].hours).forEach(r=>Object.assign(r,{wind_speed_10m:12,wind_gusts_10m:18}))
            const w=card.plan().best
            return [w.start,w.end]
        }""") == [570, 1140]
        for width in (310, 720, 1030):
            p.set_viewport_size(dict(width=width, height=890))
            assert (
                p.evaluate("""()=>{
                const opts=Array.from(card.el.querySelector(".sport").options,o=>o.value)
                return opts.filter(id=>{
                   card.activeSport=id;card.draw()
                   return card.el.scrollWidth>card.el.clientWidth+1||/NaN|undefined/.test(card.el.innerText)
                })
            }""")
                == []
            )
        click("tab:atlas")
        assert p.evaluate("card.slug") == "gr-wilderness"
        p.locator(".sea g[stroke-linejoin] path").first.wait_for(state="attached")
        assert fetched.count("garden.json") == 1 and "shore.json" not in fetched
        click("zoom:coast")
        assert p.locator(".layers button").count() == 4
        assert not p.locator('main a[href*="beachalerts.capetown.gov.za"]').count()
        # The HA host can be inline. Use the actual card width for SVG hit boxes.
        p.evaluate("card.style.display='inline'")

        def check_map(total):
            p.wait_for_function(
                """total=>{
              const el=card.el,svg=el.querySelector(".sea>svg")
              return svg && Math.abs(svg.viewBox.baseVal.width-svg.clientWidth)<4 &&
                el.querySelectorAll(".shoreStop").length===total
            }""",
                arg=total,
            )
            assert p.locator(".overviewCount").inner_text().startswith(f"{total} beach")
            assert p.locator(".sea image").count() == 1
            assert p.evaluate("card.el.scrollWidth <= card.el.clientWidth+1")

        check_map(2)
        assert "Wilderness" in p.locator(".shoreRail").inner_text()
        assert "Hartenbos" in p.locator(".shoreRail").inner_text()
        assert p.locator(".sea .centreDot").count() == 2
        assert "WC" not in p.locator(".overviewCount").inner_text()
        click("layer:all")
        check_map(32)
        click("layer:wc")
        assert "28 WC" in p.locator(".overviewCount").inner_text()
        click("layer:wc")
        click("layer:all")
        check_map(2)
        click("layer:fav")
        check_map(1)
        click("layer:fav")
        for width in (310, 375, 720, 1030):
            p.set_viewport_size({"width": width, "height": 920})
            check_map(2)
            assert p.locator(".sea").bounding_box()["height"] < 360
        click("locate:gr-hartenbos")
        assert "Hartenbos" in p.locator(".mapInfo").inner_text()
        click("zoom:coast")
        check_map(2)
        click("zoom:in")
        assert p.locator(".sea .relief").count() == 1
        click("zoom:reset")
        assert p.locator(".sea .relief").count() == 0
        assert "garden-relief.webp" in fetched
        p.locator(".picker select").select_option("kzn-umdloti")
        p.locator(".sea g[stroke-linejoin] path").first.wait_for(state="attached")
        assert fetched.count("kzn.json") == 1
        assert "KWAZULU-NATAL" in p.locator("header").inner_text()
        click("zoom:coast")
        check_map(2)
        assert "North → South" in p.locator(".overviewCount").inner_text()
        click("layer:all")
        for width in (310, 375, 720, 1030):
            p.set_viewport_size({"width": width, "height": 900})
            check_map(46)
            assert p.locator(".shoreStop").first.get_attribute("data-a") == "locate:kzn-zinkwazi"
            assert p.locator(".shoreStop").last.get_attribute("data-a") == "locate:kzn-edward"
        assert "kzn-relief.webp" in fetched
        click("layer:wc")
        assert "WC" in p.locator(".overviewCount").inner_text()
        click("locate:kzn-margate")
        assert "Margate" in p.locator(".mapInfo").inner_text()
        p.locator(".picker select").select_option("kzn-umdloti")
        click("tab:guide")
        assert p.locator('main a[href^="https://beachwater.durban.gov.za/"]').count()
        click("tab:activities")
        p.locator(".sport").select_option("kite")
        assert "Weather only" in p.locator(".caveat").inner_text()
        assert p.locator(".window").count() == 1
        click("tab:cams")
        assert p.locator('a[href^="https://durbancoastlive.com/"]').count()
        click("tab:atlas")
        for slug, total in [
            ("za-nolloth", 5),
            ("za-langebaan", 7),
            ("za-grotto", 15),
            ("za-hobie", 40),
            ("za-vidal", 15),
        ]:
            p.locator(".picker select").select_option(slug)
            p.locator(".sea g[stroke-linejoin] path").first.wait_for(state="attached")
            beach = sample["sites"][slug]
            assert (
                p.locator(".sea > svg").get_attribute("aria-label") == "Map around " + beach["name"]
            )
            click("zoom:coast")
            label = beach["region"] + " beach map"
            assert p.get_by_role("group", name=label, exact=True).count() == 1
            if slug == "za-langebaan":
                assert label == "West Coast beach map"
            for width in (310, 720, 1030):
                p.set_viewport_size({"width": width, "height": 900})
                check_map(total)
            assert not p.locator('main a[href*="beachalerts.capetown.gov.za"]').count()
        assert fetched.count("national.json") == 1
        p.locator(".picker select").select_option("tableview")
        p.locator(".sea g[stroke-linejoin] path").first.wait_for(state="attached")
        assert fetched.count("shore.json") == 1
        click("tab:activities")
        assert "Marker buoy" in p.locator(".caveat").inner_text()
        assert not p.locator(".window").count()
        p.evaluate("card.saveView({artQuality:'Lite'});card.draw()")
        click("tab:coast")
        fetched.clear()
        click("tab:guide")
        p.locator(".picker select").select_option("za-hobie")
        assert p.locator(".guideBanner .landscape img").count() == 0
        assert "za-hobie.webp" not in fetched
        click("dialog:art")
        p.locator(".artStage img").evaluate("e=>e.decode()")
        assert fetched.count("za-hobie.webp") == 1
        click("close")
        p.locator(".picker select").select_option("tableview")
        click("tab:activities")
        p.evaluate("""()=>{mock.air=null;mock.marine=null;card.draw()}""")
        assert "Forecast unavailable" in p.locator(".caveat").inner_text()
        assert p.evaluate("calls") == 1
        assert not errors
        browser.close()
