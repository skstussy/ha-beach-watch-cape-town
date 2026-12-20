"""Build national directory and a compact coastline for offline GPS validation.

Run shore_extract.py first. All distances in this build use a conservative
upper bound of 101 km per degree longitude and 112 km per degree latitude.
"""

import json
import math
import sys
import zipfile
from collections import Counter
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point
from shapely.ops import substring

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "custom_components/ha_beach_watch_cape_town"
raw = json.loads((ROOT / "dist/shore.json").read_text())
# OSM intersections of the national and provincial borders with natural=coastline.
west = (16.4529437, -28.633041)
east = (32.8914437, -26.857892)
scale = np.array([101.0, 112.0])
line = LineString(np.array(raw["shore"]) * scale)
line = substring(line, line.project(Point(west * scale)), line.project(Point(east * scale)))
coast = line.simplify(0.045)
assert line.coords[0][0] < line.coords[-1][0]
sites = {}


def region(x, y):
    if x < 17.75758:
        return "Northern Cape"
    if x < 18.81 or (x < 18.93 and y > -34.27):
        return "West Coast" if y > -33.58 else "Cape Town"
    if x < 20.84:
        return "Overberg"
    if x < 23.6479198:
        return "Garden Route"
    if x < 30.1929952:
        return "Eastern Cape"
    return "KwaZulu-Natal" if y < -29.24 else "KZN · Far North"


def add(key, name, p, link):
    x, y = np.round(np.array(p.coords[0]) / scale, 5).tolist()
    r = region(x, y)
    sites["za-" + key] = dict(
        name=name,
        lon=x,
        lat=y,
        district="eThekwini" if r == "KwaZulu-Natal" and -30.22 < y < -29.57 else r,
        region=r,
        coast=r,
        wc=[],
        source=link,
    )


# Reviewed names only. A settlement, headland or a gap in coverage cannot
# establish that a beach exists. Keep the source feature ID to audit changes.
sys.path.insert(0, str(ROOT))
from custom_components.ha_beach_watch_cape_town.const import catalogue  # noqa: E402

existing = {k: s for k, s in catalogue().items() if not k.startswith(("za-osm-", "za-geo-"))}


def candidate(k, n, x, y, link):
    q = Point(np.array([x, y]) * scale)
    if coast.distance(q) > 0.95:
        return
    p = line.interpolate(line.project(q))
    for s in [*existing.values(), *sites.values()]:
        if math.dist(p.coords[0], scale * [s["lon"], s["lat"]]) < 0.32:
            return
    add(k, n, p, link)


# OSM natural=beach only. Exclude duplicates, pools and ambiguous names.
include = """Eersterivierstrand|Nine Mile Beach|Lala Nek Beach|Baggies Beach|Doonside Beach|Estuary Beach|Ndlovu Beach|Jabula Beach|Mission Rocks Beach|Shaka's Rock|Sheffield Beach|Mdumbi Beach|Leentjies Klip|East Beach|Lucien Beach|Yellow Sands|Third beach|Long Beach|Bead Beach|Bosbokstrand|Poortjies Beach (Lagoon)|Spoegriviermond|Shelley Bay|Sunset Beach|Britannia Beach|Derdesteen Beach|Bananna Beach|VanRiebeekstrand Beach|Haakgat Beach|Maclear Beach|Skuitbaai|Mossel River Beach|Eerstesteen Beach|Holbaai Beach|Witsands|Shelly Beach|Mpame|Rennies Beach|Ivy Beach|Kidds Beach|Pollock Beach|Hout Bay Beach|Dappat Se Gat Beach|Gordon's Bay Main Beach|RomansBaaI|Hamburg Beach|Kabeljous Beach|Dias Beach|Middle Beach|Skulpstrand|Silversands|Klipgat se Plaat""".split(
    "|"
)
for t, n, x, y, i in sorted(raw["places"], key=lambda v: v[4]):
    if t == "beach" and n in include:
        n = {
            "Bananna Beach": "Banana Beach",
            "RomansBaaI": "Romansbaai Beach",
            "Third beach": "Third Beach · Port St Johns",
            "Spoegriviermond": "Spoegriviermond Beach",
            "Shaka's Rock": "Shaka’s Rock Beach",
            "Shelley Bay": "Shelley Bay Beach",
            "Mpame": "Mpame Beach",
            "East Beach": "East Beach · Port Alfred",
            "Skuitbaai": "Skuitbaai Beach",
            "Yellow Sands": "Yellow Sands Beach",
        }.get(n, n)
        candidate("osm-" + i[0] + i.split("/")[-1], n, x, y, "https://www.openstreetmap.org/" + i)
# GeoNames ZA beach features (BCH), reviewed against existing beaches.
include_geo = """Winterstrand|West Beach|Umhlali Beach|Two Mile Beach|Tugela Beach|Tongaat Beach|Swartvleistrand|Stilwaterstrand|Stanger Beach|Soetwaterstrand|Shelly Beach|Rufane’s Beach|Reebokstrand|Pansy Beach|Palm Beach|Newsel Beach|Mzamba Beach|Mission Beach|Mbonambi Beach|Manaba Beach|Klein-Brakrivierstrand|Kanonstrand|Isipingo Beach|Hengelaarskroonstrand|Grootjongensfonteinstrand|Glentana Beach|Five Mile Beach|First Beach|Eastern Beach|Country Club Beach|Compensation Beach|Brighton Beach|Bothastrand|Boknesstrand|Blombosstrand|Bazley Beach|Battery Beach|Addington Beach|Sunrise Beach|Stoney Beach|Sixteen Mile Beach|Queens Beach|Harmoniestrand|Die Plaat|Bloubergstrand|La Lucia Beach""".split(
    "|"
)
with zipfile.ZipFile(ROOT / "dist/ZA.zip") as z:
    for row in z.open("ZA.txt"):
        i, n, _, _, y, x, _, code, *_ = row.decode().split("\t")
        if code == "BCH" and n in include_geo and i != "3361652":
            n = {
                "940400": "West Beach · Port Alfred",
                "3359463": "West Beach · Muizenberg",
                "956099": "Shelly Beach · Stilbaai",
                "956100": "Shelly Beach · East London",
                "1004244": "First Beach · Port St Johns",
                "1006995": "Eastern Beach · East London",
            }.get(i, n)
            candidate("geo-" + i, n, float(x), float(y), "https://www.geonames.org/" + i + "/")
print(len(sites), len(existing) + len(sites))
print(Counter(s.get("region", "Cape Town") for s in (existing | sites).values()))
for k, s in sites.items():
    if k.startswith("za-geo-"):
        print(k, s["name"], s["region"])
(APP / "coastal_sites.json").write_text(
    json.dumps(sites, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
)
(APP / "www" / "shoreline.json").write_text(
    json.dumps(np.round(np.array(coast.coords) / scale, 5).tolist(), separators=(",", ":")) + "\n"
)
