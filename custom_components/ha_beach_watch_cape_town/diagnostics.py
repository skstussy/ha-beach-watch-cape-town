"""Only technical counters. Never serialise configuration, phone or position data."""

from .const import VERSION


async def async_get_config_entry_diagnostics(hass, entry):
    runtime = entry.runtime_data
    return {
        "version": VERSION,
        "favourites": len(runtime.selected),
        "retention_days": runtime.retention,
        "sources": {
            key: {
                "minutes": info["minutes"],
                "last_success": info.get("last"),
                "status": "stale"
                if info.get("stale")
                else "online"
                if info.get("last")
                else "starting",
                "requests": runtime.client.requests.get(key, 0),
            }
            for key, info in runtime.health.items()
        },
    }
