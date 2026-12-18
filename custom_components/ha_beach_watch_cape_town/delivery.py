"""Bind Companion App alerts to one user-owned registration, even for identical names."""

from collections import Counter
from dataclasses import dataclass, field
from datetime import UTC, datetime

from .model import SAST


@dataclass(frozen=True, slots=True)
class Destination:
    """Server-only address. The dashboard never handles push credentials."""

    kind: str
    address: str = field(repr=False)
    sender: object = field(default=None, repr=False)

    link_route: object = field(default=None, repr=False)

    async def deliver(self, hass, data, url=None):
        if not self.address:
            raise ValueError("Missing Companion App destination")
        if url and self.kind == "entity" and self.link_route:
            # Entity actions only accept title and message. Use only the same
            # authorised registration for opt-in tap actions, never a shared name.
            return await self.link_route.deliver(hass, data, url)
        if url and self.kind != "entity":
            data = dict(data, data={**data.get("data", {}), "url": url, "clickAction": url})
        if self.kind == "entity":
            await hass.services.async_call(
                "notify", "send_message", dict(data, entity_id=self.address), blocking=True
            )
        elif self.kind == "registration":
            # Use the loaded mobile_app notifier directly on Core versions without
            # per-device entities. Passing no target here would broadcast.
            await self.sender.async_send_message(**data, target=[self.address])
        elif self.kind == "named" and self.address.startswith("mobile_app_"):
            await hass.services.async_call("notify", self.address, data, blocking=True)
        else:
            raise ValueError("Invalid Companion App destination")


def _registration(hass, entry):
    """Check the live Core registration. Fail closed when internals differ."""
    mobile = hass.data.get("mobile_app")
    if not isinstance(mobile, dict):
        return None
    key = entry.data.get("webhook_id")
    if (
        not isinstance(key, str)
        or not key
        or mobile.get("config_entries", {}).get(key) is not entry
    ):
        return None
    notifier = mobile.get("notify")
    app = entry.data.get("app_data") or {}
    if not callable(getattr(notifier, "async_send_message", None)):
        return None
    if key not in mobile.get("push_channel", {}) and not (
        app.get("push_url") and app.get("push_token")
    ):
        return None
    return Destination("registration", key, notifier)


def _registered_at(entry):
    """Legacy config entries can have a zero timestamp instead of a creation date."""
    stamp = getattr(entry, "created_at", None)
    if not isinstance(stamp, datetime) or stamp.tzinfo is None or stamp.year <= 1970:
        return None
    return stamp.astimezone(SAST)


def directory(hass, user, slugify, entity_for):
    """Return separate server routes and display metadata for this user only."""
    entries = sorted(
        hass.config_entries.async_entries("mobile_app"),
        key=lambda e: (_registered_at(e) or datetime.min.replace(tzinfo=UTC), e.entry_id),
        reverse=True,
    )
    services = {
        e.entry_id: slugify("mobile_app_" + e.data["device_name"])
        for e in entries
        if e.data.get("device_name")
    }
    # Include disabled entries and other owners when detecting an unsafe name.
    counts = Counter(services.values())
    routes = {}
    details = {}
    for entry in entries:
        eid = entry.entry_id
        if entry.data.get("user_id") != user.id or entry.disabled_by or eid not in services:
            continue
        service = services[eid]
        duplicate = counts[service] > 1
        dest = None
        entity = entity_for(entry)
        if entity:
            dest = Destination("entity", entity, link_route=_registration(hass, entry))
        elif entity is None:
            if not duplicate and hass.services.has_service("notify", service):
                dest = Destination("named", service)
            else:
                dest = _registration(hass, entry)
        # A blocked or unavailable notify entity must never silently fall
        # through to an action with the same name.
        if dest:
            routes[eid] = dest
        added = _registered_at(entry)
        details[eid] = dict(
            name=entry.data["device_name"],
            model=entry.data.get("model") or entry.data.get("os_name") or "Companion App",
            added=added.strftime("%d %b %Y · %H:%M") if added else None,
            code=eid[-6:].upper(),
            links=bool(dest and (dest.kind != "entity" or dest.link_route)),
            duplicate=duplicate,
            route=dest.kind if dest else "unavailable",
        )
    return routes, details
