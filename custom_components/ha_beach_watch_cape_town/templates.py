"""Install optional Home Assistant blueprints from local, fixed templates."""

from pathlib import Path

from .const import DOMAIN

PRESETS = {
    "hour_ahead": "A session starts in the next hour",
    "readiness": "Trip readiness changed",
    "trip_weather": "Trip weather changed",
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
    try:
        with (target / "assist.yaml").open("x", encoding="utf-8") as stream:
            stream.write("""blueprint:
  name: Beach Watch ZA · Ask Assist
  domain: automation
  description: Answers from household sensors only. Enable shared profiles first.
  input:
    beach:
      name: Recommended beach sensor
      selector:
        entity:
          filter:
            - domain: sensor
              integration: ha_beach_watch_cape_town
    session:
      name: Best activity window sensor
      selector:
        entity:
          filter:
            - domain: sensor
              integration: ha_beach_watch_cape_town
    weekend:
      name: Weekend outlook sensor
      selector:
        entity:
          filter:
            - domain: sensor
              integration: ha_beach_watch_cape_town
triggers:
  - trigger: conversation
    id: today
    command:
      - "Where should [we|I] go to the beach [today]"
      - "What is [my|our] beach briefing"
  - trigger: conversation
    id: weekend
    command:
      - "What is [my|our] weekend beach outlook"
variables:
  beach: !input beach
  session: !input session
  weekend: !input weekend
actions:
  - set_conversation_response: >-
      {% if trigger.id == 'weekend' and has_value(weekend) %}
        {{ states(weekend) }}. Check local conditions before going.
      {% elif trigger.id == 'today' and has_value(beach) and has_value(session) %}
        Try {{ states(beach) }} from {{ states(session) }} South African time. Check local conditions.
      {% else %}
        I have no matching shared beach forecast for that period.
      {% endif %}
mode: parallel
""")
    except FileExistsError:
        pass
