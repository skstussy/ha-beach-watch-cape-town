"""Beach Watch ZA coverage and conservative refresh limits (minutes)."""

import json
from math import hypot
from pathlib import Path

from .guide import enrich

DOMAIN = "ha_beach_watch_cape_town"
NAME = "Beach Watch ZA"
VERSION = "2.2.0"
MAX_FAVOURITES = 16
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


# Keep old identifiers in stored settings without offering separate stations,
# facilities, duplicate sample positions or non-beach points as destinations.
RETIRED = set(
    """milnerton-lighthouse queens-beach-gully hout-bay-mariners-wharf
hout-bay-chapmans-peak fish-hoek-beach-jager-walk muizenberg-pavilion sunrise-beach-parking-area
ribbon-road-parking-area blue-waters-resort strand-pipe-surfing camps-bay-north camps-bay-south
strand-harmonie-park-jetty gordons-bay-milkwoods za-storms za-kei za-dooringbaai za-st-helena
za-supers za-kosi""".split()
)
BEACH_NAMES = {
    "strand-lifesaving-club": "Strand Beach",
    "camps-bay-central": "Camps Bay Beach",
    "za-nolloth": "Port Nolloth Beach",
    "za-hondeklip": "Hondeklip Bay Beach",
    "za-kleinzee": "Kleinzee Beach",
    "gr-witsand": "Witsand Beach",
    "za-mcdougall": "McDougall’s Bay Beach",
    "za-koppie": "Koppie Alleen Beach · De Hoop",
    "za-coffee": "Coffee Bay Beach",
    "za-sodwana": "Sodwana Bay Beach",
    "za-vidal": "Cape Vidal Beach",
    "za-alkantstrand": "Alkantstrand Beach · Richards Bay",
}


def catalogue():
    def load(name):
        return json.loads(Path(__file__).with_name(name + ".json").read_text("utf-8"))

    sites = {
        **load("sites"),
        **load("garden"),
        **load("kzn"),
        **load("national"),
        **load("coastal_sites"),
    }
    pools = [s for k, s in sites.items() if "tidal-pool" in k and not k.endswith("-outside")]
    sites = {k: v for k, v in sites.items() if "tidal-pool" not in k and k not in RETIRED}
    for k, site in sites.items():
        site["name"] = BEACH_NAMES.get(k, site["name"])
        site["kind"] = "beach"
        if not site.get("region") or site["region"] == "Cape Town":
            # Nearby City facilities are context only. Never transfer their results.
            nearest = min(
                (
                    round(
                        hypot((s["lon"] - site["lon"]) * 92350, (s["lat"] - site["lat"]) * 111195)
                    ),
                    s["name"],
                )
                for s in pools
            )
            if nearest[0] <= 500:
                site["pool"] = nearest
    for k, value in load("facing").items():
        if k in sites:
            sites[k]["facing"] = value
    enrich(sites, load("facilities"))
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
