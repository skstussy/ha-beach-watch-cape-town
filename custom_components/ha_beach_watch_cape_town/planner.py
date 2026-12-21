"""Account-scoped beach preferences, one-off trips and local rule evaluation."""

from copy import deepcopy
from datetime import date, datetime, timedelta
from uuid import uuid4

from .const import city_site
from .outlook import (
    CHAIRS,
    GUARDS,
    SPORTS,
    WET,
    bounded,
    hhmm,
    minute,
    notices,
    valid_plan,
    windows,
)
from .sessions import LEADS, assess, trip_weather, update_extra

SIGNALS = {
    "trip_weather": "A trip forecast changes materially",
    "hour_ahead": "A shared session starts within an hour",
    "readiness": "Shared trip readiness changes",
    "feed_stale": "A forecast source becomes unavailable or stale",
    "feed_back": "A forecast source recovers",
    "three_hours": "A three-hour activity window becomes available",
    "starts_soon": "A preferred activity window starts in 30 minutes",
    "trip_gain": "A trip improves by 10 points",
    "trip_drop": "A trip deteriorates by 10 points",
    "trip_alternative": "A different favourite fits the trip better",
    "above_limit": "A personal gust or swell limit is exceeded",
    "session_opens": "A saved activity window becomes available",
    "trip_due": "A planned trip reaches departure time",
    "trip_lost": "A planned trip stops matching",
    "wind_in": "Wind enters my saved range",
    "wind_out": "Wind leaves my saved range",
    "unstable": "Forecast stability deteriorates",
    "winner": "This beach becomes the highest-ranked match",
}
ALERTS = {
    "evening",
    "morning",
    "weather",
    "remind",
    "prepare",
    "leave",
    "gain",
    "drop",
    "lost",
    "notice",
    "alternative",
}


def valid_profile(sport, profile):
    return isinstance(sport, str) and valid_plan({"profiles": {sport: profile}})


def valid_family_limits(limits):
    """Trip-only criteria from the family search. Never change the saved profile."""
    return (
        isinstance(limits, dict)
        and set(limits) == {"low", "high", "sea", "park", "roster", "sample"}
        and bounded(limits["low"], -10, 48)
        and bounded(limits["high"], 0, 55)
        and limits["low"] <= limits["high"]
        and bounded(limits["sea"], 0, 35)
        and all(type(limits[field]) is bool for field in ("park", "roster", "sample"))
    )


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
    return windows(
        d,
        k,
        rule["sport"],
        rule["profile"],
        day,
        home,
        after,
        family_limits=rule.get("family_limits"),
    )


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
    if sport in WET or profile["temp"] or trip.get("family_limits"):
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


def checklist(items):
    if (
        not isinstance(items, list)
        or len(items) > 24
        or any(
            not isinstance(x, dict)
            or set(x) != {"text", "done"}
            or not isinstance(x["text"], str)
            or not 1 <= len(x["text"]) <= 64
            or type(x["done"]) is not bool
            for x in items
        )
    ):
        raise ValueError("Use up to 24 packing items of 64 characters each.")
    return items


def record_score(t, now):
    entries = t.setdefault("track", [])
    if not entries or entries[-1]["score"] != t["score"]:
        entries.append(dict(at=now.isoformat(timespec="minutes"), score=t["score"]))
        del entries[:-32]


def migrate_book(book):
    """Keep 0.9 profiles and active routing. Never enable sharing or new notifications."""
    changed = False
    for k, rule in book.get("choices", {}).items():
        if k in book.get("profiles", {}) or not valid_choice(rule):
            continue
        book.setdefault("profiles", {})[k] = {
            "Original": dict(rule=deepcopy(rule), gear="", notify=False)
        }
        book.setdefault("active", {})[k] = "Original"
        changed = True
    for trip in book.get("trips", []):
        if "pack" not in trip:
            trip["pack"] = []
            changed = True
    return changed


def public_book(book, now):
    return dict(
        **{
            key: book[key]
            for key in (
                "profiles",
                "active",
                "past",
                "keep",
                "scores",
                "groups",
                "saved_beaches",
                "home_view",
                "resume",
                "visits",
                "publish_plan",
                "publish_calendar",
            )
            if key in book
        },
        **(
            {
                "watches": [
                    {k: v for k, v in item.items() if k not in ("route", "last")}
                    for item in book["watches"]
                ]
            }
            if "watches" in book
            else {}
        ),
        choices=book.get("choices", {}),
        language=book.get("language", "en"),
        trips=[
            {k: v for k, v in t.items() if k not in ("memory", "route")}
            | (
                {"can_repeat": True}
                if "remind" in t.get("alerts", [])
                and "remind" in t["memory"]["sent"]
                and "repeat" not in t["memory"]["sent"]
                and not t.get("repeat_at")
                else {}
            )
            for t in book.get("trips", [])
            if not expired(t, now)
        ],
    )


def expired(t, now):
    return (t["day"], t["end"]) <= (now.date().isoformat(), minute(now.isoformat()))


def update_book(book, request, d, now, home, route=None):
    """The signed-in user can change only their own record."""
    op = request.get("op")
    if update_extra(book, request, d, now, route, valid_choice):
        return
    if op in ("activate", "choice", "remove", "reset"):
        book.pop("stamp", None)
    if op == "home_view":
        layout = request.get("layout")
        pins = request.get("pins")
        sports = request.get("sports")
        if (
            layout not in ("Compact", "Standard", "Cinematic")
            or not isinstance(pins, list)
            or len(pins) > 6
            or not all(isinstance(k, str) and k in d["sites"] for k in pins)
            or not isinstance(sports, list)
            or len(sports) > 13
            or not all(isinstance(k, str) and k in SPORTS for k in sports)
            or not all(type(request.get(k)) is bool for k in ("sync", "share"))
        ):
            raise ValueError("Choose up to six beaches and a valid layout.")
        book["home_view"] = dict(
            layout=layout,
            pins=list(dict.fromkeys(pins)),
            sports=list(dict.fromkeys(sports)),
            sync=request["sync"],
            share=request["share"],
        )
        if not request["sync"]:
            book.pop("resume", None)
        return
    if op == "resume":
        key, tab = request.get("site"), request.get("tab")
        if (
            not book.get("home_view", {}).get("sync")
            or not isinstance(key, str)
            or key not in d["sites"]
            or tab
            not in (
                "coast",
                "atlas",
                "mine",
                "week",
                "best",
                "guide",
                "activities",
                "tides",
                "weatherMap",
                "cams",
            )
        ):
            raise ValueError("Check dashboard sync settings.")
        book["resume"] = dict(site=key, tab=tab)
        return
    if op == "save_beach":
        key = request.get("site")
        if (
            not isinstance(key, str)
            or key not in d["sites"]
            or type(request.get("saved")) is not bool
        ):
            raise ValueError("Choose a beach in the directory.")
        saved = [k for k in book.get("saved_beaches", []) if k != key and k in d["sites"]]
        if request["saved"]:
            saved.insert(0, key)
        book["saved_beaches"] = saved
        return
    if op == "language" and request.get("value") in ("en", "af"):
        book["language"] = request["value"]
        return
    if op == "history" and type(request.get("keep")) is bool:
        book["keep"] = request["keep"]
        if not book["keep"]:
            book.pop("past", None)
        return
    if op == "departure_alert":
        t = next((t for t in book.get("trips", []) if t["id"] == request.get("id")), None)
        if not t or expired(t, now) or type(request.get("enabled")) is not bool:
            raise ValueError("Choose an upcoming saved trip.")
        if not request["enabled"]:
            t["alerts"] = [v for v in t["alerts"] if v != "remind"]
            t.pop("repeat_at", None)
            if not t["alerts"]:
                t["route"] = None
            return
        if not route or request.get("route") != route or t.get("route") not in (None, route):
            raise ValueError("Check your saved Companion App phone.")
        if "remind" in t["alerts"]:
            return
        if "prepare" in t["alerts"] and t.get("prep") == 30:
            raise ValueError("You already have a preparation reminder at that time.")
        due = datetime.fromisoformat(t["day"] + "T" + hhmm(t["start"])).replace(
            tzinfo=now.tzinfo
        ) - timedelta(minutes=t["travel"] + 30)
        if due <= now or "remind" in t["memory"]["sent"]:
            raise ValueError("The reminder time has passed.")
        t["alerts"].append("remind")
        t.update(lead=30, route=route)
        return
    if op == "repeat_reminder":
        t = next((t for t in book.get("trips", []) if t["id"] == request.get("id")), None)
        if not t or not route or t.get("route") != route or "remind" not in t["alerts"]:
            raise ValueError("Choose a trip with an active departure reminder.")
        leave = datetime.fromisoformat(t["day"] + "T" + hhmm(t["start"])).replace(
            tzinfo=now.tzinfo
        ) - timedelta(minutes=t["travel"])
        again = now.replace(second=0, microsecond=0) + timedelta(minutes=10)
        sent = t["memory"]["sent"]
        if "remind" not in sent or "repeat" in sent or t.get("repeat_at") or again >= leave:
            raise ValueError(
                "Repeat once after the original reminder and at least 11 minutes before departure."
            )
        t["repeat_at"] = again.isoformat()
        return
    if op == "pack":
        t = next((t for t in book.get("trips", []) if t["id"] == request.get("id")), None)
        if not t or expired(t, now):
            raise ValueError("Trip unavailable.")
        t["pack"] = checklist(request.get("pack"))
        return
    if op == "cancel":
        book["trips"] = [t for t in book.get("trips", []) if t["id"] != request.get("id")]
        return
    k = request.get("site")
    if not isinstance(k, str) or k not in d["selected"]:
        raise ValueError("Select a forecast favourite.")
    profiles = book.get("profiles", {}).get(k, {})
    name = request.get("name", "")
    if (
        not isinstance(name, str)
        or len(name) > 32
        or name.strip() != name
        or name in {"__proto__", "constructor", "prototype"}
        or not name.isprintable()
    ):
        raise ValueError("Choose a short profile name.")
    if op in {"activate", "remove"}:
        if name not in profiles:
            raise ValueError("Unknown profile.")
        if op == "activate":
            book.setdefault("choices", {})[k] = deepcopy(profiles[name]["rule"])
            book.setdefault("active", {})[k] = name
        else:
            del profiles[name]
            book.get("destinations", {}).get(k, {}).pop(name, None)
            if book.get("active", {}).get(k) == name:
                book["active"].pop(k)
                book.get("choices", {}).pop(k, None)
        book.get("scores", {}).pop(k, None)
        book.pop("baseline", None)
        return
    if op == "reset":
        book.get("active", {}).pop(k, None)
        book.get("scores", {}).pop(k, None)
        book.get("choices", {}).pop(k, None)
        book.pop("baseline", None)
        return
    rule = request.get("rule")
    if op == "trip" and isinstance(rule, dict) and "family_limits" in rule:
        rule = dict(rule)
        limits = rule.pop("family_limits")
        if (
            rule.get("sport") != "family"
            or not valid_family_limits(limits)
            or not valid_choice(rule)
        ):
            raise ValueError("Check the family outing limits.")
        rule["family_limits"] = limits
    elif not valid_choice(rule):
        raise ValueError("Check activity limits, travel time and preferred hours.")
    if op == "choice":
        if name:
            if len(profiles) >= 10 and name not in profiles:
                raise ValueError("Use up to ten profiles per beach.")
            gear = request.get("gear", "")
            notify = request.get("notify", False)
            if not isinstance(gear, str) or len(gear) > 240 or type(notify) is not bool:
                raise ValueError("Check equipment and alerts.")
            if notify and (not route or route != request.get("route")):
                raise ValueError("Select your saved phone first.")
            book.setdefault("profiles", {}).setdefault(k, {})[name] = dict(
                rule=rule, gear=gear, notify=notify
            )
            book.setdefault("active", {})[k] = name
            if notify:
                book.setdefault("destinations", {}).setdefault(k, {})[name] = route
            else:
                book.get("destinations", {}).get(k, {}).pop(name, None)
        else:
            book.get("active", {}).pop(k, None)
        book.get("scores", {}).pop(k, None)
        book.setdefault("profiles", {}).setdefault(k, {})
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
    replace = request.get("replace")
    old = next((t for t in trips if t["id"] == replace), None)
    if replace is not None and not old:
        raise ValueError("Trip expired or removed.")
    trips = [t for t in trips if t is not old]
    if len(trips) >= 12 or any(
        (t["site"], t["day"], t["start"], t["sport"]) == (k, day, start, rule["sport"])
        for t in trips
    ):
        raise ValueError("Trip already saved or 12 active trips reached.")
    lead = request.get("lead", 30)
    if type(lead) is not int or lead not in LEADS:
        raise ValueError("Select a departure reminder interval.")
    prep = request.get("prep", 0)
    if type(prep) is not int or not 0 <= prep <= 120 or ("prepare" in alerts and not prep):
        raise ValueError("Choose 1 to 120 minutes for a preparation reminder.")
    if "prepare" in alerts and "remind" in alerts and prep == lead:
        raise ValueError("Choose one reminder or give them different times.")
    t = dict(
        rule,
        prep=prep,
        lead=lead,
        id=replace or uuid4().hex,
        pack=checklist(request.get("pack", [])),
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
    if "prepare" in alerts and leave - timedelta(minutes=prep) < now.replace(
        second=0, microsecond=0
    ):
        raise ValueError("Preparation time has passed. Pick a later trip or turn off the reminder.")
    if "remind" in alerts and leave - timedelta(minutes=lead) < now.replace(
        second=0, microsecond=0
    ):
        raise ValueError("This reminder time has passed. Choose a later start or uncheck it.")
    if "leave" in alerts and leave < now.replace(second=0, microsecond=0):
        raise ValueError(
            "Departure time has passed. Choose a later start or turn off Time to leave."
        )
    t.update(
        score=score,
        initial=score,
        original=trip_weather(d, t),
        latest=trip_weather(d, t),
        memory=dict(
            notices=notices(d, k),
            sent=["leave"] if leave < now.replace(second=0, microsecond=0) else [],
        ),
    )
    if (
        old
        and t.get("family_limits") == old.get("family_limits")
        and all(t[key] == old[key] for key in ("day", "site", "sport", "start", "end", "profile"))
    ):
        t["initial"] = old["initial"]
        t["memory"] = deepcopy(old["memory"])
        t["track"] = old.get("track", [])
        for field in ("previous", "original", "latest"):
            if field in old:
                t[field] = old[field]
        if t["travel"] != old["travel"] or prep != old.get("prep", 0):
            t["memory"]["sent"] = [e for e in t["memory"]["sent"] if e != "prepare"]
        if t["travel"] != old["travel"] or lead != old.get("lead", 30):
            t["memory"]["sent"] = [e for e in t["memory"]["sent"] if e not in ("leave", "remind")]
    record_score(t, now)
    book["trips"] = [*trips, t]


def session_brief(t, d, score):
    """Summarise the latest model hour at the booked start for opt-in reminders."""
    if score is None:
        return "Forecast unavailable. Check before leaving."
    if score < 0:
        return "No longer matches. Review the trip and local notices."
    k = t["site"]
    stamp = t["day"] + "T" + hhmm(t["start"] // 60 * 60)
    air = d["air"][k]["hours"].get(stamp, {})
    sea = d["marine"][k]["hours"].get(stamp, {})
    wind, swell = air.get("wind_speed_10m"), sea.get("swell_wave_height")
    parts = [f"{hhmm(t['start'])} start · {score}% fit"]
    if wind is not None:
        parts.append(f"wind {wind / 1.852:.0f} kt")
    if swell is not None:
        parts.append(f"swell {swell:.1f} m")
    return " · ".join(parts)


def monitor_trip(t, d, now, home, choices=None):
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
    score = trip_fit(d, t, home, k)
    brief = session_brief(t, d, score)
    prep = t.get("prep", 0)
    ready = leave - timedelta(minutes=prep)
    if "prepare" in t["alerts"] and ready <= now < ready + timedelta(minutes=1):
        emit(
            "prepare",
            f"Preparation reminder · {prep} min until departure at {leave:%H:%M} SAST. {brief}",
        )
    lead = t.get("lead", 30)
    if (
        leave - timedelta(minutes=lead) <= now < leave - timedelta(minutes=lead - 1)
        and "remind" in t["alerts"]
    ):
        emit("remind", f"{lead} min to departure · {leave:%H:%M} SAST. {brief}")
    if t.get("repeat_at"):
        repeat = datetime.fromisoformat(t["repeat_at"])
        if now >= repeat:
            t.pop("repeat_at")
            if (
                now < min(leave, repeat + timedelta(minutes=1))
                and "remind" in t["alerts"]
                and "repeat" not in mem["sent"]
            ):
                mem["sent"].append("repeat")
                emit("remind", f"Reminder · Depart at {leave:%H:%M} SAST. {brief}", once=False)
    if leave <= now < start + timedelta(minutes=1):
        emit("leave", f"Departure {leave:%H:%M} SAST. {brief}", "trip_due")
    if city_site(k) and d.get("alerts") is not None:
        titles = notices(d, k)
        new = set(titles) - set(mem["notices"])
        if new:
            emit("notice", "New City notice · " + " / ".join(sorted(new))[:220], once=False)
        mem["notices"] = titles
    t["score"] = score
    record_score(t, now)
    t.pop("alternative", None)
    for event, hour, offset in (("morning", 6, 0), ("evening", 18, 1)):
        if (
            event in t["alerts"]
            and now < leave
            and now.hour == hour
            and now.minute == 0
            and (now + timedelta(days=offset)).date() == start.date()
        ):
            emit(
                event,
                f"{brief} · Leave {leave:%d %b %H:%M} SAST · {sum(not x['done'] for x in t.get('pack', []))} to pack.",
            )
    if score is not None:
        assess(t, d, now, emit)
    if score is None:
        return result
    if score < 0:
        emit(
            "lost",
            "The saved interval no longer matches. Review the forecast and local notices.",
            "trip_lost",
        )
    elif score >= t["initial"] + 10:
        emit("gain", f"Forecast fit improved from {t['initial']} to {score}/100.", "trip_gain")
    elif score <= t["initial"] - 10:
        emit("drop", f"Forecast fit fell from {t['initial']} to {score}/100.", "trip_drop")
    if (t["share"] or "alternative" in t["alerts"]) and now < start:
        options = []
        for site in d["selected"]:
            if site == k:
                continue
            travel = (choices or {}).get(site, {}).get("travel", 0)
            if now + timedelta(minutes=travel + prep) > start:
                continue
            value = trip_fit(d, t, home, site)
            if value is not None and value >= max(50, score + 5):
                options.append((bool(travel), value - min(30, travel / 5), value, site, travel))
        if options:
            _, _, value, site, travel = max(options)
            timing = (
                f"Leave by {start - timedelta(minutes=travel):%H:%M} SAST."
                if travel
                else "Check travel time."
            )
            t["alternative"] = d["sites"][site]["name"]
            emit(
                "alternative",
                f"{d['sites'][site]['name']} fits the same interval at {value}/100. {timing} Check local conditions.",
                "trip_alternative",
            )
    return result


def activity_history(book, d, now, home, retention):
    """Track the best full-day model fit and yesterday's view of the same day."""
    for k, p in book.get("choices", {}).items():
        if k not in d["selected"] or not available(d, k, p["sport"]):
            continue
        series = book.setdefault("scores", {}).setdefault(k, {})
        for day in list(series):
            if day < (now.date() - timedelta(days=retention - 1)).isoformat():
                del series[day]
        for offset in (0, 1):
            day = now.date() + timedelta(days=offset)
            results = matches(d, k, p, day, home)
            series.setdefault(day.isoformat(), {})["prior" if offset else "fit"] = (
                results[0]["score"] if results else -1
            )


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
        live = d["snap"].get(k, {})
        gust = live.get("wind_gusts_10m")
        swell = live.get("swell_wave_height")
        if gust is not None and swell is not None:
            above = gust > p["profile"]["gust"] * 1.852 or swell > p["profile"]["maxWave"]
            if above and state.get("above") is False:
                events.append((k, "above_limit"))
            state["above"] = above
        rows = {}
        for site in d["selected"]:
            if available(d, site, p["sport"]):
                matches_today = matches(d, site, p, now.date(), home, minute(now.isoformat()))
                if site == k:
                    long = any(w["end"] - w["start"] >= 180 for w in matches_today)
                    if long and state.get("long") is False:
                        events.append((k, "three_hours"))
                    state["long"] = long
                    if any(
                        w["start"] - minute(now.isoformat()) == 30 for w in matches_today
                    ) and state.get("soon") != now.isoformat(timespec="minutes"):
                        events.append((k, "starts_soon"))
                        state["soon"] = now.isoformat(timespec="minutes")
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
