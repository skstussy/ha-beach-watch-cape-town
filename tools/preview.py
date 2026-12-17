"""Generate a self-contained card demo. All forecasts and advisories are fictional."""

import base64
import json
import math
import sys
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from custom_components.ha_beach_watch_cape_town.const import DEFAULT, INTERVALS, TRIGGERS, catalogue  # noqa: E402
from custom_components.ha_beach_watch_cape_town.model import SAST, current, turns  # noqa: E402

WEB = ROOT / "custom_components/ha_beach_watch_cape_town/www"


def demo():
    sites = catalogue()
    now = datetime(2026, 12, 17, 9, 30, tzinfo=SAST)
    selected = DEFAULT
    marine, air = {}, {}
    for i, k in enumerate(selected):
        s = sites[k]
        grid = [s["lat"] - 0.06, s["lon"] - 0.02]
        hours, weather, sun = {}, {}, {}
        for n in range(-24, 96):
            h = (now.replace(hour=0, minute=0) + timedelta(hours=n)).strftime("%Y-%m-%dT%H:00")
            v = math.sin(n / 5 + i)
            hours[h] = dict(
                sea_level_height_msl=round(0.8 * math.cos((n - 12 - i * 0.2) * math.pi / 6.21), 3),
                wave_height=1.6 + 0.2 * v,
                swell_wave_height=1.2 + 0.2 * v,
                swell_wave_period=10 + v,
                swell_wave_direction=216,
                sea_surface_temperature=17.4 + i * 0.68 + v,
            )
            weather[h] = dict(
                temperature_2m=22 + v,
                weather_code=0,
                uv_index=max(0, 8 * math.sin((n % 24 - 6) * math.pi / 12)),
                wind_speed_10m=17 + 5 * v,
                wind_direction_10m=146,
                wind_gusts_10m=27 + 4 * v,
                precipitation_probability=5,
            )
            sun[h[:10]] = [h[:10] + "T05:28", h[:10] + "T19:54"]
        marine[k] = dict(grid=grid, hours=hours, turns=turns(hours))
        air[k] = dict(grid=grid, hours=weather, sun=sun)
    data = dict(
        air=air,
        marine=marine,
        quality={k: dict(date="2026-12-14", annual="Good", flag="Green", count=12) for k in sites},
        alerts=[dict(title="Example only · Marker buoy near the wreck", sites=["tableview"])],
    )
    return dict(
        demo=True,
        phones={"test": "Demo phone"},
        watched=[],
        labels=TRIGGERS,
        events=["notice", "shark", "wind"],
        sites=sites,
        now=now.isoformat(),
        selected=selected,
        **data,
        snap={k: current(data, k, now) for k in selected},
        health={k: dict(minutes=d, last=now.isoformat()) for k, (d, _) in INTERVALS.items()},
        requests={k: 1 for k in data},
    )


def render(data=None):
    js = (WEB / "beach-watch.js").read_text("utf8")
    css = (WEB / "beach.css").read_text("utf8")

    def uri(asset, mime):
        return (
            "data:image/"
            + mime
            + ";base64,"
            + base64.b64encode((WEB / asset).read_bytes()).decode()
        )

    css = css.replace("coast.svg", uri("coast.svg", "svg+xml"))
    js = (
        js.replace("${root}cape.webp", uri("cape.webp", "webp"))
        .replace("${root}icon.png", uri("icon.png", "png"))
        .replace(
            '<link rel="stylesheet" href="${root}beach.css?v=0.2.0">', "<style>" + css + "</style>"
        )
    )
    return (
        """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Beach Watch Cape Town · Demo</title>
<style>body{background:#041623;margin:0 auto;font:13px system-ui;max-width:720px;color:#ffe2ad}aside{padding:10px;text-align:center}beach-watch-cape-town{display:block}</style>
<aside>Offline preview · Sample data only · Links open external sites or your phone dialler</aside>
<beach-watch-cape-town></beach-watch-cape-town><script>"""
        + js
        + """</script><script>
const mock="""
        + json.dumps(data or demo(), allow_nan=False).replace("<", "\\u003c")
        + """;
const card=document.querySelector("beach-watch-cape-town");
card.setConfig({});card.hass={states:{demo:{attributes:{beach_watch_cape_town:true,favourites:Object.fromEntries(mock.selected.map(k=>[k,mock.sites[k].name]))}}},callWS:async()=>mock};
</script></html>"""
    )


if __name__ == "__main__":
    from playwright.sync_api import sync_playwright

    dest = ROOT / "dist"
    dest.mkdir(exist_ok=True)
    (ROOT / "docs").mkdir(exist_ok=True)
    f = dest / "beach-watch-cape-town-preview.html"
    f.write_text(render(), encoding="utf8")
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        p = b.new_page(viewport={"width": 720, "height": 960})
        p.on("pageerror", lambda e: print(e))
        p.goto(f.as_uri())
        p.set_default_timeout(3500)
        for name in ("coast", "guide", "cams", "tides", "best", "atlas", "mobile"):
            if name == "mobile":
                p.set_viewport_size({"width": 375, "height": 940})
            tab = "coast" if name == "mobile" else name
            p.locator(f'nav button[data-a="tab:{tab}"]').click()
            p.locator("ha-card").screenshot(path=ROOT / "docs" / (name + ".png"))
        if (dest / "live.json").exists():
            p = b.new_page(viewport={"width": 680, "height": 920})
            p.on("pageerror", lambda e: print(e))
            p.set_content(render(json.loads((dest / "live.json").read_text(encoding="utf8"))))
            p.locator("ha-card").screenshot(path=dest / "real.png")
            p.locator('button[data-a="tab:best"]').click()
            p.locator("ha-card").screenshot(path=dest / "real-best.png")
        b.close()
