"""Read-only household trips. Calendar publication requires a separate opt-in."""

from datetime import datetime, timedelta

from homeassistant.components.calendar import CalendarEntity, CalendarEvent
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, NAME
from .model import SAST
from .outlook import SPORTS

PARALLEL_UPDATES = 0


def shared_events(book, runtime):
    """Keep notes, location coordinates, account and contact details private."""
    events = []
    if not book.get("publish_calendar"):
        return events
    for trip in book.get("trips", []):
        k = trip["site"]
        if not trip.get("share") or k not in runtime.selected:
            continue
        day = datetime.fromisoformat(trip["day"]).replace(tzinfo=SAST)
        events.append(
            CalendarEvent(
                start=day + timedelta(minutes=trip["start"]),
                end=day + timedelta(minutes=trip["end"]),
                summary=f"{SPORTS[trip['sport']]} · {runtime.sites[k]['name']}",
            )
        )
    return events


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([BeachCalendar(entry.runtime_data)])


class BeachCalendar(CalendarEntity):
    _attr_name = NAME + " trips"
    _attr_unique_id = DOMAIN + "_shared_trips"
    _attr_should_poll = False

    def __init__(self, runtime):
        self.runtime = runtime

    async def async_added_to_hass(self):
        await super().async_added_to_hass()

        @callback
        def update():
            self.async_write_ha_state()

        self.async_on_remove(async_dispatcher_connect(self.hass, DOMAIN + "_calendar", update))

    @property
    def event(self):
        now = datetime.now(SAST)
        return next((e for e in self.runtime.calendar_events if e.end > now), None)

    async def async_get_events(self, hass, start_date, end_date):
        return [
            e for e in self.runtime.calendar_events if e.start < end_date and e.end > start_date
        ]
