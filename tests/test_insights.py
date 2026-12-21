"""Local history, optional notifications and dashboard views, with no provider access."""

from copy import deepcopy
from datetime import datetime, timedelta

from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town.history import remember, revisions
from custom_components.ha_beach_watch_cape_town.model import changes
from tools.preview import demo, render


def test_history():
    log = {}
    for day in range(1, 28):
        sample = {"tableview": dict(flag="Green", date=f"2026-10-{day:02}")}
        assert remember(log, sample)
        assert not remember(log, sample)
    assert len(log["tableview"]) == 27 and log["tableview"][0]["date"] == "2026-10-01"
    assert remember(log, {"tableview": dict(flag="Red", date="2026-10-27")})
    assert log["tableview"][-1]["flag"] == "Red" and len(log["tableview"]) == 27
    base = {}

    def step(day, flag):
        return [k for _, k, _ in changes(base, {"tableview": {"sample_date": day, "sample": flag}})]

    assert step("2026-12-10", "Green") == []
    assert step("2026-12-11", "Amber") == ["worse", "sample"]
    assert step("2026-12-10", "Green") == []
    assert step("2026-12-11", "Green") == ["better"]
    assert step("2026-12-12", "Unrated") == ["sample"]


def test_same_hour_only():
    d = demo()
    before = deepcopy(d)
    now = datetime.fromisoformat(d["now"]) + timedelta(hours=1)
    t = "2026-12-17T10:00"
    d["air"]["tableview"]["hours"][t]["wind_speed_10m"] += 4.6
    d["air"]["tableview"]["hours"][t]["uv_index"] = None
    rows = revisions(before, d, now)["tableview"]
    assert len(rows) == 24 and min(rows) == t and rows[t]["wind_speed_10m"] == 4.6
    assert "uv_index" not in rows[t]
    assert not revisions({}, d, now)
    d["air"]["tableview"]["grid"] = [1, 2]
    assert "wind_speed_10m" not in revisions(before, d, now)["tableview"][t]


def test_local_views(tmp_path):
    f = tmp_path / "coast.html"
    f.write_text(render(demo()), encoding="utf8")
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        p = b.new_page(viewport=dict(width=375, height=810))
        p.set_default_timeout(5000)
        errors = []
        p.on("pageerror", lambda error: errors.append(str(error)))
        p.route("https://**/*", lambda r: (errors.append(r.request.url), r.abort()))
        p.goto(f.as_uri(), timeout=30000)
        p.locator(".sessionHero").wait_for()
        p.evaluate(
            """()=>{card.h.callWS=()=>{throw Error('Extra request')};card.setConfig({start:'tableview',travel:30})}"""
        )

        def click(a):
            p.locator(f'button[data-a="{a}"]').first.click()

        assert "Leave today" in p.locator(".pickCard").inner_text()
        assert "Tableview" not in p.locator(".pickCard").inner_text()
        p.locator(".waterLog summary").click()
        assert p.locator(".waterLog .record").count() == 4
        p.locator(".changes summary").click()
        assert "+3.6" in p.locator(".changes").inner_text()
        p.locator(".pickCard").click()
        assert "Starts in" in p.locator(".sessionTicker").inner_text()
        click("dialog:prefs")
        p.locator("[name=profileName]").fill("My rig")
        p.locator(".preferences details summary").click()
        for name, v in [("gear0", "Blue"), ("min0", "10"), ("max0", "22")]:
            p.locator(f"[name={name}]").fill(v)
        click("savePrefs")
        assert "Blue" in p.locator(".insight").inner_text()
        click("dialog:prefs")
        p.locator("[name=savedProfile]").select_option("0")
        assert p.locator("[name=profileName]").input_value() == "My rig"
        click("close")
        click("tab:best")
        click("compare:side")
        assert p.locator(".duel button").count() == 3
        click("duel:tableview")
        assert p.locator(".duel button").count() == 2
        click("tab:atlas")
        click("zoom:coast")
        click("model:wind")
        assert p.locator(".flowArrow").count() >= 4
        click("wideMap")
        assert p.locator("dialog.maxMap").is_visible()
        for layer in ["swell", "uv", "water", "pins"]:
            click("model:" + layer)
            assert p.locator(".maxMap").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        p.keyboard.press("Escape")
        p.locator(".maxMap").wait_for(state="detached")
        p.evaluate("card.setConfig({widget:true,start:'big-bay'})")
        assert "Big Bay" in p.locator(".mini").inner_text()
        p.locator(".mini button").click()
        click("dialog:bell")
        assert "Notification centre" in p.locator(".journal").inner_text()
        assert not errors
        b.close()
