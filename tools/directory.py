"""Build the offline directory from the City's public site and public toilet exports."""

import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    return json.loads((ROOT / "dist" / (name + ".txt")).read_text("utf-8-sig"))


def build():
    sites = {}
    for b in read("bindex")["beaches"]:
        slug = b["detailUrl"].strip("/")
        assert re.fullmatch("[a-z0-9-]+", slug)
        lat, lon = round(b["latitude"], 5), round(b["longitude"], 5)
        assert -34.5 < lat < -33 and 18 < lon < 19.2
        near = []
        for f in read("wc")["features"]:
            title = f["properties"]["FCLT_NAME"].strip()
            if re.search("demolished|not in use|closed|vandal|night shelter", title, re.I):
                continue
            x, y = f["geometry"]["coordinates"]
            distance = math.hypot((lon - x) * 92350, (lat - y) * 111195)
            if distance < 1200:
                near.append([round(distance / 10) * 10, title, round(y, 5), round(x, 5)])
        sites[slug] = dict(
            name=b["name"],
            lat=lat,
            lon=lon,
            code=b["code"],
            coast="Atlantic" if b["coastline"] == "atlantic" else "False Bay",
            wc=sorted(near)[:3],
        )
    assert len(sites) >= 70
    print(
        len(sites),
        sum(bool(b["wc"]) for b in sites.values()),
        len(set(tuple(w[1:]) for b in sites.values() for w in b["wc"])),
    )
    (ROOT / "custom_components/ha_beach_watch_cape_town/sites.json").write_text(
        json.dumps(sites, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )


if __name__ == "__main__":
    build()
