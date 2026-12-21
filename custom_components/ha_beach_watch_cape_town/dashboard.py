"""Private, opt-in Companion App delivery. The card never supplies notification text."""

import logging
import re
from copy import deepcopy
from datetime import UTC, datetime, timedelta

from homeassistant.auth.permissions.const import POLICY_CONTROL, POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store
from homeassistant.util import slugify

from .config_flow import vol
from .const import DOMAIN, MAX_FAVOURITES, NAME, TRIGGERS, VERSION
from .coordinates import parse_pins
from .delivery import directory
from .model import SAST, current
from .outlook import SPORTS, hhmm, notifications, quiet, valid_plan
from .planner import (
    activity_history,
    available,
    evaluate_rules,
    expired,
    matches,
    migrate_book,
    monitor_trip,
    public_book,
    update_book,
)
from .providers import Down
from .sessions import household, watch_matches

BOOKS = DOMAIN + "_books"
PREFS = DOMAIN + "_preferences"
_LOGGER = logging.getLogger(__name__)


def phones(hass, user):
    registry = er.async_get(hass)

    def entity_for(entry):
        # None means a legacy installation. False means a per-device route
        # exists but cannot be used by this user.
        entities = [
            e
            for e in er.async_entries_for_config_entry(registry, entry.entry_id)
            if e.platform == "mobile_app" and e.entity_id.startswith("notify.")
        ]
        if not entities:
            return None
        if len(entities) != 1:
            return False
        entity = entities[0]
        state = hass.states.get(entity.entity_id)
        if (
            entity.disabled_by
            or state is None
            or state.state == "unavailable"
            or not hass.services.has_service("notify", "send_message")
            or not user.permissions.check_entity(entity.entity_id, POLICY_CONTROL)
        ):
            return False
        return entity.entity_id

    return directory(hass, user, slugify, entity_for)


def allowed(hass, user):
    eid = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, "overview")
    return eid and user and user.is_active and user.permissions.check_entity(eid, POLICY_READ)


def message(site, kind, row):
    title = f"{NAME} · {site}"
    if kind == "unlisted":
        body = (
            "No longer listed by the City · "
            + " / ".join(row["removed_notices"])[:320]
            + ". Check current advice. Removal does not confirm resolution."
        )
    elif kind in ("better", "worse"):
        body = f"City sample · {row['sample_date']} · {row['previous_sample']} → {row['sample']}. Dated result only."
    elif kind in ("notice", "shark"):
        body = (
            "City notice · "
            + " / ".join(row["new_notices"])[:320]
            + ". Check local flags and lifeguards."
        )
    else:
        extra = dict(
            wind=("wind_speed_10m", " km/h"), swell=("swell_wave_height", " m"), uv=("uv_index", "")
        )
        body = TRIGGERS[kind]
        if kind in extra:
            key, unit = extra[kind]
            body += f" · Model {row[key]:.1f}{unit}"
        if kind == "sample":
            body += f" · {row['sample_date']} · {row.get('sample') or 'Unrated'}"
    return {"title": title, "message": body}


async def submit(hass, user, pref, payload, slug):
    store, items = hass.data[PREFS]
    if slug and pref.get("muted", {}).get(slug, 0) > datetime.now(UTC).timestamp():
        return
    phone = phones(hass, user)[0].get(pref["phone"])
    status = "Phone unavailable"
    if phone:
        path = pref.get("path")
        url = (path + "?bw_beach=" + slug if slug else path) if path else None
        try:
            if (
                url
                and slug
                and pref.get("actions")
                and (phone.kind != "entity" or phone.link_route)
            ):
                links = [
                    ("View forecast", "tides"),
                    ("Alert controls", "mute"),
                    ("Weather map", "weatherMap"),
                ]
                if "trip" in payload:
                    url += "&bw_trip=" + payload["trip"]
                    links = [
                        ("Open trip", "trips"),
                        ("Review alternative", "alternatives"),
                        ("Remind me again", "reminder") if payload.get("repeatable") else links[1],
                    ]
                payload = {
                    key: value
                    for key, value in payload.items()
                    if key not in ("trip", "repeatable")
                }
                payload["data"] = {
                    "actions": [
                        {"action": "URI", "title": label, "uri": url + "&bw_view=" + view}
                        for label, view in links
                    ]
                }
            if pref.get("plan", {}).get("grouped") and (
                phone.kind != "entity" or (url and phone.link_route)
            ):
                payload = {
                    **payload,
                    "data": {
                        **payload.get("data", {}),
                        "group": "beach-watch-" + (slug or "outlook"),
                    },
                }
            await phone.deliver(
                hass,
                {key: value for key, value in payload.items() if key not in ("trip", "repeatable")},
                url,
            )
            status = "Submitted"
        except (HomeAssistantError, TimeoutError, KeyError, ValueError):
            status = "Failed"
            _LOGGER.warning("Companion notification failed")
    if items.get(user.id) is pref:
        event = dict(
            at=datetime.now(SAST).isoformat(timespec="minutes"),
            status=status,
            code=pref["phone"][-6:].upper(),
            title=payload["title"],
            body=payload["message"][:500],
            site=slug,
        )
        pref["log"] = [event, *pref.get("log", [])[:29]]
        store.async_delay_save(lambda: items, 1)


async def send(hass, runtime, events):
    _, items = hass.data[PREFS]
    for uid, pref in list(items.items()):
        user = await hass.auth.async_get_user(uid)
        if not allowed(hass, user):
            continue
        plan = pref.get("plan", {})
        if quiet(plan, datetime.now(SAST).strftime("%H:%M")):
            continue
        for slug, kind, row in events:
            if plan.get("important") and kind in ("rising", "falling", "better", "sample"):
                continue
            if kind in plan.get("limits", {}):
                continue
            if (
                items.get(uid) is not pref
                or slug not in pref["beaches"]
                or kind not in pref["events"]
            ):
                continue
            if kind == "shark" and "notice" in pref["events"]:
                continue
            if kind == "sample" and any(
                site == slug and event in ("better", "worse") and event in pref["events"]
                for site, event, _ in events
            ):
                continue
            await submit(hass, user, pref, message(runtime.sites[slug]["name"], kind, row), slug)


async def scheduled(hass, runtime, now):
    """Consume the existing snapshot without touching a coordinator or the dashboard revision."""
    store, items = hass.data[PREFS]
    for uid, pref in list(items.items()):
        if not pref.get("plan"):
            continue
        user = await hass.auth.async_get_user(uid)
        if not allowed(hass, user) or items.get(uid) is not pref:
            continue
        local = now.astimezone(SAST)
        await feed_messages(hass, runtime, user, pref, local)
        before = deepcopy(pref.get("memory"))
        messages = notifications(
            runtime.payload(),
            pref,
            now.astimezone(SAST),
            (hass.config.latitude, hass.config.longitude),
        )
        if before != pref.get("memory"):
            store.async_delay_save(lambda: items, 1)
        for title, body in messages:
            if items.get(uid) is not pref:
                break
            slug = next(
                (
                    k
                    for k in runtime.selected
                    if runtime.sites[k]["name"] == title and k in pref["beaches"]
                ),
                None,
            )
            await submit(hass, user, pref, {"title": f"{NAME} · {title}", "message": body}, slug)


async def feed_messages(hass, runtime, user, pref, now):
    if not pref.get("plan", {}).get("outage"):
        return
    store, items = hass.data[PREFS]
    for source, item in runtime.health.items():
        if source not in {"air", "marine"}:
            continue
        flag = pref.setdefault("outages", {})
        since = item.get("since")
        if (
            item.get("stale")
            and since
            and (now - datetime.fromisoformat(since)) < timedelta(hours=6)
        ):
            continue
        stale = bool(item.get("stale"))
        if flag.get(source, False) == stale or items.get(user.id) is not pref:
            continue
        flag[source] = stale
        store.async_delay_save(lambda: items, 1)
        if not quiet(pref["plan"], now.strftime("%H:%M")):
            state = "unavailable for six hours" if stale else "back online"
            await submit(
                hass,
                user,
                pref,
                {"title": NAME, "message": f"{source.title()} forecast {state}."},
                None,
            )


async def watch_trips(hass, runtime, now):
    from homeassistant.helpers.dispatcher import async_dispatcher_send

    from .calendar import shared_events

    try:
        now = now.astimezone(SAST)
        store, books = hass.data[BOOKS]
        items = hass.data[PREFS][1]
        d = runtime.payload()
        home = (hass.config.latitude, hass.config.longitude)
        summaries = []
        calendars = []
        for uid, book in list(books.items()):
            if not any(book.get(field) for field in ("trips", "choices", "past", "watches")):
                continue
            user = await hass.auth.async_get_user(uid)
            if not allowed(hass, user) or books.get(uid) is not book:
                continue
            before = deepcopy(book)
            pref = items.get(uid)
            if book.get("keep"):
                past = book.get("past", [])
                for trip in book.get("trips", []):
                    if expired(trip, now):
                        past.insert(
                            0,
                            {
                                field: trip[field]
                                for field in (
                                    "site",
                                    "day",
                                    "sport",
                                    "start",
                                    "end",
                                    "initial",
                                    "score",
                                )
                            },
                        )
                cutoff = (now.date() - timedelta(days=runtime.retention - 1)).isoformat()
                book["past"] = [r for r in past if r["day"] >= cutoff][:60]
            book["trips"] = [t for t in book.get("trips", []) if not expired(t, now)]
            stamp = now.strftime("%Y-%m-%dT%H") + str(
                [i.get("last") for i in runtime.health.values()]
            )
            if book.get("choices") and book.get("stamp") != stamp:
                activity_history(book, d, now, home, runtime.retention)
                book["stamp"] = stamp
            profiles = []
            for k, name in book.get("active", {}).items():
                entry = book["profiles"][k][name]
                rule = entry["rule"]
                if (
                    not entry["notify"]
                    or not pref
                    or book.get("destinations", {}).get(k, {}).get(name) != pref["phone"]
                    or k not in d["selected"]
                    or not available(d, k, rule["sport"])
                ):
                    continue
                rows = matches(d, k, rule, now.date(), home, now.hour * 60 + now.minute)
                if rows and rows[0]["start"] - rule["travel"] - 30 == now.hour * 60 + now.minute:
                    key = now.isoformat(timespec="minutes")
                    sent = book.setdefault("reminded", {})
                    if sent.get(k) != key:
                        sent[k] = key
                        if not quiet(pref.get("plan", {}), now.strftime("%H:%M")):
                            profiles.append(
                                (
                                    k,
                                    dict(
                                        title=f"{NAME} · {d['sites'][k]['name']}",
                                        message=f"{name} · {hhmm(rows[0]['start'])} SAST. Departure in 30 min.",
                                    ),
                                )
                            )
            queue = []
            for k, kind in evaluate_rules(book, d, now, home):
                async_dispatcher_send(hass, DOMAIN + "_event", k, kind, {})
            for t in book["trips"]:
                for k, signal, event, body in monitor_trip(t, d, now, home, book.get("choices")):
                    if signal:
                        async_dispatcher_send(hass, DOMAIN + "_event", k, signal, {})
                    if (
                        not event
                        or not pref
                        or t["route"] != pref["phone"]
                        or quiet(pref.get("plan", {}), now.strftime("%H:%M"))
                    ):
                        continue
                    if (
                        event == "notice"
                        and k in pref["beaches"]
                        and "notice" in pref["events"]
                        and not any(
                            not n["sites"] or n.get("unresolved") for n in d.get("alerts") or []
                        )
                    ):
                        continue
                    if event in ("leave", "prepare"):
                        body += (
                            " Current fit unavailable."
                            if t["score"] is None
                            else " No longer matches."
                            if t["score"] < 0
                            else f" Fit {t['score']}/100."
                        )
                    title = f"{NAME} · {d['sites'][k]['name']}"
                    message = f"{SPORTS[t['sport']]} · {t['day']} {hhmm(t['start'])} SAST · {body}"
                    repeatable = (
                        event == "remind"
                        and t.get("lead", 30) > 10
                        and "repeat" not in t["memory"]["sent"]
                    )
                    queue.append(
                        (
                            t,
                            k,
                            dict(
                                title=title,
                                message=message,
                                trip=t["id"][-10:],
                                repeatable=repeatable,
                            ),
                        )
                    )
            summary, signals = household(book, d, now, home, available, matches)
            for site, kind in signals:
                async_dispatcher_send(hass, DOMAIN + "_event", site, kind, {})
            if book.get("publish_calendar"):
                calendars.append((uid, book))
            if summary:
                summaries.append((uid, book, summary))
            hits = watch_matches(book, d, now, home, pref, available, matches)
            if before != book:
                store.async_delay_save(lambda: books, 1)
            for site, lines in hits.items():
                if books.get(uid) is book and items.get(uid) is pref:
                    await submit(
                        hass,
                        user,
                        pref,
                        dict(
                            title=f"{NAME} · {d['sites'][site]['name']}",
                            message="\n".join(dict.fromkeys(lines)),
                        ),
                        site,
                    )
            for k, payload in profiles:
                if books.get(uid) is book and items.get(uid) is pref:
                    await submit(hass, user, pref, payload, k)
            for t, k, payload in queue:
                if items.get(uid) is pref and t in books.get(uid, {}).get("trips", []):
                    await submit(hass, user, pref, payload, k)
        events = sorted(
            (
                e
                for uid, book in calendars
                if books.get(uid) is book
                for e in shared_events(book, runtime)
            ),
            key=lambda e: e.start,
        )
        if runtime.calendar_events != events:
            runtime.calendar_events = events
            async_dispatcher_send(hass, DOMAIN + "_calendar")
        shared = [s for user_id, b, s in summaries if books.get(user_id) is b]
        best = max(shared, key=lambda s: s.get("rank", -1), default={})
        next_trip = min((s for s in shared if "order" in s), key=lambda s: s["order"], default={})
        readings = {k: best.get(k) for k in ("recommended", "session", "remaining", "departure")}
        readings["weekend"] = max(shared, key=lambda s: s.get("weekend_rank", -1), default={}).get(
            "weekend"
        )
        readings.update({k: next_trip.get(k) for k in ("readiness", "change", "alternative")})
        if readings != runtime.shared:
            runtime.shared = readings
            async_dispatcher_send(hass, DOMAIN + "_shared")
    finally:
        runtime.planning = False


@websocket_api.websocket_command(
    {
        vol.Required("type"): DOMAIN + "/dashboard",
        vol.Optional("action", default="read"): vol.In(
            ("read", "save", "off", "test", "planner", "mute", "favourite", "forecast")
        ),
        vol.Optional("phone"): str,
        vol.Optional("actions"): bool,
        vol.Optional("pause"): vol.In(("hour", "today", "resume")),
        vol.Optional("site"): str,
        vol.Optional("pin"): vol.All(str, vol.Length(max=96)),
        vol.Optional("nickname"): vol.All(str, vol.Length(max=36)),
        vol.Optional("path"): vol.All(str, vol.Length(max=180)),
        vol.Optional("plan"): dict,
        vol.Optional("edit"): dict,
        vol.Optional("events"): [vol.In(TRIGGERS)],
        vol.Optional("beaches"): [str],
    }
)
@websocket_api.async_response
async def handle(hass, connection, msg):
    user = connection.user
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries or not allowed(hass, user):
        connection.send_error(msg["id"], "unavailable", f"{NAME} unavailable or permission denied.")
        return
    rt = entries[0].runtime_data
    if msg["action"] == "forecast":
        site = msg.get("site")
        if not site or site not in rt.sites or site in rt.selected or site.startswith("za-gps-"):
            connection.send_error(
                msg["id"], "invalid_site", "Choose a directory beach outside your favourites."
            )
            return
        try:
            result = await rt.client.lookup(rt.sites, site, user.id)
        except Down as exc:
            connection.send_error(msg["id"], "unavailable", str(exc))
            return
        now = datetime.now(SAST)
        feeds = {kind: {site: result[kind]} for kind in ("air", "marine")}
        result["snap"] = current({**rt.data(), **feeds}, site, now)
        connection.send_result(msg["id"], result)
        return
    if msg["action"] == "favourite":
        if not user.is_admin:
            connection.send_error(
                msg["id"], "unauthorized", "Only administrators can change shared forecasts."
            )
            return
        entry = entries[0]
        previous = entry.options or entry.data
        if len(rt.selected) >= MAX_FAVOURITES or previous != rt.options:
            connection.send_error(
                msg["id"],
                "unavailable",
                "Review your 16 favourites in Configure or wait for a reload.",
            )
            return
        options = dict(previous)
        if "pin" in msg:
            raw = msg["pin"].strip()
            try:
                pins = await hass.async_add_executor_job(parse_pins, raw, rt.sites, rt.selected)
                if len(pins) != 1 or len(raw.splitlines()) != 1:
                    raise ValueError
            except ValueError:
                connection.send_error(
                    msg["id"],
                    "invalid_choice",
                    "Check the beach name and coordinates. Avoid duplicate favourites.",
                )
                return
            key = next(iter(pins))
            options["pins"] = {**options.get("pins", {}), **pins}
            options["coordinates"] = (options.get("coordinates", "").strip() + "\n" + raw).strip()
        else:
            key = msg.get("site")
            if key not in rt.sites or key in rt.selected:
                connection.send_error(msg["id"], "invalid_choice", "Choose a different beach.")
                return
            options["beaches"] = [*options["beaches"], key]
        if (
            (entry.options or entry.data) != previous
            or entry not in hass.config_entries.async_loaded_entries(DOMAIN)
            or entry.runtime_data is not rt
        ):
            connection.send_error(msg["id"], "unavailable", "Settings have changed. Try again.")
            return
        hass.config_entries.async_update_entry(entry, options=options)
        hass.config_entries.async_schedule_reload(entry.entry_id)
        connection.send_result(msg["id"], {"site": key})
        return
    devices, details = phones(hass, user)

    store, items = hass.data[PREFS]
    pref = items.get(user.id, {})

    now = datetime.now(UTC).timestamp()
    if msg["action"] == "test":
        target = devices.get(msg.get("phone"))
        if not target:
            connection.send_error(
                msg["id"],
                "invalid_choice",
                "Choose an available phone. Reopen the dashboard if registrations changed.",
            )
            return
        if now - rt.last_test.get(user.id, 0) < 60:
            connection.send_error(msg["id"], "cooldown", "Wait one minute between tests.")
            return
        rt.last_test[user.id] = now
        try:
            code = details[msg["phone"]]["code"]
            await target.deliver(
                hass,
                {
                    "title": f"{NAME} · Test {code}",
                    "message": "Check the code against your selected phone. No alert settings were changed.",
                },
            )
        except (HomeAssistantError, TimeoutError, KeyError, ValueError):
            connection.send_error(msg["id"], "failed", "Home Assistant could not send the test.")
            return
        connection.send_result(msg["id"], {"sent": True, "code": code})
        return
    book_store, books = hass.data[BOOKS]
    book = books.get(user.id, {})
    if msg["action"] == "planner":
        book = deepcopy(book)
        route = pref.get("phone") if pref.get("phone") in devices else None
        try:
            update_book(
                book,
                msg.get("edit", {}),
                rt.payload(),
                datetime.now(SAST),
                (hass.config.latitude, hass.config.longitude),
                route,
            )
        except ValueError as e:
            connection.send_error(msg["id"], "invalid_choice", str(e))
            return
        if msg.get("edit", {}).get("op") not in ("home_view", "resume") and (
            books.get(user.id, {}).get("publish_calendar") or book.get("publish_calendar")
        ):
            from homeassistant.helpers.dispatcher import async_dispatcher_send

            # Rebuild from authorised books on the next minute check.
            rt.calendar_events = []
            async_dispatcher_send(hass, DOMAIN + "_calendar")
        books[user.id] = book
        if msg.get("edit", {}).get("op") == "publish_plan" and not book["publish_plan"]:
            from homeassistant.helpers.dispatcher import async_dispatcher_send

            rt.shared = {}
            async_dispatcher_send(hass, DOMAIN + "_shared")
        book_store.async_delay_save(lambda: books, 1)
        connection.send_result(msg["id"], public_book(book, datetime.now(SAST)))
        return
    if msg["action"] == "mute":
        k = msg.get("site")
        if not pref or k not in rt.selected or "pause" not in msg:
            connection.send_error(
                msg["id"], "invalid_choice", "Select a favourite and a saved phone."
            )
            return
        end = datetime.now(SAST).replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(
            days=1
        )
        pref.setdefault("muted", {})[k] = {
            "today": end.timestamp(),
            "hour": now + 3600,
            "resume": 0,
        }[msg["pause"]]
        store.async_delay_save(lambda: items, 1)
    if msg["action"] == "off":
        for profiles in book.get("profiles", {}).values():
            for profile in profiles.values():
                profile["notify"] = False
        book.pop("destinations", None)
        book.pop("watches", None)
        for trip in book.get("trips", []):
            trip.update(alerts=[], route=None)
        book_store.async_delay_save(lambda: books, 1)
        pref = {}
        items.pop(user.id, None)
        store.async_delay_save(lambda: items, 1)
    elif msg["action"] == "save":
        beaches = set(msg.get("beaches", []))
        plan = msg.get("plan", pref.get("plan", {}))
        path = msg.get("path", pref.get("path", ""))
        if path and not re.fullmatch(r"/[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_-]+)*/?", path):
            connection.send_error(msg["id"], "invalid_choice", "Choose a local dashboard view.")
            return
        if not valid_plan(plan):
            connection.send_error(
                msg["id"], "invalid_choice", "Check alert times, activities and limits."
            )
            return
        enabled = msg.get("events") or any(
            plan.get(k) for k in ("limits", "turns", "sessions", "daily", "weekend", "tomorrow")
        )
        if (
            msg.get("phone") not in devices
            or (enabled and not beaches)
            or beaches - set(rt.selected)
        ):
            connection.send_error(
                msg["id"],
                "invalid_choice",
                "Choose a phone. Select a favourite for beach alerts.",
            )
            return
        history = pref.get("memory", {})
        old = pref.get("plan", {})
        if plan != old or set(pref.get("beaches", [])) != beaches:
            history = {"sent": history.get("sent", {})}
        pref = items[user.id] = dict(
            plan=plan,
            actions=bool(path and msg.get("actions")),
            outages=pref.get("outages", {}) if old.get("outage") else {},
            muted=pref.get("muted", {}),
            memory=history,
            log=pref.get("log", []),
            path=path,
            nickname=msg.get(
                "nickname", pref.get("nickname", "") if pref.get("phone") == msg["phone"] else ""
            ).strip(),
            phone=msg["phone"],
            beaches=sorted(beaches),
            events=sorted(set(msg.get("events", []))),
        )
        store.async_delay_save(lambda: items, 1)
    connection.send_result(
        msg["id"],
        {
            **rt.payload(dashboard=True),
            "version": VERSION,
            "can_add": user.is_admin,
            "book": public_book(book, datetime.now(SAST)),
            # Share only opted-in activity lists, never names, locations or trip details.
            "crew": [
                v["sports"]
                for uid, b in books.items()
                if uid != user.id and (v := b.get("home_view", {})).get("share") and v.get("sports")
            ],
            "log": pref.get("log", []),
            "path": pref.get("path", ""),
            "nickname": pref.get("nickname", ""),
            "phones": {
                k: (
                    details[k]["name"] + " · " + details[k]["code"]
                    if details[k]["duplicate"]
                    else details[k]["name"]
                )
                for k in devices
            },
            "phone_details": details,
            "phone": pref.get("phone"),
            "events": pref.get("events", []),
            "watched": pref.get("beaches", []),
            "labels": TRIGGERS,
            "plan": pref.get("plan", {}),
            "muted": pref.get("muted", {}),
            "actions": pref.get("actions", False),
        },
    )


async def setup(hass):
    books = Store(hass, 1, DOMAIN + ".books")
    restored = await books.async_load() or {}
    changed = False
    for book in restored.values():
        changed = migrate_book(book) or changed
    if changed:
        await books.async_save(restored)
    hass.data[BOOKS] = (books, restored)
    store = Store(hass, 1, DOMAIN + ".preferences")
    hass.data[PREFS] = (store, await store.async_load() or {})
    websocket_api.async_register_command(hass, handle)
