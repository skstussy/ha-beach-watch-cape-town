const root = "/ha_beach_watch_cape_town/",
  city = "https://beachalerts.capetown.gov.za",
  secret = "https://secretcapetown.co.za/cape-town-webcams/",
  meteo = "https://open-meteo.com/en/docs/marine-weather-api";
const names = {
  coast: "Conditions",
  tides: "Tides",
  guide: "Beach guide",
  cams: "Webcams",
};
const sources = {
  air: "Weather · Open-Meteo",
  marine: "Marine · Open-Meteo",
  quality: "City water samples",
  alerts: "City coastal notices",
};
const icons = {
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
    ];
    this.form.hass = this.h;
    this.form.data = this.c;
  }
}
class Beach extends HTMLElement {
  static getConfigElement() {
    return document.createElement("beach-watch-cape-town-editor");
  }
  static getStubConfig() {
    return { tab: "coast" };
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<link rel="stylesheet" href="${root}beach.css?v=0.1.0"><ha-card></ha-card>`;
    this.el = this.shadowRoot.querySelector("ha-card");
    this.el.addEventListener("click", (e) =>
      this.click(e.target.closest("[data-a]")?.dataset.a),
    );
    this.el.addEventListener("change", (e) => {
      if (e.target.matches("select")) this.choose(e.target.value);
    });
    this.el.addEventListener(
      "cancel",
      () => {
        this.dialog = null;
      },
      true,
    );
  }
  setConfig(c) {
    this.c = c;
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
      this.draw();
      return;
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
    const key = this.key;
    try {
      const d = await this.h.callWS({
        type: "ha_beach_watch_cape_town/dashboard",
      });
      if (this.key === key) {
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
      this.draw();
    }
  }
  choose(s) {
    if (!Object.hasOwn(this.data.sites, s)) return;
    this.slug = s;
    this.day = 0;
    if (!this.data.selected.includes(s)) this.tab = "guide";
    this.expanded = true;
    this.draw();
  }
  click(a) {
    if (!a) return;
    let [cmd, v] = a.split(":");
    if (cmd === "retry") return this.fetchData();
    if (cmd === "site") return this.choose(v);
    if (cmd === "tab") {
      this.tab = v;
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
    return `${notes?.map((n) => ext(city + "/alerts-dashboard/", icon("alert") + `<span><b>${n.sites.length ? "City coastal notice" : "City notice · Check affected sites"}</b><small>${esc(n.title)}</small></span>`, "strip warn")).join("") || ""}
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
${this.advice()}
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
        this.tab !== "guide" &&
        this.tab !== "cams")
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
    this.el.innerHTML = `<header><img alt="" src="${root}icon.png"><div><strong>${esc(this.c.title || "Beach Watch")}</strong><small>CAPE TOWN</small></div><button class="feeds ${ok === 4 ? "" : "warn"}" data-a="dialog:feeds" aria-label="Data sources"><i></i>${ok}/4</button><button class="help" data-a="dialog:sos">${icon("sos", 17)} SOS</button></header>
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
${this.dialog ? `<dialog aria-label="${this.dialog === "sos" ? "Emergency contacts" : "Data sources"}"><div class="line"><b>${this.dialog === "sos" ? "Cape Town" : "Data sources"}</b><button data-a="close" aria-label="Close">${icon("close")}</button></div>${this.dialog === "sos" ? this.sos() : this.status()}</dialog>` : ""}`;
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
    description: "Tides, swell, beach notices, public toilets and webcams.",
  });
}
