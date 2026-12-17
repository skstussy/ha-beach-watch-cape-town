"""Render offline shaded relief from Mapzen elevation data. Run from repo root with NumPy and Pillow."""

import io
import time
from pathlib import Path
from urllib.request import urlopen

import numpy as np
from PIL import Image

CACHE = Path("dist/garden-tiles")
OUTPUT = Path("custom_components/ha_beach_watch_cape_town/www/garden-relief.webp")


def tile(x, y):
    name = CACHE / f"{x}-{y}.png"
    if not name.exists():
        for i in range(3):
            try:
                with urlopen(
                    f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/{x}/{y}.png",
                    timeout=20,
                ) as source:
                    data = source.read()
                Image.open(io.BytesIO(data)).verify()
                name.write_bytes(data)
                break
            except OSError:
                if i == 2:
                    raise
                time.sleep(1 + i)
    data = np.asarray(Image.open(name).convert("RGB"), dtype=float)
    return data[:, :, 0] * 256 + data[:, :, 1] + data[:, :, 2] / 256 - 32768


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    # Resample onto the same equirectangular grid as street geometry, 200 m per pixel.
    lon = 18.5 + np.arange(135100, 545000, 200) / 92350
    lat = -34 - np.arange(-119900, 100000, 200) / 111195
    u = (lon / 360 + 0.5) * 131072 - 0.5
    v = (1 - np.arcsinh(np.tan(np.deg2rad(lat))) / np.pi) * 65536 - 0.5
    left, top = int(u.min()) // 256, int(v.min()) // 256
    z = np.block(
        [
            [tile(x, y) for x in range(left, int(u.max() + 1) // 256 + 1)]
            for y in range(top, int(v.max() + 1) // 256 + 1)
        ]
    )
    u -= left * 256
    v = v[:, None] - top * 256
    ix, iy = u.astype(int), v.astype(int)
    fx, fy = u - ix, v - iy
    h = (1 - fy) * ((1 - fx) * z[iy, ix] + fx * z[iy, ix + 1]) + fy * (
        (1 - fx) * z[iy + 1, ix] + fx * z[iy + 1, ix + 1]
    )
    dy, dx = np.gradient(h)
    shade = np.tanh((dx + dy) / 58)
    land = np.clip((h + 3) / 6, 0, 1)
    high = np.clip(h / 1500, 0, 1)
    depth = np.clip(1 + h / 150, 0, 1)
    rgb = np.dstack(
        [
            land * (24 + shade * 19 + high * 37) + (1 - land) * 5,
            land * (70 + shade * 39 + high * 13) + (1 - land) * (33 + depth * 33),
            land * (76 + shade * 33 + high * 20) + (1 - land) * (54 + depth * 30),
        ]
    )
    Image.fromarray(np.uint8(rgb.clip(0, 255))).save(OUTPUT, quality=90)
    print(OUTPUT, OUTPUT.stat().st_size)


if __name__ == "__main__":
    main()
