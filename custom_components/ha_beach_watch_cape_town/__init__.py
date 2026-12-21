"""Beach Watch ZA. One installation and one request per source per cycle."""

import logging
from datetime import UTC, datetime, timedelta
from functools import partial
from pathlib import Path

from .archive import summary, update_archive
from .const import DOMAIN, INTERVALS, NAME, VERSION, catalogue
from .history import forecast_runs, remember, revisions
from .model import SAST, changes, current
from .providers import Client, Down
from .records import check_health, rollup, statistics

_LOGGER = logging.getLogger(__name__)


def _validate_config(config: dict) -> dict:
    """Use Home Assistant's UI-only schema while keeping offline tools importable."""
    from homeassistant.helpers import config_validation as cv

    return cv.config_entry_only_config_schema(DOMAIN)(config)


CONFIG_SCHEMA = _validate_config


async def async_setup(hass, config):
    from homeassistant.components.frontend import add_extra_js_url
    from homeassistant.components.http import StaticPathConfig
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    from .dashboard import setup

    await hass.http.async_register_static_paths(
        [StaticPathConfig(f"/{DOMAIN}", str(Path(__file__).parent / "www"), False)]
    )
    add_extra_js_url(hass, f"/{DOMAIN}/beach-watch.js?v={VERSION}")
    hass.data[DOMAIN] = Client(async_get_clientsession(hass))
    await setup(hass)
    return True


def data_missing(health):
    return any(health.get(key, {}).get("stale") for key in ("air", "marine"))


class Runtime:
    def __init__(self, hass, entry, sites):
        self.hass = hass
        self.entry = entry
        self.sites = sites
        self.options = entry.options or entry.data
        self.sites.update(self.options.get("pins", {}))
        self.selected = [k for k in self.options["beaches"] if k in sites] + list(
            self.options.get("pins", {})
        )
        self.retired = (
            len(self.options["beaches"]) + len(self.options.get("pins", {})) - len(self.selected)
        )
        self.feeds = {}
        self.health = {}
        self.snap = {}
        self.baseline = {}
        self.shared = {}
        self.calendar_events = []
        self.revision = 0
        self.last_test = {}
        self.older = {}
        self.previous = {}
        self.latest = {}
        self.samples = {}
        self.archive = {}
        self.planning = False
        self.retention = int(self.options.get("retention", 30))
        self.cached = {}

        self.sample_store = None
        self.client = hass.data[DOMAIN]

    async def read(self, kind):
        from homeassistant.helpers.update_coordinator import UpdateFailed

        try:
            result, stamp = await self.client.read(kind, self.sites, self.selected)
        except Down as e:
            self.health[kind]["error"] = str(e)
            retry = max(self.health[kind]["minutes"] * 60, e.retry or 900)
            raise UpdateFailed(str(e), retry_after=retry) from e
        if kind != "quality" and self.health[kind].get("last") != stamp.isoformat():
            from homeassistant.helpers.dispatcher import async_dispatcher_send

            for slug in update_archive(self.archive, kind, result, stamp):
                async_dispatcher_send(self.hass, DOMAIN + "_event", slug, "unstable", {})
            self.archive_store.async_delay_save(lambda: self.archive, 10)
        if (
            kind == "quality"
            and self.sample_store
            and remember(self.samples, result, self.retention)
        ):
            self.sample_store.async_delay_save(lambda: self.samples, 10)
        if kind in ("air", "marine") and self.health[kind].get("last") != stamp.isoformat():
            self.older[kind] = self.previous.get(kind, {})
            self.previous[kind] = self.latest.get(kind, {})
            self.latest[kind] = result
        self.health[kind].update(last=stamp.isoformat(), error=None)
        return result

    def data(self):
        return {
            k: c.data if c.last_update_success and not self.health[k].get("stale") else None
            for k, c in self.feeds.items()
        }

    def refresh(self, now):
        from homeassistant.helpers.dispatcher import async_dispatcher_send

        from .const import city_site

        raw = {k: c.data if c.last_update_success else None for k, c in self.feeds.items()}
        for source, signal in check_health(self.health, raw, now):
            for k in self.selected:
                if source in ("air", "marine") or city_site(k):
                    async_dispatcher_send(
                        self.hass, DOMAIN + "_event", k, signal, {"source": source}
                    )
        data = self.data()
        if rollup(self.archive, data, self.selected, now.astimezone(SAST), self.retention):
            self.archive_store.async_delay_save(lambda: self.archive, 10)
        for k, row in self.snap.items():
            if (
                row.get("wind_speed_10m") is not None
                and row.get("sea_surface_temperature") is not None
            ):
                self.cached[k] = row
        self.snap = {slug: current(data, slug, now) for slug in self.selected}
        events = changes(self.baseline, self.snap)
        if events:
            from .dashboard import send

            self.entry.async_create_background_task(
                self.hass, send(self.hass, self, events), f"{NAME} notifications"
            )
        for event in events:
            async_dispatcher_send(self.hass, DOMAIN + "_event", *event)
        self.revision += 1
        async_dispatcher_send(self.hass, DOMAIN + "_update")

    def payload(self, *, dashboard=False):
        return dict(
            sites=self.sites,
            selected=self.selected,
            retired=self.retired,
            health=self.health,
            requests=self.client.requests,
            now=datetime.now(SAST).isoformat(),
            snap=self.snap,
            **self.data(),
            **(
                dict(
                    daily=statistics(self.archive, self.selected),
                    retention=self.retention,
                    cached=self.cached if data_missing(self.health) else {},
                    samples={k: self.samples[k] for k in self.selected if k in self.samples},
                    trends=summary(self.archive, self.selected, datetime.now(SAST)),
                    timeline=self.archive.get("timeline", []),
                    runs=forecast_runs(
                        (self.previous, self.older), self.data(), datetime.now(SAST)
                    ),
                    revisions=revisions(self.previous, self.data(), datetime.now(SAST)),
                )
                if dashboard
                else {}
            ),
        )


def _remove_stale_beaches(hass, entry, runtime):
    """Reconcile registered beaches with saved selections, independent of feed availability."""
    from homeassistant.helpers import device_registry as dr
    from homeassistant.helpers import entity_registry as er

    devices = dr.async_get(hass)
    entities = er.async_get(hass)
    stale = runtime.sites.keys() - set(runtime.selected)
    for device in list(dr.async_entries_for_config_entry(devices, entry.entry_id)):
        # Do not remove the hub, merged devices or records owned by other integrations.
        if len(device.identifiers) != 1:
            continue
        domain, slug = next(iter(device.identifiers))
        if domain != DOMAIN or (
            slug not in stale and not (slug.startswith("za-gps-") and slug not in runtime.selected)
        ):
            continue
        owner = getattr(device, "config_entry_id", None)
        if owner is None:
            if set(device.config_entries) != {entry.entry_id}:
                continue
        elif owner != entry.entry_id:
            continue
        attached = er.async_entries_for_device(entities, device.id, include_disabled_entities=True)
        if any(e.config_entry_id != entry.entry_id or e.platform != DOMAIN for e in attached):
            continue
        devices.async_remove_device(device.id)


async def async_setup_entry(hass, entry):
    from homeassistant.core import callback
    from homeassistant.helpers.event import async_track_time_change
    from homeassistant.helpers.storage import Store
    from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

    # Keep custom entry names, entity IDs and the existing integration domain.
    if entry.title == "Beach Watch Cape Town":
        hass.config_entries.async_update_entry(entry, title=NAME)
    rt = entry.runtime_data = Runtime(hass, entry, await hass.async_add_executor_job(catalogue))

    if rt.options.get("blueprints"):
        from .templates import install

        try:
            await hass.async_add_executor_job(install, hass.config.config_dir)
        except OSError:
            _LOGGER.warning("Cannot write the optional Beach Watch automation templates")
    rt.archive_store = Store(hass, 1, DOMAIN + ".archive")
    rt.archive = await rt.archive_store.async_load() or {}
    rt.sample_store = Store(hass, 1, DOMAIN + ".samples")
    rt.samples = await rt.sample_store.async_load() or {}

    @callback
    def update(*_):
        rt.refresh(datetime.now(UTC))

    for kind, (minimum, maximum) in INTERVALS.items():
        if not rt.selected:
            break
        minutes = max(minimum, min(maximum, int(rt.options.get(kind, minimum))))
        rt.health[kind] = {"minutes": minutes}
        coord = rt.feeds[kind] = DataUpdateCoordinator(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{NAME} {kind}",
            update_interval=timedelta(minutes=minutes),
            update_method=partial(rt.read, kind),
        )
        entry.async_on_unload(coord.async_add_listener(update))
    await hass.config_entries.async_forward_entry_setups(entry, ["sensor", "calendar"])
    _remove_stale_beaches(hass, entry, rt)
    entry.async_on_unload(
        async_track_time_change(hass, update, minute=list(range(0, 60, 10)), second=0)
    )
    from .dashboard import BOOKS, PREFS, scheduled, watch_trips

    @callback
    def minute(now):
        if hass.data[BOOKS][1] and not rt.planning:
            rt.planning = True
            entry.async_create_background_task(
                hass, watch_trips(hass, rt, now), f"{NAME} trip checks"
            )
        if any(p.get("plan") for p in hass.data[PREFS][1].values()):
            entry.async_create_background_task(
                hass, scheduled(hass, rt, now), f"{NAME} local reminders"
            )

    entry.async_on_unload(async_track_time_change(hass, minute, second=5))
    for k, coord in rt.feeds.items():
        entry.async_create_background_task(hass, coord.async_refresh(), f"{NAME} {k}")
    return True


async def async_unload_entry(hass, entry):
    rt = entry.runtime_data
    unloaded = await hass.config_entries.async_unload_platforms(entry, ["sensor", "calendar"])
    if unloaded and rt.archive:
        await rt.archive_store.async_save(rt.archive)
    if unloaded and rt.samples:
        await rt.sample_store.async_save(rt.samples)
    return unloaded
