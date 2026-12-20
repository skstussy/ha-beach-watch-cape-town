"""Directory browsing, temporary forecasts, hourly controls and outlook cards."""

import time
from datetime import UTC, datetime
from unittest.mock import MagicMock

import pytest
from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town.providers import Client, Down
from tools.activity_preview import tour_data
from tools.preview import render


async def test_lookup_cache_and_limits():
    server = MagicMock()
    client = Client(server)
    key = "kzn-margate"
    for kind in ["air", "marine"]:
        client.cache[(kind, (key,))] = (
            time.monotonic() + 60,
            {key: {"hours": {}}},
            datetime.now(UTC),
        )
    for _ in range(6):
        assert (await client.lookup({}, key, "first"))["site"] == key
    with pytest.raises(Down, match="minute"):
        await client.lookup({}, key, "first")
    assert (await client.lookup({}, key, "second"))["site"] == key
    server.get.assert_not_called()
    client.pending.add("third")
    with pytest.raises(Down, match="already loading"):
        await client.lookup({}, key, "third")


def test_browse_and_timeline(tmp_path):
    file = tmp_path / "beaches.html"
    file.write_text(render(tour_data()), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport=dict(width=375, height=860))
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(12000)
        page.goto(file.as_uri(), timeout=60000)
        page.locator(".dayRibbon").wait_for()
        original = page.evaluate("card.data.selected")
        page.click(".browseKey")
        assert page.locator(".findTile").count() == 221
        page.select_option('[data-filter="province"]', "KwaZulu-Natal")
        page.fill(".findBar input", "margate")
        assert page.locator(".findTile").count() == 1
        page.click(".markCompare")
        page.fill(".findBar input", "umhlanga")
        page.locator(".markCompare").first.click()
        page.click('[data-a="browseSide"]')
        assert page.locator(".findTile").count() == 2
        page.locator(".getForecast").first.click()
        page.click('[data-key="kzn-margate"] .findPick')
        assert page.evaluate("[card.slug,card.tab]") == ["kzn-margate", "activities"]
        assert page.evaluate("card.data.selected") == original
        assert page.locator(".dayHour").count() == 24
        assert page.locator('.tripCtas [data-a^="book:"]').count() == 0
        page.locator(".dayHour").nth(13).click()
        assert page.locator(".activityHour").input_value() == "13"
        assert page.locator(".dayLabels").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        page.locator(".activityHour").fill("17")
        assert page.locator(".dayHour").nth(17).get_attribute("aria-pressed") == "true"
        assert "17:00" in page.locator(".sessionTitle").inner_text()
        page.click('[data-a="tab:tides"]')
        assert page.locator("tbody tr").count() == 24
        page.click('nav [data-a="tab:activities"]')
        for sport in ["swim", "surf", "kite", "fish", "dog", "family"]:
            page.select_option(".sport", sport)
            assert page.locator(".fitExplanation p").count() >= 3
        page.click(".fetchStrip button")
        assert page.locator(".installState").count() == 1
        page.click('[data-a="close"]')
        page.evaluate("""()=>{card.temporary.get(card.slug).expires=0;card.draw()}""")
        assert page.locator(".dayHour").count() == 0
        assert page.evaluate("!card.data.air[card.slug] && !card.data.snap[card.slug]")
        page.evaluate("""()=>{
          card.data.demo=false;
          card.h.callWS=async msg=>{window.last=msg;throw Error('Connection unavailable')};
        }""")
        page.click(".getForecast")
        assert "Connection unavailable" in page.locator(".offerForecast").inner_text()
        assert page.evaluate("last.action==='forecast' && last.site==='kzn-margate'")
        assert page.evaluate("card.data.selected") == original
        assert not errors
        browser.close()
