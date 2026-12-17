"""Select the national shoreline and street detail near the additional coastal sites."""

import struct
import zlib

import numpy as np
from read_osm import fields, packed, ways


def shoreline_refs(path):
    ids = set()
    with open(path, "rb") as f:
        while raw := f.read(4):
            spec = dict(fields(f.read(struct.unpack(">I", raw)[0])))
            blob = f.read(spec[3])
            if spec[1] != b"OSMData":
                continue
            content = zlib.decompress(dict(fields(blob))[3])
            if b"coastline" not in content:
                continue
            chunks = list(fields(content))
            strings = [s for _, s in fields(dict(chunks)[1])]
            if b"coastline" not in strings:
                continue
            key = strings.index(b"coastline")
            for tag, group in chunks:
                if tag != 2:
                    continue
                for k, msg in fields(group):
                    if k != 3:
                        continue
                    vals = dict(fields(msg))
                    if key not in packed(vals.get(3, b"")):
                        continue
                    cur = 0
                    for delta in packed(vals.get(8, b"")):
                        cur += (delta >> 1) ^ -(delta & 1)
                        ids.add(cur)
    return np.array(sorted(ids), dtype=np.int64)


def extract(path, locations):
    refs = shoreline_refs(path)
    print(len(refs), "shore nodes", flush=True)
    grid = np.zeros((3600, 1800), dtype=bool)
    for lon, lat in locations:
        u, v = int(lon * 10), int(-lat * 10)
        grid[u - 1 : u + 2, v - 1 : v + 2] = True

    def select(idx, x, y):
        near = grid[x // 1000000, -y // 1000000]
        return near | (refs[np.minimum(np.searchsorted(refs, idx), len(refs) - 1)] == idx)

    for tags, coords in ways(
        path,
        garden=True,
        bounds=(158000000, -353000000, 332000000, -265000000),
        filter_nodes=select,
    ):
        if (
            tags.get("natural") == "coastline"
            or tags.get("amenity") == "toilets"
            or tags.get("natural") in ("beach", "water")
            or tags.get("leisure") in ("park", "nature_reserve")
            or tags.get("highway")
        ):
            yield tags, coords
