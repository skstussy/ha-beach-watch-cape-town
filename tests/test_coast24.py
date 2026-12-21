"""Regression coverage for the Beach Day 2.4 views and the two-run history."""

from copy import deepcopy
from datetime import datetime

from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town.history import forecast_runs
from tools.day_preview import preview


def test_coast_history():
    now = datetime.fromisoformat("2026-12-17T09:30:00+02:00")
    stamp = "2026-12-17T09:00"
    k = "big-bay"
    d = {
        kind: {k: {"hours": {stamp: {field: 1}}, "grid": [-33, 18]}}
        for kind, field in (("air", "wind_speed_10m"), ("marine", "swell_wave_height"))
    }
    other = deepcopy(d)
    other["air"][k]["hours"][stamp]["wind_speed_10m"] = 10
    assert forecast_runs([d, other], d, now) == {k: [{stamp: {}}, {stamp: {"wind_speed_10m": 10}}]}
    other["marine"][k]["grid"] = [-34, 18]
    assert not forecast_runs([other, d], d, now)
    assert not forecast_runs([{}], d, now)
    assert not forecast_runs([d], {**d, "marine": None}, now)


def test_beach_week_and_wall(tmp_path):
    dest = tmp_path / "coast.html"
    dest.write_text(preview(hd=False), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(offline=True, viewport={"width": 390, "height": 840})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(dest.as_uri())
        page.wait_for_function("window.ready")
        js = page.evaluate

        def tap(action):
            page.locator(f'[data-a="{action}"]').first.click()

        def fits():
            assert js("card.el.scrollWidth <= card.el.clientWidth+1")

        # Resize the same live scene. A phone crops the left side of the
        # panorama, so the original desktop path would leave the viewport.
        for width in (390, 1120, 390):
            page.set_viewport_size({"width": width, "height": 840})
            page.wait_for_function("""() => {
              const boat=card.el.querySelector(".bdHero bwza-action");
              if(!boat?.sail)return false;
              const art=boat.getBoundingClientRect(), frame=boat.parentElement.getBoundingClientRect();
              const {size,x,span}=boat.sail;
              return size>=.86 && span>0 &&
                art.left+(x-18*size)*art.width/900>=frame.left &&
                art.left+(x+span+20*size)*art.width/900<=frame.right &&
                (frame.width>750 ? span>128 : span<=128)
            }""")
        assert "Consistent" in page.locator(".bdConfidence").inner_text()
        assert js("card.dayMatches(0)[0].k==='big-bay'")
        js("""() => {
          const p=card.dayMatches(0)[0];
          for (const r of p.w.rows) card.data.runs[p.k][0][r.t].weather_code=95;
          card.draw()
        }""")
        assert "Changing" in page.locator(".bdConfidence").inner_text()
        js("card.data.runs={};card.draw()")
        assert "Building history" in page.locator(".bdConfidence").inner_text()
        assert js("""() => {
          const k="clifton-fourth-beach",r={wind:14,wind_direction_10m:135,shore:{delta:130}};
          return card.exposure(k,"run",[r]).adjust>0 && !card.exposure(k,"kite",[r]).lee &&
            !card.exposure("big-bay","run",[r]).lee
        }""")
        tap("bdSheet")
        assert page.locator(".beachSheet[open] .sheetNumbers b").count() == 6
        tap("bdDismiss")
        page.locator(".beachSheet").wait_for(state="detached")
        page.click("#weekTour")
        assert page.locator(".coastDate").count() == 7
        fits()
        tap("bdSpan:weekend")
        assert page.locator(".coastDate").count() == 2
        assert "Sat" in page.locator(".coastWeek").inner_text()
        js("() => {window.beforeSave=card.editBook; card.editBook=v=>{window.intent=v}}")
        page.locator(".coastDate").first.locator('[data-a^="bdSave:"]').click()
        assert js("intent.day===card.dayMatches(2)[0].day && !intent.alerts.length")
        js("() => {card.editBook=window.beforeSave}")
        page.click("#shiftTour")
        assert page.locator(".coastSwap .hPick").count() > 0
        assert "No longer matches" in page.locator(".tripSnapshot").inner_text()
        assert page.locator(".journeyTime").inner_text() == "Recheck before leaving"
        assert js("card.trips.length===1 && card.trips[0].id==='sample'")
        fits()
        page.click("#mapTour")
        tap("wxStep:now")
        tap("wxStep:1")
        assert js("card.wxOffset===1 && !card.wxTimer")
        assert page.locator(".wxSunTrack i").count() == 48
        assert page.locator(".wxFilm button").count() == js("card.data.selected.length")
        for layer in ("wind", "waves", "sea", "rain", "clouds", "fit"):
            tap("wxLayer:" + layer)
            assert not js("""() => {
              const svg=card.el.querySelector(".wxChart svg").cloneNode(true);
              svg.querySelector("image").removeAttribute("href");
              return /NaN|undefined/.test(svg.outerHTML)
            }""")
            fits()
        page.locator(".wxFilm button").nth(8).click()
        assert js("card.wxSite===mock.selected[8]")
        tap("wxStep:now")
        tap("wxStep:-1")
        assert js("card.wxOffset===0")
        js("card.wxOffset=47")
        tap("wxStep:1")
        assert js("card.wxOffset===47")
        js("card.c.wall_presence='binary_sensor.office';card.c.wall_seconds=12")
        page.click("#wallTour")
        assert js("card.wallSeconds()===12")
        assert "Leave in" in page.locator(".wallTrip").inner_text()
        js("card.trips[0].score=-1; card.updateWallTrip()")
        assert "Recheck before leaving" in page.locator(".wallTrip").inner_text()

        def presence(state):
            js(
                """value=>{card.hass={...card.h,states:{...card.h.states,
              'binary_sensor.office':{state:value,attributes:{}}}}}""",
                state,
            )

        presence("off")
        assert page.locator(".wallIdle").count() == 1
        assert page.locator(".wallScene .panorama").count() == 0
        presence("on")
        assert page.locator(".wallScene .panorama").count() == 1
        tap("bdExit")
        assert not errors
        browser.close()
