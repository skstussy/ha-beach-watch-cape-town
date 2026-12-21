"""Locate level stretches of sand for the illustrated background figures."""

import json
from pathlib import Path

import numpy as np
from PIL import Image

WEB = Path(__file__).resolve().parents[1] / "custom_components/ha_beach_watch_cape_town/www"


def measure(path):
    """Score a 156 × 16 strip below the horizon, rejecting blue water and textured rocks."""
    with Image.open(path) as image:
        pixels = np.asarray(image)
        x = np.arange(380, 892, 2)
        y = np.arange(201, 296, 2)
        sample = pixels[(y[:, None] * 3.6).astype(int), (x * 3.6).astype(int)].astype(float)
    r, g, b = sample.transpose(2, 0, 1)
    sand = (r > 140) & (g > 114) & (b > 78) & (r - b > 15) & (r - b < 104) & (r > g)
    best, lane = 0.0, None
    for centre in range(480, 810, 12):
        for foot in range(220, 281, 5):
            strip = (np.abs(x - centre) < 78) & (
                np.abs(y[:, None] - foot + (x - centre) * 0.08) < 8
            )
            fraction = sand[strip].mean()
            if fraction < 0.94:
                continue
            texture = g[strip].std()
            if texture > 23:
                continue
            score = fraction - texture / 115 - abs(foot - 254) / 400 - abs(centre - 712) / 2000
            if score > best:
                best, lane = score, [centre, foot]
    return lane


if __name__ == "__main__":
    lanes = {}
    for path in sorted((WEB / "hd").glob("*.webp")):
        if lane := measure(path):
            lanes[path.stem] = lane
    print(len(lanes), "illustrations with a sand lane")
    motion = WEB / "motion.js"
    src = motion.read_text(encoding="utf8")
    start = src.index("class BeachAction")
    prefix = src[:start].split("const sandLanes=")[0]
    motion.write_text(
        prefix
        + "const sandLanes="
        + json.dumps(lanes).replace('], "', '],\n  "')
        + ";\n"
        + src[start:],
        encoding="utf8",
        newline="\n",
    )
