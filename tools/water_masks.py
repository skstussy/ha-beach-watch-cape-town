"""Measure water coverage inside the panorama bounds for the surf canvas."""

import base64
import json
from pathlib import Path

import numpy as np
from PIL import Image

WEB = Path(__file__).resolve().parents[1] / "custom_components/ha_beach_watch_cape_town/www"


def measure(path, zone):
    left, right, top, bottom, _ = zone
    # Sample 7 x 5 points per cell instead of using a single colour at the
    # centre. White water counts only when it's adjacent to a marine cell.
    x = (np.linspace(left, right, 64 * 7, endpoint=False) * 36).astype(int)
    y = ((np.linspace(top, bottom, 20 * 5, endpoint=False) + 45) * 12).astype(int)
    with Image.open(path) as image:
        pixels = np.asarray(image)[y[:, None], x].astype(float)
    r, g, b = pixels.transpose(2, 0, 1)
    water = (g - r > 9) & (b - r > 12) & (g > 46) & (b - g < 56)
    foam = (r > 145) & (g >= r - 4) & (b >= r - 7)

    def coverage(sample):
        return sample.reshape(20, 5, 64, 7).mean(axis=(1, 3))

    core = coverage(water) > 0.38
    neighbours = np.pad(core, 1)
    count = sum(neighbours[i : i + 20, j : j + 64].astype(int) for i in range(3) for j in range(3))
    mask = (core & (count >= 3)) | ((coverage(foam) > 0.35) & (count >= 2))
    return base64.b64encode(np.packbits(mask).tobytes()).decode()


if __name__ == "__main__":
    file = WEB / "surf.js"
    text = file.read_text(encoding="utf8")
    zones = json.loads(
        text.split("const beachZones=", 1)[1].split(";", 1)[0].replace(",\n}", "\n}")
    )
    masks = {k: measure(WEB / "hd" / (k + ".webp"), zone) for k, zone in zones.items()}
    assert len(masks) == 229
    before = text.split("class BeachWatchSurf")[0].split("const waterMasks=")[0]
    after = text[text.index("class BeachWatchSurf") :]
    file.write_text(
        before + "const waterMasks=" + json.dumps(masks, indent=2) + ";\n" + after,
        encoding="utf8",
        newline="\n",
    )
