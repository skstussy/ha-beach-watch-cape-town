"""Extract nearby mapped public facilities from Geofabrik with pyosmium."""

import json
import math
import sys
from pathlib import Path

import osmium

APP = Path(__file__).resolve().parents[1] / "custom_components/ha_beach_watch_cape_town"


def extract(path):
    amenities = ("toilets", "parking", "shower")
    filters = [("amenity", a) for a in amenities] + [
        ("emergency", "lifeguard"),
        ("emergency", "lifeguard_tower"),
        ("emergency", "lifeguard_base"),
        ("emergency", "lifeguard_platform"),
    ]
    points = []
    polygons = []
    nodes = set()
    for item in osmium.FileProcessor(path, osmium.osm.NODE | osmium.osm.WAY).with_filter(
        osmium.filter.TagFilter(*filters)
    ):
        t = item.tags
        if (
            t.get("access", "yes") not in ("yes", "public", "permissive", "designated")
            or t.get("locked") == "yes"
        ):
            continue
        kind = t.get("amenity")
        if kind not in amenities:
            kind = "lifeguard"
        if kind == "parking" and t.get("parking") in ("garage_boxes", "private", "carports"):
            continue
        name = (
            t.get("name")
            or {
                "toilets": "Mapped toilets",
                "parking": "Mapped parking",
                "shower": "Mapped shower",
                "lifeguard": "Lifeguard facility",
            }[kind]
        )
        link = ("node/" if item.is_node() else "way/") + str(item.id)
        data = (kind, name, link, t.get("wheelchair") == "yes", t.get("fee") == "yes")
        if item.is_node():
            points.append((item.location.lon, item.location.lat, *data))
        else:
            ids = [n.ref for n in item.nodes]
            nodes.update(ids)
            polygons.append((ids, data))
    xy = {
        n.id: (n.location.lon, n.location.lat)
        for n in osmium.FileProcessor(path, osmium.osm.NODE).with_filter(
            osmium.filter.IdFilter(list(nodes))
        )
    }
    for ids, data in polygons:
        coords = [xy[i] for i in ids if i in xy]
        if coords:
            points.append(
                (
                    sum(c[0] for c in coords) / len(coords),
                    sum(c[1] for c in coords) / len(coords),
                    *data,
                )
            )
    return points


def nearby(beaches, points):
    output = {}
    cells = {}
    for row in points:
        cells.setdefault((int(row[0] * 25), int(row[1] * 25)), []).append(row)
    for key, site in beaches.items():
        x, y = site["lon"], site["lat"]
        records = {}
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                for lon, lat, kind, name, link, chair, fee in cells.get(
                    (int(x * 25) + i, int(y * 25) + j), []
                ):
                    distance = round(
                        math.hypot(
                            111195 * (lon - x) * math.cos(math.radians(y)), 111195 * (lat - y)
                        )
                    )
                    if (
                        distance
                        > {"toilets": 1200, "parking": 500, "lifeguard": 350, "shower": 400}[kind]
                    ):
                        continue
                    if kind == "toilets" and site["wc"]:
                        continue
                    if kind not in records or records[kind]["metres"] > distance:
                        records[kind] = dict(
                            metres=distance,
                            name=name,
                            lat=round(lat, 5),
                            lon=round(lon, 5),
                            osm=link,
                            chair=chair,
                            fee=fee,
                        )
        if records:
            output[key] = records
    return output


if __name__ == "__main__":
    path = Path("dist/facilities.json")
    if len(sys.argv) > 1:
        path.write_text(json.dumps(extract(sys.argv[1])))
    sites = {
        k: v
        for f in ["sites", "garden", "kzn", "national", "coastal_sites"]
        for k, v in json.loads((APP / (f + ".json")).read_text("utf8")).items()
    }
    output = nearby(sites, json.loads(path.read_text()))
    (APP / "facilities.json").write_text(
        json.dumps(output, indent=2, ensure_ascii=False) + "\n", encoding="utf8"
    )
    from collections import Counter

    print(Counter(k for records in output.values() for k in records))
