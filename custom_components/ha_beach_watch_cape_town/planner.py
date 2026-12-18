"""Account-scoped beach preferences, one-off trips and local rule evaluation."""

from datetime import date, datetime, timedelta
from uuid import uuid4

from .const import city_site
from .outlook import (
    CHAIRS,
    GUARDS,
    WET,
    bounded,
    hhmm,
    minute,
    notices,
    valid_plan,
    windows,
)

SIGNALS = {
    "session_opens": "A saved activity window becomes available",
    "trip_due": "A planned trip reaches departure time",
    "trip_lost": "A planned trip stops matching",
    "wind_in": "Wind enters my saved range",
    "wind_out": "Wind leaves my saved range",
    "unstable": "Forecast stability deteriorates",
    "winner": "This beach becomes the highest-ranked match",
}
ALERTS = {"leave", "gain", "drop", "lost", "notice", "alternative"}


def valid_profile(sport, profile):
    return isinstance(sport, str) and valid_plan({"profiles": {sport: profile}})


def valid_choice(p):
    """Validate the complete personal rule, including all locally computed limits."""
    return (
        isinstance(p, dict)
        and set(p) == {"sport", "profile", "travel", "wc", "chair", "family", "share"}
        and valid_profile(p["sport"], p["profile"])
        and bounded(p["travel"], 0, 240)
        and all(type(p[k]) is bool for k in ("wc", "chair", "family", "share"))
    )


def available(d, k, sport):
    return bool(
        (d.get("air") or {}).get(k)
        and (d.get("marine") or {}).get(k)
        and (
            not city_site(k)
            or (d.get("alerts") is not None and (sport not in WET or k in (d.get("quality") or {})))
        )
    )


def matches(d, k, rule, day, home, after=0):
    site = d["sites"][k]
    if (
        (rule["chair"] and k not in CHAIRS)
        or (rule["wc"] and not site.get("wc"))
        or (rule["family"] and (not site.get("wc") or not (k in GUARDS or site.get("roster"))))
    ):
        return []
    return windows(d, k, rule["sport"], rule["profile"], day, home, after)


def trip_fit(d, trip, home, k):
    """Score only the booked interval. Never substitute a better window on the same day."""
    if not available(d, k, trip["sport"]):
        return None
    day = date.fromisoformat(trip["day"])
    air, sea = d["air"][k], d["marine"][k]
    if not all(air.get("sun", {}).get(trip["day"]) or [None]):
        return None
    sport, profile = trip["sport"], trip["profile"]
    fields = {
        "wind_speed_10m",
        "wind_gusts_10m",
        "wind_direction_10m",
        "weather_code",
        "temperature_2m",
        "precipitation_probability",
        "uv_index",
    }
    if sport in WET | {"fish"} or profile["minWave"] or profile["maxWave"] < 6:
        fields.add("swell_wave_height")
    if sport in WET or profile["temp"]:
        fields.add("sea_surface_temperature")
    if sport == "surf" or profile["period"]:
        fields.add("swell_wave_period")
    if sport in {"photo", "whale"}:
        fields.add("visibility")
    if sport == "photo":
        fields.add("cloud_cover")
    if sport in {"fish", "dog", "run"} or profile["tide"] != "any":
        fields.add("sea_level_height_msl")
    for h in range(trip["start"] // 60, (trip["end"] + 59) // 60):
        t = f"{day}T{h:02}:00"
        if t not in air["hours"] or t not in sea["hours"]:
            return None
        values = air["hours"][t] | sea["hours"][t]
        if any(values.get(field) is None for field in fields):
            return None
        if (
            profile["tide"] != "any"
            and sea["hours"].get(f"{day}T{h + 1:02}:00", {}).get("sea_level_height_msl") is None
        ):
            return None
    for w in matches(d, k, trip, day, home, trip["start"]):
        if w["start"] == trip["start"] and w["end"] >= trip["end"]:
            scores = w["scores"][: (trip["end"] + 59) // 60 - trip["start"] // 60]
            return int(sum(scores) / len(scores) + 0.5)
    return -1


def public_book(book, now):
    return dict(
        choices=book.get("choices", {}),
        language=book.get("language", "en"),
        trips=[
            {k: v for k, v in t.items() if k not in ("memory", "route")}
            for t in book.get("trips", [])
            if not expired(t, now)
        ],
    )


def expired(t, now):
    return (t["day"], t["end"]) <= (now.date().isoformat(), minute(now.isoformat()))


def update_book(book, request, d, now, home, route=None):
    """The signed-in user can change only their own record."""
    op = request.get("op")
    if op == "language" and request.get("value") in ("en", "af"):
        book["language"] = request["value"]
        return
    if op == "cancel":
        book["trips"] = [t for t in book.get("trips", []) if t["id"] != request.get("id")]
        return
    k = request.get("site")
    if not isinstance(k, str) or k not in d["selected"]:
        raise ValueError("Select a forecast favourite.")
    if op == "reset":
        book.get("choices", {}).pop(k, None)
        book.pop("baseline", None)
        return
    rule = request.get("rule")
    if not valid_choice(rule):
        raise ValueError("Check activity limits, travel time and preferred hours.")
    if op == "choice":
        book.setdefault("choices", {})[k] = rule
        book.pop("baseline", None)
        return
    if op != "trip":
        raise ValueError("Unknown planner operation.")
    start, end, day, alerts = (request.get(key) for key in ("start", "end", "day", "alerts"))
    if not (
        isinstance(day, str)
        and day in [(now.date() + timedelta(days=i)).isoformat() for i in range(7)]
        and bounded(start, 0, 1439)
        and bounded(end, 1, 1440)
        and end - start >= rule["profile"]["duration"] * 60
        and (day, start) >= (now.date().isoformat(), minute(now.isoformat()))
        and isinstance(alerts, list)
        and len(alerts) <= len(ALERTS)
        and all(isinstance(v, str) and v in ALERTS for v in alerts)
    ):
        raise ValueError("Choose an upcoming interval at least as long as the activity minimum.")
    if alerts and (not route or request.get("route") != route):
        raise ValueError("Choose your current Companion App registration again.")
    trips = [t for t in book.get("trips", []) if not expired(t, now)]
    if len(trips) >= 12 or any(
        (t["site"], t["day"], t["start"], t["sport"]) == (k, day, start, rule["sport"])
        for t in trips
    ):
        raise ValueError("Trip already saved or 12 active trips reached.")
    t = dict(
        rule,
        id=uuid4().hex,
        site=k,
        start=start,
        end=end,
        day=day,
        alerts=alerts,
        route=route if alerts else None,
    )
    score = trip_fit(d, t, home, k)
    if score is None or score < 0:
        raise ValueError(
            "This interval no longer matches. Review conditions and choose another window."
        )
    leave = datetime.fromisoformat(day + "T" + hhmm(start)).replace(tzinfo=now.tzinfo) - timedelta(
        minutes=rule["travel"]
    )
    if "leave" in alerts and leave < now.replace(second=0, microsecond=0):
        raise ValueError(
            "Departure time has passed. Choose a later start or turn off Time to leave."
        )
    t.update(
        score=score,
        initial=score,
        memory=dict(
            notices=notices(d, k),
            sent=["leave"] if leave < now.replace(second=0, microsecond=0) else [],
        ),
    )
    book["trips"] = [*trips, t]


def monitor_trip(t, d, now, home):
    """Return deduplicated transitions. Quiet hours consume alerts without delayed replay."""
    k = t["site"]
    mem = t["memory"]
    result = []

    def emit(event, text, signal=None, once=True):
        if once and event in mem["sent"]:
            return
        if once:
            mem["sent"].append(event)
        result.append(
            (k, signal if t["share"] else None, event if event in t["alerts"] else None, text)
        )

    start = datetime.fromisoformat(t["day"] + "T" + hhmm(t["start"])).replace(tzinfo=now.tzinfo)
    leave = start - timedelta(minutes=t["travel"])
    if k not in d["selected"]:
        t["score"] = None
        return result
    if leave <= now < start + timedelta(minutes=1):
        emit("leave", f"Departure {leave:%H:%M} SAST. Review the latest conditions.", "trip_due")
    if city_site(k) and d.get("alerts") is not None:
        titles = notices(d, k)
        new = set(titles) - set(mem["notices"])
        if new:
            emit("notice", "New City notice Â· " + " / ".join(sorted(new))[:220], once=False)
        mem["notices"] = titles
    score = trip_fit(d, t, home, k)
    t["score"] = score
    if score is None:
        return result
    if score < 0:
        emit(
            "lost",
            "The saved interval no longer matches. Review the forecast and local notices.",
            "trip_lost",
        )
    elif score >= t["initial"] + 10:
        emit("gain", f"Forecast fit improved from {t['initial']} to {score}/100.")
    elif score <= t["initial"] - 10:
        emit("drop", f"Forecast fit fell from {t['initial']} to {score}/100.")
    if "alternative" in t["alerts"] and "alternative" not in mem["sent"] and now < start:
        options = [
            (s, site)
            for site in d["selected"]
            if site != k
            and (s := trip_fit(d, t, home, site)) is not None
            and s >= 0
            and s >= score + 5
        ]
        if options:
            value, site = max(options)
            emit(
                "alternative",
                f"{d['sites'][site]['name']} fits the same interval at {value}/100. Check travel and local conditions.",
            )
    return result


def evaluate_rules(book, d, now, home):
    """Use a baseline and compare only successful readings. Shared events omit identity."""
    events = []
    prior = book.setdefault("baseline", {})
    for k, p in book.get("choices", {}).items():
        if k not in d["selected"] or not p["share"]:
            continue
        state = prior.setdefault(k, {})
        wind = d["snap"].get(k, {}).get("wind_speed_10m")
        if wind is not None:
            inside = p["profile"]["low"] <= wind / 1.852 <= p["profile"]["high"]
            if state.get("wind", inside) != inside:
                events.append((k, "wind_in" if inside else "wind_out"))
            state["wind"] = inside
        rows = {}
        for site in d["selected"]:
            if available(d, site, p["sport"]):
                matches_today = matches(d, site, p, now.date(), home, minute(now.isoformat()))
                rows[site] = matches_today[0]["score"] if matches_today else -1
        if k in rows:
            opened = rows[k] >= 0
            if opened and state.get("open") is False:
                events.append((k, "session_opens"))
            state["open"] = opened
        if len(rows) == len(d["selected"]):
            won = rows[k] >= 0 and rows[k] == max(rows.values())
            if won and state.get("winner") is False:
                events.append((k, "winner"))
            state["winner"] = won
    return events
