"""Exercise the dashboard palette, browser preferences and bundled art offline."""

from playwright.sync_api import sync_playwright

from tools.preview import WEB, review_preview


def test_appearance(tmp_path):
    file = tmp_path / "appearance.html"
    file.write_text(review_preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 375, "height": 860})
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(file.as_uri(), timeout=30000)
        card = page.locator("ha-card")
        scene = page.locator(".panorama")
        scene.wait_for()

        def click(key):
            page.locator(f'[data-a="{key}"]').first.click()

        def background():
            return card.evaluate("e=>getComputedStyle(e).backgroundColor")

        assert card.get_attribute("data-theme") == "ha"
        default = background()
        page.click("#sampleTheme")
        assert background() == "rgb(25, 21, 37)" and default != background()
        assert card.evaluate("e=>getComputedStyle(e).colorScheme") == "dark"
        click("dialog:custom")
        theme = page.locator("[data-style=theme]")
        assert theme.input_value() == "Home Assistant"
        theme.select_option("Midnight")
        midnight = background()
        assert card.get_attribute("data-theme") == "midnight"
        click("close")
        page.click("#sampleTheme")
        assert background() == midnight
        page.reload()
        scene.wait_for()
        assert card.get_attribute("data-theme") == "midnight"
        page.evaluate('card.saveView({theme:"Ocean"})')
        page.reload()
        scene.wait_for()
        click("dialog:custom")
        assert theme.input_value() == "Midnight"
        theme.select_option("Home Assistant")
        assert background() == default
        page.locator("[data-style=still]").check()
        click("close")
        assert scene.evaluate("e=>!e.getAnimations({subtree:true}).length")
        click("dialog:custom")
        page.locator("[data-style=still]").uncheck()
        # Auto selects Lite on small runners. Exercise both rendering budgets.
        motion = page.locator("[data-style=motion]")
        motion.select_option("Lite")
        click("close")
        assert card.get_attribute("data-motion") == "Lite"
        assert scene.evaluate("e=>e.getAnimations({subtree:true}).length") >= 1
        click("dialog:custom")
        motion.select_option("Balanced")
        click("close")
        assert card.get_attribute("data-motion") == "Balanced"
        assert scene.evaluate("e=>e.getAnimations({subtree:true}).length") >= 2
        page.emulate_media(reduced_motion="reduce")
        assert scene.evaluate("e=>!e.getAnimations({subtree:true}).length")

        page.get_by_role("button", name="Night", exact=True).click()
        assert scene.locator(".stars").count() == 1
        assert not scene.locator(".gulls").count()
        page.get_by_role("button", name="Rain", exact=True).click()
        assert scene.locator(".shower").count() == 1
        assert not scene.locator(".stars").count()
        assert scene.evaluate("e=>!e.getAnimations({subtree:true}).length")

        click("tab:guide")
        art = page.evaluate("""async () => {
            const sources = new Map();
            for (const [key, site] of Object.entries(mock.sites)) {
                card.slug = key;
                const div = document.createElement("div");
                div.innerHTML = card.guideBanner();
                card.el.append(div);
                const {art} = div.querySelector(".panorama").dataset;
                if (art !== key) throw Error("Regional fallback for " + key);
                const style = getComputedStyle(div.querySelector(".landscape"));
                sources.set(art, [style.backgroundImage,style.backgroundPosition]);
                div.remove();
            }
            // Regional overrides remain available for custom beaches.
            for (const key of Object.keys(beachScenes).filter(k=>!mock.sites[k])) {
                const override = document.createElement("div");
                override.dataset.art = key;
                override.innerHTML = landscape({key});
                card.el.append(override);
                const css = getComputedStyle(override.firstChild);
                sources.set(key,[css.backgroundImage,css.backgroundPosition]);
                override.remove();
            }
            const sheets = new Set([...sources.values()].map(pair=>pair[0]));
            for (const url of sheets) {
                const img = new Image();
                img.src = url.slice(5,-2);
                await img.decode();
                if (img.naturalWidth < 1000) throw Error("Missing regional art");
            }
            return [Object.keys(mock.sites).length, sources.size, sheets.size,
                new Set([...sources.values()].map(pair=>pair.join())).size];
        }""")
        assert art == [221, 229, 58, 229]
        page.locator(".picker select").select_option("muizenberg-surfers-corner")
        assert scene.get_attribute("data-art") == "muizenberg-surfers-corner"
        page.evaluate('card.setConfig({widget:true, start:"big-bay"})')
        assert page.locator(".mini .panorama").get_attribute("data-art") == "big-bay"
        assert not errors
        browser.close()


def test_scenes_and_favourites(tmp_path):
    file = tmp_path / "scenes.html"
    file.write_text(review_preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(
            viewport={"width": 1024, "height": 880}, has_touch=True, offline=True
        )
        page.set_default_timeout(6500)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(file.as_uri(), timeout=30000)
        scene = page.locator(".hero .panorama")
        scene.wait_for()
        for sky in ("sunrise", "sunset", "storm"):
            page.locator(f'[data-scene="{sky}"]').click()
            assert scene.get_attribute("data-sky") == sky
            assert scene.locator(".sheetBolt" if sky == "storm" else ".sunDisc").count() == 1
        assert scene.locator(".shower").count()
        page.locator('[data-scene="waves"]').click()
        surf = scene.locator("bwza-surf")
        assert float(surf.get_attribute("data-swell")) > 3
        page.wait_for_function("card.el.querySelector('bwza-surf').last>0")

        def frame():
            return surf.evaluate("e=>e.canvas.toDataURL()")

        initial = frame()
        page.wait_for_timeout(200)
        assert frame() != initial
        page.emulate_media(reduced_motion="reduce")
        page.wait_for_timeout(160)
        still = frame()
        page.wait_for_timeout(160)
        assert frame() == still

        page.click("#sampleWall")
        assert page.locator("ha-card").get_attribute("data-layout") == "wall"
        for width in (1350, 820, 375, 320):
            page.set_viewport_size({"width": width, "height": 900})
            assert page.locator("ha-card").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        page.click("#sampleWall")
        page.locator(".favouriteRail button").first.press("ArrowRight")
        page.keyboard.press("Enter")
        assert scene.get_attribute("data-art") == "gr-wilderness"
        page.evaluate("""()=>{
            const hero=card.el.querySelector('.hero');
            const touch=x=>new Touch({identifier:1,target:hero,clientX:x,clientY:50});
            hero.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[touch(30)]}));
            hero.dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[touch(190)]}));
        }""")
        assert scene.get_attribute("data-art") == "big-bay"

        def click(key):
            page.locator(f'[data-a="{key}"]').first.click()

        click("dialog:custom")
        page.locator("[data-background]").select_option("za-hobie")
        click("close")
        page.reload()
        scene.wait_for()
        assert scene.get_attribute("data-art") == "za-hobie"
        click("favourite:gr-wilderness")
        assert scene.get_attribute("data-art") == "gr-wilderness"
        click("favourite:big-bay")
        click("dialog:custom")
        page.locator("[data-photo]").set_input_files(WEB / "icon.png")
        page.locator(".artPreview img").wait_for()
        click("close")
        click("tab:activities")
        assert page.locator(".sessionHero .landscape img").count() == 1
        click("tab:guide")
        assert page.locator(".guideBanner .landscape img").count() == 1
        click("dialog:custom")
        page.locator("[data-background]").select_option("auto")
        click("close")
        assert not page.locator(".guideBanner .landscape img").count()
        assert page.locator(".guideBanner .panorama").get_attribute("data-art") == "big-bay"
        assert not errors
        browser.close()
