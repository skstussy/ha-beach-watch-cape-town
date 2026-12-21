"""Exercise HA lifecycle, the visual flow, permissions and sensors without external traffic."""

from datetime import UTC, datetime
from unittest.mock import patch

import pytest

pytest.importorskip("pytest_homeassistant_custom_component")
from homeassistant.config_entries import ConfigEntryState
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_beach_watch_cape_town import CONFIG_SCHEMA, device_trigger
from custom_components.ha_beach_watch_cape_town.const import DOMAIN, TRIGGERS
from custom_components.ha_beach_watch_cape_town.model import SAST
from custom_components.ha_beach_watch_cape_town.planner import SIGNALS


async def test_config_entry_only_schema(hass, caplog):
    """Only YAML entries for this integration should trigger an unsupported setup log."""
    config = {"homeassistant": {"name": "Home"}}
    assert CONFIG_SCHEMA(config) == config
    assert DOMAIN not in caplog.text
    CONFIG_SCHEMA({DOMAIN: {}})
    assert f"The {DOMAIN} integration does not support YAML setup" in caplog.text


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_install(hass, hass_ws_client, hass_admin_user):
    phone = MockConfigEntry(
        domain="mobile_app", data={"device_name": "Test phone", "user_id": hass_admin_user.id}
    )
    phone.add_to_hass(hass)
    received = []

    async def collect(call):
        received.append(call.data)

    hass.services.async_register("notify", "mobile_app_test_phone", collect)

    async def read(self, kind, sites, selected):
        now = datetime.now(UTC)
        stamp = now.astimezone(SAST).strftime("%Y-%m-%dT%H:00")
        if kind == "alerts":
            value = [dict(sites=["tableview"], title="Test notice")]
        elif kind == "quality":
            value = {"tableview": dict(flag="Green", date="2026-10-01")}
        else:
            value = {
                k: dict(hours={stamp: {"sea_surface_temperature": 17, "wind_speed_10m": 14}})
                for k in selected
            }
        return value, now

    with patch("custom_components." + DOMAIN + ".providers.Client.read", read):
        entries = hass.config_entries
        result = await entries.flow.async_init(DOMAIN, context={"source": "user"})
        assert result["type"] == FlowResultType.FORM
        assert result["step_id"] == "user"
        result = await entries.flow.async_configure(
            result["flow_id"], {"regions": ["Cape Town", "Garden Route"]}
        )
        assert result["step_id"] == "favourites"
        config = dict(
            beaches=["tableview", "gr-wilderness"], air=60, marine=180, alerts=30, quality=360
        )
        result = await entries.flow.async_configure(result["flow_id"], config)
        entry = result["result"]
        await hass.async_block_till_done(wait_background_tasks=True)
        assert entry.state == ConfigEntryState.LOADED
        assert entry.title == "Beach Watch ZA"
        assert any(
            s.entity_id.startswith("calendar.beach_watch_za")
            for s in hass.states.async_all("calendar")
        )
        devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
        beach = next(d for d in devices if (DOMAIN, "tableview") in d.identifiers)
        assert len(await device_trigger.async_get_triggers(hass, beach.id)) == len(
            TRIGGERS | SIGNALS
        )
        garden = next(d for d in devices if (DOMAIN, "gr-wilderness") in d.identifiers)
        assert {t["type"] for t in await device_trigger.async_get_triggers(hass, garden.id)} == {
            *SIGNALS,
            "rising",
            "falling",
            "wind",
            "uv",
            "swell",
        }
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
            == 41
        )
        assert data["phones"] == {phone.entry_id: "Test phone"}

        async def request(i, action, **fields):
            await client.send_json(
                {"type": DOMAIN + "/dashboard", "id": i, "action": action, **fields}
            )
            return (await client.receive_json())["success"]

        assert not await request(2, "test", phone="another")
        assert await request(3, "test", phone=phone.entry_id)
        assert not await request(4, "test", phone=phone.entry_id)
        assert await request(
            5,
            "save",
            phone=phone.entry_id,
            events=["notice", "shark", "rising"],
            beaches=["tableview"],
            plan={"grouped": True, "important": True},
            path="/beach-watch/main",
            actions=True,
        )
        feed = entry.runtime_data.feeds["alerts"]
        row = dict(sites=["tableview"], title="Shark sighting")
        feed.async_set_updated_data([row])
        feed.async_set_updated_data([row])
        await hass.async_block_till_done(wait_background_tasks=True)
        assert len(received) == 2 and "Shark sighting" in received[-1]["message"]
        assert received[-1]["data"]["group"] == "beach-watch-tableview"
        assert (
            received[-1]["data"]["actions"][0]["uri"]
            == "/beach-watch/main?bw_beach=tableview&bw_view=tides"
        )
        from custom_components.ha_beach_watch_cape_town.dashboard import send

        await send(hass, entry.runtime_data, [("tableview", "rising", {})])
        assert len(received) == 2
        await client.send_json({"type": DOMAIN + "/dashboard", "id": 6})
        saved = (await client.receive_json())["result"]
        assert saved["log"][0]["status"] == "Submitted"
        assert saved["samples"]["tableview"][0]["flag"] == "Green"
        assert saved["phone"] == phone.entry_id
        assert not await request(
            7,
            "save",
            phone=phone.entry_id,
            beaches=["tableview"],
            events=["notice"],
            path="//outside.example",
        )
        assert await request(8, "off")
        feed.async_set_updated_data([dict(row, title="New notice")])
        await hass.async_block_till_done(wait_background_tasks=True)
        assert len(received) == 2
        from custom_components.ha_beach_watch_cape_town.dashboard import scheduled

        rt = entry.runtime_data
        now = datetime.now(SAST).replace(hour=6, minute=45)
        daily = dict(phone=phone.entry_id, events=[], beaches=["tableview"])
        assert not await request(9, "save", **daily, plan={"daily": "26:00"})
        assert await request(10, "save", **daily, plan={"daily": "06:45"})
        revision = rt.revision
        with patch.object(
            rt.client, "read", side_effect=AssertionError("unexpected provider request")
        ):
            await scheduled(hass, rt, now)
            await scheduled(hass, rt, now)
        assert rt.revision == revision
        assert len(received) == 3 and "Daily outlook" in received[-1]["title"]
        assert await request(11, "off")
        with patch.object(
            rt.client, "read", side_effect=AssertionError("planner queried a provider")
        ):
            assert await request(12, "planner", edit={"op": "language", "value": "af"})
            assert not await request(
                13, "planner", edit={"op": "choice", "site": "tableview", "rule": {}}
            )
            await client.send_json({"type": DOMAIN + "/dashboard", "id": 14})
            saved = (await client.receive_json())["result"]
            assert saved["book"] == {"choices": {}, "language": "af", "trips": []}
            assert not saved["phone"] and "tableview" in saved["trends"]
            assert await request(15, "save", phone=phone.entry_id, beaches=[], events=[])
            assert await request(16, "mute", site="tableview", pause="today")
            assert not await request(17, "mute", site="unknown", pause="hour")
            await client.send_json({"type": DOMAIN + "/dashboard", "id": 18})
            response = (await client.receive_json())["result"]
            assert response["phone"] == phone.entry_id and not response["events"]
            assert response["muted"]["tableview"] > 0
            assert await request(19, "off")
        await scheduled(hass, rt, now)
        assert len(received) == 3
        registry = dr.async_get(hass)
        entities = er.async_get(hass)

        def active():
            return {d.id for d in dr.async_entries_for_config_entry(registry, entry.entry_id)}

        def sensors(device):
            return {
                e.entity_id
                for e in er.async_entries_for_device(
                    entities, device.id, include_disabled_entities=True
                )
            }

        original = active()
        assert len(original) == 3
        kept = sensors(beach)
        removed = sensors(garden)
        assert len(removed) == 15 and len(kept) == 17

        async def choose(beaches):
            form = await entries.options.async_init(entry.entry_id)
            assert form["type"] == FlowResultType.FORM
            result = await entries.options.async_configure(
                form["flow_id"], dict(config, beaches=beaches, coordinates="")
            )
            assert result["type"] == FlowResultType.CREATE_ENTRY
            await hass.async_block_till_done(wait_background_tasks=True)
            assert entry.state == ConfigEntryState.LOADED

        await choose(["tableview"])
        assert active() == original - {garden.id}
        assert sensors(beach) == kept
        assert all(entities.async_get(eid) is None for eid in removed)
        await choose(["tableview", "gr-wilderness"])
        assert active() == original
        assert sensors(garden) == removed
        # Reproduce an upgrade with a stale device already in the registry.
        entries.async_update_entry(entry, options=dict(config, beaches=["gr-wilderness"]))
        assert await entries.async_reload(entry.entry_id)
        await hass.async_block_till_done(wait_background_tasks=True)
        assert active() == original - {beach.id}
        assert sensors(garden) == removed
        assert not await request(20, "favourite", pin="Inland, -26.2, 28.1")
        assert not await request(21, "favourite", site="gr-wilderness")
        assert await request(22, "favourite", site="za-hobie")
        await hass.async_block_till_done(wait_background_tasks=True)
        assert "za-hobie" in entry.runtime_data.selected
        assert await request(23, "favourite", pin="My beach, -33.82731, 18.47976")
        await hass.async_block_till_done(wait_background_tasks=True)
        assert entry.runtime_data.selected[-1].startswith("za-gps-")
        assert len(entry.runtime_data.selected) == 3
        await choose(["tableview"])
        assert entry.runtime_data.selected == ["tableview"]
        private = {"op": "save_beach", "site": "boulders-beach", "saved": True}
        assert await request(24, "planner", edit=private)
        assert not await request(25, "planner", edit=dict(private, site="unknown"))
        await client.send_json({"type": DOMAIN + "/dashboard", "id": 26})
        assert (await client.receive_json())["result"]["book"]["saved_beaches"] == [
            "boulders-beach"
        ]
        assert entry.runtime_data.selected == ["tableview"]
        assert await request(27, "planner", edit=dict(private, saved=False))
        assert not await request(28, "forecast", site="unknown")
        assert not await request(29, "forecast", site="tableview")
        await client.send_json(
            {"type": DOMAIN + "/dashboard", "id": 30, "action": "forecast", "site": "kzn-margate"}
        )
        one = (await client.receive_json())["result"]
        assert one["site"] == "kzn-margate" and one["snap"]["wind_speed_10m"] == 14
        assert set(one["updated"]) == {"air", "marine"}
        assert entry.runtime_data.selected == ["tableview"]
        assert "kzn-margate" not in entry.runtime_data.snap
        view = dict(
            op="home_view",
            layout="Compact",
            pins=["tableview"],
            sports=["surf"],
            sync=True,
            share=False,
        )
        nav = dict(op="resume", site="tableview", tab="activities")
        assert not await request(31, "planner", edit=nav)
        assert await request(32, "planner", edit=view)
        assert await request(33, "planner", edit=nav)
        await client.send_json({"type": DOMAIN + "/dashboard", "id": 34})
        saved = (await client.receive_json())["result"]
        assert saved["book"]["resume"] == {"site": "tableview", "tab": "activities"}
        assert saved["book"]["home_view"]["pins"] == ["tableview"]
        assert saved["crew"] == []
        assert not await request(35, "planner", edit=dict(view, pins=["invalid"]))
        assert await request(36, "planner", edit=dict(view, sync=False))
        assert not await request(37, "planner", edit=nav)
        assert await entries.async_unload(entry.entry_id)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_phone_registry(hass, hass_admin_user):
    """Real HA registry lookups with three identical device names, plus another owner."""
    from custom_components.ha_beach_watch_cape_town.dashboard import phones

    registry = er.async_get(hass)
    entries = []
    entities = []
    calls = []

    async def record(call):
        calls.append((call.service, dict(call.data)))

    hass.services.async_register("notify", "mobile_app_same_phone", record)
    hass.services.async_register("notify", "send_message", record)
    for i in range(4):
        entry = MockConfigEntry(
            domain="mobile_app",
            unique_id=f"device{i}",
            data=dict(
                device_name="Same phone", user_id=hass_admin_user.id if i != 3 else "different"
            ),
        )
        entry.add_to_hass(hass)
        entries.append(entry)
        entity = registry.async_get_or_create(
            "notify", "mobile_app", f"device{i}", config_entry=entry
        )
        entities.append(entity.entity_id)
        hass.states.async_set(entity.entity_id, "unknown")
    devices, details = phones(hass, hass_admin_user)
    assert len(devices) == len(details) == 3
    assert entries[3].entry_id not in details
    assert all(info["route"] == "entity" and info["duplicate"] for info in details.values())
    await devices[entries[1].entry_id].deliver(hass, dict(message="test"))
    assert calls == [("send_message", {"message": "test", "entity_id": entities[1]})]
    hass.states.async_set(entities[1], "unavailable")
    devices, details = phones(hass, hass_admin_user)
    assert entries[1].entry_id not in devices
    assert details[entries[1].entry_id]["route"] == "unavailable"


async def test_shared_calendar_is_explicit_and_read_only(hass):
    from types import SimpleNamespace

    from custom_components.ha_beach_watch_cape_town.calendar import BeachCalendar, shared_events

    rt = SimpleNamespace(selected=["a"], sites={"a": {"name": "Beach A"}})
    trip = dict(
        site="a", sport="swim", day="2026-12-20", start=540, end=600, share=True, notes="private"
    )
    book = dict(trips=[trip, dict(trip, share=False), dict(trip, site="b")])
    assert shared_events(book, rt) == []
    book["publish_calendar"] = True
    rt.calendar_events = shared_events(book, rt)
    assert len(rt.calendar_events) == 1
    event = rt.calendar_events[0]
    assert event.start == datetime(2026, 12, 20, 9, tzinfo=SAST)
    assert event.summary == "Swimming · Beach A" and "private" not in str(event)
    calendar = BeachCalendar(rt)
    assert await calendar.async_get_events(hass, event.start, event.end) == [event]
    assert not await calendar.async_get_events(hass, event.end, event.end.replace(hour=11))
