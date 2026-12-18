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
    async def form(self, step, old, values, regions=None):
        options = await self.hass.async_add_executor_job(catalogue)
        if regions:
            options = {k: v for k, v in options.items() if v.get("region", "Cape Town") in regions}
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
                return self.async_create_entry(
                    title=NAME if step == "favourites" else "", data=values
                )
        defaults = values or old
        fallback = (
            DEFAULT if all(k in options for k in DEFAULT) else list(options)[: min(6, len(options))]
        )
        fields = {
            vol.Required("beaches", default=defaults.get("beaches", fallback)): s.SelectSelector(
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
        fields[vol.Optional("retention", default=str(defaults.get("retention", 30)))] = (
            s.SelectSelector(
                s.SelectSelectorConfig(
                    options=["7", "30", "90"], mode=s.SelectSelectorMode.DROPDOWN
                )
            )
        )
        fields[vol.Optional("blueprints", default=defaults.get("blueprints", False))] = (
            s.BooleanSelector()
        )
        return self.async_show_form(step_id=step, data_schema=vol.Schema(fields), errors=errors)


class BeachFlow(Setup, config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        options = await self.hass.async_add_executor_job(catalogue)
        regions = sorted({v.get("region", "Cape Town") for v in options.values()})
        if user_input is None:
            return self.async_show_form(
                step_id="user",
                data_schema=vol.Schema(
                    {
                        vol.Optional("regions", default=[]): s.SelectSelector(
                            s.SelectSelectorConfig(
                                options=regions, multiple=True, mode=s.SelectSelectorMode.DROPDOWN
                            )
                        )
                    }
                ),
            )
        self.regions = user_input.get("regions", [])
        return await self.async_step_favourites()

    async def async_step_favourites(self, user_input=None):
        return await self.form("favourites", {}, user_input, self.regions)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return Options()


class Options(Setup, config_entries.OptionsFlowWithReload):
    async def async_step_init(self, user_input=None):
        return await self.form(
            "init", self.config_entry.options or self.config_entry.data, user_input
        )
