"""Private, opt-in Companion App delivery. The card never supplies notification text."""

import logging
from datetime import UTC, datetime

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store
from homeassistant.util import slugify

from .config_flow import vol
from .const import DOMAIN, TRIGGERS

PREFS = DOMAIN + "_preferences"
_LOGGER = logging.getLogger(__name__)


def phones(hass, user):
    names = {}
    for e in hass.config_entries.async_entries("mobile_app"):
        if name := e.data.get("device_name"):
            names.setdefault(slugify("mobile_app_" + name), []).append(e)
    return {
        e.entry_id: (e.data["device_name"], service)
        for service, rows in names.items()
        if len(rows) == 1
        for e in rows
        if e.data.get("user_id") == user.id
        and not e.disabled_by
        and hass.services.has_service("notify", service)
    }


def allowed(hass, user):
    eid = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, "overview")
    return eid and user and user.is_active and user.permissions.check_entity(eid, POLICY_READ)


def message(site, kind, row):
    title = "Beach Watch · " + site
    if kind in ("notice", "shark"):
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


async def send(hass, runtime, events):
    _, items = hass.data[PREFS]
    for uid, pref in list(items.items()):
        user = await hass.auth.async_get_user(uid)
        if not allowed(hass, user):
            continue
        for slug, kind, row in events:
            if (
                items.get(uid) is not pref
                or slug not in pref["beaches"]
                or kind not in pref["events"]
            ):
                continue
            if kind == "shark" and "notice" in pref["events"]:
                continue
            phone = phones(hass, user).get(pref["phone"])
            if not phone:
                continue
            try:
                await hass.services.async_call(
                    "notify",
                    phone[1],
                    message(runtime.sites[slug]["name"], kind, row),
                    blocking=True,
                )
            except (HomeAssistantError, TimeoutError):
                _LOGGER.warning("Companion notification failed")


@websocket_api.websocket_command(
    {
        vol.Required("type"): DOMAIN + "/dashboard",
        vol.Optional("action", default="read"): vol.In(("read", "save", "off", "test")),
        vol.Optional("phone"): str,
        vol.Optional("events"): [vol.In(TRIGGERS)],
        vol.Optional("beaches"): [str],
    }
)
@websocket_api.async_response
async def handle(hass, connection, msg):
    user = connection.user
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries or not allowed(hass, user):
        connection.send_error(
            msg["id"], "unavailable", "Beach Watch unavailable or permission denied."
        )
        return
    rt = entries[0].runtime_data
    devices = phones(hass, user)

    store, items = hass.data[PREFS]
    pref = items.get(user.id, {})

    now = datetime.now(UTC).timestamp()
    if msg["action"] == "test":
        target = devices.get(msg.get("phone"))
        if not target:
            connection.send_error(msg["id"], "invalid_choice", "Select your registered phone.")
            return
        if now - rt.last_test.get(user.id, 0) < 60:
            connection.send_error(msg["id"], "cooldown", "Wait one minute between tests.")
            return
        rt.last_test[user.id] = now
        try:
            await hass.services.async_call(
                "notify",
                target[1],
                {
                    "title": "Beach Watch · Test",
                    "message": "Your test notification arrived. No alert settings were changed.",
                },
                blocking=True,
            )
        except (HomeAssistantError, TimeoutError):
            connection.send_error(msg["id"], "failed", "Home Assistant could not send the test.")
            return
        connection.send_result(msg["id"], {"sent": True})
        return
    if msg["action"] == "off":
        pref = {}
        items.pop(user.id, None)
        store.async_delay_save(lambda: items, 1)
    elif msg["action"] == "save":
        beaches = set(msg.get("beaches", []))
        if (
            msg.get("phone") not in devices
            or not msg.get("events")
            or not beaches
            or beaches - set(rt.selected)
        ):
            connection.send_error(
                msg["id"],
                "invalid_choice",
                "Choose your phone, at least one favourite and an event.",
            )
            return
        pref = items[user.id] = dict(
            phone=msg["phone"], beaches=sorted(beaches), events=sorted(set(msg["events"]))
        )
        store.async_delay_save(lambda: items, 1)
    connection.send_result(
        msg["id"],
        {
            **rt.payload(),
            "phones": {k: v[0] for k, v in devices.items()},
            "phone": pref.get("phone"),
            "events": pref.get("events", []),
            "watched": pref.get("beaches", []),
            "labels": TRIGGERS,
        },
    )


async def setup(hass):
    store = Store(hass, 1, DOMAIN + ".preferences")
    hass.data[PREFS] = (store, await store.async_load() or {})
    websocket_api.async_register_command(hass, handle)
