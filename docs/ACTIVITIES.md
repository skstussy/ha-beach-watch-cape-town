# Beach Watch ZA 1.6.0

Open **Activities**, choose a beach and activity, then drag the hour slider. The illustration follows the hourly SAST forecast. **Full screen** keeps the selected beach, hour, wind and activity readings visible. Close it to continue planning at the last hour you viewed.

The canvas shows an illustration over your beach panorama or local photo. Weather and sea conditions influence its motion. Activity figures disappear at night, in thunderstorms or when key weather inputs are missing. The drawings never indicate a real participant, whale sighting, swimming clearance or permitted launch zone. Always check local signs, closures and conditions.

## How For you ranks beaches

1. Open **Planner → For you** and pick one or more activities. The planner checks shared forecast beaches. **My saved beaches** limits results to your personal saves that also have a forecast.
2. For each activity, the planner finds continuous daylight intervals that meet your limits after travel. It compares intervals of your minimum duration using the average fit of the hourly forecasts they touch. Only scores of 50 or more qualify.
3. Each beach gets one entry. The planner subtracts one ranking point per five minutes of one-way travel, up to 30 points. With no travel time set, it uses one point per five kilometres from home when available. The displayed fit percentage stays unchanged.
4. The top three beaches appear with your suggested times in SAST. Leave and return estimates use the same travel time each way. **Plan trip** checks the chosen interval against the current forecast before booking.

**Family weekend** applies the family outing profile and checks published guard hours, toilets, parking, temperature and wind. On Sunday it checks the rest of that day. If no window qualifies, expand the reasons to see which limits ruled out each beach.

## Planning

* **Best activity now** finds the highest current score of at least 50 in a matching window at this beach. It assumes you are already there. Use the trip planner to include travel.
* **Compare activities** shows all 13 for the selected hour. A match must belong to a continuous window long enough for your preferences. The score describes the matching part of the hour. Excellent starts at 85, Good at 70 and Fair at 50. Poor includes failed limits. Unavailable covers missing information and hours that cannot be assessed. Read the reason alongside the score.
* The next countdown uses the earliest match in the seven-day personal forecast. The best window for the selected day can be later. Family search filters apply to their selected window.
* **What to pack** uses the selected hour. In a trip, suggested equipment uses the selected interval and keeps existing entries.

## Display

Dashboard settings offer High, Balanced, Lite and Off animation quality. Balanced is the default. Artwork quality is separate. Lite artwork caps animation speed as well. Reduce motion and the device motion preference take precedence. The Home Assistant theme remains the default and Midnight remains available.

## Optional dashboard cards

These four custom cards use the same frontend resource and shared forecast as the main dashboard. Tap a card to expand it, then choose Collapse to return.

| Card type | View |
|---|---|
| `custom:beach-watch-za-activity` | Selected activity at the current hour |
| `custom:beach-watch-za-screensaver` | Favourite beaches in 30-second rotation when motion is enabled |
| `custom:beach-watch-za-best-activity` | Highest current qualifying activity |
| `custom:beach-watch-za-conditions` | Current wind, sea temperature and swell |

```yaml
type: custom:beach-watch-za-activity
start: big-bay
activity: kite
```

Choose a configured favourite for `start`. Activity IDs are `kite`, `surf`, `swim`, `sup`, `snorkel`, `fish`, `kayak`, `sail`, `dog`, `family`, `photo`, `run` and `whale`.

## Rebuild the demo and HACS package

Run `python -m tools.activity_preview` from the repository root for a self-contained tour using 13 representative HD images and fictional conditions. Scene weather overrides in the tour are illustrative. Open planner to use the sample hourly forecast.

Run `python -m tools.package_release` with FFmpeg and its libwebp encoder available. The build keeps the 3240 × 1080 panoramas and compresses the smaller gallery sheets separately. It checks both the download and the total extracted size against the [Marketplace limit](https://github.com/home-assistant/core/blob/2026.12.3/homeassistant/components/marketplace/const.py#L32-L36) of 100 MiB.

Attach both ZIPs from `dist` to the draft release. [HACS](https://www.hacs.xyz/docs/publish/start/) uses `ha_beach_watch_cape_town.zip` with the manifest at the root. The numbered manual ZIP has the same contents inside `custom_components/ha_beach_watch_cape_town/`.
