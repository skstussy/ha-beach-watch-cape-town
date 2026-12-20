<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="custom_components/ha_beach_watch_cape_town/brand/dark_logo.png"><img src="custom_components/ha_beach_watch_cape_town/brand/logo.png" alt="Beach Watch ZA" width="560"></picture></p>
<p align="center">
<a href="https://github.com/skstussy/ha-beach-watch-cape-town/releases/latest"><img src="https://img.shields.io/github/v/release/skstussy/ha-beach-watch-cape-town?color=007e80" alt="Latest release"></a>
<a href="https://github.com/skstussy/ha-beach-watch-cape-town/actions/workflows/validate.yml"><img src="https://github.com/skstussy/ha-beach-watch-cape-town/actions/workflows/validate.yml/badge.svg" alt="Validation"></a>
<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5" alt="Open in HACS"></a>
</p>

# Beach Watch ZA

<p align="center">
  <strong>☕ Tip Me</strong> · <a href="https://ko-fi.com/skstussy43571">Ko-fi</a> · <a href="https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU">PayPal</a>
</p>

**Beach Watch ZA v1.3.0** helps you choose a beach and a time to visit. Explore 221 South African beaches in Home Assistant, compare forecasts for up to 16 favourites and plan around wind, swell, daylight and tides. Personal, non-commercial use requires no API keys or paid plans.

[Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration) · [Dashboard demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.3.0/Beach-Watch-ZA-1.3.0.html) · [Map demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.3.0/Beach-Watch-ZA-1.3.0-Map.html) · [20-second video](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.3.0/Beach-Watch-ZA-Scenes.mp4) · [User manual](docs/MANUAL.md)

![Big Bay at sunset in Wall panel mode with sample tide, swell, wind and UV readings](docs/wall-130.png)

## What's new in 1.3.0

### Find a beach on the national map

Choose **Explore → South Africa · National map**. Search by name, choose a province or tap a numbered group to zoom in. Filter by toilets, parking, showers, accessibility, beach wheelchairs, lifeguard service or Blue Flag status. Full awards and pilots have separate filters.

![Interactive national map with grouped beaches, forecast favourites and Big Bay selected](docs/map-130.png)

[See the phone layout](docs/map-phone-130.png) · [Browse the beach directory](docs/COVERAGE.md)

**Missing your favourite beach?** Administrators can add a beach by GPS from the map. Saved names and locations are shared with dashboard users. Open-Meteo receives the coordinates for forecasts. Custom beaches use regional artwork.

### Check facilities before you leave

Open **Guide → Plan your visit**. Tap a distance for a map pin or a written listing for its source. **Unverified** means the guide has no reliable match. A published schedule cannot confirm who is on duty. Check local flags, access and conditions when you arrive.

![Margate Main Beach guide showing toilets, patrol information, parking, accessibility and baby changing](docs/guide-130.png)

| Information in the directory | Beaches |
|---|---:|
| Parking | 158 |
| Toilets | 148, including 113 with map pins |
| Lifeguard service or roster | 62 |
| Blue Flag for 2026/27 | 33 full awards and 11 pilots |
| Showers | 35 |
| Accessibility | 30 |

### Browse the coast in full screen

Choose **Beach artwork** on the national map and tap an illustration. In the guide, select **View artwork** to browse with the arrows. **Whole panorama** shows the full width of each scene.

![Full-screen artwork viewer showing Arniston, with navigation and a link to its beach guide](docs/viewer-130.png)

148 beaches have individual illustrations, including every matched Blue Flag beach, pilot and beach with a published lifeguard service. The other 73 use eight regional scenes. The illustrations are super-resolution panoramas at 3240 × 1080 pixels. The card loads smaller thumbnails while you browse.

<details>
<summary>See eight more beach illustrations</summary>

![Eight illustrations from the South African coast](docs/artwork-130.png)

</details>

### Coastal coverage

| Province | Beaches |
|---|---:|
| Northern Cape | 5 |
| Western Cape | 115 |
| Eastern Cape | 40 |
| KwaZulu-Natal | 61 |

The directory lists beaches. Nearby tidal pools appear in their guides where recorded. Only City-linked Cape Town beaches have automated municipal water and notice feeds. Other guides can include dated samples and links to local reports. [See the data sources and limitations](docs/SOURCES.md).

**Upgrading from 1.2.x?** Update through HACS, restart Home Assistant Core and refresh your dashboard. Former standalone pools, duplicate monitoring points and other retired locations become inactive. Use **Settings → Devices & services → Beach Watch ZA → Configure** to choose replacement beaches and review any automations tied to removed locations.

## Dashboard and weather scenes

**The card follows your Home Assistant theme by default.** Open the sliders beside the beach picker and choose **Theme → Midnight** for the original dark blue palette. Saved Ocean selections carry over to Midnight. **Light** and **System** remain available.

**Swipe to compare beaches.** The new favourites strip shows sea temperature and wind for each beach. Tap a thumbnail or swipe across the main scene to switch locations. On a larger screen, choose **Display → Wall panel** to see the four main readings over the landscape.

<p align="center"><img width="66%" src="docs/today-120.png" alt="Big Bay in the light Home Assistant theme with animated swell and a favourites strip"> <img width="29%" src="docs/phone-120.png" alt="Wilderness Main Beach at sunrise on a phone using Midnight"></p>

**Watch the weather change.** Swell height, period and wind drive the moving waves, foam and spray. The sky changes near local sunrise and sunset. Storm forecasts bring rain and occasional lightning. **Reduce motion** in Dashboard settings or on your device stops the animation. The scenes illustrate forecast data and cannot show actual breaking waves or swimming conditions.

<p align="center"><img width="49%" src="docs/storm-120.png" alt="Rain and lightning over Big Bay in the storm demo"> <img width="49%" src="docs/night-120.png" alt="Hobie Beach and Shark Rock Pier under a crescent moon"></p>

**Choose a background for each beach.** 148 beach illustrations and eight regional scenes cover the entire directory, including Guide entries without a forecast. Under **Dashboard settings → Beach background**, choose an illustration or add your own photo. Your choice stays in this browser. Select **Automatic** to restore the default. [See supported photo formats and storage details](docs/MANUAL.md#dashboard).

The screenshots use fictional readings. [Try the interactive demo](#try-the-interactive-demo) to switch between waves, sunrise, sunset and a storm.

## Plan a beach day

On **Today**, open **Windows** to compare a top pick and a backup for now, this afternoon or tomorrow. **Session** puts wind, gusts, daylight and tide estimates on one screen. **Forecast changes** compares the same hours and preferences across forecast updates.

<p align="center"><img width="30%" src="docs/session-110.png" alt="Big Bay session with hourly wind and tide timer"> <img width="30%" src="docs/decisions-110.png" alt="Ranked kitesurfing windows and alternatives"> <img width="30%" src="docs/delta-110.png" alt="Earlier and latest forecasts for the same session"></p>

Use **Family** to filter by facilities and conditions, **Collections** to group favourites and **Journal** to record your own observations. **Rules** previews a combination of limits before you turn on phone alerts. [See how to use all six shortcuts](docs/REVIEW-1.1.md).

### Find a time that suits you

On **Today**, expand **Why this pick?** to compare qualifying hours and see why the other favourites fell short. A separate summary shows wind and swell limits, forecast stability, data age and available Cape Town reports. Tap **24 h** to compare tide, wind, gusts, swell, period, air, sea, UV and rain together. Move the cursor to inspect the same hour on all seven rows.

![The linked 24-hour timeline in South African time](docs/timeline-100.png)

### Keep plans up to date

Save named activity profiles with equipment and filters. Edit, duplicate or reschedule trips, track packing, see how the forecast changed, and export a calendar event. Tap the bell to save a phone on its own. Alerts, profile reminders, action buttons and completed trip history are optional.

**Explore** adds trip and webcam layers, temperature colours, animated swell markers and a two-beach comparison. **Local history** uses 7, 30 or 90 days of available model data. Missing days stay visible as gaps.

<p align="center"><img width="59%" src="docs/local-100.png" alt="Thirty days of local sea temperature, wind and swell"><img width="34%" src="docs/trip-100.png" alt="Trip tools and packing checklist"></p>

### Make the dashboard yours

Use the sliders beside the beach picker to choose **Essential**, **Explorer** or **Pro** and reorder the sections on Today. Quick setup lets you preview a beach and pick an activity. English and Afrikaans controls are included. Some guidance and messages remain in English.

### Home Assistant

Seven household sensors and three device triggers use existing data. Sharing and new alerts are opt-in. Five optional visual automation blueprints are also available. Diagnostics omit personal data. Review alerts and automations for any retired favourites after updating. The integration makes one scheduled request per source cycle, shared by all cards. Default intervals remain 60 minutes for weather, 180 for marine, 30 for notices and 360 for water tests.

## Planning and forecasts

Plan a weekend across your favourites, then use the bell to book a daily briefing or get a reminder before your preferred conditions arrive. Home Assistant checks saved preferences locally, even with the dashboard closed. The existing weather, marine, notice and water sample polling intervals stay unchanged.

<p align="center"><img width="420" src="docs/weekend.png" alt="Saturday and Sunday session rankings for kitesurfing"></p>

**Today** adds a directional compass and interactive comparison charts. **Forecast** now follows the tide through midnight. See recent and upcoming turns, estimated range and lunar context. The fishing planner puts those turns alongside hourly wind and swell. The source panel distinguishes feed availability, model retrieval time and the age of the actual water sample.

<p align="center"><img width="49%" src="docs/rolling.png" alt="Rolling tide view with current marker and estimated range"> <img width="49%" src="docs/comparison.png" alt="Interactive comparison of hourly wind across eight favourite beaches"></p>

[Configure daily briefings, threshold alerts and quiet hours](docs/MANUAL.md#personalise-your-alerts) · [Choose a tablet or wall layout](docs/MANUAL.md#dashboard)

## What you get

- **Today** compares up to 16 favourites. Switch beaches with the arrows, follow 12-hour trends for tide height, swell, wind and UV, or tap the tide countdown to see the next turn. The countdown ticks every minute and the scene changes at sunrise and sunset using the forecast already on your device. View modelled sea and air temperatures, swell height, period and direction, wind, gusts, UV, rain probability, sunrise and sunset.
- **Activities** adds 13 profiles, from kitesurfing to shore photography. Compare hourly wind and gusts against the estimated shoreline, inspect currents and wind waves and save personal filters.
- **Forecast** plots seven days of sea-level estimates. See approximate high and low turns plus an hourly wind and wave table in South African time.
- **Planner** ranks continuous daylight windows for your favourites. Quick comparison keeps the original Cape Town hourly ranking. Pick a wind preference or warmer water and set your own limits in the visual editor.
- **Explore** opens on the chosen beach with offline street detail, a whole-coast overview and selectable groups. Focus a nearby toilet or open a close-up in Google Maps. Switch favourites, City notices, Blue Flag sites, Shark Spotters areas, wheelchairs, toilets and all sites on or off separately.
- **Guide** opens an illustrated beach guide with facility details, map links and emergency contacts. Cape Town City entries include dated water samples, annual classifications and advisory information where available.
- **Live** shows an optional HA wind sensor and links to wind stations and 13 external camera links, organised by coast with help from [Secret Cape Town](https://secretcapetown.co.za/cape-town-webcams/).
- **Phone alerts** lets you pick your Companion App phone, beaches and events. Includes a test button and a separate filter for shark-related City notices. Alerts start off.
- **Automations** offers 17 sensors and 26 device triggers per Cape Town favourite. Favourites outside Cape Town have 15 sensors and 20 triggers, excluding City samples and notices.

<p align="center"><img width="47%" src="docs/atlas.png" alt="Layer controls and grouped Cape Town beach locations"> <img width="47%" src="docs/best.png" alt="Best daylight forecast by beach"></p>

The guide covers 2026/27 lifeguard hours, patrol-only areas, Blue Flag awards and pilots, dog zones and access notes where available. Use the [Shark Spotters guide](https://sharkspotters.org.za/safety/spotting/flag-system/) to interpret flags on site. **No live flag feed.** Your existing refresh intervals stay in effect.

<p align="center"><img width="47%" src="docs/tides.png" alt="Tide estimates and hourly forecast"> <img width="47%" src="docs/guide.png" alt="Beach facilities and contact information"></p>

![Garden Route relief map with favourite beaches and forecast summaries](docs/garden-route.png)

<p align="center"><img width="47%" src="docs/kwazulu-natal.png" alt="KwaZulu-Natal regional map showing Umdloti North"> <img width="47%" src="docs/eastern-cape.png" alt="Eastern Cape regional map showing Hobie Beach"></p>

Each regional overview fits the dashboard width. Filter the map to your favourites or show every site in the region, toggle toilets independently and tap a beach below the map to zoom in. Forecast summaries use the readings already loaded for your favourites.

## Try the interactive demo

[Download Beach-Watch-ZA-1.3.0.html](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.3.0/Beach-Watch-ZA-1.3.0.html) and open the file in a browser. Each demo is about 139 MB because it includes the artwork. Forecasts, history and phone registrations are fictional. External links open their own websites.

1. Select **Waves**, **Sunrise**, **Sunset** or **Storm** above the card. Try **Night**, **Overcast night** and **Rain** on another favourite.
2. Toggle **Wall display** or **Dark HA theme**. The theme toggle simulates Home Assistant when the card’s theme is set to **Home Assistant**.
3. Choose **Explore → South Africa · National map** or [download the map demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.3.0/Beach-Watch-ZA-1.3.0-Map.html) to start on the coast. [Take the five-minute planning tour](docs/REVIEW-1.1.md).

Outside Cape Town, check local sources for water quality, flags and restrictions. The guide links to the eThekwini water results for Durban beaches.

## Upgrade from Beach Watch Cape Town

Update the existing integration in HACS, restart Home Assistant and refresh the dashboard. Keep your existing integration and dashboard cards. Review your favourites after upgrading. The GitHub repository, integration folder and card type retain their original names for compatibility. To add regional forecasts, use **Settings → Devices & services → Beach Watch ZA → Configure**.

## Install the public release

Already using Beach Watch ZA? Update in HACS, restart Home Assistant Core and refresh your dashboard. For a new installation, follow these steps.

1. [Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration) or choose **HACS → ⋮ → Custom repositories**. Add `https://github.com/skstussy/ha-beach-watch-cape-town` as an **Integration**.
2. Download **Beach Watch ZA**, restart Home Assistant Core and refresh the browser.
3. Choose **Settings → Devices & services → Add integration → Beach Watch ZA**. Confirm your favourites and refresh intervals.
4. Edit a dashboard and choose **Add card → By card → Beach Watch ZA**. Save. The card registers automatically.

Requires Home Assistant 2026.4 or newer. For manual installation, download the [v1.3.0 ZIP](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.3.0/ha-beach-watch-za-1.3.0.zip) and follow the [installation instructions](docs/MANUAL.md#installation).

## Before you head out

**Conditions can change between updates.** The [City's Beach Alerts](https://beachalerts.capetown.gov.za/) show reported information and retrospective water tests. Follow local signs, flags and lifeguard instructions. Never rely on this integration for swimming clearance, rescue decisions, navigation or tidal access. The [marine model](https://open-meteo.com/en/docs/marine-weather-api) represents offshore grid cells and can miss local surf. Nearby sites can share the same forecast.

## Credits and support

An independent community integration. Local street map [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. City of Cape Town coastal data and public facility locations, [Open-Meteo](https://open-meteo.com/) weather and marine forecasts, Copernicus Marine Service, ECMWF, DWD and NOAA. See [attribution, usage terms and privacy](docs/SOURCES.md). The [MIT licence](LICENSE) applies to the code.

Found an issue? [Report it here](https://github.com/skstussy/ha-beach-watch-cape-town/issues). Please remove addresses, tokens and personal details from logs.

All features are free.

<p align="center">
  <strong>☕ Tip Me</strong> · <a href="https://ko-fi.com/skstussy43571">Ko-fi</a> · <a href="https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU">PayPal</a>
</p>
