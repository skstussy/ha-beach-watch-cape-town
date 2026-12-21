"""Local-only planner, opt-in events and forecast records."""

from copy import deepcopy
from datetime import datetime, timedelta

import pytest
from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town.archive import summary, update_archive
from custom_components.ha_beach_watch_cape_town.planner import (
    evaluate_rules,
    monitor_trip,
    public_book,
    update_book,
)
from tools.preview import demo, render

SITE = "big-bay"
HOME = (-33.92, 18.42)
NOW = datetime.fromisoformat("2026-12-17T09:30:00+02:00")
RULE = dict(
    sport="kite",
    profile=dict(
        low=13,
        high=25,
        gust=32,
        minWave=0,
        maxWave=2.6,
        temp=10,
        duration=2,
        level="intermediate",
        start=5,
        end=21,
        days="all",
        range=0,
        facility="any",
        rain=55,
        period=0,
        preferred="any",
        tide="any",
    ),
    travel=30,
    wc=False,
    chair=False,
    family=False,
    share=True,
)


def test_trips():
    d = demo(national=True)
    book = {}
    edit = dict(
        op="trip",
        site=SITE,
        day="2026-12-17",
        start=600,
        end=720,
        rule=RULE,
        alerts=["leave", "lost", "notice"],
        route="phone",
    )
    with pytest.raises(ValueError):
        update_book(book, edit, d, NOW, HOME, "other")
    update_book(book, edit, d, NOW, HOME, "phone")
    with pytest.raises(ValueError):
        update_book(book, edit, d, NOW, HOME, "phone")
    t = book["trips"][0]
    assert t["score"] > 0
    assert not {"route", "memory"}.intersection(public_book(book, NOW)["trips"][0])
    assert [(s, e) for _, s, e, _ in monitor_trip(t, d, NOW, HOME)] == [("trip_due", "leave")]
    assert not monitor_trip(t, d, NOW, HOME)
    lost = deepcopy(d)
    lost["marine"] = None
    assert not monitor_trip(t, lost, NOW, HOME) and t["score"] is None
    partial = deepcopy(d)
    partial["air"][SITE]["hours"]["2026-12-17T10:00"]["wind_speed_10m"] = None
    assert not monitor_trip(t, partial, NOW, HOME) and t["score"] is None
    d["alerts"].append(dict(title="New notice", sites=[SITE]))
    events = monitor_trip(t, d, NOW, HOME)
    assert {e for _, _, e, _ in events if e} == {"lost", "notice"}
    assert any(signal == "trip_alternative" and not event for _, signal, event, _ in events)
    assert any(row[1] == "trip_lost" for row in events)
    assert not monitor_trip(t, d, NOW, HOME)
    assert not public_book(book, NOW.replace(hour=12, minute=0))["trips"]
    update_book(book, dict(op="cancel", id=t["id"]), d, NOW, HOME)
    assert not book["trips"]


def test_prep_and_departure():
    d = demo(national=True)
    book = {}
    edit = dict(
        op="trip",
        site=SITE,
        day="2026-12-17",
        start=660,
        end=780,
        rule=RULE,
        alerts=["prepare", "leave"],
        route="phone",
        prep=15,
    )
    for prep in (0, 121, True):
        with pytest.raises(ValueError):
            update_book(book, dict(edit, prep=prep), d, NOW, HOME, "phone")
    update_book(book, edit, d, NOW, HOME, "phone")
    trip = book["trips"][0]
    ready = NOW + timedelta(minutes=45)
    assert not monitor_trip(trip, d, ready - timedelta(minutes=1), HOME)
    event = monitor_trip(trip, d, ready, HOME)
    assert event[0][2] == "prepare" and "10:30" in event[0][3]
    assert "11:00 start" in event[0][3] and "wind " in event[0][3] and "swell " in event[0][3]
    blocked = deepcopy(d)
    blocked["alerts"].append(dict(title="Notice", sites=[SITE]))
    distant = {k: {"travel": 180} for k in d["selected"]}
    changes = monitor_trip(deepcopy(trip), blocked, ready, HOME, distant)
    assert not any(signal == "trip_alternative" for _, signal, _, _ in changes)
    assert not monitor_trip(trip, d, ready, HOME)
    assert monitor_trip(trip, d, ready + timedelta(minutes=15), HOME)[0][2] == "leave"


def test_rules():
    d = demo()
    book = {}
    edit = dict(op="choice", site=SITE, rule=dict(RULE, share=False))
    update_book(book, edit, d, NOW, HOME)
    assert not evaluate_rules(book, d, NOW, HOME)
    edit["rule"] = RULE
    update_book(book, edit, d, NOW, HOME)
    d["snap"][SITE]["wind_speed_10m"] = 70
    d["alerts"] = [dict(title="Test", sites=[SITE])]
    assert not evaluate_rules(book, d, NOW, HOME)
    d["alerts"] = []
    d["snap"][SITE]["wind_speed_10m"] = 35
    assert set(evaluate_rules(book, d, NOW, HOME)) == {
        (SITE, "session_opens"),
        (SITE, "three_hours"),
        (SITE, "wind_in"),
        (SITE, "winner"),
    }
    d["snap"][SITE]["wind_speed_10m"] = None
    assert not evaluate_rules(book, d, NOW, HOME)
    d["snap"][SITE]["wind_speed_10m"] = 75
    assert evaluate_rules(book, d, NOW, HOME) == [(SITE, "wind_out")]
    assert not evaluate_rules(book, d, NOW, HOME)
    with pytest.raises(ValueError):
        update_book(book, dict(edit, rule=dict(RULE, travel=245)), d, NOW, HOME)


def test_archive():
    history = {}
    hours = {
        (NOW + timedelta(hours=i)).strftime("%Y-%m-%dT%H:00"): dict(
            precipitation=1, wind_speed_10m=25, wind_gusts_10m=30
        )
        for i in range(-72, 49)
    }
    air = {SITE: dict(hours=hours, grid=[1, 2])}
    for i in range(2):
        assert update_archive(history, "air", air, NOW + timedelta(minutes=10 * i)) == []
    hours["2026-12-17T11:00"]["wind_speed_10m"] = 39
    assert update_archive(history, "air", air, NOW + timedelta(minutes=20)) == [SITE]
    info = summary(history, [SITE], NOW + timedelta(hours=1))[SITE]
    assert info["level"] == 2 and info["trail"][0]["deltas"] == [14, 0]
    assert info["rain"] == {"24": 24, "48": 48, "72": 72}
    for i in range(2):
        update_archive(
            history, "alerts", [dict(title="Notice", sites=[SITE])], NOW + timedelta(hours=i)
        )
    update_archive(history, "alerts", [], NOW + timedelta(hours=2))
    assert len(history["timeline"]) == 1 and history["timeline"][0]["until"]


def test_local_dashboard(tmp_path):
    f = tmp_path / "demo.html"
    f.write_text(render(demo(national=True)), "utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(viewport=dict(width=365, height=840))
        p.set_default_timeout(5000)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.goto(f.as_uri(), timeout=30000)
        p.locator(".windRun").wait_for()
        p.evaluate("()=>{card.h.callWS=async()=>{throw Error('unexpected dashboard request')}}")
        # Only locally created preview sheets may load after the initial render.
        sheets = set(p.evaluate("Object.values(demoSheets)"))
        assert sheets and all(url.startswith("blob:null/") for url in sheets)
        p.on("request", lambda req: errors.append(req.url) if req.url not in sheets else None)

        def click(action):
            p.locator(f'[data-a="{action}"]').first.click()

        click("dialog:choice")
        p.locator("input[name=travel]").fill("25")
        click("saveChoice")
        assert p.evaluate("card.travelFor('big-bay')") == 25
        click("tab:coast")
        click("language")
        assert p.locator("ha-card").get_attribute("lang") == "af"
        click("language")
        assert p.locator(".revisionBars i").count() == 6
        click("heat")
        assert p.locator(".heatGrid button").count() == 56
        click("weekPick:big-bay:1")
        click("book:0")
        # Saving after the day rolls over must retain the displayed booking date.
        p.evaluate("card.data.now='2026-12-18T00:01:00+02:00'")
        click("bookTrip")
        assert p.evaluate("card.trips[0].day") == "2026-12-18"
        assert "25 min travel" in p.locator(".tripList").inner_text()
        p.get_by_role("button", name="Cancel trip", exact=True).click()
        assert p.evaluate("card.trips.length") == 1
        p.get_by_role("button", name="Confirm cancellation", exact=True).click()
        p.evaluate("card.data.now='2026-12-17T09:30:00+02:00'")
        assert p.evaluate("card.trips.length") == 0
        click("tab:atlas")
        click("model:wind")
        p.locator(".timeRail").evaluate(
            "e=>{e.value=12;e.dispatchEvent(new Event('input',{bubbles:true}))}"
        )
        assert "Night" in p.locator(".mapStamp").inner_text()
        click("autoplay")
        p.wait_for_function("card.mapOffset>12")
        click("mapNow")
        assert p.evaluate("!card.playing && card.mapOffset===0")
        for mode in ("fit", "kite", "quality"):
            click("model:" + mode)
            assert p.locator("ha-card").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        assert not p.locator(".timeRail").count()
        click("tab:tides")
        click("dialog:graph")
        assert p.locator(".graphView").is_visible()
        assert not errors
        browser.close()


def test_repeat_departure_once_for_current_route():
    d = demo(national=True)
    book = {}
    edit = dict(
        op="trip",
        site=SITE,
        day="2026-12-17",
        start=660,
        end=780,
        rule=RULE,
        alerts=["remind"],
        route="phone",
    )
    update_book(book, edit, d, NOW, HOME, "phone")
    t = book["trips"][0]
    request = dict(op="repeat_reminder", id=t["id"])
    with pytest.raises(ValueError):
        update_book(book, request, d, NOW, HOME, "phone")
    due = NOW + timedelta(minutes=30)
    assert monitor_trip(t, d, due, HOME)[0][2] == "remind"
    assert public_book(book, due)["trips"][0]["can_repeat"]
    with pytest.raises(ValueError):
        update_book(book, request, d, due, HOME, "different")
    update_book(book, request, d, due, HOME, "phone")
    with pytest.raises(ValueError):
        update_book(book, request, d, due, HOME, "phone")
    assert not monitor_trip(t, d, due + timedelta(minutes=9), HOME)
    again = due + timedelta(minutes=10)
    assert monitor_trip(t, d, again, HOME)[0][2] == "remind"
    assert not monitor_trip(t, d, again, HOME)
    with pytest.raises(ValueError):
        update_book(book, request, d, again, HOME, "phone")


def test_departure_alert_opt_in():
    d = demo(national=True)
    book = {}
    edit = dict(op="trip", site=SITE, day="2026-12-17", start=660, end=780, rule=RULE, alerts=[])
    update_book(book, edit, d, NOW, HOME)
    trip = book["trips"][0]
    assert not trip["alerts"]
    request = dict(op="departure_alert", id=trip["id"], enabled=True, route="phone")
    with pytest.raises(ValueError):
        update_book(book, request, d, NOW, HOME, "different")
    for _ in range(2):
        update_book(book, request, d, NOW, HOME, "phone")
    assert trip["alerts"] == ["remind"] and trip["lead"] == 30
    update_book(book, {**request, "enabled": False}, d, NOW, HOME, "phone")
    assert not trip["alerts"] and not trip.get("route")
    with pytest.raises(ValueError):
        update_book(book, request, d, NOW + timedelta(minutes=30), HOME, "phone")
