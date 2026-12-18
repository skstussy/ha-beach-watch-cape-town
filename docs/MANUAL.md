# Beach Watch ZA · User manual

[Installation](#installation) · [Dashboard](#dashboard) · [Automations](#automations) · [Sources](SOURCES.md)

[Download the v0.6.1 demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/0.6.1/Beach-Watch-ZA-0.6.1.html) and open the HTML file in a browser. It opens on **Today** at Big Bay with fictional values. Use **Day**, **Night** or **Overcast night** above the card to change the sample conditions. These controls appear only in the demo. The eight sample favourites include one per region. For the full directory choose **Explore**, pick a beach and tap **Whole coast** and **All sites**. Select a numbered group to zoom in or tap a beach in the list below the map.

The demo uses central Cape Town as its reference for distances. It runs offline and does not connect to Home Assistant. External links open their own websites.

**Already using Beach Watch Cape Town?** Update the existing HACS download, restart Core and refresh the dashboard. Keep the existing integration and cards. The default name changes to Beach Watch ZA. Custom titles are preserved. Choose **Configure** to edit your forecast beaches.

## Installation

Use [HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration). If HACS cannot find the project, open its three-dot menu, choose **Custom repositories**, paste `https://github.com/skstussy/ha-beach-watch-cape-town` and select **Integration**. Download the current release, restart Core, then refresh your dashboard.

For a manual installation, download the numbered ZIP from [Releases](https://github.com/skstussy/ha-beach-watch-cape-town/releases). Extract into the Home Assistant configuration directory so the manifest is at `custom_components/ha_beach_watch_cape_town/manifest.json`. Restart Core. The optional HTML preview is a separate offline demo.

1. Choose **Settings → Devices & services → Add integration** and search for **Beach Watch ZA**.
2. Choose one to eight favourites. The defaults cover Tableview, Big Bay, Camps Bay Central, Muizenberg Surfers Corner, Fish Hoek Beach and Strand Lifesaving Club. Search by beach or region. Combine the Northern Cape, West Coast, Cape Town, Overberg, Garden Route, Eastern Cape, KwaZulu-Natal and KZN · Far North in any order. For example, type **Sodwana** to add Sodwana Bay. Save the settings and refresh the card. Existing installations keep their selections.
3. Confirm the refresh intervals. Home Assistant shares one configuration across your cards. Revisit **Configure** to change favourites or intervals. Beach Watch removes devices and their sensors for deselected beaches on a configuration reload or restart. This includes old entries left behind by earlier releases. Check automations that refer to a removed beach. Re-select the beach to track it again.
4. Wait for the four sources to load. A source can be unavailable while the other views continue working.

## Dashboard

For a dedicated sidebar page choose **Settings → Dashboards → Add dashboard**, create an empty dashboard called **Beach Watch** and enable the sidebar entry. You can also use an existing dashboard. If you have a separate section heading above the card, edit it in Home Assistant to suit your coverage. **South African Coast** works across all eight regions. Updating the integration leaves your dashboard headings in place.

Choose **Edit dashboard → Add card → By card** and search for **Beach Watch ZA**. In a Sections view, a wide section and automatic card height work well. Use the card editor to choose an opening beach, a starting tab, a custom title or wind in knots. The compact view includes the key readings and advisories. Tap **Explore beaches** for the full card. Wind sensors keep km/h as their native unit.

<p align="center"><img width="330" src="mobile.png" alt="Example phone layout"></p>

### Today

Pick a forecast favourite or tap a comparison row. In the full card, the arrows beside the picker cycle through your saved favourites. The illustrated scene reflects the coast, local daylight and forecast conditions. Open **Live** for webcam links.

The four trend lines start at the current forecast hour and span the next 12 hours. Each line has its own scale and appears only with a complete set of hourly values. Tap the tide tile to open the day of the next estimated high or low, including tomorrow when the turn falls after midnight. Tap swell, wind or UV to open today's hourly outlook.

The live card uses your device clock to show South African time (SAST), even when you travel. The tide countdown updates every minute. As each estimated turn passes, the tile switches to the next available high or low. The scene uses the selected beach’s forecast sunrise and sunset. If you leave the tab in the background, the clock catches up when you return.

These display updates use the data already on your device. They make no extra requests to Home Assistant or the providers. Model readings still follow your configured refresh intervals. If the clock looks wrong, check that your device time is accurate. The offline demo keeps its fixed sample times.

 Wind and swell directions indicate where they come from. Swell period is measured in seconds. The combined significant wave height can differ from swell height and from waves breaking on the sand.

The sample badge shows the City's classification on the printed sample date. The annual label summarises a different period. Tap the sample to see the City record, including sampling history. Beach-specific notices link to the [City's alert board](https://beachalerts.capetown.gov.za/alerts-dashboard/). Review the full board for wider notices. A blank notice area cannot guarantee the absence of hazards.

### Activities

Pick a favourite, choose an activity and select a day. After sunset, the planner starts on tomorrow. The large reading is for the **hour printed above the beach name**. It opens on the first hour of the strongest matching window, or the current hour or noon if none match. Tap a wind bar or either arrow to inspect another hour. The window summary below is for the full day and stays put while you explore.

![Kitesurfing outlook with wind dial, session times and gusts](activities.png)

- **Kitesurfing and windsurfing** show sustained wind and gusts in knots regardless of the Today unit. The orange dot is the wind source. The arrow shows where it blows. The teal half faces out to sea and the sand line approximates the shore. Spread is the difference between gust and sustained wind. Confirm actual conditions on site. The filter excludes unverified angles, offshore components and direct onshore winds. Only Big Bay, Tableview, Melkbosstrand, Wilderness Main Beach and Hartenbos are candidates for these profiles. No pin represents a launch site.
- **Surfing, swimming, stand-up paddling, kayaking and snorkelling** use separate limits. Check swell and locally generated wind waves separately. Visibility is atmospheric. The current estimate is for the offshore grid and cannot detect rip currents. Swimming uses dated lifeguard schedules where available. Always confirm the flags and actual staffing.
- **Fishing, beach running and dog walking** include tide information. Dog walking needs a known zone and hours. Verify signs, leash rules, permits and local restrictions.
- **Family outings, photography and whale watching** are shore activities. Compare the air temperature, light near sunrise and sunset, cloud cover and visibility. The moon estimate is approximate. Wildlife sightings are never guaranteed.

**Filters** saves preferences separately for each activity, HA user and browser. Try a preset, adjust sustained wind, gusts, swell, period, sea temperature, rain or tide, then choose days, hours, minimum duration and facilities. Presets are editable examples. Zero disables the radius filter, otherwise distance is measured in a straight line from the HA home location. **Reset** restores defaults for the selected activity. Opening activity and optional wind sensor are in the visual card editor. A sensor appears under **Live** and does not change the ranking or trigger extra polls.

### Forecast

Select any of the seven days. The gold indicator marks today's forecast hour. Outlined dots mark estimated high and low tides. The next turn is highlighted below the graph. Scroll the hourly table sideways to see more readings while keeping the time visible. High and low times are derived from the sea-level curve and rounded to ten minutes. Positive and negative heights use mean sea level as their reference. The actual local waterline can be different. Use official tide tables for activities dependent on water depth or access.

Scroll the hourly list vertically or sideways on small displays. The distance above the table is from the beach reference point to the returned marine grid point. Two nearby beaches can share data. Tidal pools do not have separate temperature forecasts.

### Planner

**Regional information** — Open **Guide** for local sources and nearby mapped toilets. For eThekwini, the municipal water results open in your browser. Check the sample date and exact beach there. KZN cameras open their hosts in **Live**. Northern Cape and park locations are approximate reference points. Confirm access locally before travelling.

**Session planner** compares all forecast favourites for the active day and activity. Tap a result for its hourly detail. Results show continuous daylight windows in SAST, starting no earlier than the latest card snapshot. A score out of 100 measures preference fit. Different activities weigh wind, gusts, waves, light and weather differently. Missing required forecasts and thunderstorm hours are excluded. A matching Cape Town notice or unavailable notices block matches there. Water activities also need a green City sample there, which may be old. Results outside Cape Town use weather and marine data only. Confirm local notices, water quality, flags and access independently.

**Quick comparison** retains the Cape Town one-hour ranking.

Choose **Light wind**, **Warm water** or **Breezy**. Tap **Tomorrow** to plan ahead. After sunset the view starts on tomorrow. Set the opening preference, maximum wind (default 35 km/h) and minimum sea temperature (default 10°C) in the visual card editor. These limits affect this card's ranking only. Switching modes on the dashboard is temporary.

Each row shows the closest daylight forecast hour for one favourite. Tap a ranked row to open its hourly table. Breezy favours wind near 25 km/h. Light wind favours calmer conditions and Warm water gives sea temperature extra weight. Lower rain probability, swell and UV help in all modes. Storm codes, missing inputs and hours outside your limits are skipped. A matching City notice, an unmapped notice, unavailable notices or a missing or non-green City sample can remove a beach from the ranking. Tap an excluded row to check its guide.

A good forecast match cannot confirm water quality, lifeguard presence or swimming safety. Review local guidance, especially if your chosen time falls outside the roster.

![Example of the forecast picker](best.png)

### Explore

**Beach** opens at the selected coastal reference point. Pick another beach above the map to move there without changing layers. Drag to pan, use **+** or **−** to zoom and tap the location button to return to the selected beach. **Whole coast** shows the entire directory region. Tap a numbered group to zoom closer and choose from the locations below the map.

**Google Maps · Satellite** opens a close-up centred on the selected position. **Open pin** opens a coordinate marker. Both links work for beaches and toilets. Use the toilet list to focus the map on a named facility, or use **Pin** to go directly to its coordinates. Distances are straight-line estimates. Sampling points can be offshore. Never use a sample pin as an entrance or a driving destination.

Outside Cape Town choose **Whole coast** for the shaded relief map. **Favourites** shows your forecast beaches. Turn on **All sites** for all sites in that region, including beaches without a forecast. The selected beach stays visible even when both filters are off. **Toilets** starts off in the regional overview and can be switched independently. Once changed, its setting follows you between zoom levels. The count separates beaches from toilets.

Swipe the strip below the map to browse visible beaches from west to east. Forecast favourites show sea temperature and wind. Choose a beach to open the street view, or tap a group of pins and pick a specific location. Zoom in to pan. Use the centre button to return to the selected beach.

Toilet locations there come from OpenStreetMap and may have restricted access. In Cape Town, favourites, notices and toilets start on. Toggle the other layers independently. The selected beach remains a reference point even with layers off. Coral marks City notices. The count shows visible locations including those inside groups. Blue Flag includes pilots. Spotters and wheelchairs indicate area programmes. Roads and shoreline are simplified local reference data. Confirm access and routes on site.

![Beach close-up with local street detail and Google Maps links](atlas.png)

### Guide and SOS

**Beach patrol** shows published 2026/27 area hours and exceptions, including patrol-only areas. Tap the roster for updates. Tap **Shark Spotters** to expand the flag guide, area schedule and official update links. The app cannot see the current flag, spotter, net or lifeguard status. Follow signs, sirens and staff on site. A green sample badge is a water test, unrelated to flags.

**Plan your visit** distinguishes full Blue Flag awards from pilot sites. Use the dog-zone chart to check boundaries, dates and leash requirements. Parking opens a nearby search. Where a beach wheelchair is listed, ask lifeguards about availability and assistance. Missing coverage means the guide could not confirm a detail.


The selector groups the rest of the directory by region. Selecting one opens its guide, or centres it in Explore. Add the site through **Configure** to see forecasts and sensors for it. Opening Today or Forecast from a guide-only site returns to the first favourite.

Tap **Explore** to see the sampling location inside the card. This point can be in the water. Toilet links open individual facility positions on Google Maps. Cape Town guides show up to three City facilities within 1.2 km. Distances are straight lines. Entrances, walking paths, charges, accessibility and opening hours can vary. Follow the City links for updated local information.

**SOS** opens national contacts and includes City contacts for Cape Town only. Selecting a number hands it to your device's phone handler. The card does not dial automatically or transmit your location. Give responders your actual location, nearest landmark and any rescue buoy identifier. Check the [NSRI](https://www.nsri.org.za/rescue/) and [City](https://www.capetown.gov.za/general/contact-us/) for emergency details.

### Live

The selected coastline appears first. The camera links open independent host pages, including both Muizenberg views. Some show still images, older footage or a wider area. Check the timestamp. If a camera moves, open the [original directory](https://secretcapetown.co.za/cape-town-webcams/).

![Webcam directory preview](cams.png)

## Phone alerts

1. Open the bell beside the source counter. Use the same Home Assistant account as your Companion App. Check notification permission on your phone and give each registered device a distinct name.
2. Pick your phone. **Test** requests a single test message without saving changes. Wait one minute between tests.
3. Select one or more forecast favourites and events, then **Save alerts**. Each user manages one phone and their own selection across all cards. To stop messages choose **Turn off**. Review your choices after editing favourites.
4. The first reading establishes a baseline. Alerts arrive on changes while Home Assistant runs. The integration does not send a catch-up summary. The offline demo never sends messages.

The shark filter matches “shark” or “sharks” in new City notice titles linked to the beach. Selecting both notice options produces one push per beach per update. This cannot detect every incident. It does not subscribe to a live Shark Spotters service. City notices refresh every 30 minutes by default and may be published late. Use official warnings at the beach.

Favourites outside Cape Town support wind, swell, UV and tide changes. City events apply only to Cape Town. Personal activity filters affect the dashboard only.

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
