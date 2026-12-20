"""National map, only beach destinations, and custom forecasts."""

from types import SimpleNamespace

import pytest
from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town import Runtime
from custom_components.ha_beach_watch_cape_town.const import (
    DOMAIN,
    MAX_FAVOURITES,
    catalogue,
    city_site,
)
from custom_components.ha_beach_watch_cape_town.coordinates import parse_pins
from custom_components.ha_beach_watch_cape_town.guide import FULL, PILOT
from tools.preview import map_preview


def test_beaches_and_guide():
    sites = catalogue()
    assert FULL.isdisjoint(PILOT) and FULL | PILOT <= sites.keys()
    assert len({s["name"] for s in sites.values()}) == len(sites)
    assert len({(s["lat"], s["lon"]) for s in sites.values()}) == len(sites)
    assert all(
        s["kind"] == "beach" and "tidal-pool" not in k and "za-ref-" not in k
        for k, s in sites.items()
    )
    assert all("pool" not in s["name"].casefold() for s in sites.values())
    assert sites["camps-bay-central"]["pool"][1] == "Camps Bay Tidal Pool"
    assert sites["za-hobie"]["award"] == "Full award" and "roster" not in sites["za-hobie"]
    assert sites["kzn-scottburgh"]["award"] == "Pilot site"
    assert sites["gr-myoli"]["patrol_window"] == ["2026-12-02", "2027-01-31", 10, 18]
    assert sites["kzn-ushaka"]["nearby"]["shower"]["metres"] <= 400
    assert sites["za-osm-n12987636647"]["name"] == "Doonside Beach"


def test_custom_and_retired():
    sites = catalogue()
    selected = list(sites)[: MAX_FAVOURITES - 1]
    raw = "My beach, -33.82731, 18.47976"
    pins = parse_pins(raw, sites, selected)
    key = next(iter(pins))
    assert not city_site(key)
    assert key in parse_pins(raw.replace("My beach", "New name"), sites, selected)
    for invalid in (
        "Test, nan, 25",
        "Inland, -26.2, 28.1",
        "Outside, -44, 12",
        raw + "\n" + raw,
        "<tag>, -33.82731, 18.47976",
    ):
        with pytest.raises(ValueError):
            parse_pins(invalid, sites, selected)
    entry = SimpleNamespace(options=dict(beaches=selected + ["st-james-tidal-pool"], pins=pins))
    rt = Runtime(SimpleNamespace(data={DOMAIN: None}), entry, sites)
    assert rt.retired == 1 and len(rt.selected) == 16 and rt.selected[-1] == key
    assert rt.sites[key]["name"] == "My beach"


def test_map_preview(tmp_path):
    file = tmp_path / "map.html"
    file.write_text(map_preview(), "utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport=dict(width=1030, height=950))
        page.set_default_timeout(5500)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda q: errors.append(q.url) if q.url.startswith("http") else None)
        page.goto(file.as_uri())
        page.locator(".zaInspect").wait_for()

        def click(key):
            page.locator(f'[data-a="za:{key}"]').first.click()

        def count():
            return page.evaluate("card.zaGroups.reduce((n,g)=>n+g.keys.length,0)")

        filters = page.locator(".zaFilter")
        for width in [1030, 375, 310, 770]:
            page.set_viewport_size(dict(width=width, height=950))
            page.wait_for_timeout(180)
            assert page.evaluate("card.el.scrollWidth<=card.el.clientWidth+1")
            assert count() == 221
        for f, n in [("flag", 33), ("pilot", 11), ("wc", 113), ("guard", 28), ("art", 76)]:
            filters.select_option(f)
            assert count() == n
        assert page.locator(".zaGallery button").count() == 76
        tile = page.locator(".zaGallery button").first
        assert tile.bounding_box()["height"] >= 96
        assert tile.evaluate("e=>e.scrollHeight<=e.clientHeight+1")
        assert page.evaluate(
            "Object.keys(card.data.sites).every(k=>!card.data.sites[k].award || Object.hasOwn(beachScenes,k))"
        )
        filters.select_option("flag")
        click("region/0")
        assert count() == 0 and page.locator(".zaOpen").is_visible()
        click("all/reset")
        click("favourites")
        assert count() == 8
        click("favourites")
        click("group/0")
        assert page.evaluate("card.zaScale>1")
        click("all/reset")
        click("region/3")
        assert count() == 61
        page.locator(".zaFind input").fill("Umhlanga main")
        page.locator(".zaHits button").first.click()
        assert "Umhlanga" in page.locator(".zaName").inner_text()
        assert "Historical" in page.locator(".zaReport").inner_text()
        click("confirm")
        click("save")
        assert page.evaluate("card.data.selected.length") == 9
        page.locator(".zaActions [data-a='tab:activities']").click()
        page.locator(".sessionHero").wait_for()
        page.locator('nav [data-a="tab:atlas"]').click()
        click("all/reset")
        click("gps")
        page.locator(".zaGPS input[name=lat]").fill("-26.2")
        page.locator(".zaGPS input[name=lon]").fill("28.1")
        page.locator(".zaGPS button").click()
        assert "2 km" in page.locator(".zaGPS [role=status]").inner_text()
        page.locator(".zaGPS input[name=lat]").fill("-33.82731")
        page.locator(".zaGPS input[name=lon]").fill("18.47976")
        page.locator(".zaGPS button").click()
        page.locator(".zaCopy input").fill("Test Beach")
        page.locator(".zaCopy button").click()
        assert "Test Beach" in page.locator(".zaInspect").inner_text()
        page.locator(".zaThumbnail").click()
        assert "Test Beach" in page.locator(".guideBanner").inner_text()
        assert page.locator(".zaVisit").count() == 1
        assert not errors
        browser.close()
