"""Beach Watch ZA coverage and conservative refresh limits (minutes)."""

import json
from pathlib import Path

DOMAIN = "ha_beach_watch_cape_town"
NAME = "Beach Watch ZA"
VERSION = "0.8.1"
DEFAULT = [
    "tableview",
    "big-bay",
    "camps-bay-central",
    "muizenberg-surfers-corner",
    "fish-hoek-beach",
    "strand-lifesaving-club",
]
INTERVALS = {"air": (60, 360), "marine": (180, 720), "alerts": (30, 360), "quality": (360, 1440)}
BASE = "https://beachalerts.capetown.gov.za"
URLS = {
    "air": "https://api.open-meteo.com/v1/forecast",
    "marine": "https://marine-api.open-meteo.com/v1/marine",
    "quality": BASE + "/api/beaches",
    "alerts": BASE + "/alerts-dashboard/",
}
FIELDS = {
    "air": [
        "temperature_2m",
        "wind_speed_10m",
        "wind_direction_10m",
        "wind_gusts_10m",
        "uv_index",
        "precipitation_probability",
        "weather_code",
        "apparent_temperature",
        "visibility",
        "cloud_cover",
        "precipitation",
    ],
    "marine": [
        "wave_height",
        "wind_wave_height",
        "wind_wave_period",
        "wind_wave_direction",
        "ocean_current_velocity",
        "ocean_current_direction",
        "swell_wave_height",
        "swell_wave_period",
        "swell_wave_direction",
        "sea_surface_temperature",
        "sea_level_height_msl",
    ],
}


def catalogue():
    def load(name):
        return json.loads(Path(__file__).with_name(name + ".json").read_text("utf-8"))

    sites = {**load("sites"), **load("garden"), **load("kzn"), **load("national")}
    for k, value in load("facing").items():
        if k in sites:
            sites[k]["facing"] = value
    return sites


def city_site(slug: str) -> bool:
    """Only Cape Town beaches support City data and triggers."""
    return not slug.startswith(("gr-", "kzn-", "za-"))


TRIGGERS = {
    "rising": "Estimated tide starts rising",
    "falling": "Estimated tide starts falling",
    "wind": "Wind reaches 35 km/h",
    "swell": "Swell reaches 2 m",
    "uv": "UV index reaches 6",
    "sample": "New City water sample",
    "notice": "New City coastal notice",
    "worse": "City sample rating worsens",
    "better": "City sample rating improves",
    "unlisted": "City notice no longer listed",
    "shark": "Shark-related City notice",
}
