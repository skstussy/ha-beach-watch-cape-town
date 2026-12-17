# Sources, limitations and privacy

Source review and directory snapshot · 17 December 2026.

## Refresh budget

| Feed | Default | Adjustable range |
|---|---:|---:|
| [City coastal notices](https://beachalerts.capetown.gov.za/alerts-dashboard/) | 30 min | 30–360 min |
| [Open-Meteo weather](https://open-meteo.com/en/docs) | 60 min | 60–360 min |
| [Open-Meteo marine](https://open-meteo.com/en/docs/marine-weather-api) | 180 min | 180–720 min |
| [City sample results](https://beachalerts.capetown.gov.za/api/beaches) | 360 min | 360–1,440 min |

The defaults schedule about 84 HTTP requests per day under continuous operation. Provider billing or quota units can count each location and variable separately. One batch covers all forecast favourites. Additional cards share data. Restarting Core clears in-memory caches. HTTP 429 and 503 responses pause requests on the affected host for at least 15 minutes or longer if Retry-After requests it. A normal interval can further delay recovery.

## Marine and weather data

[Open-Meteo](https://open-meteo.com/) provides data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with [free API terms for non-commercial use](https://open-meteo.com/en/terms). Personal Home Assistant use requires no API key. The software has no commercial API mode. See [model licences](https://open-meteo.com/en/licence). Weather and marine products include contributions from ECMWF, NOAA, DWD and Météo-France. Generated using E.U. Copernicus Marine Service Information [waves](https://doi.org/10.48670/moi-00017) and [ocean physics](https://doi.org/10.48670/moi-00016).

Beach Watch adapts the forecasts by selecting grid hours, rounding, converting wind units, and deriving turning points from hourly sea_level_height_msl. It estimates the timing of each local extremum with a three-point quadratic fit or the midpoint of a short level plateau. It uses the central sample for height. No missing values are filled. Sea level includes ocean and atmospheric effects. This is not an official astronomical tide prediction, chart datum or surf observation. Use [South African Navy Hydrographic Office publications](https://www.sanho.co.za/products/nautical_publications.htm) for official tide tables.

## City records

Site names, codes, public sampling coordinates, enterococci readings and classifications come from [City of Cape Town Beach Alerts](https://beachalerts.capetown.gov.za/). Read the [water-quality guidelines](https://beachalerts.capetown.gov.za/water-quality-guidelines) and [important information](https://beachalerts.capetown.gov.za/important-information). A single sample and a 365-day classification cover different periods. Do not treat any result as current swimming clearance.

The dashboard reads public City alert titles and their site links. An unmatched title is shown for review without attributing it to a specific site. The City can change its page structure or update reports after conditions change. Parsing errors are marked unavailable. Always check the [full advisory page](https://beachalerts.capetown.gov.za/alerts-dashboard/).

Facility data comes from the [City of Cape Town Recreation and Parks public toilets layer](https://citymaps.capetown.gov.za/agsext/rest/services/Theme_Based/Community_Services/MapServer/23). The directory uses rounded positions, excludes records labelled demolished, closed, vandalised or out of use, and limits distances and counts. Verify availability with the [City directory](https://www.capetown.gov.za/local-and-communities/see-all-city-facilities/our-service-facilities/public-toilets/). For a new snapshot, save the City's public beaches JSON as dist/bindex.txt and the layer's WGS84 GeoJSON feature collection as dist/wc.txt. Run tools/directory.py and review the results and tests. The generated catalogue ships with the integration. No routine toilet requests are needed.

Local notes are summarised from the City's [beach directory](https://www.capetown.gov.za/see-all-city-facilities/our-recreational-facilities/beaches/), with individual source links in the card. Emergency contacts were checked against [NSRI Rescue](https://www.nsri.org.za/rescue/) and [City of Cape Town contacts](https://www.capetown.gov.za/general/contact-us/). No automated calls are placed. The project is independent of these organisations.

## Webcams and privacy

The [Secret Cape Town webcam guide](https://secretcapetown.co.za/cape-town-webcams/) informed the external camera links. Camera operators retain all rights. The integration does not relay or record video. Availability and viewpoint can change. Maps, camera pages, City information and other external links open only when selected.

Home Assistant requests public City data and sends the selected sampling coordinates to Open-Meteo. These are public beach positions. No GPS permission, analytics or home address is required. Providers see normal connection metadata such as your server IP. The card requests public forecast information from Home Assistant using the authenticated dashboard connection. The offline preview simulates the feeds.


## Seasonal data and location layers

The following sources were reviewed on 17 December 2026. These reference notes are bundled with the card and do not cause background requests.

- [City lifeguard roster](https://beachalerts.capetown.gov.za/media/a1od5gjo/ctbeaches_lifeguard_duty_schedule.pdf) for 2026/27. Times refer to designated areas or patrols during the published season. Staffing and exact boundaries require local confirmation.
- [City Blue Flag announcement](https://www.capetown.gov.za/media-and-news/eight-cape-town-beaches-earn-blue-flag-status-with-four-more-named-pilot-sites/) for 2026/27. Eight beaches were awarded full status and four were named pilots. A designation describes the beach area, not the current sample result.
- [Shark Spotters programme hours](https://www.capetown.gov.za/city-connect/activities-and-programmes/nature-and-environment/shark-spotters-programme/), [flag system](https://sharkspotters.org.za/safety/spotting/flag-system/) and [sightings](https://sharkspotters.org.za/safety/shark-sightings/). No reliable public, keyless live flag endpoint was verified. The shark alert filter uses the same City notices as the existing coastal trigger. It can miss reports or include unrelated mentions.
- [City dog zones](https://www.capetown.gov.za/media/yzcj40m4/dogs_and_-horses_on-ctbeaches.pdf), [beach wheelchair programme](https://www.capetown.gov.za/media-and-news/ten-new-free-to-use-beach-wheelchairs-deployed-at-nine-beaches/) and [Surfer’s Corner facilities](https://www.capetown.gov.za/explore-and-enjoy/see-all-city-facilities/our-recreational-facilities/beaches/surfer-s-corner-beach/). The citywide dog chart and some individual facility pages give different seasonal hours. Check signs on arrival.
- Local Cape relief derived from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) with GMTED2010 and SRTM from USGS and ETOPO1 from NOAA. See [terrain attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The base image is shared with Water Watch ZA.

## Notifications

Home Assistant stores opt-in preferences locally by user ID, including the selected phone entry, beaches and event keys. The card offers only uniquely matched mobile notification services registered to that user. Delivery rechecks access and uses Home Assistant's existing Companion App notification service. Messages can include beach names, City notice titles and forecast readings. Your phone's notification settings and push service apply. Switching alerts off clears the saved selection.
