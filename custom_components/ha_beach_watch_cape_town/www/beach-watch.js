const root = "/ha_beach_watch_cape_town/",
  city = "https://beachalerts.capetown.gov.za",
  secret = "https://secretcapetown.co.za/cape-town-webcams/",
  meteo = "https://open-meteo.com/en/docs/marine-weather-api";
const names = {
  coast: "Today",
  tides: "Tides",
  best: "Best fit",
  atlas: "Map",
  guide: "Guide",
  cams: "Cams",
};
const sources = {
  air: "Weather · Open-Meteo",
  marine: "Marine · Open-Meteo",
  quality: "City water samples",
  alerts: "City coastal notices",
};
const icons = {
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
const local = (t) => new Date(Date.parse(t) + 7200000).toISOString();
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
      f.computeLabel = (s) =>
        ({
          title: "Card title",
          tab: "Opening view",
          start: "Opening beach",
          knots: "Show wind in knots",
          compact: "Compact conditions",
          mode: "Best fit preference",
          wind_max: "Maximum wind (km/h, default 35)",
          sea_min: "Minimum sea temperature (°C, default 10)",
        })[s.name];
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
        options: Object.entries(d).map(([value, label]) => ({ value, label })),
      },
    });
    this.form.schema = [
      { name: "title", selector: { text: {} } },
      { name: "tab", selector: dropdown(names) },
      {
        name: "start",
        selector: dropdown({ auto: "First favourite", ...dict }),
      },
      { name: "knots", selector: { boolean: {} } },
      { name: "compact", selector: { boolean: {} } },
      { name: "mode", selector: dropdown(modes) },
      { name: "wind_max", selector: { number: { min: 5, max: 60, step: 1 } } },
      { name: "sea_min", selector: { number: { min: 5, max: 26, step: 1 } } },
    ];
    this.form.hass = this.h;
    this.form.data = this.c;
  }
}

const [duty, dogs, awards] = [
  "https://beachalerts.capetown.gov.za/media/a1od5gjo/ctbeaches_lifeguard_duty_schedule.pdf",
  "https://www.capetown.gov.za/media/yzcj40m4/dogs_and_-horses_on-ctbeaches.pdf",
  "https://www.capetown.gov.za/media-and-news/eight-cape-town-beaches-earn-blue-flag-status-with-four-more-named-pilot-sites/",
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
class Planner extends HTMLElement {
  safety() {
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
    return `<section class="facilities"><div class="tag">Plan your visit · Beach area</div>
${[
  [awards, "Blue Flag · 2026/27", a.award || "No matched designation"],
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

  best() {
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
        if (!d.alerts) reason = "City notices unavailable";
        else if (d.alerts.some((n) => !n.sites.length || n.sites.includes(k)))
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
    return `<form><p>Changes only · New subscriptions start silently. City notices can be delayed. Never rely on these alerts for emergencies.</p>
${
  devices.length
    ? `<label>Companion App<select name="phone">${devices.map(([k, v]) => `<option value="${esc(k)}" ${k === d.phone ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
<h4>Beaches</h4>${list("beaches", Object.fromEntries(d.selected.map((k) => [k, d.sites[k].name])), d.phone ? d.watched : [this.slug])}
<h4>Notify me about</h4>${list("events", d.labels, d.events)}
<p>Shark notifications cover matching City notice titles only. No live flag feed.</p>`
    : "<p>Open the Home Assistant Companion App with this user and enable notifications. Give each phone a unique name.</p>"
}
<output role="status">${d.demo ? "Preview only · No messages sent" : d.phone && !Object.hasOwn(d.phones, d.phone) ? "Saved phone unavailable" : d.phone ? "Notifications enabled" : "Notifications off"}</output>
<div class="actions">${devices.length ? '<button type="button" data-a="push:test">Test</button><button type="button" class="btn" data-a="push:save">Save alerts</button>' : ""}${d.phone ? '<button type="button" class="help" data-a="push:off">Turn off</button>' : ""}</div></form>`;
  }
  async push(action) {
    const f = this.el.querySelector("form"),
      out = f.querySelector("output"),
      info = new FormData(f),
      user = this.user;
    if (this.sending) return;
    if (this.data.demo) {
      out.textContent = "Preview only · No messages sent";
      return;
    }
    this.sending = true;
    try {
      const d = await this.h.callWS({
        type: "ha_beach_watch_cape_town/dashboard",
        action,
        phone: info.get("phone") || "",
        beaches: info.getAll("beaches"),
        events: info.getAll("events"),
      });
      if (user !== this.user) return;
      if (action === "test") out.textContent = "Test sent to Home Assistant";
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
    }
  }
  atlas() {
    const d = this.data,
      active = (this.layers ??= new Set(["fav", "alert"])),
      s = this.s,
      z = this.zoom || 1,
      scale = 5.85 * z;
    const anchor = this.centre || [18.59, -33.915];
    const xy = (x, y) => [
      300 + (x - anchor[0]) * 92.35 * scale,
      260 - (y - anchor[1]) * 111.195 * scale,
    ];
    const [cx, cy] = xy(18.78, -33.85),
      side = 156 * scale;
    let points = [],
      toilets = new Set();
    for (const [k, site] of Object.entries(d.sites)) {
      let a = areas[k] || {},
        alerts = d.alerts?.filter((n) => n.sites.includes(k)) || [];
      let tags = ["alert", "fav", "award", "spot", "chair", "all"].filter(
        (t) =>
          active.has(t) &&
          (t === "fav"
            ? d.selected.includes(k)
            : t === "alert"
              ? alerts.length
              : t === "all" || a[t]),
      );
      if (tags.length)
        points.push({
          k,
          name: site.name,
          detail:
            alerts.map((n) => n.title).join(" · ") ||
            [
              a.award && "Blue Flag · " + a.award,
              a.spot &&
                "Spotters · " + (a.season ? "Seasonal · " : "") + a.spot,
              a.chair && "Beach wheelchair",
              d.snap[k] &&
                fmt(d.snap[k].sea_surface_temperature, "°C") + " sea",
              d.snap[k] && this.wind(d.snap[k].wind_speed_10m) + " wind",
            ]
              .filter(Boolean)
              .join(" · ") ||
            site.coast,
          t: tags[0],
          pos: xy(site.lon, site.lat),
        });
      if (active.has("wc"))
        for (let [, name, y, x] of site.wc) {
          if (toilets.has(x + "," + y)) continue;
          toilets.add(x + "," + y);
          points.push({ name, href: map(y, x), t: "wc", pos: xy(x, y) });
        }
    }
    let groups = (this.groups = []);
    for (let p of points.sort(
      (a, b) => Number(b.k === this.slug) - Number(a.k === this.slug),
    )) {
      let [x, y] = p.pos;
      if (x < 0 || y < 0 || x > 600 || y > 520) continue;
      let near = groups.find(
        (g) =>
          Math.hypot(g.x - x, g.y - y) < (this.clientWidth < 480 ? 48 : 34),
      );
      if (near) near.list.push(p);
      else groups.push({ x, y, list: [p] });
    }
    const labels = [
      [18.25, -33.68, "TABLE BAY"],
      [18.65, -34.19, "FALSE BAY"],
      [18.426, -33.925, "Cape Town"],
      [18.65, -33.832, "Durbanville"],
      [18.17, -34.08, "ATLANTIC"],
      [18.62, -34.048, "Mitchells Plain"],
    ];
    let focus =
      groups.find((g) => g.list.some((p) => (p.href || p.k) === this.pin)) ||
      groups.find((g) => g.list.some((p) => p.k === this.slug));
    return `<div class="layers">${Object.entries(layers)
      .map(
        ([k, [v, c]]) =>
          `<button data-a="layer:${k}" aria-pressed="${active.has(k)}"><i style="--dot:${c}"></i>${v}</button>`,
      )
      .join("")}</div>
<div class="sea"><svg viewBox="0 0 600 520" aria-label="Cape Town coast interactive map" role="group">
<image href="${root}cape.webp" x="${cx - side / 2}" y="${cy - side / 2}" width="${side}" height="${side}"/>
${labels
  .map(([x, y, label]) => {
    let [u, v] = xy(x, y);
    return groups.some((g) => Math.abs(g.x - u) < 70 && Math.abs(g.y - v) < 27)
      ? ""
      : `<text x="${u}" y="${v}">${label}</text>`;
  })
  .join("")}
${groups
  .map((g, i) => {
    let { x, y, list } = g,
      t = list.some((p) => p.t === "alert") ? "alert" : list[0].t,
      c = layers[t][1],
      n = list.length;
    return `<g role="button" tabindex="0" aria-label="${esc(list.map((p) => p.name).join(", "))}" data-a="pin:${i}" transform="translate(${x},${y})">
${g === focus ? '<circle r="23" fill="none" stroke="#fff" stroke-width="2"/>' : ""}
<circle r="19" fill="${c}" opacity=".24"/><circle r="${n > 1 ? 15 : 11}" fill="${c}" stroke="#032236" stroke-width="3"/>
<text y="6">${n > 1 ? n : t === "alert" ? "!" : t === "wc" ? "•" : ""}</text></g>`;
  })
  .join("")}</svg>
<div class="tools">${[
      ["in", "Zoom in", "+"],
      ["out", "Zoom out", "−"],
      ["reset", "Reset map", "↺"],
    ]
      .map(
        ([k, n, c]) =>
          `<button data-a="zoom:${k}" aria-label="${n}">${c}</button>`,
      )
      .join("")}</div>
<small>Mapzen · USGS · NOAA</small></div>
<div class="line"><b>${points.length} ${points.length === 1 ? "pin" : "pins"} · ${z}×</b><small>Tap a group · Drag to pan</small></div>
${active.has("alert") && (!d.alerts || d.alerts.some((n) => !n.sites.length)) ? ext(city + "/alerts-dashboard/", "Check unavailable or unmapped notices", "strip warn") : ""}
${focus ? focus.list.map((p) => (p.href ? ext(p.href, esc(p.name) + " · WC", "row") : `<button data-a="details:${p.k}" class="row"><i style="--dot:${layers[p.t][1]}"></i><span><b>${esc(p.name)}</b><small>${esc(p.detail)}</small></span>${icon("arrow")}</button>`)).join("") : "<p>Choose a layer and tap a pin to see details.</p>"}
<p>City sampling points · Blue Flag includes pilots. Spotters and wheelchairs show area listings, not current availability.</p>`;
  }
  pan() {
    const el = this.el.querySelector(".sea>svg");
    if (!el) return;
    el.onpointerdown = (e) => {
      if (!e.isPrimary) return;
      let x = e.clientX,
        y = e.clientY,
        base = this.centre || [18.59, -33.915],
        scale = ((this.zoom || 1) * 5.85 * el.clientWidth) / 600,
        moved = false;
      el.onpointermove = (v) => {
        let dx = v.clientX - x,
          dy = v.clientY - y;
        if (!v.isPrimary || (Math.hypot(dx, dy) < 6 && !moved)) return;
        el.setPointerCapture(e.pointerId);
        moved = true;
        el.style.transform = `translate(${dx}px,${dy}px)`;
        this.centre = [
          Math.max(18.32, Math.min(18.88, base[0] - dx / scale / 92.35)),
          Math.max(-34.24, Math.min(-33.58, base[1] + dy / scale / 111.195)),
        ];
      };
      el.onpointerup = el.onpointercancel = () => {
        el.onpointermove = null;
        if (moved) this.draw();
      };
    };
  }
}
class Beach extends Planner {
  static getConfigElement() {
    return document.createElement("beach-watch-cape-town-editor");
  }
  static getStubConfig() {
    return { tab: "coast" };
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<link rel="stylesheet" href="${root}beach.css?v=0.2.0"><ha-card></ha-card>`;
    this.el = this.shadowRoot.querySelector("ha-card");
    this.el.addEventListener("click", (e) =>
      this.click(e.target.closest("[data-a]")?.dataset.a),
    );
    this.el.addEventListener("change", (e) => {
      if (e.target.matches(".picker select")) this.choose(e.target.value);
    });
    this.el.addEventListener("keydown", (e) => {
      if (["Enter", " "].includes(e.key) && e.target.matches("g[data-a]")) {
        e.preventDefault();
        this.click(e.target.dataset.a);
      }
    });
    this.el.addEventListener(
      "cancel",
      () => {
        this.dialog = null;
        setTimeout(() => this.draw(), 0);
      },
      true,
    );
  }
  setConfig(c) {
    this.c = c;
    this.mode = null;
    this.next = null;
    this.tab = Object.hasOwn(names, c.tab) ? c.tab : "coast";
    this.slug = c.start;
    this.expanded = false;
    this.draw();
  }
  getCardSize() {
    return this.c?.compact ? 4 : 10;
  }
  getGridOptions() {
    return { columns: "full", rows: "auto", min_columns: 6 };
  }
  set hass(h) {
    this.h = h;
    const sensor = Object.values(h.states).find(
      (s) => s.attributes.beach_watch_cape_town,
    );
    if (!sensor || h.connected === false || sensor.state === "unavailable") {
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
  connectedCallback() {
    if (this.key) this.fetchData();
  }
  async fetchData() {
    if (this.busy) {
      this.pending = true;
      return;
    }
    this.busy = true;
    const key = this.key,
      user = this.user;
    try {
      const d = await this.h.callWS({
        type: "ha_beach_watch_cape_town/dashboard",
      });
      if (this.key === key && user === this.user) {
        this.data = d;
        this.error = null;
      }
    } catch (e) {
      this.data = null;
      this.error = e.message || "Unable to load Beach Watch";
    } finally {
      this.busy = false;
      if (this.pending) {
        this.pending = false;
        this.fetchData();
      }
      if (
        this.dialog !== "bell" ||
        !this.data ||
        !this.el.querySelector("dialog")
      )
        this.draw();
    }
  }
  choose(s) {
    if (!Object.hasOwn(this.data.sites, s)) return;
    this.slug = s;
    this.day = 0;
    if (this.tab === "atlas") {
      this.pin = s;
      this.centre = [this.s.lon, this.s.lat];
      this.zoom = 4;
      this.layers ??= new Set(["fav", "alert"]);
      this.layers.add("all");
    } else if (!this.data.selected.includes(s)) this.tab = "guide";
    this.expanded = true;
    this.draw();
  }
  click(a) {
    if (!a) return;
    let [cmd, v] = a.split(":");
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
    if (cmd === "layer") {
      this.layers.has(v) ? this.layers.delete(v) : this.layers.add(v);
      this.pin = null;
    }
    if (cmd === "zoom") {
      if (v === "in" && this.pin && this.data.sites[this.pin])
        this.centre = [this.s.lon, this.s.lat];
      if (v === "reset") {
        this.zoom = 1;
        this.centre = null;
        this.pin = null;
      } else
        this.zoom = Math.min(
          32,
          Math.max(1, (this.zoom || 1) * (v === "in" ? 2 : 0.5)),
        );
    }
    if (cmd === "pin") {
      let p = this.groups[v]?.list[0];
      if (!p) return;
      this.pin = p.href || p.k;
      if (p.k) this.slug = p.k;
    }
    if (cmd === "site") return this.choose(v);
    if (cmd === "tab") {
      this.tab = v;
      if (v === "best") this.next = null;
      this.expanded = true;
      this.day = 0;
      if (
        ["coast", "tides"].includes(v) &&
        !this.data.selected.includes(this.slug)
      )
        this.slug = this.data.selected[0];
    }
    if (cmd === "day") this.day = Number(v);
    if (cmd === "dialog") this.dialog = v;
    if (cmd === "close") {
      this.dialog = null;
      this.el.querySelector("dialog")?.close();
    }
    if (cmd === "compact") this.expanded = false;
    this.draw();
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
    return this.data.now.slice(0, 16);
  }
  get marine() {
    return this.data.marine?.[this.slug];
  }
  get air() {
    return this.data.air?.[this.slug];
  }
  get upcoming() {
    return (this.marine?.turns || []).filter((t) => t.time > this.now);
  }
  advice() {
    let d = this.data,
      q = d.quality?.[this.slug],
      notes = d.alerts?.filter(
        (a) => a.sites.includes(this.slug) || !a.sites.length,
      );
    return `${notes?.map((n) => ext(city + "/alerts-dashboard/", icon("alert") + `<span><b>${shark(n.title) ? "Shark notice · City" : n.sites.length ? "City coastal notice" : "City notice · Check affected sites"}</b><small>${esc(n.title)}</small></span>`, "strip warn")).join("") || ""}
${!notes ? ext(city + "/alerts-dashboard/", "City notices unavailable · Check City alerts", "strip warn") : ""}
${ext(city + "/" + this.slug + "/", icon("water") + `<span><b>Water sample · ${date(q?.date)} ${q?.date?.slice(0, 4) || ""}</b><small>${q ? fmt(q.count, " cfu/100 ml", 0) + " · 365 days " + esc(q.annual || "unrated") : "Results unavailable"}</small></span><strong class="flag ${["Green", "Red", "Amber"].includes(q?.flag) ? q.flag : ""}">${esc(q?.flag || "Unknown")}</strong>`, "strip")}
<p class="fine">Samples describe past conditions. Check ${ext(city + "/alerts-dashboard/", "City alerts")} and beach flags before entering the water.</p>`;
  }
  hero() {
    let s = this.s,
      r = this.r,
      t = this.upcoming[0],
      sun = this.air?.sun[this.now.slice(0, 10)];
    return `<div class="hero"><div class="tag">${esc(s.coast)} · ${clock(this.now)} SAST</div>
<h2>${esc(s.name)}</h2><div class="temp">${fmt(r.sea_surface_temperature, "°", 1)}<span>Sea °C · model</span></div>
<div class="line">${icon("sun", 16)} ${fmt(r.temperature_2m, "°C")} · ${weather(r.weather_code)}</div>
<div class="sunline">↑ ${clock(sun?.[0])} &nbsp; ↓ ${clock(sun?.[1])}</div></div>
<div class="grid">${[
      [
        "tides",
        (r.tide || "Tide") + " · est.",
        t ? clock(t.time) : "—",
        t ? t.kind + " · " + date(t.time) : "No turn data",
      ],
      [
        "coast",
        "Swell",
        fmt(r.swell_wave_height, " m"),
        compass(r.swell_wave_direction) +
          " · " +
          fmt(r.swell_wave_period, " s"),
      ],
      [
        "wind",
        "Wind · " + compass(r.wind_direction_10m),
        this.wind(r.wind_speed_10m),
        "Gust " + this.wind(r.wind_gusts_10m),
      ],
      [
        "sun",
        "UV index",
        fmt(r.uv_index),
        "Rain " + fmt(r.precipitation_probability, "%", 0),
      ],
    ]
      .map(
        ([ic, k, v, x]) =>
          `<button data-a="tab:tides"><small>${icon(ic, 16)}${k}</small><b>${v}</b><small>${x}</small></button>`,
      )
      .join("")}</div>`;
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
    const lo = Math.min(-0.2, ...levels),
      hi = Math.max(0.2, ...levels);
    let path = levels
      .map(
        (v, i) =>
          (i ? "L" : "M") +
          (20 + i * 24) +
          " " +
          (126 - ((v - lo) / (hi - lo)) * 98),
      )
      .join(" ");
    const nowX = 20 + Number(this.now.slice(11, 13)) * 24;
    const chart = levels.every(Number.isFinite)
      ? `<svg class="chart" viewBox="0 0 592 158" role="img" aria-label="Estimated hourly sea level in metres relative to mean sea level">
<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#37d8dd" stop-opacity=".45"/><stop offset="1" stop-color="#2ca2c5" stop-opacity=".04"/></linearGradient></defs>
<path stroke="#478594" stroke-opacity=".5" stroke-dasharray="4 5" d="M20 ${126 + (lo / (hi - lo)) * 98}H572"/>
<path fill="url(#fill)" d="${path}V135H20Z"/><path d="${path}" fill="none" stroke="#55e1da" stroke-width="3" stroke-linejoin="round"/>
${!d ? `<path stroke="#ffd697" d="M${nowX} 16V135"/><circle cx="${nowX}" cy="${126 - ((levels[Number(this.now.slice(11, 13))] - lo) / (hi - lo)) * 98}" fill="#ffce84" stroke="#102334" stroke-width="2" r="6"/>` : ""}
${[0, 4, 8, 12, 16, 20, 23].map((i) => `<text x="${20 + i * 24}" y="153">${String(i).padStart(2, "0")}h</text>`).join("")}</svg>`
      : "<p>Sea level unavailable for this day.</p>";
    return `<div class="line"><b>${esc(this.s.name)}</b><span>${date(day)} · SAST</span></div>
<div class="days">${["Today", "Tomorrow", "Day 3"].map((v, i) => `<button aria-pressed="${i === d}" data-a="day:${i}">${v}</button>`).join("")}</div>
<section><div class="line"><b>Tide estimates</b><small>${!d ? fmt(this.r.sea_level_height_msl, " m MSL", 2) : "m MSL"}</small></div>
${chart}
<div class="turns">${turns.map((t) => `<div><small>${t.kind === "High" ? "↑" : "↓"} ${t.kind}</small><b>${clock(t.time)}</b><small>${fmt(t.level, " m", 2)}</small></div>`).join("")}</div>
<p>Modelled sea level relative to mean sea level. Approximate turns only. Unsuitable for navigation or judging access.</p></section>
<div class="line"><b>Hourly outlook</b><small>Marine grid ≈ ${dist} km away</small></div>
<div class="table"><table><thead><tr><th>SAST</th><th>Sea °C</th><th>Wave</th><th>Swell</th><th>Wind</th><th>UV</th></tr></thead><tbody>
${times
  .map((t) => {
    let v = sea?.hours[t] || {},
      a = air?.hours[t] || {};
    return `<tr class="${t.slice(0, 13) === this.now.slice(0, 13) ? "now" : ""}"><td>${clock(t)}</td><td>${fmt(v.sea_surface_temperature, "°")}</td><td>${fmt(v.wave_height, " m")}</td><td>${fmt(v.swell_wave_height, " m")}<small>${compass(v.swell_wave_direction)} · ${fmt(v.swell_wave_period, " s")}</small></td><td>${this.wind(a.wind_speed_10m)}<small>${compass(a.wind_direction_10m)}</small></td><td>${fmt(a.uv_index)}</td></tr>`;
  })
  .join("")}</tbody></table></div>`;
  }
  guide() {
    const s = this.s,
      profile = profiles.find(([prefix]) => this.slug.startsWith(prefix));
    return `<div class="line"><b>${esc(s.name)}</b>${ext(map(s.lat, s.lon), "Map", "btn")}</div>
<p>${esc(s.coast)} · City monitoring point · ${Math.abs(s.lat)}° S, ${s.lon}° E</p>
${profile ? `<p>${profile[2]} ${ext(beachInfo + profile[1] + "/", "City facilities")}</p>` : ext(beachInfo, "City facilities directory", "row")}
${this.advice()}${this.safety()}${this.facilities()}
<section><b>Nearby public toilets</b><p>City locations within 1.2 km, measured in a straight line. Opening hours and access may vary.</p>
${s.wc.map(([dist, n, y, x]) => ext(map(y, x), `<span>${esc(n)}<small>≈ ${dist} m · Open map</small></span>`, "row")).join("") || "<p>No nearby pin in the City directory.</p>"}
${ext("https://www.capetown.gov.za/local-and-communities/see-all-city-facilities/our-service-facilities/public-toilets/", "Public toilet directory")}</section>
${ext(city + "/" + this.slug + "/", "City beach information & lifeguard schedule", "row")}
${ext(city + "/water-quality-guidelines", "Understanding sample results", "row")}
${!this.data.selected.includes(this.slug) ? "<p>To forecast this site, add it under Settings → Devices & services → Beach Watch Cape Town → Configure. Conditions and Tides open your first favourite.</p>" : ""}
${this.sos()}`;
  }
  sos() {
    return `<section class="rescue"><div class="line"><b>Emergency contacts</b>${icon("sos")}</div>
${[
  ["NSRI · Sea Rescue", "087 094 9774"],
  ["National · mobile", "112"],
  ["City emergency", "021 480 7700"],
  ["City · landline", "107"],
]
  .map(
    ([label, tel]) =>
      `<a class="row" href="tel:${tel.replaceAll(" ", "")}">${label}<b>${icon("phone", 15)} ${tel}</b></a>`,
  )
  .join("")}
<p>Give your actual location and nearest landmark. Beach map pins mark sampling sites. ${ext("https://www.nsri.org.za/rescue/", "NSRI")} · ${ext("https://www.capetown.gov.za/general/contact-us/", "City")}</p></section>`;
  }
  cams() {
    const coast = this.s.coast;
    return `<b>Coastal cameras</b><p>Open the host’s page for its latest view. Some feeds are snapshots or may be offline.</p>${[
      coast,
      coast === "Atlantic" ? "False Bay" : "Atlantic",
    ]
      .map(
        (group) =>
          `<h4>${group}</h4>${cams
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
${ext(secret, "Full guide · Secret Cape Town", "row")}`;
  }
  status() {
    const d = this.data;
    return (
      Object.entries(sources)
        .map(([k, name]) => {
          const h = d.health[k] || {};
          return `<div class="row"><span><b>${name}</b><small>${h.last ? when(local(h.last)) + " SAST" : "Awaiting first reading"} · ${h.minutes} min</small><small>${esc(h.error || "")}</small></span>${d[k] != null ? "Online" : "Unavailable"}</div>`;
        })
        .join("") +
      `<p>Requests since HA started · ${Object.values(d.requests).reduce((a, b) => a + b, 0)}. Cards and automations share the same data.</p><p>Hourly estimates may use the same offshore point for nearby beaches. Wave heights are model estimates, not breaking surf. Weather by Open-Meteo. Marine forecasts use Copernicus Marine Service, ECMWF, NOAA and DWD data.</p>`
    );
  }
  draw() {
    if (!this.c || !this.h) return;
    let d = this.data;
    if (!d) {
      this.el.innerHTML = `<main><b>Beach Watch Cape Town</b><p>${esc(this.error || (this.key ? "Loading…" : "Check the integration and connection"))}</p>${this.key && this.error ? '<button data-a="retry">Retry</button>' : ""}${this.sos()}</main>`;
      return;
    }
    if (
      !Object.hasOwn(d.sites, this.slug) ||
      (!d.selected.includes(this.slug) &&
        !["guide", "cams", "atlas"].includes(this.tab))
    )
      this.slug = d.selected[0];
    const select = (keys) =>
      keys
        .map(
          (k) =>
            `<option value="${k}" ${this.slug === k ? "selected" : ""}>${esc(d.sites[k].name)}</option>`,
        )
        .join("");
    const compact = this.c.compact && !this.expanded;
    const ok = Object.keys(sources).filter((k) => d[k] != null).length;
    this.el.innerHTML = `<header><img alt="" src="${root}icon.png"><div><strong>${esc(this.c.title || "Beach Watch")}</strong><small>CAPE TOWN</small></div><button class="feeds ${ok === 4 ? "" : "warn"}" data-a="dialog:feeds" aria-label="Data sources"><i></i>${ok}/4</button><button class="bell ${d.phone ? "on" : ""}" aria-label="Phone alerts" data-a="dialog:bell">${icon("bell")}</button><button class="help" data-a="dialog:sos">${icon("sos", 17)} SOS</button></header>
${
  compact
    ? ""
    : `<nav>${Object.entries(names)
        .map(
          ([k, n]) =>
            `<button data-a="tab:${k}" aria-pressed="${this.tab === k}">${icon(k)}${n}</button>`,
        )
        .join("")}</nav>`
}
<main>
<div class="picker">${icon("guide")}<select aria-label="Choose beach"><optgroup label="Forecast favourites">${select(d.selected)}</optgroup><optgroup label="All other sites · guide only">${select(
      Object.keys(d.sites)
        .filter((k) => !d.selected.includes(k))
        .sort((a, b) => d.sites[a].name.localeCompare(d.sites[b].name)),
    )}</optgroup></select></div>
${ok < 4 ? '<button class="strip warn" data-a="dialog:feeds">Some sources unavailable · View status</button>' : ""}
${
  compact || this.tab === "coast"
    ? this.hero() +
      this.advice() +
      (compact ? "" : this.safety()) +
      (compact
        ? '<button class="row" data-a="tab:coast">Explore beaches →</button>'
        : `<div class="line"><b>Compare favourites</b><small>Sea · Wind · Swell</small></div>${d.selected
            .map((k) => {
              let v = d.snap[k] || {};
              return `<button class="row compare" data-a="site:${k}"><span>${esc(d.sites[k].name)}${v.advisories ? " ⚠" : ""}</span><b>${fmt(v.sea_surface_temperature, "°")}</b><span>${this.wind(v.wind_speed_10m)}</span><span>${fmt(v.swell_wave_height, " m")}</span>${icon("arrow", 15)}</button>`;
            })
            .join("")}`)
    : this[this.tab]()
}
${!compact && this.c.compact ? '<button data-a="compact">Collapse</button>' : ""}</main>
<footer>${ext(city, "City of Cape Town")} · ${ext(meteo, "Open-Meteo")} · ${ext("https://doi.org/10.48670/moi-00016", "Copernicus Marine")}<br>ECMWF · NOAA · DWD · Forecasts in SAST</footer>
${this.dialog ? `<dialog aria-label="${this.dialog === "bell" ? "Phone alerts" : this.dialog === "sos" ? "Emergency contacts" : "Data sources"}"><div class="line"><b>${this.dialog === "bell" ? "Phone alerts" : this.dialog === "sos" ? "Cape Town" : "Data sources"}</b><button data-a="close" aria-label="Close">${icon("close")}</button></div>${this.dialog === "bell" ? this.bell() : this.dialog === "sos" ? this.sos() : this.status()}</dialog>` : ""}`;
    this.pan();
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
    name: "Beach Watch Cape Town",
    description: "Compare beaches, explore the coast and set phone alerts.",
  });
}
