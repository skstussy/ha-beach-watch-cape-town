"""Visual setup and reconfiguration."""

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers import selector as s

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol
from .const import DEFAULT, DOMAIN, INTERVALS, NAME, catalogue


class Setup:
    async def form(self, step, old, values):
        options = await self.hass.async_add_executor_job(catalogue)
        errors = {}
        if values is not None:
            keys = values["beaches"]
            if (
                not 1 <= len(keys) <= 8
                or not set(keys) <= options.keys()
                or len(set(keys)) != len(keys)
            ):
                errors["beaches"] = "choose"
            else:
                return self.async_create_entry(title=NAME if step == "user" else "", data=values)
        defaults = values or old
        fields = {
            vol.Required("beaches", default=defaults.get("beaches", DEFAULT)): s.SelectSelector(
                s.SelectSelectorConfig(
                    options=[
                        {"value": k, "label": v.get("region", "Cape Town") + " · " + v["name"]}
                        for k, v in sorted(options.items(), key=lambda p: p[1]["name"])
                    ],
                    multiple=True,
                    mode=s.SelectSelectorMode.DROPDOWN,
                )
            )
        }
        for k, (low, high) in INTERVALS.items():
            fields[vol.Required(k, default=defaults.get(k, low))] = s.NumberSelector(
                s.NumberSelectorConfig(min=low, max=high, step=30, mode=s.NumberSelectorMode.BOX)
            )
        return self.async_show_form(step_id=step, data_schema=vol.Schema(fields), errors=errors)


class BeachFlow(Setup, config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return await self.form("user", {}, user_input)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return Options()


class Options(Setup, config_entries.OptionsFlowWithReload):
    async def async_step_init(self, user_input=None):
        return await self.form(
            "init", self.config_entry.options or self.config_entry.data, user_input
        )
