"""Validate manually configured coastal pins in an executor, without a geocoder."""

import json
from functools import cache
from itertools import pairwise
from math import cos, radians
from pathlib import Path
from uuid import NAMESPACE_URL, uuid5

from .const import DOMAIN, MAX_FAVOURITES


@cache
def shoreline():
    return json.loads(Path(__file__).with_name("www").joinpath("shoreline.json").read_text("utf8"))


def coastal(lat, lon):
    """Point-to-segment distance in a local tangent plane. Coordinates are lon, lat."""
    east = 111.195 * cos(radians(lat))
    for (x, y), (u, v) in pairwise(shoreline()):
        if abs(x - lon) > 0.03 + abs(x - u) or abs(y - lat) > 0.02 + abs(y - v):
            continue
        a, b = (lon - x) * east, (lat - y) * 111.195
        dx, dy = (u - x) * east, (v - y) * 111.195
        t = max(0, min(1, (a * dx + b * dy) / (dx * dx + dy * dy or 1)))
        if (a - t * dx) ** 2 + (b - t * dy) ** 2 <= 4:
            return True
    return False


def parse_pins(text, sites, selected):
    pins = {}
    if not text.strip():
        return pins
    names = {sites[k]["name"].casefold() for k in selected if k in sites}
    coords = {(sites[k]["lat"], sites[k]["lon"]) for k in selected if k in sites}
    for row in text.splitlines():
        if not row.strip():
            continue
        name, y, x = (s.strip() for s in row.split(","))
        lat, lon = round(float(y), 5), round(float(x), 5)
        if (
            len(pins) >= MAX_FAVOURITES
            or not 1 <= len(name) <= 48
            or name.casefold() in names
            or not all(c.isalnum() or c in " -.'’·()" for c in name)
            or not -35 < lat < -26
            or not 16 < lon < 33
            or (lat, lon) in coords
            or not coastal(lat, lon)
        ):
            raise ValueError("Invalid coastal location")
        names.add(name.casefold())
        coords.add((lat, lon))
        nearest = min(
            sites.values(), key=lambda s: (s["lat"] - lat) ** 2 + (0.85 * (s["lon"] - lon)) ** 2
        )
        region = nearest.get("region", "Cape Town")
        key = "za-gps-" + uuid5(NAMESPACE_URL, f"{DOMAIN}/{lat:.5f}/{lon:.5f}").hex[:16]
        pins[key] = dict(
            name=name,
            lat=lat,
            lon=lon,
            region=region,
            coast=region,
            district="GPS pin",
            kind="custom",
            wc=[],
            source=f"https://www.openstreetmap.org/#map=15/{lat}/{lon}",
        )
    return pins
