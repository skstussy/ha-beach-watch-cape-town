# Beach Watch ZA 1.1.1 · Five-minute tour

[Download the offline demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.1.1/Beach-Watch-ZA-1.1.1.html) and open the HTML file in a desktop browser. No installation, sign-in, YAML or API key is needed. The file includes eight fictional forecast favourites and the local maps. It opens on Big Bay at 09:30 SAST. Day, Night and Overcast night select fixed times. Reloading resets edits. External links and telephone buttons can open real websites or the dialler.

## Try a session

1. On **Today**, scroll just below Conditions. **Session** fills the screen with modelled wind and gusts in knots, wind source, shore angle, swell, next tide, daylight and a matching-window timer. The trend compares this hour’s activity fit with the next hour. It can be unavailable outside daylight or when data is missing. The phone and webcam buttons are shortcuts. In Home Assistant, timers use the existing local minute clock.
2. Choose **Forecast changes**. The dates and times use South African time. Select **+3 h** to compare identical hours over your chosen activity duration. The two scores apply the same current profile and notices to earlier and latest model inputs. Forecasts compare the last two successful refreshes for each model point. The first load, grid changes and missing readings can leave gaps. Before a second forecast arrives you see the latest readings and estimated refresh times. Partial comparisons show whichever values can already be matched. Gusts are peaks and other values are averages. The current comparison starts at the top of the hour.
3. Choose **Windows** to see the best match and an alternative now, this afternoon and tomorrow. The current result assumes you are already there. Future choices account for saved travel times. Open **All beaches** for exclusions and thresholds. Tap a beach to inspect the activity plan. Scores describe preference fit only.
4. Open **Activities → Kitesurfing**. In the equipment graph the shaded band shows the wind limits, the solid line is sustained wind and the dashed line is gusts. Large dots match a saved equipment range. Tap an hour for wind direction relative to the shore. Equipment names are personal labels.
5. In **Explore**, select **Tide** and play the forecast. Arrows compare adjacent hours of modelled sea level. Wind and swell arrows point in the direction of travel. The strip below the time control shows the selected beach’s relative trend over 48 hours. Activity and Kite use wind for this strip and rank regional favourites by fit. Sample ratings remain dated observations.

## Make it personal

- **Collections** groups existing favourites. Name the group, tick beaches, then drag rows or use the arrows and save. In **Windows**, choose its name to limit the ranking. Collection order breaks ties when fit scores and start times are equal. This does not add forecast points.
- **Family** combines the family profile with air and sea temperature, a wind ceiling and continuous hours. Optional filters cover listed toilets, parking, beach wheelchairs, published lifeguard schedules and historic green City samples. Select a result to carry its hours and limits into the trip form. **Show full day** clears the family selection. Narrowing filters can return no matches. A roster cannot establish current staffing. Local notices, onsite flags and actual conditions still matter.
- **Journal** records visits in SAST, ratings, observations, notes and equipment. Same-day entries can capture the model for that hour available at entry time. Older entries keep the model blank. Monthly leaders use the mean of personal ratings by activity and show the sample count. Up to 250 entries stay under the signed-in account until removed. Trip history retention is a separate setting.

## Try the phone features without sending messages

Select **Simulate phone** in the preview. Its example codes are fictional. No message is delivered and the preview has no background alert service.

- **Today → Rules** lets you preview a combination before saving. Try Big Bay, Kitesurfing, Tomorrow, 16–25 kt, maximum gust 30 kt and two hours. Other activity limits and travel are copied when saved. Change limits by removing the rule and saving another. Up to 12 rules run daily. Matching rules for a beach share a message per check. Cooldowns range from 1 to 24 hours. Pause an individual rule for one hour or a day. The notification centre records delivery attempts in Home Assistant. A submitted message has no receipt guarantee.
- Open **Activities**, pick a future matching window and save a trip. Try **Suggest equipment** before saving, adjust the list and check off packed items in **My trips**. Review forecast changes since booking and the preceding changed snapshot. Select another window or a better beach to open a pre-filled editor, then confirm the move. Moving the interval starts a new comparison.
- Optional reminders include 18:00 the evening before, 06:00 on the day if still before departure, and a configurable 5–120 minute lead. The optional forecast shift fires once before the session when the booking baseline changes by at least 4 kt average wind, 5 kt peak gust, 0.5 m average swell, 3 °C air or 2 °C sea. Quiet hours suppress messages. Rules and trip alerts require a saved phone and explicit selection. Existing subscriptions are unchanged on upgrade.

## Home Assistant only

Use **Today → Rules → Household sensors** to opt in. Enable household sharing on the particular beach profiles and trips you want included. The overview device exposes the best eligible shared profile today (beach, window, departure, remaining minutes) and the next shared trip (readiness, fit point change, alternative beach). Unavailable summaries have no value. Readiness reflects forecast fit and the packing checklist. Private journal entries, phone identifiers and individual ratings stay out of these sensors. Shared states can appear in Home Assistant history.

In the visual automation editor choose a Beach Watch beach device. New triggers cover a shared session starting within an hour, a shared trip changing readiness and a material shared-trip forecast change. The latter uses the trip’s sharing switch. Session and readiness events require the household switch too. These events use the existing local minute check.

The demo runs locally. There is no new provider, polling schedule, background geocoder or paid service. The integration retains the existing providers’ usage terms.

[Installation and upgrade instructions](MANUAL.md#installation) · [All releases](https://github.com/skstussy/ha-beach-watch-cape-town/releases)
