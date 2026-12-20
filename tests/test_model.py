from datetime import datetime, timedelta
from unittest.mock import MagicMock

import pytest

from custom_components.ha_beach_watch_cape_town.const import DEFAULT, FIELDS, catalogue
from custom_components.ha_beach_watch_cape_town.model import (
    SAST,
    changes,
    current,
    forecasts,
    notices,
    samples,
    turns,
)
from custom_components.ha_beach_watch_cape_town.providers import Client, Down

NOW = datetime(2026, 1, 1, 0, 0, tzinfo=SAST)


def series(values):
    return {
        (NOW + timedelta(hours=n)).strftime("%Y-%m-%dT%H:00"): {"sea_level_height_msl": v}
        for n, v in enumerate(values)
    }


def test_turns():
    readings = series([0, 1, 1, 0, -1, 0, 1, 0])
    t = turns(readings)
    assert [r["time"][-5:] for r in t] == ["01:30", "04:00", "06:00"]
    assert not turns(series([0, None, 1, 1, 1, 1, 0]))
    data = {"marine": {"a": dict(hours=readings, turns=t)}}
    assert current(data, "a", NOW)["tide"] == "Rising"
    assert current(data, "a", NOW + timedelta(minutes=90))["tide"] == "Falling"
    assert current({}, "a", NOW) == dict(next_high=None, next_low=None)


def test_batch():
    fields = dict.fromkeys(FIELDS["marine"], [0, 1, 0])
    block = dict(
        utc_offset_seconds=7200,
        latitude=-34,
        longitude=18,
        hourly=dict(time=list(series([1, 2, 3])), **fields),
    )
    assert forecasts(block, "marine", ["x"], NOW)["x"]["turns"][0]["kind"] == "High"
    with pytest.raises(ValueError):
        forecasts([block], "marine", ["a", "b"], NOW)
    with pytest.raises(ValueError):
        forecasts(dict(block, utc_offset_seconds=0), "marine", ["a"], NOW)
    with pytest.raises(ValueError):
        forecasts(block, "marine", ["a"], NOW + timedelta(days=1))


def test_directory():
    sites = catalogue()
    assert len(sites) == 221 and set(DEFAULT) <= sites.keys()
    assert sum(bool(s["wc"]) for s in sites.values() if not s.get("region")) == 38
    assert len([s for s in sites.values() if s.get("region") == "Garden Route"]) == 32
    kzn = {k: s for k, s in sites.items() if s.get("region") == "KwaZulu-Natal"}
    assert len(kzn) == 46
    national = {k: s for k, s in sites.items() if k.startswith("za-")}
    assert len(national) == 135
    for slug, site in national.items():
        assert -35 < site["lat"] < -26 and 16 < site["lon"] < 33
        assert not current({"alerts": [], "quality": {}}, slug, NOW).get("advisories")
        assert site["source"].startswith("https://")
    for slug, site in kzn.items():
        assert -31.14 < site["lat"] < -29.18 and 29.96 < site["lon"] < 31.6
        assert slug.startswith(("kzn-", "za-"))
        reading = current(
            {"alerts": [], "quality": {slug: {"flag": "Green", "date": "2026-12-01"}}}, slug, NOW
        )
        assert not {"sample", "sample_date", "notices", "advisories"}.intersection(reading)
    reading = current(
        {"alerts": [], "quality": {"gr-wilderness": {"flag": "Green", "date": "2026-12-01"}}},
        "gr-wilderness",
        NOW,
    )
    assert not {"sample", "sample_date", "notices", "advisories"}.intersection(reading)
    for site in sites.values():
        assert len(site["wc"]) <= 3
        assert all(0 <= w[0] <= 1200 and "demolished" not in w[1].lower() for w in site["wc"])


def test_water():
    sites = catalogue()
    sample = {
        "detailUrl": "/tableview",
        "code": sites["tableview"]["code"],
        "lastSampleDate": "2025-12-14",
        "shortTermFlag": "Amber",
        "enterococci": 0,
    }
    assert samples({"beaches": [sample]}, sites)["tableview"]["count"] == 0
    with pytest.raises(ValueError):
        samples({"beaches": [dict(sample, code="wrong")]}, sites)


def test_notices():
    count = '<span class="alerts-page__count">1</span>'
    card = '<article class="alert-card"><h3 class="alert-card__title">Test &amp; check</h3><a href="/tableview/"></a><a href="/big-bay/"></a></article>'
    assert notices(count + card, catalogue()) == [
        dict(sites=["big-bay", "tableview"], title="Test & check")
    ]
    with pytest.raises(ValueError):
        notices(count, catalogue())
    with pytest.raises(ValueError):
        notices("error", catalogue())


def test_triggers():
    base = {}
    before = {
        "a": dict(
            tide="Rising",
            sample_date="2026-10-02",
            wind_speed_10m=29,
            uv_index=2,
            notices=[],
            swell_wave_height=1,
        )
    }
    after = {
        "a": dict(
            tide="Falling",
            sample_date="2026-10-09",
            wind_speed_10m=35,
            uv_index=6,
            notices=["Test"],
            swell_wave_height=2,
        )
    }
    assert not changes(base, before)
    assert not changes(base, {"a": {}})
    assert {k for _, k, _ in changes(base, after)} == {
        "falling",
        "notice",
        "wind",
        "uv",
        "swell",
        "sample",
    }
    assert not changes(base, after)
    assert changes(base, before)[0][1] == "rising"


async def test_cooldown():
    sess = MagicMock()
    response = sess.get.return_value.__aenter__.return_value
    response.status = 429
    response.headers = {"Retry-After": "3600"}
    client = Client(sess)
    for k in ("alerts", "quality"):
        with pytest.raises(Down) as e:
            await client.read(k, {}, [])
        assert e.value.retry >= 3599
    assert sess.get.call_count == 1


async def test_cache():
    sess = MagicMock()
    response = sess.get.return_value.__aenter__.return_value
    response.status = 200
    response.text.return_value = '<span class="alerts-page__count">0</span>'
    client = Client(sess)
    for _ in range(2):
        assert (await client.read("alerts", catalogue(), DEFAULT))[0] == []
    assert sess.get.call_count == 1
