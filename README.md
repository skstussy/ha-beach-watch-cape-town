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

**Beach Watch ZA v1.3.0 preview** brings 221 South African beaches to one Home Assistant card. Compare up to 16 favourite beaches, check tide estimates and find daylight hours that suit your activity. **No YAML, API keys or paid plans** for personal, non-commercial use.

[Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration) · [Download the 1.2.1 demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.2.1/Beach-Watch-ZA-1.2.1.html) · [20-second video](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.2.1/Beach-Watch-ZA-Scenes.mp4) · [User manual](docs/MANUAL.md) · [Sources and limitations](docs/SOURCES.md)

![Big Bay at sunset in Wall panel mode with tide, swell, wind and UV readings over the scene and a strip of favourite beaches](docs/wall-120.png)

## What's new in the 1.3.0 preview

Open **Explore → South Africa · National map**. Search for a beach, choose a province or tap a numbered group to zoom in. Filter for toilets, parking, showers, accessibility information, beach wheelchairs, lifeguard service or Blue Flag awards. Pilot sites have their own filter. Select **Beach artwork** for a gallery and tap an illustration to open its guide.

![Interactive South African beach map with forecast favourites and a selected beach](docs/map-130.png)

[Phone layout](docs/map-phone-130.png) · [Check facilities and artwork for each beach](docs/COVERAGE.md)

**Plan your visit** shows nearby facilities, published patrol information and 2026/27 Blue Flag records. Unverified means we don't have a reliable match. A mapped station cannot confirm who is on duty. Always check flags and local conditions.

![Beach guide at Margate Main Beach](docs/guide-130.png)

![Eight examples of the illustrated South African beaches](docs/artwork-130.png)

### Coverage

The directory contains 221 named beach entries. Tidal pools appear as nearby information where available. Administrators can save a missing beach by GPS and share up to 16 forecast favourites. Only City-linked Cape Town beaches have automated municipal water and notice feeds.

| Province | Beaches |
|---|---:|
| Northern Cape | 5 |
| Western Cape | 115 |
| Eastern Cape | 40 |
| KwaZulu-Natal | 61 |

148 beaches have dedicated illustrations, including every entry with a published lifeguard service, all 33 matched full Blue Flag awards and all 11 matched pilots. The remaining 73 share eight regional scenes. In **Guide**, choose **View artwork** to see a 3240 × 1080 panorama without overlays, switch between crops or browse with the arrow keys.

148 beaches have a mapped toilet or a published toilet listing. 158 have parking information, 62 have a published lifeguard service or roster, 35 have shower information and 30 have accessibility information. These counts overlap. The directory and facility records are incomplete. [Sources and limitations](docs/SOURCES.md) explain how the matches were made.

## What changed in 1.2

**1.2.1** declares setup through Home Assistant’s integration UI and adds the Forecasts category to the manifest. Coverage and saved settings are unchanged.

### Dashboard features introduced in 1.2.0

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

Seven household sensors and three device triggers use existing data. Sharing and new alerts are opt-in. Five optional visual automation blueprints are also available. Diagnostics omit personal data. Existing choices, identifiers, alert registrations and polling settings carry over. The integration makes one scheduled request per source cycle, shared by all cards. Default intervals remain 60 minutes for weather, 180 for marine, 30 for notices and 360 for water tests.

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

[Download Beach-Watch-ZA-1.2.1.html](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.2.1/Beach-Watch-ZA-1.2.1.html) and open the file in a browser. It runs offline with fictional forecasts, history and phone registrations.

1. Select **Waves**, **Sunrise**, **Sunset** or **Storm** above the card. Try **Night**, **Overcast night** and **Rain** on another favourite.
2. Toggle **Wall display** or **Dark HA theme**. The theme toggle simulates Home Assistant when the card’s theme is set to **Home Assistant**.
3. Choose **Explore → Whole coast → All sites** to browse the directory. [Take the five-minute planning tour](docs/REVIEW-1.1.md).

Outside Cape Town, check local sources for water quality, flags and restrictions. The guide links to the eThekwini water results for Durban beaches.

## Upgrade from Beach Watch Cape Town

Update the existing integration in HACS, restart Home Assistant and refresh the dashboard. Your card, favourite beaches, notification preferences, polling settings and automations keep their existing identifiers. The GitHub repository, integration folder and card type retain their original names for compatibility. To add regional forecasts, use **Settings → Devices & services → Beach Watch ZA → Configure**.

## Install the public release

Already using Beach Watch ZA? Update in HACS, restart Home Assistant Core and refresh your dashboard. For a new installation, follow these steps.

1. [Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration) or choose **HACS → ⋮ → Custom repositories**. Add `https://github.com/skstussy/ha-beach-watch-cape-town` as an **Integration**.
2. Download **Beach Watch ZA**, restart Home Assistant Core and refresh the browser.
3. Choose **Settings → Devices & services → Add integration → Beach Watch ZA**. Confirm your favourites and refresh intervals.
4. Edit a dashboard and choose **Add card → By card → Beach Watch ZA**. Save. The card registers automatically.

Requires Home Assistant 2026.4 or newer. For manual installation, download the [v1.2.1 ZIP](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.2.1/ha-beach-watch-za-1.2.1.zip) and follow the [installation instructions](docs/MANUAL.md#installation).

## Before you head out

**Conditions can change between updates.** The [City's Beach Alerts](https://beachalerts.capetown.gov.za/) show reported information and retrospective water tests. Follow local signs, flags and lifeguard instructions. Never rely on this integration for swimming clearance, rescue decisions, navigation or tidal access. The [marine model](https://open-meteo.com/en/docs/marine-weather-api) represents offshore grid cells and can miss local surf. Nearby sites can share the same forecast.

## Credits and support

An independent community integration. Local street map [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. City of Cape Town coastal data and public facility locations, [Open-Meteo](https://open-meteo.com/) weather and marine forecasts, Copernicus Marine Service, ECMWF, DWD and NOAA. See [attribution, usage terms and privacy](docs/SOURCES.md). The [MIT licence](LICENSE) applies to the code.

Found an issue? [Report it here](https://github.com/skstussy/ha-beach-watch-cape-town/issues). Please remove addresses, tokens and personal details from logs.

All features are free.

<p align="center">
  <strong>☕ Tip Me</strong> · <a href="https://ko-fi.com/skstussy43571">Ko-fi</a> · <a href="https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU">PayPal</a>
</p>
