"""Exercise HA lifecycle, the visual flow, permissions and sensors without external traffic."""

from datetime import UTC, datetime
from unittest.mock import patch

import pytest

pytest.importorskip("pytest_homeassistant_custom_component")
from homeassistant.config_entries import ConfigEntryState
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr

from custom_components.ha_beach_watch_cape_town import device_trigger
from custom_components.ha_beach_watch_cape_town.const import DOMAIN, TRIGGERS
from custom_components.ha_beach_watch_cape_town.model import SAST


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_install(hass, hass_ws_client):
    async def read(self, kind, sites, selected):
        now = datetime.now(UTC)
        stamp = now.astimezone(SAST).strftime("%Y-%m-%dT%H:00")
        if kind == "alerts":
            value = [dict(sites=["tableview"], title="Test notice")]
        elif kind == "quality":
            value = {"tableview": dict(flag="Green", date="2026-10-01")}
        else:
            value = {
                "tableview": dict(
                    hours={stamp: {"sea_surface_temperature": 17, "wind_speed_10m": 14}}
                )
            }
        return value, now

    with patch("custom_components." + DOMAIN + ".providers.Client.read", read):
        entries = hass.config_entries
        result = await entries.flow.async_init(DOMAIN, context={"source": "user"})
        assert result["type"] == FlowResultType.FORM
        config = dict(beaches=["tableview"], air=60, marine=180, alerts=30, quality=360)
        result = await entries.flow.async_configure(result["flow_id"], config)
        entry = result["result"]
        await hass.async_block_till_done(wait_background_tasks=True)
        assert entry.state == ConfigEntryState.LOADED
        devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
        beach = next(d for d in devices if (DOMAIN, "tableview") in d.identifiers)
        assert len(await device_trigger.async_get_triggers(hass, beach.id)) == len(TRIGGERS)
        client = await hass_ws_client(hass)
        await client.send_json({"type": DOMAIN + "/dashboard", "id": 1})
        response = await client.receive_json()
        assert response["success"], response
        data = response["result"]
        assert data["snap"]["tableview"]["advisories"] == 1
        assert len(data["sites"]) >= 70
        assert (
            len(
                [
                    s
                    for s in hass.states.async_all("sensor")
                    if s.entity_id.startswith("sensor.beach_watch")
                ]
            )
            == 18
        )
        assert (await entries.options.async_init(entry.entry_id))["type"] == FlowResultType.FORM
        assert await entries.async_unload(entry.entry_id)
