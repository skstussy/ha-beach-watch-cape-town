"""Exercise the packaged illustration code with all network access disabled."""

from playwright.sync_api import sync_playwright

from tools.activity_preview import preview


def test_activity_tour(tmp_path):
    html = tmp_path / "tour.html"
    html.write_text(preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport=dict(width=1024, height=900))
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(html.as_uri(), timeout=30000)
        page.locator("#view bwza-action").wait_for()
        assert page.locator("#tour nav button").count() == 13
        assert page.evaluate("""async()=>{
          for(let i=0;i<13;i++){
            chooseScene(i);
            const img=stage.querySelector("img"), action=stage.querySelector("bwza-action");
            await img.decode();
            if(img.naturalWidth!==3240||img.naturalHeight!==1080||action.dataset.sport!==ids[i])return false;
            action.visible=true;
            action.update();
            const frame=t=>{
              action.paint(action.epoch+t);
              return action.canvas.toDataURL();
            };
            if(frame(.2)===frame(1.5))return false;
          }
          return true;
        }""")
        for sky in ("Night", "Storm"):
            page.select_option("#sky", sky)
            assert page.locator("#view bwza-action").count() == 0
            assert sky in page.locator("#view .sceneNote").inner_text()
        page.select_option("#sky", "Sunset")
        assert page.locator("#view .sunDisc").count() == 1
        page.click("#dashboard")
        assert page.locator(".compareSports button").count() == 13
        page.locator("main .activityHour").fill("12")
        assert "12:00" in page.locator(".sessionTitle").inner_text()
        assert "Binoculars" in page.locator(".packList").text_content()
        page.click('[data-a="dialog:cinema"]')
        assert (
            page.locator("dialog.cinema>.line>b").evaluate("e=>getComputedStyle(e).color")
            == "rgb(245, 255, 255)"
        )
        page.locator("dialog .activityHour").fill("22")
        assert page.locator("dialog .sceneNote").is_visible()
        page.keyboard.press("Escape")
        page.locator("main .activityHour").fill("14")
        page.click(".compareSports summary")
        page.click('[data-a="sportHour:surf"]')
        assert page.locator(".sport").input_value() == "surf"
        assert "14:00" in page.locator(".sessionTitle").inner_text()
        page.set_viewport_size(dict(width=320, height=900))
        assert page.evaluate("card.el.scrollWidth<=card.el.clientWidth+1")
        page.evaluate("card.saveView({motion:'Off'});card.draw()")
        assert page.locator("ha-card.still .sessionHero bwza-action").count() == 1
        page.click("#widgets")
        page.locator("#cards .smallActivity").last.wait_for()
        assert page.locator("#cards .smallActivity").count() == 4
        assert not errors
        browser.close()
