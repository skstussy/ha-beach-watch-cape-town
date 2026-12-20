"""Extract beach names and mainland shore from a Geofabrik ZA extract using pyosmium."""

import json
import sys
from pathlib import Path

import osmium
from shapely.geometry import LineString
from shapely.ops import linemerge


def extract(path):
    places, ways, nodes = [], [], set()
    for item in osmium.FileProcessor(path, osmium.osm.NODE | osmium.osm.WAY).with_filter(
        osmium.filter.TagFilter(("natural", "beach"), ("natural", "coastline"))
    ):
        kind = item.tags.get("natural") or item.tags.get("place")
        name = item.tags.get("name")
        if kind != "coastline" and not name:
            continue
        if item.is_node():
            places.append(
                [kind, name, item.location.lon, item.location.lat, "node/" + str(item.id)]
            )
        else:
            ids = [n.ref for n in item.nodes]
            nodes.update(ids)
            ways.append((kind, name, ids, "way/" + str(item.id)))
    coords = {
        n.id: (n.location.lon, n.location.lat)
        for n in osmium.FileProcessor(path, osmium.osm.NODE).with_filter(
            osmium.filter.IdFilter(list(nodes))
        )
    }
    shore = []
    for kind, name, ids, key in ways:
        line = LineString([coords[i] for i in ids])
        if kind == "coastline":
            shore.append(line)
        else:
            p = line.centroid
            places.append([kind, name, p.x, p.y, key])
    lines = sorted(linemerge(shore).geoms, key=lambda strand: -strand.length)
    for line in lines[:5]:
        print(line.length, line.coords[0], line.coords[-1])
    return dict(places=places, shore=list(lines[0].coords))


if __name__ == "__main__":
    Path("dist/shore.json").write_text(json.dumps(extract(sys.argv[1])))
