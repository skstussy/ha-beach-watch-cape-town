"""Small sensor states. Forecast arrays stay out of Recorder."""

from datetime import datetime

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, NAME, city_site
from .model import SAST

PARALLEL_UPDATES = 0
FIELDS = {
    "sea_surface_temperature": ("Sea temperature", "thermometer-water", "°C"),
    "wave_height": ("Wave height", "waves", "m"),
    "swell_wave_height": ("Swell height", "wave", "m"),
    "swell_wave_period": ("Swell period", "timer-outline", "s"),
    "swell_wave_direction": ("Swell from", "compass-outline", "°"),
    "sea_level_height_msl": ("Sea level estimate", "waves-arrow-up", "m"),
    "tide": ("Tide trend", "sine-wave", None),
    "next_high": ("Next high estimate", "arrow-up-bold", None),
    "next_low": ("Next low estimate", "arrow-down-bold", None),
    "wind_speed_10m": ("Wind speed", "weather-windy", "km/h"),
    "wind_direction_10m": ("Wind from", "compass-outline", "°"),
    "wind_gusts_10m": ("Wind gusts", "weather-windy-variant", "km/h"),
    "temperature_2m": ("Air temperature", "thermometer", "°C"),
    "uv_index": ("UV index", "weather-sunny", None),
    "precipitation_probability": ("Rain probability", "weather-pouring", "%"),
    "sample": ("Latest water sample", "test-tube", None),
    "advisories": ("City coastal notices", "alert-circle-outline", None),
}


SHARED = {
    "weekend": ("Weekend outlook", "calendar-weekend", None),
    "recommended": ("Recommended beach", "beach", None),
    "session": ("Best activity window", "calendar-clock", None),
    "departure": ("Recommended departure", "car-clock", None),
    "remaining": ("Session time remaining", "timer-outline", "min"),
    "readiness": ("Trip readiness", "bag-checked", None),
    "change": ("Trip forecast fit change", "chart-line", "points"),
    "alternative": ("Alternative beach", "map-marker-outline", None),
}


async def async_setup_entry(hass, entry, async_add_entities):
    rt = entry.runtime_data
    async_add_entities(
        [BeachSensor(rt, None, "overview")]
        + [BeachSensor(rt, None, k) for k in SHARED]
        + [
            BeachSensor(rt, slug, k)
            for slug in rt.selected
            for k in FIELDS
            if not (not city_site(slug) and k in {"advisories", "sample"})
        ]
    )


class BeachSensor(SensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, rt, slug, k):
        self.rt = rt
        self.slug = slug
        self.k = k
        self._attr_unique_id = f"{slug}_{k}" if slug else k
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, slug or DOMAIN)},
            name=NAME + " · " + rt.sites[slug]["name"] if slug else NAME,
            manufacturer="skstussy",
            model=(rt.sites[slug].get("region", "Cape Town coast") if slug else NAME),
            entry_type=DeviceEntryType.SERVICE,
        )
        self._attr_name, icon, unit = (
            FIELDS[k] if slug else SHARED.get(k, ("Online feeds", "beach", None))
        )
        self._attr_icon = "mdi:" + icon
        self._attr_native_unit_of_measurement = unit
        if k == "departure" or k.startswith("next_"):
            self._attr_device_class = SensorDeviceClass.TIMESTAMP
        if unit == "°C":
            self._attr_device_class = SensorDeviceClass.TEMPERATURE
        if unit == "km/h":
            self._attr_device_class = SensorDeviceClass.WIND_SPEED
        if unit and unit != "°" and k not in SHARED:
            self._attr_state_class = SensorStateClass.MEASUREMENT

    async def async_added_to_hass(self):
        await super().async_added_to_hass()

        @callback
        def update():
            self.async_write_ha_state()

        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, DOMAIN + ("_shared" if self.k in SHARED else "_update"), update
            )
        )

    @property
    def native_value(self):
        if self.k in SHARED:
            return self.rt.shared.get(self.k)
        if not self.slug:
            return sum(v is not None for v in self.rt.data().values())
        v = self.rt.snap.get(self.slug, {}).get(self.k)
        if self.k.startswith("next_") and v:
            return datetime.fromisoformat(v).replace(tzinfo=SAST)
        return v

    @property
    def available(self):
        return not self.slug or self.native_value is not None

    @property
    def extra_state_attributes(self):
        if self.k in SHARED:
            return None
        if not self.slug:
            return {
                "beach_watch_cape_town": True,
                "favourites": {k: self.rt.sites[k]["name"] for k in self.rt.selected},
                "revision": self.rt.revision,
                "sources": self.rt.health,
            }
        if self.k == "sample":
            return (self.rt.data().get("quality") or {}).get(self.slug)
        if self.k == "advisories":
            return {
                "notices": [
                    a["title"]
                    for a in self.rt.data().get("alerts") or []
                    if self.slug in a["sites"]
                ]
            }
        return None
