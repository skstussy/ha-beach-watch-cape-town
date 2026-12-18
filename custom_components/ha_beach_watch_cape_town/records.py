"""Bounded, local history. Forecast values here are model estimates, never observations."""

import math
from datetime import datetime, timedelta

from .model import SAST


def rollup(archive, data, selected, now, retention):
    """Collect one reading per SAST hour. A retry replaces only the current hour."""
    daily = archive.setdefault("daily", {})
    first = (now.date() - timedelta(days=retention - 1)).isoformat()
    day = now.date().isoformat()
    hour = now.strftime("%Y-%m-%dT%H:00")
    changed = False
    for k in list(daily):
        if k not in selected:
            del daily[k]
            changed = True
            continue
        for stamp in list(daily[k]):
            if stamp < first:
                del daily[k][stamp]
                changed = True
    for k in selected:
        days = daily.setdefault(k, {})
        rows = days.setdefault(day, {})
        values = {}
        for source in ("air", "marine"):
            values.update((data.get(source) or {}).get(k, {}).get("hours", {}).get(hour, {}))
        fields = (
            "sea_surface_temperature",
            "wind_speed_10m",
            "wind_direction_10m",
            "swell_wave_height",
        )
        old = rows.get(str(now.hour), [None] * 4)
        row = [values.get(f) if values.get(f) is not None else old[i] for i, f in enumerate(fields)]
        if row != old:
            rows[str(now.hour)] = row
            changed = True
    return changed


def statistics(archive, selected):
    """Return only daily aggregates. Sum vectors to avoid averaging north as south."""
    result = {}
    for k in selected:
        days = {}
        for day, rows in archive.get("daily", {}).get(k, {}).items():
            if not rows:
                continue
            stats = {}
            for field, series in zip(
                ("sea", "wind", "direction", "swell"), zip(*rows.values(), strict=True), strict=True
            ):
                values = [x for x in series if x is not None]
                if not values:
                    continue
                if field == "direction":
                    stats["x"] = round(sum(math.cos(math.radians(x)) for x in values), 4)
                    stats["y"] = round(sum(math.sin(math.radians(x)) for x in values), 4)
                else:
                    stats[field] = round(sum(values) / len(values), 2)
                    stats[field + "Hours"] = len(values)
            days[day] = stats
        result[k] = days
    return result


def check_health(health, data, now):
    """Emit one transition on a failed refresh or missed deadline and one on recovery."""
    transitions = []
    for key, item in health.items():
        last = item.get("last")
        if not last and not item.get("error"):
            continue
        deadline = timedelta(minutes=item["minutes"] + 10)
        stale = data.get(key) is None or not last or now - datetime.fromisoformat(last) > deadline
        if stale != item.get("stale", False):
            transitions.append((key, "feed_stale" if stale else "feed_back"))
            item["since"] = now.astimezone(SAST).isoformat()
        item["stale"] = stale
    return transitions
