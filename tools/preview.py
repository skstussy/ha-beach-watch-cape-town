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


def demo(kzn=False, national=False, favourites=None):
    sites = catalogue()
    now = datetime(2026, 12, 17, 9, 30, tzinfo=SAST)
    selected = DEFAULT + ["gr-wilderness", "gr-hartenbos"]
    if kzn:
        selected[4:6] = ["kzn-umdloti", "kzn-margate"]
    if national:
        selected = [
            "big-bay",
            "gr-wilderness",
            "kzn-umdloti",
            "za-langebaan",
            "za-grotto",
            "za-hobie",
            "za-sodwana",
            "za-nolloth",
        ]
    if favourites:
        selected = list(favourites)
    marine, air = {}, {}
    for i, k in enumerate(selected):
        s = sites[k]
        grid = [s["lat"] - 0.06, s["lon"] - 0.02]
        hours, weather, sun = {}, {}, {}
        for n in range(-24, 168):
            h = (now.replace(hour=0, minute=0) + timedelta(hours=n)).strftime("%Y-%m-%dT%H:00")
            v = math.sin(n / 5 + i)
            hours[h] = dict(
                sea_level_height_msl=round(0.8 * math.cos((n - 12 - i * 0.2) * math.pi / 6.21), 3),
                wind_wave_height=0.56 + 0.14 * v,
                wind_wave_period=4.5 + v,
                wind_wave_direction=186,
                ocean_current_velocity=0.52 + 0.1 * v,
                ocean_current_direction=33,
                wave_height=1.6 + 0.2 * v,
                swell_wave_height=1.2 + 0.2 * v,
                swell_wave_period=10 + v,
                swell_wave_direction=216,
                sea_surface_temperature=17.4 + i * 0.68 + v,
            )
            wind = (
                20 + 19 * max(0, math.sin((n % 24 - 8) * math.pi / 12))
                if k in ("big-bay", "gr-wilderness", "kzn-umdloti", "za-langebaan")
                else 17 + 5 * v
            )
            weather[h] = dict(
                apparent_temperature=24 + v,
                precipitation=0,
                cloud_cover=30 + 8 * v,
                visibility=26800 + 4000 * v,
                temperature_2m=22 + v,
                weather_code=0,
                uv_index=max(0, 8 * math.sin((n % 24 - 6) * math.pi / 12)),
                wind_speed_10m=wind,
                wind_direction_10m=(s.get("facing", 180) + 65) % 360 if s.get("region") else 175,
                wind_gusts_10m=wind + 8 + 2 * v,
                precipitation_probability=5,
            )
            sun[h[:10]] = [h[:10] + "T05:28", h[:10] + "T19:54"]
        marine[k] = dict(grid=grid, hours=hours, turns=turns(hours))
        air[k] = dict(grid=grid, hours=weather, sun=sun)
    data = dict(
        air=air,
        marine=marine,
        quality={
            k: dict(date="2026-12-14", annual="Good", flag="Green", count=12)
            for k in sites
            if not sites[k].get("region")
        },
        alerts=[dict(title="Example only · Marker buoy near the wreck", sites=["tableview"])],
    )
    return dict(
        demo=True,
        trends={
            k: dict(
                rain={"24": 1.2, "48": 3.4, "72": 5.7},
                rain_at="2026-12-17T09:00+02:00",
                level=1,
                trail=[
                    dict(
                        at=f"2026-12-17T{9 - i:02}:00+02:00",
                        target="2026-12-17T14:00",
                        level=level,
                        kind="air",
                        deltas=[1 + 5 * level, -2],
                    )
                    for i, level in enumerate([1, 0, 0, 1, 2, 0])
                ],
            )
            for k in selected
        },
        timeline=[
            dict(
                title="Example notice · maintenance",
                sites=["big-bay"],
                since="2026-12-15T09:00+02:00",
                until="2026-12-16T12:30+02:00",
            )
        ],
        samples={
            k: [
                dict(date="2026-11-23", flag="Green", count=24),
                dict(date="2026-11-30", flag="Amber", count=181),
                dict(date="2026-12-07", flag="Amber", count=142),
                data["quality"][k],
            ]
            for k in selected
            if not sites[k].get("region")
        },
        revisions={
            k: {
                "2026-12-17T12:00": {"wind_speed_10m": 3.6, "swell_wave_height": -0.2},
                "2026-12-17T13:00": {"wind_speed_10m": 4.1, "uv_index": -0.3},
            }
            for k in selected
        },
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

    activities = (WEB / "activities.js").read_text("utf8").replace("export ", "")
    js = (
        "const {sports,buildSessions}=(()=>{"
        + activities
        + "\nreturn {sports,buildSessions}})();\n"
        + (WEB / "surf.js").read_text("utf8")
        + (WEB / "motion.js").read_text("utf8")
        + (WEB / "panorama.js").read_text("utf8").replace("export ", "")
        + (WEB / "studio.js").read_text("utf8").replace("export ", "")
        + (WEB / "coastal.js").read_text("utf8").replace("export ", "")
        + (WEB / "national-map.js").read_text("utf8").replace("export ", "")
        + (WEB / "explore.js").read_text("utf8").replace("export ", "")
        + (WEB / "experience.js").read_text("utf8").replace("export ", "")
        + (WEB / "horizon.js").read_text("utf8").replace("export ", "")
        + (WEB / "beach-day.js").read_text("utf8").replace("export ", "")
        + js.split(";", 11)[11]
    )
    js = js.replace(
        "const embeddedLine = null;",
        "const embeddedLine = " + (WEB / "shoreline.json").read_text() + ";",
    )
    js = js.replace('const hdRoot = "/ha_beach_watch_cape_town/hd/";', 'const hdRoot = "";')
    garden = json.loads((WEB / "garden.json").read_text("utf8"))["features"]
    js = js.replace(
        "const embeddedGarden = null;",
        "const embeddedGarden = " + json.dumps(garden).replace("<", "\\u003c") + ";",
    )

    kzn = json.loads((WEB / "kzn.json").read_text("utf8"))["features"]
    js = js.replace(
        "const embeddedKzn = null;",
        "const embeddedKzn = " + json.dumps(kzn).replace("<", "\\u003c") + ";",
    )

    national = json.loads((WEB / "national.json").read_text("utf8"))["features"]
    js = js.replace(
        "const embeddedNational = null;",
        "const embeddedNational = " + json.dumps(national).replace("<", "\\u003c") + ";",
    )

    def uri(asset, mime):
        return (
            "data:image/"
            + mime
            + ";base64,"
            + base64.b64encode((WEB / asset).read_bytes()).decode()
        )

    css = css.replace("coast.svg", uri("coast.svg", "svg+xml"))
    css = css.replace("session.svg", uri("session.svg", "svg+xml"))
    # Decode each sheet once, keeping large data URLs out of the card's redraw path.
    sheets = {}
    for coast in (
        "coasts-east.webp",
        "coasts-west.webp",
        "landmarks-cape.webp",
        "landmarks-coast.webp",
        "coastal-skies.webp",
        *(asset.name for asset in sorted(WEB.glob("beaches-*.webp"))),
    ):
        sheets[coast] = base64.b64encode((WEB / coast).read_bytes()).decode()
        css = css.replace(coast, "${demoSheets['" + coast + "']}")
    js = (
        "const demoSheets = "
        + json.dumps(sheets)
        + """
for(const [name,raw] of Object.entries(demoSheets)){
  const data=atob(raw), bytes=new Uint8Array(data.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i);
  demoSheets[name]=URL.createObjectURL(new Blob([bytes],{type:"image/webp"}));
}
"""
        + js
    )
    js = (
        js.replace("${root}cape.webp", uri("cape.webp", "webp"))
        .replace("${root}national-relief.webp", uri("national-relief.webp", "webp"))
        .replace("${root}kzn-relief.webp", uri("kzn-relief.webp", "webp"))
        .replace("${root}garden-relief.webp", uri("garden-relief.webp", "webp"))
        .replace("${root}icon.png", uri("icon.png", "png"))
        .replace(
            '<link rel="stylesheet" href="${root}beach.css?v=2.5.0">', "<style>" + css + "</style>"
        )
    )
    if (WEB / "shore.json").exists():
        shore = json.loads((WEB / "shore.json").read_text("utf8"))["features"]
        assert "const embeddedShore = null;" in js
        js = js.replace(
            "const embeddedShore = null;",
            "const embeddedShore = "
            + json.dumps(shore, ensure_ascii=True).replace("<", "\\u003c")
            + ";",
        )
    return (
        """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Beach Watch ZA · South Africa · Demo</title>
<style>body{background:#041623;margin:0 auto;font:13px system-ui;max-width:1030px;color:#ffe2ad}aside{padding:10px;text-align:center}beach-watch-cape-town{display:block}</style>
<aside>Offline preview · Sample data only · Links open external sites or your phone dialler</aside>
<beach-watch-cape-town></beach-watch-cape-town><script>"""
        + js
        + """</script><script>
const mock="""
        + json.dumps(data or demo(), allow_nan=False).replace("<", "\\u003c")
        + """;
const card=document.querySelector("beach-watch-cape-town");
card.setConfig({tab:"activities",start:"big-bay",activity:"kite"});card.hass={config:{latitude:-33.92,longitude:18.42},states:{demo:{attributes:{beach_watch_cape_town:true,favourites:Object.fromEntries(mock.selected.map(k=>[k,mock.sites[k].name]))}}},callWS:async()=>mock};
</script></html>"""
    )


def with_hd(html, keys=None):
    """Embed the WebPs once for the self-contained downloadable previews."""
    assets = "".join(
        f'<script type="application/octet-stream" id="hd-{p.stem}">data:image/webp;base64,'
        + base64.b64encode(p.read_bytes()).decode()
        + "</script>"
        for p in sorted((WEB / "hd").glob("*.webp"))
        if not keys or p.stem in keys
    )
    return html.replace('const hdRoot = "";', 'const hdRoot = "#";').replace(
        "<beach-watch-cape-town>", assets + "<beach-watch-cape-town>", 1
    )


def map_preview():
    """Standalone review with the full interactive map open and simulated forecasts."""
    return (
        render(demo(national=True))
        .replace('tab:"activities"', 'tab:"atlas",national:true')
        .replace(
            "Offline preview · Sample data only · Links open external sites or your phone dialler",
            "Beach Watch ZA 2.5.0 · Offline preview · Sample forecasts",
        )
    )


def review_preview():
    """Switch sample snapshots locally, without changing the integration or fetching data."""
    sample = demo(national=True)
    # Bounded fictional history for reviewing the trend controls without backfill.
    sample["retention"] = 90
    from custom_components.ha_beach_watch_cape_town.history import METRICS

    sample["revisions"] = {}
    for k in sample["selected"]:
        changes = sample["revisions"][k] = {}
        for source, fields in METRICS.items():
            for hour, values in sample[source][k]["hours"].items():
                row = changes.setdefault(hour, {})
                for key in fields:
                    if values.get(key) is not None:
                        row[key] = {
                            "wind_speed_10m": -4,
                            "wind_gusts_10m": -5,
                            "swell_wave_height": 0.2,
                            "temperature_2m": 2,
                            "sea_surface_temperature": 0.4,
                        }.get(key, 0)
    sample["daily"] = {}
    end = datetime.fromisoformat(sample["now"]).date()
    for i, k in enumerate(sample["selected"]):
        sample["daily"][k] = {
            (end - timedelta(days=n)).isoformat(): dict(
                sea=round(17 + i * 0.7 + math.sin(n / 5 + i), 1),
                swell=round(1.4 + 0.45 * math.cos(n / 3 + i), 2),
                wind=round(21 + 6 * math.sin(n + i), 1),
                x=-7,
                y=3,
            )
            for n in range(90)
            if n not in (6, 21)
        }
    sample["phones"] = {"coast": "My iPhone · A2F91B", "bay": "My iPhone · C7D45F"}
    sample["phone_details"] = {
        k: dict(
            name="My iPhone", model="iPhone17,5", added=stamp, code=code, duplicate=True, route=kind
        )
        for k, stamp, code, kind in [
            ("coast", "12 Dec 2026 · 08:15", "A2F91B", "entity"),
            ("bay", None, "C7D45F", "registration"),
            ("old", "06 Jun 2024 · 17:08", "D221EF", "unavailable"),
        ]
    }
    variants = []
    for label, hour, minute, code in [
        ("Day", 9, 30, 0),
        ("Waves", 12, 30, 1),
        ("Sunrise", 5, 37, 0),
        ("Sunset", 19, 43, 1),
        ("Storm", 15, 20, 95),
        ("Rain", 14, 30, 61),
        ("Mist", 7, 5, 45),
        ("Night", 21, 15, 0),
        ("Overcast night", 23, 37, 3),
    ]:
        now = datetime.fromisoformat(sample["now"]).replace(hour=hour, minute=minute)
        values = {k: current(sample, k, now) for k in sample["selected"]}
        for reading in values.values():
            reading["weather_code"] = code
            if label in ("Storm", "Waves"):
                storm = label == "Storm"
                reading.update(
                    swell_wave_height=4.8 if storm else 3.6,
                    swell_wave_period=6 if storm else 8,
                    wind_speed_10m=62 if storm else 32,
                    wind_gusts_10m=81 if storm else 42,
                    precipitation_probability=95 if storm else 0,
                    uv_index=1 if storm else 8,
                )
            if label in ("Sunrise", "Sunset", "Night", "Overcast night"):
                reading["uv_index"] = 0
        variants.append({"label": label, "now": now.isoformat(), "snap": values})
    buttons = "".join(
        f'<button data-scene="{v["label"].lower()}" aria-pressed="{str(i == 0).lower()}">{v["label"]}</button>'
        for i, v in enumerate(variants)
    )
    controls = (
        """
<style>
aside{color:#b5cee0;font-size:12px}
@media(max-width:600px){
 aside div[role=group],aside .exampleOptions{justify-content:flex-start;flex-wrap:nowrap;overflow-x:auto;padding:2px 0}
 aside div button{flex:none}
}
aside button{border:1px solid #395f75;background:#102a3e;border-radius:18px;color:white;padding:8px 13px;cursor:pointer}
aside button:hover{border-color:#74eadb}
aside button[aria-pressed=true]{background:#74eadb;color:#062737}
aside div{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:9px}
aside .exampleOptions button{background:transparent;border-color:#254358;color:#bae4ee}
aside .exampleOptions button[aria-pressed=true]{color:#74eadb;border-color:#74eadb}
body.previewWall {max-width:1680px}
beach-watch-cape-town.darkSample {
    --primary-text-color:#f4eef5;--secondary-text-color:#c4b9d2;--card-background-color:#191525;
    --secondary-background-color:#282134;--primary-color:#aa77ff;--divider-color:#524c60
}</style>
<div id="previewTours" role="group" aria-label="Explore v2.5.0">
<button data-tour="today">Best beach today</button>
<button data-tour="map">Map filters</button>
<button data-tour="family">Family beaches</button>
<button data-tour="compare">Compare beaches</button>
<button data-tour="guide">Facility sources</button>
<button data-tour="settings">Display settings</button></div>
<div role="group" aria-label="Sample conditions">"""
        + buttons
        + """</div>
<div class="exampleOptions"><button id="sampleWall" aria-pressed="false">Wall display</button>
<button id="sampleTheme" aria-pressed="false">Dark HA theme</button>
<button id="examplePhone" aria-pressed="false">Simulate phone</button></div>"""
    )
    script = (
        """<script>
const variants="""
        + json.dumps(variants, allow_nan=False).replace("<", "\\u003c")
        + """;
const example=document.getElementById("examplePhone");
example.onclick=()=>{
    mock.phone=mock.phone?null:"coast";
    mock.simulatedPhone=!!mock.phone;
    example.setAttribute("aria-pressed",String(!!mock.phone));
    mock.events=[];
    card.draw();
};
const sampleTheme=document.getElementById("sampleTheme");
sampleTheme.onclick=()=>{
    const darkMode=card.classList.toggle("darkSample");
    card.hass={...card.h,themes:{darkMode}};
    sampleTheme.setAttribute("aria-pressed",String(darkMode));
};
const sampleWall=document.getElementById("sampleWall");
function syncWall(){
    const wall=card.el.dataset.layout==="wall";
    sampleWall.setAttribute("aria-pressed",String(wall));
    document.body.classList.toggle("previewWall",wall);
}
sampleWall.onclick=()=>{
    card.saveView({screen:card.el.dataset.layout==="wall"?"Automatic":"Wall panel"});
    card.click("tab:coast");
};
new MutationObserver(syncWall).observe(card.el,{attributes:true,attributeFilter:["data-layout"]});
syncWall();
function tour(name){
    if(!card.data)return requestAnimationFrame(()=>tour(name));
    card.dialog=null;
    card.fullMap=false;
    card.resetDiscovery();
    card.slug="big-bay";
    card.activeSport="run";
    if(["today","compare"].includes(name)){
        const book=mock.book??={};
        const choices=book.choices??={};
        // Fictional, per-beach travel examples, preserving any edits made in this preview.
        for(const [k,minutes] of [["big-bay",25],["za-langebaan",90],["za-grotto",110]]){
            if(!choices[k])choices[k]={...card.ruleFor(k,"run"),travel:minutes};
        }
    }
    if(name==="today"){card.click("compare:today");window.scrollTo(0,0);}
    else if(name==="guide"){
        card.click("details:boulders-beach");
        const sources=card.el.querySelector(".visitSources");
        if(sources){sources.open=true;sources.scrollIntoView({block:"center"});}
    }else if(name==="settings")card.click("dialog:custom");
    else {
        card.zaMore=name==="map";
        card.zaGallery=name==="family";
        if(name==="family")card.zaFilters=new Set(["wc","guard","parking"]);
        if(name==="compare"){
            card.zaComparing=true;
            card.zaCompare=["big-bay","gr-wilderness","boulders-beach"];
        }
        card.click("za:discover");
    }
}
const tours=document.querySelectorAll("[data-tour]");
tours.forEach(b=>b.onclick=()=>tour(b.dataset.tour));
const choices=document.querySelectorAll("aside button[data-scene]");
choices.forEach((button,i)=>button.onclick=()=>{
    choices.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    const {now,snap}=variants[i];
    Object.assign(mock,{now,snap});
    card.dialog=null;
    card.fullMap=false;
    card.click("tab:coast");
});
const startScene=[...choices].find(b=>b.dataset.scene===location.hash.slice(1));
if(startScene) startScene.click();
else [...tours].find(b=>b.dataset.tour===location.hash.slice(1))?.click();
</script>"""
    )
    return (
        render(sample)
        .replace('tab:"activities"', 'tab:"coast"')
        .replace("Offline preview · Sample data only", "Beach Watch ZA v2.5.0 · Sample data")
        .replace("</aside>", controls + "</aside>")
        .replace("</html>", script + "</html>")
    )


if __name__ == "__main__":
    from playwright.sync_api import sync_playwright

    dest = ROOT / "dist"
    dest.mkdir(exist_ok=True)
    (ROOT / "docs").mkdir(exist_ok=True)
    (dest / "Beach-Watch-ZA-2.5.0-Map.html").write_text(with_hd(map_preview()), encoding="utf8")
    f = dest / "Beach-Watch-ZA-2.5.0.html"
    f.write_text(
        with_hd(review_preview()),
        encoding="utf8",
    )
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        p = b.new_page(viewport={"width": 720, "height": 960})
        p.on("pageerror", lambda e: print(e))
        p.goto(f.as_uri())
        p.set_default_timeout(10000)
        p.locator("ha-card").screenshot(path=dest / "today.png")
        p.get_by_role("button", name="Night", exact=True).click()
        p.locator("ha-card").screenshot(path=dest / "night.png")
        p.get_by_role("button", name="Overcast night").click()
        p.set_viewport_size({"width": 375, "height": 900})
        p.locator("ha-card").screenshot(path=dest / "overcast.png")
        p.get_by_role("button", name="Day", exact=True).click()
        p.set_viewport_size({"width": 720, "height": 960})
        p.locator(".picker select").select_option("kzn-umdloti")
        p.locator('nav button[data-a="tab:activities"]').click()
        p.locator("ha-card").screenshot(path=dest / "kzn-planner.png")
        p.locator('nav button[data-a="tab:atlas"]').click()
        p.locator('[data-a="zoom:coast"]').click()
        p.locator('[data-a="layer:all"]').click()
        p.locator("ha-card").screenshot(path=dest / "kzn-overview.png")
        p.set_viewport_size({"width": 375, "height": 900})
        p.locator("ha-card").screenshot(path=dest / "kzn-phone.png")
        p.set_viewport_size({"width": 720, "height": 960})
        p.locator('[data-a="layer:all"]').click()
        for stop in ("za-nolloth", "za-hobie", "za-langebaan", "za-grotto", "za-vidal"):
            p.locator(".picker select").select_option(stop)
            p.locator('[data-a="zoom:coast"]').click()
            p.locator('[data-a="layer:all"]').click()
            p.locator("ha-card").screenshot(path=dest / (stop + ".png"))
            p.locator('[data-a="layer:all"]').click()
        p.locator(".picker select").select_option("big-bay")
        for name in ("activities", "coast", "guide", "cams", "tides", "best", "atlas", "mobile"):
            if name == "mobile":
                p.set_viewport_size({"width": 375, "height": 940})
            tab = "coast" if name == "mobile" else name
            p.locator(f'nav button[data-a="tab:{tab}"]').click()
            p.locator("ha-card").screenshot(path=dest / (name + ".png"))
        p.locator('nav button[data-a="tab:activities"]').click()
        p.locator("ha-card").screenshot(path=dest / "mobile4.png")
        p.set_viewport_size({"width": 1030, "height": 960})
        p.screenshot(path=dest / "kite4.png")
        p.locator(".picker select").select_option("gr-wilderness")
        p.locator("ha-card").screenshot(path=dest / "garden4.png")
        p.locator('nav button[data-a="tab:atlas"]').click()
        p.set_viewport_size({"width": 375, "height": 940})
        p.locator("ha-card").screenshot(path=dest / "phone-atlas.png")
        p.locator('[data-a="zoom:coast"]').click()
        p.locator("ha-card").screenshot(path=dest / "gr-mobile.png")
        p.set_viewport_size({"width": 750, "height": 980})
        p.locator("ha-card").screenshot(path=dest / "garden-route.png")
        p.locator('[data-a="layer:all"]').click()
        p.locator("ha-card").screenshot(path=dest / "gr-all.png")
        if (dest / "live4.json").exists():
            p = b.new_page(viewport={"width": 680, "height": 920})
            p.on("pageerror", lambda e: print(e))
            live = json.loads((dest / "live4.json").read_text(encoding="utf8"))
            live["sites"] = catalogue()
            p.set_content(render(live))
            p.locator("ha-card").screenshot(path=dest / "real.png")
            p.locator('nav button[data-a="tab:best"]').click()
            p.locator("ha-card").screenshot(path=dest / "real-best.png")
        b.close()
