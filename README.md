<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="custom_components/ha_beach_watch_cape_town/brand/dark_logo.png"><img src="custom_components/ha_beach_watch_cape_town/brand/logo.png" alt="Beach Watch Cape Town" width="560"></picture></p>
<p align="center">
<a href="https://github.com/skstussy/ha-beach-watch-cape-town/releases/latest"><img src="https://img.shields.io/github/v/release/skstussy/ha-beach-watch-cape-town?color=007e80" alt="Latest release"></a>
<a href="https://github.com/skstussy/ha-beach-watch-cape-town/actions/workflows/validate.yml"><img src="https://github.com/skstussy/ha-beach-watch-cape-town/actions/workflows/validate.yml/badge.svg" alt="Validation"></a>
<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5" alt="Open in HACS"></a>
</p>

# Beach Watch Cape Town

Compare wind, water temperature and swell before heading to the coast. Check tide estimates, read City notices, find a nearby toilet and open a webcam from one Home Assistant card. **No YAML, API keys or paid plans** for personal, non-commercial use.

[User manual](docs/MANUAL.md) · [Sources and limitations](docs/SOURCES.md) · [Download interactive demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/0.2.0/beach-watch-cape-town-preview.html) · [Releases](https://github.com/skstussy/ha-beach-watch-cape-town/releases)

<p align="center"><img width="640" src="docs/coast.png" alt="Cape Town conditions, City notice, dated sample result and comparison of favourites"></p>

*Screenshots and the offline demo use fictional conditions. Webcam, map, phone and source links open real external destinations.*

## What you get

- **Today** compares up to eight favourites. View modelled sea and air temperatures, swell height, period and direction, wind, gusts, UV, rain probability, sunrise and sunset.
- **Tides** plots three days of sea-level estimates. See approximate high and low turns plus an hourly wind and wave table in South African time.
- **Best fit** compares daylight forecasts for your favourites. Pick a wind preference or warmer water and set your own limits in the visual editor.
- **Map** shows clustered, selectable pins on a local terrain map. Switch favourites, City notices, Blue Flag sites, Shark Spotters areas, wheelchairs, toilets and all sites on or off separately.
- **Guide** covers 72 City monitoring sites, including tidal pools. View dated water samples, 365-day classification, coastal notices, map links and emergency contacts. The directory includes nearby public toilets for 64 sites.
- **Cams** opens nine external views around Cape Town, organised by coast with help from [Secret Cape Town](https://secretcapetown.co.za/cape-town-webcams/).
- **Phone alerts** lets you pick your Companion App phone, beaches and events. Includes a test button and a separate filter for shark-related City notices. Alerts start off.
- **Automations** offers 17 sensors and eight device triggers per favourite.

<p align="center"><img width="47%" src="docs/atlas.png" alt="Layer controls and grouped Cape Town beach locations"> <img width="47%" src="docs/best.png" alt="Best daylight forecast by beach"></p>

The guide covers 2026/27 lifeguard hours, patrol-only areas, Blue Flag awards and pilots, dog zones and access notes where available. Use the [Shark Spotters guide](https://sharkspotters.org.za/safety/spotting/flag-system/) to interpret flags on site. **No live flag feed.** Your existing refresh intervals stay in effect.

<p align="center"><img width="47%" src="docs/tides.png" alt="Tide estimates and hourly forecast"> <img width="47%" src="docs/guide.png" alt="Beach facilities and contact information"></p>

## Install

1. [Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration) or choose **HACS → ⋮ → Custom repositories**. Add `https://github.com/skstussy/ha-beach-watch-cape-town` as an **Integration**.
2. Download **Beach Watch Cape Town**, restart Home Assistant Core and refresh the browser.
3. Choose **Settings → Devices & services → Add integration → Beach Watch Cape Town**. Confirm your favourites and refresh intervals.
4. Edit a dashboard and choose **Add card → By card → Beach Watch Cape Town**. Save. The card registers automatically.

Requires Home Assistant 2026.4 or newer. See the [manual](docs/MANUAL.md) for manual installation, the compact layout and visual automations.

## Before you head out

**Conditions can change between updates.** The [City's Beach Alerts](https://beachalerts.capetown.gov.za/) show reported information and retrospective water tests. Follow local signs, flags and lifeguard instructions. Never rely on this integration for swimming clearance, rescue decisions, navigation or tidal access. The [marine model](https://open-meteo.com/en/docs/marine-weather-api) represents offshore grid cells and can miss local surf. Nearby sites can share the same forecast.

## Credits and support

An independent community integration. City of Cape Town coastal data and public facility locations, [Open-Meteo](https://open-meteo.com/) weather and marine forecasts, Copernicus Marine Service, ECMWF, DWD and NOAA. See [attribution, usage terms and privacy](docs/SOURCES.md). The [MIT licence](LICENSE) applies to the code.

Found an issue? [Report it here](https://github.com/skstussy/ha-beach-watch-cape-town/issues). Please remove addresses, tokens and personal details from logs.

If you find Beach Watch useful, you can buy me a coffee on [Ko-fi](https://ko-fi.com/skstussy43571) or [PayPal](https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU). All features are free.
