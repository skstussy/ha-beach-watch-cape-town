# Beach Watch ZA 1.7.0 · Activities and dashboard cards

Open **Activities** and choose any beach and activity. You can also open Activities from the beach guide or map. All 221 directory beaches include the 13 illustrated activities, tips and packing lists. These are general examples. Check access and local rules before you go.

Browsing keeps your shared forecast favourites unchanged. For hourly scores and session times, an administrator can select **Add to forecast favourites** and confirm **Add beach**. If all 16 slots are full, change the list in **Beach Watch ZA → Configure**.

For a forecast favourite, drag the hour slider. The illustration follows the hourly SAST forecast. **Full screen** keeps the selected beach, hour, wind and activity readings visible. Close it to continue planning at the last hour you viewed.

The canvas shows an illustration over your beach panorama or local photo. Weather and sea conditions influence its motion. In forecast scenes, activity figures disappear at night, in thunderstorms or when key weather inputs are missing. The drawings never indicate a real participant, whale sighting, swimming clearance or permitted launch zone. Always check local signs, closures and conditions.

## How For you ranks beaches

1. Open **Planner → For you** and pick one or more activities. The planner checks shared forecast beaches. **My saved beaches** limits results to your personal saves that also have a forecast.
2. For each activity, the planner finds continuous daylight intervals that meet your limits after travel. It compares intervals of your minimum duration using the average fit of the hourly forecasts they touch. Only scores of 50 or more qualify.
3. Each beach gets one entry. The planner subtracts one ranking point per five minutes of one-way travel, up to 30 points. With no travel time set, it uses one point per five kilometres from home when available. The displayed fit percentage stays unchanged.
4. The top three beaches appear with your suggested times in SAST. Leave and return estimates use the same travel time each way. **Plan trip** checks the chosen interval against the current forecast before booking.

**Family weekend** applies the family outing profile and checks published guard hours, toilets, parking, temperature and wind. On Sunday it checks the rest of that day. If no window qualifies, expand the reasons to see which limits ruled out each beach.

## Personal beach concierge

Open **Planner → For you → Set prep time**. Select extra minutes for getting ready only if they are missing from your travel allowance. The planner checks which sessions you can still reach. The return estimate uses one-way travel only. Prep is a local planning preference and does not change saved phone reminders.

**Use journal ratings** is off by default. Enabling it lets your previous ratings for the same activity at the same beach influence close decisions. One visit can shift ranking by up to two points, two or more by up to four. The displayed fit and the qualifying limits stay unchanged. Record a visit in **Today → Journal**.

Choose **Plan B** to review a different beach or a separate time at the same beach. **Weekend** compares the best available outing on each remaining weekend day, including a packing list. **Family weekend** adds facility, temperature, wind and published guard requirements. These are planning aids. Check local conditions and staffing on arrival.

## Planning

* **Best activity now** finds the highest current score of at least 50 in a matching window at this beach. It assumes you are already there. Use the trip planner to include travel.
* **Compare activities** shows all 13 for the selected hour. A match must belong to a continuous window long enough for your preferences. The score describes the matching part of the hour. Excellent starts at 85, Good at 70 and Fair at 50. Poor includes failed limits. Unavailable covers missing information and hours that cannot be assessed. Read the reason alongside the score.
* The next countdown uses the earliest match in the seven-day personal forecast. The best window for the selected day can be later. Family search filters apply to their selected window.
* **What to pack** uses the selected hour. In a trip, suggested equipment uses the selected interval and keeps existing entries.

## Display

Dashboard settings offer Auto, High, Balanced, Lite and Off animation quality. Balanced is the default. Auto uses Lite when the browser reports data saving, four or fewer logical cores, or at most 4 GB device memory. Artwork quality is separate. Lite artwork caps animation speed as well. Reduce motion and the device motion preference take precedence. The Home Assistant theme remains the default and Midnight remains available.

## Optional dashboard cards

These six custom cards use the same frontend resource and shared forecast as the main dashboard. Tap a card to expand it, then choose Collapse to return.

| Card type | View |
|---|---|
| `custom:beach-watch-za-concierge` | Today's recommended outing with timing, countdown and a backup when available |
| `custom:beach-watch-za-living` | A SAST clock with local weather and animated coastal conditions |
| `custom:beach-watch-za-activity` | Selected activity at the current hour |
| `custom:beach-watch-za-screensaver` | Favourite beaches in 30-second rotation when motion is enabled |
| `custom:beach-watch-za-best-activity` | Highest current qualifying activity |
| `custom:beach-watch-za-conditions` | Current wind, sea temperature and swell |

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

## Rebuild the demo and HACS package

Run `python -m tools.living_preview` for the 1.7.0 concierge and Living Beach demo. The clock scene and planning time can be changed independently. The demo uses fictional visits and readings.

Run `python -m tools.activity_preview` from the repository root for a self-contained tour using 15 representative HD images and fictional conditions. Scene weather overrides in the tour are illustrative. Open planner to use the sample hourly forecast.

Run `python -m tools.package_release` with FFmpeg and its libwebp encoder available. The build keeps the 3240 × 1080 panoramas and compresses the smaller gallery sheets separately. It checks both the download and the total extracted size against the [Marketplace limit](https://github.com/home-assistant/core/blob/2026.12.3/homeassistant/components/marketplace/const.py#L32-L36) of 100 MiB.

Attach both ZIPs from `dist` to the draft release. [HACS](https://www.hacs.xyz/docs/publish/start/) uses `ha_beach_watch_cape_town.zip` with the manifest at the root. The numbered manual ZIP has the same contents inside `custom_components/ha_beach_watch_cape_town/`.
