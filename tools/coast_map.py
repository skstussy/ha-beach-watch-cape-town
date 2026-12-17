"""Build the offline Cape Town shoreline. Needs NumPy, Shapely and a Geofabrik ZA PBF."""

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
    sites = json.loads((APP / "sites.json").read_text("utf8"))
    nearby = MultiPoint([xy(s["lon"], s["lat"]) for s in sites.values()]).buffer(2800)
    bounds = box(*xy(18.22, -33.45), *xy(19.02, -34.42))
    groups = defaultdict(list)
    shore = []
    for tags, coords in ways(sys.argv[1]):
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
    land = next(p for p in polygons if p.contains(Point(xy(18.47, -33.93))))
    print("Land area", land.area / 1e6, "km²", len(shore), "coast ways")
    assert not land.contains(Point(xy(18.36, -33.83))) and not land.contains(
        Point(xy(18.65, -34.18))
    )
    groups["land", ""] = [land.exterior]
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
    (APP / "www/shore.json").write_text(
        json.dumps(result, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf8"
    )


if __name__ == "__main__":
    main()
