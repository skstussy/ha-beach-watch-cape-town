# Beach Watch ZA 1.0.1 · Feature tour

[Download the offline demo](https://github.com/skstussy/ha-beach-watch-cape-town/releases/download/1.0.1/Beach-Watch-ZA-1.0.1.html) and open it in a browser. Everything in the demo uses fictional conditions, including the history and the phone registrations. Your Home Assistant setup stays separate. The demo records display settings in this browser. Trips and profiles reset on reload. Directions, webcams and emergency phone links open real destinations.

## A five-minute tour

1. Start at **Big Bay**. Change between Day, Night and Overcast night. Tap **24 h** next to Conditions. Drag on any row or use the arrow keys. Watch all nine readings change together across midnight. Each row has its own scale. The dashed wind line shows gusts. Activity windows appear in teal and saved trips in orange.
2. On **Today**, read the limits and coverage summary. Expand **Why this pick?** to see why each favourite did or did not qualify. Travel is the allowance you entered. A high score means a close match to your preferences. Model stability measures changes between forecasts. Neither tells you whether a beach is safe.
3. Open **Local history**. Choose 7, 30 or 90 days. Short muted marks indicate missing dates. Change beaches and compare averages. The demo includes sample history so you can try this immediately.
4. Choose the sliders beside the beach picker. Try **Essential**, **Explorer** and **Pro**. Reorder sections, hide a section, switch to Light or reduce motion. Try **Quick setup** to choose an opening beach, activity and layout from the configured favourites. Swipe across the illustrated scene on a touch screen to change favourites.
5. In **Beach preferences**, save a profile called Weekend and enter comma-separated equipment. Use another name to keep two versions. Choose a saved profile to activate it. Only the active profile at that beach drives new personal automation events and profile reminders.
6. Select **Simulate phone** above the card to try the trip options. Switch to **Activities → Plan a trip** in a matching window. Review the packing list and save the trip. In **Planner → My trips**, try Edit, Duplicate and Calendar. Calendar exports an independent file. Imported calendar events do not update when you edit a trip.
7. In **Explore**, enable Trips or Webcams below the map. Use **Add to comparison**, choose a second forecast favourite and add it, then select **Compare two**. The planner scrolls to the two beach names and places keyboard focus on the comparison. Try Sea °C and the 48-hour slider. The colours belong to the model points. There is no interpolation between beaches.

## What is stored where

| Location | Data |
|---|---|
| This browser, per user | Layout, theme, preferred opening beach, map layers and zoom, local activity filters |
| Home Assistant, per user | Trips, active and named rules, optional equipment, fit history, saved phone and notification settings |
| Home Assistant, shared | Forecast favourites, provider intervals, model summaries, local notice history and dated samples |

The current model hour is recorded once per hour from the existing snapshots. A later refresh replaces the same hour. The history page uses daily averages of available hours. Wind direction uses a circular average. The best day and matching-day percentage use an active saved activity profile. A comparison against yesterday requires a previous forecast for that same day. Changing the active rule starts its comparison again.

The default model history is 30 days. **Configure** offers 7, 30 or 90 days. New installations build their own history. No backfill runs. Completed trips are optional, limited to the selected period and 60 entries. Turning that option off clears completed trips after confirmation. Cancelled trips do not enter history.

## Features to try in Home Assistant

- Add the integration through the UI. Filter by coast or leave the first selection empty. Pick one to eight favourites and confirm the intervals. Existing installations skip those steps. Their saved beach choices become **Original** profiles. Existing trips, registration choices and polling settings carry over.
- Save a phone with all events off. Check that the card says **Phone saved**. Turn on just the events you want. The bell offers a six-hour weather or marine outage alert and recovery. Individual trip reminders can fire 30 minutes before departure. Quiet hours and per-beach pauses suppress delivery.
- Turn on dashboard links and action buttons for a supported phone. Open the trip or forecast and use **Alert controls** to snooze one hour, mute through midnight SAST or resume. Buttons open the signed-in dashboard. Following a link alone never alters your settings. Alert controls do not mute Home Assistant automations or installation-wide outage notices.
- In **Configure**, enable the optional automation blueprints. In **Settings → Automations & scenes → Blueprints**, select a Beach Watch blueprint and choose a beach device and actions. The integration creates five local templates and skips existing files. Personal events require sharing on the relevant profile or trip. The configuration screen requires no YAML editing.
- Check **Data sources** during a provider failure. Cached readings appear separately. Session scoring requires the corresponding live data. A missing source retries on the existing schedule and honours provider cooldowns. Use **Download diagnostics** on the integration entry for a technical report that excludes coordinates, names, plans and registrations.

## Demo limitations

The browser demo does not deliver messages, run a Home Assistant automation or verify physical devices. The English and Afrikaans interfaces preserve proper names, original reports and external links. Some long guidance, dynamic descriptions, validation messages and notification text remain in English. Use the test notification in Home Assistant to check which registration reaches your phone.

### Maintainer checks

Run `python tools/review.py` from the repository with the test requirements and Playwright Chromium installed. It builds the preview and installation ZIP in `dist`, renders phone and desktop screenshots offline, and checks the seven dashboard tabs at five widths. Run `python -m pytest tests` for regression coverage. The Home Assistant lifecycle suite requires the separate Linux environment specified in the repository workflow.
