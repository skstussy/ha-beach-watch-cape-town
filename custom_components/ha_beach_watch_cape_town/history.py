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
