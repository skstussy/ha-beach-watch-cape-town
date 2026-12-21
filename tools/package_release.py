"""Build and check the flat Marketplace ZIP and the nested manual ZIP."""

import hashlib
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "ha_beach_watch_cape_town"
BASE = ROOT / "custom_components" / DOMAIN
DIST = ROOT / "dist"


# Marketplace also checks the sum of the uncompressed member sizes.
LIMIT = 100 * 1024 * 1024
HD = "www/hd/"


def pack_image(path):
    """Use the existing HD encoding and optimise the smaller gallery sheets separately."""
    data = path.read_bytes()
    quality = "58" if path.parent.name == "hd" else "66"
    cached = DIST / f"webp{quality}" / (hashlib.sha256(data).hexdigest() + ".webp")
    if not cached.exists():
        raw = subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                str(path),
                "-c:v",
                "libwebp",
                "-quality",
                quality,
                "-compression_level",
                "5",
                "-f",
                "webp",
                "pipe:1",
            ]
        )
        if not raw.startswith(b"RIFF") or raw[8:12] != b"WEBP":
            raise ValueError(path)
        cached.write_bytes(raw)
    packed = min(data, cached.read_bytes(), key=len)
    if packed[8:16] != b"WEBPVP8 " or packed[26:30] != data[26:30]:
        raise ValueError(f"Invalid WebP or changed dimensions: {path}")
    return path, packed


def check_sizes(download, extracted):
    """Leave both sizes strictly below the Marketplace ceiling."""
    for label, size in (("download", download), ("extracted", extracted)):
        if size >= LIMIT:
            raise ValueError(f"{label} size {size} must be below {LIMIT} bytes")


def verify(target, prefix, paths, manifest):
    with ZipFile(target) as z:
        download = target.stat().st_size
        extracted = sum(member.file_size for member in z.infolist())
        check_sizes(download, extracted)
        if z.namelist() != [prefix + name for name in paths] or z.testzip():
            raise ValueError(f"Missing or damaged files in {target}")
        if json.loads(z.read(prefix + "manifest.json")) != manifest:
            raise ValueError("Incorrect manifest")
        hd = [name for name in paths if name.startswith(HD) and name.endswith(".webp")]
        if len(hd) != 229 or any(
            name not in paths
            for name in ("www/motion.js", "www/horizon.js", "www/beach-day.js", "calendar.py")
        ):
            raise ValueError("Missing artwork or activity code")
        for name in hd:
            with z.open(prefix + name) as file:
                header = file.read(30)
            width = int.from_bytes(header[26:28], "little")
            height = int.from_bytes(header[28:30], "little")
            if header[8:16] != b"WEBPVP8 " or (width, height) != (3240, 1080):
                raise ValueError(f"Invalid panorama {name}")
        print(f"{target.name}: {len(paths)} files, {download} bytes ZIP, {extracted} extracted")


def build():
    config = json.loads((ROOT / "hacs.json").read_text())
    manifest = json.loads((BASE / "manifest.json").read_text())
    if (
        manifest["domain"] != DOMAIN
        or not config["zip_release"]
        or config["filename"] != DOMAIN + ".zip"
    ):
        raise ValueError("Check Marketplace filename and integration domain")
    for quality in (58, 66):
        (DIST / f"webp{quality}").mkdir(parents=True, exist_ok=True)
    paths = sorted(
        subprocess.check_output(["git", "ls-files", "-z", "."], cwd=BASE)
        .decode()
        .strip("\0")
        .split("\0")
    )
    pictures = [
        BASE / name
        for name in paths
        if name.endswith(".webp") and name.startswith((HD, "www/beaches-"))
    ]
    with ThreadPoolExecutor(max_workers=3) as pool:
        images = dict(pool.map(pack_image, pictures))
    for filename, prefix in [
        (config["filename"], ""),
        (f"ha-beach-watch-za-{manifest['version']}.zip", f"custom_components/{DOMAIN}/"),
    ]:
        target = DIST / filename
        with ZipFile(target, "w", ZIP_DEFLATED) as z:
            for name in paths:
                path = BASE / name
                z.writestr(prefix + name, images[path] if path in images else path.read_bytes())
        verify(target, prefix, paths, manifest)


if __name__ == "__main__":
    build()
