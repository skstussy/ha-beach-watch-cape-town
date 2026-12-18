<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="custom_components/ha_beach_watch_cape_town/brand/dark_logo.png"><img src="custom_components/ha_beach_watch_cape_town/brand/logo.png" alt="Beach Watch ZA" width="560"></picture></p>
<p align="center">
<a href="https://github.com/skstussy/ha-beach-watch-cape-town/releases/latest"><img src="https://img.shields.io/github/v/release/skstussy/ha-beach-watch-cape-town?color=007e80" alt="Latest release"></a>
<a href="https://github.com/skstussy/ha-beach-watch-cape-town/actions/workflows/validate.yml"><img src="https://github.com/skstussy/ha-beach-watch-cape-town/actions/workflows/validate.yml/badge.svg" alt="Validation"></a>
<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5" alt="Open in HACS"></a>
</p>

# Beach Watch ZA

**Beach Watch ZA v0.9.1** covers 160 selected coastal locations across South Africa’s four coastal provinces. Compare conditions, choose an activity and find a daylight window across your favourite beaches. Check tide estimates, read City notices, find a nearby toilet and open a webcam from one Home Assistant card. **No YAML, API keys or paid plans** for personal, non-commercial use.

[User manual](docs/MANUAL.md) · [Sources and limitations](docs/SOURCES.md) · [Releases](https://github.com/skstussy/ha-beach-watch-cape-town/releases)

<p align="center"><img width="47%" src="docs/today-080.png" alt="Today at Big Bay with 12-hour trends and a countdown to high tide"> <img width="47%" src="docs/night.png" alt="Evening forecast at Big Bay with the next tide after midnight"></p>

*Screenshots and the offline demo use fictional conditions. Webcam, map, phone and source links open real external destinations.*

## Fixed in 0.9.1

Trip and beach preference labels now sit above their fields. Expanded history panels use the full card width, and the forecast slider reports the selected time in SAST during playback, keyboard navigation and reset. These changes run on the dashboard with the same provider polling intervals.

## New in 0.9.0

**Plan a trip.** Open **Planner → Seven days**, pick an activity and tap a score. Save your preferred hours and travel time. **My trips** shows the departure time and tracks the original session as forecasts change. Choose optional trip alerts for the phone you already use.

**Compare the coast.** Play the next 48 hours in **Explore**, compare favourites by activity or kite fit and check dated Cape Town samples. The kite planner adds hourly wind and gust bars, shore direction, equipment ranges and alternative locations.

**See what changed.** Today shows forecast stability, rainfall totals and a local notice timeline. Save beach preferences per HA user and choose from seven new device triggers. Try the new artwork, full-screen charts and optional Afrikaans navigation.

[Try the offline demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/0.9.1/Beach-Watch-ZA-0.9.1.html) · [Trip setup and alerts](docs/MANUAL.md#save-a-trip) · [Map playback](docs/MANUAL.md#forecast-playback)

![Seven days of fictional kitesurfing matches across eight favourites](docs/seven-090.png)

All calculations reuse the same weather, marine, notice and water feeds. Existing favourites, notification subscriptions and polling settings carry over. Trip alerts and sharing with household automations start off. After updating in HACS, restart Home Assistant and refresh the dashboard.

## Fixed in 0.8.1

**Explore** uses the available space for the map and a side panel on wide screens. Nearby notices no longer hide forecasts inside numbered groups. **Today** and **Planner** take you straight to the selected activity, or to the session filters when there is no match. All three changes run locally with the existing polling intervals.

## New in 0.8.0

**Plan your next visit.** Today ranks your favourite beaches for the selected activity and your saved filters. Add a travel allowance to see when to leave. Compare three beaches in Planner or put a small favourite beach widget on your home dashboard.

**Explore the coast.** Switch between wind, swell, sea temperature and UV in a full-screen map. Open Forecast changes to compare the same hours across updates. Water history collects dated Cape Town samples on your Home Assistant.

**Stay informed.** The notification centre shows your saved phone and recent submissions. Opt into a Friday briefing, a better forecast tomorrow, a session losing points, changes in City water ratings or notices leaving the board. Existing subscriptions keep their settings.

<p align="center"><img width="64%" src="docs/map-conditions.png" alt="Cape Town wind arrows and favourite forecasts"><img width="31%" src="docs/side-by-side.png" alt="Three favourite beaches compared on a phone"></p>

[Get started with v0.9.1](docs/MANUAL.md#plan-a-visit) · [Phone setup](docs/MANUAL.md#when-phones-share-a-name) · [View the mini widget](docs/mini.png)

## Planning and forecasts

Plan a weekend across your favourites, then use the bell to book a daily briefing or get a reminder before your preferred conditions arrive. Home Assistant checks saved preferences locally, even with the dashboard closed. The existing weather, marine, notice and water sample polling intervals stay unchanged.

<p align="center"><img width="58%" src="docs/outlook.png" alt="Wall panel with Big Bay forecast, wind and swell compass and water sample age"> <img width="39%" src="docs/weekend.png" alt="Saturday and Sunday session rankings for kitesurfing"></p>

**Today** adds a directional compass and interactive comparison charts. **Forecast** now follows the tide through midnight. See recent and upcoming turns, estimated range and lunar context. The fishing planner puts those turns alongside hourly wind and swell. The source panel distinguishes feed availability, model retrieval time and the age of the actual water sample.

<p align="center"><img width="49%" src="docs/rolling.png" alt="Rolling tide view with current marker and estimated range"> <img width="49%" src="docs/comparison.png" alt="Interactive comparison of hourly wind across eight favourite beaches"></p>

[Configure daily briefings, threshold alerts and quiet hours](docs/MANUAL.md#personalise-your-alerts) · [Choose a tablet or wall layout](docs/MANUAL.md#dashboard)

## What you get

- **Today** compares up to eight favourites. Switch beaches with the arrows, follow 12-hour trends for tide height, swell, wind and UV, or tap the tide countdown to see the next turn. The countdown ticks every minute and the scene changes at sunrise and sunset using the forecast already on your device. View modelled sea and air temperatures, swell height, period and direction, wind, gusts, UV, rain probability, sunrise and sunset.
- **Activities** adds 13 profiles, from kitesurfing to shore photography. Compare hourly wind and gusts against the estimated shoreline, inspect currents and wind waves and save personal filters.
- **Forecast** plots seven days of sea-level estimates. See approximate high and low turns plus an hourly wind and wave table in South African time.
- **Planner** ranks continuous daylight windows for your favourites. Quick comparison keeps the original Cape Town hourly ranking. Pick a wind preference or warmer water and set your own limits in the visual editor.
- **Explore** opens on the chosen beach with offline street detail, a whole-coast overview and selectable groups. Focus a nearby toilet or open a close-up in Google Maps. Switch favourites, City notices, Blue Flag sites, Shark Spotters areas, wheelchairs, toilets and all sites on or off separately.
- **Guide** covers 72 Cape Town monitoring sites, 19 Garden Route beaches, 7 on the West Coast, 10 in the Overberg, 4 in the Northern Cape, 18 in the Eastern Cape and 30 in KwaZulu-Natal. City data applies to Cape Town only. View dated water samples, 365-day classification, coastal notices, map links and emergency contacts. The directory includes nearby public toilets for 64 City sites and separate OpenStreetMap facilities where mapped in the other regions.
- **Live** shows an optional HA wind sensor and links to wind stations and 13 external camera links, organised by coast with help from [Secret Cape Town](https://secretcapetown.co.za/cape-town-webcams/).
- **Phone alerts** lets you pick your Companion App phone, beaches and events. Includes a test button and a separate filter for shark-related City notices. Alerts start off.
- **Automations** offers 17 sensors and 18 device triggers per Cape Town favourite. Favourites outside Cape Town have 15 sensors and 12 triggers, excluding City samples and notices.

<p align="center"><img width="47%" src="docs/atlas.png" alt="Layer controls and grouped Cape Town beach locations"> <img width="47%" src="docs/best.png" alt="Best daylight forecast by beach"></p>

The guide covers 2026/27 lifeguard hours, patrol-only areas, Blue Flag awards and pilots, dog zones and access notes where available. Use the [Shark Spotters guide](https://sharkspotters.org.za/safety/spotting/flag-system/) to interpret flags on site. **No live flag feed.** Your existing refresh intervals stay in effect.

<p align="center"><img width="47%" src="docs/tides.png" alt="Tide estimates and hourly forecast"> <img width="47%" src="docs/guide.png" alt="Beach facilities and contact information"></p>

![Garden Route relief map with favourite beaches and forecast summaries](docs/garden-route.png)

<p align="center"><img width="47%" src="docs/kwazulu-natal.png" alt="KwaZulu-Natal regional map showing Umdloti North"> <img width="47%" src="docs/eastern-cape.png" alt="Eastern Cape regional map showing Hobie Beach"></p>

Each regional overview fits the dashboard width. Filter the map to your favourites or show every site in the region, toggle toilets independently and tap a beach below the map to zoom in. Forecast summaries use the readings already loaded for your favourites.

## Try the interactive demo

[Download the v0.9.1 demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/0.9.1/Beach-Watch-ZA-0.9.1.html) and open the HTML file in your browser. Try **Day**, **Night** and **Overcast night** above the card. The demo uses fictional forecasts with one favourite in each of eight regions. Choose **Explore → Whole coast → All sites** to see all the locations in your region. Switch beaches from the picker at the top.

Outside Cape Town, check local sources for water quality, flags and restrictions. The guide links to the eThekwini water results for Durban beaches.

## Upgrade from Beach Watch Cape Town

Update the existing integration in HACS, restart Home Assistant and refresh the dashboard. Your card, favourite beaches, notification preferences, polling settings and automations keep their existing identifiers. The GitHub repository, integration folder and card type retain their original names for compatibility. To add regional forecasts, use **Settings → Devices & services → Beach Watch ZA → Configure**.

## Install

1. [Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration) or choose **HACS → ⋮ → Custom repositories**. Add `https://github.com/skstussy/ha-beach-watch-cape-town` as an **Integration**.
2. Download **Beach Watch ZA**, restart Home Assistant Core and refresh the browser.
3. Choose **Settings → Devices & services → Add integration → Beach Watch ZA**. Confirm your favourites and refresh intervals.
4. Edit a dashboard and choose **Add card → By card → Beach Watch ZA**. Save. The card registers automatically.

Requires Home Assistant 2026.4 or newer. See the [manual](docs/MANUAL.md) for manual installation, the compact layout and visual automations.

## Before you head out

**Conditions can change between updates.** The [City's Beach Alerts](https://beachalerts.capetown.gov.za/) show reported information and retrospective water tests. Follow local signs, flags and lifeguard instructions. Never rely on this integration for swimming clearance, rescue decisions, navigation or tidal access. The [marine model](https://open-meteo.com/en/docs/marine-weather-api) represents offshore grid cells and can miss local surf. Nearby sites can share the same forecast.

## Credits and support

An independent community integration. Local street map [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. City of Cape Town coastal data and public facility locations, [Open-Meteo](https://open-meteo.com/) weather and marine forecasts, Copernicus Marine Service, ECMWF, DWD and NOAA. See [attribution, usage terms and privacy](docs/SOURCES.md). The [MIT licence](LICENSE) applies to the code.

Found an issue? [Report it here](https://github.com/skstussy/ha-beach-watch-cape-town/issues). Please remove addresses, tokens and personal details from logs.

If you find Beach Watch useful, you can buy me a coffee on [Ko-fi](https://ko-fi.com/skstussy43571) or [PayPal](https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU). All features are free.
