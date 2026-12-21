"""City alert scope is independent from sampling stations and activity scores."""

from datetime import datetime

import pytest

from custom_components.ha_beach_watch_cape_town.archive import update_archive
from custom_components.ha_beach_watch_cape_town.const import BASE, RETIRED, catalogue
from custom_components.ha_beach_watch_cape_town.model import (
    NOTICE_SECTORS,
    current,
    notices,
    samples,
)
from custom_components.ha_beach_watch_cape_town.outlook import notices as relevant
from custom_components.ha_beach_watch_cape_town.outlook import windows
from tools.preview import demo


def parse(*links, extra=""):
    body = "".join(f'<a class="alert-card__link" href="{url}"></a>' for url in links)
    page = (
        '<span class="alerts-page__count">1</span><article class="alert-card">'
        '<h3 class="alert-card__title">Example near Strand &amp; river</h3>'
        f"{body}{extra}</article>"
    )
    return notices(page, catalogue())


@pytest.mark.parametrize("station", NOTICE_SECTORS)
def test_sector_only_affects_its_beach(station):
    k, sector = NOTICE_SECTORS[station]
    sites = catalogue()
    assert station in RETIRED and station not in sites and k in sites
    alerts = parse(f"/{station}/", BASE + "/" + station + "?src=city")
    assert alerts == [dict(title=sector + " · Example near Strand & river", sites=[k])]
    data = dict(alerts=alerts)
    now = datetime.fromisoformat("2026-12-17T10:00+02:00")
    assert current(data, k, now)["advisories"] == 1
    for other in ("big-bay", "tableview", "strandfontein-beach", "melkbosstrand"):
        assert not relevant(data, other)
        assert current(data, other, now)["advisories"] == 0
    result = samples(
        dict(
            beaches=[
                dict(
                    detailUrl="/" + station,
                    code=sites[k]["code"],
                    shortTermFlag="Red",
                    lastSampleDate="2025-01-01",
                ),
                dict(
                    detailUrl="/" + k,
                    code=sites[k]["code"],
                    shortTermFlag="Green",
                    lastSampleDate="2025-01-02",
                ),
            ]
        ),
        sites,
    )
    assert list(result) == [k] and result[k]["flag"] == "Green"


def test_several_links_preserve_explicit_and_shared_destinations():
    notices = parse("/camps-bay-south/", "/camps-bay-north", "/tableview/")
    assert notices[0]["sites"] == ["camps-bay-central", "tableview"]
    assert not relevant(dict(alerts=notices), "big-bay")
    assert not relevant(dict(alerts=notices), "strand-lifesaving-club")


def test_missing_or_ambiguous_links_keep_review():
    # A place name in the title alone cannot override an unknown scope.
    for links in ((), ("/not-in-directory/",), ("https://example.org/tableview/",)):
        data = dict(alerts=parse(*links))
        assert data["alerts"][0]["sites"] == []
        assert relevant(data, "big-bay")
        assert not relevant(data, "gr-wilderness")
    now = datetime.fromisoformat("2026-12-17T10:00+02:00")
    for alerts in (
        parse("/tableview/", "/unknown/"),
        parse("/tableview/", extra='<span class="alert-card__beach-name">Beach</span>' * 2),
    ):
        data = dict(alerts=alerts)
        assert relevant(data, "big-bay") and relevant(data, "tableview")
        assert current(data, "tableview", now)["advisories"] == 1
        assert current(data, "big-bay", now)["advisories"] == 0
        history = {}
        update_archive(history, "alerts", alerts, now)
        assert history["timeline"][0]["sites"] == []


def test_strand_does_not_cancel_big_bay_sessions():
    data = demo()
    today = datetime.fromisoformat(data["now"]).date()
    p = dict(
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

    def matches(alerts):
        return windows(dict(data, alerts=alerts), "big-bay", "kite", p, today, None)

    expected = matches([])
    assert expected and matches(parse("/strand-pipe-surfing/")) == expected
    assert not matches(parse("/big-bay/"))
    assert not matches(parse("/strand-pipe-surfing/", "/unknown/"))
    assert not matches(None)


@pytest.mark.parametrize(
    "title,kind",
    [
        ("Warning marker buoy for the Seli 1 wreck, Table View, has been deployed", "offshore"),
        ("Water quality advisory", "water"),
        ("Beach closed", "closure"),
        ("Water quality advisory and beach closed", "closure"),
        ("Swimming prohibited due to debris", "review"),
    ],
)
def test_notice_impact_requires_resolved_scope(title, kind):
    page = (
        '<span class="alerts-page__count">1</span><article class="alert-card">'
        f'<h3 class="alert-card__title">{title}</h3>'
        '<a class="alert-card__link" href="/tableview/"></a></article>'
    )
    entry = notices(page, catalogue())[0]
    data = dict(alerts=[entry])
    assert entry.get("impact", "review") == kind
    assert relevant(data, "tableview") == [title]
    assert not relevant(data, "big-bay", "swim")
    for sport in ("swim", "family", "surf", "kite", "fish", "snorkel"):
        assert relevant(data, "tableview", sport) == [title]
    for sport in ("dog", "run", "photo"):
        assert bool(relevant(data, "tableview", sport)) == (kind not in {"water", "offshore"})
    entry["unresolved"] = True
    assert relevant(data, "big-bay", "run") == [title]
