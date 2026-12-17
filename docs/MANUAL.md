# Beach Watch Cape Town · User manual

[Installation](#installation) · [Dashboard](#dashboard) · [Automations](#automations) · [Sources](SOURCES.md)

## Installation

Use [HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration). If HACS cannot find the project, open its three-dot menu, choose **Custom repositories**, paste `https://github.com/skstussy/ha-beach-watch-cape-town` and select **Integration**. Download the current release, restart Core, then refresh your dashboard.

For a manual installation, download the numbered ZIP from [Releases](https://github.com/skstussy/ha-beach-watch-cape-town/releases). Extract into the Home Assistant configuration directory so the manifest is at `custom_components/ha_beach_watch_cape_town/manifest.json`. Restart Core. The optional HTML preview is a separate offline demo.

1. Choose **Settings → Devices & services → Add integration** and search for **Beach Watch Cape Town**.
2. Choose one to eight favourites. The defaults cover Tableview, Big Bay, Camps Bay Central, Muizenberg Surfers Corner, Fish Hoek Beach and Strand Lifesaving Club. Names follow the City monitoring sites.
3. Confirm the refresh intervals. Home Assistant shares one configuration across your cards. Revisit **Configure** to change favourites or intervals. Changing the favourite list changes the active devices. Review automations that use removed sites.
4. Wait for the four sources to load. A source can be unavailable while the other views continue working.

## Dashboard

For a dedicated sidebar page choose **Settings → Dashboards → Add dashboard**, create an empty dashboard called **Beach Watch** and enable the sidebar entry. You can also use an existing dashboard.

Choose **Edit dashboard → Add card → By card** and search for **Beach Watch Cape Town**. In a Sections view, a wide section and automatic card height work well. Use the card editor to choose an opening beach, a starting tab, a custom title or wind in knots. The compact view includes the key readings and advisories. Tap **Explore beaches** for the full card. Wind sensors keep km/h as their native unit.

<p align="center"><img width="330" src="mobile.png" alt="Example phone layout"></p>

### Today

Pick a forecast favourite or tap a comparison row. The four reading tiles open the hourly outlook. The time is the latest dashboard snapshot in SAST. Model values refer to the corresponding hour. Wind and swell directions indicate where they come from. Swell period is measured in seconds. The combined significant wave height can differ from swell height and from waves breaking on the sand.

The sample badge shows the City's classification on the printed sample date. The annual label summarises a different period. Tap the sample to see the City record, including sampling history. Beach-specific notices link to the [City's alert board](https://beachalerts.capetown.gov.za/alerts-dashboard/). Review the full board for wider notices. A blank notice area cannot guarantee the absence of hazards.

### Tides

Select **Today**, **Tomorrow** or **Day 3**. The gold indicator marks today's forecast hour. High and low times are derived from the sea-level curve and rounded to ten minutes. Positive and negative heights use mean sea level as their reference. The actual local waterline can be different. Use official tide tables for activities dependent on water depth or access.

Scroll the hourly list vertically or sideways on small displays. The distance above the table is from the City's sampling point to the returned marine grid point. Two nearby beaches can share data. Tidal pools do not have separate temperature forecasts.

### Best fit

Choose **Light wind**, **Warm water** or **Breezy**. Tap **Tomorrow** to plan ahead. After sunset the view starts on tomorrow. Set the opening preference, maximum wind (default 35 km/h) and minimum sea temperature (default 10°C) in the visual card editor. These limits affect this card's ranking only. Switching modes on the dashboard is temporary.

Each row shows the closest daylight forecast hour for one favourite. Tap a ranked row to open its hourly table. Breezy favours wind near 25 km/h. Light wind favours calmer conditions and Warm water gives sea temperature extra weight. Lower rain probability, swell and UV help in all modes. Storm codes, missing inputs and hours outside your limits are skipped. A matching City notice, an unmapped notice, unavailable notices or a missing or non-green City sample can remove a beach from the ranking. Tap an excluded row to check its guide.

A good forecast match cannot confirm water quality, lifeguard presence or swimming safety. Review local guidance, especially if your chosen time falls outside the roster.

![Example of the forecast picker](best.png)

### Map

Select a layer to toggle it. Favourites and notices start on. A pin can belong to several layers. Coral takes priority for notices. A number groups nearby locations. Tap it to see the list below, then choose a beach to open its guide or a WC to open the external map. Drag to pan, use **+** or **−** for zoom and **↺** to return to the full coast. Pick a site in the top selector to centre it and turn on all sites. Pin totals cover the enabled layers, including places outside the current view.

Blue Flag includes pilot areas. Spotters and wheelchairs mark beaches in a programme, not the exact spotter station or chair location. Pins represent sample sites, so one beach can have several. The map uses bundled terrain and no tile service.

![Local map and layer buttons](atlas.png)

### Guide and SOS

**Beach patrol** shows published 2026/27 area hours and exceptions, including patrol-only areas. Tap the roster for updates. Tap **Shark Spotters** to expand the flag guide, area schedule and official update links. The app cannot see the current flag, spotter, net or lifeguard status. Follow signs, sirens and staff on site. A green sample badge is a water test, unrelated to flags.

**Plan your visit** distinguishes full Blue Flag awards from pilot sites. Use the dog-zone chart to check boundaries, dates and leash requirements. Parking opens a nearby search. Where a beach wheelchair is listed, ask lifeguards about availability and assistance. Missing coverage means the guide could not confirm a detail.


The selector includes a second group for all other sites. Selecting one opens its guide, or centres it in Map. Add the site through **Configure** to see forecasts and sensors for it. Opening Today or Tides from a guide-only site returns to the first favourite.

Tap **Map** to see the sampling location. This point can be in the water. Toilet links open individual facility positions on Google Maps. Each guide shows up to three City facilities within 1.2 km. Distances are straight lines. Entrances, walking paths, charges, accessibility and opening hours can vary. Follow the City links for updated local information.

**SOS** opens contacts. Selecting a number hands it to your device's phone handler. The card does not dial automatically or transmit your location. Give responders your actual location, nearest landmark and any rescue buoy identifier. Check the [NSRI](https://www.nsri.org.za/rescue/) and [City](https://www.capetown.gov.za/general/contact-us/) for emergency details.

### Cams

The selected coastline appears first. The nine links open independent host pages, including both Muizenberg views. Some show still images, older footage or a wider area. Check the timestamp. If a camera moves, open the [original directory](https://secretcapetown.co.za/cape-town-webcams/).

![Webcam directory preview](cams.png)

## Phone alerts

1. Open the bell beside the source counter. Use the same Home Assistant account as your Companion App. Check notification permission on your phone and give each registered device a distinct name.
2. Pick your phone. **Test** requests a single test message without saving changes. Wait one minute between tests.
3. Select one or more forecast favourites and events, then **Save alerts**. Each user manages one phone and their own selection across all cards. To stop messages choose **Turn off**. Review your choices after editing favourites.
4. The first reading establishes a baseline. Alerts arrive on changes while Home Assistant runs. The integration does not send a catch-up summary. The offline demo never sends messages.

The shark filter matches “shark” or “sharks” in new City notice titles linked to the beach. Selecting both notice options produces one push per beach per update. This cannot detect every incident. It does not subscribe to a live Shark Spotters service. City notices refresh every 30 minutes by default and may be published late. Use official warnings at the beach.

## Automations

1. Open **Settings → Automations & scenes → Create automation → Create new automation**.
2. Choose **Add trigger → Device** and select the beach-specific Beach Watch device.
3. Choose **New City coastal notice**. Under **Add action**, choose a notification action for your Companion App phone. Enter a message such as “Check the City's Tableview alert before heading out.” Save.
4. Use a separate automation per beach or combine triggers using the visual editor. The bell works independently. Enabling the same alert in both places may send two messages.

| Device trigger | When it runs |
|---|---|
| Estimated tide starts rising or falling | The estimated trend changes at a modelled turn |
| Wind reaches 35 km/h | Sustained model wind crosses the threshold upwards |
| Swell reaches 2 m | Model swell crosses the threshold upwards |
| UV index reaches 6 | The hourly index crosses 6 upwards |
| New City water sample | A later sample date appears |
| New City coastal notice | A newly seen title is linked to the beach |
| Shark-related City notice | A new linked title mentions shark or sharks |

The first valid reading establishes a baseline. Reloading does not replay past events. The device trigger for a notice depends on the City linking the beach. For custom thresholds, choose a numeric state trigger on a sensor. The **Next high estimate** and **Next low estimate** timestamp sensors are available for time triggers.

## Maintenance

Tap the source counter in the header for last successful readings, intervals and request counts since startup. A dash means a value is missing. Failed feeds are unavailable, and rate limiting pauses the affected host. The ten-minute internal time update uses cached data.

If the card is missing after installation, check that the integration is configured, refresh Chrome with **Ctrl+Shift+R** or reload the Companion App frontend. No manual dashboard resource is required. Ensure your user can read the **Online feeds** sensor. For recurring issues, check **Settings → System → Logs** for the integration name.

Update via HACS, restart Core and reload the browser. To remove the integration, switch off phone alerts, remove its dashboard cards and automations first, delete the configuration entry, then remove the package in HACS and restart Core.
