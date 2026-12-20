"""Build the flat HACS asset. Keep the original artwork in git and the manual ZIP."""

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


def pack_image(path):
    """Transcode only the packaged panorama, without scaling or cropping."""
    data = path.read_bytes()
    cached = DIST / "webp58" / (hashlib.sha256(data).hexdigest() + ".webp")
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
                "58",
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
    return path, min(data, cached.read_bytes(), key=len)


def build():
    config = json.loads((ROOT / "hacs.json").read_text())
    (DIST / "webp58").mkdir(parents=True, exist_ok=True)
    target = DIST / config["filename"]
    paths = (
        subprocess.check_output(["git", "ls-files", "-z", "."], cwd=BASE)
        .decode()
        .strip("\0")
        .split("\0")
    )
    with ThreadPoolExecutor(max_workers=3) as pool:
        images = dict(pool.map(pack_image, sorted((BASE / "www/hd").glob("*.webp"))))
    with ZipFile(target, "w", ZIP_DEFLATED) as archive:
        for name in sorted(paths):
            path = BASE / name
            archive.writestr(name, images[path] if path in images else path.read_bytes())
    with ZipFile(target) as archive:
        assert not archive.testzip()
        assert json.loads(archive.read("manifest.json"))["domain"] == DOMAIN
        assert "www/motion.js" in archive.namelist()
        assert all(path.relative_to(BASE).as_posix() in archive.namelist() for path in images)
        assert len(images) == 229
        for path in images:
            with archive.open(path.relative_to(BASE).as_posix()) as file:
                header = file.read(30)
            assert header[8:16] == b"WEBPVP8 "
            assert int.from_bytes(header[26:28], "little") == 3240
            assert int.from_bytes(header[28:30], "little") == 1080
        print(target, len(paths), "files", target.stat().st_size, "bytes")


if __name__ == "__main__":
    build()
