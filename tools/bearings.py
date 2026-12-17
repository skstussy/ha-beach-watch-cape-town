"""Derive approximate seaward bearings from the bundled local OSM coastline."""

import json
from math import atan2, degrees
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon

root = Path(__file__).resolve().parents[1] / "custom_components/ha_beach_watch_cape_town"
results = {}
for filename, sites in (
    ("shore", "sites"),
    ("garden", "garden"),
    ("kzn", "kzn"),
    ("national", "national"),
):
    shore = next(
        f
        for f in json.loads((root / "www" / (filename + ".json")).read_text("utf-8"))["features"]
        if f[0] == "land"
    )
    line = LineString([list(map(float, p.split(","))) for p in shore[5][1:].split()])
    land = Polygon(line)

    def facing(s, line=line, land=land):
        p = Point((s["lon"] - 18.5) * 92350, (-34 - s["lat"]) * 111195)
        d = line.project(p)
        r = []
        for half in (125, 275, 475):
            a, b = line.interpolate(d - half), line.interpolate(d + half)
            dx, dy = b.x - a.x, b.y - a.y
            sign = 1 if land.exterior.is_ccw else -1
            r.append(round(degrees(atan2(dy * sign, dx * sign))) % 360)
        return [round(p.distance(line)), *r]

    for k, v in json.loads((root / (sites + ".json")).read_text("utf8")).items():
        dist, local, mid, wide = facing(v)
        if dist <= 40 and max(abs(local - mid), abs(wide - mid)) < 22 and "tidal-pool" not in k:
            results[k] = mid
print(
    len(results),
    "coastal estimates",
    {k: v for k, v in results.items() if k.startswith(("gr-", "kzn-"))},
)
(root / "facing.json").write_text(json.dumps(results, indent=2) + "\n", encoding="utf8")
