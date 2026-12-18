"""Visual beach-specific device triggers."""

from homeassistant.components.device_automation import (
    DEVICE_TRIGGER_BASE_SCHEMA,
    InvalidDeviceAutomationConfig,
)
from homeassistant.core import Context, HassJob, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .config_flow import vol
from .const import DOMAIN, NAME, TRIGGERS, city_site
from .planner import SIGNALS

ALL = TRIGGERS | SIGNALS
TRIGGER_SCHEMA = DEVICE_TRIGGER_BASE_SCHEMA.extend({vol.Required("type"): vol.In(ALL)})


def beach(hass, device_id):
    device = dr.async_get(hass).async_get(device_id)
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if device and entries:
        return next(
            (s for s in entries[0].runtime_data.selected if (DOMAIN, s) in device.identifiers), None
        )
    return None


async def async_get_triggers(hass, device_id):
    slug = beach(hass, device_id)
    if not slug:
        return []
    return [
        dict(platform="device", domain=DOMAIN, device_id=device_id, type=k)
        for k in ALL
        if not (
            not city_site(slug)
            and k in {"shark", "notice", "sample", "better", "worse", "unlisted"}
        )
    ]


async def async_attach_trigger(hass, config, action, trigger_info):
    slug = beach(hass, config["device_id"])
    if not slug:
        raise InvalidDeviceAutomationConfig("Unknown beach")
    job = HassJob(action, NAME)

    @callback
    def check(site, kind, values):
        if slug != site or config["type"] != kind:
            return
        payload = {
            **trigger_info["trigger_data"],
            "platform": "device",
            "domain": DOMAIN,
            "device_id": config["device_id"],
            "type": kind,
            "description": ALL[kind],
            "beach": site,
            **values,
        }
        hass.async_run_hass_job(job, {"trigger": payload}, Context())

    return async_dispatcher_connect(hass, DOMAIN + "_event", check)
