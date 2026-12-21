import { dayCardUI } from "./beach-day.js?v=2.5.0";
import { buildSessions, sports } from "./activities.js?v=2.5.0";
import "./surf.js?v=2.5.0";
import "./motion.js?v=2.5.0";
import { lightAt, panorama, skyAt, coastArt, beachScenes, landscape, hdImage } from "./panorama.js?v=2.5.0";
import {studio,afCopy} from "./studio.js?v=2.5.0";
import {coastal} from "./coastal.js?v=2.5.0";
import {buildNational, municipalReport} from "./national-map.js?v=2.5.0";
import {experience} from "./experience.js?v=2.5.0";
import {explorer} from "./explore.js?v=2.5.0";
import {horizon} from "./horizon.js?v=2.5.0";
const root = "/ha_beach_watch_cape_town/",
  city = "https://beachalerts.capetown.gov.za",
  secret = "https://secretcapetown.co.za/cape-town-webcams/",
  meteo = "https://open-meteo.com/en/docs/marine-weather-api";
const names = {
  coast: "Today",
  activities: "Activities",
  tides: "Forecast",
  best: "Planner",
  atlas: "Explore",
  guide: "Guide",
  cams: "Live",
  mine: "My Beaches",
  weatherMap: "Coastal Weather",
  week: "Beach Week",
};
const sources = {
  air: "Weather · Open-Meteo",
  marine: "Marine · Open-Meteo",
  quality: "Cape Town water samples",
  alerts: "Cape Town notices",
};
const icons = {
  moon: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z",
  rise: "M2 18h20M6 15a6 6 0 0 1 12 0M12 6V1m-3 3 3-3 3 3M3 9l1 1m16 0 1-1M6 21h12",
  set: "M2 18h20M6 15a6 6 0 0 1 12 0M12 1v5m-3-3 3 3 3-3M3 9l1 1m16 0 1-1M6 21h12",
  partly:
    "M5 12a5 5 0 1 1 9-4M9 1v1M1 9h1m1-6 1 1m11 0 1-1M7 20a4 4 0 1 1 1-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7Z",
  mist: "M3 7h17M5 12h17M2 17h17",
  cloud: "M6 18a4.5 4.5 0 0 1 0-9 6 6 0 0 1 12 1 4 4 0 1 1 0 8Z",
  rain: "M6 14a4 4 0 0 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7ZM7 17l-1 3m6-3-1 5m6-5-1 3",
  storm:
    "M6 14a4 4 0 0 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7M13 10l-4 6h6l-5 6",
  snow: "M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3",

  activities: "M12 2 3 9l9 10 9-10zM12 2v17M3 9h18M12 19q2 4 5 2t5 0",
  tune: "M3 7h6m5 0h7M3 17h10m5 0h3M14 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m4 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  atlas: "M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15",
  bell: "M6 9a6 6 0 0 1 12 0q0 6 3 8H3q3-2 3-8M10 21h4M12 1v2",
  flag: "M5 22V3q3-2 7 0t8 0v10q-4 2-8 0t-7 0",
  best: "M12 2l2.8 6.4 7 .7-5.2 4.8 1.5 7-6.1-3.6-6.1 3.6 1.5-7L2 9l7-.6z",
  coast:
    "M2 15q3-3 5 0t5 0 5 0 5 0M2 19q3-3 5 0t5 0 5 0 5 0M5 11a7 7 0 0 1 14 0",
  tides: "M2 13Q6-2 12 13t10 0M2 19h5M17 5h5",
  guide:
    "M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  cams: "M2 6h13v12H2zM15 10l7-4v12l-7-4Z",
  sos: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 5l4 4m6 6 4 4M5 19l4-4m6-6 4-4",
  wind: "M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  water: "M12 2Q4 12 5 16a7 7 0 0 0 14 0Q20 12 12 2ZM8 15q0 3 3 4",
  out: "M6 18 18 6M7 6h11v11",
  arrow: "m9 6 6 6-6 6",
  close: "M5 5l14 14M19 5 5 19",
  alert: "M12 3 1 21H23ZM12 10v4m0 3v.2",
  phone: "M6 3h3l2 5-3 2q2 4 6 6l2-3 5 2v4q0 4-8 0Q5 15 3 6q-1-3 3-3Z",
  journal: "M4 3h16v18H4zM8 3v18m3-13h6m-6 4h5",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  star: "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
};
const icon = (k, n = 19) =>
  `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const ext = (url, text, cls = "") =>
  `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text} ${icon("out", 14)}</a>`;
const map = (y, x) =>
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(y + "," + x);
const fmt = (v, u = "", n = 1) => (Number.isFinite(v) ? v.toFixed(n) + u : "—");
const compass = (v) =>
  Number.isFinite(v)
    ? "N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW".split(" ")[
        Math.round(v / 22.5) % 16
      ]
    : "—";
const clock = (t) => t?.slice(11, 16) || "—";
const date = (t) =>
  t
    ? new Date(t.slice(0, 10) + "T12:00Z").toLocaleDateString("en-GB", {
        timeZone: "UTC",
        day: "numeric",
        month: "short",
      })
    : "—";
const when = (t) => (t ? date(t) + " · " + clock(t) : "Unavailable");
// South Africa uses UTC+02:00 year-round, even on clients in other time zones.
const sast = (ms) => new Date(ms + 7200000).toISOString();
const local = (t) => sast(Date.parse(t));
const weather = (c) =>
  c == null
    ? "Forecast unavailable"
    : c === 0
      ? "Clear sky"
      : c <= 2
        ? "Partly cloudy"
        : c == 3
          ? "Overcast"
          : c < 50
            ? "Fog"
            : c < 60
              ? "Drizzle"
              : c < 70
                ? "Rain"
                : c < 80
                  ? "Snow"
                  : c < 95
                    ? "Showers"
                    : "Thunderstorms";
const weatherSymbol = (code, light) => {
  if (code == null) return "";
  if (code === 0)
    return light === "unknown"
      ? ""
      : icon(light === "night" ? "moon" : "sun", 18);
  return icon(
    code < 3 && light === "day"
      ? "partly"
      : code <= 3
        ? "cloud"
        : code < 50
          ? "mist"
          : code >= 95
            ? "storm"
            : code >= 70 && code < 80
              ? "snow"
              : "rain",
    19,
  );
};

// Treat the provider's local hour keys as a uniform SAST timeline on every client.
function trend(hours, field, now) {
  const start = Date.parse(now.slice(0, 13) + ":00Z");
  const values = Array.from(
    { length: 13 },
    (_, i) =>
      hours?.[new Date(start + i * 3600000).toISOString().slice(0, 16)]?.[
        field
      ],
  );
  if (!values.every(Number.isFinite)) return "";
  const floor =
    field === "sea_level_height_msl" ? Math.min(-0.2, ...values) : 0;
  const range = Math.max(0.2, ...values) - floor;
  const y = (v) => (32 - (27 * (v - floor)) / range).toFixed(1);
  const line = values
    .map((v, i) => (i ? "L" : "M") + (i * 12 + 4) + " " + y(v))
    .join(" ");
  return `<svg class="trend" viewBox="0 0 152 36" aria-hidden="true" preserveAspectRatio="none">
 <defs><linearGradient id="fade-${field}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
 <path fill="url(#fade-${field})" d="${line}V36H4Z"/><path fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" d="${line}"/><circle fill="currentColor" cx="4" cy="${y(values[0])}" r="3"/></svg>`;
}
function untilTurn(now, time) {
  const minutes =
    (Date.parse(time.slice(0, 16) + "Z") - Date.parse(now + "Z")) / 60000;
  const hours = Math.floor(minutes / 60),
    remainder = minutes % 60;
  return (
    "in " +
    [hours && hours + "h", remainder && remainder + "m"]
      .filter(Boolean)
      .join(" ")
  );
}
const beachInfo =
  "https://www.capetown.gov.za/see-all-city-facilities/our-recreational-facilities/beaches/";
const profiles = [
  [
    "tableview",
    "table-view-beach",
    "Kitesurfers frequent this stretch of Table Bay. The beach shelves steeply and the shore break can be powerful. Access is partly adapted.",
  ],
  [
    "big-bay",
    "big-bay-beach",
    "A sandy walking beach facing Table Mountain. Wind sports are popular. Check beach wheelchair availability with the City before travelling.",
  ],
  [
    "camps-bay",
    "camps-bay-beach",
    "The Twelve Apostles rise behind the beachfront. Cafés line the opposite side of the road and the sand hosts occasional sports events.",
  ],
  [
    "muizenberg",
    "muizenberg-beach",
    "Look for board rentals and surf schools around Surfers Corner. The Pavilion area has family attractions and a seafront walk leads towards St James.",
  ],
  [
    "fish-hoek",
    "fish-hoek-beach",
    "Beach Road is close to shops, parking and restaurants. Access is partly adapted. The main beach has a dog restriction.",
  ],
  [
    "strand-",
    "strand-beach",
    "A long sandy frontage with a tidal pool, parking and a boat launch. Ask locally about umbrella and beach chair hire.",
  ],
];
const cams = [
  [
    "Durban",
    "Durban Coast Live",
    "https://durbancoastlive.com/",
    "KwaZulu-Natal",
  ],
  [
    "Ballito",
    "SkylineWebcams",
    "https://www.skylinewebcams.com/en/webcam/south-africa/kwazulu-natal/kwadukuza/ballito.html",
    "KwaZulu-Natal",
  ],
  [
    "Wilderness",
    "Wilderness Beach · Salinas",
    "https://www.capetown-webcam.com/garden-route/wilderness-webcam",
    "Garden Route",
  ],
  [
    "Plettenberg Bay",
    "Coastal view · earthTV",
    "https://www.earthtv.com/en/webcam/plettenberg-bay",
    "Garden Route",
  ],
  [
    "Muizenberg",
    "Wave Watchers · Surfers Corner",
    "https://www.youtube.com/watch?v=VuE8e798RuM",
    "False Bay",
  ],
  [
    "Muizenberg",
    "Circle · Windy",
    "https://www.windy.com/webcams/1599113588",
    "False Bay",
  ],
  [
    "Gordon’s Bay",
    "Milkwood Beach walkway · Windy",
    "https://www.windy.com/webcams/1307610852",
    "False Bay",
  ],
  [
    "Somerset West",
    "Hillside view · Windy",
    "https://www.windy.com/webcams/1454507336",
    "False Bay",
  ],
  [
    "Camps Bay",
    "Beachfront · The Bay Hotel",
    "https://thebayhotel.com/webcam/",
    "Atlantic",
  ],
  [
    "Milnerton",
    "Table Mountain view · Windy",
    "https://www.windy.com/webcams/1170887551",
    "Atlantic",
  ],
  [
    "Mouille Point",
    "Table Bay · Windy",
    "https://www.windy.com/webcams/1576526048",
    "Atlantic",
  ],
  [
    "Sea Point",
    "Three Anchor Bay · Vanilla",
    "https://www.youtube.com/watch?v=4Zu64CmAjMo",
    "Atlantic",
  ],
  [
    "Cape Town",
    "Table Mountain · Vanilla",
    "https://www.youtube.com/watch?v=fhUEi-ka6Ks",
    "Atlantic",
  ],
];
class Editor extends HTMLElement {
  setConfig(c) {
    this.c = c;
    this.update();
  }
  set hass(h) {
    this.h = h;
    this.update();
  }
  update() {
    if (!this.h || !this.c) return;
    if (!this.form) {
      let f = (this.form = document.createElement("ha-form"));
      const language=this.h.locale?.language || this.h.language;
      const label=value=>language==="af"&&Object.hasOwn(afCopy,value)?afCopy[value]:value;
      f.computeLabel = (s) =>label(
        ({
          title: "Card title",
          tab: "Opening view",
          start: "Opening beach",
          knots: "Show wind in knots",
          compact: "Compact conditions",
          travel: "Travel allowance for top match (minutes)",
          widget: "Favourite beach mini widget",
          quick_switch: "Beach Day · Now, Compare, Activities, Map and Trips",
          wall_presence: "Wall display · presence sensor",
          wall_seconds: "Wall display · seconds per beach",
          layout: "Dashboard layout",
          reduce_motion: "Reduce motion",
          activity: "Opening activity",
          travel_sensor: "Travel sensor for opening beach (minutes)",
          warning_sensor: "Local warning (binary sensor)",
          station: "Optional local wind speed sensor",
          mode: "Quick comparison preference",
          wind_max: "Maximum wind (km/h, default 35)",
          sea_min: "Minimum sea temperature (°C, default 10)",
        })[s.name]);
      f.addEventListener("value-changed", (e) => {
        this.c = { ...e.detail.value, type: this.c.type };
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            bubbles: true,
            composed: true,
            detail: { config: this.c },
          }),
        );
      });
      this.append(f);
    }
    const dict =
      Object.values(this.h.states).find(
        (s) => s.attributes.beach_watch_cape_town,
      )?.attributes.favourites || {};
    const dropdown = (d) => ({
      select: {
        mode: "dropdown",
        options: Object.entries(d).map(([value, label]) => ({ value, label: (this.h.locale?.language||this.h.language)==="af"?(afCopy[label]||label):label })),
      },
    });
    this.form.schema = [
      ...(/^custom:beach-watch-za-(now|compare|departure)$/.test(this.c.type)?[{name:"quick_switch",selector:{boolean:{}}},{name:"wall_presence",selector:{entity:{filter:{domain:"binary_sensor"}}}},{name:"wall_seconds",selector:{number:{min:10,max:300,step:1,mode:"box"}}}]:[]),
      { name: "title", selector: { text: {} } },
      { name: "tab", selector: dropdown(names) },
      {
        name: "start",
        selector: dropdown({ auto: "First favourite", ...dict }),
      },
      { name:"travel_sensor", selector:{entity:{filter:{domain:"sensor"}}} },
      { name:"warning_sensor", selector:{entity:{filter:{domain:"binary_sensor"}}} },
      { name: "knots", selector: { boolean: {} } },
      {
        name: "travel",
        selector: { number: { min: 0, max: 240, step: 5, mode: "box" } },
      },
      { name: "widget", selector: { boolean: {} } },
      { name: "compact", selector: { boolean: {} } },
      {
        name: "layout",
        selector: dropdown({
          auto: "Responsive",
          tablet: "Tablet",
          wall: "Wall panel",
        }),
      },
      { name: "reduce_motion", selector: { boolean: {} } },
      { name: "activity", selector: dropdown(sports) },
      {
        name: "station",
        selector: {
          entity: { filter: { domain: "sensor", device_class: "wind_speed" } },
        },
      },
      { name: "mode", selector: dropdown(modes) },
      { name: "wind_max", selector: { number: { min: 5, max: 60, step: 1 } } },
      { name: "sea_min", selector: { number: { min: 5, max: 26, step: 1 } } },
    ];
    this.form.hass = this.h;
    this.form.data = this.c;
  }
}

const [duty, dogs] = [
  "https://beachalerts.capetown.gov.za/media/a1od5gjo/ctbeaches_lifeguard_duty_schedule.pdf",
  "https://www.capetown.gov.za/media/yzcj40m4/dogs_and_-horses_on-ctbeaches.pdf",
];
const spotting =
    "https://www.capetown.gov.za/city-connect/activities-and-programmes/nature-and-environment/shark-spotters-programme/",
  chairs =
    "https://www.capetown.gov.za/media-and-news/ten-new-free-to-use-beach-wheelchairs-deployed-at-nine-beaches/",
  spotters = "https://sharkspotters.org.za/safety/";
const areas = {};
function mark(keys, details) {
  for (const k of keys.split(" ")) areas[k] = { ...areas[k], ...details };
}
mark(
  "silwerstroomstrand silwerstroomstrand-tidal-pool big-bay camps-bay-north camps-bay-central camps-bay-south camps-bay-tidal-pool clifton-fourth-beach maidens-cove-north-sandy-cove maidens-cove-tidal-pool-west-inside maidens-cove-tidal-pool-east-inside fish-hoek-beach gordons-bay-bikini-beach gordons-bay-east-beach gordons-bay-milkwoods hout-bay-mariners-wharf hout-bay-chapmans-peak monwabisi-beach monwabisi-tidal-pool llandudno macassar-beach melkbosstrand milnerton-lighthouse muizenberg-surfers-corner muizenberg-pavilion mnandi-beach st-james-tidal-pool dangers-beach strand-lifesaving-club blue-waters-resort strandfontein-beach strandfontein-tidal-pool",
  { guard: "Designated area only" },
);
mark("clifton-second-beach lagoon-beach tableview", {
  guard: "Patrol only · No designated swimming area",
  patrol: true,
});
mark("clovelly-beach sunrise-beach-parking-area", {
  guard: "Station from 1 Dec · patrol only before then",
});
mark("kalk-bay-harbour-beach", { guard: "December start date unconfirmed" });
mark("kogel-bay-beach", {
  guard:
    "Caves / Dappat se Gat patrol only · No designated swimming area there",
  patrol: true,
});
mark(
  "gordons-bay-bikini-beach camps-bay-central camps-bay-north camps-bay-south clifton-fourth-beach fish-hoek-beach llandudno melkbosstrand muizenberg-surfers-corner muizenberg-pavilion silwerstroomstrand",
  { award: "Full award" },
);
mark(
  "hout-bay-chapmans-peak big-bay strand-lifesaving-club strandfontein-beach",
  { award: "Pilot site" },
);
mark(
  "hout-bay-chapmans-peak hout-bay-mariners-wharf maidens-cove-north-sandy-cove melkbosstrand strandfontein-beach camps-bay-central camps-bay-north camps-bay-south silwerstroomstrand gordons-bay-bikini-beach fish-hoek-beach muizenberg-surfers-corner muizenberg-pavilion",
  { chair: true },
);
mark(
  "muizenberg-surfers-corner muizenberg-pavilion st-james-tidal-pool kalk-bay-harbour-beach kalk-bay-tidal-pool",
  { spot: "08:00–18:00" },
);
mark("fish-hoek-beach fish-hoek-beach-jager-walk", {
  spot: "Summer 07:00–18:45 · Winter 08:00–18:00",
});
mark("kogel-bay-beach", {
  spot: "Caves · Summer 08:00–18:00 · Winter 08:00–17:00",
});
mark("clovelly-beach", { spot: "10:00–17:00", season: true });
mark("monwabisi-beach", { spot: "08:00–18:00", season: true });
mark(
  "silwerstroomstrand bakoven-beach beta-beach big-bay small-bay gordons-bay-bikini-beach blue-waters-resort maidens-cove-north-sandy-cove queens-beach-gully rocklands-beach seaforth-beach strand-lifesaving-club strand-pipe-surfing strandfontein-beach three-anchor-bay-beach",
  { dog: "Dogs prohibited" },
);
mark("clifton-second-beach clifton-fourth-beach", {
  dog: "No dogs Nov–Mar · off leash otherwise",
});
mark(
  "clovelly-beach dangers-beach glencairn-beach lagoon-beach long-beach-kommetjie simons-town-long-beach tableview mouille-point-beach",
  { dog: "Off leash in the marked beach zone" },
);
mark("windmill-beach", { dog: "Leash on paths · off leash on sand" });
mark("fish-hoek-beach fish-hoek-beach-jager-walk", {
  dog: "Main beach prohibited · off leash from lighthouse towards Clovelly",
});
mark("fishermans-beach", { dog: "Leash required" });
mark("llandudno glen-beach", {
  dog: "No dogs 09:00–18:00 Nov–Mar · off leash otherwise",
});
mark("camps-bay-central camps-bay-north camps-bay-south", {
  dog: "No dogs in Blue Flag or tidal pool areas. Elsewhere excluded 09:00–18:00 Nov–Mar.",
});
mark("muizenberg-surfers-corner muizenberg-pavilion", {
  dog: "City zone chart excludes dogs 09:00–18:00 Nov–Mar. Leash otherwise. Local hours may differ.",
});
mark("hout-bay-chapmans-peak hout-bay-mariners-wharf", {
  dog: "No dogs at either end · off leash in middle section",
});
mark("sunrise-beach-parking-area", {
  dog: "Off leash east of lifesaving building",
});
mark("melkbosstrand", {
  dog: "Main beach from 5th Ave to Slabbert se Klippe · no dogs 09:00–19:00 Dec–Mar, leash otherwise",
});
mark("tableview", {
  park: "Car parks along the seafront path",
  access: "Partial access",
});
mark("big-bay", { park: "City lists parking" });
mark("camps-bay-north camps-bay-central camps-bay-south", {
  park: "Limited beachfront parking",
  access: "Partial access",
});
mark("fish-hoek-beach", { park: "Beach Road area", access: "Partial access" });
mark("muizenberg-surfers-corner", {
  park: "Beach Road area",
  access: "City lists disability access",
});
mark("strand-lifesaving-club", { park: "Parking listed for Strand Beach" });
const modes = { gentle: "Light wind", warm: "Warm water", breeze: "Breezy" };
const layers = {
  fav: ["Favourites", "#64e4d9"],
  alert: ["Notices", "#ff927c"],
  award: ["Blue Flag", "#6fbaff"],
  spot: ["Spotters", "#ffce79"],
  chair: ["Wheelchairs", "#d6a1ff"],
  wc: ["Toilets", "#e5f3f5"],
  all: ["All sites", "#98b5c7"],
};
const shark = (t) => /\bsharks?\b/i.test(t);

const embeddedNational = null;
const embeddedKzn = null;
const embeddedGarden = null;
const embeddedShore = null;
const maps = {
    national: embeddedNational,
    garden: embeddedGarden,
    shore: embeddedShore,
    kzn: embeddedKzn,
  },
  pendingMaps = {};
const mapKey = (site) =>
  site.region === "KwaZulu-Natal"
    ? "kzn"
    : site.region === "Garden Route"
      ? "garden"
      : site.region
        ? "national"
        : "shore";
const reliefBounds = {
  // cape.webp covers 156 km square, centred at 18.78 E, 33.85 S.
  shore: [0.28 * 92350 - 78000, -0.15 * 111195 - 78000, 156000, 156000],
  national: [-900000, -980000, 3060000, 1280000],
  garden: [135000, -120000, 410000, 220000],
  kzn: [800000, -620000, 680000, 400000],
};
const project = (lon, lat) => [(lon - 18.5) * 92350, (-34 - lat) * 111195];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const satellite = (p) =>
  "https://www.google.com/maps/@?api=1&map_action=map&center=" +
  encodeURIComponent(p.lat + "," + p.lon) +
  "&zoom=18&basemap=satellite";
// Offline hillshade in the same metre grid as the streets. Trace only the
// open coastline, excluding the inland corners of the OSM crop.
const edges = {};
function regionalBackdrop(features, w, h, cx, cy, scale, key) {
  const [left, top, width, height] = reliefBounds[key];
  const kzn = key === "kzn";
  let coastEdge = edges[key];
  const sx = w / 2 - cx * scale,
    sy = h / 2 - cy * scale;
  if (key === "national")
    coastEdge = edges[key] ??=
      features.find((f) => f[0] === "outline")?.[5] || "";
  else if (!coastEdge) {
    const land = features.find((f) => f[0] === "land");
    if (land) {
      const nodes = land[5].slice(1).split(" ");
      const inland = (p) =>
        kzn ? p.startsWith(land[1] + ",") : p.endsWith("," + land[2]);
      const north = nodes.findIndex(inland);
      if (north >= 0) {
        const edge = nodes
          .slice(north)
          .concat(nodes.slice(0, north))
          .filter((p) => !inland(p));
        coastEdge = edges[key] = "M" + edge.join(" ");
      }
    }
  }
  return `<g class="relief" pointer-events="none">
  <image href="${key === "national" ? `${root}national-relief.webp` : kzn ? `${root}kzn-relief.webp` : `${root}garden-relief.webp`}" x="${sx + left * scale}" y="${sy + top * scale}" width="${width * scale}" height="${height * scale}" preserveAspectRatio="none"/>
  <g transform="translate(${sx} ${sy}) scale(${scale})" stroke-linejoin="round" fill="none">
  ${coastEdge ? `<path d="${coastEdge}" stroke="#67ffde" stroke-opacity=".16" stroke-width="${7 / scale}"/><path d="${coastEdge}" stroke="#a0ede1" stroke-width="${1.1 / scale}"/>` : ""}</g>
  </g>`;
}

function regionalLabels(sites, xy, reserve, w, h, scale, kzn, region, shown) {
  const towns = {
    "Cape Town":[],
    "Northern Cape": [
      ["nolloth", "Port Nolloth"],
      ["kleinzee", "Kleinzee"],
      ["hondeklip", "Hondeklip Bay"],
    ],
    "West Coast": [
      ["langebaan", "Langebaan"],
      ["paternoster", "Paternoster"],
      ["elands", "Elands Bay"],
      ["yzerfontein", "Yzerfontein"],
    ],
    Overberg: [
      ["grotto", "Hermanus"],
      ["struis", "Struisbaai"],
      ["kleinmond", "Kleinmond"],
      ["arniston", "Arniston"],
    ],
    "Eastern Cape": [
      ["hobie", "Gqeberha"],
      ["orient", "East London"],
      ["dolphin", "Jeffreys Bay"],
      ["coffee", "Coffee Bay"],
      ["arthur", "Port Alfred"],
      ["storms", "Tsitsikamma"],
    ],
    "KZN · Far North": [
      ["alkantstrand", "Richards Bay"],
      ["lucia", "St Lucia"],
      ["vidal", "Cape Vidal"],
      ["sodwana", "Sodwana Bay"],
      ["kosi", "Kosi Bay"],
    ],
  };
  const atlantic = ["Northern Cape", "West Coast"].includes(region);
  const east = kzn || region === "KZN · Far North";
  let labels = "";
  for (const [k, name] of towns[region] ??
    (kzn
      ? [
          ["north", "Durban"],
          ["willard", "Ballito"],
          ["margate", "Margate"],
          ["scottburgh", "Scottburgh"],
          ["edward", "Port Edward"],
          ["zinkwazi", "Zinkwazi"],
          ["umhlanga", "Umhlanga"],
          ["toti", "Amanzimtoti"],
          ["umdloti", "Umdloti"],
        ]
      : [
          ["knysna", "Knysna"],
          ["santos", "Mossel Bay"],
          ["stilbaai", "Stilbaai"],
          ["central", "Plettenberg Bay"],
          ["witsand", "Witsand"],
          ["wilderness", "Wilderness"],
          ["valley", "Nature\u2019s Valley"],
          ["myoli", "Sedgefield"],
          ["herolds", "Herolds Bay"],
        ])) {
    const s = sites[(towns[region] ? "za-" : kzn ? "kzn-" : "gr-") + k];
    if (!s || shown.has(name)) continue;
    const [px, y] = xy(s.lon, s.lat);
    const x = east
      ? px - 34 - name.length * 3.4
      : atlantic
        ? px + 34 + name.length * 3.4
        : px;
    const labelWidth = name.length * 6.8 + 6;
    const position = [
      [x, y - 14],
      [px, y - 37],
      [px - labelWidth / 2 - 26, y],
      [px + labelWidth / 2 + 26, y],
      [px, y + 37],
    ].find(([u, v]) => reserve(u, v, labelWidth, 19));
    if (position)
      labels += `<text class="place" x="${position[0]}" y="${position[1] + 4}">${name}</text>`;
  }
  const ox = w * (atlantic ? 0.24 : east ? 0.72 : 0.55),
    oy = h * 0.77;
  if (region !== "Overberg" && scale < 0.01 && reserve(ox, oy, 140, 18))
    labels += `<text class="ocean" x="${ox}" y="${oy + 4}">${atlantic ? "ATLANTIC" : region === "Overberg" ? "" : "INDIAN OCEAN"}</text>`;
  return labels;
}

function beachRail(points, target, data, wind, kzn) {
  const beaches = points
    .filter((p) => p.k)
    .sort((a, b) => (kzn ? b.lat - a.lat : a.lon - b.lon));
  if (!beaches.length) return "";
  return `<div class="shoreRail" role="group" aria-label="Beaches in view, ${kzn ? "north to south" : "west to east"}">${beaches
    .map((p) => {
      const v = data.snap[p.k],
        temp = v?.sea_surface_temperature;
      return `<button class="shoreStop" data-a="locate:${p.id}" aria-label="Zoom to ${esc(p.name)}" aria-current="${p.id === target.id}">
    <span>${esc(p.name.split(" · ")[0])}</span>
    <small>${v ? `<b>${fmt(temp, "°C")}</b> · ${wind(v.wind_speed_10m)}` : esc(p.district) + " · Map"}</small></button>`;
    })
    .join("")}</div>`;
}

function shoreline(w, h, cx, cy, scale, reserve, features) {
  const fills = {
    land: "#193749",
    park: "#1c504c",
    water: "#0c344a",
    beach: "#ac9370",
  };
  let paths = {},
    names = [];
  for (let [
    kind,
    left,
    top,
    right,
    bottom,
    path,
    name,
    x,
    y,
    dx,
    dy,
  ] of features) {
    if (scale < 0.01 && kind !== "land") continue;
    if (
      left > cx + w / scale / 2 ||
      right < cx - w / scale / 2 ||
      top > cy + h / scale / 2 ||
      bottom < cy - h / scale / 2
    )
      continue;
    paths[kind] = (paths[kind] || "") + path;
    if (name && scale > 0.11) {
      let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (angle > 90) angle -= 180;
      if (angle < -90) angle += 180;
      if (Math.hypot(right - left, bottom - top) * scale > name.length * 6 + 10)
        names.push([
          kind,
          name,
          w / 2 + (x - cx) * scale,
          h / 2 + (y - cy) * scale,
          angle,
        ]);
    }
  }
  let seen = new Set(),
    text = "";
  for (let [kind, name, x, y, angle] of names.sort(
    (a, b) => Number(b[0] === "main") - Number(a[0] === "main"),
  )) {
    if (seen.has(name) || seen.size > 16) continue;
    let rad = (angle * Math.PI) / 180,
      size = name.length * 6.9;
    if (
      !reserve(
        x,
        y,
        Math.abs(Math.cos(rad)) * size + 13,
        Math.abs(Math.sin(rad)) * size + 17,
      )
    )
      continue;
    seen.add(name);
    text += `<text transform="translate(${x} ${y}) rotate(${angle})" dy="4" class="road ${kind}">${esc(name)}</text>`;
  }
  const path = (k, color, width, extra = "") =>
    paths[k]
      ? `<path d="${paths[k]}" fill="${fills[k] || "none"}" stroke="${color}" stroke-width="${width / scale}" ${extra}/>`
      : "";
  return `<g transform="translate(${w / 2} ${h / 2}) scale(${scale}) translate(${-cx} ${-cy})" stroke-linejoin="round" stroke-linecap="round">
${path("land", "#35c3c3", 14, 'stroke-opacity=".1"')}
${path("land", "#57d1d0", 2)}
${path("park", "none", 0)}${path("water", "#275c72", 1)}${path("beach", "#ebd6a6", 1)}
${scale > 0.07 ? path("path", "#709799", 1, 'stroke-dasharray="' + 2 / scale + " " + 4 / scale + '"') : ""}
${path("street", "#345367", scale > 0.23 ? 4 : 2)}
${path("main", "#102937", scale > 0.23 ? 8 : 5)}${path("main", "#58798b", scale > 0.23 ? 5 : 3)}</g>${text}`;
}

class Planner extends buildSessions({
  skyAt,
  panorama,
  icon,
  esc,
  ext,
  fmt,
  compass,
  date,
  clock,
  areas,
  city,
}) {
  safety() {
    if (this.s.region) return this.regionalSafety();
    let a = areas[this.slug] || {};
    return `<section class="watch"><div class="line"><b>Beach patrol</b>${ext(duty, "2026/27 roster")}</div>
<p class="${a.patrol ? "caution" : ""}">${a.guard ? "10:00–18:00 SAST · " + a.guard + "." : "No exact roster match here."} Check staffing and flags on site.</p>
<details><summary>${icon("flag")} Shark Spotters <small>Flag guide ⌄</small></summary>
<p>${a.spot ? "Area schedule · " + a.spot + (a.season ? " · Oct–Apr weekends, public and school holidays" : "") : "No matched area schedule"}. ${ext(spotting, "City programme")}</p>
<p>Live flag unknown. Check at the beach. City notices may be delayed. No flag means no spotter on duty.</p>
${[
  ["#fff", "White + siren", "Shark seen · leave water immediately"],
  ["#ff8278", "Red", "High shark alert"],
  ["#060c12", "Black", "Poor visibility for spotting"],
  ["#63d6a1", "Green", "Good visibility for spotting"],
]
  .map(
    ([c, k, v]) =>
      `<div class="legend"><i style="--dot:${c}"></i><b>${k}</b>${v}</div>`,
  )
  .join("")}
<div class="line">${ext(spotters + "spotting/flag-system/", "Flag meanings")}${ext(spotters + "shark-sightings/", "Sightings")}</div>
<p>Shark Spotters updates · ${ext("https://www.facebook.com/SharkSpotters/", "Facebook")} · ${ext("https://twitter.com/SharkSpotters", "X")}</p></details></section>`;
  }
  facilities() {
    const a = areas[this.slug] || {},
      dog = this.slug.includes("tidal-pool") ? "No dogs at tidal pools" : a.dog;
    return `<section class="facilities"><div class="tag">Local access and dog zones</div>
${[
  [
    "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(
        "Parking near " + this.s.name + ", Cape Town, South Africa",
      ),
    "Parking search",
    a.park || "Check parking nearby",
  ],
  [
    a.chair ? chairs : beachInfo,
    "Accessibility",
    [a.access, a.chair ? "Ask lifeguards about a beach wheelchair" : null]
      .filter(Boolean)
      .join(" · ") || "Confirm access with the City",
  ],
  [dogs, "Dog zones", dog || "Check City zone boundaries"],
]
  .map(([url, k, v]) =>
    ext(url, `<span><b>${k}</b><small>${v}</small></span>`, "row"),
  )
  .join("")}
<p>Local signs take priority. Facilities and award boundaries can vary along a beach.</p></section>`;
  }
  quickCompare() {
    const d = this.data,
      mode = this.mode || this.c.mode || "gentle",
      max = Number(this.c.wind_max ?? 35),
      min = Number(this.c.sea_min ?? 10);
    if (this.next == null) {
      const ends = d.selected
        .map((k) => d.air?.[k]?.sun?.[this.now.slice(0, 10)]?.[1])
        .filter(Boolean);
      this.next = ends.length && ends.every((t) => t <= this.now) ? 1 : 0;
    }
    const day = new Date(
      Date.parse(this.now.slice(0, 10) + "T00:00Z") +
        (this.next || 0) * 86400000,
    )
      .toISOString()
      .slice(0, 10);
    let rows = d.selected
      .map((k) => {
        let a = d.air?.[k],
          m = d.marine?.[k],
          sun = a?.sun?.[day],
          q = d.quality?.[k],
          reason;
        if (d.sites[k].region) reason = "Use weather-only session planner";
        else if (!d.alerts) reason = "City notices unavailable";
        else if (d.alerts.some((n) => !n.sites.length || n.unresolved || n.sites.includes(k)))
          reason = "Review City notice";
        else if (q?.flag !== "Green") reason = "Check City sample";
        else if (!sun?.[0] || !sun[1] || !m?.hours)
          reason = "Forecast incomplete";
        let pick,
          daylight = false,
          complete = false;
        if (!reason)
          for (let [t, h] of Object.entries(a.hours)) {
            if (
              !t.startsWith(day) ||
              t.slice(0, 13) < this.now.slice(0, 13) ||
              t < sun[0] ||
              t >= sun[1] ||
              this.now >= sun[1]
            )
              continue;
            daylight = true;
            let {
                wind_speed_10m: w,
                precipitation_probability: p,
                uv_index: u,
                weather_code: c,
              } = h || {},
              { sea_surface_temperature: f, swell_wave_height: s } =
                m.hours[t] || {};
            if (![w, p, u, c, f, s].every(Number.isFinite)) continue;
            complete = true;
            if (w > max || f < min || c >= 95) continue;
            const score =
              Math.abs(w - (mode === "breeze" ? 25 : 0)) *
                (mode === "warm" ? 0.65 : 1.8) +
              p * 0.7 +
              u * 2 +
              s * 5 -
              (mode === "warm" ? 6 : 1) * f;
            if (!pick || score < pick.score) pick = { t, w, p, u, f, s, score };
          }
        return {
          k,
          pick,
          reason:
            reason ||
            (!pick
              ? !daylight
                ? "No remaining daylight"
                : !complete
                  ? "Forecast incomplete"
                  : "Outside preferences or storms"
              : ""),
        };
      })
      .sort(
        (a, b) => (a.pick?.score ?? Infinity) - (b.pick?.score ?? Infinity),
      );
    return `<div class="line"><b>Best beach ${this.next ? "tomorrow" : "today"}</b><button class="btn" data-a="next">${this.next ? "Today" : "Tomorrow"} ${icon("arrow", 13)}</button></div>
<div class="days">${Object.entries(modes)
      .map(
        ([v, l]) =>
          `<button data-a="mode:${v}" aria-pressed="${v === mode}">${l}</button>`,
      )
      .join("")}</div>
<p>Wind ≤ ${this.wind(max)} · Water ≥ ${min}°C · Edit limits in card settings.</p>
${!rows[0]?.pick ? "<section>No matching daylight forecasts. Check the reasons below or change days.</section>" : ""}
${rows.map(({ k, pick: r, reason }, i) => `<button data-a="${r ? "forecast" : "details"}:${k}" class="rank ${i === 0 && r ? "first" : ""}">${i === 0 && r ? '<div class="tag">Closest forecast match</div>' : ""}<div class="line"><b>${esc(d.sites[k].name)}</b>${r ? "<strong>" + (r.t.slice(0, 13) === this.now.slice(0, 13) ? "This hour" : clock(r.t)) + "</strong>" : icon("arrow", 14)}</div>${r ? `<small>${fmt(r.f, "°C")} sea · ${this.wind(r.w)} wind · ${fmt(r.s, " m")} swell</small><small>Rain ${fmt(r.p, "%", 0)} · UV ${fmt(r.u, "", 1)}</small>` : `<small>${reason}</small>`}</button>`).join("")}
<p>Best daylight hour per favourite · SAST. Prefers lower rain, UV and swell. Breezy targets ${this.wind(25)}. City notices and missing or non-green samples exclude sites. A forecast match does not assess swimming safety.</p>`;
  }
  destinations() {
    const { phones = {}, phone_details: details = {}, phone } = this.data;
    const eligible = Object.keys(phones),
      saved = phone && Object.hasOwn(phones, phone);
    const duplicates = Object.values(details).some((x) => x.duplicate);
    const blocked = Object.values(details).filter(
      (x) => x.route === "unavailable",
    );
    const chosen = saved
      ? phone
      : !phone && eligible.length === 1 && !duplicates
        ? eligible[0]
        : null;
    const state = phone
      ? saved
        ? this.hasAlerts?"Alerts on":"Phone saved"
        : "Phone unavailable"
      : "Alerts off";
    return `<div class="phoneHead"><span>${icon("bell", 19)} Companion App</span><b class="${saved ? "enabled" : ""}">${state}</b></div>
    ${phone && !saved ? '<p class="phoneHint">Your saved phone is unavailable. Choose a replacement or turn off alerts.</p>' : ""}
    ${
      eligible.length
        ? `<fieldset class="receivers"><legend>Choose one phone</legend>
    ${duplicates ? '<p class="phoneHint">Matching names found. Each code identifies a separate registration. Test one and check the code on your phone before saving.</p>' : ""}
    ${eligible
      .map((id) => {
        const info = details[id] || {};
        return `<label class="receiver"><input type="radio" name="phone" value="${esc(id)}" ${id === chosen ? "checked" : ""}>
        <span><b>${esc((id === phone && this.data.nickname) || info.name || phones[id])}</b>
        <small>${esc(info.model || "Companion App")}${info.added ? " · Added " + esc(info.added) + " SAST" : " · Date unavailable"}</small>
        <small>${id === phone ? "Saved · " : ""}${info.route === "named" ? "Unique phone name" : info.route === "entity" ? "Device notification" : "Direct registration"}</small></span>
        ${info.code ? `<strong>${esc(info.code)}</strong>` : ""}</label>`;
      })
      .join(
        "",
      )}</fieldset><p class="phoneNote">Test sends one message without saving. Allow a minute between tests. Home Assistant can confirm submission only.</p>`
        : `<div class="phoneEmpty"><b>No available phone</b><p>Open the Companion App with this Home Assistant account. Check notification permissions, then refresh this dashboard.</p></div>`
    }
    ${
      blocked.length
        ? `<details class="blocked" ${eligible.length ? "" : "open"}><summary>Unavailable registrations · ${blocked.length}</summary>
    ${blocked.map((x) => `<p>${esc(x.name)} · ${esc(x.model)} · ${esc(x.code)}</p>`).join("")}
    <p>Check the phone’s notification entity and connection in Home Assistant. If only a shared notification action exists, give the active phone a unique name in Companion App settings. Shared actions are never used for duplicate names.</p></details>`
        : ""
    }`;
  }
  phoneStatus(text) {
    const f = this.el.querySelector(".phoneForm");
    if (!f) return;
    const selected = f.querySelector('input[name="phone"]:checked');
    const detail = this.data.phone_details?.[selected?.value];
    const link = f.elements.deep;
    if (link) {
      link.disabled = detail?.links === false;
      link.closest("label").nextElementSibling.textContent = link.disabled
        ? "Tap actions unavailable for this registration. Messages still work."
        : "Optional · Uses the current dashboard path when saved.";
    }
    for (const button of f.querySelectorAll(
      'button[data-a="push:test"],button[data-a="push:save"]',
    ))
      button.disabled = !selected || !!this.sending;
    f.querySelector("output").textContent =
      text ||
      (this.data.demo
        ? "Preview only · No messages sent"
        : !selected
          ? f.querySelector(".receiver")
            ? "Select a phone to continue"
            : "No available phone"
          : detail?.code
            ? "Selected · " + detail.code
            : "Phone selected");
  }

  bell() {
    const d = this.data,
      devices = Object.entries(d.phones || {}),
      list = (key, choices, on) =>
        Object.entries(choices)
          .map(
            ([k, v]) =>
              `<label><input type="checkbox" name="${key}" value="${esc(k)}" ${on.includes(k) ? "checked" : ""}>${esc(v)}</label>`,
          )
          .join("");
    return `<button class="btn" data-a="dialog:rules">Notification rules</button>${d.phone&&d.selected.includes(this.slug)?'<button class="btn" data-a="dialog:mute">Alert controls · '+esc(this.s.name)+'</button>':""}<form class="phoneForm">${this.destinations()}${this.journal()}${
      devices.length
        ? `<div class="phoneExtras"><label>Phone nickname<input type="text" name="nickname" maxlength="36" value="${esc(d.nickname)}" placeholder="Optional"></label><label><input type="checkbox" name="deep" ${d.path ? "checked" : ""}> Open this dashboard when tapping alerts</label><small>Optional · Compatible Companion App routes only. Uses the current dashboard path when saved.</small></div><label><input type="checkbox" name="actions" ${d.actions?"checked":""}>Include action buttons with dashboard links</label><label><input type="checkbox" name="outage" ${d.plan?.outage?"checked":""}>Six-hour forecast outage and recovery</label><h4>Beaches</h4><p>Save a phone alone, or choose beaches and events for alerts. Change alerts start silently. City notices can be delayed. Never rely on these alerts for emergencies.</p><div class="alertChoices">${list("beaches", Object.fromEntries(d.selected.map((k) => [k, d.sites[k].name])), d.phone ? d.watched : [this.slug])}
</div><h4>Notify me about</h4><div class="alertChoices">${list("events", Object.fromEntries(Object.entries(d.labels).filter(([event]) => d.selected.some((k) => !d.sites[k].region) || !["sample", "notice", "shark", "unlisted", "better", "worse"].includes(event))), d.events)}
</div><p>Sample and notice alerts cover Cape Town only. Shark notifications match City titles. No live flag feed.</p>${this.alertControls(list)}`
        : ""
    }
<div class="phoneFoot"><output role="status"></output><div class="actions">${d.phone ? '<button type="button" class="help" data-a="push:off">Turn off</button>' : ""}${devices.length ? '<button type="button" data-a="push:test">Test</button><button type="button" class="btn" data-a="push:save">Save alerts</button>' : ""}</div></div></form>`;
  }
  async push(action) {
    const f = this.el.querySelector("form"),
      out = f.querySelector("output"),
      info = new FormData(f),
      user = this.user;
    if (this.sending || (action === "save" && !f.reportValidity())) return;
    if (this.data.demo) {
      out.textContent = "Preview only · No messages sent";
      return;
    }
    this.sending = true;
    this.phoneStatus(
      action === "test" ? "Submitting test…" : "Updating alerts…",
    );
    try {
      const d = await this.h.callWS({
        type: "ha_beach_watch_cape_town/dashboard",
        action,
        phone: info.get("phone") || "",
        beaches: info.getAll("beaches"),
        events: info.getAll("events"),
        ...(action === "save"
          ? {
              plan: this.readPlan(info),
              actions:info.has("actions"),
              nickname: info.get("nickname") || "",
              path: info.get("deep") ? location.pathname : "",
            }
          : {}),
      });
      if (user !== this.user) return;
      if (action === "test")
        out.textContent =
          "Test submitted" +
          (d.code ? " · " + d.code : "") +
          ". Check your phone.";
      else {
        this.data = d;
        this.draw();
        let output = this.el.querySelector("output");
        if (output)
          output.textContent =
            action === "off" ? "Notifications off" : "Alerts saved";
      }
    } catch (e) {
      out.textContent = e.message || "Could not apply settings";
    } finally {
      this.sending = false;
      if (user === this.user)
        this.phoneStatus(
          this.el.querySelector(".phoneForm output")?.textContent,
        );
    }
  }

  shortcuts() {
    return `<div class="dayTools">
      <button data-a="heat">${icon("best",17)} Seven days</button>
      <button data-a="openFinder">${icon("coast",17)} Beach Finder</button>
      <button data-a="journeys">${icon("clock",17)} My trips</button>
      <button data-a="dialog:choice">${icon("tune",17)} Beach preferences</button>
      <button data-a="language" title="English / Afrikaans">${this.book.language==="af"?"English":"Afrikaans"}</button>
      </div><div class="bookStatus" aria-live="polite"></div>`;
  }
  localise() {
    const af=this.book.language==="af";
    this.el.lang=af?"af":"en";
    if(!af) return;
    // Translate known interface strings only. Keep provider content, names
    // and user-entered text in their original language.
    const words={
      "Minimum sea °C":"Minimum see °C","Maximum swell m":"Maksimum deining m","Minimum kt":"Minimum kn","Maximum kt":"Maksimum kn","Gust limit kt":"Rukwindperk kn","From hour":"Vanaf uur","Until hour":"Tot uur","Minimum hours":"Minimum ure",
      "Mon":"Ma","Tue":"Di","Wed":"Wo","Thu":"Do","Fri":"Vr","Sat":"Sa","Sun":"So","Best fit / 100":"Beste passing / 100","Best window":"Beste tydgleuf","Dated City tests":"Gedateerde stadstoetse","Wind & equipment":"Wind en toerusting","Offshore":"Aflandig","Onshore":"Aanlandig","Cross-shore":"Dwarswind",
      "Forecast hour up to 48 hours ahead":"Voorspellingsuur tot 48 uur vooruit",
      "Today":"Vandag","Tomorrow":"Môre","Activities":"Aktiwiteite","Forecast":"Voorspelling",
      "Planner":"Beplanner","Explore":"Verken","Guide":"Gids","Live":"Regstreeks",
      "Conditions":"Toestande","Sea °C":"See °C","Modelled":"Model","Sunrise":"Sonsopkoms","Sunset":"Sonsondergang",
      "Swell":"Deining","UV index":"UV-indeks","Tide":"Gety","Tide · rising":"Gety · stygend","Tide · falling":"Gety · dalend",
      "High":"Hoog","Low":"Laag","Daylight":"Daglig","Night":"Nag","Sea":"See","Current":"Stroom","Visibility":"Sigbaarheid",
      "Feels like":"Voel soos","Forecast changes":"Voorspellingsveranderinge","Forecast stability":"Bestendigheid",
      "Water history":"Watergeskiedenis","Rain & coastal notices":"Reën en kuskennisgewings",
      "Seven days":"Sewe dae","My trips":"My uitstappies","My beach trips":"My stranduitstappies","Beach preferences":"Strandvoorkeure",
      "No match through tomorrow":"Geen passing tot môre nie","Check filters and exclusions in Planner":"Sien filters en uitsluitings in die beplanner",
      "Top match":"Beste passing","Window open now":"Tydgleuf nou oop","Compare favourites":"Vergelyk gunstelinge",
      "Beach":"Strand","Session planner":"Sessiebeplanner","Quick comparison":"Vinnige vergelyking","Weekend":"Naweek",
      "Side by side":"Langs mekaar","Filters":"Filters","Plan a trip":"Beplan ’n uitstappie","Save trip":"Stoor uitstappie",
      "Trip alerts":"Kennisgewings","Travel minutes":"Reistyd in minute","Start":"Begin","End":"Einde",
      "Cancel trip":"Kanselleer uitstappie","Current forecast":"Huidige voorspelling","No longer matches":"Pas nie meer nie",
      "Time to leave":"Tyd om te vertrek","Window stops matching":"Tydgleuf pas nie meer nie",
      "New City notice":"Nuwe stadskennisgewing","Save beach preferences":"Stoor strandvoorkeure",
      "Reset this beach":"Stel strand terug","Find your next window":"Vind jou volgende tydgleuf",
      "Best window":"Beste tydgleuf","Compare beaches":"Vergelyk strande","Map":"Kaart","My equipment":"My toerusting",
      "Kitesurfing":"Vlieërplankry","Surfing":"Branderplankry","Swimming":"Swem","Stand-up paddling":"Staanroei",
      "Snorkelling":"Snorkel","Fishing":"Visvang","Kayaking":"Kajakvaart","Windsurfing":"Seilplankry","Dog walking":"Hondestap",
      "Family outing":"Gesinsuitstappie","Photography":"Fotografie","Beach running":"Strandhardloop","Whale watching":"Walviskyk",
      "Review City notice":"Lees die stadskennisgewing","Forecast unavailable":"Voorspelling nie beskikbaar nie",
      "No continuous window long enough":"Geen lang genoeg tydgleuf nie","Wind outside limits":"Wind buite perke",
      "Full screen":"Volskerm","Full screen charts":"Volskermgrafieke","Exit":"Verlaat","Whole coast":"Hele kus",
      "Activity":"Aktiwiteit","Samples":"Monsters","Notices":"Kennisgewings","Pins":"Spelde","Favourites":"Gunstelinge",
      "All sites":"Alle plekke","Toilets":"Toilette","Wheelchairs":"Rolstoele","Play":"Speel","Pause":"Wag","Now":"Nou",
      "No fit":"Pas nie","Notice":"Kennisgewing","No sample":"Geen monster","No coverage":"Geen dekking",
      "Weather only":"Slegs weer","Water sample":"Watermonster","City coastal notice":"Stad se kuskennisgewing",
      "Data sources":"Databronne","Phone alerts":"Foonkennisgewings","Activity preferences":"Aktiwiteitsvoorkeure",
      "Save preferences":"Stoor voorkeure","Reset":"Stel terug","Save alerts":"Stoor kennisgewings","Alerts on":"Kennisgewings aan",
      "Forecast charts":"Voorspellingsgrafieke","Tide estimates":"Getyramings","Wind & water":"Wind en water",
      "Mon":"Ma","Tue":"Di","Wed":"Wo","Thu":"Do","Fri":"Vr","Sat":"Sa","Sun":"So","Saturday":"Saterdag","Sunday":"Sondag",
      "From hour":"Vanaf uur","Until hour":"Tot uur","Minimum hours":"Minimum ure","Minimum sea °C":"Minimum see °C","Maximum swell m":"Maksimum deining m",
      "Collecting updates":"Versamel data","Steady":"Bestendig","Moderate":"Matig","Variable":"Wisselvallig",
      "Best fit / 100":"Beste passing / 100","Fit / 100":"Passing / 100","Open pin":"Maak speld oop","Blue Flag":"Blouvlag",
      "Mapped toilet required":"Toilet op kaart vereis","Beach wheelchair programme required":"Strandrolstoelprogram vereis",
      "Family facilities · toilets and listed patrol area":"Gesinsgeriewe · toilette en patrolliegebied",
      "Enable trip events for household automations":"Aktiveer uitstappiegebeure vir huisoutomatisering",
      "Enable wind, session and ranking events for household automations":"Aktiveer wind-, sessie- en rangordegebeure vir huisoutomatisering",
      "Choose beach":"Kies strand","Choose activity":"Kies aktiwiteit","Close":"Sluit","Next favourite":"Volgende gunsteling","Previous favourite":"Vorige gunsteling",
    };
    Object.assign(words,afCopy,{"Paused":"Onderbreek","Queued":"In die ry","Fit":"Passing","Quiet hours":"Stil ure","Phone changed":"Foon het verander","Weather only":"Slegs weer"});
    const known=x=>Object.hasOwn(words,x)?words[x]:x;
    const translate=s=>s.replace(/Gust ≤/g,"Rukwind ≤").replace(/(\d+\/\d+) packed/g,"$1 gepak").split(" · ").map(x=>Object.hasOwn(words,x)?words[x]:x
      .replace(/^(High|Low|Starts|Ends) in /,(_,k)=>({High:"Hoog",Low:"Laag",Starts:"Begin",Ends:"Eindig"}[k])+" oor ")
      .replace(/^(Air|Gust|Rain|Sunrise|Sunset|Kitesurfing|Wind|Swell|Green|Amber|Red|High|Low) (?=\d|[A-Z])/,(_,k)=>known(k)+" ")
      .replace(/^Wind from /,"Wind vanaf ").replace(/^Swell from /,"Deining vanaf ").replace(/^Current to /,"Stroom na ")
      .replace(/^(\d+) min ago/,"$1 min gelede").replace(/^(\d+) days? old/,"$1 dae oud").replace(/^(\d+) listed/,"$1 gelys")
      .replace(/(\d+) samples?$/,"$1 monsters").replace(/^Leave /,"Vertrek ").replace(/^(\d+) min travel/,"$1 min reistyd")
      .replace(/^(\d+) alerts/,"$1 kennisgewings").replace(/^(\d+) saved/,"$1 gestoor")
      .replace(/^(\d+) km from home/,"$1 km van die huis af").replace(/^Toilets near /,"Toilette naby ")
      .replace(/^First seen /,"Eerste keer gesien ").replace(/^Fetched (\d+) min ago/,"$1 min gelede ontvang")
      .replace(/^Weather only/,"Slegs weer").replace(/^Sample /,"Monster ").replace(/^Spread /,"Verskil ")
      .replace(/^Choose a time inside this window. Minimum /,"Kies ’n tyd binne dié tydgleuf. Minimum ")
      .replace(/^Up to (\d+) days. Turning this off clears completed trips./,"Tot $1 dae. Afskakeling vee vorige uitstappies uit.")
      .replace(/^Move (.+) (up|down)$/,(_,part,dir)=>"Skuif "+known(part)+(dir==="up"?" op":" af"))
      .replace(/^Last (\d+) days collected locally. A past result cannot establish conditions today./,"Laaste $1 plaaslik gestoorde dae. ’n Vorige uitslag kan nie vandag se toestande bevestig nie.")
      .replace(/(\d+) Dec\b/g,"$1 Des")).join(" · ");
    const tree=document.createTreeWalker(this.el,NodeFilter.SHOW_TEXT);
    for(let node=tree.nextNode();node;node=tree.nextNode()){
      const text=node.data.trim();
      if(!text || node.parentElement.closest("a[href] small,.privateText,[data-a^=editGroup],[data-a^=chooseGroup],.historyRow,.picker option,.journal .record,textarea,.pack .check,[data-a^=useProfile],.receiver strong,.profileBox option:not(:first-child),.strip.warn[href]")) continue;
      const translated=Object.hasOwn(words,text)?words[text]:translate(text);
      if(text!==translated) node.data=node.data.replace(text,translated);
    }
    for(const attr of ["aria-label","placeholder","aria-valuetext","title"]) for(const el of this.el.querySelectorAll("["+attr+"]")) {
      const key=el.getAttribute(attr),value=translate(key);
      if(value!==key) el.setAttribute(attr,value);
    }
  }

  get overlayMode() {
    return this.mapMode && this.mapMode !== "pins";
  }
  condition(k) {
    const d = this.data, mode = this.mapMode;
    if (!mode || mode === "pins" || !k || !d.sites[k]) return null;
    if (mode === "quality") {
      if (d.sites[k].region) return d.selected.includes(k) ? {value:"No coverage",angle:null,color:"#a9c1ce"} : null;
      const q=d.quality?.[k];
      if (!q) return d.selected.includes(k) ? {value:"No sample",angle:null,color:"#a9c1ce"} : null;
      const age=Math.round((Date.parse(this.now.slice(0,10))-Date.parse(q.date))/86400000);
      return {value:q.flag+" · "+age+"d", angle:null,
        color:age>7?"#b2c9d6":({Green:"#60e3b6",Red:"#ff8b79",Amber:"#ffc15a"}[q.flag]||"#b2c9d6")};
    }
    if (!d.selected.includes(k)) return null;
    if(mode==="fit"||mode==="kite") return this.mapFit(k);
    const t=this.mapTime;
    if(mode==="tide")return this.tidePin(k,t);
    const r={...d.air?.[k]?.hours?.[t],...d.marine?.[k]?.hours?.[t]};
    const [value, angle, color] = {
      wind: [this.wind(r.wind_speed_10m), r.wind_direction_10m, "#79f0d3"],
      swell: [
        fmt(r.swell_wave_height, " m"),
        r.swell_wave_direction,
        "#85caff",
      ],
      water: [fmt(r.sea_surface_temperature, "°C"), null, Number.isFinite(r.sea_surface_temperature)?`hsl(${clamp(210-(r.sea_surface_temperature-12)*15,12,215)} 86% 70%)`:"#a6b2c4"],
      uv: [fmt(r.uv_index), null, "#ffce86"],
    }[mode];
    return {
      value,
      angle: Number.isFinite(angle) ? (angle + 180) % 360 : null,
      color,
    };
  }
  layerMenu() {
    const mode = this.mapMode || "pins";
    return `<div class="modelHead"><div class="modelLayers">${Object.entries({
      pins: "Pins",
      wind: "Wind",
      swell: "Swell",
      water: "Sea °C",
      tide: "Tide",
      uv: "UV",
      fit: "Activity",
      kite: "Kite",
      quality: "Samples",
    })
      .map(
        ([k, n]) =>
          `<button data-a="model:${k}" aria-pressed="${mode === k}">${n}</button>`,
      )
      .join("")}</div>
    <button class="expandMap" data-a="wideMap">${this.fullMap ? "Exit" : "Full screen"}</button></div>`;
  }
  forecastRail() {
    if (!this.overlayMode) return "";
    const d = this.data;
    const rank=["fit","kite"].includes(this.mapMode);
    const title = this.mapMode==="tide"?"Estimated tide direction over the next hour":this.mapMode==="quality"?"Sample rating · age in days · grey if over a week old":
      this.mapMode==="fit" || this.mapMode==="kite" ? (this.mapMode==="kite"?"Kitesurfing":sports[this.activity])+" · matching window / 100":
      "Forecast favourites · Arrows show where wind or swell is going";
    return `${this.playback()}${this.mapTrack()}<small class="mapLegend">${title}</small>
    <div class="modelRail">${
      d.selected
        .filter((k) => d.sites[k].region === this.s.region)
        .map(k=>({k,m:this.condition(k)}))
        .sort((a,b)=>rank?(parseInt(b.m?.value)||0)-(parseInt(a.m?.value)||0):0)
        .map(({k,m},i) => {
          return `<button aria-current="${k === this.slug}" data-a="site:${k}"><small>${rank&&m?.value?.includes("/100")?"#"+(i+1)+" · ":""}${esc(d.sites[k].name)}</small><b>${m?.angle != null ? `<span style="transform:rotate(${m.angle}deg)">↑</span>` : ""}${esc(m?.value || "—")}</b></button>`;
        })
        .join("") || "<small>No forecast favourites in this region</small>"
    }</div>`;
  }
  centreBeach() {
    this.centre = project(this.s.lon, this.s.lat);
    this.zoom = 0;
    this.pin = this.slug;
    this.cluster = null;
  }
  mapAction(cmd, v) {
    if (cmd === "layer") {
      if (v === "wc") {
        if (
          ((this.s.region && this.zoom <= -3) || this.overlayMode) &&
          !this.explicitWC
        )
          this.layers.delete("wc");
        this.explicitWC = true;
      }
      this.layers.has(v) ? this.layers.delete(v) : this.layers.add(v);
      this.cluster = null;
      if (!this.layers.has("wc") && this.pin?.startsWith("wc-"))
        this.pin = this.slug;
    }
    if (cmd === "zoom") {
      this.cluster = null;
      if (v === "reset") this.centreBeach();
      else if (v === "coast") {
        this.zoom = -6;
        this.centre = this.s.region
          ? mapKey(this.s) === "kzn"
            ? project(30.84, -30.17)
            : project(22.19, -34.12)
          : project(18.59, -33.915);
        this.pin = this.slug;
      } else this.zoom = clamp(this.zoom + (v === "in" ? 1 : -1), -6, 4);
    }
    if (cmd === "pin") {
      const list = this.groups[v]?.list;
      if (!list) return;
      if (list.length > 1) {
        const coords = list.map((p) => project(p.lon, p.lat));
        this.centre = [0, 1].map(
          (i) => coords.reduce((a, b) => a + b[i], 0) / coords.length,
        );
        this.zoom = Math.min(4, this.zoom + 2);
        this.cluster = list.map((p) => p.id);
      } else this.locate(list[0]);
    }
    if (cmd === "locate") this.locate(this.catalogue.find((p) => p.id === v));
  }
  locate(p) {
    if (!p) return;
    this.cluster = null;
    this.pin = p.id;
    if (p.k) {
      this.slug = p.k;
      this.chosenHour = null;
      this.chartOrigin = null;
    }
    this.centre = project(p.lon, p.lat);
    this.zoom = p.k ? 0 : 1;
  }
  atlas() {
    if(this.nationalView) return this.nationalMap();
    if (!this.centre) {this.centreBeach();this.zoom=this.look.zoom??0;}
    const key = mapKey(this.s),
      kzn = key === "kzn",
      national = key === "national",
      vertical =
        kzn ||
        ["Northern Cape", "West Coast", "KZN · Far North"].includes(
          this.s.region,
        ),
      gr = !!this.s.region,
      features = maps[key];
    const d = this.data,
      overview = gr && this.zoom === -6,
      regional = gr && this.zoom <= -3;
    const a = new Set((this.layers ??= new Set(["fav", "alert", "wc"])));
    // Default to a clean regional overview until facilities are requested.
    if ((regional || this.overlayMode) && !this.explicitWC) a.delete("wc");
    const split = this.fullMap && window.innerWidth >= 980;
    const cardWidth = this.fullMap
      ? Math.min(window.innerWidth - 12, 1680)
      : this.el.clientWidth || this.atlasWidth || this.clientWidth || 360;
    // Leave more room for the inspector on short, landscape displays.
    const panelWidth = split
      ? clamp(cardWidth - 58 - 2 * (window.innerHeight - 208), 340, 500)
      : 0;
    const w = Math.max(
      245,
      Math.floor(cardWidth - (cardWidth > 570 ? 40 : 26) - (split ? panelWidth + 18 : 0)),
    );
    let h = this.fullMap
      ? clamp(
          window.innerHeight -
            (split ? (regional ? 202 : 142) : this.overlayMode ? (w < 570 ? 324 : 293) : 210),
          300,
          1050,
        )
      : overview && (vertical || (national && this.s.region === "Eastern Cape"))
        ? clamp(Math.round(w * 0.77), 365, 540)
        : overview
          ? Math.min(
              clamp(Math.round(w * 0.41), 188, 348),
              Math.floor((w - 56) * 0.83),
            )
          : regional
            ? clamp(Math.round(w * 0.49), 238, 376)
            : w < 470
              ? 364
              : clamp(Math.round(w * 0.61), 385, 490);
    // Keep the overview inside the actual image footprint without stretching
    // the terrain or cropping the northern and southern ends of the coast.
    const [x0, y0, spanX, spanY] = reliefBounds[key];
    if (this.zoom <= -3) {
      if (!gr)
        h = clamp(
          h,
          Math.ceil(66 + w / 2),
          Math.floor(((w - 62) * spanY) / 55500),
        );
      if (key === "garden")
        h = Math.min(h, Math.floor(((w - 56) * spanY) / 255000));
      if (kzn) h = Math.max(h, Math.ceil(86 + w * 210000 / spanX));
    }
    const localScale = Math.min(w / 1970, h / 2080);
    const regionPoints = national
      ? Object.values(d.sites)
          .filter((s) => s.region === this.s.region)
          .map((s) => project(s.lon, s.lat))
      : [];
    const limits = [0, 1].map((i) => {
      const v = regionPoints.map((p) => p[i]);
      return [Math.min(...v), Math.max(...v)];
    });
    const fit = national
      ? Math.min(
          (w - 64) / (limits[0][1] - limits[0][0] + 4000),
          (h - 94) / (limits[1][1] - limits[1][0] + 4000),
        )
      : kzn
        ? Math.min((w - 60) / 111000, (h - 86) / 210000)
        : Math.min((w - 56) / 255000, (h - 72) / 56000);
    const coastFit = gr ? fit : Math.min((w - 62) / 55500, (h - 66) / 73000);
    const scale = (this.mapScale = this.zoom <= -3
      ? Math.max(
          w / spanX,
          h / spanY,
          coastFit * (localScale / 4 / coastFit) ** ((this.zoom + 6) / 4),
        )
      : localScale * 2 ** this.zoom);
    if (overview)
      this.centre = national
        ? limits.map(([lo, hi]) => (lo + hi) / 2)
        : kzn
          ? project(30.84, -30.17)
          : project(22.19, -34.12);
    // Keep the entire viewport on the bundled hillshade while zooming or panning.
    if (this.zoom <= -3) {
      const dx = w / (2 * scale),
        dy = h / (2 * scale);
      const centre = this.zoom === -6 && !gr
        ? project(18.59, -33.915)
        : this.centre;
      this.centre = [
        clamp(centre[0], x0 + dx, x0 + spanX - dx),
        clamp(centre[1], y0 + dy, y0 + spanY - dy),
      ];
    }
    const [cx, cy] = this.centre;
    let xy = (x, y) => {
      const [u, v] = project(x, y);
      return [w / 2 + (u - cx) * scale, h / 2 + (v - cy) * scale];
    };
    let points = (this.catalogue = []),
      wcs = new Map(),
      nearby = [];
    for (const [k, s] of Object.entries(d.sites)) {
      if (s.region !== this.s.region) continue;
      const info = {...areas[k],award:s.award},
        alerts = (d.alerts || []).filter((n) => n.sites.includes(k));
      const kind = ["alert", "fav", "award", "spot", "chair", "all"].find(
        (t) =>
          a.has(t) &&
          (t === "alert"
            ? alerts.length
            : t === "fav"
              ? d.selected.includes(k)
              : t === "all" || info[t]),
      );
      const camera=a.has("camera")&&this.camera(k).length, trip=a.has("trip")&&this.trips.some(t=>t.site===k);
      if (camera || trip || kind || k === this.slug || (this.overlayMode && d.selected.includes(k)))
        points.push({
          ...s,camera,trip,
          k,
          id: k,
          t: kind || "selected",
          alerts,
          info,
        });
      for (let [dist, name, lat, lon] of s.wc) {
        const id = "wc-" + lat + "-" + lon;
        if (!wcs.has(id)) wcs.set(id, { id, name, lat, lon, t: "wc" });
        if (k === this.slug) nearby.push({ ...wcs.get(id), dist });
      }
    }
    if (a.has("wc")) points.push(...wcs.values());
    let target =
      points.find((p) => p.id === this.pin) ||
      points.find((p) => p.k === this.slug);
    const groups = (this.groups = []),
      occupied = [
        regional ? [0, 0, 42, 49] : [w - 60, 0, w, 152],
        [0, h - 32, w, h],
      ];
    function reserve(x, y, b, d) {
      const l = x - b / 2,
        t = y - d / 2,
        r = x + b / 2,
        u = y + d / 2;
      if (
        l < 5 ||
        t < 5 ||
        r > w - 5 ||
        u > h - 5 ||
        occupied.some(([a, b, c, d]) => l < c && r > a && t < d && u > b)
      )
        return false;
      occupied.push([l, t, r, u]);
      return true;
    }
    for(const p of points) if(p.k) p.reading=this.condition(p.k);
    const priority = (p) =>
      p === target
        ? 0
        : p.k === this.slug
          ? 1
          : p.reading
            ? 1.5
            : p.t === "alert" || (regional && p.t === "fav")
              ? 2
              : p.t === "wc"
                ? 4
                : 3;
    // A forecast is a single reading. Never fold another site's notice,
    // toilet or directory pin into it. A notice at the same site is a badge.
    function place(x, y) {
      return reserve(x, y, 40, 42) ? [x, y] : null;
    }
    function displace(x, y, limit) {
      for (let radius = 48; radius <= limit; radius += 42) {
        const steps = Math.ceil(radius / 5);
        for (let step = 0; step < steps; step++) {
          const angle = (2 * Math.PI * step) / steps;
          const pos = place(
            x + radius * Math.cos(angle),
            y + radius * Math.sin(angle),
          );
          if (pos) return pos;
        }
      }
    }
    for (const p of points.sort((a, b) => priority(a) - priority(b))) {
      const [x, y] = xy(p.lon, p.lat);
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const reading = p.reading;
      const close = groups.filter((g) => Math.hypot(g.x - x, g.y - y) < 41);
      const cluster = close.find((g) => !g.reading);
      let pos = !close.length && place(x, y);
      if (!pos && (reading || !cluster || this.zoom >= 0))
        pos = displace(x, y, reading ? 216 : 90);
      if (!pos && !reading) {
        // If controls or other pins take up all nearby space, keep the
        // directory entry accessible through the nearest regular group.
        const nearest = cluster || groups
          .filter((group) => !group.reading)
          .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
        if (nearest) {
          nearest.list.push(p);
          continue;
        }
        pos = displace(x, y, 216);
      }
      const [u, v] = pos || [x, y];
      const leader = pos && (u !== x || v !== y)
        ? `<path d="M${x} ${y}L${u} ${v}" stroke="#abcada" stroke-width="1.5" stroke-dasharray="3 2" pointer-events="none"/>`
        : "";
      groups.push({ x: u, y: v, leader, reading, list: [p] });
    }
    const shown = new Set();
    const pins =
      groups.map((g) => g.leader).join("") +
      groups
        .map(({ x, y, list, reading: m }, i) => {
          const p = list[0],
            n = list.length,
            selected = p === target,
            alert = list.some((o) => o.t === "alert");
          const colour =
            m?.color ||
            (alert
              ? layers.alert[1]
              : p.t === "selected"
                ? "#64e4d9"
                : layers[p.t][1]);
          let name =
            p.t === "wc"
              ? w > 410 && this.zoom >= 0
                ? p.name.replace(/ Public (Toilet|Ablution).*| \(.*/i, "")
                : ""
              : p.name;
          if (regional && p.k)
            name = name
              .split(" · ")[0]
              .replace(" Main Beach", "")
              .replace(" Beach", "");
          if (regional && p.k === "za-stjohns") name = "Second Beach";
          if (
            n > 1 &&
            !selected &&
            (!regional || p.t === "wc" || (key !== "garden" && p.t !== "fav"))
          )
            name = "";
          if (name.length > (w < 390 ? 23 : 32))
            name = name.slice(0, w < 390 ? 21 : 30) + "…";
          if (m)
            name = (w > 570 ? p.name.split(" · ")[0] + " · " : "") + m.value;
          let width = name.length * 7.1 + 18;
          const label = () =>
            name &&
            [
              [0, -38],
              [0, 38],
              [width / 2 + 23, 0],
              [-width / 2 - 23, 0],
              ...(regional || m
                ? [
                    [width / 2 - 12, -35],
                    [12 - width / 2, -35],
                    [width / 2 - 12, 35],
                    [12 - width / 2, 35],
                  ]
                : []),
            ].find(([u, v]) => reserve(x + u, y + v, width + 4, 27));
          let offset = label();
          if (!offset && m && name !== m.value) {
            name = m.value;
            width = name.length * 7.1 + 18;
            offset = label();
          }
          // Dense phone views sometimes only have room on the diagonal.
          if (!offset && m) {
            for (const dy of [-39, 39, -54, 54, -70, 70]) {
              const dx = [0, 22, -22, 44, -44, 66, -66].find((dx) =>
                reserve(x + dx, y + dy, width + 4, 27),
              );
              if (dx !== undefined) {
                offset = [dx, dy];
                break;
              }
            }
          }
          if (offset) shown.add(name);
          // Keep a reading inside the reserved hit area when even a short
          // label would collide with another pin or the edge of the map.
          let symbol;
          if (m && m.angle !== null) {
            const inset = offset ? "" : "translate(0 -6) scale(.65)";
            symbol = `<g transform="${inset} rotate(${m.angle})"><path class="flowArrow" fill="#062338" d="M0-10 8 7 0 4-8 7Z"/></g>`;
          } else if (n > 1 || (alert && !m) || p.t === "wc") {
            symbol = `<text class="symbol" y="4">${n > 1 ? n : alert ? "!" : "WC"}</text>`;
          } else {
            const inset = m && !offset ? "translate(-6,-12) scale(.5)" : "translate(-9,-9) scale(.75)";
            symbol = `<path transform="${inset}" d="${icons[p.t === "award" ? "flag" : "coast"]}" stroke="#062339" stroke-width="2.3" stroke-linecap="round" fill="none"/>`;
          }
          return `<g role="button" tabindex="0" aria-label="${esc(list.map((p) => p.name).join(", ") + (m ? " · " + m.value : "") + (alert ? " · City notice" : ""))}" data-a="pin:${i}" transform="translate(${x} ${y})">
      <title>${esc(list.map((p) => p.name).join(" · "))}</title>
      ${m && offset && Math.abs(offset[1]) >= 39 ? `<path d="M0 0L${offset.join(" ")}" stroke="${colour}" stroke-width="1.5"/>` : ""}
      ${selected ? `<circle r="25" fill="${colour}" fill-opacity=".2"/><circle r="19" fill="none" stroke="#fff" stroke-width="2"/>` : ""}
      <circle r="20" fill="transparent"/><circle class="centreDot" r="${n > 1 ? 15 : 13}" fill="${colour}" stroke="#052133" stroke-width="2.5"/>
      ${this.mapMode==="water"&&m&&m.value!=="—"?`<circle r="32" fill="${m.color}" opacity=".18" pointer-events="none"/>`:""}
      ${list.some(item=>item.camera)?'<g class="camBadge" transform="translate(-21,-18)"><rect width="16" height="13" rx="4" fill="#ffe4aa"/><circle cx="8" cy="6.5" r="4" fill="#12314a"/></g>':""}
      ${list.some(item=>item.trip)?'<path class="tripBadge" d="M10 17V3h12l-3 4 3 4H10" fill="#ffad7c" stroke="#321f18" stroke-width="1.5"/>':""}
      ${["wind","swell"].includes(this.mapMode) && m && m.angle!==null ? `<g class="stream" transform="rotate(${m.angle})" pointer-events="none"><path d="M-6 14v18M0 17v21M6 14v15" stroke="#83fbe0" stroke-linecap="round" stroke-width="2" stroke-dasharray="2 8"/></g>`:""}
      ${symbol}
      ${m && !offset ? `<rect x="-20" y="1" width="40" height="17" rx="5" fill="#061c2e" stroke="${colour}"/><text class="pinLabel insetValue" y="13" textLength="34" lengthAdjust="spacingAndGlyphs">${esc(m.value)}</text>` : ""}
      ${alert && m ? '<circle class="noticeBadge" cx="11" cy="-11" r="5" fill="#ff845f" stroke="#041c29"/>' : ""}
      ${offset ? `<g transform="translate(${offset.join(" ")})"><rect x="${-width / 2}" y="-12" height="24" width="${width}" rx="7" fill="#061c2ef5" stroke="${m?.color || colour}"/><text class="pinLabel" y="4">${esc(name)}</text></g>` : ""}</g>`;
        })
        .join("");
    let base, credit;
    if (features && (gr || this.zoom >= -2)) {
      base = regional
        ? regionalBackdrop(features, w, h, cx, cy, scale, key) +
          regionalLabels(
            d.sites,
            xy,
            reserve,
            w,
            h,
            scale,
            kzn,
            this.s.region,
            shown,
          )
        : shoreline(w, h, cx, cy, scale, reserve, features);
      credit = ext(
        "https://www.openstreetmap.org/copyright",
        "© OpenStreetMap contributors",
      );
    } else {
      base = `<image href="${root}cape.webp" x="${w / 2 + (x0 - cx) * scale}" y="${h / 2 + (y0 - cy) * scale}" width="${spanX * scale}" height="${spanY * scale}"/>`;
      for (let [lon, lat, label] of [
        [18.32, -33.76, "TABLE BAY"],
        [18.7, -34.22, "FALSE BAY"],
        [18.46, -33.925, "Cape Town"],
        [18.66, -33.83, "Durbanville"],
        [18.77, -34.04, "Somerset West"],
        [18.38, -34.12, "Noordhoek"],
      ]) {
        let [x, y] = xy(lon, lat);
        if (reserve(x, y, label.length * 8, 22))
          base += `<text class="town" x="${x}" y="${y}">${label}</text>`;
      }
      credit = "Mapzen · USGS · NOAA";
    }
    if (gr && !features) {
      base = "";
      credit = esc(this.s.region);
    }
    let bar =
      [
        5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000,
        100000,
      ]
        .filter((m) => m * scale < Math.min(93, w * 0.31))
        .at(-1) || 5;
    let meta = target.k
      ? [
          target.coast,
          target.info.award && "Blue Flag · " + target.info.award,
          target.info.chair && "Wheelchair programme",
          target.info.spot && "Shark Spotters area",
        ]
          .filter(Boolean)
          .join(" · ")
      : gr
        ? "Mapped toilet · Check access"
        : "Public toilet · City facility";
    let members = points.filter((p) => this.cluster?.includes(p.id));
    const visible = groups.flatMap((g) => g.list);
    const count = visible.filter((p) => p.k).length,
      facilities = visible.length - count;
    const controls = `<div class="tools">${[
      ["in", "Zoom in", "+"],
      ["out", "Zoom out", "−"],
      ["reset", "Centre on beach", icon("guide")],
    ]
      .map(
        ([k, n, c]) =>
          `<button data-a="zoom:${k}" aria-label="${n}" ${(k === "in" && this.zoom === 4) || (k === "out" && this.zoom === -6) ? "disabled" : ""}>${c}</button>`,
      )
      .join("")}</div>`;
    const toggles = `<div class="layers">${Object.entries(layers)
      .filter(([k]) => !gr || ["fav", "all", "wc", "award"].includes(k))
      .map(
        ([k, [v, c]]) =>
          `<button data-a="layer:${k}" aria-pressed="${a.has(k)}"><i style="--dot:${c}"></i>${v}</button>`,
      )
      .join("")}</div>`;
    const rail = this.forecastRail();
    return `<button class="zaOpen" data-a="za:all/reset">${icon("atlas",18)} South Africa · National map ${icon("arrow",15)}</button>${this.layerMenu()}${split ? `<div class="mapSplit" style="--panel:${panelWidth}px"><div>` : rail}<div class="maphead ${regional ? "regionHead" : ""}"><div class="switcher"><button data-a="zoom:reset" aria-pressed="${this.zoom >= -2}">Beach</button><button data-a="zoom:coast" aria-pressed="${this.zoom < -2}">Region</button></div>${regional ? controls : `<small>${visible.length} in view</small>`}</div>
    ${regional ? toggles : ""}
    <div class="sea ${this.overlayMode && this.mapMode!=="quality" && this.mapCaption().endsWith("Night")?"nightMap":""} ${regional ? "wide" : ""} ${this.zoom === -6 ? "overview" : ""}"><svg viewBox="0 0 ${w} ${h}" aria-label="${overview ? esc(this.s.region) + " beach map" : "Map around " + esc(this.s.name)}" role="group">${base}${pins}</svg>
    ${regional ? '<span class="north" aria-label="North is up">N<svg viewBox="0 0 18 20"><path fill="#e4fffc" d="M9 1 17 19 9 14 1 19Z"/><path fill="#52cfbf" d="M9 1 17 19 9 14Z"/></svg></span>' : controls}
    ${this.overlayMode&&this.mapMode!=="quality"?`<div class="mapBadge">${({fit:sports[this.activity],kite:"Kitesurfing",water:"Sea °C",tide:"Tide",wind:"Wind",swell:"Swell",uv:"UV"})[this.mapMode]} · ${this.mapCaption()}</div>`:""}<span class="scale" style="width:${bar * scale}px">${bar >= 1000 ? bar / 1000 + " km" : bar + " m"}</span><small>${regional ? "Mapzen · " : ""}${credit}</small></div>
    ${regional ? `<div class="overviewCount"><b>${count} ${count === 1 ? "beach" : "beaches"} in view${facilities ? " · " + facilities + " WC" : ""}</b><small>${count > 1 ? (vertical ? "North → South" : "West → East") : esc(this.s.region)}</small></div>${beachRail(visible, target, d, (v) => this.wind(v), vertical)}` : ""}
    ${(gr || this.zoom >= -2) && !features ? `<small>${this.streetError ? "Street detail unavailable" : "Loading local street detail…"}</small>` : ""}
    ${split ? '</div><div class="mapPanel">' + rail : ""}
    <div class="mapInfo"><div class="caption"><div class="tag">${target.k ? (gr ? "Beach reference point" : "Beach sampling point") : "Public toilet"}</div><b>${esc(target.name)}</b><small>${esc(meta)}</small></div>
    <div class="maplinks">${ext(satellite(target), "Google Maps · Satellite", "btn satellite")}${ext(map(target.lat, target.lon), "Open pin", "btn")}${target.k ? `<button class="btn" data-a="details:${target.k}">Guide ${icon("arrow", 13)}</button><button class="btn" data-a="activityAt:${target.k}">Activities</button>` : ""}</div></div>
    ${this.mapTools(target.k)}
    ${(target.alerts || []).map((n) => ext(city + "/alerts-dashboard/", icon("alert") + esc(n.title), "strip warn")).join("")}
    ${members.length > 1 ? `<h4>Zoomed group · Choose a location</h4>${members.map((p) => `<button class="row" data-a="locate:${p.id}">${esc(p.name)}${icon("guide")}</button>`).join("")}` : ""}
    ${regional ? "" : toggles}
    ${a.has("wc") ? `<h4>Toilets near ${esc(this.s.name)}</h4>${nearby.map((p) => `<div class="facility"><button data-a="locate:${p.id}"><b>WC</b><span>${esc(p.name)}<small>≈ ${p.dist} m straight line · Show on map</small></span></button>${ext(map(p.lat, p.lon), "Pin", "btn")}</div>`).join("") || "<p>No mapped toilet listed within 1.2 km.</p>"}` : ""}
    ${!gr && a.has("alert") && (!d.alerts || d.alerts.some((n) => !n.sites.length || n.unresolved)) ? ext(city + "/alerts-dashboard/", "Check unavailable or unmapped notices", "strip warn") : ""}
    <p>${this.zoom === -6 ? "Zoom in to pan." : "Drag to pan."} Tap a group to zoom. The selected beach stays visible with layers off. ${this.slug.startsWith("za-osm-") || (this.slug.startsWith("za-geo-") || this.s.kind==="custom") ? "Coastal reference only. Local street and facility detail may be missing. Check access locally." : gr ? "Coastal points are approximate. Check access locally." : "Sampling points can be offshore. Check access locally. Blue Flag includes pilots."}</p>${split ? "</div></div>" : ""}`;
  }
  pan() {
    const el = this.el.querySelector(".sea>svg");
    if (!el) return;
    const key = mapKey(this.s);
    if (!maps[key] && !this.streetError && !this.loadingShore) {
      this.loadingShore = true;
      pendingMaps[key] ??= fetch(root + key + ".json?v=2.5.0")
        .then((r) => {
          if (!r.ok) throw Error("Map unavailable");
          return r.json();
        })
        .then((d) => {
          if (!Array.isArray(d.features)) throw Error("Missing geometry");
          maps[key] = d.features;
        });
      pendingMaps[key]
        .catch(() => {
          if (key === mapKey(this.s)) this.streetError = true;
          delete pendingMaps[key];
        })
        .finally(() => {
          this.loadingShore = false;
          if (this.isConnected && this.tab === "atlas" && !this.dialog)
            this.draw();
        });
    }
    if (this.zoom === -6) return;
    el.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      const [cx, cy] = this.centre,
        scale = this.mapScale;
      let moved = false;
      el.onpointermove = (v) => {
        let dx = v.clientX - e.clientX,
          dy = v.clientY - e.clientY;
        if (!v.isPrimary || (Math.hypot(dx, dy) < 6 && !moved)) return;
        el.setPointerCapture(e.pointerId);
        moved = true;
        el.style.transform = "translate(" + dx + "px," + dy + "px)";
        this.centre = [
          key === "national"
            ? clamp(cx - dx / scale, -210000, 1360000)
            : this.s.region
              ? key === "kzn"
                ? clamp(cx - dx / scale, 1060000, 1220000)
                : clamp(cx - dx / scale, 205000, 475000)
              : clamp(cx - dx / scale, -18500, 40000),
          key === "national"
            ? clamp(cy - dy / scale, -820000, 120000)
            : this.s.region
              ? key === "kzn"
                ? clamp(cy - dy / scale, -550000, -295000)
                : clamp(cy - dy / scale, -5600, 56000)
              : clamp(cy - dy / scale, -50000, 32000),
        ];
      };
      el.onpointerup = el.onpointercancel = () => {
        el.onpointermove = null;
        if (moved) {
          this.cluster = null;
          this.draw();
        }
      };
    };
  }
}
class Beach extends coastal(studio(buildNational(explorer(experience(horizon(dayCardUI(Planner,{sports,icon,esc,fmt,date,skyAt,panorama,areas,landscape}),{sports,fmt,esc,date,icon,landscape,root,project,reliefBounds,compass,panorama}),{sports,fmt,esc,landscape,date,areas,icon}),{esc,icon,fmt,sports,landscape,local,compass,areas,ext,satellite,map}),{esc,fmt,icon,ext,root,project,clamp,reliefBounds,areas,landscape,beachScenes}),{esc,fmt,date,clock,icon,sports,compass,ext,cams,coastArt,beachScenes,landscape}),{esc,fmt,icon,sports,compass,date,clock,areas}) {
  static getConfigElement() {
    return document.createElement("beach-watch-cape-town-editor");
  }
  static getStubConfig() {
    return {};
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<link rel="stylesheet" href="${root}beach.css?v=2.5.0"><ha-card></ha-card>`;
    this.el = this.shadowRoot.querySelector("ha-card");
    this.bindStudio();
    this.bindCoastal();
    this.el.addEventListener("change",e=>{
      const key=e.target.dataset.section;
      if(!key)return;
      const hidden=new Set(this.look.hidden||[]);
      if(e.target.checked)hidden.delete(key);else hidden.add(key);
      this.saveView({hidden:[...hidden]});this.draw();
    });
    this.el.addEventListener("submit", (e) => e.preventDefault());
    this.el.addEventListener("click", (e) =>
      this.click(e.target.closest("[data-a]")?.dataset.a),
    );
    const explore = (event) => {
      const svg = event.target.closest("svg.multi");
      if (
        !svg ||
        (event.type === "pointermove" &&
          !svg.hasPointerCapture(event.pointerId))
      )
        return;
      const input = svg
        .closest(".instrument")
        .querySelector('input[type="range"]');
      if (!input) return;
      if (event.type === "pointerdown") svg.setPointerCapture(event.pointerId);
      const bounds = svg.getBoundingClientRect(),
        fraction = (event.clientX - bounds.left) / bounds.width;
      const inset = input.matches(".tideScrub") ? 22 / 596 : 18 / 576;
      input.value = String(
        Math.round(((fraction - inset) / (1 - 2 * inset)) * Number(input.max)),
      );
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    this.el.addEventListener("pointerdown", explore);
    this.el.addEventListener("pointermove", explore);
    this.el.addEventListener("input", (e) => {
      if(e.target.matches(".activityHour")){
        if(e.isTrusted){this.pausedAt=null;this.stopDay()}
        this.chosenHour=+e.target.value;
        e.target.setAttribute("aria-valuetext",String(this.chosenHour).padStart(2,"0")+":00 SAST");
        const cinema=this.el.querySelector(".cinemaBody");
        const panel=cinema||this.el.querySelector(".scenePanel");
        const old=panel?.querySelector(".panorama");
        if(cinema)cinema.innerHTML=this.cinemaBody();
        else {
          const plan=this.activityPlan();
          panel.innerHTML=this.scenePanel(plan,plan.hours[this.chosenHour]);
          this.centreTimeline(this.chosenHour);
          const details=this.el.querySelector(".fitExplanation");
          const open=details.querySelector("details")?.open;
          details.innerHTML=this.explainFit(plan,plan.hours[this.chosenHour]);
          if(open)details.querySelector("details").open=true;
        }
        this.fadeScene(panel.querySelector(".actionStage"),old);
        this.localise();
      }
      if (e.target.matches(".timeRail")) {
        this.stopPlay();
        this.updateMap(+e.target.value);
      }
      if (e.target.matches(".scrub")) this.scrubCompare(+e.target.value);
      if (e.target.matches(".tideScrub")) this.scrubTide();
    });
    this.el.addEventListener("change", (e) => {
      if (e.target.matches("[name=savedProfile]"))
        this.loadProfile(e.target.form);
      if (e.target.matches('input[name="phone"]')) {
        const alias = e.target.form.elements.nickname;
        if (alias)
          alias.value =
            e.target.value === this.data.phone ? this.data.nickname || "" : "";
        this.phoneStatus();
      }
      if(e.target.matches(".activityHour")){
        if(this.dialog!=="cinema"){
          const old=this.el.querySelector(".scenePanel .skyFade");
          this.draw();
          this.fadeScene(this.el.querySelector(".scenePanel .actionStage"),old);
          this.el.querySelector(".activityHour")?.focus({preventScroll:true});
        }
        return;
      }
      if (e.target.matches("select.sport")) {
        this.tripStart = null;
        this.sessionSelection=null;
        this.activeSport = e.target.value;
        this.saveView({lastSport:this.activity});
        this.chosenHour = null;
        this.draw();
        return;
      }
      if (e.target.matches(".preferences select[name=level]")) {
        this.preset(e.target.value);
        return;
      }
      if (e.target.matches(".picker select")) this.choose(e.target.value);
    });
    this.el.addEventListener("keydown", (e) => {
      if(this.dialog==="art" && ["ArrowLeft","ArrowRight"].includes(e.key)){
        e.preventDefault();
        this.click(e.key==="ArrowLeft"?"artStep:-1":"artStep:1");
        return;
      }
      if (["Enter", " "].includes(e.key) && e.target.matches("g[data-a]")) {
        e.preventDefault();
        this.click(e.target.dataset.a);
      }
    });
    this.el.addEventListener(
      "cancel",
      () => {
        this.dialog = null;
        this.stopPlay();
        this.fullMap = false;
        setTimeout(() => this.draw(), 0);
      },
      true,
    );
  }
  setConfig(c) {
    this.c = c;
    this.quickPanel=null;this.resetBeachDay();
    this.wxSite=null;
    this.nationalView=c.national===true;
    this.resetDiscovery();
    this.resetBrowser();
    this.centre = null;
    this.sessionSelection=this.familyPicks=null;
    this.activeSport = (this.hasQuickSwitch&&this.look?.lastSport)||c.activity||this.look?.lastSport||this.look?.activity;
    this.duel = null;
    this.side = false;
    this.chosenHour = null;
    this.outing = null;
    this.quick = false;
    this.mode = null;
    this.next = null;
    this.tab = Object.hasOwn(names, c.tab) ? c.tab : "coast";
    this.tripStart = null;
    this.slug = c.start||this.look?.start||(!c.variant&&!c.compact&&!c.widget?this.look?.recent?.[0]:null);
    this.lastDeep = null;
    this.stopPlay();
    this.mapOffset = 0;
    this.fullMap = this.tripTab = this.heatTab = false;
    this.expanded = false;
    this.draw();
  }
  getCardSize() {
    return this.c?.widget ? 3 : this.c?.compact ? 4 : 10;
  }
  getGridOptions() {
    return { columns: "full", rows: "auto", min_columns: 6 };
  }
  set hass(h) {
    this.h = h;
    this.el.classList.toggle("haDark", !!h.themes?.darkMode);
    if (this.profileUser !== (h.user?.id || "demo")) {
      this.homeLoaded=false;this.wxPair=this.compareKeys=this.journeyId=this.quickPanel=null;clearTimeout(this.homeTimer);
      this.hGroup=[];this.wxSite=this.hPeriod=null;this.resetBeachDay();
      this.profileUser = h.user?.id || "demo";
      this.resetDiscovery();
      this.resetBrowser();
      this.user = h.user?.id;
      this.key = null;
      this.dialog = null;
      this.data = null;
      this.readPrefs();
      this.readView();
      this.activeSport=(this.hasQuickSwitch&&this.look.lastSport)||this.c?.activity||this.look.lastSport||this.look.activity;
      this.slug=this.c?.start||this.look.start||(!this.c?.variant&&!this.c?.compact&&!this.c?.widget?this.look.recent?.[0]:null);
      this.tab=Object.hasOwn(names,this.c?.tab)?this.c.tab:"coast";
      this.tripTab=this.heatTab=this.side=false;
      this.draw();
    }
    if (
      this.tab === "cams" &&
      this.c?.station &&
      this.lastStation !== h.states[this.c.station]
    ) {
      this.lastStation = h.states[this.c.station];
      if (!this.dialog) this.draw();
    }
    if(this.wallSite && this.wallIdle!==this.wallSleeping() && this.data)this.draw();
    const inputs=[h.states[this.c?.warning_sensor],h.states[this.c?.travel_sensor]];
    if(inputs.some((v,i)=>v!==this.hInputs?.[i])&&!this.dialog&&this.data)this.draw();
    this.hInputs=inputs;
    const sensor = Object.values(h.states).find(
      (s) => s.attributes.beach_watch_cape_town,
    );
    if (!sensor || h.connected === false || sensor.state === "unavailable") {
      clearTimeout(this.recoverTimer);this.recoverTimer=null;this.recoverAttempts=0;
      this.key = null;
      this.data = null;
      this.dialog = null;
      this.draw();
      return;
    }
    if (this.user !== h.user?.id) {
      this.dialog = null;
      this.data = null;
      this.draw();
    }
    if (sensor !== this.key || this.user !== h.user?.id) {
      this.key = sensor;
      this.user = h.user?.id;
      this.fetchData();
    }
  }
  followLink = () => {
    const query=new URLSearchParams(location.search);
    const key=query.get("bw_beach"),view=query.get("bw_view"),trip=query.get("bw_trip");
    if (!key) {
      this.lastDeep = null;
      return;
    }
    if (
      this.data?.selected.includes(key) &&
      this.lastDeep !== key+view+trip &&
      !this.dialog
    ) {
      this.lastDeep = key+view+trip;
      if(view==="weatherMap")this.wxSite=key;
      this.slug = key;
      this.tab = view==="weatherMap"?"weatherMap":view==="tides"?"tides":["trips","alternatives"].includes(view)?"best":"coast";
      this.tripTab=this.tab==="best";this.heatTab=false;
      if(view==="mute"&&this.data.phone)this.dialog="mute";
      if(view==="reminder"&&trip){
        const saved=this.trips.find(t=>t.site===key&&t.id.endsWith(trip));
        if(saved){this.journeyId=saved.id;this.dialog="journey";}
      }
      this.expanded = true;
      this.draw();
      if(this.tripTab && trip){
        const target=Array.from(this.el.querySelectorAll("[data-trip]")).find(el=>el.dataset.trip.endsWith(trip));
        const focus=view==="alternatives"?target?.querySelector(".studioBar:last-child")||target:target;
        if(focus){focus.tabIndex=-1;focus.focus({preventScroll:true});focus.scrollIntoView({block:"center"});}
      }
    }
  };
  resizeMap = () => {
    if (this.fullMap && !this.dialog) this.draw();
  };
  updateConcierge = () => {
    if(!this.look||!this.data||this.data.demo)return;
    // Read only the signed-in user's keys. No visits or ratings travel in events.
    let view;
    try {view=JSON.parse(localStorage.getItem(this.storageKey+":view"))||{}} catch {return}
    let changed=false;
    for(const key of ["prepare","useJournal","interests"]){
      if(JSON.stringify(view[key])===JSON.stringify(this.look[key]))continue;
      this.look[key]=view[key];changed=true;
    }
    if(changed&&!this.dialog&&this.el.querySelector(".briefCard,.outlookCard,.outlookEmpty,.forYou,.pickCard,.quickDay"))this.draw();
  };
  connectedCallback() {
    window.addEventListener("bwza-preferences",this.updateConcierge);
    window.addEventListener("storage",this.updateConcierge);
    window.addEventListener("resize", this.resizeMap);
    window.addEventListener("location-changed", this.followLink);
    window.addEventListener("popstate", this.followLink);
    this.resize ??= new ResizeObserver((entries) => {
      let width = entries[0].contentRect.width;
      if (width !== this.atlasWidth) {
        this.atlasWidth = width;
        if (this.tab === "atlas" && width && !this.dialog) this.draw();
        if (this.tab === "coast" && width) this.alignFavourites();
        if (this.tab === "activities" && width) this.centreTimeline(this.sceneHour);
      }
    });
    this.resize.observe(this.el);
    this.visibilityObserver??=new IntersectionObserver(([entry])=>{
      this.visibleCard=entry.isIntersecting;
      this.el.classList.toggle("scenePaused",!entry.isIntersecting);
    });
    this.visibilityObserver.observe(this);
    document.addEventListener("visibilitychange", this.tickClock);
    window.addEventListener("pageshow", this.tickClock);
    this.tickClock();
    if (this.key) this.fetchData();
  }
  disconnectedCallback() {
    clearTimeout(this.homeTimer);
    this.clearCinema();
    this.clearHorizon();
    clearTimeout(this.rotateTimer);
    this.stopPlay();
    window.removeEventListener("bwza-preferences",this.updateConcierge);
    window.removeEventListener("storage",this.updateConcierge);
    window.removeEventListener("resize", this.resizeMap);
    window.removeEventListener("location-changed", this.followLink);
    window.removeEventListener("popstate", this.followLink);
    clearTimeout(this.loadingTimer);
    this.loadingTimer = null;
    this.resize?.disconnect();
    this.visibilityObserver?.disconnect();
    clearTimeout(this.recoverTimer);this.recoverTimer=null;
    document.removeEventListener("visibilitychange", this.tickClock);
    window.removeEventListener("pageshow", this.tickClock);
    this.stopClock();
  }
  async fetchData() {
    if (this.busy) {
      this.pending = true;
      return;
    }
    clearTimeout(this.recoverTimer);this.recoverTimer=null;
    this.busy = true;
    const revision=this.bookRevision;
    const key = this.key,
      user = this.user;
    try {
      const d = await this.h.callWS({
        type: "ha_beach_watch_cape_town/dashboard",
      });
      if (this.key === key && user === this.user) {
        if (revision!==this.bookRevision && this.data?.book) d.book=this.data.book;
        this.data = d;
        this.recoverAttempts=0;
        this.applyHome();
        this.restoreForecasts();
        this.error = null;
        this.followLink();
      }
    } catch (e) {
      if(this.key===key&&user===this.user){
        this.data = null;
        this.error = e?.message || "Unable to load Beach Watch ZA";
        // Let Core finish registering websocket commands after a restart.
        const n=this.recoverAttempts||0;
        if(n<5&&this.isConnected&&key){
          this.recoverAttempts=n+1;
          this.recoverTimer=setTimeout(()=>{
            if(this.isConnected&&this.key===key&&this.user===user&&this.h.connected!==false)this.fetchData();
          },Math.min(30000,2000*2**n));
        }
      }
    } finally {
      this.busy = false;
      if (this.pending) {
        this.pending = false;
        this.fetchData();
      }
      if (
        !["journey","arrange","gallery","theatre","finder","browser","bell", "prefs", "choice", "trip","move","wizard","custom","diary","groups","rules","family","art"].includes(this.dialog) ||
        !this.data ||
        !this.el.querySelector("dialog")
      )
        this.draw();
    }
  }
  choose(s) {
    if (!Object.hasOwn(this.data.sites, s)) return;
    this.tripStart = null;
    this.sessionSelection=null;
    this.streetError = false;
    if(this.slug!==s){
      this.outing=null;
      this.zaNote="";
      this.zaConfirm=false;
    }
    this.slug = s;
    this.wxSite=s;
    if(this.nationalView && this.tab==="atlas") this.focusNational(s);
    this.chosenHour = null;
    this.day = 0;
    if (this.tab === "atlas") {
      this.centreBeach();
    }
    this.expanded = true;
    this.stopPlay();
    const preferred=this.book.choices?.[s]?.sport;
    if (preferred&&this.tab!=="activities")this.activeSport=preferred;
    this.rememberBeach(s);
    this.draw();
  }
  click(a) {
    if (!a) return;
    if(this.data&&this.horizonClick(a))return;
    if(this.data&&this.experienceClick(a))return;
    this.pausedAt=null;
    if(a.startsWith("za:")) return this.nationalAction(a.slice(3));
    if(this.data&&this.coastClick(a))return;
    let [cmd, v] = a.split(":");
    if(this.data&&this.browserAction(cmd,v))return;
    if(cmd==="scrubHour"){
      this.chosenHour=+v;
      const open=this.el.querySelector(".fitExplanation details")?.open;
      this.draw();
      if(open)this.el.querySelector(".fitExplanation details").open=true;
      this.el.querySelector(".dayHour[aria-pressed=true]")?.focus({preventScroll:true});
      return;
    }
    if(["preferences","interest","onlySaved","outingMode","customiseBrief","prepare","useJournal"].includes(cmd))return this.suggestionControl(cmd,v);
    if(["tab","site","sessionDay","pickSession","weekPick","goPlan","visit","reviewPlan","journeys","compare","heat","saveChoice","clearChoice","useProfile","removeProfile"].includes(cmd))
      this.sessionSelection=null;
    const fromMap = this.tab === "atlas";
    if(cmd==="skipSetup")this.saveView({skipped:true});
    if(this.data&&this.studioClick(cmd,v,a.split(":")[2]))return;
    if (cmd === "savePrefs" || cmd === "resetPrefs")
      return this.savePrefs(cmd === "resetPrefs");
    if (cmd === "autoplay") {
      if (this.playing) return this.stopPlay();
      if (this.mapOffset>=48) this.updateMap(0);
      this.playing=true;
      this.el.querySelector('[data-a="autoplay"]').textContent=this.book.language==="af"?"Wag":"Pause";
      return this.playStep();
    }
    if (cmd === "mapNow") { this.stopPlay(); return this.updateMap(0); }
    if (this.playing) this.stopPlay();
    if (cmd==="tab" || (cmd==="model" && ["pins","quality"].includes(v))) this.mapOffset=0;
    if (cmd==="language") return this.editBook({op:"language",value:this.book.language==="af"?"en":"af"});
    if (cmd==="saveChoice" || cmd==="bookTrip") return this.saveBooking(cmd);
    if (cmd==="clearChoice") return this.editBook({op:"reset",site:this.slug});
    if (cmd==="cancelTrip") {
      if (this.confirmTrip!==v) {
        this.confirmTrip=v;
        this.el.querySelector(`[data-a="cancelTrip:${v}"]`).textContent=this.book.language==="af"?"Bevestig kansellasie":"Confirm cancellation";
        return;
      }
      return this.editBook({op:"cancel",id:v});
    }
    this.confirmTrip=null;
    if (cmd==="book") {
      this.bookingIndex=+v;
      this.dialog="trip";
    }
    if (cmd==="visit") {
      this.tab="activities";
      this.slug=v;
      this.activeSport=a.split(":")[2];
      this.outing=+a.split(":")[3];
      this.chosenHour=+a.split(":")[4];
      this.tripStart=null;
    }
    if(["heat","journeys","compare","reviewPlan"].includes(cmd)){
      this.forYou=cmd==="compare" && v==="you";
      if(this.forYou)this.expanded=true;
      this.todayRank=cmd==="compare" && v==="today";
      this.heatTab=cmd==="heat";
      this.tripTab=cmd==="journeys";
      this.side=this.weekView=this.quick=false;
      this.tab="best";
    }
    if (cmd === "compare") {
      this.quick = v === "quick";
      this.weekView = v === "week";
      this.side = v === "side";
    }
    if (cmd === "model") {
      this.mapMode = v;
      this.cluster = null;
      if (this.pin?.startsWith("wc-") && !this.explicitWC) this.pin = this.slug;
    }
    if (cmd === "wideMap") this.fullMap = !this.fullMap;
    if (cmd === "duel")
      this.duel = this.duel.includes(v)
        ? this.duel.filter((k) => k !== v)
        : [...this.duel, v].slice(0, 3);
    if (
      [
        "weekPick",
        "pickSession",
        "tab",
        "sessionDay",
        "site",
        "goPlan",
      ].includes(cmd)
    )
      this.tripStart = null;
    if (cmd === "reviewPlan") {
      this.heatTab=this.tripTab=false;
      this.quick = this.weekView = this.side = false;
      this.outing = this.tripStart = null;
      this.tab = "best";
    }
    if(cmd==="sportHour"){
      this.activeSport=v;
      this.chosenHour=this.sceneHour;
      this.sessionSelection=null;
    }
    if (cmd === "goPlan"||cmd==="atBeach") {
      this.sessionSelection=null;
      this.tripStart = cmd==="atBeach"?null:this.readyAt(v);
      const [, , sport, offset, h, source] = a.split(":");
      if(source?.startsWith("slot")){
        const slot=this.briefSlots?.[Number(source.slice(4))];
        if(!slot||slot.k!==v||slot.sport!==sport||slot.offset!==+offset)return this.draw();
        this.sessionSelection=slot;
      }
      if(source==="suggested")this.sessionSelection=this.shortlist?.find(p=>p.k===v&&p.sport===sport);
      if(source==="familyPick")this.sessionSelection=this.familyPicks.get(v);
      this.slug = v;
      this.activeSport = sport;
      this.outing = +offset;
      this.chosenHour = +h;
      this.tab = "activities";
      this.expanded = true;
    }
    if (cmd === "metric") this.metric = v;
    if (cmd === "weekPick") {
      this.outing = Number(a.split(":")[2]);
      this.slug = v;
      this.tab = "activities";
      this.chosenHour = null;
    }
    if (cmd === "slot") this.chosenHour = Number(v);
    if (cmd === "sessionDay") {
      this.outing = Number(v);
      this.chosenHour = null;
    }
    if (cmd === "pickSession") {
      this.outing = this.sessionIndex;
      this.tab = "activities";
      this.slug = v;
      this.chosenHour = null;
    }
    if (cmd === "retry") return this.fetchData();
    if (cmd === "push") return this.push(v);
    if (cmd === "mode") this.mode = v;
    if (cmd === "next") this.next = this.next ? 0 : 1;
    if (cmd === "forecast") {
      this.tab = "tides";
      this.slug = v;
      this.day = this.next || 0;
    }
    if (cmd === "details") {
      this.tab = "guide";
      this.slug = v;
    }
    if (["zoom", "pin", "layer", "locate"].includes(cmd))
      this.mapAction(cmd, v);
    if(cmd==="activityAt" && Object.hasOwn(this.data.sites,v)){
      this.tab="activities";
      this.outing=null;
      this.zaConfirm=false;
      return this.choose(v);
    }
    if (cmd === "site") return this.choose(v);
    if (cmd === "tab") {
      this.zaConfirm=false;
      if (v === "activities" && this.tab !== v) this.outing=this.chosenHour=null;
      if (v === "atlas" && this.tab !== "atlas") {
        this.centreBeach();
        this.zoom=this.look.zoom??0;
        this.streetError = false;
      }
      if(v==="weatherMap"&&this.data.selected.includes(this.slug))this.wxSite=this.slug;
      this.tab = v;
      if (v === "best") this.next = null;
      this.expanded = true;
      this.day = 0;
      if (
        v === "best" &&
        !this.data.selected.includes(this.slug)
      )
        this.slug = this.data.selected[0];
    }
    if (cmd === "turn") {
      const next = this.nextTurn(this.now);
      this.expanded = true;
      this.tab = "tides";
      this.day = next
        ? (Date.parse(next.time.slice(0, 10)) -
            Date.parse(this.now.slice(0, 10))) /
          86400000
        : 0;
    }
    if (cmd === "day") this.day = Number(v);
    if(cmd==="dialog" && v==="art"){
      this.artKey=this.artFor(this.slug).key;
      this.artWide=false;
    }
    if(cmd==="artStep" || cmd==="artSize"){
      const keys=Object.keys(beachScenes);
      if(cmd==="artStep")this.artKey=keys[(keys.indexOf(this.artKey)+Number(v)+keys.length)%keys.length];
      else this.artWide=!this.artWide;
      const viewer=this.el.querySelector(".artBody");
      viewer.innerHTML=this.artBody();
      viewer.querySelector(`[data-a="${a}"]`)?.focus();
      return;
    }
    if(cmd==="artVisit") {
      this.dialog=null;
      this.el.querySelector("dialog")?.close();
      return this.click("details:"+this.artKey);
    }
    if (cmd === "dialog") this.dialog = v;
    if (cmd === "close") {
      this.dialog = null;
      this.el.querySelector("dialog")?.close();
    }
    if (cmd === "compact"){
      this.expanded = false;
      if(!this.data.selected.includes(this.slug))this.slug=this.data.selected[0];
    }
    this.draw();
    // Only explicit navigation should move the dashboard. Leave
    // the reader in place on data updates, minute ticks and filter changes.
    const destination = {
      compare: v==="today"||v==="you" ? ".plannerNav" : fromMap && v === "side" ? ".duel" : null,
      heat: ".plannerNav",
      journeys: ".plannerNav",
      visit: ".sessionHero",
      goPlan: ".sessionHero",
      atBeach: ".sessionHero",
      sportHour: ".sessionHero",
      weekPick: ".sessionHero",
      pickSession: ".sessionHero",
      reviewPlan: ".subtabs",
      forecast: ".picker",
      details: ".picker",
    }[cmd];
    if (destination) {
      const section = this.el.querySelector(destination);
      if (!section) return;
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
      section.scrollIntoView({
        block: "start",
        inline: "nearest",
        behavior: "instant",
      });
    }
  }
  wind(v) {
    return fmt(
      this.c.knots && Number.isFinite(v) ? v / 1.852 : v,
      this.c.knots ? " kt" : " km/h",
      0,
    );
  }
  get s() {
    return this.data.sites[this.slug];
  }
  get r() {
    return this.data.snap[this.slug] || {};
  }
  get now() {
    // The offline demo has a fixed, selectable time.
    return (this.data.demo ? this.data.now : sast(Date.now())).slice(0, 16);
  }
  get marine() {
    return this.data.marine?.[this.slug];
  }
  get air() {
    return this.data.air?.[this.slug];
  }
  nextTurn(now) {
    return this.marine?.turns?.find((t) => t.time.slice(0, 16) > now);
  }
  tideReading(now) {
    const turn = this.nextTurn(now);
    if (!turn) return ["Tide", "—", "No turn data"];
    return [
      turn.kind === "High" ? "Tide · rising" : "Tide · falling",
      "≈ " + clock(turn.time),
      turn.kind + " " + untilTurn(now, turn.time),
    ];
  }
  stopClock() {
    clearTimeout(this.minuteTimer);
    this.minuteTimer = undefined;
  }
  scheduleClock() {
    this.stopClock();
    if (
      !this.isConnected ||
      document.hidden ||
      !this.data ||
      this.data.demo ||
      !this.el.querySelector(".wallScene, .quickDay, .shorePanel, .hWeek, .hBrief, .wxView, .hero, .turns, .mini, .smallActivity, .activityTools, .sessionTicker, .liveReadings, .tripRank, .forYou, .fetchStrip")
    )
      return;
    // Align each tick to the wall clock, including after a delayed callback.
    this.minuteTimer = setTimeout(this.tickClock, 60000 - (Date.now() % 60000));
  }
  // Patch only time-dependent content. Leave forms, focus, maps and scroll intact.
  tickClock = () => {
    this.scheduleClock();
    if (this.minuteTimer === undefined) return;
    const now = this.now;
    if(this.dialog==="journey"){
      const node=this.el.querySelector(".journeyTime");
      if(node){
        const template=document.createElement("template");
        template.innerHTML=this.journey();node.textContent=template.content.querySelector(".journeyTime")?.textContent||"Review trip";
      }
    }
    if(!this.dialog&&this.isTemporary()&&this.temporary.get(this.slug).expires<=Date.now())return this.draw();
      if(this.wallSite&&this.el.querySelector(".wallScene")){
       if(this.wallIdle)return;
       const label=this.el.querySelector(".wallTime b");
       if(label.textContent.slice(0,2)!==now.slice(11,13))return this.draw();
       label.textContent=now.slice(11);this.updateWallTrip();return;
      }
    if(!this.dialog&&!this.el.matches(":focus-within")&&!this.el.querySelector("details[open]")){
      if(this.dayTimer||this.wxTimer)return;
      if(this.el.querySelector(".quickDay,.shorePanel,.hWeek,.hSolo")||this.c.variant==="briefing"&&!this.expanded)return this.draw();
      const brief=this.el.querySelector(".hBrief");
      if(brief){
        this.hPicks=[];brief.outerHTML=this.briefing();
        const hours=this.el.querySelector(".hHours");
        if(hours){const x=hours.scrollLeft;hours.outerHTML=this.hourStrip();this.el.querySelector(".hHours").scrollLeft=x}
        this.localise();
      }
      if(!this.wxOffset)this.paintWeather();
    }
    const rank=this.el.querySelector(".tripRank,.forYou");
    if(rank&&!this.dialog&&!rank.matches(":focus-within")&&!rank.querySelector("details[open]")){
      rank.outerHTML=this.forYou?this.forYouPanel():this.rankToday();
      this.localise();
    }
    const live=this.el.querySelector(".liveReadings");
    if(live)live.innerHTML=this.liveReadings();
    if(this.el.querySelector(".cinemaCard")&&!this.runningDay&&this.reelHour==null)this.setFilmHour(null);
    if(!this.dialog&&this.el.querySelector(".smallActivity")){
      const living=this.el.querySelector(".livingCard time");
      if(living&&living.textContent.slice(0,2)===clock(now).slice(0,2)){
        const scene=this.el.querySelector(".livingCard .panorama");
        const sun=this.air?.sun?.[now.slice(0,10)];
        if(scene.dataset.light===lightAt(now,sun)&&scene.dataset.sky===skyAt(now,sun,this.air?.hours?.[now.slice(0,13)+":00"]?.weather_code)){
          living.textContent=clock(now);
          return;
        }
      }
      if(!this.el.matches(":focus-within"))return this.draw();
    }
    const tools=this.el.querySelector(".activityTools");
    if(tools&&!this.dialog&&!tools.matches(":focus-within")){
      tools.outerHTML=this.activitySummary();
    }
    const countdown = this.el.querySelector(".sessionTicker");
    if (countdown) countdown.textContent = this.countdown();
    const mini = this.el.querySelector(".mini small:last-child");
    if (mini) {
      mini.textContent = this.tideReading(now).join(" · ");
      const art = this.el.querySelector(".mini .panorama");
      const sun = this.air?.sun?.[now.slice(0, 10)];
      if (art && (art.dataset.light !== lightAt(now,sun) ||
          art.dataset.sky !== skyAt(now,sun,this.r.weather_code))) art.outerHTML = this.beachArt(now);
    }
    const pick = this.el.querySelector(".pickCard");
    if (pick && !pick.matches(":focus")) {
      const reasons=pick.nextElementSibling;
      pick.outerHTML = this.picks();
      if (reasons?.matches(".bwPanel")&&!reasons.open)reasons.outerHTML=this.explain();
    }
    const hero = this.el.querySelector(".hero");
    if (hero) {
      const day = now.slice(0, 10);
      if (
        hero.dataset.day !== day ||
        hero.dataset.light !== lightAt(now, this.air?.sun?.[day]) ||
        hero.querySelector(".panorama").dataset.sky !== skyAt(now, this.air?.sun?.[day], this.r.weather_code)
      ) {
        const old=hero.querySelector(".panorama");
        hero.outerHTML = this.scene(now);
        this.fadeScene(this.el.querySelector(".hero"),old);
      } else {
        hero.querySelector("time").textContent = clock(now);
      }
      const tile = this.el.querySelector('.grid [data-a="turn"]');
      const [label, time, remaining] = this.tideReading(now);
      if(!tile)return;
      tile.querySelector("small span").textContent = label;
      tile.querySelector("b").textContent = time;
      tile.querySelector(".detail").textContent = remaining;
    } else {
      const plot = this.el.querySelector(".rollPlot");
      if (plot) {
        plot.innerHTML = this.rollingContent();
        this.scrubTide();
      }
      const next = this.nextTurn(now);
      for (const turn of this.el.querySelectorAll(".turns [data-turn]"))
        turn.classList.toggle("upNext", turn.dataset.turn === next?.time);
    }
    if(this.tab==="atlas" && this.overlayMode && !this.mapOffset && !this.playing && !this.dialog && this.mapMode!=="quality" && this.renderedHour!==this.now.slice(0,13)) { this.renderedHour=this.now.slice(0,13);this.updateMap(0); }
    if (this.data?.book && this.trips.length!==this.book.trips?.length && !this.dialog) {
      this.data.book.trips=this.trips;
      if(this.tab==="coast"||this.tab==="best") this.draw();
    }
    this.localise();
  };
  advice() {
    if (this.s.region)
      return municipalReport(this.slug,this.s,ext,esc) + ext(
        this.s.source,
        icon("alert") +
          `<span><b>${esc(this.s.region)} · ${this.s.district === "eThekwini" ? "Check municipal water results" : "Check local updates"}</b><small>Weather and marine forecasts only. No live closure, water test or flag feed.</small></span>`,
        "strip warn",
      );
    let d = this.data,
      q = d.quality?.[this.slug],
      notes = d.alerts?.filter(
        (a) => a.sites.includes(this.slug) || !a.sites.length || a.unresolved,
      );
    return `${notes?.map((n) => ext(city + "/alerts-dashboard/", icon("alert") + `<span><b>${shark(n.title) ? "Shark notice · City" : n.sites.includes(this.slug) ? "City coastal notice" : "City notice · Check affected sites"}</b><small>${esc(n.title)}</small></span>`, "strip warn")).join("") || ""}
${!notes ? ext(city + "/alerts-dashboard/", "City notices unavailable · Check City alerts", "strip warn") : ""}
${ext(city + "/" + this.slug + "/", icon("water") + `<span><b>Water sample · ${date(q?.date)} ${q?.date?.slice(0, 4) || ""}</b>${this.sampleAge(q)}<small>${q ? fmt(q.count, " cfu/100 ml", 0) + " · 365 days " + esc(q.annual || "unrated") : "Results unavailable"}</small></span><strong class="flag ${["Green", "Red", "Amber"].includes(q?.flag) ? q.flag : ""}">${esc(q?.flag || "Unknown")}</strong>`, "strip")}
<p class="fine">Samples describe past conditions. Check ${ext(city + "/alerts-dashboard/", "City alerts")} and beach flags before entering the water.</p>`;
  }
  beachArt(now) {
    return panorama(this.artFor(this.slug), now, this.air?.sun?.[now.slice(0,10)], this.r);
  }
  scene(now) {
    const { s, r, air } = this,
      sun = air?.sun?.[now.slice(0, 10)],
      light = lightAt(now, sun),
      code = r.weather_code;
    return `<div class="hero" data-day="${now.slice(0, 10)}" data-light="${light}">${this.beachArt(now)}
      ${this.seaOverlay()}<div class="tag">${esc(s.coast)} · <time>${clock(now)}</time> SAST</div>
      <h2>${esc(s.name)}</h2>
      <div class="temp">${fmt(r.sea_surface_temperature, "°", 1)}<span>Sea °C<small>Modelled</small></span></div>
      <div class="line">${weatherSymbol(code, light)} ${fmt(r.temperature_2m, "°C")} air · ${weather(code)}</div>
      ${sun?.[0] && sun[1] ? `<div class="sunline"><span>${icon("rise", 17)} Sunrise <b>${clock(sun[0])}</b></span><span>${icon("set", 17)} Sunset <b>${clock(sun[1])}</b></span></div>` : ""}
    </div>`;
  }
  hero() {
    const { r, now, air, marine } = this;
    const tiles = [
      [
        "tides",
        ...this.tideReading(now),
        trend(marine?.hours, "sea_level_height_msl", now),
      ],
      [
        "coast",
        "Swell",
        fmt(r.swell_wave_height, " m"),
        compass(r.swell_wave_direction) +
          " · " +
          fmt(r.swell_wave_period, " s"),
        trend(marine?.hours, "swell_wave_height", now),
      ],
      [
        "wind",
        "Wind · " + compass(r.wind_direction_10m),
        this.wind(r.wind_speed_10m),
        "Gust " + this.wind(r.wind_gusts_10m),
        trend(air?.hours, "wind_speed_10m", now),
      ],
      [
        "sun",
        "UV index",
        fmt(r.uv_index),
        "Rain " + fmt(r.precipitation_probability, "%", 0),
        trend(air?.hours, "uv_index", now),
      ],
    ];
    return `${this.scene(now)}
    ${this.c.compact&&!this.expanded?"":this.hourStrip()}
    ${this.c.compact && !this.expanded ? "" : this.favouriteRail()}
    <div class="outlook"><b>Conditions</b>${this.c.compact&&!this.expanded?"":`<button class="inlinePlot" data-a="dialog:timeline">${icon("clock",14)} 24 h</button>`}<button data-a="tab:tides">${tiles.some((t) => t[4]) ? "12h trends · " : ""}Forecast ${icon("arrow", 15)}</button></div>
    <div class="grid">${tiles.map(([ic, k, v, x, plot]) => `<button data-a="${ic === "tides" ? "turn" : "tab:tides"}"><small>${icon(ic, 17)}<span>${esc(k)}</span></small><b>${esc(v)}</b><small class="detail">${esc(x)}</small>${plot}</button>`).join("")}</div>`;
  }
  tides() {
    const d = this.day || 0,
      day = new Date(
        Date.parse(this.now.slice(0, 10) + "T00:00Z") + d * 86400000,
      )
        .toISOString()
        .slice(0, 10);
    const sea = this.marine,
      air = this.air,
      grid = sea?.grid;
    const dist = grid
      ? Math.round(
          Math.hypot((grid[0] - this.s.lat) * 111, (grid[1] - this.s.lon) * 92),
        )
      : "—";
    const times = Array.from(
      { length: 24 },
      (_, i) => day + "T" + String(i).padStart(2, "0") + ":00",
    );
    const levels = times.map((t) => sea?.hours[t]?.sea_level_height_msl);
    const turns = (sea?.turns || []).filter((t) => t.time.startsWith(day));
    const nextTurn = this.nextTurn(this.now);
    const lo = Math.min(-0.2, ...levels, ...turns.map((t) => t.level)),
      hi = Math.max(0.2, ...levels, ...turns.map((t) => t.level));
    const x = (hour) => 22 + hour * 23;
    const y = (value) => 124 - ((value - lo) / (hi - lo)) * 92;
    const hourAt = (time) =>
      Number(time.slice(11, 13)) + Number(time.slice(14, 16)) / 60;
    const path = levels
      .map((value, i) => (i ? "L" : "M") + x(i) + " " + y(value))
      .join(" ");
    const hour = Number(this.now.slice(11, 13));
    const chart = levels.every(Number.isFinite)
      ? `<svg class="chart" viewBox="0 0 596 160" role="img" aria-label="Estimated hourly sea level in metres relative to mean sea level. Dots mark tide turns.${d ? "" : " Gold marks the current hour."}">
<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#37d8dd" stop-opacity=".45"/><stop offset="1" stop-color="#2ca2c5" stop-opacity=".04"/></linearGradient></defs>
${[0, 4, 8, 12, 16, 20, 23].map((i) => `<path stroke="#89cadd" opacity=".11" d="M${x(i)} 19V134"/><text x="${x(i)}" y="155">${String(i).padStart(2, "0")}h</text>`).join("")}
<path stroke="#80a8b5" stroke-opacity=".56" stroke-dasharray="4 5" d="M22 ${y(0)}H574"/>
<path fill="url(#fill)" d="${path}V134H22Z"/><path d="${path}" fill="none" stroke="#55e1da" stroke-width="3" stroke-linejoin="round"/>
${turns.map((t) => `<circle class="turn" cx="${x(hourAt(t.time))}" cy="${y(t.level)}" r="5" fill="#102a3e" stroke="#91fcf2" stroke-width="2.5"><title>${t.kind} · ${clock(t.time)} · ${fmt(t.level, " m", 2)}</title></circle>`).join("")}
${!d ? `<path stroke="#ffd697" d="M${x(hour)} 16V134"/><circle cx="${x(hour)}" cy="${y(levels[hour])}" fill="#ffce84" stroke="#102334" stroke-width="2" r="6"/>` : ""}
</svg>`
      : "<p>Sea level unavailable for this day.</p>";
    return `<div class="line"><b>${esc(this.s.name)}</b><span>${date(day)} · SAST</span></div>
<button class="btn chartExpand" data-a="dialog:graph">Full screen charts</button>${this.rolling()}${this.days(d, "day")}
<section><div class="line"><b>Tide estimates</b><small>${!d ? fmt(this.r.sea_level_height_msl, " m MSL", 2) : "m MSL"}</small></div>
${chart}
<div class="turns">${turns.map((t) => `<div data-turn="${esc(t.time)}" class="${t === nextTurn ? "upNext" : ""}"><small>${t.kind === "High" ? "↑" : "↓"} ${t.kind}</small><b>${clock(t.time)}</b><small>${fmt(t.level, " m", 2)}</small></div>`).join("")}</div>
<p>Modelled sea level relative to mean sea level. Approximate turns only. Unsuitable for navigation or judging access.</p></section>
<div class="line"><b>Hourly outlook</b><small>Marine grid ≈ ${dist} km away</small></div>
<div class="table"><table><thead><tr><th>SAST</th><th>Sea °C</th><th>Wave</th><th>Swell</th><th>Wind</th><th>Gust</th><th>Wind wave</th><th>Current →</th><th>UV</th></tr></thead><tbody>
${times
  .map((t) => {
    let v = sea?.hours[t] || {},
      a = air?.hours[t] || {};
    return `<tr class="${t.slice(0, 13) === this.now.slice(0, 13) ? "now" : ""}"><td>${clock(t)}</td><td>${fmt(v.sea_surface_temperature, "°")}</td><td>${fmt(v.wave_height, " m")}</td><td>${fmt(v.swell_wave_height, " m")}<small>${compass(v.swell_wave_direction)} · ${fmt(v.swell_wave_period, " s")}</small></td><td>${this.wind(a.wind_speed_10m)}<small>${compass(a.wind_direction_10m)}</small></td><td>${this.wind(a.wind_gusts_10m)}</td><td>${fmt(v.wind_wave_height, " m")}<small>${compass(v.wind_wave_direction)} · ${fmt(v.wind_wave_period, " s")}</small></td><td>${fmt(v.ocean_current_velocity, " km/h")}<small>${compass(v.ocean_current_direction)}</small></td><td>${fmt(a.uv_index)}</td></tr>`;
  })
  .join("")}</tbody></table></div>`;
  }
  artBody(){
    const key=this.artKey, keys=Object.keys(beachScenes);
    const name=esc(beachScenes[key]);
    return `<div class="artStage ${this.artWide?"wide":""}"><img src="${hdImage(key)}" alt="Illustration of ${name}"></div>
      <div class="artBar"><button data-a="artStep:-1" aria-label="Previous illustration">←</button>
      <div aria-live="polite"><b>${name}</b><small>${keys.indexOf(key)+1} of ${keys.length} · ${this.data.sites[key]?"Beach":"Region"}</small></div>
      <button data-a="artStep:1" aria-label="Next illustration">→</button></div>
      <div class="artButtons"><button class="btn" data-a="artSize">${this.artWide?"Fit screen":"Whole panorama"}</button>
      ${this.data.sites[key]?'<button class="btn" data-a="artVisit">Beach guide</button>':""}</div>`;
  }
  guideBanner() {
    const art=this.artFor(this.slug);
    return `<div class="guideBanner">
      ${panorama(art)}
      <div class="tag">${esc(this.s.coast)} · ${art.photo ? "My photo" : art.key===this.slug?"Beach illustration":"Regional art"}</div>
      <h2>${esc(this.s.name)}</h2>
      <div class="artButtons"><button class="btn" data-a="tab:activities">${icon("activities", 16)} Activities</button><button class="btn" data-a="tab:atlas">${this.s.region ? "Explore map" : "Map"} ${icon("atlas", 15)}</button>
      ${!art.photo && hdImage(art.key)?'<button class="btn" data-a="dialog:art">View artwork</button>':""}</div>
    </div>`;
  }
  visitGuide(){
    const s=this.s,fac=s.nearby||{},a=areas[this.slug]||{},info=s.visitor||{};
    const checked=entry=>entry.checked?"Source checked "+date(entry.checked)+" "+entry.checked.slice(0,4):"Check date unavailable";
    const listed=(key,fallback="Unknown")=>info[key]?ext(info[key].url,esc(info[key].text)):fallback;
    const nearby=(key,label)=>fac[key]?ext("https://www.openstreetmap.org/"+fac[key].osm,`${label} · ${fac[key].metres} m${fac[key].fee?" · Fee":""}`):listed(key);
    let guards="No published hours found";
    if(s.roster)guards=ext(s.roster_url||s.source,esc(s.roster));
    else if(s.service)guards=ext(s.patrol_link,esc(s.service));
    else if(a.guard)guards=ext(duty,a.patrol?"Patrol only":this.zaRoster(s,this.slug)?"10:00–18:00 · "+esc(a.guard):esc(a.guard));
    else if(s.patrol_link)guards=ext(s.patrol_link,esc(s.patrol_note||"Check local service"));
    const access=[a.chair?ext(chairs,"Beach wheelchair listed"):esc(a.access||""),listed("access",""),fac.toilets?.chair?"Accessible toilet mapped":""].filter(Boolean);
    // Use published approaches or a mapped car park. A marine sample pin
    // can be offshore and must never be substituted for an entrance.
    const approach={
      "boulders-beach":"Bellevue Road, Simon’s Town",
      "long-beach-kommetjie":"Benning Drive, Kommetjie",
      "seaforth-beach":"Seaforth Road, Simon’s Town",
      "clovelly-beach":"Clovelly Beach parking, Main Road, Clovelly",
    }[this.slug];
    const car=fac.parking,links=[];
    const directions=target=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(target);
    if(approach)links.push(ext(directions(approach+", Cape Town, South Africa"),"Approach · "+esc(approach),"btn"));
    if(Number.isFinite(car?.lat)&&Number.isFinite(car?.lon))links.push(ext(directions(car.lat+","+car.lon),"Mapped parking · "+car.metres+" m from beach pin","btn"));
    const rows=[
      ["Toilets",s.wc.length?ext(map(s.wc[0][2],s.wc[0][3]),`Nearest · ${s.wc[0][0]} m${fac.toilets?.fee?" · Fee":""}`):listed("toilets")],
      ["Lifeguards",guards+'<small>'+this.rosterStatus(s,this.slug)+'</small>'],
      ["Blue Flag · 2026/27",s.award?ext(s.award_url,esc(s.award)):"No matched listing"],
      ["Parking",fac.parking||info.parking?nearby("parking","Car park"):esc(a.park||"Unverified")],
      ["Showers",nearby("shower","Shower")],
      ["Accessibility",access.join(" · ")||"Unverified"],
    ];
    rows.push(["Dog access",info.dogs?listed("dogs"):esc(a.dog||"Check local signs")],["Tidal pool",s.pool?esc(s.pool[1])+" · "+s.pool[0]+" m":"No nearby listing"]);
    const labels=[
      s.wc.length||info.toilets?"Listed":"Unknown",
      a.patrol?"Patrol only":s.roster||a.guard?"Roster info":s.service?"Service listed":"Unknown",
      s.award?"Seasonal":"Unknown",
      car||info.parking||a.park?"Listed":"Unknown",
      fac.shower||info.shower?"Listed":"Unknown",
      access.length?"Access notes":"Unknown",
      info.dogs?"Rules listed":!a.dog?"Unknown":/prohibited|no dogs/i.test(a.dog)?"Restrictions":"Rules listed",
      s.pool?"Nearby":"Unknown"
    ];
    const extras={rentals:"Equipment",pool_note:"Pool access",emergency:"Local emergency",entry:"Entry",refreshments:"Food and drinks",picnic:"Picnic area",approach:"Approach",restriction:"Restrictions"};
    for(const [key,label] of Object.entries(extras))if(info[key])rows.push([label,listed(key)]);
    if(info.baby)rows.push(["Baby changing",listed("baby")]);
    if(info.change)rows.push(["Changing facilities",listed("change")]);
    if(fac.lifeguard)rows.push(["Lifeguard station",nearby("lifeguard","Mapped only")]);
    const sources=Object.entries(info).map(([k,entry])=>`<div>${ext(entry.url,({...extras,dogs:"Dog rules",baby:"Baby changing",access:"Access",toilets:"Toilets",shower:"Showers",parking:"Parking",change:"Changing rooms",caution:"Local note"})[k]||esc(k))} · ${checked(entry)}</div>`);
    if(s.wc.length||Object.keys(fac).length)sources.push("OpenStreetMap pins · Check date unavailable");
    if(approach)sources.push(ext("https://www.capetown.travel/wp-content/uploads/2022/08/Cape-Town-Coastal-Map.pdf#page=2","Cape Town Tourism · Coastal map")+" · Approach reviewed 21 Dec 2026");
    if(s.award)sources.push("Blue Flag · Award season 2026/27");
    if(this.zaRoster(s,this.slug))sources.push("Lifeguard service · See published dates above");
    return `<div class="zaVisit"><b>Plan your visit</b><section class="tripBar">${this.saveBeachButton(this.slug)}<output class="bookStatus"></output></section><div>${rows.map(([title,value],i)=>`<div><small>${title}</small><span class="visitTag" data-unknown="${labels[i]==="Unknown"}">${labels[i]||"Listed"}</span>${value}</div>`).join("")}</div>
      ${links.length?`<section class="routeLinks">${links.join("")}<small>Opens Google Maps. Check public access, parking signs and fees on arrival.</small></section>`:""}
      <small>${listed("caution","")} ${esc(s.award_note||"")} Distances are straight-line estimates. Check facilities, duty hours and flags on site. Unknown means no verified listing.</small>
      ${sources.length?`<details class="visitSources"><summary>Sources and review dates</summary>${sources.join("")}<small>Review dates refer to published information. Opening hours and availability can change.</small></details>`:""}</div>`;
  }
  poolNote(){
    const p=this.s.pool;
    return p?`<div class="zaReport"><b>Nearby tidal pool</b><p>${esc(p[1])} · About ${p[0]} m straight line from the beach pin. Check access and conditions locally. Beach readings do not apply to the pool.</p></div>`:"";
  }
  guide() {
    if (this.s.region) return this.regionalGuide();
    const s = this.s,
      profile = profiles.find(([prefix]) => this.slug.startsWith(prefix));
    return `${this.guideBanner()}${this.destination()}${this.visitGuide()}${this.poolNote()}
<div class="maplinks">${ext(satellite(s), "Google Maps · Satellite", "btn satellite")}${ext(map(s.lat, s.lon), "Open pin", "btn")}</div><p>${esc(s.coast)} · City monitoring point · ${Math.abs(s.lat)}° S, ${s.lon}° E</p>
${profile ? `<p>${profile[2]} ${ext(beachInfo + profile[1] + "/", "City facilities")}</p>` : ext(beachInfo, "City facilities directory", "row")}
${this.advice()}${this.safety()}${this.facilities()}
<section><b>Nearby public toilets</b><p>Locations within 1.2 km, measured in a straight line. Opening hours and access may vary.</p>
${s.nearby?.toilets?"<small>OpenStreetMap · Check access on site</small>":""}${s.wc.map(([dist, n, y, x]) => ext(map(y, x), `<span>${esc(n)}<small>≈ ${dist} m · Open map</small></span>`, "row")).join("") || "<p>No nearby pin in the City directory.</p>"}
${ext("https://www.capetown.gov.za/local-and-communities/see-all-city-facilities/our-service-facilities/public-toilets/", "Public toilet directory")}</section>
${ext(city + "/" + this.slug + "/", "City beach information & lifeguard schedule", "row")}
${ext(city + "/water-quality-guidelines", "Understanding sample results", "row")}
${this.data.selected.includes(this.slug)?"":this.isTemporary()?this.forecastStrip():this.offerForecast(this.slug)}
${this.sos()}`;
  }

  regionalSafety() {
    const s = this.s;
    return `<section class="watch"><div class="line"><b>${esc(s.district)} · Beach patrol</b>${ext(s.roster_url||s.patrol_link||s.source, s.roster||s.service?"Service details":"Local information")}</div><p>${esc(s.roster || s.service || s.patrol_note || "No verified duty hours here. Check local information and lifeguard flags.")}${s.roster||s.service ? " · SAST · Schedule only. Check staffing on site." : ""}</p>${s.kite ? ext(s.kite, "Wind sports spot guide") : ""}${s.district === "Bitou" ? ext("https://sharkspotters.org.za/", "Shark Spotters · Confirm local flags") : ""}</section>`;
  }
  regionalGuide() {
    let s = this.s;
    return `${this.guideBanner()}${this.destination()}${this.visitGuide()}${this.poolNote()}<p>${s.district===s.region?"":esc(s.district)+" · "}${esc(s.region)} · Approximate beach location</p><div class="maplinks">${ext(satellite(s), "Google Maps · Satellite", "btn satellite")}${ext(map(s.lat, s.lon), "Open pin", "btn")}</div>
    ${this.advice()}${this.regionalSafety()}
    <section><b>Nearby toilets</b><p>OpenStreetMap · Straight-line distance. Access, fees and hours unverified.</p>${s.wc.map(([dist, n, y, x]) => ext(map(y, x), esc(n) + " · ≈ " + dist + " m", "row")).join("") || (s.visitor?.toilets ? "The guide lists toilets without an exact map pin." : s.kind==="custom" ? "No facility survey for this point." : "No mapped toilet within 1.2 km.")}</section>
    ${this.data.selected.includes(this.slug)?"":this.isTemporary()?this.forecastStrip():this.offerForecast(this.slug)}
    ${this.sos()}`;
  }
  sos() {
    const gr = this.data?.sites?.[this.slug]?.region;

    return `<section class="rescue"><div class="line"><b>Emergency contacts</b>${icon("sos")}</div>
${[
  ["NSRI · Sea Rescue", "087 094 9774"],
  ["National · mobile", "112"],
  ...(this.data?.sites?.[this.slug]?.visitor?.emergency?[this.data.sites[this.slug].visitor.emergency.text.split(" · ")]:[]),
  ...(!gr && this.data
    ? [
        ["City emergency", "021 480 7700"],
        ["City · landline", "107"],
      ]
    : []),
]
  .map(
    ([label, tel]) =>
      `<a class="row" href="tel:${tel.replaceAll(" ", "")}">${label}<b>${icon("phone", 15)} ${tel}</b></a>`,
  )
  .join("")}
<p>Give your actual location and nearest landmark. Beach pins are approximate reference points. ${ext("https://www.nsri.org.za/rescue/", "NSRI")}${!gr && this.data ? " · " + ext("https://www.capetown.gov.za/general/contact-us/", "City") : ""}</p></section>`;
  }
  cams() {
    const coast =
      this.s.region === "KZN · Far North" ? "KwaZulu-Natal" : this.s.coast;
    return (
      this.station() +
      `<div class="tag">Wind stations · External</div>${ext("https://wind2speed.africa/", "Wind2Speed · South Africa", "row")}${this.s.region ? "" : ext("https://mac-wind.appspot.com/", "Milnerton Aquatic Club", "row") + ext("https://kitesurfcapetown.co.za/weather-forecast/", "Blouberg windsock & webcam", "row")}<h4>Coastal cameras</h4><p>Open the host’s page for its latest view. Some feeds are snapshots or may be offline.</p>${[
        coast,
        ...["Atlantic", "False Bay", "Garden Route", "KwaZulu-Natal"].filter(
          (c) => c !== coast,
        ),
      ]
        .map((group) =>
          !cams.some((c) => c[3] === group)
            ? ""
            : `<h4>${group}</h4>${cams
                .filter((c) => c[3] === group)
                .map(([name, desc, url]) =>
                  ext(
                    url,
                    icon("cams") +
                      `<span><b>${name}</b><small>${desc}</small></span>`,
                    "strip",
                  ),
                )
                .join("")}`,
        )
        .join("")}
${ext(secret, "Full guide · Secret Cape Town", "row")}`
    );
  }
  sourceAvailable(k){
    const feed=this.data[k];
    if(["air","marine"].includes(k))return this.data.selected.some(site=>feed?.[site]);
    return feed!=null;
  }
  status() {
    const d = this.data;
    return (
      this.diagnostics()+Object.entries(sources)
        .filter(([k]) => !this.s.region || ["air", "marine"].includes(k))
        .map(([k, name]) => {
          const h = d.health[k] || {};
          return `<div class="row"><span><b>${name}</b><small>${h.last ? when(local(h.last)) + " SAST" : "Awaiting first reading"} · ${h.minutes} min</small><small>${esc(h.error || "")}</small>${k === "air" || k === "marine" ? `<small>${this.freshness(k)}</small>` : k === "quality" ? this.sampleAge(d.quality?.[this.slug]) : ""}</span>${this.sourceAvailable(k) ? "Online" : "Unavailable"}</div>`;
        })
        .join("") +
      `<p>Requests since HA started · ${Object.values(d.requests).reduce((a, b) => a + b, 0)}. Cards and automations share the same data.</p><p>Hourly estimates may use the same offshore point for nearby beaches. Wave heights are model estimates, not breaking surf. Weather by Open-Meteo. Marine forecasts use Copernicus Marine Service, ECMWF, NOAA and DWD data.</p>`
    );
  }
  draw() {
    this.clearCinema();
    this.clearHorizon();
    this.confirmTrip = null;
    this.stopClock();
    if (!this.c || !this.h) return;
    const theme = this.look?.theme;
    this.el.dataset.theme = theme === "System"
      ? (matchMedia("(prefers-color-scheme:light)").matches ? "light" : "midnight")
      : theme === "Light" ? "light" : theme === "Midnight" ? "midnight" : "ha";
    clearTimeout(this.rotateTimer);
    const motion=this.look?.motion||"Auto";
    const conserve=navigator.connection?.saveData||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
    this.el.dataset.motion=motion==="Auto"?(conserve?"Lite":"Balanced"):motion;
    this.el.classList.toggle("still", !!this.c.reduce_motion || !!this.look?.still || this.el.dataset.motion==="Off");
    let d = this.data;
    if (!d) {
      this.started ??= Date.now();
      if (
        !this.error &&
        this.h.connected !== false &&
        Date.now() - this.started < 90000
      ) {
        this.el.innerHTML = `<main><div class="boot" role="status">${icon("coast", 36)}<b>Beach Watch ZA</b><small>Waiting for Home Assistant and your beaches…</small></div>${this.sos()}</main>`;
        this.loadingTimer ??= setTimeout(() => {
          this.loadingTimer = null;
          if (this.isConnected && !this.data) this.draw();
        }, 90000);
        return;
      }
      this.el.innerHTML = `<main><b>Beach Watch ZA</b><p>${esc(this.error || (this.key ? "Loading…" : "Check the integration and connection"))}</p>${this.key && this.error ? '<button data-a="retry">Retry</button>' : ""}${this.sos()}</main>`;
      return;
    }
    if (!d.selected.length) {
      this.el.innerHTML="<main><b>Choose a favourite beach</b><p>Your previous favourites are outside the beach directory. Open Settings → Devices & services → Beach Watch ZA → Configure to choose a beach.</p></main>";
      return;
    }
    if (
      !Object.hasOwn(d.sites, this.slug) ||
      (!d.selected.includes(this.slug) && (this.tab==="best"||((this.c.compact||this.c.widget||this.c.variant)&&!this.expanded)))
    )
      this.slug = d.selected[0];
    this.restoreForecasts();
    this.activeSport ??= this.book.choices?.[this.slug]?.sport;
    this.started = null;
    clearTimeout(this.loadingTimer);
    this.loadingTimer = null;
    const select = (keys) =>
      keys
        .map(
          (k) =>
            `<option value="${k}" ${this.slug === k ? "selected" : ""}>${esc(d.sites[k].name)}</option>`,
        )
        .join("");
    this.el.dataset.layout = this.look?.screen==="Wall panel"?"wall":this.c.layout || "auto";
    this.el.dataset.view=this.view;
    this.el.dataset.home=this.homeMode;this.syncView();
    const compact = (this.c.compact || this.c.widget) && !this.expanded;
    if(this.c.variant && !this.expanded){
      const wallBefore=this.wallSite&&this.el.querySelector(".wallScene .actionStage");
      const previous=this.el.querySelector(".livingCard .panorama");
      this.el.innerHTML=this.newCard()??(this.c.variant==="finder"?this.finderCard():this.c.variant==="day"?this.beachDay():
        this.c.variant==="cinema"?this.cinemaCard():this.c.variant==="outlook"?this.outlookCard():this.c.variant==="concierge"?this.conciergeCard():this.c.variant==="living"?this.livingCard():this.smallActivityCard(this.c.variant));
      this.bindHorizon();
      if(this.hasQuickSwitch)this.bindBeachDay();
      if(wallBefore)this.blendWall(wallBefore);
      if(this.c.variant==="cinema")this.bindCinema();
      if(previous)this.fadeScene(this.el.querySelector(".livingCard .actionStage"),previous,2200);
      this.localise();
      this.scheduleClock();
      if((this.c.variant==="screensaver"||this.c.variant==="living"&&this.c.rotate===true) && d.selected.length>1 && !this.el.classList.contains("still")){
        const rotate=()=>{
          if(!this.isConnected)return;
          if(document.hidden||this.visibleCard===false||this.el.matches(":focus-within")||matchMedia("(prefers-reduced-motion: reduce)").matches){
            this.rotateTimer=setTimeout(rotate,30000);
            return;
          }
          this.slug=d.selected[(d.selected.indexOf(this.slug)+1)%d.selected.length];
          this.draw();
        };
        this.rotateTimer=setTimeout(rotate,30000);
      }
      return;
    }
    if (this.c.widget && compact) {
      const now = this.now;
      this.el.innerHTML = `<div class="mini">${this.beachArt(now)}<button data-a="tab:coast"><span class="tag">${icon("star", 14)} ${esc(this.s.name)}</span><b>${fmt(this.r.sea_surface_temperature, "°C")} sea</b><small>${this.wind(this.r.wind_speed_10m)} wind · ${fmt(this.r.swell_wave_height, " m")} swell</small><small>${this.tideReading(this.now).map(esc).join(" · ")}</small></button></div><main>${this.advice()}</main>`;
      this.scheduleClock();
      return;
    }
    const position = d.selected.indexOf(this.slug);
    const step = (delta, label) =>
      `<button data-a="site:${d.selected[(position + delta + d.selected.length) % d.selected.length]}" aria-label="${label} favourite">${icon("arrow", 17)}</button>`;
    const shortcuts =
      !compact && position >= 0 && d.selected.length > 1
        ? step(-1, "Previous") + step(1, "Next")
        : "";
    const applicable = Object.keys(sources).filter(
        (k) => !this.s.region || ["air", "marine"].includes(k),
      ),
      total = applicable.length,
      ok = applicable.filter((k) => this.sourceAvailable(k)).length;
    const titles={arrange:"Set up Today",gallery:"Card gallery",journey:"Trip mode",finder:"Beach Finder",theatre:"Beach Cinema",browser:"Browse beaches",...this.coastTitles,cinema:sports[this.activity],move:"Reschedule trip",wizard:"Quick setup",custom:"Dashboard settings",art:"Coastal illustrations",timeline:"24-hour timeline",mute:"Alert controls",trip:"Plan a trip",choice:"Beach preferences",prefs:"Activity preferences",bell:"Phone alerts",sos:"Sea rescue",graph:"Forecast charts"};
    const title=titles[this.dialog]||"Data sources";
    this.el.innerHTML = `${this.hasQuickSwitch?'<div class="quickLinks"><button data-a="compact">← Back to Beach Day</button></div>':""}<header><img alt="" src="${root}icon.png"><div><strong>${esc(this.c.title || "Beach Watch ZA")}</strong><small>${esc(this.tab==="atlas" && this.nationalView ? "SOUTH AFRICA" : this.s.region?.toUpperCase() || "CAPE TOWN")}</small></div><button class="feeds ${ok === total ? "" : "warn"}" data-a="dialog:feeds" aria-label="Data sources"><i></i>${ok}/${total}</button><button class="bell ${d.phone ? "on" : ""}" aria-label="Phone alerts" data-a="dialog:bell">${icon("bell")}</button><button class="help" data-a="dialog:sos">${icon("sos", 17)} SOS</button></header>
${
  compact
    ? ""
    : this.navigation()
}
<main>
${this.localWarning()}<div class="picker">${compact?icon("guide"):this.browserButton()}<select aria-label="Choose beach"><optgroup label="Forecast favourites">${select(d.selected)}</optgroup>${[
      "Northern Cape",
      "West Coast",
      "Cape Town",
      "Overberg",
      "Garden Route",
      "Eastern Cape",
      "KwaZulu-Natal",
      "KZN · Far North",
    ]
      .map(
        (region) =>
          `<optgroup label="${region} · guide & activities">${select(
            Object.keys(d.sites)
              .filter(
                (k) =>
                  !d.selected.includes(k) &&
                  (d.sites[k].region || "Cape Town") === region,
              )
              .sort((a, b) => d.sites[a].name.localeCompare(d.sites[b].name)),
          )}</optgroup>`,
      )
      .join("")}</select>${shortcuts}${compact?"":`<button class="settingsKey" data-a="dialog:custom" aria-label="Dashboard settings">${icon("tune",18)}</button>`}</div>
${d.retired?'<small>Some past locations were outside the beach directory. Review favourites in Beach Watch ZA → Configure.</small>':""}
${!compact&&this.tab==="coast"?this.homeShelf():""}
${!compact&&this.tab==="coast"&&!this.look.start&&!this.c.start&&!this.book.trips?.length&&!Object.keys(this.book.choices||{}).length&&!d.phone&&!this.look.skipped?'<div class="onboard"><button data-a="setupStart">Quick setup</button><button data-a="skipSetup">Skip</button></div>':""}
${ok<total&&d.cached?.[this.slug]?`<div class="staleBand">Last available · ${this.wind(d.cached[this.slug].wind_speed_10m)} · ${fmt(d.cached[this.slug].sea_surface_temperature,"°C")} · Cached only</div>`:""}
${ok < total ? '<button class="strip warn" data-a="dialog:feeds">Some sources unavailable · View status</button>' : ""}
${
  !d.selected.includes(this.slug)&&(this.tab==="coast"||this.tab==="tides"&&!this.isTemporary())
    ? this.temporaryToday() + (this.tab==="coast"?`<h3>Forecast favourites</h3>${this.picks()}${this.view==="Essential"?"":this.comparison()}`:"")
    : compact || this.tab === "coast"
    ? (compact
        ? this.hero()
        : this.todayContent()) +
      (compact
        ? ""
        : `<button data-a="tab:activities" class="sessionTease">${icon("activities", 23)}<span><b>${sports[this.activity]}</b><small>View wind, waves and session windows</small></span>${icon("arrow")}</button>`) +
      (compact ? this.advice() : "") +
      (compact ? "" : this.safety() + (this.view==="Essential"?"":this.comparison())) +
      (compact
        ? '<button class="row" data-a="tab:coast">Explore beaches →</button>'
        : `<div class="line"><b>Compare favourites</b></div><div class="compare columnLabels"><span>Beach</span><span>Sea</span><span>Wind</span><span>Swell</span></div>${d.selected
            .map((k) => {
              let v = d.snap[k] || {};
              return `<button class="row compare" aria-current="${this.slug === k}" data-a="site:${k}"><span>${esc(d.sites[k].name)}${v.advisories ? " ⚠" : ""}</span><b>${fmt(v.sea_surface_temperature, "°")}</b><span>${this.wind(v.wind_speed_10m)}</span><span>${fmt(v.swell_wave_height, " m")}</span>${icon("arrow", 15)}</button>`;
            })
            .join("")}`)
    : (this.tab==="tides"&&this.isTemporary()?this.forecastStrip():"")+this[this.tab]()
}
${!compact && (this.c.compact || this.c.widget || this.c.variant) ? '<button data-a="compact">Collapse</button>' : ""}</main>
<footer>${this.s.region ? ext(this.s.source, esc(this.s.region) + " · Area guide") : ext(city, "City of Cape Town")} · ${ext(meteo, "Open-Meteo")} · ${ext("https://doi.org/10.48670/moi-00016", "Copernicus Marine")}<br>ECMWF · NOAA · DWD · Forecasts in SAST</footer>
${this.dialog ? `<dialog class="${this.dialog==="finder"?"finderModal":this.dialog==="theatre"?"theatre":this.dialog==="browser"?"beachBrowser":this.dialog==="cinema"?"cinema":this.dialog==="art"?"artDialog":this.coastTitles[this.dialog]?"coastModal "+this.dialog:this.dialog==="timeline"?"plotDialog":this.dialog==="graph"?"graphView":""}" aria-label="${title}"><div class="line"><b>${title}</b><button data-a="close" aria-label="Close">${icon("close")}</button></div>${this.dialog==="arrange"?this.arrange():this.dialog==="gallery"?this.gallery():this.dialog==="journey"?this.journey():this.dialog==="finder"?`<form class="finderPanel">${this.finderForm()}</form>`:this.dialog==="theatre"?this.cinemaCard():this.dialog==="browser"?this.browserPanel():this.dialog==="cinema"?`<div class="cinemaBody">${this.cinemaBody()}</div>${this.hourRail(this.chosenHour??this.sceneHour)}${this.reelControls()}`:this.dialog==="art"?`<div class="artBody">${this.artBody()}</div>`:this.coastTitles[this.dialog]?this.coastDialog():this.dialog==="wizard"?this.wizardView():this.dialog==="mute"?this.pausePanel():this.dialog==="move"?this.reschedule():this.dialog==="custom"?this.customView():this.dialog==="timeline"?this.dayPlot(true):this.dialog==="trip"?this.tripForm():this.dialog==="choice"?this.beachForm():this.dialog==="graph"?this.rolling()+this.comparison():this.dialog === "prefs" ? this.preferences() : this.dialog === "bell" ? this.bell() : this.dialog === "sos" ? this.sos() : this.status()}</dialog>` : ""}`;
    if (this.fullMap && this.tab === "atlas" && !this.dialog) {
      const overlay = document.createElement("dialog");
      overlay.className = "maxMap";
      overlay.setAttribute("aria-label", "Beach map");
      overlay.append(this.el.querySelector("main"));
      overlay.querySelector(".expandMap").setAttribute("autofocus", "");
      this.el.append(overlay);
    } else this.fullMap = false;
    if(this.dialog==="graph") {
      for(const el of this.el.querySelectorAll("main .instrument")) el.remove();
    }
    this.bindHorizon();
    this.scrubTide();
    this.scrubCompare(this.compareHour || 0);
    this.scheduleClock();
    if(this.tab==="atlas" && this.nationalView) this.bindNational();
    else this.pan();
    if(this.dialog==="move")this.refreshSlots(this.el.querySelector(".moveForm"));
    if(this.tab==="atlas"&&this.layers){
      const state={mode:this.mapMode,layers:[...this.layers],zoom:this.zoom,explicitWC:this.explicitWC};
      if(JSON.stringify(state)!==this.lastMapState){this.lastMapState=JSON.stringify(state);this.saveView(state);}
    }
    this.phoneStatus();
    this.alignFavourites();
    this.localise();
    if(this.dialog==="browser")this.bindBrowser();
    if(this.dialog==="theatre")this.bindCinema();
    if(this.dialog==="finder"){
      const form=this.el.querySelector(".finderPanel");
      form.onsubmit=e=>{e.preventDefault();this.findNow()};
      form.oninput=()=>form.querySelector(".finderResults").replaceChildren();
      if(this.findResults?.length&&this.findQuery&&this.findQuery.day>=this.now.slice(0,10)){
        const available=this.findResults.filter(p=>this.data.selected.includes(p.k)||this.isTemporary(p.k));
        this.findResults=available;
        form.querySelector(".finderResults").innerHTML=`<small>Previous matches · Run a new search to update.</small><div class="finderGrid">${this.finderTiles(available)}</div>`;
      }
    }
    if(this.tab==="activities")this.centreTimeline(this.sceneHour);
    this.el.querySelector("dialog")?.showModal();
    if (this.tab === "tides" && !this.day) {
      const table = this.el.querySelector(".table"),
        row = table?.querySelector(".now");
      if (row) table.scrollTop = row.offsetTop - 46;
    }
  }
}
if (!customElements.get("beach-watch-cape-town")) {
  customElements.define("beach-watch-cape-town-editor", Editor);
  customElements.define("beach-watch-cape-town", Beach);
  (window.customCards ??= []).push({
    type: "beach-watch-cape-town",
    name: "Beach Watch ZA",
    description:
      "Plan activities along all four South African coastal provinces, explore beaches and set phone alerts.",
  });
}

for(const [variant,name,description] of [
  ["now","Beach Now","A compact panorama and your next activity at this beach."],
  ["compare","Beach Compare","Compare conditions and activity fit for up to three beaches."],
  ["departure","Beach Departure","Leave on time with your countdown, route estimate and packing list."],
  ["hero","Beach Watch Hero","Animated beach conditions and the next hours."],
  ["week","Beach Week","Seven days of activity matches across your forecast favourites."],
  ["weather","Coastal Weather","Play 48 hours of wind, swell, sea temperatures, clouds, rain and fit."],
  ["briefing","Beach Briefing","Personal morning, weekend and weekly suggestions."],
  ["finder","Beach Finder","Three matching sessions and an on-demand search across the coast."],
  ["day","Beach Day","Next trip, packing progress and forecast changes."],
  ["cinema","Beach Cinema","Animated panoramas with full-day playback and optional rotation."],
  ["outlook","Beach Outlook","Next suitable outing across the next seven days."],
  ["concierge","Beach Concierge","Personalised trip times, departure countdown and a backup plan."],
  ["living","Living Beach","A panoramic coastal clock with changing skies and forecast conditions."],
  ["activity","Animated Activity","A favourite activity with hourly beach conditions."],
  ["screensaver","Beach Screensaver","Rotate through favourite beaches every 30 seconds."],
  ["best-activity","Best Activity","The highest matching activity for this beach now."],
  ["conditions","Beach Conditions","Wind, sea temperature and swell at a glance."],
]){
  const type="beach-watch-za-"+variant;
  if(customElements.get(type))continue;
  customElements.define(type,class extends Beach{
    static getStubConfig(){return {activity:"kite"}}
    setConfig(config){super.setConfig({...config,variant})}
    getCardSize(){return this.expanded?10:5}
  });
  (window.customCards??=[]).push({type,name:"Beach Watch ZA · "+name,description});
}
