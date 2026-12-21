"""Local observations, kept separate from live availability and sensor state."""

METRICS = {
    "air": (
        "weather_code",
        "wind_direction_10m",
        "visibility",
        "cloud_cover",
        "temperature_2m",
        "wind_speed_10m",
        "wind_gusts_10m",
        "uv_index",
        "precipitation_probability",
    ),
    "marine": (
        "sea_surface_temperature",
        "swell_wave_height",
        "swell_wave_period",
        "swell_wave_direction",
        "wind_wave_height",
        "sea_level_height_msl",
    ),
}


def remember(samples, received, retention=30):
    """Upsert by sample day, including corrections. Do not duplicate repeated polls."""
    dirty = False
    for key, value in received.items():
        days = {q["date"]: q for q in samples.get(key, [])}
        days[value["date"]] = value
        rows = [days[d] for d in sorted(days)[-retention:]]
        if rows != samples.get(key):
            samples[key] = rows
            dirty = True
    return dirty


def revisions(previous, current, now):
    """Compare like-for-like forecast hours, only when both snapshots exist."""
    hour = now.strftime("%Y-%m-%dT%H:00")
    result = {}
    for source, fields in METRICS.items():
        for slug, batch in (current.get(source) or {}).items():
            old = previous.get(source, {}).get(slug)
            if not old or old.get("grid") != batch.get("grid"):
                continue
            for key in [t for t in batch["hours"] if t >= hour][:24]:
                before = old["hours"].get(key, {})
                row = batch["hours"][key]
                for field in fields:
                    if before.get(field) is not None and row.get(field) is not None:
                        result.setdefault(slug, {}).setdefault(key, {})[field] = round(
                            row[field] - before[field], 2
                        )
    return result


def forecast_runs(history, current, now):
    """Sparse patches for replaying two previous refreshes of each provider.

    Only keep complete pairs at the same grid and hour. Empty patches are
    meaningful (identical data). No new polling or persistent user history.
    """
    first = now.strftime("%Y-%m-%dT%H:00")
    result = {}
    for slug, air in (current.get("air") or {}).items():
        marine = (current.get("marine") or {}).get(slug)
        if not marine:
            continue
        hours = sorted(t for t in air["hours"] if t >= first and t in marine["hours"])[:48]
        for run in history:
            pairs = [
                (run.get(kind, {}).get(slug), batch, METRICS[kind])
                for kind, batch in (("air", air), ("marine", marine))
            ]
            if any(
                not old or not old.get("grid") or old["grid"] != batch.get("grid")
                for old, batch, _ in pairs
            ):
                break
            patch = {}
            for t in hours:
                if not all(t in old["hours"] for old, _, _ in pairs):
                    continue
                patch[t] = {
                    field: old["hours"][t].get(field)
                    for old, batch, fields in pairs
                    for field in fields
                    if old["hours"][t].get(field) != batch["hours"][t].get(field)
                }
            if patch:
                result.setdefault(slug, []).append(patch)
    return result
