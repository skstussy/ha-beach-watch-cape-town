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

**Beach Watch ZA v2.5.0** helps you choose a beach, an activity and a time to go in Home Assistant. Explore 221 South African beaches and load a forecast for any of them. Keep up to 16 favourites updated automatically. Personal, non-commercial use requires no API keys or paid plans.

[Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration) · [Watch the walkthrough](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Dashboard.mp4) · [Try Beach Day offline](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Review.html) · [User manual](docs/MANUAL.md)

![Beach Day at Big Bay with conditions, a kitesurfing recommendation and a 48-hour forecast](docs/day-desktop-250.png)

## New in 2.5.0

### Try a different departure time

At Big Bay, the best kitesurfing session starts at 16:00. Can you still make it if you leave later? In **Now → What if?**, change the day, departure time, drive or activity. Beach Day shows your arrival in South African time and the best remaining session that fits your limits. Your saved trip, packing list and reminders stay untouched.

<p align="center"><img src="docs/day-trial-250.png" width="68%" alt="Desktop departure planner showing a 26-minute drive to Big Bay"> <img src="docs/day-mobiletrial-250.png" width="26%" alt="The same departure planner on a phone"></p>

[Watch on desktop](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Dashboard.mp4) · [Watch on mobile](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Mobile.mp4) · [Try the offline demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Review.html)

### Browse beaches and see what changed

- **Beach Explorer** shows HD previews of the beaches configured for regular forecasts. Swipe to compare today’s activity fit, weather and listed facilities. Tap a beach to open its forecast.
- **Beach Concierge** summarises the suggested session, conditions and travel time. Open **Consistent** or **Changing** to see how the same hours compare with the last refresh, including the biggest change for each reading. **Building history** appears after a restart until comparable forecasts arrive.
- **Map** lets you compare up to three beaches. Select a beach, tap **+ Compare**, then repeat. The first beach is the reference. Play the forecast to follow the differences hour by hour.

<p align="center"><img src="docs/day-explore-250.png" width="68%" alt="Beach Explorer with forecasts and facilities across four beaches"> <img src="docs/day-mobileexplorer-250.png" width="26%" alt="Swipeable Beach Explorer on a phone"></p>

In the [demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Review.html), select **Forecast change** to see how stronger gusts affect a saved trip. Open **Trips → Weekend** or **7 days** to look for another session. All screenshots and demos use fictional conditions.

### Five views in one card

| Beach Day view | What to try |
|---|---|
| **Now** | On a phone, tap or swipe up on **Beach details**. Swipe down on the heading to close it. Expand **Beach status** for City notices, water samples and feed updates. **Facilities & access** covers toilets, lifeguards, parking, showers, access, Blue Flag listings, dogs and food. |
| **Compare** | Compare the top pick with the runner-up on fit, travel and wind, or choose up to three beaches yourself. |
| **Activities** | Choose one of 13 activities. Drag or play the 48-hour forecast. Switch between activity fit, air and sea temperatures, wind, swell height and period, estimated tide, rain probability and UV. |
| **Map** | Select a beach thumbnail and play 48 hours of wind, swell, rain, cloud, sea temperature or activity fit. Step an hour at a time or return to **Now**. The daylight strip follows the selected beach. |
| **Trips** | **Save trip** adds a packing list. Check the countdown, expected arrival conditions and how much of the session still matches. |

**Departure reminders** are optional. Save a Companion App phone, then open **Trips → Departure reminders** to enable a reminder 30 minutes before leaving. It uses the saved travel time. After the first reminder, you can request one repeat in 10 minutes if there’s still time before departure. Quiet hours apply.

<details>
<summary>See the forecast changes, phone layout, map and trip planner</summary>

![Beach Concierge shows changes in fit, wind, gusts and air temperature](docs/day-forecast-250.png)
<p align="center"><img src="docs/day-mobile-250.png" width="34%" alt="Beach Day on a phone"> <img src="docs/day-compare-250.png" width="60%" alt="Compare beach sessions and travel times"></p>

![Wind readings at three beaches over the same forecast hour](docs/day-map-250.png)
![Seven days of recommended sessions](docs/day-week-250.png)
![Alternatives for a saved trip affected by a forecast change](docs/day-shift-250.png)

</details>

### Add Beach Day to your dashboard

Choose **Edit dashboard → Add card → Manual** and save this YAML. You can also enable the **Beach Day** switch in the editor for Beach Now, Beach Compare or Beach Departure. The original individual cards remain available.

```yaml
type: custom:beach-watch-za-now
quick_switch: true
```

If you already use `quick_switch: true`, keep the card and refresh the dashboard after restarting Core. Swipe the scene to change beaches. **Open full Beach Watch** expands the planner inside the card. **Back to Beach Day** returns to your last view.

### Turn a tablet into a beach display

Select **Wall** for a full-screen clock with local time in South Africa, air and sea temperatures, wind, swell and rotating activity suggestions when available. The display dims at night and shows your next departure countdown. **Wall settings** lets you choose 10 to 300 seconds per beach. The default is 24 seconds, or 60 in Lite. An [optional presence sensor](docs/MANUAL.md#planning-in-beach-day) pauses the scene when the room is empty. Reduced motion stops automatic rotation. Tap the scene to return.

![Wall display at sunset over Umhlanga Main Beach](docs/day-wall-250.jpg)

[Watch the wall display](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Wall.mp4) · [Explore the animated weather map](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Map.mp4)

### Watch the weather change

Open **Now → Beach life** to choose **Off**, **Wildlife**, **Quiet** or **Busy**. Try Langebaan Main Beach to see walkers, runners and umbrellas. These figures appear on 50 panoramas with clear sand. Look for larger sailboats, dolphin pods, seals, whales and seabirds. The scenes illustrate beach life and cannot tell you how crowded a beach is or whether animals are present.

![Beach life controls and a sailboat at Langebaan](docs/day-sandy-250.png)

Watch sunlight break through clouds as waves roll in, foam recedes and reflections shift on wet sand. All 13 activities have updated movement, from paddle strokes to surf turns. Activity scenes pause at night, during thunderstorms or when essential data is missing.

<p align="center"><img src="docs/day-kite-250.jpg" width="49%" alt="Kitesurfing at Big Bay"> <img src="docs/day-surf-250.jpg" width="49%" alt="Surfing at Muizenberg"></p>

<p align="center"><img src="docs/day-sunrise-250.jpg" width="100%" alt="Sunrise over Big Bay"><br><img src="docs/day-storm-250.jpg" width="49%" alt="A simulated thunderstorm"> <img src="docs/day-moonlight-250.jpg" width="49%" alt="Moonlight across the bay"></p>

[Watch seven scenes](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Cinema.mp4) · [Watch all 13 activities](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Activities.mp4) · [Sunset at Big Bay](docs/day-sunset-250.jpg)

### How a notice affects activity fit

A clearly identified water advisory or the Table View Seli 1 wreck marker notice can leave scores available for beach running, dog walking and photography. The original notice stays visible. Closures and ambiguous warnings still pause scores at affected beaches. An unresolved location pauses scoring across City-linked beaches. Open **Beach status** to review the notice.

Screenshots and demos use fictional readings. Scores measure preference fit. Check local advisories, flags and lifeguard duty on site. [How notices are matched](docs/SOURCES.md) · [City advisories](https://beachalerts.capetown.gov.za/alerts-dashboard/)

## Dashboard and trip planning

### Make Today your own

Choose **Today → Set up Today**. Pick Compact, Standard or Cinematic, then pin up to six beaches and the activities you enjoy. Swipe the pins on a phone. Your layout and pins follow your Home Assistant account. Turn on **Resume** to return to the same beach and tab across devices when the card has no configured opening beach or tab.

**Beach Concierge** sits beside the panorama on desktop and below the hourly forecast on mobile. It uses your pinned activities, suggests a backup and compares current sea temperature and swell with yesterday’s averages when available. To plan together, household members can opt in to sharing their pinned activity lists. Each person’s own forecast limits still apply.

<p align="center"><img src="docs/mobile-210.png" width="305" alt="Mobile dashboard showing the scrollable beach pins, hourly conditions and Beach Concierge"></p>

### Use the individual cards

Open **Today → Card gallery** to try all 17 companion cards. Use **Copy YAML** and paste it into a Manual card, or choose **Edit dashboard → Add card → By card** and search for **Beach Watch ZA**. Updating keeps your existing dashboard layout. Add the cards you want to display.

| Card | What it shows |
|---|---|
| **Beach Now** | An animated beach, current conditions and the next matching session |
| **Beach Compare** | Wind, swell, sea temperature and activity fit for up to three forecast favourites. Change activities in the card |
| **Beach Departure** | Time to leave for your next saved trip, travel estimate and packing progress |

![Beach Now, Beach Compare with running selected, and Beach Departure with three of five items packed](docs/cards-210.png)

**Looking for Beach Concierge?** Search for **Beach Watch ZA · Beach Concierge** in the card picker. [See the gallery and YAML examples](docs/ACTIVITIES.md#optional-dashboard-cards).

### Take your trip with you

Open **Trip mode** on a saved outing. Check the latest fit, estimated tide turns and sunset, tick off equipment and navigate to mapped parking where available. **Save offline copy** downloads a dated HTML snapshot. The copy stays on your device and cannot receive new forecasts or notices. Recheck conditions before leaving.

<p align="center"><img src="docs/trip-210.png" width="320" alt="Trip mode with a departure countdown, tide estimates, directions and a packing checklist"></p>

In **Phone alerts**, choose a separate weekend briefing time, group messages by beach on supported phones or skip routine changes. Enable dashboard links and action buttons to open a trip or review alternatives. [Set up phone alerts](docs/MANUAL.md#phone-alerts).

### Compare forecasts on the map

Choose **Weather map** and select a station for an animated preview. Tap **+ Compare** at up to three favourites, choose a layer and play the next 48 hours. The light follows sunrise and sunset at the selected beach. Colours show sampled forecasts. Rain percentages are model estimates.

<details>
<summary>See sea temperature and three beaches at the same forecast hour</summary>

![Coastal Weather showing sea temperature and the three selected beaches below the map](docs/weather-210.png)

</details>

### Explore the coast

All 13 activities have updated motion, including paddle wakes, surfer turns and splash rings. Beach Cinema adds low sunlight, moving rain and tide-dependent foam. All 221 beach panoramas and eight regional illustrations retain their 3240 × 1080 resolution. The guide adds 25 sourced details across 15 beaches, including access, food, equipment hire and local emergency contacts.

## Plan ahead

Today shows the next 12 hours. **Discover** opens the map, **Activities** compares the 13 activities, **My Plans** holds the planner and trips, and **My Beaches** brings together saved beaches, shared favourites and your journal.

### Plan a day together

Open **Week → Choose activities** and select two activities, such as swimming and a family outing. Beach Week looks for a beach and time that suit both, using the longer minimum duration. The percentage shows the lower fit. Select a result to review and save the first activity. With no filter, expand a day to compare individual activities instead.

<details>
<summary>See a seven-day search for swimming and a family outing</summary>

![Beach Week with Swimming and Family outing selected across seven days](docs/week-200.png)

</details>

### Find a beach and check the guide

Open **Browse beaches → Beach Finder**. Try **Warmest sea**, **Least wind**, **Sunset photos**, **Weekend** or **≤30 min saved**. The travel filter uses saved one-way minutes. Family, dog zone, access and Blue Flag filters use published information where available. Check the specific dog restrictions and signs at your entry point.

Each search reuses loaded forecasts and checks up to five new beaches across matching districts. Narrow the search or run it again to check more beaches. The household’s 16 shared forecast slots stay unchanged. Open **Guide** to see matching activities over the next three days when a forecast is loaded, plus [facilities, directions](#check-facilities-before-you-leave) and personal visit notes.

### Watch and listen in Beach Cinema

Select **Cinema** on Today. Drag the hour slider or choose **Play day** to follow the light and weather. Select **Sound off** to start the optional ocean soundscape and adjust the volume. Audio starts muted and stops when you leave the scene.

![Beach Cinema with an afternoon storm and day playback controls](docs/cinema-210.png)

**Dashboard settings → Animation quality → High** adds WebGL water reflections on supported devices. Canvas handles the waves when WebGL is unavailable. **Beach life** lets you choose wildlife, distant beachgoers or no background figures. Storm fronts, branching lightning and updated motion across all 13 activities use the existing HD artwork.

[Watch the coast change](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Cinema.mp4) · [Watch all 13 activities](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Activities.mp4)

### Connect your Home Assistant devices

The visual editor accepts an optional travel-time sensor in minutes for the opening beach and a local warning binary sensor. **My Beaches → Household sharing** has separate controls for household sensors and the read-only trip calendar. Calendar sharing starts off and includes only trips marked for household automations.

The optional **Ask Assist** blueprint can answer “What is my beach briefing?” and “What is my weekend beach outlook?” using shared sensors. [Set up the calendar, Assist and automations](docs/MANUAL.md#automations).

## Beach browser and hourly forecasts

### Compare beaches without changing your favourites

Tap the magnifying glass beside the beach name. Search by town or beach, choose a province or open **Nearest**, **Saved** or **Recent**. Select **+ Compare** on up to three beaches, then tap **Compare**. Your selections stay in place while you search.

![Beach browser comparing Big Bay, Camps Bay Beach and Margate Main Beach, with Load forecast available for Margate](docs/browser-180.png)

In this example, Big Bay and Camps Bay already have forecasts. Tap **Load forecast** on Margate to check its weather, swell and activity windows. The activity filter checks today’s matches among beaches with loaded forecasts.

- **On demand** keeps up to 12 temporary forecasts in the open card. Browsing alone makes no forecast requests.
- **Shared favourites** update automatically and support sensors, trips and alerts. Loading Margate once leaves all 16 slots untouched.
- **Save for me** keeps a beach on your personal list across devices.

### Find the best hour for your activity

In **Activities**, choose a day and tap an hour on the **Day timeline**. Swipe sideways on a phone. The scene and readings follow the selected hour. In this sample, kitesurfing at Big Bay scores **89% at 16:00**. Tap **Top fit** to jump to **17:00**, when the wind drops to 18 knots and the score reaches **90%**.

![Big Bay kitesurfing at 16:00 with hourly sky, wind, swell, tide direction and activity fit](docs/timeline-180.png)

Open **Why this rating?** to see what influenced the score. Surfing accounts for swell direction relative to the coast when available. Fishing gives extra weight to hours near dawn and dusk. Scores measure how conditions match your preferences. Check signs, flags and local restrictions before heading out.

### See the next outing on your dashboard

Choose **Add card** and search for **Beach Watch ZA**. The **Beach Outlook** card shows the next qualifying session, giving priority to beaches with a known travel time. Tap the scene for the hourly forecast. **Beach Concierge** shows today’s recommendation and a backup. **Living Beach** pairs a coastal clock with local weather.

![Beach Concierge planning a Big Bay outing, Beach Outlook suggesting a swim at Camps Bay and Living Beach showing sunset at Umhlanga](docs/cards-180.png)

When saving a trip with a phone configured, enter **Prep minutes** and enable **Get ready** for an early reminder. Choose **Time to leave** separately. Both respect quiet hours.

Under **Activities → Status**, check the installed integration and dashboard versions, review temporary lookups and open **Automation ideas** for a shared favourite.

## Activities and dashboard cards

### See your activity on the beach

Choose **Activities**, pick a beach, load its forecast if needed and drag the hour slider. The light, weather, waves and activity change with the forecast. **Full screen** keeps the time, wind, activity readings and fit rating in view. All 221 beaches have their own 3240 × 1080 panorama. You can also use a personal photo.

<p align="center"><img src="docs/surf-210.png" width="49%" alt="Surfing at Muizenberg Surfers Corner at sunrise"> <img src="docs/kayak-190.png" width="49%" alt="Kayaking near the pier at Hobie Beach in Gqeberha"></p>

All **13 activities** have their own animations. Try kitesurfing, surfing, swimming, stand-up paddling, snorkelling, fishing, kayaking, windsurfing, dog walking, a family outing, photography, beach running or whale watching.

Surfers carve along breaking waves, kiteboarders jump and land in a burst of spray, and runners leave reflections on wet sand. Watch for gliding seabirds, dolphins and seasonal whales as the light changes.

The scenes are illustrations. They do not report live activity, wildlife sightings or safe conditions. In forecast scenes, figures pause at night, during thunderstorms and when key forecast data is missing. Under **Dashboard settings → Animation quality**, choose Auto, High, Balanced, Lite or Off. Auto is the default. Auto uses Lite on less powerful devices or when the browser reports data saving. The card respects reduced motion on your device.

### Compare activities for the same hour

Select **Compare activities** to rank all 13 activities for the same hour. Open a result to review your limits and the forecast behind the score.

- **Best activity now** assumes you are already at the beach. Use **My Plans** to include travel time.
- **Excellent, Good, Fair, Poor or Unavailable** describes how the hour fits your preferences. The reason appears beside the rating.
- **Starts in** or **Ends in** counts down to the next matching window or the end of the current one.
- **What to pack** suggests gear for the selected activity and weather. When planning a trip, suggestions use your trip hours.

### Add a smaller card to your dashboard

Choose **Add card** and search for **Beach Watch ZA**. Use **Animated Activity** for one sport, **Beach Screensaver** to rotate favourites every 30 seconds, **Best Activity** for the strongest current match or **Beach Conditions** for wind, sea temperature and swell. Tap any card to expand it.

![Four optional Home Assistant cards with sample forecasts for Langebaan, Grotto Beach, Camps Bay and Big Bay](docs/cards-150.png)

[Card types, YAML examples and scoring details](docs/ACTIVITIES.md) · [Install or update with HACS](#install-the-public-release)

## Explore the coast and plan a visit

### Plan a trip with Beach Concierge

Open **My Plans → For you**, choose your activities and select **Set prep time**. Add the minutes you need to get ready if your travel estimate only covers the drive. The planner finds up to three beaches you can still reach. **Plan B** offers another beach or a separate time at the same beach when one fits.

Choose **For you → Weekend** for an outing and packing list on each available day. **Family weekend** also checks toilets, parking, published lifeguard hours, temperature and wind. Check local staffing and flags on arrival.

![Sample weekend with Saturday kitesurfing at Big Bay and Sunday surfing at Camps Bay](docs/weekend-170.png)

Turn on **Use journal ratings** under the prep time controls to personalise close matches. Ratings for the same activity at the same beach can shift the order by up to four ranking points. Your limits and displayed fit scores stay the same. This option starts off.

### Pick a beach and see when to leave

Open **My Plans → Best beach today**, choose an activity and switch between **Today** and **Tomorrow**. The planner looks for a window you can reach after travelling. Set **Travel time** for each beach, then select **Plan trip** to review the forecast and save an outing.

In the example below, Big Bay is close enough to outrank a slightly better forecast at Wilderness. A 25-minute trip means leaving at 17:35 for an 18:00 start. The displayed score measures how well the forecast matches your preferences. Distance changes the order, and travel times use your estimates.

![Running windows for Big Bay and Wilderness, showing fit, distance and departure time](docs/planner-140.png)

### Combine map filters

Choose **Discover → South Africa · National map → Filters**. Select several features to require all of them. **Family** selects toilets, parking and published lifeguard information together. There are 57 matches in this release. Add **Access information** or **Beach wheelchair** to narrow the list further. Blue Flag awards and pilots have separate filters.

![South African coastline with the Family filters active and 57 matching beaches](docs/map-140.png)

[See the Family gallery on a phone](docs/family-phone-140.png) · [Check your beach in the directory](docs/COVERAGE.md)

### Compare three beaches and keep your own list

- **Compare** puts up to three beaches side by side. Check facilities and distance for any beach. Choose **Load forecast** for a temporary view of conditions and activity windows.
- **Save for me** adds a beach to your Home Assistant account. Select **♥ Mine** to find it again. Personal saves leave the household's 16 forecast slots unchanged.
- **Best beach today** on the map carries your filters into the planner. The planner ranks shared forecast favourites.

![Big Bay, Wilderness and Boulders compared side by side, including a beach with guide information only](docs/compare-140.png)

Administrators can add a shared forecast favourite using **★ Favourite** or add a missing beach by GPS. A custom pin uses regional artwork. Its name and location are visible to dashboard users, and Open-Meteo receives its coordinates.

### Check facilities before you leave

The guide lists accessible facilities at Wilderness Main Beach, showers at Santos Beach and parking at Glenmore Beach. In **Guide → Plan your visit**, open **Sources and review dates** to see where a listing came from and when it was checked, where recorded. **Unknown** means the directory lacks a reliable match. Published lifeguard hours cannot confirm who is on duty. Check local flags and signs on arrival.

| Directory information | Beaches |
|---|---:|
| Parking | 168, including 147 with directions |
| Toilets | 154, including 113 with map pins |
| Lifeguard service or roster | 62 |
| Blue Flag for 2026/27 | 33 full awards and 11 pilots |
| Showers | 41 |
| Accessibility information | 37 |

<details>
<summary>See Boulders Beach access notes and directions</summary>

![Boulders Beach guide with access notes, the Bellevue Road approach and directions to mapped parking](docs/guide-190.png)

</details>

### Browse 221 illustrated beaches

Choose **Gallery** on the national map, open a beach and select **View artwork**. Use the arrows to browse or **Whole panorama** to see the complete 3240 × 1080 illustration.

![West Beach in Muizenberg in the full-screen illustration viewer](docs/viewer-140.png)

On a tablet, try **Dashboard settings → Artwork quality → Lite**. This uses smaller pictures and draws fewer wave frames. The full-resolution viewer stays available. Both modes use the same installation package.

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

![Big Bay at sunset in Wall panel mode with sample conditions](docs/wall-140.png)

**The card follows your Home Assistant theme by default.** Open the sliders beside the beach picker and choose **Theme → Midnight** for the original dark blue palette. Saved Ocean selections carry over to Midnight. **Light** and **System** remain available.

**Swipe to compare beaches.** The favourites strip shows sea temperature and wind for each beach. Tap a thumbnail or swipe across the main scene to switch locations. On a larger screen, choose **Display → Wall panel** to see the four main readings over the landscape.

<p align="center"><img width="66%" src="docs/today-120.png" alt="Big Bay in the light Home Assistant theme with animated swell and a favourites strip"> <img width="29%" src="docs/phone-120.png" alt="Wilderness Main Beach at sunrise on a phone using Midnight"></p>

**Watch the weather change.** Wind moves the clouds and spray. Swell height and period shape the breakers and foam. Reflections shift at sunrise and sunset. Mist drifts over the water, and rain varies with the forecast weather code. **Reduce motion** in Dashboard settings or on your device stops the animation. The scenes illustrate forecast data and cannot show actual breaking waves or swimming conditions.

<p align="center"><img width="49%" src="docs/storm-140.png" alt="Rain and lightning over Big Bay in the storm demo"> <img width="49%" src="docs/mist-140.png" alt="Coastal mist over Big Bay"></p>

**Choose a background for each beach.** 221 beach illustrations and eight regional scenes cover the entire directory, including Guide entries without a forecast. Under **Dashboard settings → Beach background**, choose an illustration or add your own photo. Your choice stays in this browser. Select **Automatic** to restore the default. [See supported photo formats and storage details](docs/MANUAL.md#dashboard).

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

**Discover** adds trip and webcam layers, temperature colours, animated swell markers and a two-beach comparison. **Local history** uses 7, 30 or 90 days of available model data. Missing days stay visible as gaps.

<p align="center"><img width="59%" src="docs/local-100.png" alt="Thirty days of local sea temperature, wind and swell"><img width="34%" src="docs/trip-100.png" alt="Trip tools and packing checklist"></p>

### Make the dashboard yours

Use the sliders beside the beach picker to choose **Essential**, **Explorer** or **Pro** and reorder the sections on Today. Quick setup lets you preview a beach and pick an activity. English and Afrikaans controls are included. Some guidance and messages remain in English.

### Home Assistant

Eight household sensors use existing data. Sharing and alerts are opt-in. Eight device automation blueprints and one Assist blueprint are available. Diagnostics omit personal data. Review alerts and automations for any retired favourites after updating. The integration makes one scheduled request per source cycle, shared by all cards. Default intervals remain 60 minutes for weather, 180 for marine, 30 for notices and 360 for water tests.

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
- **My Plans** ranks continuous daylight windows for your favourites. Quick comparison keeps the original Cape Town hourly ranking. Pick a wind preference or warmer water and set your own limits in the visual editor.
- **Discover** opens on the chosen beach with offline street detail, a whole-coast overview and selectable groups. Focus a nearby toilet or open a close-up in Google Maps. Switch favourites, City notices, Blue Flag sites, Shark Spotters areas, wheelchairs, toilets and all sites on or off separately.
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

Download an HTML file and open it in a browser. The demos use fictional forecasts, visits and phone registrations. External links open their own websites.

- **[Beach Day](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Review.html)** (61 MB) opens the five views. Switch between **Desktop** and **Mobile**, try **Beach life** or **Forecast change**, then play **Scenes** or **All 13**.
- **[Full dashboard and companion cards](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Preview.html)** (197 MB) includes the artwork for all 221 beaches. Try **Cinema → Play day**, jump to **Storm**, then open **Beach Finder**. In **Beach Day**, review the suggested alternatives. Temporary lookups in the demo use sample data.
- **[Animated activity tour](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Activities.html)** (61 MB) includes 15 sample forecast beaches. Choose **Play all 13** to see every activity or **Day cycle** to watch sunrise through night.
- **[Full dashboard](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0.html)** (197 MB) opens on Today. **[National map](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Map.html)** (196 MB) opens on the coast.

In the full dashboard demo, try the following controls.

1. Try **Best beach today**, **Map filters**, **Family beaches**, **Compare beaches** or **Facility sources** above the card.
2. Select **Waves**, **Sunrise**, **Sunset** or **Storm** above the card. Try **Mist**, **Night**, **Overcast night** and **Rain** on another favourite.
3. Toggle **Wall display** or **Dark HA theme**. The theme toggle simulates Home Assistant when the card’s theme is set to **Home Assistant**.
4. Choose **Discover → South Africa · National map** or [download the map demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/Beach-Watch-ZA-2.5.0-Map.html) to start on the coast. [Take the five-minute planning tour](docs/REVIEW-1.1.md).

Outside Cape Town, check local sources for water quality, flags and restrictions. The guide links to the eThekwini water results for Durban beaches.

## Upgrade from Beach Watch Cape Town

Update the existing integration in HACS, restart Home Assistant and refresh the dashboard. Keep your existing integration and dashboard cards. Review your favourites after upgrading. The GitHub repository, integration folder and card type retain their original names for compatibility. To add regional forecasts, use **Settings → Devices & services → Beach Watch ZA → Configure**.

## Install the public release

Already using Beach Watch ZA? Update in HACS, restart Home Assistant Core and reload each open dashboard. If a new card is missing, open **Activities → Status** and check that both Frontend and Integration show **2.5.0**. Reload any tab still showing an older frontend. For a new installation, follow these steps.

1. [Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-beach-watch-cape-town&category=integration) or choose **HACS → ⋮ → Custom repositories**. Add `https://github.com/skstussy/ha-beach-watch-cape-town` as an **Integration**.
2. Download **Beach Watch ZA**, restart Home Assistant Core and refresh the browser.
3. Choose **Settings → Devices & services → Add integration → Beach Watch ZA**. Confirm your favourites and refresh intervals.
4. Edit a dashboard and choose **Add card → By card → Beach Watch ZA**. Save the main card. [Add companion cards](#add-the-three-new-cards) from the same picker.

Requires Home Assistant 2026.4 or newer. HACS downloads [`ha_beach_watch_cape_town.zip`](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/ha_beach_watch_cape_town.zip) as a single package (84.57 MiB download, 89.47 MiB extracted).

For manual installation, download the [v2.5.0 manual ZIP](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/2.5.0/ha-beach-watch-za-2.5.0.zip) and follow the [installation instructions](docs/MANUAL.md#installation).

## Before you head out

**Conditions can change between updates.** The [City's Beach Alerts](https://beachalerts.capetown.gov.za/) show reported information and retrospective water tests. Follow local signs, flags and lifeguard instructions. Never rely on this integration for swimming clearance, rescue decisions, navigation or tidal access. The [marine model](https://open-meteo.com/en/docs/marine-weather-api) represents offshore grid cells and can miss local surf. Nearby sites can share the same forecast.

## Credits and support

An independent community integration. Local street map [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. City of Cape Town coastal data and public facility locations, [Open-Meteo](https://open-meteo.com/) weather and marine forecasts, Copernicus Marine Service, ECMWF, DWD and NOAA. See [attribution, usage terms and privacy](docs/SOURCES.md). The [MIT licence](LICENSE) applies to the code.

Found an issue? [Report it here](https://github.com/skstussy/ha-beach-watch-cape-town/issues). Please remove addresses, tokens and personal details from logs.

All features are free.

<p align="center">
  <strong>☕ Tip Me</strong> · <a href="https://ko-fi.com/skstussy43571">Ko-fi</a> · <a href="https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU">PayPal</a>
</p>
