"""Exercise the actual card, saved profiles and local reminders on fictional data."""

from copy import deepcopy
from datetime import datetime, timedelta

from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town.outlook import (
    SPORTS,
    notifications,
    quiet,
    valid_plan,
    windows,
)
from tools.preview import demo, review_preview


def kite():
    return dict(
        level="intermediate",
        low=13,
        high=25,
        gust=32,
        minWave=0,
        maxWave=2.6,
        temp=10,
        duration=2,
        start=5,
        end=21,
        days="all",
        range=0,
        facility="any",
        rain=55,
        period=0,
        preferred="any",
        tide="any",
    )


def test_activity_alerts_and_briefing():
    data = demo()
    now = datetime.fromisoformat(data["now"]).replace(hour=8)
    p = kite()
    plan = dict(daily="08:30", profiles={"kite": p}, sessions=True, changes=True, lead=30)
    pref = dict(beaches=["big-bay", "tableview"], plan=plan)
    assert valid_plan(plan)
    assert not valid_plan(dict(plan, profiles={"kite": dict(p, low=-2)}))
    assert not valid_plan(dict(plan, profiles={"unknown": p}))
    assert not valid_plan(dict(plan, profiles={"kite": None}))
    assert not valid_plan(dict(plan, quiet=["25:30", "03:15"]))
    assert not valid_plan(dict(plan, limits={"uv": 0}))
    assert not valid_plan(dict(plan, turns=["High", "Bad"]))
    for filters in [
        dict(range=2),
        dict(tide="Rising", duration=4),
        dict(preferred="0"),
        dict(days="weekend"),
    ]:
        assert not windows(data, "big-bay", "kite", dict(p, **filters), now.date(), (-33.95, 18.44))
    assert not windows(data, "tableview", "kite", p, now.date(), None)
    events = notifications(data, pref, now, None)
    assert len(events) == 2
    assert all(
        x in events[0][1] for x in ("Big Bay", "09:00", "3d old", "buoy", "UV", "kt", "High")
    )
    assert "Kitesurfing" in events[1][1] and "swell" in events[1][1]
    pref = deepcopy(pref)
    assert notifications(data, pref, now, None) == []
    assert notifications(dict(data, marine=None), pref, now + timedelta(minutes=1), None) == []
    data["air"]["big-bay"]["hours"]["2026-12-17T10:00"]["wind_gusts_10m"] = None
    changed = notifications(data, pref, now + timedelta(minutes=2), None)
    assert len(changed) == 1 and "no longer" in changed[0][1]
    assert not notifications(data, pref, now + timedelta(minutes=3), None)


def test_quiet_turns_threshold_and_midnight():
    data = demo()
    plan = dict(
        quiet=["22:00", "05:00"],
        turns=["High", "Low"],
        advance=45,
        limits=dict(wind=30, uv=20, swell=8),
    )
    assert valid_plan(plan)
    assert quiet(plan, "22:00") and quiet(plan, "04:59") and not quiet(plan, "05:00")
    pref = dict(beaches=["big-bay"], plan=plan)
    now = datetime.fromisoformat(data["now"]).replace(hour=23, minute=45)
    data["marine"]["big-bay"]["turns"] = [dict(time="2026-12-18T00:30", kind="High", level=0.6)]
    row = data["snap"]["big-bay"]
    row["wind_speed_10m"] = 35
    assert not notifications(data, pref, now, None)
    plan.pop("quiet")
    assert not notifications(data, pref, now, None)
    pref.pop("memory")
    assert "00:30" in notifications(data, pref, now, None)[0][1]
    for value in (35, None, 27, None):
        row["wind_speed_10m"] = value
        assert not notifications(data, pref, now, None)
    row["wind_speed_10m"] = 30
    assert len(notifications(data, pref, now, None)) == 1
    assert not notifications(data, pref, now, None)


def test_outlook_card(tmp_path):
    f = tmp_path / "demo.html"
    f.write_text(review_preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(viewport={"width": 390, "height": 825})
        p.set_default_timeout(4000)
        errors = []
        p.on("pageerror", lambda error: errors.append(str(error)))
        p.route("https://**/*", lambda route: (errors.append(route.request.url), route.abort()))
        p.goto(f.as_uri(), timeout=30000)

        def click(a):
            p.locator(f'button[data-a="{a}"]').first.click()

        assert "Current to" in p.locator(".bearingList").inner_text()
        click("metric:swell")
        p.locator(".scrub").press("End")
        assert "08:00" in p.locator(".compareTime").inner_text()
        click("tab:tides")
        p.locator(".rolling .multi").click()
        assert p.locator(".tideScrub").input_value() == "12"
        p.locator(".tideScrub").press("End")
        assert "03:00" in p.locator(".levelTime").inner_text()
        assert "Neap" in p.locator(".lunar").inner_text()
        click("tab:best")
        click("compare:week")
        assert p.locator(".duo .winner").count() == 2
        click("weekPick:big-bay:2")
        p.locator("select.sport").select_option("fish")
        assert p.locator(".weekRow").count() > 0
        click("dialog:bell")
        p.locator('input[name="sessions"]').check()
        p.locator(".advanced summary").click()
        p.locator('input[name="sports"][value="kite"]').check()
        p.locator('input[name="limit_uv"]').fill("6")
        p.locator('input[name="daily"]').check()
        plan = p.evaluate("card.readPlan(new FormData(card.el.querySelector('form')))")
        assert valid_plan(plan) and plan["profiles"]["kite"] == kite()
        assert plan["daily"] == "06:00" and plan["limits"] == {"uv": 6}
        click("close")
        data = demo(national=True)
        day = datetime.fromisoformat(data["now"]).date() + timedelta(days=2)
        for sport in SPORTS:
            profile, actual = p.evaluate(
                """sport=>{
             card.activeSport=sport;
             return [card.prefs,mock.selected.map(k=>card.plan(k,2).windows.map(w=>[w.start,w.end,w.score]))];
            }""",
                sport,
            )
            assert valid_plan(dict(profiles={sport: profile}))
            expected = [
                [
                    [w["start"], w["end"], w["score"]]
                    for w in windows(data, k, sport, profile, day, None)
                ]
                for k in data["selected"]
            ]
            assert actual == expected, sport
        for layout, width in (("wall", 1030), ("tablet", 820), ("auto", 310)):
            p.set_viewport_size(dict(width=width, height=840))
            p.evaluate(
                """layout=>{card.setConfig({layout,reduce_motion:true,tab:'coast',start:'big-bay'});
              mock.quality['big-bay'].date='2026-12-06';card.draw()}""",
                layout,
            )
            assert "11 days old" in p.locator(".sampleAge").inner_text()
            assert p.locator("ha-card.still").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
            click("dialog:feeds")
            assert "Grid ≈" in p.locator("dialog").inner_text()
            click("close")
        assert not errors
        browser.close()


def test_extended_outlook():
    d = demo()
    friday = datetime.fromisoformat(d["now"]).replace(day=18, hour=15, minute=0)
    pref = dict(beaches=["big-bay"], plan=dict(profiles={"kite": kite()}, weekend="15:00"))
    assert valid_plan(pref["plan"])
    assert not valid_plan(dict(tomorrow="05:00"))
    assert not valid_plan(dict(profiles={"kite": kite()}, weekend="26:00"))
    assert not notifications(d, pref, friday - timedelta(days=1), None)
    messages = notifications(d, pref, friday, None)
    assert len(messages) == 1 and "Sat" in messages[0][1] and "Sun" in messages[0][1]
    assert not notifications(d, pref, friday, None)
    pref["plan"]["tomorrow"] = "16:00"
    for stamp, row in d["air"]["big-bay"]["hours"].items():
        if stamp.startswith("2026-12-18"):
            row["precipitation_probability"] = 50
    assert notifications(d, pref, friday.replace(hour=16), None)[0][0] == "Tomorrow looks better"
    assert not notifications(d, pref, friday.replace(hour=16), None)


def test_session_decline():
    data = demo()
    pref = dict(
        beaches=["big-bay"],
        plan=dict(profiles={"kite": kite()}, sessions=True, decline=True, lead=30),
    )
    now = datetime.fromisoformat(data["now"]).replace(hour=8)
    assert valid_plan(pref["plan"])
    assert len(notifications(data, pref, now, None)) == 1
    for row in data["air"]["big-bay"]["hours"].values():
        row["precipitation_probability"] = 55
    result = notifications(data, pref, now + timedelta(minutes=5), None)
    assert len(result) == 1 and "fit fell" in result[0][1]
    assert not notifications(data, pref, now + timedelta(minutes=6), None)
