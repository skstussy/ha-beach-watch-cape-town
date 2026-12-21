# Sources, limitations and privacy

Source review and directory snapshot · 20 December 2026.

## Refresh budget

| Feed | Default | Adjustable range |
|---|---:|---:|
| [City coastal notices](https://beachalerts.capetown.gov.za/alerts-dashboard/) | 30 min | 30–360 min |
| [Open-Meteo weather](https://open-meteo.com/en/docs) | 60 min | 60–360 min |
| [Open-Meteo marine](https://open-meteo.com/en/docs/marine-weather-api) | 180 min | 180–720 min |
| [City sample results](https://beachalerts.capetown.gov.za/api/beaches) | 360 min | 360–1,440 min |

**On-demand forecasts** use the same providers. **Load forecast** requests one additional beach. **Find beaches** in Beach Finder checks up to five new beaches per search. Home Assistant sends the beach coordinates to Open-Meteo. The search text and home location stay local. Home Assistant makes up to two requests per lookup, reuses cached data and respects provider cooldowns. Lookups are limited to six per user and eighteen per installation per minute. They leave scheduled polling and shared forecast favourites unchanged. The browser remembers recent selections separately for each Home Assistant user.

The defaults schedule about 84 HTTP requests per day under continuous operation. Provider billing or quota units can count each location and variable separately. One batch covers all forecast favourites. Additional cards share data. Restarting Core clears in-memory caches. HTTP 429 and 503 responses pause requests on the affected host for at least 15 minutes or longer if Retry-After requests it. A normal interval can further delay recovery.

## Marine and weather data

[Open-Meteo](https://open-meteo.com/) provides data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with [free API terms for non-commercial use](https://open-meteo.com/en/terms). Personal Home Assistant use requires no API key. The software has no commercial API mode. See [model licences](https://open-meteo.com/en/licence). Weather and marine products include contributions from ECMWF, NOAA, DWD and Météo-France. Generated using E.U. Copernicus Marine Service Information [waves](https://doi.org/10.48670/moi-00017) and [ocean physics](https://doi.org/10.48670/moi-00016).

Beach Watch adapts the forecasts by selecting grid hours, rounding, converting wind units, and deriving turning points from hourly sea_level_height_msl. It estimates the timing of each local extremum with a three-point quadratic fit or the midpoint of a short level plateau. It uses the central sample for height. No missing values are filled. Sea level includes ocean and atmospheric effects. This is not an official astronomical tide prediction, chart datum or surf observation. Use [South African Navy Hydrographic Office publications](https://www.sanho.co.za/products/nautical_publications.htm) for official tide tables.

## National directory and visitor information

[Coverage by beach](COVERAGE.md) reports the records matched to this directory. Similar names in different municipalities are separate locations. Missing data is unknown.

- The national shoreline, beach records and nearby facilities use [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via the [Geofabrik South Africa extract](https://download.geofabrik.de/africa/south-africa.html) from 19 December 2026. The derived OSM data in `www/shoreline.json`, `coastal_sites.json` and `facilities.json` is distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Additional names and positions come from [GeoNames](https://www.geonames.org/export/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The records include their source links. Distances are approximate and paths, hours and fees may differ.
- To refresh, place the GeoNames ZA archive at `dist/ZA.zip`. Install osmium, Shapely and NumPy alongside the project dependencies. Run `python tools/shore_extract.py path-to.osm.pbf`, `python tools/coast_directory.py` and `python tools/beach_facilities.py path-to.osm.pbf` from the project root. Review matches, artwork and tests before shipping any changes.
- The [2026/27 Blue Flag list](https://docs.google.com/document/d/1hJkTXKYFZsQb9pGfWf5AfGZKzmpRTWTB/edit) distinguishes full awards, pilots and delays in Overstrand and Nelson Mandela Bay. Only matches in the directory are shown. No facility or current staffing is inferred from an award.
- Published service information comes from the City roster below, [George](https://www.george.gov.za/protection-services/disaster-management/lifeguards-on-public-beaches-and-public-swimming-pools/), [NSRI for Knysna and Sedgefield](https://www.nsri.org.za/2026/12/nsri-lifeguards-on-duty-at-knysna-and-sedgefield-beaches-as-the-holiday-season-begins/) and [Umdoni's seasonal announcement](https://iol.co.za/sunday-tribune/news/2026-10-30-ethekwini-and-umdoni-beaches-ready-for-festive-season-visitors/). Links to [KwaDukuza](https://www.citizen.co.za/north-coast-courier/news-headlines/local-municipal-news/2026/12/18/kwadukuza-appoints-60-additional-lifeguards-for-festive-season/) and [South Coast tourism](https://www.visitkznsouthcoast.co.za/st-michaels-on-sea-2/) provide local context only.
- [eThekwini's December report](https://www.durban.gov.za/uploads/0000/12/2026/12/17/beachwaterqualityresults16dec2026.pdf) provides archived E. coli samples from 14–15 December 2026. The [Knysna lagoon reports](https://www.knysna.gov.za/live-here/environment/lagoon-update/) apply only to their individual sampling sites. These sources do not trigger current water alerts.
- Custom beach pins are visible to users of this installation. Forecast requests send their coordinates to Open-Meteo. The map does not request device location.

### Published facility records

[Visitor information](../custom_components/ha_beach_watch_cape_town/visitor_info.json) lists the exact sources and beach identifiers for each additional record. Records were reviewed on 20 December 2026. These are snapshots of listings, municipal inventories and local visitor guides. A listing can concern a nearby facility such as a tidal pool, car park or promenade. It does not confirm opening hours, condition or step-free access to the water. No coordinates are assigned to text-only listings.

The [City beach directory](https://www.capetown.gov.za/see-all-city-facilities/our-recreational-facilities/beaches/), [George visitor guide](https://visitgeorge.co.za/the-best-beaches-around-george/) and local facilities documents are linked from guide details. Only an exact date range with hours can supply an additional activity-planning window. General municipal hours and seasonal service appear for reference. Check for current closures and speak to staff on site.

- [eThekwini festive schedule](https://durban.gov.za/press-statement/all-23-ethekwini-beaches-open-for-swimming-as-festive-season-gets-underway) and [Ray Nkonyeni service days](https://rnm.gov.za/index.php/about-rnm/attractions/beaches-menu)
- [Mossel Bay municipal schedule as reported in November](https://umhambi.blogspot.com/2026/11/mossel-bay-beaches-lifeguard-services.html?m=0) and [Plettenberg Bay summer schedule](https://fliphtml5.com/srzfl/note/)

## Regional guides

The 221 beach entries are selected reference points. Inclusion does not establish public access, permission to launch, patrolled swimming or current water quality. Only Cape Town uses the City data feeds. Other regions share the same weather and marine batches and display links to local information. No linked page below is polled.

- **Northern Cape and West Coast** — [Port Nolloth Tourism](https://www.portnolloth.co.za/port-nolloth-tourism), [Hondeklip Bay](https://hondeklip.co.za/), [West Coast Way](https://www.westcoastway.co.za/langebaan/) and [Cape Sports Center](https://capesports.co.za/kitesurfing/) for Langebaan.
- **Overberg** — [Overstrand Municipality](https://www.overstrand.gov.za/be-safe-be-responsible/), [Cape Agulhas](https://discovercapeagulhas.co.za/) and [CapeNature](https://www.capenature.co.za/reserves/de-hoop-nature-reserve).
- **Eastern Cape** — [SANParks](https://www.sanparks.org/parks/garden-route/camps/storms-river-mouth), [Nelson Mandela Bay Tourism](https://www.nmbt.co.za/listing/hobie_beach.html) and [Visit Eastern Cape](https://visiteasterncape.co.za/regions/wild-coast/).
- **KwaZulu-Natal** — [iSimangaliso](https://www.isimangaliso.com/), [Enterprise iLembe](https://www.enterpriseilembe.co.za/), [eThekwini water quality and facilities](https://beachwater.durban.gov.za/), [Umdloti kite guide](https://visitumdloti.com/places/kitesurfing-umdloti) and [KZN South Coast](https://www.visitkznsouthcoast.co.za/destinations/). Cameras open on [Durban Coast Live](https://durbancoastlive.com/) and [SkylineWebcams Ballito](https://www.skylinewebcams.com/en/webcam/south-africa/kwazulu-natal/kwadukuza/ballito.html).

## Activities and Garden Route

Seven forecast days and one historical day travel in the same two Open-Meteo batches. Wind direction and wave direction indicate where they come from. Current direction indicates travel and speed is in km/h. Currents, visibility and wave estimates are model fields. They cannot establish surf, rip current or underwater visibility conditions. Relative wind angles use simplified coastal geometry at several distances. Irregular coasts may have no angle. Daylight and tide estimates, a mean lunar cycle and local preference scores are calculated on the device.

The [NSRI kite guide](https://www.nsri.org.za/support-us/kiteboarders/), [Cape Town Kite Club](https://www.capetownkiteclub.com/spot-guide), and spot references for [Hartenbos](https://lets-kite.com/en/spots/7594/kitesurf/hartenbos) and [Wilderness](https://lets-kite.com/en/spots/7612/kitesurf/wilderness) provide context. Verify permissions and launch zones locally. Wind presets and scores are app examples. No organisation certifies these settings. Review [City guidance after rainfall](https://www.capetown.gov.za/explore-and-enjoy/nature-and-outdoors/our-precious-biodiversity/coastal-water-quality/).

The Garden Route directory includes Witsand, Stilbaai, Dana Bay, Santos, Diaz, Hartenbos, Herolds Bay, Victoria Bay, Wilderness, Kleinkrantz, Myoli, Buffalo Bay, Brenton, Knysna, Robberg, Central, Lookout, Keurbooms and Nature’s Valley. Reference points are approximate. [George Municipality](https://www.george.gov.za/protection-services/disaster-management/lifeguards-on-public-beaches-and-public-swimming-pools/) lists seasonal lifeguard hours for Herolds Bay, Victoria Bay and Wilderness. Other area links include [Knysna and Sedgefield](https://www.nsri.org.za/2026/12/nsri-lifeguards-on-duty-at-knysna-and-sedgefield-beaches-as-the-holiday-season-begins/), [Mossel Bay](https://visitmosselbay.co.za/) and [Bitou](https://www.bitou.gov.za/). No live patrol, closure, shark flag or water sample service is assumed here.

Personal filters live in browser storage keyed by HA user. The optional home radius uses coordinates already in the HA frontend. No home location goes to weather or map providers. The optional sensor is read from existing HA state.

## City records

Site names, codes, public sampling coordinates, enterococci readings and classifications come from [City of Cape Town Beach Alerts](https://beachalerts.capetown.gov.za/). Read the [water-quality guidelines](https://beachalerts.capetown.gov.za/water-quality-guidelines) and [important information](https://beachalerts.capetown.gov.za/important-information). A single sample and a 365-day classification cover different periods. Do not treat any result as current swimming clearance.

The dashboard uses the links in each City notice to identify affected beaches. It never guesses from the headline or distance. The following monitoring points share a beach listing for notices only.

| City monitoring point | Beach Watch listing |
|---|---|
| Strand Pipe Surfing | Strand Beach |
| Camps Bay North and Camps Bay South | Camps Bay Beach |
| Fish Hoek Beach Jager Walk | Fish Hoek Beach |

After resolving every location, Beach Watch checks for a short list of exact water advisory titles and the Seli 1 wreck marker deployment at Table View. These notices stay visible and pause water activities. Beach running, dog walking and photography can still receive a forecast score. Closures, mixed messages and unrecognised titles pause all activity scores for the affected beach.

The notice keeps the monitoring point name. Each water sample stays at its original station. Missing or unrecognised locations keep the general warning active for City-linked beaches, even when the notice also names a known beach. Only confirmed matches count toward that beach’s notice sensor. The City can change its page structure or update reports after conditions change. Parsing errors are marked unavailable. Always check the [full advisory page](https://beachalerts.capetown.gov.za/alerts-dashboard/).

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
- Local regional relief derived from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) with GMTED2010 and SRTM from USGS and ETOPO1 from NOAA. See [terrain attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The Cape Town base image is shared with Water Watch ZA. Garden Route relief uses Mapzen Terrarium elevation tiles at zoom 9. To rebuild it locally, run `python tools/garden_relief.py` with NumPy and Pillow installed. The script caches public terrain tiles in `dist/garden-tiles`. Home Assistant only reads the bundled WebP.

## Notifications

Home Assistant stores opt-in preferences locally by user ID, including the selected phone entry, beaches and event keys. The card offers only uniquely matched mobile notification services registered to that user. Delivery rechecks access and uses Home Assistant's existing Companion App notification service. Messages can include beach names, City notice titles and forecast readings. Your phone's notification settings and push service apply. Switching alerts off clears the saved selection.

### Local history and preferences

The integration keeps up to 24 sample dates per Cape Town site in Home Assistant storage. It compares the current and previous successful weather and marine batches in memory. Only favourites receive dashboard history. These features reuse the four existing responses. There is no historical backfill or request to a routing service.

Browser filters, local equipment ranges, display options, map layers and zoom are scoped to the Home Assistant account in this browser. Explicitly saved beach profiles, equipment lists, trips, reminders, activity scores and per-beach pauses are stored on Home Assistant under the signed-in account. Optional completed trips are kept for up to the configured period and limited to 60 records. Calendar files are created on this device. [Storage and history details](REVIEW-1.0.md#what-is-stored-where). When you enable alerts, the saved phone nickname, optional local dashboard path, subscribed settings and the last 30 automatic submission records are private to your HA user in the dashboard. Turning off alerts clears those records. Test sends are excluded. A successful submission does not establish receipt.

[Companion App tap actions](https://companion.home-assistant.io/docs/notifications/notifications-basic/) use a relative dashboard path. The integration uses a unique mobile action or a specific loaded registration belonging to the authorised account where supported. It never targets a shared phone name. The standard notify entity still handles messages without a tap action when available.

[Unplug’s Kings Beach guide](https://www.unplug-kitesurf.com/spots/kings-beach-south-africa) supports including this Gqeberha beach in wind sport forecast comparisons. Verify local access, site restrictions and conditions. The point on the map does not mark a launch.

## Offline street map

Street geometry, paths, land, beaches, parks and water in `www/shore.json`, `www/garden.json`, `www/kzn.json` and `www/national.json`, coastal and toilet points in `garden.json`, `kzn.json` and `national.json` and shoreline estimates in `facing.json` are derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived database is included in full in the release. The MIT code licence does not cover this data. The City sampling sites and toilets are separate overlays. Data was extracted from [Geofabrik South Africa](https://download.geofabrik.de/africa/south-africa.html) on 17 December 2026.

The card loads a local file on first opening the map. No street tiles, external geocoder or additional provider polling are used. Street detail is limited to the beach areas, with simplified geometry and incomplete roads away from the coast. All regional views use local terrain. Google receives the selected public coordinates only when you open a [Google Maps URL](https://developers.google.com/maps/documentation/urls/get-started). Satellite requests use zoom 18. Actual zoom and imagery depend on Google's coverage and your device.

To rebuild, install NumPy and Shapely in a development environment and run `python tools/coast_map.py path/to/south-africa-latest.osm.pbf`. Run the same command with `tools/garden_map.py` for the Garden Route. Repeat the latter with `--kzn` and `--national` separately. Run `python tools/bearings.py` to derive the bearings. Install Pillow for `python tools/garden_relief.py` and repeat with the same two flags for the bundled terrain. The included reader expects a trusted Geofabrik PBF with zlib blocks and dense nodes. No build dependencies are required in Home Assistant.

### Arrival directions

Beach Watch ZA links to mapped parking where OpenStreetMap supplies coordinates. [Cape Town Tourism’s coastal map](https://www.capetown.travel/wp-content/uploads/2022/08/Cape-Town-Coastal-Map.pdf#page=2) provides approach roads for Boulders, Seaforth, Clovelly and Long Beach in Kommetjie. [Cape Town Tourism’s Boulders guide](https://www.capetown.travel/listing/boulders-beach/) distinguishes the visitor centre from the beach. These links open Google Maps with the selected destination. Check signage, availability, fees and access on arrival. Beach monitoring pins are unsuitable as driving destinations.

## Coastal illustrations

The built-in OpenAI image generation tool produced the eight regional illustrations in `coasts-west.webp` and `coasts-east.webp`, eight site illustrations in `landmarks-cape.webp` and `landmarks-coast.webp`, 213 additional beach illustrations in `beaches-*.webp`, and four sky layers in `coastal-skies.webp`. They are packed in the integration’s `www` directory. The card draws moving waves, foam, spray, birds, stars, rain and lightning locally. None of these decorations are live images or measurements.

The 221 dedicated beach scenes and eight regional scenes in `www/hd/` are super-resolution exports. [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) enlarged the source illustrations using the x4plus model. FFmpeg prepared the panoramic crops and encoded the result as individual 3240 × 1080 WebP panoramas. The viewer can fill a Full HD display by cropping the sides, or show the entire 3:1 illustration. Map thumbnails keep the smaller illustrations. Every built-in beach has a dedicated image. Custom pins use regional illustrations by default.

The surf canvas uses a separate 64 × 20 binary mask for each panorama. The masks estimate open water from colour and neighbouring cells within the artwork bounds. Rocks, sand and reflections can be misclassified. To regenerate them after changing the built-in panoramas, install NumPy and Pillow in a development environment and run `python tools/water_masks.py`. The app uses the generated masks without these dependencies. Personal photos use generic positioning.
