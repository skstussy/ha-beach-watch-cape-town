"""Build local review assets. Runs on fixtures. No login, installation or publication."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from playwright.sync_api import sync_playwright
from preview import ROOT, WEB, review_preview

from custom_components.ha_beach_watch_cape_town.const import VERSION


def build(folder: Path):
    folder.mkdir(exist_ok=True)
    html = folder / f"Beach-Watch-ZA-{VERSION}.html"
    html.write_text(review_preview(), "utf8")
    package = folder / f"ha-beach-watch-za-{VERSION}-local.zip"
    with ZipFile(package, "w", compression=ZIP_DEFLATED) as archive:
        for file in sorted(WEB.parent.rglob("*")):
            if (
                file.is_file()
                and "__pycache__" not in file.parts
                and file.suffix not in {".pyc", ".pyo"}
            ):
                archive.write(file, file.relative_to(ROOT))
    with ZipFile(package) as archive:
        assert archive.testzip() is None
    return html


def screenshots(html):
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(
            viewport=dict(width=1030, height=1080), reduced_motion="reduce", offline=True
        )
        page.set_default_timeout(7500)
        issues = []
        page.on("pageerror", lambda err: issues.append(str(err)))
        page.on(
            "request", lambda req: issues.append(req.url) if req.url.startswith("http") else None
        )
        page.goto(html.as_uri())
        page.locator(".hero").wait_for()

        def snap(name, selector=None):
            output = html.parent / (name + ".png")
            if selector:
                page.locator(selector).first.screenshot(path=output, animations="disabled")
            else:
                page.screenshot(path=output, animations="disabled")
            assert page.locator("ha-card").evaluate("e=>e.scrollWidth<=e.clientWidth+1"), name

        def action(a):
            page.evaluate("a=>card.click(a)", a)

        snap("today-110")
        action("dialog:timeline")
        snap("timeline-110", "dialog")
        action("close")
        action("rangeDays:30")
        snap("local-110", ".bwPanel:has(.histData)")
        page.set_viewport_size(dict(width=390, height=920))
        page.evaluate("window.scrollTo(0,0)")
        snap("mobile-110")
        page.evaluate("card.saveView({theme:'Light'});card.draw()")
        snap("daylight-110")
        page.evaluate("card.saveView({theme:'Ocean'});card.draw()")
        page.click("#examplePhone")
        action("tab:activities")
        action("sessionDay:1")
        action("book:0")
        page.fill('dialog [name="equipment"]', "Board, harness, wetsuit")
        page.check('dialog [name="alerts"][value="remind"]')
        action("bookTrip")
        page.locator(".tripList").wait_for()
        snap("trip-110", ".tripList")
        action("tab:atlas")
        action("layer:trip")
        action("model:water")
        snap("coast-110", ".sea")
        action("tab:coast")
        action("language")
        action("dialog:custom")
        snap("afrikaans-110", "dialog")
        action("close")
        action("language")
        for width in [320, 375, 430, 768, 1030]:
            page.set_viewport_size(dict(width=width, height=840))
            for tab in ["coast", "activities", "tides", "best", "atlas", "guide", "cams"]:
                action("tab:" + tab)
                assert page.locator("ha-card").evaluate("e=>e.scrollWidth<=e.clientWidth+1"), (
                    width,
                    tab,
                )
        browser.close()
        assert not issues, issues


if __name__ == "__main__":
    screenshots(build(ROOT / "dist"))
