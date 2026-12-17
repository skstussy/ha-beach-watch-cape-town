"""Read dense nodes and ways from a Geofabrik OSM PBF using Python and NumPy."""

import struct
import zlib

import numpy as np


def integer(b, i):
    n = shift = 0
    while True:
        c = b[i]
        i += 1
        n |= (c & 127) << shift
        if c < 128:
            return n, i
        shift += 7


def fields(b):
    i = 0
    while i < len(b):
        k, i = integer(b, i)
        n, i = integer(b, i)
        if k % 8 == 2:
            n, i = b[i : i + n], i + n
        elif k % 8:
            raise ValueError("unexpected wire type")
        yield k >> 3, n


def packed(data):
    i = 0
    while i < len(data):
        n, i = integer(data, i)
        yield n


def dense(data):
    a = np.frombuffer(data, dtype=np.uint8)
    end = np.nonzero(a < 128)[0]
    size = np.diff(end, prepend=-1)
    offset = end - size + 1
    r = np.zeros(len(end), dtype=np.int64)
    for j in range(int(size.max())):
        k = size > j
        r[k] |= (a[offset[k] + j] & 127).astype(np.int64) << (7 * j)
    return ((r >> 1) ^ -(r & 1)).cumsum()


def ways(path, *, garden=False, bounds=None, filter_nodes=None):
    west, south, east, north = (
        (203000000, -347500000, 238000000, -338000000)
        if garden
        else (181000000, -345000000, 192000000, -333000000)
    )
    if bounds:
        west, south, east, north = bounds
    nodes = {}
    ways_started = False
    with open(path, "rb") as f:
        while raw := f.read(4):
            spec = dict(fields(f.read(struct.unpack(">I", raw)[0])))
            blob = f.read(spec[3])
            if spec[1] != b"OSMData":
                continue
            chunks = list(fields(zlib.decompress(dict(fields(blob))[3])))
            info = dict(chunks)
            assert info.get(17, 100) == 100 and not info.get(19) and not info.get(20)
            for tag, group in chunks:
                if tag != 2:
                    continue
                strings = None
                for k, msg in fields(group):
                    if k == 2:
                        parts = dict(fields(msg))
                        y = dense(parts[8])
                        hit = (y > south) & (y < north)
                        if not hit.any():
                            continue
                        x = dense(parts[9])
                        hit &= (x > west) & (x < east)
                        if not hit.any():
                            continue
                        idx = dense(parts[1])
                        if filter_nodes is not None:
                            hit &= filter_nodes(idx, x, y)
                            if not hit.any():
                                continue
                        if garden and 10 in parts:
                            strings = [s.decode("utf8") for _, s in fields(info[1])]
                            if "toilets" in strings:
                                stream = iter(packed(parts[10]))
                                for j in range(len(idx)):
                                    keys = {}
                                    while key := next(stream, 0):
                                        keys[strings[key]] = strings[next(stream)]
                                    if hit[j] and keys.get("amenity") == "toilets":
                                        yield keys, [(x[j] / 1e7, y[j] / 1e7)]
                        nodes.update(
                            zip(
                                idx[hit].tolist(),
                                zip((x[hit] / 1e7).tolist(), (y[hit] / 1e7).tolist(), strict=True),
                                strict=True,
                            )
                        )
                    elif k == 3:
                        if not ways_started:
                            print(len(nodes), "regional nodes", flush=True)
                            ways_started = True
                        if strings is None:
                            strings = [s.decode("utf8") for _, s in fields(info[1])]
                        vals = dict(fields(msg))
                        refs = vals.get(8, b"")
                        if not refs:
                            continue
                        first, _ = integer(refs, 0)
                        if first >> 1 not in nodes:
                            continue
                        tags = {
                            strings[a]: strings[b]
                            for a, b in zip(
                                packed(vals.get(2, b"")), packed(vals.get(3, b"")), strict=True
                            )
                        }
                        if not (
                            "highway" in tags
                            or "natural" in tags
                            or "leisure" in tags
                            or (garden and tags.get("amenity") == "toilets")
                        ):
                            continue
                        coords = []
                        cur = 0
                        for n in packed(refs):
                            cur += (n >> 1) ^ -(n & 1)
                            if cur in nodes:
                                coords.append(nodes[cur])
                        if len(coords) > 1:
                            yield tags, coords
