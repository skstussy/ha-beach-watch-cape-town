"""Local-only Chromium regression checks for field tools and rule opt-in."""

from playwright.sync_api import sync_playwright

from tools.preview import review_preview


def test_coastal_tools(tmp_path):
    html = tmp_path / "coastal.html"
    html.write_text(review_preview(), "utf8")
    failures = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(
            viewport=dict(width=375, height=840), offline=True, reduced_motion="reduce"
        )
        page.set_default_timeout(7000)
        page.on("pageerror", lambda e: failures.append(str(e)))
        page.on("request", lambda r: failures.append(r.url) if r.url.startswith("http") else None)
        page.goto(html.as_uri(), timeout=30000)

        def go(a):
            page.evaluate("a=>card.click(a)", a)

        def modal(name):
            go("dialog:" + name)
            assert page.locator("dialog").evaluate("e=>e.open && e.scrollWidth<=e.clientWidth+1")

        modal("session")
        assert page.locator(".sessionPath i").count() == 6
        go("dialog:delta")
        assert "→" in page.locator(".signalNote").first.inner_text()
        go("close")
        modal("rules")
        assert not page.locator('[data-a="saveRule"]').count()
        go("previewRule")
        assert page.locator(".watchForm output").inner_text()
        assert not page.evaluate("card.myRules.length")
        go("close")
        page.click("#examplePhone")
        modal("rules")
        page.fill(".watchForm [name=low]", "16")
        page.fill(".watchForm [name=gust]", "30")
        go("saveRule")
        assert page.evaluate("card.myRules[0].rule.profile.low") == 16
        go("pauseRule:" + page.evaluate("card.myRules[0].id") + ":24")
        assert page.evaluate("card.myRules[0].status") == "Paused"
        go("close")
        modal("groups")
        page.fill(".groupForm [name=title]", "Kite coast")
        page.locator(".groupForm input[type=checkbox]").nth(1).check()
        go("lower:big-bay")
        go("saveGroup")
        assert page.evaluate("card.myGroups[0].sites[1]") == "big-bay"
        go("close")
        modal("decisions")
        go("chooseGroup:" + page.evaluate("card.myGroups[0].id"))
        assert page.locator("dialog details").first.locator(".coastRow").count() == 2
        go("close")
        modal("family")
        go("familyCheck")
        assert page.locator(".familyResults button").count() == 8
        go("close")
        modal("diary")
        page.fill(".diaryForm [name=notes]", "<img src=x>")
        go("saveVisit")
        assert page.locator(".privateText").text_content().strip() == "<img src=x>"
        assert not page.locator(".privateText img").count()
        go("close")
        go("tab:activities")
        go("sessionDay:1")
        assert page.locator(".windGlass svg").count()
        go("book:0")
        go("suggestGear")
        assert page.locator(".bookForm [name=equipment]").input_value()
        page.select_option(".bookForm [name=lead]", "45")
        go("bookTrip")
        assert page.evaluate("card.trips[0].lead") == 45
        go("tab:atlas")
        go("model:tide")
        page.evaluate("card.updateMap(2)")
        assert page.locator(".coastTrack .cursor").count() == 1
        assert page.evaluate("card.condition(card.slug).value") != "—"
        go("tab:coast")
        go("language")
        modal("rules")
        assert "Kennisgewingreëls" in page.locator("dialog").inner_text()
        browser.close()
    assert not failures
