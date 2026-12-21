"""Local trip comparisons, profile watches, journals and opt-in household summaries."""

from datetime import datetime, timedelta
from math import isfinite
from uuid import uuid4

from .const import MAX_FAVOURITES
from .outlook import SPORTS, bounded, hhmm, notices, quiet

METRICS = {
    "wind": ("wind_speed_10m", 1.852, 4, "kt"),
    "gust": ("wind_gusts_10m", 1.852, 5, "kt"),
    "swell": ("swell_wave_height", 1, 0.5, "m"),
    "air": ("temperature_2m", 1, 3, "°C"),
    "sea": ("sea_surface_temperature", 1, 2, "°C"),
}
LEADS = (5, 10, 15, 30, 45, 60, 90, 120)


def sample(d, k, stamp):
    values = {}
    for source in ("air", "marine"):
        values.update((d.get(source) or {}).get(k, {}).get("hours", {}).get(stamp, {}))
    return {
        key: round(values[f] / scale, 1)
        for key, (f, scale, _, _) in METRICS.items()
        if values.get(f) is not None
    }


def trip_weather(d, t):
    rows = [
        sample(d, t["site"], f"{t['day']}T{hour:02}:00")
        for hour in range(t["start"] // 60, (t["end"] + 59) // 60)
    ]
    return {
        key: round((max(vals) if key == "gust" else sum(vals) / len(vals)), 1)
        for key in METRICS
        if len(vals := [r[key] for r in rows if key in r]) == len(rows)
    }


def assess(t, d, now, emit):
    current = trip_weather(d, t)
    previous = t.get("latest")
    if current and previous != current:
        if previous:
            t["previous"] = previous
        t["latest"] = current
    if not current:
        return
    if "original" not in t:
        t["original"] = current
    changed = [
        f"{k} {t['original'][k]} → {current[k]} {unit}"
        for k, (_, _, threshold, unit) in METRICS.items()
        if k in current
        and k in t["original"]
        and abs(current[k] - t["original"][k]) >= threshold - 1e-6
    ]
    if changed and (t["day"], t["start"]) > (now.date().isoformat(), now.hour * 60 + now.minute):
        windier = any(
            k in current
            and k in t["original"]
            and current[k] - t["original"][k] >= METRICS[k][2] - 1e-6
            for k in ("wind", "gust")
        )
        label = "Stronger wind forecast · " if windier else ""
        emit("weather", label + "Change since booking · " + ", ".join(changed), "trip_weather")


def text_value(s, limit):
    if not isinstance(s, str) or len(s) > limit or not s.isprintable():
        raise ValueError("Use a short single line of text.")
    return s.strip()


def update_extra(book, req, d, now, route, valid_choice):
    op = req.get("op")
    if op in ("publish_plan", "publish_calendar"):
        if type(req.get("enabled")) is not bool:
            raise ValueError("Choose whether to share.")
        book[op] = req["enabled"]
        book.pop("plan_state", None)
        return True
    if op not in (
        "watch",
        "watch_pause",
        "watch_remove",
        "visit",
        "forget_visit",
        "collection",
        "forget_group",
    ):
        return False
    key = req.get("id")
    if op in ("watch_remove", "watch_pause", "forget_group", "forget_visit"):
        field = {"forget_group": "groups", "forget_visit": "visits"}.get(op, "watches")
        rows = book.get(field, [])
        item = next((r for r in rows if r["id"] == key), None)
        if not item:
            raise ValueError("Item no longer available.")
        if op == "watch_pause":
            hours = req.get("hours")
            if hours not in (0, 1, 24) or type(hours) is not int:
                raise ValueError("Check pause duration.")
            item["until"] = int(now.timestamp()) + hours * 3600 if hours else 0
            item["status"] = "Paused" if hours else "Awaiting check"
        else:
            rows.remove(item)
        return True
    if op == "collection":
        sites = req.get("sites")
        name = text_value(req.get("name"), 36)
        groups = book.setdefault("groups", [])
        if (
            not name
            or not isinstance(sites, list)
            or not 1 <= len(sites) <= MAX_FAVOURITES
            or any(not isinstance(k, str) or k not in d["selected"] for k in sites)
            or len(set(sites)) != len(sites)
            or any(g["name"].casefold() == name.casefold() and g["id"] != key for g in groups)
        ):
            raise ValueError("Choose a unique name and one or more different favourites.")
        row = next((r for r in groups if r["id"] == key), None)
        if row is None:
            if key is not None or len(groups) >= 12:
                raise ValueError("Use up to 12 collections.")
            row = {"id": uuid4().hex}
            groups.append(row)
        row.update(name=name, sites=sites)
        return True
    k = req.get("site")
    if not isinstance(k, str) or k not in d["selected"]:
        raise ValueError("Select a forecast favourite.")
    if op == "visit":
        stamp = req.get("at")
        if not isinstance(stamp, str) or len(stamp) != 16:
            raise ValueError("Choose a local visit time.")
        at = datetime.strptime(stamp, "%Y-%m-%dT%H:%M").replace(tzinfo=now.tzinfo)
        sport = req.get("sport")
        rating = req.get("rating")
        if (
            at > now
            or not isinstance(sport, str)
            or sport not in SPORTS
            or not bounded(rating, 1, 5)
        ):
            raise ValueError("Choose a past visit and rate it from 1 to 5.")
        entry = dict(
            id=uuid4().hex,
            site=k,
            sport=sport,
            at=stamp,
            rating=rating,
            notes=text_value(req.get("notes", ""), 360),
            gear=text_value(req.get("gear", ""), 120),
        )
        for field, lo, hi in (("wind", 0, 150), ("sea", -5, 45)):
            value = req.get(field)
            if value is not None:
                if type(value) not in (int, float) or not lo <= value <= hi or not isfinite(value):
                    raise ValueError("Check observed wind and sea temperature.")
                entry[field] = value
        # Never substitute today's forecast for a historical observation.
        entry["model"] = (
            sample(d, k, at.strftime("%Y-%m-%dT%H:00")) if at.date() == now.date() else {}
        )
        visits = book.setdefault("visits", [])
        if len(visits) >= 250:
            raise ValueError("Journal full. Remove an older entry first.")
        visits.insert(0, entry)
        return True
    rule = req.get("rule")
    if not valid_choice(rule) or not route or route != req.get("route"):
        raise ValueError("Check your limits and saved phone.")
    rows = book.setdefault("watches", [])
    cooldown = req.get("cooldown")
    day = req.get("when")
    if (
        type(cooldown) is not int
        or cooldown not in (1, 3, 6, 12, 24)
        or day not in ("today", "tomorrow")
    ):
        raise ValueError("Choose a day and cooldown.")
    if len(rows) >= 12 or any(
        r["site"] == k and r["rule"] == rule and r["when"] == day for r in rows
    ):
        raise ValueError("Duplicate rule or 12 rules already saved.")
    rows.append(
        dict(
            id=uuid4().hex,
            rule=rule,
            site=k,
            when=day,
            cooldown=cooldown,
            route=route,
            status="Awaiting check",
        )
    )
    return True


def watch_matches(book, d, now, home, pref, available, matches):
    """Check rules against the existing hourly models. Batch hits by beach."""
    groups = {}
    for item in book.get("watches", []):
        k = item["site"]
        rule = item["rule"]
        ts = int(now.timestamp())

        def status(reason, row=item):
            row["status"] = reason

        if not pref or pref["phone"] != item["route"]:
            status("Phone changed")
            continue
        if item.get("until", 0) > ts or pref.get("muted", {}).get(k, 0) > ts:
            status("Paused")
            continue
        if k not in d["selected"] or not available(d, k, rule["sport"]):
            status("Forecast unavailable")
            continue
        offset = int(item["when"] == "tomorrow")
        date = now.date() + timedelta(days=offset)
        after = max(0, now.hour * 60 + now.minute + rule["travel"] - 1440 * offset)
        result = matches(d, k, rule, date, home, after)
        if not result:
            status(
                "Review City notice"
                if notices(d, k, item["rule"]["sport"])
                else "No matching window"
            )
            continue
        w = result[0]
        # A moving start in the same continuous window isn't a fresh match.
        token = f"{date}/{w['end']}"
        if item.get("last") == token:
            status("Already processed")
            continue
        if ts < item.get("sent", 0) + item["cooldown"] * 3600:
            status("Cooling down")
            continue
        if quiet(pref.get("plan", {}), now.strftime("%H:%M")):
            item["last"] = token
            status("Quiet hours")
            continue
        item.update(last=token, sent=ts, status="Queued")
        groups.setdefault(k, []).append(
            f"{SPORTS[rule['sport']]} · {date:%d %b} {hhmm(w['start'])}–{hhmm(w['end'])} SAST · {w['score']}/100"
        )
    return groups


def household(book, d, now, home, available, matches):
    """Aggregate only explicitly shared records. Never include account or phone identifiers."""
    if not book.get("publish_plan"):
        return {}, []
    minute = now.hour * 60 + now.minute
    picks = []
    weekend = []
    events = []
    state = book.setdefault("plan_state", {})
    for k, p in book.get("choices", {}).items():
        if not p["share"] or k not in d["selected"] or not available(d, k, p["sport"]):
            continue
        for offset in range(7):
            day = now.date() + timedelta(days=offset)
            if day.weekday() < 5:
                continue
            for w in matches(d, k, p, day, home):
                if offset or minute + p["travel"] <= w["start"]:
                    weekend.append((w["score"], -offset, -w["start"], k, w["end"]))
        windows = matches(d, k, p, now.date(), home)
        for w in windows:
            if w["start"] <= minute < w["end"] or minute + p["travel"] <= w["start"]:
                picks.append((w["score"], -w["start"], k, w["end"], p["travel"]))
            if 0 < w["start"] - minute <= 60:
                token = f"{now.date()}/{w['start']}"
                seen = state.setdefault(k, [])
                if token not in seen:
                    state[k] = [*seen[-23:], token]
                    events.append((k, "hour_ahead"))
    summary = {}
    if weekend:
        _, neg_day, neg_start, k, end = max(weekend)
        day = now.date() - timedelta(days=neg_day)
        activity = SPORTS[book["choices"][k]["sport"]]
        summary["weekend"] = (
            f"{day:%a %d %b} · {activity} at {d['sites'][k]['name']} · {hhmm(-neg_start)}–{hhmm(end)} SAST"
        )
        summary["weekend_rank"] = max(weekend)[0]
    if picks:
        fit, neg, k, end, travel = max(picks)
        start = -neg
        depart = now.replace(
            hour=start // 60, minute=start % 60, second=0, microsecond=0
        ) - timedelta(minutes=travel)
        summary.update(
            recommended=d["sites"][k]["name"],
            session=f"{hhmm(start)}–{hhmm(end)}",
            departure=depart,
            remaining=end - minute if start <= minute else 0,
            rank=fit,
        )
    trips = sorted(
        (t for t in book.get("trips", []) if t["share"] and t["site"] in d["selected"]),
        key=lambda t: (t["day"], t["start"]),
    )
    for i, t in enumerate(trips):
        value = t.get("score")
        label = (
            "Unavailable"
            if value is None
            else "Review"
            if value < 0
            else "Packing"
            if any(not x["done"] for x in t.get("pack", []))
            else "Ready"
        )
        old = t["memory"].get("readiness")
        if old and old != label:
            events.append((t["site"], "readiness"))
        t["memory"]["readiness"] = label
        if not i:
            summary.update(
                readiness=label,
                change=value - t["initial"] if value is not None and value >= 0 else None,
                alternative=t.get("alternative"),
                order=(t["day"], t["start"]),
            )
    return summary, events
