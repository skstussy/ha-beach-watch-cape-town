"""Regression coverage for the Tableview and Big Bay dashboard handoffs."""

from copy import deepcopy
from datetime import datetime, timedelta

import pytest
from playwright.sync_api import sync_playwright
from test_planner import HOME, RULE, SITE

from custom_components.ha_beach_watch_cape_town.planner import (
    monitor_trip,
    update_book,
)
from tools.preview import demo, render

START = datetime.fromisoformat("2026-12-17T10:41:00+02:00")


def family_data():
    data = demo()
    data["now"] = START.isoformat()
    data["revisions"] = {}
    for source in ("air", "marine"):
        data["health"][source]["last"] = "2026-12-17T08:34:00+00:00"
    for hour in range(10, 20):
        stamp = f"2026-12-17T{hour:02}:00"
        data["air"][SITE]["hours"][stamp].update(
            wind_speed_10m=12,
            wind_gusts_10m=20,
            temperature_2m=23 if hour < 13 else 31,
            uv_index=3,
            precipitation_probability=0,
            weather_code=0,
        )
        data["marine"][SITE]["hours"][stamp]["sea_surface_temperature"] = 18
    return data


def test_family_monitoring():
    data = family_data()
    rule = deepcopy(RULE)
    rule.update(
        sport="family",
        travel=0,
        wc=True,
        family_limits=dict(low=18, high=29, sea=15, roster=False, sample=False, park=False),
    )
    rule["profile"].update(low=0, high=12, gust=23, temp=0, maxWave=4)
    edit = dict(op="trip", site=SITE, rule=rule, day="2026-12-17", start=641, end=780, alerts=[])
    book = {}
    update_book(book, edit, data, START, HOME)
    t = book["trips"][0]
    assert t["score"] > 0
    assert t["family_limits"] == rule["family_limits"]
    for changed in (
        {"end": 840},
        {"rule": {**rule, "sport": "kite"}},
        {"rule": {**rule, "family_limits": {"low": 10}}},
        {"rule": {**rule, "family_limits": {**rule["family_limits"], "sea": True}}},
    ):
        with pytest.raises(ValueError):
            update_book({}, {**edit, **changed}, data, START, HOME)
    data["marine"][SITE]["hours"]["2026-12-17T12:00"]["sea_surface_temperature"] = 14
    monitor_trip(t, data, START + timedelta(minutes=2), HOME)
    assert t["score"] == -1


def test_family_booking_and_first_refresh(tmp_path):
    page_file = tmp_path / "handoff.html"
    page_file.write_text(render(family_data()), "utf8")
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(
            viewport={"width": 1536, "height": 696}, offline=True, reduced_motion="reduce"
        )
        p.on("pageerror", lambda err: errors.append(str(err)))
        p.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
        p.goto(page_file.as_uri(), timeout=30000)
        p.set_default_timeout(6000)

        def go(action):
            p.evaluate("a=>card.click(a)", action)

        p.evaluate("card.slug='tableview';card.draw()")
        go("dialog:session")
        title = p.locator(".liveReadings h2")
        assert title.text_content() == "Tableview"
        for width in (1536, 375, 320):
            p.set_viewport_size(dict(width=width, height=696))
            assert title.evaluate(
                "e=>e.offsetHeight<=parseFloat(getComputedStyle(e).lineHeight)+2 && e.scrollWidth<=e.clientWidth+1"
            )
        p.set_viewport_size(dict(width=1000, height=840))
        go("dialog:delta")
        note = p.locator(".forecastWait")
        assert "Waiting for a second forecast" in note.inner_text()
        assert "11:34 SAST" in note.inner_text() and "13:34 SAST" in note.inner_text()
        assert not p.locator(".deltaGrid").count()
        p.evaluate("""() => {
          const d=card.data;
          d.revisions.tableview=Object.fromEntries(Object.keys(d.air.tableview.hours).map(h=>[h,{temperature_2m:0,wind_speed_10m:2,wind_gusts_10m:1}]));
          card.draw();
        }""")
        assert "Partial comparison" in note.inner_text()
        assert "11:34 SAST" not in note.inner_text() and "13:34 SAST" in note.inner_text()
        assert p.locator(".deltaGrid").count()
        p.evaluate("""() => {
            for (const row of Object.values(card.data.revisions.tableview))
                Object.assign(row,{sea_surface_temperature:0,swell_wave_height:0});
            card.draw();
        }""")
        assert not note.count()
        assert p.locator(".deltaGrid").count()
        go("close")
        go("dialog:family")
        # The full day still qualifies at 32 C. The highest scoring
        # family interval ends earlier and must remain selected.
        p.fill(".familyForm [name=low]", "19")
        go("familyCheck")
        result = p.locator('.familyResults button[data-a^="inspectSpot:big-bay:"]')
        assert "10:41–13:00" in result.inner_text()
        score = result.locator("strong").inner_text().split("/")[0]
        result.click()
        assert p.locator(".window .score strong").inner_text() == score
        assert "10:41–13:00" in p.locator('[data-a="book:0"]').inner_text()
        go("book:0")
        start = p.locator(".bookForm [name=start]")
        end = p.locator(".bookForm [name=end]")
        assert start.input_value() == "10:41" and end.input_value() == "13:00"
        assert end.get_attribute("max") == "13:00"
        go("bookTrip")
        t = p.evaluate("card.trips[0]")
        assert t["end"] == 780 and t["profile"]["high"] == 12 and t["family_limits"]["low"] == 19
        assert t["score"] == int(score)
        go("tab:activities")
        assert p.evaluate("card.selectedFamily===null")
        assert "13:00" not in p.locator('[data-a="book:0"]').inner_text()
        browser.close()
    assert not errors
