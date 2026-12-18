"""Install optional Home Assistant blueprints from local, fixed templates."""

from pathlib import Path

from .const import DOMAIN

PRESETS = {
    "trip_due": "Time to leave",
    "three_hours": "Three hours available",
    "trip_alternative": "Better beach available",
    "feed_stale": "Forecast unavailable",
    "starts_soon": "Activity in 30 minutes",
}


def install(directory):
    target = Path(directory) / "blueprints" / "automation" / DOMAIN
    target.mkdir(parents=True, exist_ok=True)
    for key, title in PRESETS.items():
        try:
            with (target / f"{key}.yaml").open("x", encoding="utf-8") as stream:
                stream.write(f"""blueprint:
  name: Beach Watch ZA · {title}
  domain: automation
  description: Select a forecast beach and actions. For personal events enable sharing in Beach Watch.
  input:
    beach:
      name: Beach device
      selector:
        device:
          filter:
            - integration: {DOMAIN}
    response:
      name: What should happen?
      selector:
        action: {{}}
triggers:
  - trigger: device
    domain: {DOMAIN}
    device_id: !input beach
    type: {key}
actions: !input response
mode: single
""")
        except FileExistsError:
            continue
