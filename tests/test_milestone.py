"""v1 review scenarios. No remote fixtures, real notifications, or provider calls."""

import asyncio
import json
from datetime import timedelta
from types import SimpleNamespace

import pytest
from playwright.sync_api import sync_playwright
from test_planner import HOME, NOW, RULE, SITE

from custom_components.ha_beach_watch_cape_town.const import DOMAIN, INTERVALS
from custom_components.ha_beach_watch_cape_town.diagnostics import (
    async_get_config_entry_diagnostics,
)
from custom_components.ha_beach_watch_cape_town.planner import (
    SIGNALS,
    activity_history,
    migrate_book,
    monitor_trip,
    public_book,
    update_book,
)
from custom_components.ha_beach_watch_cape_town.records import check_health, rollup, statistics
from custom_components.ha_beach_watch_cape_town.templates import PRESETS, install
from tools.preview import demo, review_preview


def test_per_account_changes():
    d = demo()
    book = {"choices": {SITE: RULE}, "language": "af"}

    assert migrate_book(book)
    assert not migrate_book(book)
    assert book["profiles"][SITE]["Original"]["rule"] == RULE
    assert not book["profiles"][SITE]["Original"]["notify"]

    def edit(op, **kw):
        update_book(book, dict(op=op, site=SITE, **kw), d, NOW, HOME, "route-one")

    with pytest.raises(ValueError):
        edit("choice", name="Weekend", rule=RULE, gear="board", notify=True, route="wrong")
    edit("choice", name="Weekend", rule=RULE, gear="board", notify=True, route="route-one")
    edit("choice", name="Afternoon", rule=dict(RULE, travel=18))
    edit("activate", name="Weekend")
    assert book["choices"][SITE]["travel"] == 30
    assert "route-one" not in json.dumps(public_book(book, NOW))
    activity_history(book, d, NOW, HOME, 7)
    activity_history(book, d, NOW + timedelta(days=1), HOME, 7)
    assert {"fit", "prior"} == book["scores"][SITE]["2026-12-18"].keys()
    edit("history", keep=True)
    trip = dict(
        day="2026-12-17", start=630, end=780, rule=RULE, route="route-one", alerts=["remind"]
    )
    edit("trip", **trip)
    t = book["trips"][0]
    assert any(e == "remind" for _, _, e, _ in monitor_trip(t, d, NOW, HOME))
    assert not monitor_trip(t, d, NOW, HOME)
    with pytest.raises(ValueError):
        edit("trip", replace=t["id"], **dict(trip, start=720))
    assert book["trips"][0] == t
    edit("trip", replace=t["id"], **dict(trip, end=795))
    assert len(book["trips"]) == 1 and book["trips"][0]["end"] == 795
    edit("pack", id=t["id"], pack=[dict(text="Board", done=True)])
    assert book["trips"][0]["pack"][0]["done"]
    with pytest.raises(ValueError):
        edit("pack", id=t["id"], pack=[{"text": "x", "done": 1}])
    edit("trip", **dict(trip, day="2026-12-18"))
    assert len(book["trips"]) == 2
    edit("remove", name="Weekend")
    assert "Weekend" not in book["profiles"][SITE]
    assert book["language"] == "af"


def test_retention_outage_and_diagnostics(tmp_path):
    assert {k: v[0] for k, v in INTERVALS.items()} == {
        "air": 60,
        "marine": 180,
        "quality": 360,
        "alerts": 30,
    }
    d = demo()
    archive = {"daily": {SITE: {"2025-01-01": {}}}}
    for i, angle in enumerate((350, 10)):
        at = NOW + timedelta(hours=i)
        d["air"][SITE]["hours"][at.strftime("%Y-%m-%dT%H:00")]["wind_direction_10m"] = angle
        assert rollup(archive, d, [SITE], at, 7)
        assert not rollup(archive, d, [SITE], at, 7)
    history = statistics(archive, [SITE])[SITE]
    assert len(history) == 1
    today = history["2026-12-17"]
    assert today["y"] == 0 and today["x"] > 1.9 and today["seaHours"] == 2
    health = {"air": dict(minutes=60, last=NOW.isoformat(), error=None)}
    assert not check_health(health, d, NOW)
    assert check_health(health, d, NOW + timedelta(minutes=71)) == [("air", "feed_stale")]
    assert not check_health(health, d, NOW + timedelta(minutes=72))
    health["air"]["last"] = (NOW + timedelta(minutes=73)).isoformat()
    assert check_health(health, d, NOW + timedelta(minutes=73)) == [("air", "feed_back")]
    rt = SimpleNamespace(
        selected=[SITE], health=health, retention=7, client=SimpleNamespace(requests={"air": 3})
    )
    health["air"]["secret"] = "private"
    safe = asyncio.run(async_get_config_entry_diagnostics(None, SimpleNamespace(runtime_data=rt)))
    assert "private" not in str(safe) and SITE not in str(safe)
    install(tmp_path)
    assert set(PRESETS) <= SIGNALS.keys()
    path = tmp_path / "blueprints" / "automation" / DOMAIN / "trip_due.yaml"
    assert "type: trip_due" in path.read_text("utf8")
    path.write_text("custom", "utf8")
    install(tmp_path)
    assert path.read_text("utf8") == "custom"


def test_milestone_offline(tmp_path):
    f = tmp_path / "beach.html"
    f.write_text(review_preview(), "utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
        p.set_default_timeout(5000)
        errors = []
        p.on("pageerror", lambda err: errors.append(str(err)))
        p.goto(f.as_uri(), timeout=30000)
        p.locator(".hero").wait_for()
        p.on("request", lambda req: errors.append(req.url))
        p.evaluate("()=>{card.h.callWS=()=>{throw Error('unexpected call')}}")

        def click(key):
            p.locator(f'[data-a="{key}"]').first.click()

        def dialog_ok():
            assert p.locator("dialog").evaluate("e=>e.scrollWidth<=e.clientWidth+1")

        click("dialog:custom")
        click("modeView:Pro")
        p.locator("[data-style=theme]").select_option("Light")
        click("setupStart")
        click("stepWizard:next")
        click("stepWizard:next")
        click("finishSetup")
        assert p.locator("ha-card").get_attribute("data-theme") == "light"
        click("dialog:timeline")
        for width, height in ((320, 640), (844, 390), (1280, 820)):
            p.set_viewport_size({"width": width, "height": height})
            dialog_ok()
            p.locator("dialog .hourCursor").press("End")
            assert "08:00" in p.locator("dialog .hourRead").inner_text()
        click("close")
        click("dialog:choice")
        p.fill("[name=presetName]", "First")
        p.fill("[name=equipment]", "Board, towel")
        click("saveChoice")
        click("tab:activities")
        click("book:0")
        assert p.input_value("[name=equipment]") == "Board, towel"
        click("bookTrip")
        trip = p.evaluate("card.trips[0].id")
        with p.expect_download() as dl:
            click("ics:" + trip)
        calendar = dl.value.path().read_text("utf8")
        assert "BEGIN:VEVENT" in calendar and "DTSTART:20261217T" in calendar
        click("cloneTrip:" + trip)
        dialog_ok()
        click("applyTrip")
        assert p.evaluate("card.trips.length") == 2
        click("editTrip:" + trip)
        p.fill("dialog [name=travel]", "12")
        click("applyTrip")
        assert p.evaluate("card.trips.some(t=>t.travel===12)")
        click("tab:atlas")
        click("layer:trip")
        assert p.locator(".tripBadge").count()
        click("pair:big-bay")
        p.select_option(".picker select", "gr-wilderness")
        click("layer:camera")
        assert p.locator(".camBadge").count()
        click("pair:gr-wilderness")
        click("viewPair")
        assert p.evaluate("card.side && card.duel.length===2")
        assert not errors
        browser.close()
