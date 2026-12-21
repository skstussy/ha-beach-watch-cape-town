"""Bounded local records from the existing coordinator responses."""

from datetime import datetime, timedelta

from .model import SAST


def update_archive(history, kind, result, stamp):
    now = stamp.astimezone(SAST)
    at = now.isoformat(timespec="minutes")
    worsened = []
    if kind == "alerts":
        records = history.setdefault("timeline", [])
        rows = {
            (row["title"], tuple(sorted(row["sites"])) if not row.get("unresolved") else ())
            for row in result
        }
        for old in records:
            if not old.get("until") and (old["title"], tuple(old["sites"])) not in rows:
                old["until"] = at
        for title, sites in sorted(rows):
            if not any(
                r["title"] == title and tuple(r["sites"]) == sites and not r.get("until")
                for r in records
            ):
                records.insert(0, dict(title=title, sites=list(sites), since=at))
        history["timeline"] = [
            r
            for r in records
            if not r.get("until") or r["until"] >= (now - timedelta(days=30)).isoformat()
        ][:200]
        return worsened
    if kind not in ("air", "marine"):
        return worsened
    hour = now.strftime("%Y-%m-%dT%H:00")
    first = (now - timedelta(hours=72)).strftime("%Y-%m-%dT%H:00")
    for k, batch in result.items():
        site = history.setdefault("stations", {}).setdefault(k, {})
        if kind in site and site[kind]["grid"] != batch.get("grid"):
            site.pop(kind)
            site.get("levels", {}).pop(kind, None)
            site["trail"] = [row for row in site.get("trail", []) if row["kind"] != kind]
            if kind == "air":
                site.pop("rain", None)
        if kind == "air":
            rain = site.setdefault("rain", {})
            rain.update(
                {
                    t: v["precipitation"]
                    for t, v in batch["hours"].items()
                    if first <= t < hour and v.get("precipitation") is not None
                }
            )
            site["rain"] = {t: v for t, v in rain.items() if first <= t < hour}
        fields = ["wind_speed_10m", "wind_gusts_10m"] if kind == "air" else ["swell_wave_height"]
        points = {
            t: [batch["hours"][t].get(field) for field in fields]
            for t in sorted(t for t in batch["hours"] if t >= hour)[:48]
        }
        old = site.get(kind, {})
        if old.get("at") == at:
            continue
        site[kind] = dict(grid=batch.get("grid"), at=at, points=points)
        if not old or old["grid"] != batch.get("grid"):
            continue
        changes = []
        for t, values in list(points.items())[:24]:
            prev = old["points"].get(t)
            if not prev or None in values or None in prev:
                continue
            deltas = [round(x - y, 2) for x, y in zip(values, prev, strict=True)]
            size = max(
                abs(v) / threshold
                for v, threshold in zip(deltas, [5, 8] if kind == "air" else [0.3], strict=True)
            )
            changes.append((size, t, deltas))
        if len(changes) < 6:
            continue
        size, t, deltas = max(changes)
        grade = 2 if size >= 2 else 1 if size >= 1 else 0
        trail = site.setdefault("trail", [])
        before = site.setdefault("levels", {})
        previous = max(before.values(), default=None)
        before[kind] = grade
        if previous is not None and grade > previous:
            worsened.append(k)
        trail.insert(0, dict(at=at, kind=kind, target=t, deltas=deltas, level=grade))
        del trail[18:]
    return worsened


def summary(history, selected, now):
    result = {}
    for k in selected:
        site = history.get("stations", {}).get(k, {})
        rain = site.get("rain", {})
        stamp = site.get("air", {}).get("at")
        anchor = datetime.fromisoformat(stamp) if stamp else now
        totals = {}
        for hours in (24, 48, 72):
            values = [
                rain.get((anchor - timedelta(hours=i)).strftime("%Y-%m-%dT%H:00"))
                for i in range(1, hours + 1)
            ]
            totals[str(hours)] = None if None in values else round(sum(values), 1)
        result[k] = dict(
            rain=totals,
            rain_at=stamp,
            trail=site.get("trail", []),
            level=max(site.get("levels", {}).values(), default=None),
        )
    return result
