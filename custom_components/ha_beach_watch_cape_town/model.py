"""Pure transforms. All displayed forecast times use South African Standard Time."""

import math
import re
from datetime import date, datetime, timedelta, timezone
from html import unescape

from .const import BASE, FIELDS, city_site

SAST = timezone(timedelta(hours=2))


def number(v):
    return v if type(v) in (float, int) and math.isfinite(v) else None


def turns(hours):
    """Estimate extrema in consecutive hourly sea levels, including rounded plateaus."""
    series = list(hours.items())
    result = []
    i = 1
    while i < len(series) - 1:
        before = series[i - 1][1].get("sea_level_height_msl")
        level = series[i][1].get("sea_level_height_msl")
        j = i
        while j + 1 < len(series) and series[j + 1][1].get("sea_level_height_msl") == level:
            j += 1
        if j + 1 >= len(series):
            break
        after = series[j + 1][1].get("sea_level_height_msl")
        if (
            None not in (before, level, after)
            and j - i <= 2
            and (level - before) * (level - after) > 0
        ):
            shift = (j - i) / 2 if j != i else (before - after) / (2 * (before - 2 * level + after))
            stamp = datetime.fromisoformat(series[i][0]) + timedelta(minutes=round(shift * 6) * 10)
            result.append(
                dict(
                    time=stamp.isoformat(timespec="minutes"),
                    kind="High" if level > before else "Low",
                    level=level,
                )
            )
        i = j + 1
    return result


def forecasts(raw, kind, selected, now):
    batch = raw if isinstance(raw, list) else [raw]
    if len(batch) != len(selected):
        raise ValueError("Incomplete location batch")
    result = {}
    for index, (slug, item) in enumerate(zip(selected, batch, strict=True)):
        if item.get("location_id", index) != index or item["utc_offset_seconds"] != 7200:
            raise ValueError("Location or timezone")
        raw_hours = item["hourly"]
        times = raw_hours["time"]
        if not times or len(times) > 200:
            raise ValueError("Empty forecast")
        origin = datetime.fromisoformat(times[0])
        hours = {}
        for n, key in enumerate(times):
            if key != (origin + timedelta(hours=n)).strftime("%Y-%m-%dT%H:00"):
                raise ValueError("Time gap")
            hours[key] = {field: number(raw_hours[field][n]) for field in FIELDS[kind]}
        today = now.astimezone(SAST).strftime("%Y-%m-%dT%H:00")
        if today not in hours:
            raise ValueError("Outdated forecast")
        data = dict(hours=hours, grid=[item["latitude"], item["longitude"]])
        if kind == "marine":
            data["turns"] = turns(hours)
        else:
            d = item["daily"]
            data["sun"] = {
                t: [a, b] for t, a, b in zip(d["time"], d["sunrise"], d["sunset"], strict=True)
            }
        result[slug] = data
    return result


def samples(raw, sites):
    results = {}
    for b in raw["beaches"]:
        slug = b["detailUrl"].strip("/")
        if not city_site(slug) or slug not in sites or b["code"] != sites[slug]["code"]:
            continue
        stamp = b.get("lastSampleDate")
        if not stamp:
            continue
        try:
            day = date.fromisoformat(stamp)
        except (ValueError, TypeError):
            continue
        if day > datetime.now(SAST).date():
            continue
        flag = b.get("shortTermFlag")
        if flag not in ("Green", "Amber", "Red"):
            flag = "Unrated"
        results[slug] = dict(
            date=day.isoformat(),
            flag=flag,
            count=number(b.get("enterococci")),
            annual=b.get("longTermFlag"),
        )
    if not results:
        raise ValueError("No matching samples")
    return results


# Only explicit City links to sectors of an existing beach belong here.
# Never reuse a sector's sample, infer scope from a headline, or match by distance.
NOTICE_SECTORS = {
    "strand-pipe-surfing": ("strand-lifesaving-club", "Strand Pipe Surfing"),
    "camps-bay-north": ("camps-bay-central", "Camps Bay North"),
    "camps-bay-south": ("camps-bay-central", "Camps Bay South"),
    "fish-hoek-beach-jager-walk": ("fish-hoek-beach", "Fish Hoek Beach Jager Walk"),
}


def _notice_scope(article, sites):
    """Keep confirmed matches even if other affected locations need review."""
    links = set(re.findall(r"""<a\b[^>]*?\shref\s*=\s*["']([^"']*)["']""", article, re.I))
    matched, sectors, resolved = set(), set(), set()
    incomplete = False
    for link in links:
        path = (
            link.removeprefix(BASE + "/") if link.startswith(BASE + "/") else link.removeprefix("/")
        )
        match = re.fullmatch(r"([a-z0-9-]+)/?(?:[?#].*)?", path)
        if not match:
            incomplete = True
            continue
        slug = match[1]
        beach, label = NOTICE_SECTORS.get(slug, (slug, None))
        if beach not in sites or not city_site(beach):
            incomplete = True
            continue
        matched.add(beach)
        resolved.add(slug)
        if label:
            sectors.add(label)
    names = re.findall(r"""class=["']alert-card__beach-name["']""", article)
    # A missing link or an unknown second location must not lift a warning.
    return sorted(matched), sorted(sectors), incomplete or len(resolved) < len(names)


def notice_impact(title):
    """Only single-purpose, recognised water notices allow dry-land scoring."""
    text = " ".join(title.casefold().split()).rstrip(".")
    if re.fullmatch(
        r"warning marker buoy for the seli 1 wreck, table view, has been deployed", text
    ):
        return "offshore"
    if re.fullmatch(
        r"(?:poor bathing water quality|water contamination|bathing water contamination|"
        r"swimming prohibited due to poor water quality|water quality advisory|"
        r"no swimming due to water contamination|swimming prohibited due to water contamination)",
        text,
    ):
        return "water"
    if re.search(
        r"\b(?:beach (?:is |temporarily )?closed|beach closure|closure of the beach)\b", text
    ):
        return "closure"
    return None


def notices(page, sites):
    """Fail visibly if the City's public alert count and article structure diverge."""
    counter = re.search(r'class="alerts-page__count">\s*(\d+)\s*<', page)
    articles = re.findall(r'<article\s+class="alert-card\b[^>]*>(.*?)</article>', page, re.S)
    if not counter or int(counter[1]) != len(articles):
        raise ValueError("Unknown alert page")
    out = []
    for article in articles:
        title = re.search(r'<h3 class="alert-card__title"[^>]*>(.*?)</h3>', article, re.S)
        if not title:
            raise ValueError("Missing advisory title")
        matched, sectors, incomplete = _notice_scope(article, sites)
        text = " ".join(unescape(re.sub("<[^>]*>", " ", title[1])).split())[:240]
        if not text:
            raise ValueError("Missing advisory title")
        impact = notice_impact(text) if matched and not incomplete else None
        if sectors:
            text = (", ".join(sectors) + " · " + text)[:240]
        notice = {"title": text, "sites": matched}
        if impact:
            notice["impact"] = impact
        if matched and incomplete:
            notice["unresolved"] = True
        out.append(notice)
    return out


def current(data, slug, now):
    """One small snapshot for sensors and the card, even during a partial failure."""
    stamp = now.astimezone(SAST).replace(tzinfo=None)
    key = stamp.strftime("%Y-%m-%dT%H:00")
    sea = (data.get("marine") or {}).get(slug, {})
    air = (data.get("air") or {}).get(slug, {})
    readings = {**sea.get("hours", {}).get(key, {}), **air.get("hours", {}).get(key, {})}
    upcoming = [v for v in sea.get("turns", []) if datetime.fromisoformat(v["time"]) > stamp]
    for k in ("High", "Low"):
        readings["next_" + k.lower()] = next((v["time"] for v in upcoming if v["kind"] == k), None)
    if upcoming and readings.get("sea_level_height_msl") is not None:
        readings["tide"] = "Rising" if upcoming[0]["kind"] == "High" else "Falling"
    quality = (data.get("quality") or {}).get(slug)
    if quality and city_site(slug):
        readings["sample"] = quality["flag"]
        readings["sample_date"] = quality["date"]
    if city_site(slug) and data.get("alerts") is not None:
        readings["notices"] = [a["title"] for a in data["alerts"] if slug in a["sites"]]
        readings["advisories"] = len(readings["notices"])
    return readings


def changes(previous, snapshot):
    """Keep the baseline through feed failures. Only compare valid observations."""
    events = []
    for slug, values in snapshot.items():
        last = previous.setdefault(slug, {})
        for field, limit, kind in (
            ("wind_speed_10m", 35, "wind"),
            ("swell_wave_height", 2, "swell"),
            ("uv_index", 6, "uv"),
        ):
            value = values.get(field)
            if value is None:
                continue
            if field in last and last[field] < limit <= value:
                events.append((slug, kind, values))
            last[field] = value
        for field in ("tide", "sample_date", "notices"):
            value = values.get(field)
            if value is None:
                continue
            if field == "sample_date":
                if field in last and value < last[field]:
                    continue
                flags = ["Green", "Amber", "Red"]
                old, new = last.get("sample"), values.get("sample")
                if old in flags and new in flags and old != new:
                    kind = "worse" if flags.index(new) > flags.index(old) else "better"
                    events.append((slug, kind, dict(values, previous_sample=old)))
                last["sample"] = new
            if field == "notices" and field in last:
                removed = sorted(set(last[field]) - set(value))
                if removed:
                    events.append((slug, "unlisted", dict(values, removed_notices=removed)))
            if field in last and value != last[field]:
                if field == "tide":
                    events.append((slug, value.lower(), values))
                elif field == "sample_date" and value > last[field]:
                    events.append((slug, "sample", values))
                elif field == "notices" and set(value) - set(last[field]):
                    added = sorted(set(value) - set(last[field]))
                    events.append((slug, "notice", dict(values, new_notices=added)))
                    shark = [t for t in added if re.search(r"\bsharks?\b", t, re.I)]
                    if shark:
                        events.append((slug, "shark", dict(values, new_notices=shark)))
            last[field] = value
    return events
