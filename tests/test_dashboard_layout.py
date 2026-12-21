"""Regression checks for the dashboard dialogs, history panels and forecast slider."""

from playwright.sync_api import sync_playwright

from tools.preview import demo, render


def test_dashboard_layout_and_playback(tmp_path):
    data = demo(national=True)
    html = tmp_path / "beach.html"
    html.write_text(render(data), "utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1536, "height": 696}, locale="en-US")
        page.set_default_timeout(7000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(html.as_uri(), timeout=30000)
        page.locator(".sessionHero").wait_for()
        # Only locally created preview sheets may load after the initial render.
        sheets = set(page.evaluate("Object.values(demoSheets)"))
        assert sheets and all(url.startswith("blob:null/") for url in sheets)
        page.on("request", lambda req: errors.append(req.url) if req.url not in sheets else None)
        page.evaluate("()=>{card.h.callWS=async()=>{throw Error('extra dashboard request')}}")

        def click(action):
            page.locator(f'[data-a="{action}"]').first.click()

        def size(width):
            page.set_viewport_size({"width": width, "height": 696})

        def check_dialog(count):
            dialog = page.locator("dialog")
            assert dialog.locator(".bookFields input").count() == count
            for width in (1536, 430, 375, 320):
                size(width)
                assert dialog.evaluate("""d=>{
                    const bounds=d.getBoundingClientRect();
                    return d.scrollWidth<=d.clientWidth+1 && [...d.querySelectorAll('.bookFields label')].every(label=>{
                        const field=label.querySelector('input').getBoundingClientRect();
                        const cell=label.getBoundingClientRect();
                        const range=document.createRange();
                        range.selectNodeContents(label.firstChild);
                        const title=range.getBoundingClientRect();
                        return title.bottom<=field.top && field.left>=cell.left-1 && field.right<=cell.right+1
                            && field.left>=bounds.left && field.right<=bounds.right;
                    })
                }"""), width
            size(1536)

        click("dialog:choice")
        check_dialog(9)
        click("close")
        click("book:0")
        check_dialog(3)
        click("bookTrip")
        click("tab:coast")
        assert page.locator(".tripList").is_visible()
        panels = page.locator(".insights > details")
        assert panels.count() == 4
        for width in (1536, 810, 365):
            size(width)
            for panel in panels.all():
                panel.locator("summary").click()
                assert panel.evaluate("""el=>{
                    const outer=el.closest('.coastUpdates').getBoundingClientRect();
                    const b=el.getBoundingClientRect();
                    return el.open && b.width>=outer.width-2 && b.right<=outer.right+1 &&
                        el.scrollWidth<=el.clientWidth+1
                }"""), width
                panel.locator("summary").click()
        size(1536)
        click("tab:atlas")
        click("model:wind")
        rail = page.locator(".timeRail")
        cdp = page.context.new_cdp_session(page)

        def check_hour(hour):
            assert (
                rail.input_value()
                == rail.get_attribute("value")
                == rail.get_attribute("aria-valuenow")
                == str(hour)
            )
            assert rail.get_attribute("aria-valuetext") == (f"+{hour} h" if hour else "Now")
            caption = page.locator(".mapStamp").inner_text()
            nodes = cdp.send("Accessibility.getFullAXTree")["nodes"]
            (slider,) = [n for n in nodes if n["role"]["value"] == "slider"]
            assert slider["value"]["value"] == hour
            assert slider["description"]["value"] == caption
            assert "SAST" in caption

        check_hour(0)
        rail.press("End")
        check_hour(48)
        rail.press("ArrowLeft")
        check_hour(47)
        click("autoplay")
        page.wait_for_function("card.mapOffset===48 && !card.playing")
        check_hour(48)
        click("mapNow")
        check_hour(0)
        click("autoplay")
        page.wait_for_function("card.mapOffset>0")
        click("autoplay")
        check_hour(int(rail.input_value()))
        rail.press("Home")
        check_hour(0)
        assert not errors
        browser.close()
