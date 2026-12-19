"""Offline coverage of visual tools, delivery gates and shared summaries."""

from copy import deepcopy
from datetime import timedelta

import pytest
from test_planner import HOME, NOW, RULE, SITE

from custom_components.ha_beach_watch_cape_town.planner import (
    available,
    matches,
    monitor_trip,
    public_book,
    update_book,
)
from custom_components.ha_beach_watch_cape_town.sessions import household, watch_matches
from tools.preview import demo


def test_collections_and_visits():
    d = demo(national=True)
    book = {}
    order = list(reversed(d["selected"]))
    update_book(book, dict(op="collection", sites=order, name="Coast"), d, NOW, HOME)
    group = book["groups"][0]
    assert group["sites"] == order
    with pytest.raises(ValueError):
        update_book(book, dict(op="collection", sites=[SITE, SITE], name="Duplicate"), d, NOW, HOME)
    visit = dict(
        op="visit",
        site=SITE,
        sport="kite",
        rating=4,
        at="2026-12-17T09:25",
        sea=15,
        wind=12,
        notes="Private",
    )
    update_book(book, visit, d, NOW, HOME)
    assert book["visits"][0]["model"]["wind"] > 0
    update_book(book, {**visit, "at": "2026-12-16T09:25"}, d, NOW, HOME)
    assert book["visits"][0]["model"] == {}
    for patch in [
        dict(at="2026-12-17T09:31"),
        dict(wind=float("nan")),
        dict(rating=True),
        dict(site="unknown"),
    ]:
        with pytest.raises(ValueError):
            update_book(book, {**visit, **patch}, d, NOW, HOME)
    update_book(book, dict(op="forget_group", id=group["id"]), d, NOW, HOME)
    assert not book["groups"]
    assert household(book, d, NOW, HOME, available, matches) == ({}, [])


def test_rule_delivery_gates():
    d = demo(national=True)
    book = {}
    request = dict(op="watch", site=SITE, rule=RULE, when="today", cooldown=3, route="phone")
    with pytest.raises(ValueError):
        update_book(book, request, d, NOW, HOME, "other")
    update_book(book, request, d, NOW, HOME, "phone")
    with pytest.raises(ValueError):
        update_book(book, request, d, NOW, HOME, "phone")
    update_book(book, {**request, "when": "tomorrow"}, d, NOW, HOME, "phone")

    def hits(b=book, pref=None, at=NOW):
        return watch_matches(b, d, at, HOME, pref or {"phone": "phone"}, available, matches)

    assert not hits(pref={"phone": "another"})
    quiet = deepcopy(book)
    assert not hits(quiet, {"phone": "phone", "plan": {"quiet": ["09:00", "10:00"]}})
    assert not hits(quiet, at=NOW.replace(hour=10))
    assert len(hits()[SITE]) == 2
    assert not hits(at=NOW + timedelta(minutes=1))
    assert all(not {"route", "last"}.intersection(w) for w in public_book(book, NOW)["watches"])
    rule = book["watches"][0]
    rule.pop("last")
    assert not hits() and rule["status"] == "Cooling down"
    update_book(book, dict(op="watch_pause", hours=24, id=rule["id"]), d, NOW, HOME)
    assert not hits() and rule["status"] == "Paused"
    update_book(book, dict(op="watch_remove", id=rule["id"]), d, NOW, HOME)
    assert len(book["watches"]) == 1


def test_briefing_and_privacy():
    book = {}
    d = demo(national=True)
    trip = dict(
        op="trip",
        rule=RULE,
        site=SITE,
        day="2026-12-17",
        start=600,
        end=720,
        route="phone",
        alerts=["weather", "morning", "evening", "remind"],
        lead=45,
    )
    early = NOW.replace(hour=6, minute=0)
    update_book(book, trip, d, early - timedelta(days=1), HOME, "phone")
    t = book["trips"][0]
    for at, event in [
        (early - timedelta(hours=12), "evening"),
        (early, "morning"),
        (NOW - timedelta(minutes=45), "remind"),
    ]:
        assert event in [e for _, _, e, _ in monitor_trip(t, d, at, HOME)]
        assert not monitor_trip(t, d, at, HOME)
    original = deepcopy(t["original"])
    for key in ["2026-12-17T10:00", "2026-12-17T11:00"]:
        d["air"][SITE]["hours"][key]["temperature_2m"] += 4
    signals = monitor_trip(t, d, NOW, HOME)
    assert ("trip_weather", "weather") in [(s, e) for _, s, e, _ in signals]
    assert t["original"] == original == t["previous"] and t["latest"]["air"] == original["air"] + 4
    assert not monitor_trip(t, d, NOW, HOME)
    book["choices"] = {SITE: RULE}
    assert household(book, d, NOW, HOME, available, matches) == ({}, [])
    update_book(book, dict(op="publish_plan", enabled=True), d, NOW, HOME)
    state, _ = household(book, d, NOW, HOME, available, matches)
    assert state["recommended"] == d["sites"][SITE]["name"] and state["readiness"] == "Ready"
    t["pack"] = [dict(text="Towel", done=False)]
    assert (SITE, "readiness") in household(book, d, NOW, HOME, available, matches)[1]
    assert not household(book, d, NOW, HOME, available, matches)[1]
