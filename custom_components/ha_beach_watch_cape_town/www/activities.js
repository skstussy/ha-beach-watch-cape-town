// Pure forecast calculations in SAST. All activity wind limits are in knots.
export const sports = {
  kite: "Kitesurfing",
  surf: "Surfing",
  swim: "Swimming",
  sup: "Stand-up paddling",
  snorkel: "Snorkelling",
  fish: "Fishing",
  kayak: "Kayaking",
  sail: "Windsurfing",
  dog: "Dog walking",
  family: "Family outing",
  photo: "Photography",
  run: "Beach running",
  whale: "Whale watching",
};
const profiles = {
  // minimum / maximum wind, maximum gust, minimum / maximum swell,
  // minimum water temperature and desired session length. Preference examples only.
  kite: [13, 25, 32, 0, 2.6, 10, 2],
  surf: [0, 14, 22, 0.6, 2.5, 10, 2],
  swim: [0, 12, 18, 0, 1.6, 14, 1],
  sup: [0, 9, 14, 0, 1.2, 12, 1],
  snorkel: [0, 9, 15, 0, 1.2, 13, 1],
  fish: [0, 15, 24, 0, 2, 0, 2],
  kayak: [0, 11, 16, 0, 1.5, 10, 2],
  sail: [10, 25, 32, 0, 2.6, 10, 2],
  dog: [0, 19, 28, 0, 6, 0, 1],
  family: [0, 15, 23, 0, 4, 0, 2],
  photo: [0, 18, 26, 0, 6, 0, 1],
  run: [0, 16, 27, 0, 6, 0, 1],
  whale: [0, 16, 24, 0, 4, 0, 1],
};
const finite = Number.isFinite;
const limits = (value, a, b) => Math.max(a, Math.min(b, value));
const angle = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const pad = (n) => String(n).padStart(2, "0");
const hr = (n) => pad(n) + ":00";
const minute = (t) =>
  t ? Number(t.slice(11, 13)) * 60 + Number(t.slice(14, 16)) : NaN;
const displayMinute = (m) => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
const shift = (day, i) =>
  new Date(Date.parse(day + "T00:00Z") + i * 86400000)
    .toISOString()
    .slice(0, 10);
const weekday = (day) => new Date(day + "T12:00Z").getUTCDay();
const kiters = ["kite", "sail"];
const paddlers = ["sup", "kayak", "snorkel"];
const wet = (id) =>
  kiters.includes(id) || paddlers.includes(id) || ["surf", "swim"].includes(id);
const windSport = (id) => kiters.includes(id) || paddlers.includes(id);
const settings = (id, level = "intermediate") => {
  let [low, high, gust, minWave, maxWave, temp, duration] = profiles[id];
  if (kiters.includes(id) && level === "beginner") {
    low = 12;
    high = 18;
    gust = 22;
    maxWave = 1.3;
  }
  if (kiters.includes(id) && level === "advanced") {
    high = 30;
    gust = 36;
    maxWave = 3;
  }
  return {
    low,
    high,
    gust,
    minWave,
    maxWave,
    temp,
    duration,
    level,
    start: 5,
    end: 21,
    days: "all",
    range: 0,
    facility: "any",
    rain: 55,
    period: id === "surf" ? 7 : 0,
    preferred: "any",
    tide: "any",
  };
};
export function orientation(dir, sea) {
  if (!finite(dir) || !finite(sea)) return { label: "Unverified", delta: null };
  const delta = angle(dir, sea);
  return {
    delta,
    off: delta > 90,
    label:
      delta <= 30
        ? "Onshore"
        : delta < 70
          ? "Cross-onshore"
          : delta <= 90
            ? "Cross-shore"
            : delta < 150
              ? "Cross-offshore"
              : "Offshore",
  };
}
function moon(day) {
  const age =
    ((((Date.parse(day + "T10:00Z") - Date.UTC(2000, 0, 6, 18, 14)) /
      86400000 /
      29.530588853) %
      1) +
      1) %
    1;
  const phase = [
    "New moon",
    "Waxing crescent",
    "First quarter",
    "Waxing gibbous",
    "Full moon",
    "Waning gibbous",
    "Last quarter",
    "Waning crescent",
  ][Math.round(age * 8) % 8];
  return (
    phase + " · " + Math.round(50 * (1 - Math.cos(age * 2 * Math.PI))) + "% lit"
  );
}
function dist(home, site) {
  if (!finite(home?.latitude) || !finite(home?.longitude)) return null;
  return Math.hypot(
    (site.lat - home.latitude) * 111.195,
    (site.lon - home.longitude) *
      111.195 *
      Math.cos(((site.lat + home.latitude) * Math.PI) / 360),
  );
}
function rainfall(air, day, hour) {
  let total = 0;
  for (let i = 0; i < 24; i++) {
    const v =
      air?.hours[shift(day, hour < i ? -1 : 0) + "T" + hr((24 + hour - i) % 24)]
        ?.precipitation;
    if (!finite(v)) return null;
    total += v;
  }
  return total;
}
const kiteAreas = new Set(["big-bay", "tableview", "melkbosstrand"]);
const shoreDogs = new Set([
  "tableview",
  "clovelly-beach",
  "dangers-beach",
  "glencairn-beach",
  "lagoon-beach",
  "long-beach-kommetjie",
  "simons-town-long-beach",
  "mouille-point-beach",
  "windmill-beach",
  "fishermans-beach",
]);
function dogHour(k, month, h) {
  if (shoreDogs.has(k)) return true;
  if (
    [
      "muizenberg-surfers-corner",
      "muizenberg-pavilion",
      "glen-beach",
      "llandudno",
    ].includes(k)
  )
    return (month > 3 && month < 11) || h < 9 || h >= 18;
  if (k === "melkbosstrand")
    return (month > 3 && month < 12) || h < 9 || h >= 19;
  if (k === "clifton-second-beach" || k === "clifton-fourth-beach")
    return month > 3 && month < 11;
  return false;
}
function model(d, k, day, h, face) {
  let t = day + "T" + hr(h),
    m = d.marine?.[k]?.hours,
    a = d.air?.[k]?.hours[t] || {},
    b = m?.[t] || {};
  const wind = finite(a.wind_speed_10m) ? a.wind_speed_10m / 1.852 : null;
  const gust = finite(a.wind_gusts_10m) ? a.wind_gusts_10m / 1.852 : null;
  let next =
    m?.[h === 23 ? shift(day, 1) + "T00:00" : day + "T" + hr(h + 1)]
      ?.sea_level_height_msl;
  let tide =
    finite(next) && finite(b.sea_level_height_msl)
      ? next > b.sea_level_height_msl
        ? "Rising"
        : next < b.sea_level_height_msl
          ? "Falling"
          : "Level"
      : "Unknown";
  return {
    ...a,
    ...b,
    h,
    t,
    wind,
    gust,
    tide,
    shore: orientation(a.wind_direction_10m, face),
  };
}
function evaluate(id, p, r, ref) {
  const {
    wind: w,
    gust: g,
    wind_direction_10m: dir,
    shore,
    swell_wave_height: s,
    swell_wave_period: period,
    sea_surface_temperature: f,
    precipitation_probability: rain,
    uv_index: u,
    weather_code: c,
    temperature_2m: air,
    visibility: vis,
    cloud_cover: cloud,
    h,
    tide,
  } = r;
  const { k, month, rise, set, day, coast } = ref;
  let required = [w, g, dir, rain, u, c, air];
  if (wet(id) || id === "fish" || p.minWave > 0 || p.maxWave < 6)
    required.push(s);
  if (wet(id) || p.temp > 0) required.push(f);
  if (id === "surf" || p.period > 0) required.push(period);
  if (id === "whale" || id === "photo") required.push(vis);
  if (id === "photo") required.push(cloud);
  if (["run", "dog", "fish"].includes(id))
    required.push(r.sea_level_height_msl);
  if (!required.every(finite)) return "Incomplete forecast";
  if (c >= 95) return "Thunderstorms forecast";
  if (id === "dog" && !dogHour(k, month, h))
    return "Dog zone or hours unconfirmed";
  if (id === "swim" && (h < ref.from || h >= ref.until))
    return "Outside roster hours";
  if (windSport(id) && shore.delta == null) return "Coast angle unverified";
  if (windSport(id) && shore.off) return "Offshore wind component";
  if (kiters.includes(id) && shore.delta <= 30) return "Direct onshore wind";
  if (p.preferred !== "any" && angle(dir, Number(p.preferred)) > 45)
    return "Outside wind sector";
  if (w < p.low || w > p.high) return "Wind outside limits";
  if (g > p.gust) return "Gust above limit";
  if (finite(s) && (s < p.minWave || s > p.maxWave))
    return "Swell outside limits";
  if (p.period && period < p.period) return "Swell period too short";
  if (p.temp && f < p.temp) return "Water below preference";
  if (rain > p.rain) return "Rain above preference";
  if (p.tide !== "any" && p.tide !== tide) return "Tide outside preference";
  let windFit = kiters.includes(id)
    ? Math.abs(w - (p.high + p.low) / 2) * 2
    : w * 0.95;
  let penalty = windFit + Math.max(0, g - w) * 0.7 + rain * 0.22 + u * 0.85;
  if (kiters.includes(id))
    penalty += Math.abs(70 - shore.delta) * 0.23 + s * 1.6;
  if (id === "surf")
    penalty +=
      Math.abs(s - 1.35) * 8 +
      Math.max(0, 13 - period) * 2 +
      (shore.off ? 0 : 6);
  if (paddlers.includes(id) || id === "swim")
    penalty +=
      s * 6 + Math.max(0, 19 - f) * 1.3 + (r.wind_wave_height ?? 1) * 5;
  if (id === "family") penalty += Math.abs(23 - air) * 1.6 + u;
  if (["dog", "run"].includes(id))
    penalty +=
      Math.abs(17 - air) * 1.3 +
      limits((r.sea_level_height_msl + 1) * 8, 0, 20);
  if (id === "fish") penalty += s * 5 + (tide === "Rising" ? 0 : 5);
  if (id === "photo")
    penalty +=
      Math.min(
        35,
        Math.min(Math.abs(h * 60 + 30 - rise), Math.abs(h * 60 + 30 - set)) *
          0.16,
      ) +
      Math.abs(30 - cloud) * 0.16;
  if (id === "whale")
    penalty +=
      s * 4 +
      (month < 6 || month > 11 ? 16 : 0) +
      (coast === "Atlantic" ? 8 : 0);
  if (id === "photo" || id === "whale")
    penalty += Math.max(0, 10000 - vis) * 0.002;
  return Math.round(limits(100 - penalty, 0, 100));
}
export function calculate(d, k, id, p, day, areas, home) {
  const site = d.sites[k],
    a = areas[k] || {},
    air = d.air?.[k],
    sea = d.marine?.[k],
    sun = air?.sun[day] || [],
    rise = minute(sun[0]),
    set = minute(sun[1]),
    km = dist(home, site),
    regional = !!site.region,
    coast = site.coast,
    month = +day.slice(5, 7);
  const sampled = d.quality?.[k],
    notes = regional
      ? []
      : d.alerts?.filter((n) => !n.sites.length || n.sites.includes(k));
  const now = d.now.slice(0, 16),
    today = now.slice(0, 10);
  const rain24 = rainfall(air, today, +now.slice(11, 13));
  const george = site.district === "George" && site.roster,
    from = george ? (day < "2026-12-14" ? 9 : 7) : 10,
    until = george ? (day < "2026-12-14" ? 17 : 19) : 18;
  let reason = "";
  if (!air || !sea || !finite(rise) || !finite(set))
    reason = "Forecast unavailable";
  else if (!regional && !notes) reason = "City notices unavailable";
  else if (notes?.length) reason = "Review City notice";
  else if (!regional && wet(id) && sampled?.flag !== "Green")
    reason = "Check City water sample";
  else if (
    (p.days === "weekend" && weekday(day) % 6 !== 0) ||
    (p.days === "weekday" && weekday(day) % 6 === 0)
  )
    reason = "Outside selected days";
  else if (p.range && (km == null || km > p.range))
    reason =
      km == null ? "Home distance unavailable" : "Outside distance limit";
  else if (
    (p.facility === "wc" && !site.wc.length) ||
    (p.facility === "chair" && !a.chair) ||
    (p.facility === "park" && !a.park) ||
    (p.facility === "guard" && ((!george && !a.guard) || a.patrol))
  )
    reason = "Facility unconfirmed";
  else if (kiters.includes(id) && !kiteAreas.has(k) && !site.kite)
    reason = "Wind sport area unverified";
  else if (wet(id) && id !== "swim" && k.includes("tidal-pool"))
    reason = "Pool sampling site";
  else if (
    id === "swim" &&
    ((!george && !a.guard) ||
      a.patrol ||
      /unconfirmed/i.test(a.guard) ||
      day < "2026-12-01" ||
      day > (george ? "2027-01-31" : "2027-02-28"))
  )
    reason = "No matching summer roster";
  let windows = [],
    run = [],
    hours = [],
    failed = {};
  function flush() {
    if (run.length) {
      const start = run[0].start,
        end = run.at(-1).end;
      if (end - start >= p.duration * 60)
        windows.push({
          start,
          end,
          rows: run,
          score: Math.round(run.reduce((v, r) => v + r.score, 0) / run.length),
        });
      run = [];
    }
  }
  for (let h = 0; h < 24; h++) {
    let r = model(d, k, day, h, site.facing);
    hours.push(r);
    r.start = Math.max(
      h * 60,
      rise,
      p.start * 60,
      day === today ? minute(now) : 0,
    );
    r.end = Math.min((h + 1) * 60, set, p.end * 60);
    if (reason || day < today || !(r.end > r.start)) {
      flush();
      continue;
    }
    let q = evaluate(id, p, r, {
      k,
      month,
      day,
      rise,
      set,
      coast,
      from,
      until,
    });
    if (typeof q === "number") {
      r.score = q;
      run.push(r);
    } else {
      r.reason = q;
      failed[q] = (failed[q] || 0) + 1;
      flush();
    }
  }
  flush();
  windows.sort(
    (a, b) => b.score - a.score || b.end - b.start - (a.end - a.start),
  );
  if (!windows.length && !reason)
    reason = hours.some((r) => finite(r.score))
      ? "No continuous window long enough"
      : Object.keys(failed).sort((a, b) => failed[b] - failed[a])[0] ||
        "No remaining daylight in range";
  return {
    site,
    k,
    km,
    regional,
    day,
    sun,
    rise,
    set,
    reason,
    notes,
    rain24,
    hours,
    windows,
    best: windows[0],
  };
}

const club = "https://www.capetownkiteclub.com/spot-guide",
  rescue = "https://www.nsri.org.za/support-us/kiteboarders/";
const cityRain =
  "https://www.capetown.gov.za/explore-and-enjoy/nature-and-outdoors/our-precious-biodiversity/coastal-water-quality/";
const kitLinks = "https://wind2speed.africa/";
const tips = {
  kite: "Compare wind against the shoreline and check the gust spread. Ask local riders about launch space and landing conditions. Avoid swimmers and marked bathing areas.",
  sail: "Check wind shifts, rigging space and local access. Stay clear of bathers and marked swimming zones.",
  surf: "Look for longer swell periods and the wind angle. Offshore forecasts cannot resolve breaking waves, rips or crowding. Keep outside the bathing area.",
  swim: "Only the published summer roster is considered. Swim between the lifeguards’ flags and confirm they are present. A green sample describes a past water test.",
  sup: "Look for low gusts and small wind waves. Verify local currents, launch areas and the return leg.",
  snorkel:
    "Small wind waves may mean less surface chop. Weather visibility is through air. Underwater visibility is unknown.",
  kayak:
    "Compare wind and swell with the return leg. Check local rules, landing options and rescue arrangements.",
  fish: "Check local permits, species limits, swell and protected areas. The tide model cannot predict access to rocks or a safe retreat.",
  dog: "Read signs at your entry point. Dog rules vary by season and beach section. Check surface heat and bring fresh water.",
  family:
    "Compare shade needs, UV, toilets, air temperature and gusts. This is a land outing profile. Check swimming conditions separately.",
  photo:
    "This ranking favours light near sunrise and sunset with partial cloud. Cloud layers and mountains can change actual light.",
  run: "Compare apparent temperature, UV and tide. Lower model sea level gets a bonus. Sand access and footing are unknown.",
  whale:
    "For a shore-based lookout, compare atmospheric visibility, wind and swell. The southern right whale season is a guide only. Sightings are never guaranteed.",
};
const rangeText = (w) => displayMinute(w.start) + "–" + displayMinute(w.end);
const grade = (s) => (s >= 80 ? "strong" : s >= 60 ? "fair" : "low");
export function buildSessions({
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
  return class Sessions extends HTMLElement {
    get activity() {
      return Object.hasOwn(sports, this.activeSport)
        ? this.activeSport
        : "kite";
    }
    get prefs() {
      return { ...settings(this.activity), ...this.personal?.[this.activity] };
    }
    readPrefs() {
      this.personal = {};
      this.storageKey = "beach-watch:activities:1:" + (this.user || "demo");
      try {
        this.personal = JSON.parse(localStorage.getItem(this.storageKey)) || {};
      } catch {}
    }
    savePrefs(reset = false) {
      const f = this.el.querySelector(".preferences");
      if (!reset && !f.reportValidity()) return;
      if (reset) delete this.personal[this.activity];
      else {
        let p = settings(this.activity);
        for (let [k, v] of new FormData(f))
          if (Object.hasOwn(p, k))
            p[k] = typeof p[k] === "number" ? Number(v) : v;
        if (
          p.low > p.high ||
          p.gust < p.high ||
          p.minWave > p.maxWave ||
          p.start >= p.end ||
          p.duration > p.end - p.start
        ) {
          f.querySelector("output").textContent =
            "Check the range order, gust ceiling and available hours.";
          return;
        }
        this.personal[this.activity] = p;
      }
      try {
        localStorage.setItem(this.storageKey, JSON.stringify(this.personal));
        this.volatile = false;
      } catch {
        this.volatile = true;
      }
      this.dialog = null;
      this.chosenHour = null;
      this.draw();
    }
    preset(value) {
      const f = this.el.querySelector(".preferences");
      let p = settings(this.activity, value);
      for (let k of ["low", "high", "gust", "maxWave"])
        f.elements.namedItem(k).value = p[k];
    }
    preferences() {
      const p = this.prefs;
      const number = (key, label, min, max, step = 1) =>
        `<label>${label}<input name="${key}" required type="number" min="${min}" max="${max}" step="${step}" value="${esc(p[key])}"></label>`;
      const select = (key, label, items) =>
        `<label>${label}<select name="${key}">${Object.entries(items)
          .map(
            ([k, v]) =>
              `<option value="${k}" ${String(p[key]) === k ? "selected" : ""}>${v}</option>`,
          )
          .join("")}</select></label>`;
      return `<form class="preferences"><p>${sports[this.activity]} · Saved for this HA user in this browser. These are personal filters, never operating limits.</p>
${kiters.includes(this.activity) ? select("level", "Starting preset", { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" }) : ""}
<h4>Wind · knots</h4><div class="fields">
${number("low", "Minimum", 0, 60)}${number("high", "Maximum", 1, 70)}${number("gust", "Peak gust", 1, 90)}
${select("preferred", "From ±45°", { any: "All directions", 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" })}</div>
<h4>Water & weather</h4><div class="fields">
${number("minWave", "Min swell · m", 0, 10, 0.1)}${number("maxWave", "Max swell · m", 0, 12, 0.1)}${number("period", "Min period · s", 0, 25)}${number("temp", "Min sea · °C", 0, 30)}${number("rain", "Max rain chance · %", 0, 100)}
${select("tide", "Tide", { any: "Either", Rising: "Rising", Falling: "Falling" })}</div>
<h4>Availability · SAST</h4><div class="fields">
${select("days", "Days", { all: "Every day", weekend: "Weekends", weekday: "Weekdays" })}${number("duration", "Min hours", 1, 10)}${number("start", "From hour", 0, 23)}${number("end", "Until hour", 1, 24)}
${number("range", "Radius · km", 0, 1500)}${select("facility", "Required", { any: "Any", wc: "Nearby toilet", park: "Parking listed", chair: "Beach chair access", guard: "Lifeguard area" })}</div>
<p>Radius is straight-line distance from HA home. Zero disables the radius or minimum period / temperature filter. Daylight only.</p><output role="alert"></output><div class="actions"><button type="button" data-a="resetPrefs">Reset</button><button type="button" class="btn" data-a="savePrefs">Save preferences</button></div></form>`;
    }
    activityPick() {
      return `<div class="sportHead"><label>${icon("activities", 21)}<select aria-label="Choose activity" class="sport">${Object.entries(
        sports,
      )
        .map(
          ([id, n]) =>
            `<option value="${id}" ${id === this.activity ? "selected" : ""}>${n}</option>`,
        )
        .join(
          "",
        )}</select></label><button class="btn" data-a="dialog:prefs">${icon("tune", 16)} Filters</button></div>${this.volatile ? "<small>Storage unavailable · Changes apply to this session.</small>" : ""}`;
    }
    days(n, cmd = "sessionDay") {
      return `<div class="week">${Array.from({ length: 7 }, (_, i) => {
        const key = shift(this.now.slice(0, 10), i);
        return `<button data-a="${cmd}:${i}" aria-label="${date(key)}" aria-pressed="${i === n}">${i === 0 ? "Today" : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][weekday(key)]}<b>${+key.slice(-2)}</b></button>`;
      }).join("")}</div>`;
    }
    get sessionIndex() {
      const sun = this.air?.sun[this.now.slice(0, 10)];
      return this.outing ?? (sun?.[1] && this.now >= sun[1] ? 1 : 0);
    }
    plan(k = this.slug, i = this.sessionIndex) {
      return calculate(
        this.data,
        k,
        this.activity,
        this.prefs,
        shift(this.now.slice(0, 10), i),
        areas,
        this.h.config,
      );
    }
    dial(r, face) {
      const dir = r.wind_direction_10m;
      return `<svg class="dial" viewBox="0 0 180 180" role="img" aria-label="Wind from ${compass(dir)}, ${r.shore.label}">
<circle cx="90" cy="90" r="86" fill="#062239" fill-opacity=".83" stroke="#70e7e577"/>
<circle cx="90" cy="90" r="78" fill="none" stroke="#bcecfba8" stroke-width="3" stroke-dasharray="1 9.21"/>
${finite(face) ? `<g transform="rotate(${face} 90 90)"><path d="M38 90a52 52 0 0 1 104 0Z" fill="#1c869c"/><path d="M38 90a52 52 0 0 0 104 0Z" fill="#446056"/><path d="M38 90h104" stroke="#fed897" stroke-width="2"/></g>` : ""}
<g fill="#dbeff5" font-size="12" font-weight="700" text-anchor="middle"><text x="90" y="29">N</text><text x="90" y="160">S</text><text x="24" y="94">W</text><text x="156" y="94">E</text></g>
${finite(dir) ? `<g class="needle" style="--angle:${dir}deg"><path d="M90 139 75 106l11 4V46h8v64l11-4Z" fill="#fff" stroke="#092b3a" stroke-width="1.5"/><circle cx="90" cy="42" r="6" fill="#ffad75" stroke="#193849" stroke-width="2"/></g>` : ""}</svg>`;
    }
    warning(plan, r) {
      let warnings = [];
      if (plan.regional)
        warnings.push(
          "Weather only · Local closures, flags and water tests are unverified.",
        );
      else if (plan.notes?.length)
        warnings.push(...plan.notes.map((n) => n.title));
      else if (!plan.notes) warnings.push("City notices unavailable.");
      let windReason = "";
      if (r.shore.off && windSport(this.activity))
        windReason = "Offshore wind component";
      else if (
        kiters.includes(this.activity) &&
        r.shore.delta !== null &&
        r.shore.delta <= 30
      )
        windReason = "Direct onshore wind";
      if (windReason)
        warnings.push(windReason + " · Excluded from session matches.");
      if (
        plan.reason &&
        plan.reason !== windReason &&
        !(plan.reason === "City notices unavailable" && !plan.notes)
      )
        warnings.push(plan.reason);
      return warnings.length
        ? `<div class="caveat">${icon("alert", 18)}<span>${warnings.map(esc).join("<br>")}</span></div>`
        : "";
    }
    sessionChart(plan, r) {
      let start = limits((this.chartOrigin ?? r.h) - 5, 0, 12);
      let rows = plan.hours.slice(start, start + 12);
      const top = Math.max(
        12,
        ...rows.flatMap((q) => [q.wind, q.gust]).filter(finite),
      );
      return `<section class="windPlot"><div class="line"><b>Wind outlook</b><small>${date(plan.day)} · SAST</small></div>
<div class="plotKey"><span>Wind</span><span>Peak gust</span><small>Knots</small></div>
<div class="windBars">${rows.map((q) => `<button data-a="slot:${q.h}" aria-label="${hr(q.h)}, wind ${fmt(q.wind, " knots", 0)}, gust ${fmt(q.gust, " knots", 0)}" aria-pressed="${r.h === q.h}"><strong>${fmt(q.gust, "", 0)}</strong><span><i style="height:${(100 * (q.gust || 0)) / top}%"></i><i style="height:${(100 * (q.wind || 0)) / top}%"></i></span><b>${fmt(q.wind, "", 0)}</b><small>${pad(q.h)}</small></button>`).join("")}</div>
<div class="line"><button data-a="slot:${Math.max(0, r.h - 1)}" aria-label="Previous hour">←</button><small>Select an hour · ${hr(r.h)}</small><button data-a="slot:${Math.min(23, r.h + 1)}" aria-label="Next hour">→</button></div></section>`;
    }

    summary(w) {
      const winds = w.rows.map((r) => r.wind);
      return `${rangeText(w)} · ${fmt(Math.min(...winds), "", 0)}–${fmt(Math.max(...winds), " kt", 0)} · Gust ${fmt(Math.max(...w.rows.map((r) => r.gust)), " kt", 0)}`;
    }
    activities() {
      let plan = this.plan(),
        { best, day, site, windows, hours } = plan,
        id = this.activity;
      const hour =
          this.chosenHour ??
          best?.rows[0].h ??
          (this.sessionIndex === 0 ? Number(this.now.slice(11, 13)) : 12),
        r = hours[hour];
      const kt = (v) => fmt(v, " kt", 0);
      const diff =
        finite(r.gust) && finite(r.wind) ? Math.max(0, r.gust - r.wind) : null;
      let card = (label, value, sub) =>
        `<div><small>${label}</small><b>${value}</b><small>${sub}</small></div>`;
      const maxWind = best && Math.max(...best.rows.map((t) => t.wind)),
        minWind = best && Math.min(...best.rows.map((t) => t.wind));
      return (
        this.activityPick() +
        this.days(this.sessionIndex) +
        `
<div class="sessionHero ${kiters.includes(id) ? "sailing" : ""}">
<div class="sessionTitle"><div class="tag">${date(day)} · ${hr(r.h)} SAST</div><h2>${esc(site.name)}</h2><div class="knots">${fmt(r.wind, "", 0)}<span>kt · ${compass(r.wind_direction_10m)}</span></div>
<strong>${r.shore.label}</strong><small>Gust ${kt(r.gust)} · Spread ${kt(diff)}</small></div>
${this.dial(r, site.facing)}</div>
<div class="key"><i></i>Wind from ${compass(r.wind_direction_10m)} · ${fmt(r.wind_direction_10m, "°", 0)}<span></span>Sea side ${compass(site.facing)} · est.</div>
${this.warning(plan, r)}
<div class="sessionStats">
${card("Swell", fmt(r.swell_wave_height, " m"), compass(r.swell_wave_direction) + " · " + fmt(r.swell_wave_period, " s"))}
${card("Wind waves", fmt(r.wind_wave_height, " m"), compass(r.wind_wave_direction) + " · " + fmt(r.wind_wave_period, " s"))}
${card("Sea", fmt(r.sea_surface_temperature, "°C"), r.tide + " · est.")}
${card("Current", fmt(r.ocean_current_velocity, " km/h"), "Towards " + compass(r.ocean_current_direction))}
${card("Feels like", fmt(r.apparent_temperature, "°C"), "Air " + fmt(r.temperature_2m, "°C"))}
${card("Visibility", fmt(finite(r.visibility) ? r.visibility / 1000 : null, " km"), "Cloud " + fmt(r.cloud_cover, "%", 0))}
${card("UV index", fmt(r.uv_index), "Rain " + fmt(r.precipitation_probability, "%", 0))}
${card("Daylight", clock(plan.sun[0]), "Sunset " + clock(plan.sun[1]))}</div>
${best ? `<div class="window"><div><div class="tag">Best window · ${date(day)}</div><b>${rangeText(best)}</b><small>Wind range ${fmt(minWind, "", 0)}–${kt(maxWind)} · ${windows.length} window${windows.length > 1 ? "s" : ""}</small></div><div class="score ${grade(best.score)}"><strong>${best.score}</strong><small>Fit / 100</small></div></div>` : ""}
${windows
  .slice(1)
  .map(
    (w) =>
      `<button data-a="slot:${w.rows[0].h}" class="row">${this.summary(w)}<b>${w.score}/100</b></button>`,
  )
  .join("")}
<div class="sessionNav"><button data-a="tab:best">${icon("best", 16)} Compare beaches</button><button data-a="tab:atlas">${icon("atlas", 16)} Map</button><button data-a="tab:cams">${icon("cams", 16)} Live</button></div>
<p class="fine">Preference fit only · Hourly models cannot confirm safe conditions. A score applies to the indicated window. Check signs and local guidance.</p>
${this.sessionChart(plan, r)}
<section class="brief"><div class="tag">${sports[id]} · Field notes</div>
<p>${tips[id]}</p>
${id === "photo" ? `<p>Approximate golden light · ${finite(plan.rise) ? displayMinute(plan.rise) + "–" + displayMinute(plan.rise + 60) + " and " + displayMinute(plan.set - 60) + "–" + displayMinute(plan.set) : "Unavailable"}</p>` : ""}
${id === "fish" && !site.region ? ext("https://www.sanparks.org/parks/table-mountain/what-to-do/activities/fishing", "Table Mountain MPA rules · Cape Town") : ""}
${id === "whale" ? ext("https://www.capetown.travel/whale-watching-in-cape-town-all-you-need-to-know/", "Season guide · June–November") : ""}
${id === "dog" ? `<p>${esc(areas[this.slug]?.dog || "Check the signed dog zone locally")}</p>` : ""}
${
  kiters.includes(id)
    ? `<p>${this.slug === "big-bay" ? "Big Bay · Avoid Small Bay and the swimming zone at Big Bay. Check rocks and local launch rules." : this.slug === "tableview" ? "Table View · Steep shore break. Check launch and landing space before rigging." : "Verify local riding zones, launch access and hazards in person."} Shore angles are approximate. Sampling pins do not identify launches.</p>
<div class="maplinks">${ext(rescue, "NSRI kite safety", "btn")}${site.region ? ext(site.kite || site.source, "Local guide", "btn") : ext(club, "Spot & downwind guide", "btn")}${ext(kitLinks, "Wind stations", "btn")}</div>`
    : ""
}
<p>${moon(day)} · ${fmt(plan.rain24, " mm")} model rain over the past 24 h</p>
${!site.region && wet(id) ? ext(cityRain, "City advice · Avoid swimming for 12–24 h after moderate to heavy rain") : ""}</section>
${this.advice()}`
      );
    }
    best() {
      const active = this.quick === true;
      const toggle = `<div class="subtabs"><button data-a="compare:session" aria-pressed="${!active}">Session planner</button><button data-a="compare:quick" aria-pressed="${active}">Quick comparison</button></div>`;
      if (active) return toggle + this.quickCompare();
      let rows = this.data.selected
        .map((k) => this.plan(k))
        .sort((a, b) => (b.best?.score ?? -1) - (a.best?.score ?? -1));
      return (
        toggle +
        this.activityPick() +
        this.days(this.sessionIndex) +
        `<div class="line"><b>${sports[this.activity]} · ${date(rows[0].day)}</b><small>${this.prefs.duration} h minimum</small></div>
${rows
  .map(
    (
      { site, k, best: w, reason, km, regional },
      i,
    ) => `<button data-a="pickSession:${k}" class="rank ${!i && w ? "first" : ""}">
${!i && w ? '<div class="tag">Closest forecast match</div>' : ""}
<div class="line"><b>${esc(site.name)}</b>${w ? `<strong>${w.score}/100</strong>` : icon("arrow", 15)}</div>
<small>${w ? this.summary(w) : esc(reason)}</small>
<small>${regional ? esc(site.region) + " · Weather only" : esc(site.coast)}${finite(km) ? " · " + fmt(km, " km from home", 0) : ""}</small></button>`,
  )
  .join("")}
<p>Forecast preferences only. Tap a beach for all matching windows and exclusions. A missing report never indicates clearance. Only Cape Town has City notices and water samples.</p>`
      );
    }
    station() {
      let entity = this.h.states?.[this.c.station];
      if (!entity) return "";
      let u = entity.attributes?.unit_of_measurement;
      return `<section class="station"><div class="tag">My wind sensor · Home Assistant</div><b>${esc(entity.attributes?.friendly_name || entity.entity_id)} · ${esc(entity.state)} ${esc(u)}</b><small>${entity.last_updated ? esc(new Date(entity.last_updated).toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg" })) + " SAST" : ""} · Separate from beach forecasts</small></section>`;
    }
  };
}
