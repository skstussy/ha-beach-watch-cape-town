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

### Conditions

Pick a forecast favourite or tap a comparison row. The four reading tiles open the hourly outlook. The time is the latest dashboard snapshot in SAST. Model values refer to the corresponding hour. Wind and swell directions indicate where they come from. Swell period is measured in seconds. The combined significant wave height can differ from swell height and from waves breaking on the sand.

The sample badge shows the City's classification on the printed sample date. The annual label summarises a different period. Tap the sample to see the City record, including sampling history. Beach-specific notices link to the [City's alert board](https://beachalerts.capetown.gov.za/alerts-dashboard/). Review the full board for wider notices. A blank notice area cannot guarantee the absence of hazards.

### Tides

Select **Today**, **Tomorrow** or **Day 3**. The gold indicator marks today's forecast hour. High and low times are derived from the sea-level curve and rounded to ten minutes. Positive and negative heights use mean sea level as their reference. The actual local waterline can be different. Use official tide tables for activities dependent on water depth or access.

Scroll the hourly list vertically or sideways on small displays. The distance above the table is from the City's sampling point to the returned marine grid point. Two nearby beaches can share data. Tidal pools do not have separate temperature forecasts.

### Beach guide and SOS

The selector includes a second group for all other sites. Selecting one opens its guide. Add the site through **Configure** to see forecasts and sensors for it. Opening Conditions or Tides from a guide-only site returns to the first favourite.

Tap **Map** to see the sampling location. This point can be in the water. Toilet links open individual facility positions on Google Maps. Each guide shows up to three City facilities within 1.2 km. Distances are straight lines. Entrances, walking paths, charges, accessibility and opening hours can vary. Follow the City links for updated local information.

**SOS** opens contacts. Selecting a number hands it to your device's phone handler. The card does not dial automatically or transmit your location. Give responders your actual location, nearest landmark and any rescue buoy identifier. Check the [NSRI](https://www.nsri.org.za/rescue/) and [City](https://www.capetown.gov.za/general/contact-us/) for emergency details.

### Webcams

The selected coastline appears first. The nine links open independent host pages, including both Muizenberg views. Some show still images, older footage or a wider area. Check the timestamp. If a camera moves, open the [original directory](https://secretcapetown.co.za/cape-town-webcams/).

![Webcam directory preview](cams.png)

## Automations

1. Open **Settings → Automations & scenes → Create automation → Create new automation**.
2. Choose **Add trigger → Device** and select the beach-specific Beach Watch device.
3. Choose **New City coastal notice**. Under **Add action**, choose a notification action for your Companion App phone. Enter a message such as “Check the City's Tableview alert before heading out.” Save.
4. Use a separate automation per beach or combine triggers using the visual editor. No Companion App messages are sent by default.

| Device trigger | When it runs |
|---|---|
| Estimated tide starts rising or falling | The estimated trend changes at a modelled turn |
| Wind reaches 35 km/h | Sustained model wind crosses the threshold upwards |
| Swell reaches 2 m | Model swell crosses the threshold upwards |
| UV index reaches 6 | The hourly index crosses 6 upwards |
| New City water sample | A later sample date appears |
| New City coastal notice | A newly seen title is linked to the beach |

The first valid reading establishes a baseline. Reloading does not replay past events. The device trigger for a notice depends on the City linking the beach. For custom thresholds, choose a numeric state trigger on a sensor. The **Next high estimate** and **Next low estimate** timestamp sensors are available for time triggers.

## Maintenance

Tap the source counter in the header for last successful readings, intervals and request counts since startup. A dash means a value is missing. Failed feeds are unavailable, and rate limiting pauses the affected host. The ten-minute internal time update uses cached data.

If the card is missing after installation, check that the integration is configured, refresh Chrome with **Ctrl+Shift+R** or reload the Companion App frontend. No manual dashboard resource is required. Ensure your user can read the **Online feeds** sensor. For recurring issues, check **Settings → System → Logs** for the integration name.

Update via HACS, restart Core and reload the browser. To remove the integration, remove its dashboard cards and automations first, delete the configuration entry, then remove the package in HACS and restart Core.
