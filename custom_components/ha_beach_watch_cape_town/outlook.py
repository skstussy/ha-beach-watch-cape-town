"""Local session forecasts for Companion App delivery. All times are SAST."""

import math
import re
from datetime import date, timedelta

from .const import city_site

SPORTS = dict(
    kite="Kitesurfing",
    surf="Surfing",
    swim="Swimming",
    sup="Stand-up paddling",
    snorkel="Snorkelling",
    fish="Fishing",
    kayak="Kayaking",
    sail="Windsurfing",
    dog="Dog walking",
    family="Family outing",
    photo="Photography",
    run="Beach running",
    whale="Whale watching",
)
KITE = {"kite", "sail"}
PADDLE = {"sup", "kayak", "snorkel"}
WET = KITE | PADDLE | {"surf", "swim"}
LIMITS = dict(
    low=(0, 60),
    high=(1, 70),
    gust=(1, 90),
    minWave=(0, 10),
    maxWave=(0, 12),
    period=(0, 25),
    temp=(0, 30),
    rain=(0, 100),
    duration=(1, 10),
    start=(0, 23),
    end=(1, 24),
    range=(0, 1500),
)
OPTIONS = dict(
    level=["beginner", "intermediate", "advanced"],
    preferred=["any", *[str(i) for i in range(0, 360, 45)]],
    tide=["any", "Rising", "Falling"],
    days=["all", "weekend", "weekday"],
    facility=["any", "wc", "chair", "guard", "park"],
)
THRESHOLDS = {
    "wind": ("wind_speed_10m", 200, " km/h"),
    "uv": ("uv_index", 25, ""),
    "swell": ("swell_wave_height", 20, " m"),
}


def bounded(value, lo, hi, fraction=False):
    return type(value) in (int, float) and lo <= value <= hi and (fraction or value == int(value))


def valid_plan(plan):
    if not plan:
        return True
    if plan.keys() - {
        "outage",
        "grouped",
        "important",
        "rest_day",
        "daily",
        "weekend",
        "tomorrow",
        "quiet",
        "profiles",
        "lead",
        "changes",
        "decline",
        "sessions",
        "turns",
        "advance",
        "limits",
    }:
        return False

    def clock(value):
        return isinstance(value, str) and bool(re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value))

    if "rest_day" in plan and "daily" not in plan:
        return False
    q = plan.get("quiet", [])
    if not isinstance(q, list) or (q and (len(q) != 2 or not all(map(clock, q)) or q[0] == q[1])):
        return False
    if any(k in plan and not clock(plan[k]) for k in ("daily", "weekend", "tomorrow", "rest_day")):
        return False
    if any(
        type(plan.get(k, False)) is not bool
        for k in ("changes", "decline", "sessions", "outage", "grouped", "important")
    ):
        return False
    if not all(bounded(plan.get(k, 30), 0, 180) for k in ("lead", "advance")):
        return False
    turns = plan.get("turns", [])
    if (
        not isinstance(turns, list)
        or len(turns) > 2
        or any(k not in ("High", "Low") for k in turns)
    ):
        return False
    limits = plan.get("limits", {})
    if not isinstance(limits, dict) or any(
        k not in THRESHOLDS or not bounded(v, 0.1, THRESHOLDS[k][1], True)
        for k, v in limits.items()
    ):
        return False
    profiles = plan.get("profiles", {})
    if not isinstance(profiles, dict) or (
        any(plan.get(k) for k in ("sessions", "weekend", "tomorrow")) and not profiles
    ):
        return False
    for sport, p in profiles.items():
        if (
            sport not in SPORTS
            or not isinstance(p, dict)
            or p.keys() != LIMITS.keys() | OPTIONS.keys()
        ):
            return False
        if any(not bounded(p[k], *span, k in ("minWave", "maxWave")) for k, span in LIMITS.items()):
            return False
        if any(p[k] not in values for k, values in OPTIONS.items()):
            return False
        if (
            p["low"] > p["high"]
            or p["high"] > p["gust"]
            or p["minWave"] > p["maxWave"]
            or p["end"] - p["start"] < p["duration"]
        ):
            return False
    return True


def quiet(plan, clock):
    q = plan.get("quiet")
    if not q:
        return False
    start, end = q
    return start <= clock < end if start < end else clock >= start or clock < end


# Same designated areas and seasonal restrictions as the visual planner.
GUARDS = set(
    "silwerstroomstrand silwerstroomstrand-tidal-pool big-bay camps-bay-north camps-bay-central camps-bay-south camps-bay-tidal-pool clifton-fourth-beach maidens-cove-north-sandy-cove maidens-cove-tidal-pool-west-inside maidens-cove-tidal-pool-east-inside fish-hoek-beach gordons-bay-bikini-beach gordons-bay-east-beach gordons-bay-milkwoods hout-bay-mariners-wharf hout-bay-chapmans-peak monwabisi-beach monwabisi-tidal-pool llandudno macassar-beach melkbosstrand milnerton-lighthouse muizenberg-surfers-corner muizenberg-pavilion mnandi-beach st-james-tidal-pool dangers-beach strand-lifesaving-club blue-waters-resort strandfontein-beach strandfontein-tidal-pool clovelly-beach sunrise-beach-parking-area".split()
)
CHAIRS = set(
    "hout-bay-chapmans-peak hout-bay-mariners-wharf maidens-cove-north-sandy-cove melkbosstrand strandfontein-beach camps-bay-central camps-bay-north camps-bay-south silwerstroomstrand gordons-bay-bikini-beach fish-hoek-beach muizenberg-surfers-corner muizenberg-pavilion".split()
)
PARKING = set(
    "tableview big-bay camps-bay-north camps-bay-central camps-bay-south fish-hoek-beach muizenberg-surfers-corner strand-lifesaving-club".split()
)
DOGS = set(
    "tableview clovelly-beach dangers-beach glencairn-beach lagoon-beach long-beach-kommetjie simons-town-long-beach mouille-point-beach windmill-beach fishermans-beach".split()
)


def dog_hour(k, m, h):
    winter = 4 <= m <= 10
    if k in {"muizenberg-surfers-corner", "muizenberg-pavilion", "glen-beach", "llandudno"}:
        return winter or h < 9 or h >= 18
    if k == "melkbosstrand":
        return winter or m == 11 or h < 9 or h >= 19
    return k in DOGS or (winter and k in {"clifton-second-beach", "clifton-fourth-beach"})


def minute(t):
    return int(t[11:13]) * 60 + int(t[14:16])


def hhmm(t):
    return f"{int(t) // 60:02}:{int(t) % 60:02}"


def angle(a, b):
    return abs((a - b + 180) % 360 - 180)


def score(sport, p, r, site, sun, month, h):
    """Match activities.js on the same model hour, including missing-field exclusions."""
    try:
        w, g = r["wind_speed_10m"] / 1.852, r["wind_gusts_10m"] / 1.852
        direction = r["wind_direction_10m"]
        rain, u, air = r["precipitation_probability"], r["uv_index"], r["temperature_2m"]
        s, temp, period = (
            r.get("swell_wave_height"),
            r.get("sea_surface_temperature"),
            r.get("swell_wave_period"),
        )
        tide = r["tide"]
        face = site.get("facing")
        if None in (direction, air, rain, u) or r["weather_code"] >= 95:
            return None
        delta = angle(direction, face) if face is not None else None
        if sport in KITE | PADDLE and (
            delta is None or delta > 90 or (sport in KITE and delta <= 30)
        ):
            return None
        if p["preferred"] != "any" and angle(direction, int(p["preferred"])) > 45:
            return None
        if not p["low"] <= w <= p["high"] or g > p["gust"] or rain > p["rain"]:
            return None
        if s is None and (sport in WET | {"fish"} or p["minWave"] or p["maxWave"] < 6):
            return None
        if s is not None and not p["minWave"] <= s <= p["maxWave"]:
            return None
        if (p["period"] or sport == "surf") and (period is None or period < p["period"]):
            return None
        if (sport in WET and temp is None) or (p["temp"] and temp < p["temp"]):
            return None
        if p["tide"] not in ("any", tide):
            return None
        if sport in {"run", "dog", "fish"} and r.get("sea_level_height_msl") is None:
            return None
        wind = abs(w - (p["high"] + p["low"]) / 2) * 2 if sport in KITE else w * 0.95
        cost = wind + max(0, g - w) * 0.7 + rain * 0.22 + u * 0.85
        if sport in KITE:
            cost += abs(70 - delta) * 0.23 + s * 1.6
        if sport == "surf":
            cost += (
                abs(s - 1.35) * 8
                + max(0, 13 - period) * 2
                + (0 if delta is not None and delta > 90 else 6)
            )
            if face is not None and r.get("swell_wave_direction") is not None:
                cost += min(10, angle(r["swell_wave_direction"], face) / 12)
        if sport in PADDLE | {"swim"}:
            wave = r.get("wind_wave_height")
            cost += s * 6 + max(0, 19 - temp) * 1.3 + (wave if wave is not None else 1) * 5
        if sport == "family":
            cost += abs(23 - air) * 1.6 + u
        if sport in {"dog", "run"}:
            cost += abs(17 - air) * 1.3 + min(20, max(0, (r["sea_level_height_msl"] + 1) * 8))
        if sport == "fish":
            cost += (
                s * 5
                + (0 if tide == "Rising" else 5)
                + min(4, min(abs(h * 60 + 30 - t) for t in sun) / 45)
            )
        if sport == "photo":
            cost += (
                min(35, min(abs(h * 60 + 30 - t) for t in sun) * 0.16)
                + abs(30 - r["cloud_cover"]) * 0.16
            )
        if sport == "whale":
            cost += (
                s * 4
                + (0 if 6 <= month <= 11 else 16)
                + (8 if site.get("coast") == "Atlantic" else 0)
            )
        if sport in {"whale", "photo"}:
            cost += max(0, 10000 - r["visibility"]) * 0.002
        return int(max(0, 100 - cost) + 0.5)
    except (KeyError, TypeError):
        return None


def notices(data, k, sport=None):
    if not city_site(k):
        return []
    return [
        n["title"]
        for n in data.get("alerts") or []
        if not n["sites"]
        or n.get("unresolved")
        or (
            k in n["sites"]
            and not (sport in ("run", "dog", "photo") and n.get("impact") in ("offshore", "water"))
        )
    ]


def windows(data, k, sport, p, day, home, after=0, *, family_limits=None):
    site = data["sites"][k]
    air = (data.get("air") or {}).get(k, {})
    sea = (data.get("marine") or {}).get(k, {})
    key = day.isoformat()
    times = air.get("sun", {}).get(key)
    if not times or not all(times) or not sea:
        return []
    sun = list(map(minute, times))
    if not site.get("region"):
        sample = (data.get("quality") or {}).get(k, {})
        if (
            data.get("alerts") is None
            or notices(data, k, sport)
            or (sport in WET and sample.get("flag") != "Green")
        ):
            return []
    if p["days"] not in ("all", "weekend" if day.weekday() >= 5 else "weekday"):
        return []
    if p["range"]:
        if not home or None in home:
            return []
        lat, lon = home
        if (
            math.hypot(
                site["lat"] - lat,
                (site["lon"] - lon) * math.cos(math.radians((site["lat"] + lat) / 2)),
            )
            * 111.195
            > p["range"]
        ):
            return []
    george = site.get("district") == "George" and site.get("roster")
    patrol = site.get("patrol_window")
    guard = bool(george or patrol or k in GUARDS)
    if family_limits:
        sample = (data.get("quality") or {}).get(k, {})
        if (family_limits["park"] and k not in PARKING) or (
            family_limits["sample"] and (site.get("region") or sample.get("flag") != "Green")
        ):
            return []
    roster = sport == "swim" or (family_limits and family_limits["roster"])
    if not {
        "any": True,
        "wc": site.get("wc"),
        "chair": k in CHAIRS,
        "park": k in PARKING,
        "guard": guard or k == "kalk-bay-harbour-beach",
    }[p["facility"]]:
        return []
    if (
        sport in KITE
        and k not in {"big-bay", "tableview", "melkbosstrand"}
        and not site.get("kite")
    ):
        return []
    if sport in WET - {"swim"} and "tidal-pool" in k:
        return []
    if patrol:
        first, last, start, end = patrol
    else:
        first, last = "2026-12-01", "2027-01-31" if george else "2027-02-28"
        start, end = ((9, 17) if key < "2026-12-14" else (7, 19)) if george else (10, 18)
    if roster and (not guard or not first <= key <= last):
        return []
    runs = []
    for h in range(24):
        a, b = max(h * 60, sun[0], p["start"] * 60, after), min(h * 60 + 60, sun[1], p["end"] * 60)
        if (
            a >= b
            or (roster and not start <= h < end)
            or (sport == "dog" and not dog_hour(k, day.month, h))
        ):
            continue
        stamp = key + "T" + hhmm(h * 60)
        r = {**air["hours"].get(stamp, {}), **sea["hours"].get(stamp, {})}
        if family_limits:
            air_temp = r.get("temperature_2m")
            sea_temp = r.get("sea_surface_temperature")
            if (
                air_temp is None
                or sea_temp is None
                or not family_limits["low"] <= air_temp <= family_limits["high"]
                or sea_temp < family_limits["sea"]
            ):
                continue
        level = r.get("sea_level_height_msl")
        nxt = sea["hours"].get(key + "T" + hhmm(h * 60 + 60), {}).get("sea_level_height_msl")
        r["tide"] = (
            "Unknown"
            if None in (level, nxt)
            else "Rising"
            if nxt > level
            else "Falling"
            if nxt < level
            else "Level"
        )
        fit = score(sport, p, r, site, sun, day.month, h)
        if fit is None:
            continue
        if not runs or runs[-1]["end"] != a:
            runs.append(dict(start=a, scores=[], row=r, site=k))
        runs[-1]["end"] = b
        runs[-1]["scores"].append(fit)
    ranked = [
        dict(x, score=int(sum(x["scores"]) / len(x["scores"]) + 0.5))
        for x in runs
        if x["end"] - x["start"] >= p["duration"] * 60
    ]
    return sorted(ranked, key=lambda x: (-x["score"], x["start"] - x["end"]))


def conditions(row):
    def val(key, unit="", scale=1):
        value = row.get(key)
        return "—" if value is None else f"{value / scale:.1f}{unit}"

    return (
        f"Wind {val('wind_speed_10m', ' kt', 1.852)} from {val('wind_direction_10m', '°')} · "
        f"gust {val('wind_gusts_10m', ' kt', 1.852)} · swell {val('swell_wave_height', ' m')} · "
        f"sea {val('sea_surface_temperature', '°C')} · UV {val('uv_index')}"
    )


def context(data, k, now):
    if data["sites"][k].get("region"):
        return "No City sample or notice coverage"
    q = (data.get("quality") or {}).get(k)
    age = (now.date() - date.fromisoformat(q["date"])).days if q else None
    text = f"{q['flag']} sample {age}d old" if q else "Sample unavailable"
    if data.get("alerts") is None:
        return text + " · Notices unavailable"
    return text + " · " + (" / ".join(notices(data, k))[:150] or "No listed notices")


def span(w):
    return f"{hhmm(w['start'])}–{hhmm(w['end'])}"


def briefing(data, keys, profiles, now, home):
    rows = []
    for sport, p in profiles.items():
        pool = [
            w
            for k in keys
            for w in windows(data, k, sport, p, now.date(), home, now.hour * 60 + now.minute)
        ]
        if not pool:
            rows.append(f"{SPORTS[sport]} · No remaining match")
            continue
        w = max(pool, key=lambda w: (w["score"], w["end"] - w["start"]))
        rows.append(
            f"{SPORTS[sport]} · {data['sites'][w['site']]['name']} {span(w)} · {w['score']}/100"
        )
    for k in keys:
        turns = (data.get("marine") or {}).get(k, {}).get("turns", [])
        tide = " / ".join(
            t["kind"] + " " + t["time"][11:16]
            for t in [t for t in turns if t["time"] > now.strftime("%Y-%m-%dT%H:%M")][:2]
        )
        rows.append(
            f"{data['sites'][k]['name']} · {tide or 'Tides unavailable'}\n{conditions(data['snap'].get(k, {}))}\n{context(data, k, now)}"
        )
    return rows


def outlook_rows(data, keys, profiles, day, home, weekend):
    """Compare complete calendar days, never the remainder against a full day."""

    def best(sport, p, offset):
        pool = (
            w for k in keys for w in windows(data, k, sport, p, day + timedelta(days=offset), home)
        )
        return max(pool, key=lambda w: (w["score"], w["end"] - w["start"]), default=None)

    for sport, p in profiles.items():
        if weekend:
            for offset, label in ((1, "Sat"), (2, "Sun")):
                w = best(sport, p, offset)
                if w:
                    yield f"{label} · {SPORTS[sport]} · {data['sites'][w['site']]['name']} {span(w)} · {w['score']}/100"
        else:
            a, b = best(sport, p, 0), best(sport, p, 1)
            if a and b and b["score"] >= a["score"] + 5:
                yield f"{SPORTS[sport]} · {data['sites'][b['site']]['name']} {span(b)} · {a['score']} → {b['score']}/100"


def notifications(data, pref, now, home):
    """Return local messages and update bounded, per-user deduplication state."""
    plan = pref["plan"]
    day = now.date()
    today = day.isoformat()
    clock = now.strftime("%H:%M")
    muted = quiet(plan, clock)
    keys = [
        k
        for k in data["selected"]
        if k in pref["beaches"] and pref.get("muted", {}).get(k, 0) <= now.timestamp()
    ]
    memory = pref.setdefault("memory", {})
    sent = memory["sent"] = {k: v for k, v in memory.get("sent", {}).items() if v >= today}
    above = memory.setdefault("above", {})
    watching = memory.setdefault("watching", {})
    result = []
    profiles = plan.get("profiles", {})
    for kind in ("weekend", "tomorrow"):
        if (
            not keys
            or plan.get(kind) != clock
            or kind in sent
            or (kind == "weekend" and day.weekday() != 4)
        ):
            continue
        sent[kind] = today
        if muted:
            continue
        weekend = kind == "weekend"
        lines = list(outlook_rows(data, keys, profiles, day, home, weekend))
        if not lines and not weekend:
            continue
        title = "Weekend outlook" if weekend else "Tomorrow looks better"
        for i in range(0, max(1, len(lines)), 7):
            text = "\n".join(lines[i : i + 7]) or "No matching windows available"
            result.append((title, text + "\nSAST · Forecast fit only. Check local notices."))
    delivery = plan.get("rest_day", plan.get("daily")) if day.weekday() >= 5 else plan.get("daily")
    if keys and delivery == clock and "daily" not in sent:
        sent["daily"] = today
        if not muted:
            rows = briefing(data, keys, profiles, now, home)
            # Keep individual mobile payloads small, even at the favourite limit.
            chunk = ""
            for row in rows:
                if len(chunk) + len(row) > 920:
                    result.append(("Daily outlook", chunk.strip()))
                    chunk = ""
                chunk += row + "\n"
            result.append(("Daily outlook", chunk.strip()))
    for k in keys:
        name = data["sites"][k]["name"]
        row = data["snap"].get(k, {})
        for kind, limit in plan.get("limits", {}).items():
            field, _, unit = THRESHOLDS[kind]
            value = row.get(field)
            if value is None:
                continue
            key = k + ":" + kind
            if value >= limit and above.get(key) is False and not muted:
                result.append(
                    (
                        name,
                        f"Model {kind.upper()} {value:.1f}{unit} · reached your {limit}{unit} threshold",
                    )
                )
            above[key] = value >= limit
        sea = (data.get("marine") or {}).get(k, {})
        for t in sea.get("turns", []):
            if t["kind"] not in plan.get("turns", []):
                continue
            due = now + timedelta(minutes=plan.get("advance", 30))
            key = k + t["kind"] + t["time"]
            if t["time"] == due.strftime("%Y-%m-%dT%H:%M") and key not in sent:
                sent[key] = due.date().isoformat()
                if not muted:
                    result.append(
                        (
                            name,
                            f"Estimated {t['kind'].lower()} tide · {t['time'][11:16]} SAST · {t['level']:+.2f} m MSL",
                        )
                    )
    for key, w in list(watching.items()):
        k, sport = w["site"], w["sport"]
        stamp = now.hour * 60 + now.minute
        if (
            k not in keys
            or sport not in profiles
            or w["date"] < today
            or (w["date"] == today and stamp >= w["end"])
        ):
            del watching[key]
            continue
        if (
            not data.get("air")
            or not data.get("marine")
            or (
                not data["sites"][k].get("region")
                and (data.get("alerts") is None or (sport in WET and data.get("quality") is None))
            )
        ):
            continue
        runs = windows(data, k, sport, profiles[sport], date.fromisoformat(w["date"]), home)
        match = next((x for x in runs if x["start"] <= w["start"] and x["end"] >= w["end"]), None)
        if (
            match
            and plan.get("decline")
            and "score" in w
            and (w["date"] > today or stamp < w["start"])
        ):
            # Restrict the average to the original hours if the new run extends beyond them.
            offset = w["start"] // 60 - match["start"] // 60
            count = (w["end"] + 59) // 60 - w["start"] // 60
            scores = match["scores"][offset : offset + count]
            if scores and (fit := int(sum(scores) / len(scores) + 0.5)) <= w["score"] - 10:
                old = w.pop("score")
                if not muted:
                    result.append(
                        (
                            data["sites"][k]["name"],
                            f"{SPORTS[sport]} · {span(w)} forecast fit fell from {old} to {fit}/100. Recheck conditions.",
                        )
                    )
        if not match:
            del watching[key]
            if plan.get("changes") and not muted:
                result.append(
                    (
                        data["sites"][k]["name"],
                        f"{SPORTS[sport]} · {span(w)} no longer fully matches. Recheck the forecast and notices.",
                    )
                )
    if plan.get("sessions"):
        target = now + timedelta(minutes=plan.get("lead", 30))
        start = target.hour * 60 + target.minute
        for k in keys:
            sunrise = (
                (data.get("air") or {}).get(k, {}).get("sun", {}).get(target.date().isoformat())
            )
            if target.minute and (not sunrise or not sunrise[0] or minute(sunrise[0]) != start):
                continue
            for sport, p in profiles.items():
                key = f"{k}:{sport}:{target.date()}:{start}"
                if key in sent:
                    continue
                for w in windows(data, k, sport, p, target.date(), home):
                    if w["start"] != start:
                        continue
                    sent[key] = target.date().isoformat()
                    if muted:
                        continue
                    body = f"{SPORTS[sport]} · {span(w)} SAST · {w['score']}/100\n{conditions(w['row'])}\n{context(data, k, now)} · Check local notices."
                    if not plan.get("important"):
                        result.append((data["sites"][k]["name"], body))
                    if plan.get("changes") or plan.get("decline"):
                        watching[key] = dict(
                            site=k,
                            sport=sport,
                            date=target.date().isoformat(),
                            start=start,
                            end=w["end"],
                            score=w["score"],
                        )
    return result
