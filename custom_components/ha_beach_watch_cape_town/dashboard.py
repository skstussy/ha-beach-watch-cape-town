"""Only users with access to the integration's overview can request the card."""

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er

from .config_flow import vol
from .const import DOMAIN


@websocket_api.websocket_command({vol.Required("type"): DOMAIN + "/dashboard"})
@callback
def handle(hass, connection, msg):
    eid = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, "overview")
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries or not eid or not connection.user.permissions.check_entity(eid, POLICY_READ):
        connection.send_error(
            msg["id"], "unavailable", "Check Beach Watch configuration and access."
        )
        return
    connection.send_result(msg["id"], entries[0].runtime_data.payload())


def register(hass):
    websocket_api.async_register_command(hass, handle)
