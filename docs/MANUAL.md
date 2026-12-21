# Beach Watch ZA · User manual

[Installation](#installation) · [Dashboard](#dashboard) · [Automations](#automations) · [Sources](SOURCES.md)

**Beach Watch ZA v2.5.0** · [Watch the walkthrough](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Dashboard.mp4) · [Watch on mobile](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Mobile.mp4) · [Try Beach Day](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Review.html) · [Interactive activity tour](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Activities.html) · [Dashboard demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0.html) · [Map demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Map.html)

Download a demo and open the HTML file in a browser. In the Beach Day demo, try **Mobile**, **Beach life**, **7 days**, **Forecast change**, **Weather map** and **Wall display**. In the full dashboard demo, try **Beach Week** and **Three new cards**. Select **Cinema → Play day** or jump straight to **Storm**. Try **Beach Finder → Photography → KwaZulu-Natal → Find beaches**. Under **Beach Day**, select **Review trip & alternatives** to reschedule a fictional trip. In the activity tour, select **Play all 13** for every animation.

The map demo starts on the national map. The dashboard demo starts on **Today** at Big Bay with fictional readings. Select **Waves**, **Sunrise**, **Sunset** or **Storm** above the card to change the sample conditions. Switch on **Wall display** to see the large layout. **Dark HA theme** simulates the host palette when the card follows Home Assistant. These demo controls appear only in the HTML file.

[Read the five-minute planning tour](REVIEW-1.1.md). For the full directory on a map, choose **Discover → South Africa · National map**. Select a numbered group to zoom in or tap a beach in the list below the map.

The demo uses central Cape Town as its reference for distances. It runs offline and does not connect to Home Assistant. External links open their own websites.

**Already using Beach Watch Cape Town?** Update the existing HACS download, restart Core and refresh the dashboard. Keep the existing integration and cards. The default name changes to Beach Watch ZA. Custom titles are preserved. Choose **Configure** to edit your forecast beaches.

## Beach Day

[Add the all-in-one card](../README.md#add-beach-day-to-your-dashboard) to switch between Now, Compare, Activities, Map and Trips. In **Now**, select **Personalise** to set Concierge limits on this device. **Save trip** adds a packing list with alerts off. Open **Trips → Departure reminders** to opt in with a saved phone. Choose **Wall** for a rotating clock and tap the scene to return. Swipe the scene to change favourites. Drag the 48-hour timeline to review a forecast, then open **Details**. **Open full Beach Watch** brings up the planner. Use **Back to Beach Day** to return.

### Beach Day 2.5

Open **Now** in the full-size card. If you are in Compact mode, expand the card to see these tools.

- Swipe through **Beach Explorer** to see today's activity matches, HD artwork and listed facilities for your configured forecast beaches. Select a beach to view its forecast.
- Try **What if?** to change your departure day, time, driving minutes or activity. The result shows when you arrive and the best matching session after arrival. Enter zero if you are already there. Trying a time leaves saved trips and reminders unchanged.
- Open **Beach life** to choose **Off**, **Wildlife**, **Quiet** or **Busy**. Try Langebaan for a sandy foreground. The figures and animals are illustrations. They do not report crowds or sightings.

Expand the forecast history under **Beach Concierge** for changes since the previous refresh. In **Map**, choose a thumbnail and tap **+ Compare** for up to three beaches. Change layers or play the forecast to see readings for the same hour. **Wall** rotates activity suggestions as it cycles through the beaches and dims at night.

### Planning in Beach Day

- In **Now**, read the Concierge briefing and open **Why here?** for the wind angle, swell direction and travel trade-offs. These can change the order of eligible beaches. The fit percentage still comes from your activity limits. The south-easter shelter adjustment applies to land activities at [Clifton Second and Fourth beaches](https://www.capetown.travel/clifton/). Unknown angles get no adjustment.
- Open **Consistent**, **Changing** or **Building history** to see how often the same hours matched your current rules across up to three weather and marine refreshes. Only matching forecast grids are compared. History builds again after Core restarts. This indicator cannot predict forecast accuracy.
- In **Trips**, choose **Weekend** or **7 days** for the best session on each date within the next seven days. Times use SAST. Select a session to review it. **Next trips** offers alternatives when the first upcoming session stops matching or drops by at least five fit points. Your saved plan stays in place until you change it.
- On a phone, tap or swipe up on **Beach details** below the artwork. Swipe down on the sheet heading to dismiss it. In **Map**, select a beach thumbnail and step through individual forecast hours. The coloured strip shows daylight at the selected beach. Each point is a forecast for one beach.
- Choose **Wall settings** to set the rotation interval on this device. The default uses the card setting or 24 seconds (60 in Lite). Reduced motion pauses rotation. An optional presence sensor pauses the scene when it reports off. Tap the scene to return.

The card editor supports the following optional settings. Substitute your own entity ID or omit the sensor.

```yaml
type: custom:beach-watch-za-now
quick_switch: true
wall_seconds: 30
wall_presence: binary_sensor.lounge_occupied
```

## Installation

Use [HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration). If HACS cannot find the project, open its three-dot menu, choose **Custom repositories**, paste `https://github.com/skstussy/ha-beach-watch-cape-town` and select **Integration**. Download the current release, restart Core, then refresh your dashboard.

HACS uses `ha_beach_watch_cape_town.zip`. This file opens directly inside the integration folder.

For a manual installation, download [`ha-beach-watch-za-2.5.0.zip`](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/ha-beach-watch-za-2.5.0.zip). Extract into the Home Assistant configuration directory so the manifest is at `custom_components/ha_beach_watch_cape_town/manifest.json`. Restart Core. The optional HTML preview is a separate offline demo.

1. Choose **Settings → Devices & services → Add integration** and search for **Beach Watch ZA**.
2. Filter the list by region or continue without a filter. Choose one to 16 favourites. The defaults cover Tableview, Big Bay, Camps Bay Central, Muizenberg Surfers Corner, Fish Hoek Beach and Strand Lifesaving Club. Search by beach or region. Combine the Northern Cape, West Coast, Cape Town, Overberg, Garden Route, Eastern Cape, KwaZulu-Natal and KZN · Far North in any order. For example, type **Sodwana** to add Sodwana Bay. Save the settings and refresh the card. Previously saved non-beach locations are inactive. Reselect a beach if your old favourites contained only retired locations.
3. Confirm the refresh intervals. Home Assistant shares one configuration across your cards. Revisit **Configure** to change favourites or intervals. Beach Watch removes devices and their sensors for deselected beaches on a configuration reload or restart. This includes old entries left behind by earlier releases. Check automations that refer to a removed beach. Re-select the beach to track it again.
4. Wait for the four sources to load. A source can be unavailable while the other views continue working.

## Dashboard

Use **Today** for a personal briefing and a 12-hour forecast. Select an hour for the activity scene. **My Plans** opens the planner and **Discover** opens the map. **My Beaches** brings together your own saves, forecast favourites, collections and journal entries.

- **Week** searches all shared forecast favourites. Expand a day for its best session per activity. Select multiple activities for a shared window at one beach. Each activity must fit for the longest minimum duration. The result shows the lowest fit. Open it to plan the first activity.
- **Weather map** plays 48 hourly forecasts for favourites. Choose wind, swell, sea temperature, rain probability, cloud or activity fit. Use the beach selector when pins overlap. Open the beach thumbnail for its guide. Rain is modelled and the map has no radar feed.
- **Cinema** includes an optional soundscape with volume control. Sound starts off. **Dashboard settings → Beach life** controls distant figures, and **Animation quality → High** adds WebGL reflections where supported.
- **Edit dashboard → Add card → By card** lists the main dashboard and 17 separate companion cards. Search for **Beach Watch ZA**, choose the card, save it and select **Done**. Updates preserve your existing dashboard layout.


**Dashboard settings** is the sliders icon beside the beach selector. Choose **Quick setup** to pick an opening location from your forecast favourites. Use **Essential** for a daily summary, **Explorer** for collapsible instruments or **Pro** for expanded charts. Drag the timeline by touching the plot or change the hour using its range control. Keyboard users can use the arrow keys, Home and End.

**Theme** defaults to **Home Assistant**. The card follows the active dashboard colours, including custom themes. Choose **Midnight** for the original dark blue look, **Light** for a fixed light palette or **System** to follow your device. Previously saved **Ocean** choices open as **Midnight**. The card remembers the choice for your account in this browser.

**Favourite beaches** appear in a scrollable strip on Today when you have at least two. Swipe the main scene to switch beaches, or scroll the strip and tap a thumbnail. You can also focus a thumbnail, use Left, Right, Home or End, then press Enter. Each thumbnail shows modelled sea temperature and wind.

Use **Artwork quality → Lite** in Dashboard settings to load the smaller illustrations for everyday use and lower the wave frame rate. Full HD remains the default. **View artwork** still loads a full panorama. **Reduce motion** stops the animation.

**Beach background** in Dashboard settings applies to the current beach. Automatic shows a dedicated scene for each of the 221 built-in beaches and a regional illustration for custom pins. The images suggest local scenery. For camera coverage, open **Live**.

Choose any of the 229 illustrations or select **Use a photo** to add a JPEG, PNG or WebP up to 12 MB. A wide landscape photo works best. The browser compresses the photo and keeps it locally for that account and beach. The photo does not sync to other devices. Available space depends on your browser. Selecting another background replaces the saved photo. Choose **Automatic** to clear the override.

**Weather scenes** use forecast conditions and local sunrise and sunset times. Clear and partly cloudy skies within 45 minutes of either event show the corresponding light. Storms show moving rain and occasional lightning. The wave animation responds to modelled swell height, swell period and wind speed. It is decorative and cannot predict surf at the shoreline. Guide entries use daylight artwork even without forecasts. Enable **Reduce motion** on the card or your device to stop the animations.

[Review all new controls, history and storage options](REVIEW-1.0.md)


For a dedicated sidebar page choose **Settings → Dashboards → Add dashboard**, create an empty dashboard called **Beach Watch** and enable the sidebar entry. You can also use an existing dashboard. If you have a separate section heading above the card, edit it in Home Assistant to suit your coverage. **South African Coast** works across all eight regions. Updating the integration leaves your dashboard headings in place.

Choose **Edit dashboard → Add card → By card** and search for **Beach Watch ZA**. In a Sections view, a wide section and automatic card height work well. Use the card editor to choose an opening beach, a starting tab, a custom title or wind in knots. The compact view includes the key readings and advisories. Tap **Explore beaches** for the full card. Wind sensors keep km/h as their native unit.

<p align="center"><img width="330" src="phone-120.png" alt="Wilderness Main Beach in Midnight on a phone"></p>

Choose **Dashboard layout** in the visual card editor. Responsive stacks the panels. Tablet groups instruments in columns on wider cards. Wall panel enlarges the scene, clock and navigation targets. At widths of 820 pixels and above, it overlays the main readings on the scene. You can also select **Dashboard settings → Display → Wall panel** for this browser. **Reduce motion** stops the animated sea, rain and clouds. Your device’s reduced-motion preference also applies.

For three suggestions from your shared favourites, add **Beach Watch ZA · Beach Finder**. **Beach Day** tracks the next saved trip, your departure countdown and packing progress. **Beach Cinema** plays a full forecast day over the selected panorama.

Add **Beach Watch ZA · Beach Outlook** for the next qualifying session, **Beach Watch ZA · Beach Concierge** for today’s trip countdown and a backup plan, or **Beach Watch ZA · Living Beach** for a weather scene and clock. [See all 17 companion cards and YAML examples](ACTIVITIES.md#optional-dashboard-cards).

### Set up Today

In **Today → Set up Today**, choose Compact for a shorter summary, Standard for a panorama with a daily briefing, or Cinematic for a full-width scene. Choose up to six beach pins and select activities. Save the layout. The pins follow your account across devices and leave the 16 shared forecast slots unchanged. For a pinned beach without an active forecast, open **Activities → Load forecast**.

**Resume** is optional. Cards with a configured `start` or `tab` keep their configured opening view. **Reorder or hide sections** and the theme settings apply to this browser. Animation quality defaults to Auto.

Sharing your pinned activity list is optional. Other Beach Watch users on this installation can see shared activity lists without names, trips or locations. With at least two lists, expand **Plan together** in Concierge to check common interests. Beach Week checks simultaneous matches using your own limits.

**Card gallery** previews one companion card at a time. [Copy the configuration or choose from all 17 card types](ACTIVITIES.md#optional-dashboard-cards). After upgrading, verify **Activities → Status** shows the same frontend and integration version. Reload the browser after restarting Core.

### Plan from Today

The six shortcuts below Conditions open **Session**, **Windows**, **Family**, **Collections**, **Journal** and **Rules**. Pick an activity first to use its limits in Session and Windows. Tap **Forecast changes** in either view to compare identical hours. The [1.1 walkthrough](REVIEW-1.1.md) includes a sample rule and explains how to interpret gaps.

A **Family** result opens **Activities** with the selected hours and filters. **Plan a trip** keeps that interval, which you can shorten within your minimum duration. Select **Show full day** to return to your usual activity limits. New family trips keep their filters for later checks and rescheduling. Existing trips keep the criteria they were saved with.

After a restart, **Forecast changes** shows the latest readings and an estimated next refresh for each feed in SAST. Comparisons appear as matching forecast hours become available. Weather and marine refresh independently. A delayed or unavailable source can take longer.

### Trip mode

Open a saved trip and select **Trip mode**, or open the next trip from Beach Departure. A configured travel sensor takes priority for its opening beach. Otherwise the card uses your saved estimate. If no drive time is available, the countdown uses the session start. **Navigate to parking** appears for a mapped car park. **Review alternatives** takes you to the trip planner.

Use **Save offline copy** for a dated snapshot of the session, packing list, tide estimates and listed facilities. Store the HTML privately. Changes and cancellations do not update an existing copy. Opening directions may need a connection.

### Save a trip

1. On **Today** select **Seven days**, or open **My Plans → Seven days**. Choose an activity. Each score is the best matching daylight interval for that favourite in SAST. A dash means no match, a question mark means missing data and an exclamation mark flags a City notice. Tap any cell to see the hours or exclusions.
2. In **Activities**, select **Plan a trip** for the window you want. You can shorten it within the displayed limits. Allow at least the activity minimum. Enter travel time in minutes. For example, a 09:00 start with 30 minutes of travel gives an 08:30 departure.
3. **Save trip** works without a phone. **Suggest equipment** adds items to the editable packing list. Optional phone reminders include the prior evening, the trip morning and a 5–120 minute lead before departure. **Forecast shift** compares against the booking once per trip. With a reachable phone saved in **Phone alerts**, choose individual messages for departure, a score rising or falling by 10 points from the original, a lost match, a new City notice or another favourite scoring at least five points higher for the same time. Alternatives use your original filters and allow for saved travel and prep times. Confirm the journey yourself if no travel time is on file. Morning, preparation and departure messages include the latest activity fit and starting wind and swell when available.
4. Find your next departure on **Today** or see all trips in **My Plans → My trips**. **Current forecast** opens the beach and activity. Choose **Edit trip** to change the beach, date, hours, travel or reminders. The original stays in place if the new interval fails validation. **Duplicate** makes a separate plan and starts with alerts and automation sharing off. **Calendar** exports a single event in UTC for import into your preferred calendar.

![Sample saved trip at Big Bay](trips-090.png)

Trips are personal to your HA account. Save up to 12 at once. Each stores the limits used at booking and expires at the session end. The original interval stays fixed even if a different time scores higher. A missing feed or required reading makes the assessment unavailable. Removing a favourite suspends checks for it. A fit score measures preference matching only.

Home Assistant checks the existing snapshot every minute, including when the dashboard is closed. Conditions change when providers refresh. Each selected threshold message fires at most once per trip. Distinct new notices can produce further messages. Existing phone quiet hours apply and suppressed messages are not replayed. Alerts follow the original registration only. Turning phone alerts off also clears the trip messages. The offline demo uses fictional data and keeps changes only until the page reloads.

To move a saved trip, open **Beach Day → Review trip & alternatives**. Select a proposed session to review its hours, travel estimate and reminders. **Save changes** rechecks the selected window and replaces your original trip. Close the form to keep the original. A forecast trend describes recent model changes. It cannot confirm forecast accuracy.

### Personalise a beach

Select the beach and activity first. Use **Filters** to set detailed defaults in this browser, then **Beach preferences** on Today or Activities to copy them to your HA account. Set travel time, wind and gust range in knots, sea temperature, swell height, local hours and duration. Optional filters cover mapped toilets, a wheelchair programme and family facilities. A facility listing cannot confirm availability or current patrols.

A beach can have ten named profiles. Enter a name and optional comma-separated equipment, then save. Tap a name to activate it. One profile per beach overrides the browser defaults at a time. Existing saved preferences are preserved under **Original** after upgrade. The travel and facility choices also apply to other activities at that beach. When editing a saved profile, tick the copy option to import the other browser filters again. **Reset this beach** restores use of local defaults. Existing trips and notification profiles keep their own choices. Other dashboards pick up changes on their next normal load.

On Today choose **Afrikaans** or **English** to change navigation and common dashboard labels for this HA account. Some long descriptions, validation messages and phone notifications remain in English. The visual editor follows Home Assistant’s language. Source text and place names retain their original wording.

### Forecast playback

In **Discover**, choose Wind, Swell, Sea °C, UV, Activity or Kite. Drag the slider up to 48 hours ahead or press **Play**. With the slider focused, use the arrow keys for one-hour steps, Home for now and End for 48 hours ahead. The accessible value includes the selected date, time in SAST and daylight status. The caption uses the selected beach’s daylight hours. Choose **Now** to return to the current model hour. Arrows point in the direction of travel. The favourites strip compares that region at the same hour. Activity and Kite show the score of the matching session covering the chosen hour. A missing model has no score. **Samples** shows dated Cape Town results with age in days. It has no future mode. A grey marker may indicate a sample over seven days old or unavailable coverage.

<p align="center"><img src="playback-090.png" width="335" alt="Sample wind map at Big Bay six hours ahead"></p>

In **Activities → Kitesurfing**, compare sustained wind with gusts, wind variation in the best interval, direction relative to the shore and your equipment ranges. Tap an hour for its details. Check the offshore warning, then review other matching locations. In **Forecast** use **Full screen charts** for a larger view. The visual card editor includes wall and tablet layouts and reduced motion.

### Local records

Open **Forecast stability** on Today to see how much the model changed for the same future hour. Each comparison needs at least six shared hours in the next 24 hours on the same grid. The chart retains up to 18 comparisons. The largest change determines the category. Moderate begins at a 5 km/h change in wind, 8 km/h in gusts or 0.3 m in swell. Variable begins at double those values. The summary takes the higher of the latest weather and marine categories. A steady forecast can still be wrong.

**Rain & coastal notices** adds model precipitation for the 24, 48 and 72 completed hours before the displayed weather update. A dash means at least one hour is missing. The existing weather feed includes one past day. Longer totals build locally as successful updates arrive. The notice timeline records when this installation first saw a title and when it disappeared from the board. A changed title can create a new record. Removal does not establish resolution. City notices and water samples cover Cape Town only.

### Plan a visit

1. Choose **Activities** and an activity. Open **Filters** and adjust the limits. Enter a name to save a copy, then select **Save preferences**. Choose a copy from **Saved profiles** and save again to activate it. Reusing a name replaces the copy. Each activity keeps the most recent 20 names in this browser for this HA user. Reset restores the active filters to defaults. Saved copies remain available.
2. On **Today**, the top match considers the current activity and each activity with personalised filters. It compares all favourites for the rest of today and tries tomorrow if none match. The highest fit wins, with earlier starts breaking ties. A fit score describes your preferences only. Tap the result to open the matching beach, day and hour. If there is no match, tap the message to open the session planner and review the filters and exclusions. Check the name because the pick can differ from the beach above it.
3. In **Edit card**, set **Travel allowance** to the number of minutes you need, including preparation. A 30-minute allowance for a 14:00 window gives a 13:30 departure. The same allowance applies across favourites. It does not use routing, traffic or GPS. Zero leaves the allowance off.
4. Open **My Plans → Side by side** to compare today's remaining windows, current readings, samples and listed facilities. Deselect a beach to free a column, then pick a replacement. Tap a column heading to open the activity. To put a single favourite on a separate dashboard, add the same card again, choose **Opening beach** and switch on **Favourite beach mini widget**. Tap the artwork to expand.

![Three beaches compared](side-by-side.png)

### Changes and history

Expand **Forecast changes** under Today. Each entry compares the same local hour and grid point against the previous successful refresh of that source. The next 24 forecast hours can show changes in wind, gusts, UV, rain probability, swell and sea temperature. A plus sign means the reading increased. An individual reading moving inside your limits does not guarantee the entire activity matches. Weather and marine arrive separately. Each needs two successful batches after restart or reload. A missing reading is skipped.

**Water history** retains up to the selected number of distinct Cape Town sample dates per site across restarts. The card shows dates within the configured 7, 30 or 90 day period. It starts from the results received after upgrade, without backfilling. Corrections for the same date replace earlier values. The strip runs oldest to newest. Expand it for dated results and counts, newest first. Historical values are separate from live availability.

### Explore conditions

Choose **Discover → Whole coast**, then **Wind**, **Swell**, **Sea °C** or **UV**. Arrows point in the direction of travel. Tap a forecast in the scrollable row to centre it. Values belong to forecast favourites only. **Pins** returns to the directory. The notices layer works in Cape Town. Toilets start hidden on forecast overlays unless explicitly enabled. A coral dot on a forecast pin indicates a notice for that same beach. Nearby notices have separate pins. Dashed lines connect shifted pins to their locations. On wide screens, full-screen mode puts readings and beach details beside the map. Select **Full screen**, then **Exit** or Escape to return.

![Wind forecasts across Cape Town](map-conditions.png)

### Personal watersports equipment

In kitesurfing or windsurfing filters, expand **My equipment**. Record up to four names and your own minimum and maximum sustained winds in knots. Clear a name to remove that entry and save. These ranges are personal notes for the selected hour and do not change scores. Check gust spread and local requirements. The best window counts down to its start or end. Under **Live**, a configured HA wind sensor also shows its difference from the current model if its units are recognised.

### Today

**Wind & water** uses a north-up compass. The turquoise and gold markers show where wind and swell come from. The lilac marker shows where the current is heading. The dashed line represents the estimated shoreline. Without a seaward bearing the card leaves the angle unverified. See the [Open-Meteo marine variable definitions](https://open-meteo.com/en/docs/marine-weather-api#hourly_parameter_definition).

Use **Favourite forecasts** to switch between wind, sea temperature, swell and UV. Tap or drag across the chart, or use the slider and arrow keys, to compare values at the same hour. The scale is shared across all favourites for that metric. Identical lines can overlap. Select a beach below the chart to open it.

The City sample’s age counts calendar days in South Africa. Samples older than seven days get an amber age label as a visual reminder. This is a display convention. A Green classification describes the dated result only.

Pick a forecast favourite or tap a comparison row. In the full card, the arrows beside the picker cycle through your saved favourites. The illustrated scene reflects the coast, local daylight and forecast conditions. Open **Live** for webcam links.

The four trend lines start at the current forecast hour and span the next 12 hours. Each line has its own scale and appears only with a complete set of hourly values. Tap the tide tile to open the day of the next estimated high or low, including tomorrow when the turn falls after midnight. Tap swell, wind or UV to open today's hourly outlook.

The live card uses your device clock to show South African time (SAST), even when you travel. The tide countdown updates every minute. As each estimated turn passes, the tile switches to the next available high or low. The scene uses the selected beach’s forecast sunrise and sunset. If you leave the tab in the background, the clock catches up when you return.

These display updates use the data already on your device. They make no extra requests to Home Assistant or the providers. Model readings still follow your configured refresh intervals. If the clock looks wrong, check that your device time is accurate. The offline demo keeps its fixed sample times.

 Wind and swell directions indicate where they come from. Swell period is measured in seconds. The combined significant wave height can differ from swell height and from waves breaking on the sand.

The sample badge shows the City's classification on the printed sample date. The annual label summarises a different period. Tap the sample to see the City record, including sampling history. Beach-specific notices link to the [City's alert board](https://beachalerts.capetown.gov.za/alerts-dashboard/). Review the full board for wider notices. A blank notice area cannot guarantee the absence of hazards.

### Beach Finder

Tap the magnifying glass by the beach name and choose **Beach Finder**. Set the activity, day and hours in SAST, then choose a province or town and any facilities you need. The optional radius uses straight-line kilometres from home. A blank or zero value allows all distances.

Tap **Find beaches** to check loaded forecasts and request up to five new ones. Only checked forecasts are ranked. The results show how many beaches matched your search and how many forecasts were checked. Choose **Review session** to see a suggestion. To check more beaches, narrow the search or run it again. [Read how the ranking works](ACTIVITIES.md#beach-finder).

### Activities

Choose any beach in **Activities** or open **Activities** from its guide, map or comparison. Each beach has 13 illustrated activities with tips and packing lists. These examples cannot confirm whether an activity is permitted or suitable at a beach.

Open the magnifying glass beside the beach name to search by town, filter by province or compare up to three beaches. To see hourly scores and session times, choose a forecast favourite or select **Load forecast**. Temporary forecasts expire automatically and clear when the card reloads. For ongoing updates, add a shared favourite. An administrator can select **Add to forecast favourites → Add beach**. If all 16 slots are full, edit the list in **Settings → Devices & services → Beach Watch ZA → Configure**. Browsing and personal saves leave the list unchanged.

Choose an activity and select a day. After sunset, the planner starts on tomorrow. The large reading is for the **hour printed above the beach name**. It opens on the first hour of the strongest matching window, or the current hour or noon if none match. Tap an hour in the **Day timeline** or drag the hour slider. Swipe to see more hours. **Top fit** jumps to the highest scoring hour. Open **Why this rating?** to see the factors for the selected activity. The window summary below is for the full day and stays put while you explore.

![A kitesurfing forecast with the selected hour and day timeline](timeline-180.png)

Choose **Play day** to watch the forecast from midnight. Tap the speed button for 0.5×, 1×, 2× or 4× playback. Pause and drag the slider to inspect an hour. **Beach Cinema** opens the scenery and weather without the activity figure. **Now** returns to the current hour. Reduced motion disables automatic playback.

**Compare activities** ranks the same hour at the same beach and explains the result for each activity. **Full screen** expands the illustration. **What to pack** lists equipment suggestions for the selected hour. [Read about scoring, motion settings and 17 companion cards](ACTIVITIES.md).

- **Kitesurfing and windsurfing** show sustained wind and gusts in knots regardless of the Today unit. The orange dot is the wind source. The arrow shows where it blows. The teal half faces out to sea and the sand line approximates the shore. Spread is the difference between gust and sustained wind. Confirm actual conditions on site. The filter excludes unverified angles, offshore components and direct onshore winds. Candidates include Big Bay, Tableview, Melkbosstrand, Wilderness Main Beach, Hartenbos, Langebaan, Umdloti North and Kings Beach in Gqeberha. Northern Cape sites show forecasts without a verified wind sport area. No pin represents a launch site.
- **Surfing, swimming, stand-up paddling, kayaking and snorkelling** use separate limits. Check swell and locally generated wind waves separately. Visibility is atmospheric. The current estimate is for the offshore grid and cannot detect rip currents. Swimming uses dated lifeguard schedules where available. Always confirm the flags and actual staffing.
- **Fishing, beach running and dog walking** include tide information. Dog walking needs a known zone and hours. Verify signs, leash rules, permits and local restrictions.
- **Family outings, photography and whale watching** are shore activities. Compare the air temperature, light near sunrise and sunset, cloud cover and visibility. The moon estimate is approximate. Wildlife sightings are never guaranteed.

**Filters** saves preferences separately for each activity, HA user and browser. Try a preset, adjust sustained wind, gusts, swell, period, sea temperature, rain or tide, then choose days, hours, minimum duration and facilities. Presets are editable examples. Zero disables the radius filter, otherwise distance is measured in a straight line from the HA home location. **Reset** restores defaults for the selected activity. Opening activity and optional wind sensor are in the visual card editor. A sensor appears under **Live** and does not change the ranking or trigger extra polls.

Choose **Fishing** to see the estimated turns still ahead on the chosen date. Each row shows wind and swell for that hour and whether the turn lies inside a matching window. Select the row to inspect the hour.

### Forecast

The **24-hour tide** chart follows the current SAST hour, starting six hours earlier and ending eighteen hours later. Gold marks the local clock and a dashed vertical line marks the hour you select. Tap the plot or move the slider. The previous and next turn include their dates for overnight sessions. When all hourly heights are available, the range is the difference between the highest and lowest on the plot.

The moon label estimates phase and illumination for the local date. Spring and neap tendencies are broad lunar context only. Local range and turn estimates come from the marine forecast. The lunar estimate does not adjust them.

Select any of the seven days. The gold indicator marks today's forecast hour. Outlined dots mark estimated high and low tides. The next turn is highlighted below the graph. Scroll the hourly table sideways to see more readings while keeping the time visible. High and low times are derived from the sea-level curve and rounded to ten minutes. Positive and negative heights use mean sea level as their reference. The actual local waterline can be different. Use official tide tables for activities dependent on water depth or access.

Scroll the hourly list vertically or sideways on small displays. The distance above the table is from the beach reference point to the returned marine grid point. Two nearby beaches can share data. Tidal pools do not have separate temperature forecasts.

### My Plans

Open **For you** or choose **Where should I go?** on Today. **Choose activities** saves your selection for this user in the current browser. Each suggestion covers the minimum duration for that activity. Enter travel minutes to see departure and estimated return times in SAST. Use **Plan trip** to review the suggested interval or **Show full day** to see other times. [How the shortlist works](ACTIVITIES.md#how-for-you-ranks-beaches)

**For you → Set prep time** lets you add time to get ready before leaving. When saving a trip, enter **Prep minutes** and select **Get ready** for a phone reminder before departure. **Time to leave** is a separate option. Choose **Use journal ratings** in the planner to let past visits influence close matches. Both settings are optional. **Plan B** opens an alternative beach or session. **For you → Weekend** shows a plan and packing list for each remaining weekend day when a session qualifies. [How Beach Concierge works](ACTIVITIES.md#personal-beach-concierge)

**Family weekend** checks Saturday and Sunday for toilets, parking and published guard hours. The preset uses air temperatures of 18–32 °C, sea temperatures of at least 15 °C and wind up to 12 kt. Stricter activity limits still apply. Check local notices, flags and staffing before entering the water.

Choose **Best beach today**, select your activity and switch between **Today** and **Tomorrow**. Open **Travel time** to save a travel allowance in minutes for a beach. The planner excludes time before you can arrive. If the first matching window starts at 18:00 and your trip takes 25 minutes, the suggested departure is 17:35 SAST. There is no live traffic estimate.

The displayed fit score reflects your activity and forecast preferences. To sort the results, the planner subtracts one point per 5 km of straight-line distance from Home Assistant, up to 20 points. With no home coordinates it uses fit alone. Choose **Plan trip** to review the matching hours before saving a trip.

Starting **Best beach today** from the national map keeps your map selection. Choose **Map filters ×** to return to the full forecast list. Only shared forecast favourites are ranked.

Open **Weekend** to compare Saturday and Sunday for the current activity. The top matching beach on each day is highlighted. Tap a row to see the matching hours or why your filters exclude that beach. On Sunday, Saturday is marked past. A missing forecast stays unavailable.

**Regional information** — Open **Guide** for local sources and nearby mapped toilets. For eThekwini, the municipal water results open in your browser. Check the sample date and exact beach there. KZN cameras open their hosts in **Live**. Northern Cape and park locations are approximate reference points. Confirm access locally before travelling.

**Session planner** compares all forecast favourites for the active day and activity. Tap a result for its hourly detail. Results show continuous daylight windows in SAST, starting no earlier than the latest card snapshot. A score out of 100 measures preference fit. Different activities weigh wind, gusts, waves, light and weather differently. Missing required forecasts and thunderstorm hours are excluded. Unavailable City notices pause City-linked scores. A matching notice normally pauses all scores at that beach. A recognised water advisory or the Table View wreck marker can leave running, dog walking and photography scores available. Review the original notice before going. Water activities also need a green City sample there, which may be old. Results outside Cape Town use weather and marine data only. Confirm local notices, water quality, flags and access independently.

**Quick comparison** retains the Cape Town one-hour ranking.

Choose **Light wind**, **Warm water** or **Breezy**. Tap **Tomorrow** to plan ahead. After sunset the view starts on tomorrow. Set the opening preference, maximum wind (default 35 km/h) and minimum sea temperature (default 10°C) in the visual card editor. These limits affect this card's ranking only. Switching modes on the dashboard is temporary.

Each row shows the closest daylight forecast hour for one favourite. Tap a ranked row to open its hourly table. Breezy favours wind near 25 km/h. Light wind favours calmer conditions and Warm water gives sea temperature extra weight. Lower rain probability, swell and UV help in all modes. Storm codes, missing inputs and hours outside your limits are skipped. A matching City notice, an unmapped notice, unavailable notices or a missing or non-green City sample can remove a beach from the ranking. Tap an excluded row to check its guide.

**Why does a beach say “Review City notice”?** A notice for Strand Pipe Surfing appears under Strand Beach and pauses its activity scores. Big Bay can still show a score when its own conditions allow. If the City leaves a location unclear, scores stay on hold across City-linked beaches. Open the [City alerts page](https://beachalerts.capetown.gov.za/alerts-dashboard/) for the affected area and current instructions. [See how monitoring points map to beaches](SOURCES.md).

A good forecast match cannot confirm water quality, lifeguard presence or swimming safety. Review local guidance, especially if your chosen time falls outside the roster.

![Example of the forecast picker](best.png)

### Discover

Choose **South Africa · National map** to browse all four coastal provinces. Tap a numbered group, search by name or choose a province. Open **Filters** and select everything you need. **Family** selects toilets, parking and lifeguard information. Select **Gallery** to browse the matching illustrations. With the Family filters active, beaches with access notes appear first. Tap any picture for its guide. **Clear filters** resets the list. Select **All coasts** and **Gallery** to see all 221 illustrated beaches.

**Save for me** in the map or guide adds the beach to your Home Assistant account. Select **♥ Mine** on the national map or in the ranking to show your list. Tap **♥ Saved** to remove a beach. The **★ Forecasts** filter shows the shared list. Saving privately does not add forecasts or change the shared list.

Select **Compare** and choose up to three beaches. On a narrow screen, swipe across the cards to see each beach. Check facilities and distance, then choose **Load forecast** for a beach outside your favourites to compare weather and matching windows. Remove a card to make space for another beach.

**View artwork** opens the illustration without text over the beach. Use the arrow buttons or keyboard arrows to browse. Choose **Whole panorama** to see both edges, **Fit screen** to fill the viewer or **Beach guide** to see details of the pictured beach. Regional scenes have no single beach guide. The map button beneath the zoom controls clears the filters.

Choose **★ Favourite** to add a beach to shared forecasts as an administrator. For a missing beach choose **+ Add beach**, tap near the coast to snap to the shoreline or enter coordinates, then give the beach a name. You can also use **Configure** and enter one beach per line, for example `My beach, -33.82731, 18.47976`. A custom pin must be within 2 km of the simplified mainland coast. Confirm that the pin is on a real beach with appropriate access. Everyone using the integration can see the saved name and location. Open-Meteo receives the coordinates. Custom pins have regional art and no automatic municipal or facility matches.

**Beach** opens at the selected coastal reference point. Pick another beach above the map to move there without changing layers. Drag to pan, use **+** or **−** to zoom and tap the location button to return to the selected beach. **Whole coast** shows the entire directory region. Tap a numbered group to zoom closer and choose from the locations below the map.

**Google Maps · Satellite** opens a close-up centred on the selected position. **Open pin** opens a coordinate marker. Both links work for beaches and toilets. Use the toilet list to focus the map on a named facility, or use **Pin** to go directly to its coordinates. Distances are straight-line estimates. Sampling points can be offshore. Never use a sample pin as an entrance or a driving destination.

Outside Cape Town choose **Whole coast** for the shaded relief map. **Favourites** shows your forecast beaches. Turn on **All sites** for all sites in that region, including beaches without a forecast. The selected beach stays visible even when both filters are off. **Toilets** starts off in the regional overview and can be switched independently. Once changed, its setting follows you between zoom levels. The count separates beaches from toilets.

Swipe the strip below the map to browse visible beaches from west to east. Forecast favourites show sea temperature and wind. Choose a beach to open the street view, or tap a group of pins and pick a specific location. Zoom in to pan. Use the centre button to return to the selected beach.

Toilet locations there come from OpenStreetMap and may have restricted access. In Cape Town, favourites, notices and toilets start on. Toggle the other layers independently. The selected beach remains a reference point even with layers off. Coral marks City notices. The count shows visible locations including those inside groups. Blue Flag includes pilots. Spotters and wheelchairs indicate area programmes. Roads and shoreline are simplified local reference data. Confirm access and routes on site.

![Beach close-up with local street detail and Google Maps links](atlas.png)

### Guide and SOS

**Plan your visit** includes dog access, nearby tidal pools and facility information. **Unknown** means no reliable listing was found. **Mapped parking** opens directions to the listed car park. **Approach** links to a published road where available. Check local signs, public access and fees. [Sources and limitations](SOURCES.md#arrival-directions)

**Beach patrol** shows published 2026/27 area hours and exceptions, including patrol-only areas. Tap the roster for updates. Tap **Shark Spotters** to expand the flag guide, area schedule and official update links. The app cannot see the current flag, spotter, net or lifeguard status. Follow signs, sirens and staff on site. A green sample badge is a water test, unrelated to flags.

**Plan your visit** distinguishes full Blue Flag awards from pilot sites. A distance opens a mapped location. A description such as **Main beach** opens a published listing when coordinates are unavailable. Maps and activities that require an exact toilet pin still use mapped records only. **Access information** includes partial access, boardwalks or accessible toilets. **Beach wheelchair** specifically identifies a listed programme. Distances are straight lines to mapped facilities. **Unknown** indicates a gap in the records. Expand **Sources and review dates** to check the listings. A review date records when a published source was checked. Older sources may have no recorded date. A lifeguard station is a mapped structure and a local link may only cover the municipality. Check duty flags at the beach. [Browse coverage by beach](COVERAGE.md). Use the dog-zone chart to check boundaries, dates and leash requirements. Parking opens a nearby search. Where a beach wheelchair is listed, ask lifeguards about availability and assistance. Missing coverage means the guide could not confirm a detail.


The selector groups the rest of the directory by region. In **Activities**, switching beaches keeps the activity view open. Choose **Load forecast** for a temporary forecast, or add a shared favourite through **Configure** for automatic updates and sensors.

Tap **Discover** to see the sampling location inside the card. This point can be in the water. Toilet links open individual facility positions on Google Maps. Cape Town guides show up to three City facilities within 1.2 km. Distances are straight lines. Entrances, walking paths, charges, accessibility and opening hours can vary. Follow the City links for updated local information.

**SOS** opens national contacts and includes City contacts for Cape Town only. Selecting a number hands it to your device's phone handler. The card does not dial automatically or transmit your location. Give responders your actual location, nearest landmark and any rescue buoy identifier. Check the [NSRI](https://www.nsri.org.za/rescue/) and [City](https://www.capetown.gov.za/general/contact-us/) for emergency details.

### Live

The selected coastline appears first. The camera links open independent host pages, including both Muizenberg views. Some show still images, older footage or a wider area. Check the timestamp. If a camera moves, open the [original directory](https://secretcapetown.co.za/cape-town-webcams/).

![Webcam directory preview](cams.png)

## Phone alerts

Under **Daily outlook**, enable the daily briefing and **Separate weekend briefing time** to choose a different Saturday and Sunday delivery time in SAST. **Group notifications by beach** depends on Companion App support. **Significant changes only** skips routine session openings, rising and falling tide changes, new samples and improvement messages. Scheduled reminders, thresholds, declines and notices still follow your configured rules and quiet hours.

Enable both dashboard links and action buttons to open a saved trip, review alternatives or manage alerts from a supported phone. Review the suggested changes in the dashboard before rescheduling.

1. Open the bell beside the source counter. Use the same Home Assistant account as your Companion App. Check notification permission on your phone.
2. Pick your phone. **Test** requests a single test message without saving changes. Wait one minute between tests.
3. Choose **Save alerts** with no events selected to store only the phone. To subscribe, choose at least one favourite and the events, reminders or briefings you want. Each user manages one phone and their own selection across all cards. To stop messages choose **Turn off**. Review your choices after editing favourites.
4. The first reading establishes a baseline. Alerts arrive on changes while Home Assistant runs. The integration does not send a catch-up summary. The offline demo never sends messages.

The shark filter matches “shark” or “sharks” in new City notice titles linked to the beach. Selecting both notice options produces one push per beach per update. This cannot detect every incident. It does not subscribe to a live Shark Spotters service. City notices refresh every 30 minutes by default and may be published late. Use official warnings at the beach.

Favourites outside Cape Town support wind, swell, UV and tide changes. City events apply only to Cape Town. Personal activity filters affect the dashboard only.

### Notification centre

Open the bell and expand **Notification centre**. It shows the saved selection and up to 30 recent automatic attempts for your HA user, including SAST time, registration code and status. **Submitted** means Home Assistant accepted the request. Receipt on a specific handset cannot be confirmed here. The log updates with normal dashboard refreshes. Tests and quiet-hour skips are excluded. Turning off alerts clears this history.

Add a nickname to the selected phone and save. The registration code stays visible. On supported routes, enable **Open this dashboard when tapping alerts** on the dashboard you want to use. A single-beach alert opens that favourite. Summaries open the saved view. Save again if you move the dashboard. The option stays unavailable if the phone cannot accept a targeted tap action.

All new subscriptions are optional. After selecting **Friday weekend outlook** or **Tomorrow scores at least 5 points higher**, choose at least one activity under **Activities for alerts and briefing**. Existing subscriptions stay unchanged until you save.

| Option | What to expect |
| --- | --- |
| Friday weekend outlook | A Friday summary at your chosen time with Saturday and Sunday matches across the watched favourites. |
| Tomorrow comparison | A message at the selected time if tomorrow's best match for an activity beats today's by at least five points. Both full days must have a match. |
| Session decline | With session alerts enabled, warns once before the start if the original interval still matches but loses at least ten points. Enable the separate follow-up to cover windows that stop matching. |
| City sample improves or worsens | Compares successive rated results, including same-day corrections. Unrated samples do not count. Selecting new samples as well produces one message for the change. |
| City notice no longer listed | A previously linked title disappeared after a successful refresh. A renamed notice may appear as a removal and a new title. This does not establish that the issue is resolved. |

### When phones share a name

Known registration dates appear newest first. Older entries with missing or placeholder timestamps appear last with **Date unavailable**. Use the model and **Added** date to narrow your choices. The six-character code distinguishes entries even if the device name and model are identical. When names match, choose a registration explicitly. A saved selection stays tied to that registration across dashboard reloads.

1. Select a phone and press **Test**. Look for the matching code in the notification title on your intended phone.
2. If you see the code, select your beaches and events and choose **Save alerts**. A test alone never subscribes you.
3. If the test does not appear, check notification permissions and open the Companion App. If necessary, wait one minute and try the next registration. **Test submitted** means Home Assistant accepted the request. Only the receiving phone confirms delivery.

<p align="center"><img width="390" src="phone-alerts.png" alt="Example registrations with matching names and individual test codes"></p>

**Unavailable registrations** lists phones that lack an unambiguous, usable destination. Check the Mobile App integration and the phone’s notification entity in Home Assistant. Refresh the dashboard after changes. If Home Assistant exposes only a shared name and cannot address the registration directly, give the active phone a distinct device name in the Companion App and restart Home Assistant. Review existing automations that refer to the old notification action. See the [Companion App notification guide](https://companion.home-assistant.io/docs/notifications/notifications-basic/).

Only enabled registrations belonging to the signed-in user are shown. Beach Watch uses the device notification entity where available, a unique named action or a single loaded Mobile App registration. Duplicate names never use a shared action. If the saved phone becomes unavailable, alerts won't switch to another phone. Select and save a replacement or turn off the subscription. Delivery credentials stay in Home Assistant.

### Personalise your alerts

Set up **Activities → Filters** first. For example, save your kitesurfing preferences, open the bell, pick your phone and **Big Bay**, then enable **Alert before matching sessions**. Expand **Activities for alerts and briefing**, select **Kitesurfing**, set the lead time and tap **Save alerts**. These settings run in Home Assistant with the browser closed.

| Option | Behaviour |
| --- | --- |
| Daily outlook | Choose a South African delivery time. Get the strongest remaining daylight window per selected activity, current model conditions including UV and wind, upcoming turns and available City notices and sample ages for watched favourites. Leave activities empty for conditions only. Long summaries may arrive in parts. |
| Activity windows | Choose one or more of the 13 profiles. Receive a message 0–180 minutes before a matching continuous window starts. Wind and gusts in session notifications use knots. Forecast fit is personal and gives no clearance to enter the water. |
| Follow up | After a window alert, get one update if the original interval stops matching before it finishes. A change to part of the interval can trigger it. |
| Tide reminders | Pick high, low or both and set a lead of 0–180 minutes. These use the estimated turn time, which can move as forecasts change. The standard rising and falling events remain separate. |
| Custom thresholds | Set wind in km/h, swell in metres or UV. The first available reading sets a baseline. A later rise from below to at or above your limit sends an alert. A filled limit takes priority over the matching standard phone alert. Clear it to restore the checked standard event. Home Assistant device triggers keep their original thresholds. |
| Quiet hours | Set start and end in SAST, including across midnight. All automatic Beach Watch messages in this period are skipped. Test messages still work. |

Home Assistant stores a copy of the filters for newly selected activities with your user’s alert settings. Changing a browser filter alone leaves those alerts unchanged. To update them, open the bell on the device with your preferred filters, tick **Replace saved filters with this device’s preferences** and save. This replaces all selected profiles with the settings on that device, including defaults for any you have never edited there.

Home Assistant checks the cached forecasts each minute. A scheduled notification requires Home Assistant to be running and the Companion App service to be available at the due time. Missed sends are not replayed. Duplicate tracking is local to each user. **Turn off** clears that user’s subscription and delivery history. For changes to favourite beaches or phones, recheck the bell.

## Automations

For the eight household sensors, enable **My Beaches → Household sharing → Enable household sensors** and share specific profiles or trips with household automations. The overview device shows the recommended beach, session, departure and remaining minutes from the best shared profile, plus the next shared trip’s readiness, score change and alternative. The Weekend outlook sensor shows the best matching shared weekend session in the next seven days. Shared sensor values can be recorded in Home Assistant history.

**Trip calendar.** Choose **My Beaches → Household sharing → Share trips with calendar**. Only trips with household sharing enabled appear in the read-only **Beach Watch ZA trips** calendar. People with calendar access can see the beach, activity and times. Private notes stay in your journal. Allow a minute for updates. Choose **Disable trip calendar** to stop sharing.

**Voice.** Enable **Install visual automation blueprints** in the integration options. Create an automation from **Beach Watch ZA · Ask Assist** and select the Recommended beach, Best activity window and Weekend outlook sensors. Save it, then ask “What is my beach briefing?” or “What is my weekend beach outlook?” These answers require household sensors and a shared activity profile.

**Device automations**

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
| City sample rating improves or worsens | A rated result changes on the same or a later sample date |
| City notice no longer listed | A previously linked title is missing from a successful board refresh |
| New City coastal notice | A newly seen title is linked to the beach |
| Shark-related City notice | A new linked title mentions shark or sharks |
| A saved activity window becomes available | A matching session becomes available today after there was no match |
| Wind enters or leaves my saved range | Sustained wind crosses either boundary in the saved beach profile |
| This beach becomes the highest-ranked match | It moves into first place, including a tie, across favourites using that profile |
| A planned trip reaches departure time | The saved trip reaches its start time minus travel minutes |
| A three-hour activity window becomes available | A saved rule changes from no qualifying three-hour window to at least one |
| A preferred activity window starts in 30 minutes | A matching session starts in half an hour |
| A shared session starts within an hour | An explicitly shared profile has a matching window beginning in the next 60 minutes. Requires household sensors |
| Shared trip readiness changes | A shared trip changes between Ready, Packing, Review or Unavailable. Requires household sensors |
| A trip forecast changes materially | The shared trip crosses a [forecast shift threshold](REVIEW-1.1.md) before the session |
| A trip improves or deteriorates by 10 points | Two triggers compare the current fit with the booking score |
| A different favourite fits the trip better | Another beach scores at least five points more for the original interval |
| A personal gust or swell limit is exceeded | The combined reading changes from within both limits to over either limit |
| A forecast source becomes stale or recovers | Two triggers for failure or a missed interval plus ten minutes, and recovery |
| A planned trip stops matching | The original interval fails its saved filters |
| Forecast stability deteriorates | The combined category worsens after a baseline comparison |

For personal triggers, explicitly enable household automations in **Beach preferences** for sessions, wind and ranking, or on the individual trip for departure and loss. Shared events identify the beach and event type. Any opted-in household member can cause them. The stability trigger uses shared model data and needs no private profile.

The first valid reading establishes a baseline. Reloading does not replay past events. The device trigger for a notice depends on the City linking the beach. For custom thresholds, choose a numeric state trigger on a sensor. The **Next high estimate** and **Next low estimate** timestamp sensors are available for time triggers.

## Maintenance

Tap the source counter in the header for last successful readings, intervals and request counts since startup. **Online** indicates a successful feed. For the selected beach, weather and marine entries show time since retrieval, missing fields for the current hour and distance to the returned forecast grid point. Retrieval time is separate from the forecast model’s production time and from the date of a City sample. A dash means a value is missing. Failed feeds are unavailable, and rate limiting pauses the affected host. The ten-minute internal time update uses cached data.

If the card is missing after installation, check that the integration is configured, refresh Chrome with **Ctrl+Shift+R** or reload the Companion App frontend. No manual dashboard resource is required. Ensure your user can read the **Online feeds** sensor. For recurring issues, check **Settings → System → Logs** for the integration name.

Update via HACS, restart Core and reload the browser. To remove the integration, switch off phone alerts, remove its dashboard cards and automations first, delete the configuration entry, then remove the package in HACS and restart Core.
