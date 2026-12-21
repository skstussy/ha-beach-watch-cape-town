"""Verify delivery routing without contacting a phone or provider."""

import asyncio
from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock

from playwright.sync_api import sync_playwright

from custom_components.ha_beach_watch_cape_town.delivery import directory
from tools.preview import review_preview


def setup():
    def entry(n, owner="current"):
        return SimpleNamespace(
            entry_id=f"reg-{n:06}",
            created_at=datetime(2026, n, 1, tzinfo=UTC),
            disabled_by=None,
            data=dict(
                user_id=owner,
                device_name="Same iPhone",
                model="iPhone13,1" if n == 1 else "iPhone17,5",
                webhook_id=f"private-{n}",
                app_data=dict(push_url="unused", push_token="secret"),
            ),
        )

    entries = [entry(1), entry(2), entry(3), entry(4, "other")]
    mobile = {
        "config_entries": {e.data["webhook_id"]: e for e in entries},
        "notify": SimpleNamespace(async_send_message=AsyncMock()),
    }
    hass = SimpleNamespace(
        data={"mobile_app": mobile},
        services=SimpleNamespace(has_service=lambda *_: True, async_call=AsyncMock()),
        config_entries=SimpleNamespace(async_entries=lambda _: entries),
    )

    def resolve(entity=lambda e: None):
        return directory(
            hass, SimpleNamespace(id="current"), lambda name: name.lower().replace(" ", "_"), entity
        )

    return hass, entries, mobile, resolve


def test_legacy_registration_dates():
    _, entries, _, resolve = setup()
    entries[0].created_at = datetime(1970, 1, 1, tzinfo=UTC)
    entries[1].created_at = datetime(2026, 12, 9, 6, 57, tzinfo=UTC)
    for unknown in (None, datetime(1970, 1, 1), datetime(1970, 1, 1, tzinfo=UTC)):
        entries[2].created_at = unknown
        routes, details = resolve()
        assert len(routes) == 3
        assert list(details)[0] == entries[1].entry_id
        assert details[entries[1].entry_id]["added"] == "09 Dec 2026 · 08:57"
        assert details[entries[0].entry_id]["added"] is None
        assert details[entries[2].entry_id]["added"] is None
        assert "1970" not in str(details)
    del entries[2].created_at
    assert resolve()[1][entries[2].entry_id]["added"] is None


def test_duplicate_registration():
    hass, entries, mobile, resolve = setup()
    routes, details = resolve()
    assert len(routes) == len(details) == 3
    assert list(details)[0] == entries[2].entry_id
    assert len({d["code"] for d in details.values()}) == 3
    assert all(d["duplicate"] for d in details.values())
    assert "private-" not in str(details) and "secret" not in str(details)
    assert entries[3].entry_id not in routes
    target = routes[entries[1].entry_id]
    assert "private-" not in repr(target)
    asyncio.run(target.deliver(hass, {"message": "test", "title": "title"}))
    mobile["notify"].async_send_message.assert_awaited_once_with(
        target=["private-2"], message="test", title="title"
    )
    hass.services.async_call.assert_not_called()
    # A stale registration, a phone with no push configuration and a disabled
    # phone must never resolve to the shared named action.
    mobile["config_entries"]["private-2"] = entries[3]
    entries[0].data["app_data"] = {}
    entries[2].disabled_by = "user"
    routes, details = resolve()
    assert not routes and len(details) == 2
    assert all(d["route"] == "unavailable" for d in details.values())
    mobile["push_channel"] = {"private-1": object()}
    assert set(resolve()[0]) == {entries[0].entry_id}
    mobile.clear()
    assert not resolve()[0]


def test_notify_entity_and_legacy_name():
    hass, entries, mobile, resolve = setup()
    routes, details = resolve(lambda e: "notify.personal" if e is entries[2] else False)
    assert list(routes) == [entries[2].entry_id]
    assert details[entries[0].entry_id]["route"] == "unavailable"
    asyncio.run(routes[entries[2].entry_id].deliver(hass, {"message": "test"}))
    hass.services.async_call.assert_awaited_once_with(
        "notify", "send_message", {"entity_id": "notify.personal", "message": "test"}, blocking=True
    )
    mobile["notify"].async_send_message.assert_not_called()
    entries[:] = entries[:1]
    routes, details = resolve()
    assert details[entries[0].entry_id]["route"] == "named"
    asyncio.run(routes[entries[0].entry_id].deliver(hass, {"message": "legacy"}))
    hass.services.async_call.assert_awaited_with(
        "notify", "mobile_app_same_iphone", {"message": "legacy"}, blocking=True
    )


def test_phone_setup(tmp_path):
    file = tmp_path / "phones.html"
    file.write_text(review_preview(), encoding="utf8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        p = browser.new_page(viewport=dict(width=350, height=790))
        p.set_default_timeout(4500)
        errors = []
        p.on("pageerror", lambda error: errors.append(str(error)))
        p.route("https://**/*", lambda route: (errors.append(route.request.url), route.abort()))
        p.goto(file.as_uri(), timeout=30000)
        p.evaluate("""()=>{
        window.sends=[];
        card.h.callWS=async m=>{sends.push(m);
        if (m.action==='test') return {sent:true,code:mock.phone_details[m.phone].code};
        return {...mock,phone:m.phone,watched:m.beaches,events:m.events,plan:m.plan};};
        mock.demo=false;card.click('dialog:bell')
        }""")
        test = p.locator('[data-a="push:test"]')
        save = p.locator('[data-a="push:save"]')
        dialog = p.locator("dialog")
        assert test.is_disabled() and save.is_disabled()
        assert p.locator(".receiver").count() == 2
        assert "Added 12 Dec 2026 · 08:15 SAST" in p.locator(".receiver").first.inner_text()
        assert "Date unavailable" in p.locator(".receiver").last.inner_text()
        assert "1970" not in dialog.inner_text()
        assert dialog.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        p.locator(".blocked summary").click()
        assert "D221EF" in p.locator(".blocked").inner_text()
        p.locator(".receiver").last.click()
        assert "C7D45F" in p.locator("output").inner_text()
        test.click()
        assert "Test submitted · C7D45F" in p.locator("output").inner_text()
        assert p.evaluate("sends.map(m=>[m.action,m.phone])") == [["test", "bay"]]
        save.click()
        assert p.locator("input[name=phone]:checked").input_value() == "bay"
        assert "Alerts saved" in p.locator("output").inner_text()
        assert p.evaluate("sends.map(m=>[m.action,m.phone])") == [["test", "bay"], ["save", "bay"]]
        p.evaluate(
            """()=>{delete card.data.phones.bay;card.data.phone_details.bay.route='unavailable';card.draw()}"""
        )
        assert test.is_disabled() and save.is_disabled()
        assert "saved phone is unavailable" in dialog.inner_text()
        assert p.locator('[data-a="push:off"]').is_visible()
        p.evaluate("()=>{card.data.phones={};card.draw()}")
        assert "No available phone" in dialog.inner_text()
        assert not test.count() and not save.count()
        assert not errors
        browser.close()


def test_opt_in_link_targets_exact_registration():
    hass, entries, mobile, resolve = setup()
    devices, details = resolve(lambda e: "notify.personal" if e is entries[2] else False)
    entry = entries[2]
    route = devices[entry.entry_id]
    assert details[entry.entry_id]["links"]
    path = "/dashboard-coast/0?bw_beach=tableview"
    asyncio.run(route.deliver(hass, {"message": "notice"}, path))
    mobile["notify"].async_send_message.assert_awaited_once_with(
        message="notice", target=[entry.data["webhook_id"]], data={"url": path, "clickAction": path}
    )
    hass.services.async_call.assert_not_called()
