"""Build the offline Garden Route shoreline and beach directory. Needs NumPy, Shapely and a Geofabrik ZA PBF."""

import json
import sys
from collections import defaultdict
from pathlib import Path

from read_osm import ways
from shapely.geometry import LineString, MultiPoint, Point, box
from shapely.ops import linemerge, polygonize, unary_union

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "custom_components/ha_beach_watch_cape_town"


def xy(x, y):
    return round((x - 18.5) * 92350), round((-34 - y) * 111195)


def pieces(g):
    if g.is_empty:
        return
    if g.geom_type in ("LineString", "LinearRing"):
        yield g
    elif g.geom_type == "Polygon":
        yield g.exterior
    elif hasattr(g, "geoms"):
        for p in g.geoms:
            yield from pieces(p)


def main():
    sites = {}
    sources = {
        "George": "https://www.george.gov.za/protection-services/disaster-management/lifeguards-on-public-beaches-and-public-swimming-pools/",
        "Hessequa": "https://explorersgardenroute.co.za/",
        "Mossel Bay": "https://visitmosselbay.co.za/",
        "Bitou": "https://www.bitou.gov.za/",
        "Knysna": "https://www.nsri.org.za/2026/12/nsri-lifeguards-on-duty-at-knysna-and-sedgefield-beaches-as-the-holiday-season-begins/",
    }
    wc = []
    for k, name, lon, lat, area in [
        ["witsand", "Witsand · Breede River coast", 20.85515, -34.422, "Hessequa"],
        ["stilbaai", "Stilbaai · Lappiesbaai", 21.42926, -34.37302, "Hessequa"],
        ["dana", "Dana Bay", 22.0565, -34.205, "Mossel Bay"],
        ["santos", "Santos Beach · Mossel Bay", 22.138, -34.1777, "Mossel Bay"],
        ["diaz", "Diaz Beach", 22.1158, -34.1363, "Mossel Bay"],
        ["hartenbos", "Hartenbos", 22.12745, -34.11448, "Mossel Bay"],
        ["herolds", "Herolds Bay", 22.392, -34.0543, "George"],
        ["victoria", "Victoria Bay", 22.5492, -34.0045, "George"],
        ["wilderness", "Wilderness Main Beach", 22.5798, -33.9966, "George"],
        ["kleinkrantz", "Kleinkrantz", 22.6519, -34.0049, "George"],
        ["myoli", "Myoli · Sedgefield", 22.80457, -34.03456, "Knysna"],
        ["buffalo", "Buffalo Bay", 22.96, -34.086, "Knysna"],
        ["brenton", "Brenton-on-Sea", 23.024, -34.07, "Knysna"],
        ["knysna", "Knysna Beach", 23.0627, -34.0804, "Knysna"],
        ["robberg", "Robberg Beach · Plettenberg Bay", 23.3741, -34.0783, "Bitou"],
        ["central", "Central Beach · Plettenberg Bay", 23.3785, -34.0583, "Bitou"],
        ["lookout", "Lookout Beach · Plettenberg Bay", 23.379, -34.051, "Bitou"],
        ["keurbooms", "Keurboomstrand", 23.4234, -34.0165, "Bitou"],
        ["valley", "Nature’s Valley", 23.5575, -33.982, "Bitou"],
    ]:
        s = sites["gr-" + k] = dict(
            name=name,
            lon=lon,
            lat=lat,
            district=area,
            region="Garden Route",
            coast="Garden Route",
            wc=[],
            source=sources[area],
        )
        if k in ("wilderness", "victoria", "herolds"):
            s["roster"] = "1–13 Dec 2026 · 09:00–17:00 / 14 Dec 2026 to 31 Jan 2027 · 07:00–19:00"
        if k in ("wilderness", "hartenbos"):
            s["kite"] = "https://lets-kite.com/en/spots/" + (
                "7612/kitesurf/wilderness" if k == "wilderness" else "7594/kitesurf/hartenbos"
            )
        if k == "witsand":
            s["source"] = "https://explorersgardenroute.co.za/witsand/"
    nearby = MultiPoint([xy(s["lon"], s["lat"]) for s in sites.values()]).buffer(2800)
    bounds = box(*xy(20.41, -33.85), *xy(23.72, -34.65))
    groups = defaultdict(list)
    shore = []
    for tags, coords in ways(sys.argv[1], garden=True):
        if tags.get("amenity") == "toilets" and tags.get("access", "yes") in (
            "yes",
            "public",
            "permissive",
        ):
            wc.append(coords[0])
        if len(coords) < 2:
            continue
        h = tags.get("highway")
        natural = tags.get("natural")
        if natural == "coastline":
            t = "shore"
        elif natural in ("beach", "water") and coords[0] == coords[-1]:
            t = natural
        elif tags.get("leisure") in ("park", "nature_reserve") and coords[0] == coords[-1]:
            t = "park"
        elif h in ("motorway", "trunk", "primary", "secondary", "tertiary"):
            t = "main"
        elif h in ("residential", "living_street", "unclassified", "pedestrian"):
            t = "street"
        elif h in ("footway", "path", "cycleway"):
            t = "path"
        else:
            continue
        line = LineString([xy(*p) for p in coords])
        if t == "shore":
            shore.append(line)
            continue
        if not nearby.intersects(line):
            continue
        name = tags.get("name", "") if t in ("main", "street") else ""
        if t in ("street", "main", "path"):
            groups[t, name].extend(pieces(line.intersection(nearby)))
        else:
            groups[t, name].append(line)
    polygons = list(polygonize(unary_union([bounds.boundary, *shore])))
    land = next(p for p in polygons if p.contains(Point(xy(22.55, -33.93))))
    print("Land area", land.area / 1e6, "km²", len(shore), "coast ways")
    assert not land.contains(Point(xy(22.4, -34.39))) and not land.contains(
        Point(xy(23.38, -34.35))
    )
    groups["land", ""] = [land.exterior]
    for k, s in sites.items():
        a, b = xy(s["lon"], s["lat"])
        p = Point(a, b)
        line = land.exterior
        anchor = line.interpolate(line.project(p))
        print(
            k,
            round(p.distance(line)),
            round(anchor.x / 92350 + 18.5, 5),
            round(-34 - anchor.y / 111195, 5),
        )
        s["lon"], s["lat"] = round(anchor.x / 92350 + 18.5, 5), round(-34 - anchor.y / 111195, 5)
        matches = sorted(
            (round(anchor.distance(Point(*xy(x, y))) / 10) * 10, round(y, 6), round(x, 6))
            for x, y in wc
        )
        for dist, lat, lon in matches:
            if dist > 1200 or len(s["wc"]) >= 3:
                break
            if all(abs(lon - w[3]) + abs(lat - w[2]) > 0.0003 for w in s["wc"]):
                s["wc"].append([dist, "Mapped toilet " + str(len(s["wc"]) + 1), lat, lon])
    (APP / "garden.json").write_text(
        json.dumps(sites, indent=2, ensure_ascii=False) + "\n", encoding="utf8"
    )
    out = []
    for (t, name), lines in groups.items():
        if not lines:
            continue
        if t in ("street", "main", "path"):
            lines = pieces(linemerge(lines))
        for line in lines:
            if line.length < (50 if t == "path" else 15):
                continue
            line = line.simplify(3 if t == "land" else 2)
            coords = [(round(x), round(y)) for x, y in line.coords]
            if len(coords) < 2:
                continue
            label = []
            if name and line.length > 65:
                a, b, c = [line.interpolate(line.length / 2 + k) for k in (-25, 0, 25)]
                label = [name, round(b.x), round(b.y), round(c.x - a.x), round(c.y - a.y)]
            path = "M" + " ".join(f"{x},{y}" for x, y in coords)
            out.append([t, *map(round, line.bounds), path, *label])
    result = dict(
        license="© OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright",
        features=out,
    )
    print(len(out), "features", len(json.dumps(result)))
    (APP / "www/garden.json").write_text(
        json.dumps(result, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf8"
    )


if __name__ == "__main__":
    main()
