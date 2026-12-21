# Beach Watch ZA 2.3.0 · Activities and dashboard cards

Open **Activities** and choose any beach and activity. You can also open Activities from the beach guide or map. All 221 directory beaches include the 13 illustrated activities, tips and packing lists. These are general examples. Check access and local rules before you go.

## Find a beach

Use the magnifying glass beside the beach name to open **Browse beaches**. Search by beach or town, choose a province or switch between **Nearest**, **Saved**, **Recent** and **Forecasts**. Nearest uses straight-line distance from the Home Assistant home location. Recent keeps up to ten beaches locally for your user in this browser. An explicit starting beach or activity in the card configuration takes priority.

Choose **+ Compare** on up to three tiles. You can change the search between selections. Tap **Compare** above the results to see the selected beaches together. The activity filter uses today’s matching windows among loaded forecasts. A beach without a match may lack data. It does not imply an access restriction.

**Load forecast** requests the selected beach’s weather and marine forecast from Open-Meteo through Home Assistant. The card keeps up to 12 temporary forecasts until the earlier of the weather and marine cache expiries. Close and reload the dashboard to clear these temporary views. No new sensors, scheduled updates or alerts are created. The offline demo uses fictional readings copied from a sample beach.

For automatic updates, trips, sensors and alerts, an administrator can select **Add to forecast favourites** and confirm **Add beach**. If all 16 slots are full, change the list in **Beach Watch ZA → Configure**.

### Beach Finder

Open **Browse beaches → Beach Finder** or **My Plans → For you → Beach Finder**. Choose an activity, date and time range in South African time. A blank or zero radius searches every distance. Other distances are straight-line kilometres from Home Assistant. Select any combination of facilities. Access information can include restrictions. Guard information cannot confirm who is on duty.

**Find beaches** applies those filters to the directory. It checks matching favourites and temporary forecasts, then requests up to five additional beaches, alternating between matching districts. Check the counts above the results. Repeat the search to check more candidates, or narrow it by town or province. Only forecasts currently loaded are ranked. Temporary lookups use the same cache and limits as **Load forecast**.

The three suggestions use your minimum session length and activity limits. Preparation and travel allowances restrict the time available. Ranking accounts for travel time or distance and optional journal ratings. A missing drive time is labelled **Travel unset**. Review a session to open that exact interval in Activities. Saving a monitored trip requires a shared favourite.

## Explore a day

With a forecast loaded, choose a day and drag the hour slider or tap a column on the **Day timeline**. Swipe the hours sideways on a phone. **Top fit** selects the strongest matching hour. The highlighted window meets the minimum duration for your activity. The tide arrows show the modelled direction of change and a dash means the rating or reading is unavailable. **Why this rating?** shows the reasons and relevant local information.

Surfing takes the angle of incoming swell relative to the estimated sea-facing direction into account when both bearings are available. Fishing considers proximity to sunrise or sunset alongside swell and tide. Both adjustments apply to the dashboard and saved profiles.

Select **Play day** to run from midnight to 23:00. Pause to inspect an hour or tap the speed control to cycle through 1×, 2×, 4× and 0.5×. **Beach Cinema** opens the selected day's scenery without an activity figure. You can rotate favourites, scrub to an hour, return to **Now** or use **Full screen**. Controls fade in wide views and return on touch, pointer movement or keyboard focus. Playback stops with reduced motion and pauses outside the viewport.

The illustration follows the hourly SAST forecast. **Full screen** keeps the selected beach, hour, wind and activity readings visible. Close it to continue planning at the last hour you viewed.

The canvas shows an illustration over your beach panorama or local photo. Weather and sea conditions influence its motion. In forecast scenes, activity figures disappear at night, in thunderstorms or when key weather inputs are missing. The drawings never indicate a real participant, whale sighting, swimming clearance or permitted launch zone. Always check local signs, closures and conditions.

## How For you ranks beaches

1. Open **My Plans → For you** and pick one or more activities. The planner checks shared forecast beaches. **My saved beaches** limits results to your personal saves that also have a forecast.
2. For each activity, the planner finds continuous daylight intervals that meet your limits after travel. It compares intervals of your minimum duration using the average fit of the hourly forecasts they touch. Only scores of 50 or more qualify.
3. Each beach gets one entry. The planner subtracts one ranking point per five minutes of one-way travel, up to 30 points. With no travel time set, it uses one point per five kilometres from home when available. The displayed fit percentage stays unchanged.
4. The top three beaches appear with your suggested times in SAST. Leave and return estimates use the same travel time each way. **Plan trip** checks the chosen interval against the current forecast before booking.

**Family weekend** applies the family outing profile and checks published guard hours, toilets, parking, temperature and wind. On Sunday it checks the rest of that day. If no window qualifies, expand the reasons to see which limits ruled out each beach.

## Personal beach concierge

Open **My Plans → For you → Set prep time**. Select extra minutes for getting ready only if they are missing from your travel allowance. The planner checks which sessions you can still reach. The return estimate uses one-way travel only. Prep stays local until you choose a reminder when saving a trip. With a phone configured, set **Prep minutes** and tick **Get ready** for a reminder at that time before departure. Select **Time to leave** separately. Quiet hours apply. Existing trips keep their saved settings.

**Use journal ratings** is off by default. Enabling it lets your previous ratings for the same activity at the same beach influence close decisions. One visit can shift ranking by up to two points, two or more by up to four. The displayed fit and the qualifying limits stay unchanged. Record a visit in **Today → Journal**.

Choose **Plan B** to review a different beach or a separate time at the same beach. **Weekend** compares the best available outing on each remaining weekend day, including a packing list. **Family weekend** adds facility, temperature, wind and published guard requirements. These are planning aids. Check local conditions and staffing on arrival.

The **Beach Day** card opens your next trip. Review packing progress and forecast changes. Replacement sessions keep your activity limits and duration. Suggestions allow for preparation and any travel time you entered. Check missing travel estimates yourself. Tap an option to review the proposed beach and hours. **Save changes** validates the window and replaces the trip. Closing the form keeps the existing plan.

Opt-in morning, preparation and departure messages include the latest fit and starting wind and swell when available. If the interval has stopped matching, review it before leaving. **Steady**, **Moderate change** and **Variable** describe recent model differences over the next 24 hours. They cannot establish forecast accuracy or swimming safety.

## Planning

* **Best activity now** finds the highest current score of at least 50 in a matching window at this beach. It assumes you are already there. Use the trip planner to include travel.
* **Compare activities** shows all 13 for the selected hour. A match must belong to a continuous window long enough for your preferences. The score describes the matching part of the hour. Excellent starts at 85, Good at 70 and Fair at 50. Poor includes failed limits. Unavailable covers missing information and hours that cannot be assessed. Read the reason alongside the score.
* The next countdown uses the earliest match in the seven-day personal forecast. The best window for the selected day can be later. Family search filters apply to their selected window.
* **What to pack** uses the selected hour. In a trip, suggested equipment uses the selected interval and keeps existing entries.

## Display

Dashboard settings offer Auto, High, Balanced, Lite and Off animation quality. Auto is the default. Auto uses Lite when the browser reports data saving, four or fewer logical cores, or at most 4 GB device memory. Artwork quality is separate. Lite artwork caps animation speed as well. Reduce motion and the device motion preference take precedence. The Home Assistant theme remains the default and Midnight remains available.

## Optional dashboard cards

For a single card with **Now**, **Compare**, **Activities**, **Map** and **Trips**, add **Beach Watch ZA · Beach Now** and enable **Beach Day**. Or paste this into a Manual card.

```yaml
type: custom:beach-watch-za-now
quick_switch: true
```

**Open full Beach Watch** expands the planner inside the card. **Back to Beach Day** returns to the panel you last used. The switch is optional on Beach Now, Beach Compare and Beach Departure. Each opens on its own panel.

Open **Today → Card gallery** to preview a card with your current beach and activity. Choose **Copy YAML** and paste into **Edit dashboard → Add card → Manual**. Save each card separately. If your browser blocks clipboard access, select the text in the YAML box and copy it.

<p align="center"><img src="gallery-210.png" width="350" alt="Beach Now in the card gallery with its YAML configuration"></p>

These 17 companion cards use the same frontend resource as the main dashboard. Open a session or review a trip to expand its card. Choose **Collapse** to return.

| Card type | View |
|---|---|
| `custom:beach-watch-za-now` | Beach Now shows current conditions and the next match for your interests |
| `custom:beach-watch-za-compare` | Beach Compare lets you choose an activity and up to three forecast favourites |
| `custom:beach-watch-za-departure` | Beach Departure shows the next trip, travel time, packing progress and a link to Trip mode |
| `custom:beach-watch-za-hero` | Beach Watch Hero with the selected beach, animated conditions and a 12-hour strip |
| `custom:beach-watch-za-briefing` | Beach Briefing with today, weekend and week options |
| `custom:beach-watch-za-weather` | Coastal Weather with six layers and 48 hourly forecasts |
| `custom:beach-watch-za-week` | Beach Week with seven days of activity matches and a group filter |
| `custom:beach-watch-za-finder` | Three activity suggestions from shared favourites and a button to search all beaches |
| `custom:beach-watch-za-day` | Next saved trip, countdown, packing progress and forecast changes |
| `custom:beach-watch-za-cinema` | Animated panorama, full-day playback and optional rotation |
| `custom:beach-watch-za-outlook` | Earliest qualifying session on the first available day, prioritising known travel times |
| `custom:beach-watch-za-concierge` | Today's recommended outing with timing, countdown and a backup when available |
| `custom:beach-watch-za-living` | A SAST clock with local weather and animated coastal conditions |
| `custom:beach-watch-za-activity` | Selected activity at the current hour |
| `custom:beach-watch-za-screensaver` | Favourite beaches in 30-second rotation when motion is enabled |
| `custom:beach-watch-za-best-activity` | Highest current qualifying activity |
| `custom:beach-watch-za-conditions` | Current wind, sea temperature and swell |

Try these three companion cards in a vertical stack.

```yaml
type: vertical-stack
cards:
  - type: custom:beach-watch-za-now
    activity: kite
  - type: custom:beach-watch-za-compare
    activity: run
  - type: custom:beach-watch-za-departure
```

To stack Hero, Briefing, Coastal Weather and Beach Week, add a Manual card and paste this YAML. Change `big-bay` to a configured forecast favourite, or remove `start` to use the default.

```yaml
type: vertical-stack
cards:
  - type: custom:beach-watch-za-hero
    start: big-bay
  - type: custom:beach-watch-za-briefing
    activity: surf
  - type: custom:beach-watch-za-weather
    activity: surf
  - type: custom:beach-watch-za-week
```

The visual editor also accepts `travel_sensor` and `warning_sensor`. Choose a travel sensor reporting minutes for the opening beach and a binary sensor for a local warning. The travel value overrides the saved travel estimate for that beach while a reading from 0 to 240 minutes is available. The warning appears on Today, Beach Watch Hero and Beach Briefing. It does not change the activity score.

```yaml
type: custom:beach-watch-za-finder
activity: surf
```

```yaml
type: custom:beach-watch-za-day
```

```yaml
type: custom:beach-watch-za-cinema
start: big-bay
rotate: true
```

```yaml
type: custom:beach-watch-za-concierge
activity: kite
preparation: 15
```

The saved browser preference for extra prep minutes takes priority over the card default. Leave the optional `preparation` value out to default to zero. The card reads the user's chosen activities and travel allowances.

```yaml
type: custom:beach-watch-za-living
start: big-bay
rotate: true
```

Set `rotate` to `true` to change beaches every 30 seconds. Leave it out to keep one beach in view. The scenery, moon phase, wildlife and lights are illustrative.

```yaml
type: custom:beach-watch-za-activity
start: big-bay
activity: kite
```

Choose a configured favourite for `start`. Activity IDs are `kite`, `surf`, `swim`, `sup`, `snorkel`, `fish`, `kayak`, `sail`, `dog`, `family`, `photo`, `run` and `whale`.

Open **Status** in Activities to check frontend and integration versions, temporary lookups, feed freshness and optional automation ideas. No suggested automations run until you set them up.

## Rebuild the demo and HACS package

Run `python -m tools.day_preview` for the five-view Beach Day card and its weather, activity, map, wall display and City notice tours. Run `python -m tools.living_preview` for the 2.3.0 demo. The demo opens on **Desktop**. Choose **Mobile**, **Three new cards** or **Weather map**. **Cinema** opens Beach Cinema, Beach Finder and Beach Day. The sample trip has a simulated change in wind gusts. Try **Review trip & alternatives** or open **Beach Finder** from the menu. The clock scene and planning time can be changed independently. The demo uses fictional visits and readings.

Run `python -m tools.activity_preview` from the repository root for a self-contained tour using 15 representative HD images and fictional conditions. Scene weather overrides in the tour are illustrative. Open planner to use the sample hourly forecast.

Run `python -m tools.package_release` with FFmpeg and its libwebp encoder available. The build keeps the 3240 × 1080 panoramas and compresses the smaller gallery sheets separately. It checks both the download and the total extracted size against the [Marketplace limit](https://github.com/home-assistant/core/blob/2026.12.3/homeassistant/components/marketplace/const.py#L32-L36) of 100 MiB.

Attach both ZIPs from `dist` to the draft release. [HACS](https://www.hacs.xyz/docs/publish/start/) uses `ha_beach_watch_cape_town.zip` with the manifest at the root. The numbered manual ZIP has the same contents inside `custom_components/ha_beach_watch_cape_town/`.
