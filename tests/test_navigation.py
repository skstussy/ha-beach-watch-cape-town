"""Exercise the full-screen map and recommendation links with offline data."""

from playwright.sync_api import sync_playwright

from tools.preview import demo, render


def test_map_and_recommendations(tmp_path):
    data = demo()
    data["alerts"].append(
        {
            "sites": [
                "muizenberg-pavilion",
                "fish-hoek-beach-jager-walk",
                "gordons-bay-east-beach",
            ],
            "title": "Nearby notice",
        }
    )
    file = tmp_path / "navigation.html"
    file.write_text(render(data), "utf8")
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1536, "height": 696})
        page.set_default_timeout(5000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://**/*", lambda r: (errors.append(r.request.url), r.abort()))
        page.goto(file.as_uri())
        page.locator(".sessionHero").wait_for()
        page.evaluate("""()=>{
            card.h.callWS = () => { throw Error('Extra request') };
            card.setConfig({start:'tableview',tab:'atlas'});
            card.click('zoom:coast');
            card.click('model:wind');
            card.click('wideMap');
        }""")

        def covered():
            assert page.locator(".maxMap .sea > svg").evaluate("""svg=>{
                const view=svg.getBoundingClientRect();
                const img=svg.querySelector("image").getBoundingClientRect();
                return img.left<=view.left+1 && img.top<=view.top+1 &&
                    img.right>=view.right-1 && img.bottom>=view.bottom-1
            }""")
            assert page.locator(".maxMap").evaluate("d=>d.scrollWidth<=d.clientWidth+1")

        for w, h in [(1536, 696), (375, 810), (1920, 1080), (310, 640)]:
            page.set_viewport_size({"width": w, "height": h})
            page.wait_for_function("w=>!!card.el.querySelector('.mapSplit')===(w>=980)", arg=w)
            for layer in ("swell", "water", "uv", "wind"):
                page.locator(f'[data-a="model:{layer}"]').click()
                covered()
                assert page.locator(".noticeBadge").count() == 1
                assert page.locator(".modelRail button").count() == 6
                assert page.locator(".sea .centreDot").count() == 9
                assert page.evaluate("""()=>{
                    const groups=card.groups;
                    return groups.every((g,i)=>g.list.length===1 &&
                        groups.slice(i+1).every(t=>Math.hypot(g.x-t.x,g.y-t.y)>=39));
                }""")
            assert page.locator(".flowArrow").count() == 6
            assert page.locator(".sea .pinLabel").filter(has_text="km/h").count() == 6

        page.locator('.sea [aria-label^="Muizenberg Pavilion"]').press("Enter")
        assert "Muizenberg Pavilion" in page.locator(".mapInfo").inner_text()
        assert "Nearby notice" in page.locator(".maxMap").inner_text()
        page.set_viewport_size({"width": 1536, "height": 696})
        page.locator(".mapSplit").wait_for()
        for beach in ["gr-wilderness", "kzn-umdloti", "za-nolloth", "za-hobie"]:
            page.evaluate("k=>{card.choose(k);card.click('zoom:coast')}", beach)
            covered()
        page.keyboard.press("Escape")
        page.locator(".maxMap").wait_for(state="detached")

        def landed(selector):
            focus, top = page.locator(selector).evaluate("""e=>[
                e===card.shadowRoot.activeElement, e.getBoundingClientRect().top
            ]""")
            assert focus and 56 <= top < 130

        page.set_viewport_size({"width": 375, "height": 810})
        page.evaluate("""()=>{
            document.body.style.paddingBlock='1000px';
            card.setConfig({start:'tableview'});
        }""")
        page.locator(".pickCard").click()
        landed(".sessionHero")
        page.locator('[data-a="tab:best"]').first.click()
        page.locator('[data-a="pickSession:tableview"]').click()
        landed(".sessionHero")
        page.locator('[data-a="tab:best"]').first.click()
        page.locator('[data-a="compare:week"]').click()
        page.locator(".weekRow").last.click()
        landed(".sessionHero")
        page.evaluate("""()=>{
            mock.selected=['tableview'];
            card.click('tab:coast');
        }""")
        page.locator(".emptyPick").click()
        landed(".subtabs")
        assert "Review City notice" in page.locator(".rank").first.inner_text()
        assert not errors
        browser.close()


def test_compare_two_lands_on_beach_names(tmp_path):
    """The map can be scrolled far below where the shorter comparison starts."""
    file = tmp_path / "comparison.html"
    file.write_text(render(demo()), "utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        requests = []
        for width, height in [(1536, 696), (390, 844), (812, 375)]:
            page = browser.new_page(viewport={"width": width, "height": height}, offline=True)
            page.set_default_timeout(5000)
            page.on(
                "request",
                lambda req: requests.append(req.url) if req.url.startswith("http") else None,
            )
            page.goto(file.as_uri())
            page.locator(".sessionHero").wait_for()
            page.add_style_tag(
                content="""
                body {height:100vh;overflow:auto;--header-height:64px}
                html {overflow:hidden}
                aside {height:64px;position:sticky;top:0;z-index:10;box-sizing:border-box}
                beach-watch-cape-town {padding-bottom:100vh}
            """
            )
            page.locator('[data-a="tab:atlas"]').first.click()
            page.locator('[data-a="pair:big-bay"]').click()
            page.select_option(".picker select", "tableview")
            page.locator('[data-a="pair:tableview"]').click()
            pair = page.locator('[data-a="viewPair"]')
            pair.evaluate("e=>e.scrollIntoView({block:'center'})")
            pair.click()
            header = page.locator(".duelRow").first
            assert header.locator("button").all_text_contents() == ["Big Bay", "Tableview"]
            bounds = header.bounding_box()
            assert 64 <= bounds["y"] < 130, (width, bounds)
            assert bounds["y"] + bounds["height"] < height
            assert page.locator(".duel").evaluate("e=>e===card.shadowRoot.activeElement")
            assert not requests
            page.close()
        browser.close()
