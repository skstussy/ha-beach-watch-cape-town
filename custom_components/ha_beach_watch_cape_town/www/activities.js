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
  const family = p.requirements?.family_limits;
  if (family) required.push(f);
  if (!required.every(finite)) return "Incomplete forecast";
  if (family && (air < family.low || air > family.high || f < family.sea))
    return "Outside family limits";
  if (c >= 95) return "Thunderstorms forecast";
  if (id === "dog" && !dogHour(k, month, h))
    return "Dog zone or hours unconfirmed";
  if ((id === "swim" || family?.roster) && (h < ref.from || h >= ref.until))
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
      (shore.off ? 0 : 6) +
      (finite(r.swell_wave_direction)&&finite(ref.face)?Math.min(10,angle(r.swell_wave_direction,ref.face)/12):0);
  if (paddlers.includes(id) || id === "swim")
    penalty +=
      s * 6 + Math.max(0, 19 - f) * 1.3 + (r.wind_wave_height ?? 1) * 5;
  if (id === "family") penalty += Math.abs(23 - air) * 1.6 + u;
  if (["dog", "run"].includes(id))
    penalty +=
      Math.abs(17 - air) * 1.3 +
      limits((r.sea_level_height_msl + 1) * 8, 0, 20);
  if (id === "fish") penalty += s * 5 + (tide === "Rising" ? 0 : 5) + Math.min(4,Math.min(Math.abs(h*60+30-rise),Math.abs(h*60+30-set))/45);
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
    a = {...areas[k],park:areas[k]?.park||site.nearby?.parking},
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
      : d.alerts?.filter((n) => !n.sites.length || n.unresolved || n.sites.includes(k));
  const now = d.now.slice(0, 16),
    today = now.slice(0, 10);
  const rain24 = rainfall(air, today, +now.slice(11, 13));
  const george = site.district === "George" && site.roster,
    patrol=site.patrol_window,
    scheduled=george||patrol,
    from = george ? (day < "2026-12-14" ? 9 : 7) : (patrol?.[2]??10),
    until = george ? (day < "2026-12-14" ? 17 : 19) : (patrol?.[3]??18);
  let reason = "";
  const family = p.requirements?.family_limits;
  if (!air || !sea || !finite(rise) || !finite(set))
    reason = "Forecast unavailable";
  else if (!regional && !notes) reason = "City notices unavailable";
  else if (notes?.some(n=>n.impact==="closure")) reason = "Beach closure · Review City notice";
  else if (notes?.some(n=>n.unresolved||!n.sites.length||!["run","dog","photo"].includes(id)||
    !["offshore","water"].includes(n.impact))) reason = "Review City notice";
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
    (family?.park && !a.park) ||
    (p.requirements?.wc && !site.wc.length) ||
    (p.requirements?.chair && !a.chair) ||
    (p.requirements?.family && (!site.wc.length || !(scheduled || (a.guard && !a.patrol)))) ||
    (p.facility === "wc" && !site.wc.length) ||
    (p.facility === "chair" && !a.chair) ||
    (p.facility === "park" && !a.park) ||
    (p.facility === "guard" && ((!scheduled && !a.guard) || a.patrol))
  )
    reason = "Facility unconfirmed";
  else if (family?.sample && (regional || sampled?.flag !== "Green")) reason = "No qualifying City result";
  else if (kiters.includes(id) && !kiteAreas.has(k) && !site.kite)
    reason = "Wind sport area unverified";
  else if (wet(id) && id !== "swim" && k.includes("tidal-pool"))
    reason = "Pool sampling site";
  else if (
    (id === "swim" || family?.roster) &&
    ((!scheduled && !a.guard) ||
      a.patrol ||
      /unconfirmed/i.test(a.guard) ||
      day < (patrol?.[0]??"2026-12-01") ||
      day > (patrol?.[1]??(george ? "2027-01-31" : "2027-02-28")))
  )
    reason = family?.roster ? "No confirmed roster" : "No matching summer roster";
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
      face:site.facing,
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
  panorama,
  skyAt,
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
    get book() {
      return this.data?.book || {};
    }
    get trips() {
      return (this.book.trips || []).filter(t =>
        t.day + "T" + displayMinute(t.end) > this.now);
    }
    travelFor(k) {
      return this.routeMinutes(k) ?? this.book.choices?.[k]?.travel ?? limits(+this.c.travel || 0, 0, 240);
    }
    ruleFor(k, sport = this.activity) {
      const saved = this.book.choices?.[k];
      const base = saved?.sport === sport ? saved.profile : this.personal?.[sport];
      return { sport, profile: { ...settings(sport), ...base }, travel: this.travelFor(k),
        wc: !!saved?.wc, family: !!saved?.family, chair: !!saved?.chair, share: !!saved?.share };
    }
    async editBook(edit, next) {
      if (this.writing) return;
      this.writing = true;
      const data = this.data, user = this.user, out = this.el.querySelector("dialog .bookStatus") || this.el.querySelector(".dayReminders[open] .bookStatus") || this.el.querySelector(".quickDay > .bookStatus") || this.el.querySelector(".bookStatus");
      try {
        let book;
        if (data.demo) {
          book = structuredClone(this.book);
          this.demoExtras(book,edit);
          if(edit.op==="departure_alert"){
            const trip=book.trips.find(t=>t.id===edit.id);
            trip.alerts=trip.alerts.filter(a=>a!=="remind");
            if(edit.enabled){trip.alerts.push("remind");trip.lead=30;}
          }
          if(edit.op==="home_view")book.home_view=edit;
          if (edit.op==="save_beach") {
            book.saved_beaches=(book.saved_beaches||[]).filter(k=>k!==edit.site);
            if(edit.saved)book.saved_beaches.unshift(edit.site);
          }
          if (edit.op === "language") book.language = edit.value;
          const {site,name}=edit;
          if (edit.op==="pack") book.trips.find(t=>t.id===edit.id).pack=edit.pack;
          if (edit.op==="history") {book.keep=edit.keep;if(!edit.keep)book.past=[];}
          if (edit.op==="choice") {
            (book.choices??={})[site]=edit.rule;
            if(name){
              ((book.profiles??={})[site]??={})[name]={rule:edit.rule,gear:edit.gear,notify:edit.notify};
              (book.active??={})[site]=name;
            }else if(book.active) delete book.active[site];
          }
          if(edit.op==="activate"){book.active[site]=name;book.choices[site]=book.profiles[site][name].rule;}
          if(edit.op==="remove"){delete book.profiles[site][name];delete book.choices[site];delete book.active[site];}
          if(edit.op==="reset"&&book.active)delete book.active[site];
          if (edit.op === "reset" && book.choices) delete book.choices[edit.site];
          if (edit.op === "cancel") book.trips = this.trips.filter(t => t.id !== edit.id);
          if (edit.op === "trip") {
            const { site, start, end, day, rule } = edit;
            const plan = this.fixedPlan(rule,site,day);
            const match = plan.windows.find(w => w.start <= start && w.end >= end);
            if (!match || end-start < rule.profile.duration * 60)
              throw Error("Choose a matching interval within the displayed window.");
            const kept=this.trips.filter(t=>t.id!==edit.replace);
            if(kept.length>=12||kept.some(t=>t.day===day&&t.start===start&&t.site===site&&t.sport===rule.sport))throw Error("Trip already saved or 12 active trips reached.");
            const chosen=match.rows.filter(r=>r.start<end && r.end>start);
            const score=Math.round(chosen.reduce((sum,r)=>sum+r.score,0)/chosen.length);
            book.trips = [...kept, { ...rule, site, start, end, day, score, prep:edit.prep,
              lead:edit.lead,original:this.frameStats(site,day,start,end),latest:this.frameStats(site,day,start,end),initial:score, track:[{at:this.now,score}],pack:edit.pack,id:edit.replace||String(Date.now()), alerts: edit.alerts||[] }];
          }
        } else {
          book = await this.h.callWS({ type: "ha_beach_watch_cape_town/dashboard", action: "planner", edit });
        }
        if (user !== this.user || !this.data) return;
        this.bookRevision=(this.bookRevision||0)+1;
        this.data.book = book;
        if (edit.op === "choice") this.activeSport = edit.rule.sport;
        this.dialog = null;
        if (next) this.click(next);
        else this.draw();
      } catch (error) {
        if (out) out.textContent = error.message || "Could not save. Try again.";
      } finally {
        this.writing = false;
      }
    }
    daysFromNow(day) {
      return (Date.parse(day) - Date.parse(this.now.slice(0,10))) / 86400000;
    }
    get booking() {
      const plan = this.activityPlan();
      return {plan, window: plan.windows[this.bookingIndex || 0]};
    }
    tripForm() {
      const {plan, window:w} = this.booking;
      if (!w) return "<p>This session is no longer available. Choose a new window.</p>";
      const d = this.data, code = d.phones?.[d.phone] && d.phone_details?.[d.phone]?.code;
      const options = {prepare:"Get ready · use prep minutes",remind:"Before departure",evening:"Evening before · 18:00",morning:"Trip morning · 06:00",weather:"Forecast shift",leave:"Time to leave",gain:"Fit improves by 10 points",
        drop:"Fit drops by 10 points",lost:"Window stops matching",
        ...(!this.s.region ? {notice:"New City notice"} : {}),
        alternative:"Another favourite scores 5+ points higher"};
      return `<form class="bookForm" data-day="${plan.day}"><div class="tripBanner"><div class="tag">${esc(sports[this.activity])} · ${date(plan.day)} SAST</div>
        <h2>${esc(this.s.name)}</h2><b>${rangeText(w)} · ${w.score}/100</b></div>
        <p>Choose a time inside this window. Minimum ${(this.selectedFamily?.rule||this.ruleFor(this.slug)).profile.duration} h.</p>
        <div class="bookFields">${["start","end"].map((k,i)=>`<label>${i?"End":"Start"}<input name="${k}" type="time" min="${displayMinute(w.start)}" max="${displayMinute(w.end)}" value="${displayMinute(w[k])}" required></label>`).join("")}
        <label>Travel minutes<input type="number" min="0" max="240" name="travel" required value="${this.travelFor(this.slug)}"></label></div>
        <label class="kitLine">Packing list<input name="equipment" maxlength="240" placeholder="Board, towel, wetsuit" value="${esc(this.book.profiles?.[this.slug]?.[this.book.active?.[this.slug]]?.gear||"")}"></label>
        <button class="btn" type="button" data-a="suggestGear">Suggest equipment</button><h4>Trip alerts</h4>
        ${code && (!d.demo||d.simulatedPhone) ? `<p>Saved phone · ${esc(code)} · Quiet hours apply. Only for this trip.</p>
        ${this.prepField()}${this.leadSelect()}${Object.entries(options).map(([k,label])=>`<label class="check"><input type="checkbox" name="alerts" value="${k}">${label}</label>`).join("")}` :
        "<p>Save a phone in Phone alerts to enable trip messages. You can still save a trip without messages.</p>"}
        <label class="check"><input type="checkbox" name="share">Share with household automations and opted-in calendar</label>
        <small>Expires at the end of this session. A fit score is a preference match only.</small>
        <output class="bookStatus" role="status"></output><button type="button" class="primary" data-a="bookTrip">Save trip</button></form>`;
    }
    beachForm() {
      const rule = this.ruleFor(this.slug), p = rule.profile;
      const field = (k,label,min,max,step=1)=>`<label>${label}<input name="${k}" type="number" min="${min}" max="${max}" step="${step}" value="${k==="travel"?rule.travel:p[k]}" required></label>`;
      return `<form class="bookForm"><div class="tag">${esc(this.s.name)} · ${sports[this.activity]}</div>
        ${this.profilesUI()}<p>Choose the activity and detailed filters in Activities first. Save this profile for this beach across your Home Assistant devices.</p>
        ${this.book.choices?.[this.slug]?.sport===this.activity?'<label class="check"><input type="checkbox" name="copy">Also copy current browser filters for level, days, facilities, distance, wind direction, rain, period, minimum swell and tide</label>':""}
        <div class="bookFields">${field("travel","Travel minutes",0,240)}${field("temp","Minimum sea °C",0,30)}${field("maxWave","Maximum swell m",0,12,0.1)}
        ${field("low","Minimum kt",0,60)}${field("high","Maximum kt",1,70)}${field("gust","Gust limit kt",1,90)}
        ${field("start","From hour",0,23)}${field("end","Until hour",1,24)}${field("duration","Minimum hours",1,10)}</div>
        ${[["family","Family facilities · toilets and listed patrol area"],["wc","Mapped toilet required"],["chair","Beach wheelchair programme required"],["share","Enable wind, session and ranking events for household automations"]].map(([k,label])=>`<label class="check"><input type="checkbox" name="${k}" ${rule[k]?"checked":""}>${label}</label>`).join("")}
        <small>Save up to ten named profiles per beach. One is active at a time. Current filters are copied with your limits. Phone subscriptions and existing trips stay unchanged.</small>
        <output class="bookStatus" role="status"></output>
        <div class="actions"><button type="button" class="primary" data-a="saveChoice">Save beach preferences</button>
        ${this.book.choices?.[this.slug]?'<button type="button" data-a="clearChoice">Reset this beach</button>':""}</div></form>`;
    }
    saveBooking(cmd) {
      const form=this.el.querySelector(".bookForm");
      if (!form?.reportValidity()) return;
      const f=new FormData(form), site=this.slug, rule=cmd==="bookTrip"&&this.selectedFamily?{...this.selectedFamily.rule}:this.ruleFor(site);
      rule.travel=+f.get("travel");
      rule.share=f.has("share");
      if(cmd==="saveChoice") {
        if(f.has("copy")) rule.profile=this.prefs;
        for(const k of ["family","chair","wc"]) rule[k]=f.has(k);
        for(const k of Object.keys(rule.profile)) if(f.has(k)) rule.profile[k]=+f.get(k);
        const p=rule.profile;
        if(p.low>p.high || p.high>p.gust || p.minWave>p.maxWave || p.end-p.start<p.duration) {
          form.querySelector("output").textContent="Check the range order, gust ceiling and available hours.";
          return;
        }
        const name=f.get("presetName").trim(),gear=f.get("equipment");
        if((gear||f.has("notify"))&&!name){
          form.querySelector("output").textContent="Give this profile a name to save equipment or reminders.";return;
        }
        return this.editBook({op:"choice",site,rule,name,gear,notify:f.has("notify"),route:this.data.phone});
      }
      const day=form.dataset.day;
      if (rule.family_limits||this.selectedWindow?.suggested) {
        const w=this.booking.window;
        if(!w || day!==this.selectedWindow.day || minute(day+"T"+f.get("start"))<w.start || minute(day+"T"+f.get("end"))>w.end) {
          form.querySelector("output").textContent="The time window has changed. Search again.";
          this.localise();return;
        }
      }
      return this.editBook({op:"trip",site,day,rule,start:minute(day+"T"+f.get("start")),end:minute(day+"T"+f.get("end")),
        prep:+f.get("prep")||0,lead:+f.get("lead")||30,pack:this.packItems(f.get("equipment")),alerts:f.getAll("alerts"),route:this.data.phone},"journeys");
    }
    tripList(short=false) {
      const trips=this.trips.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start);
      if(!trips.length) return short?"":`<div class="tripBanner"><div class="tag">My beach trips</div><h2>Find your next window</h2><p>Choose a score on the seven-day planner, then select Plan a trip.</p><button class="btn" data-a="heat">Seven days ${icon("arrow",16)}</button></div>`;
      return `<section class="tripList"><div class="line"><h4>My beach trips · ${trips.length}</h4>${short?'<button class="btn" data-a="journeys">View trips</button>':""}</div>${trips.slice(0,short?1:12).map(t=>{
        const day=this.daysFromNow(t.day), valid=this.data.selected.includes(t.site), leave=t.start-t.travel;
        const status=!valid || t.score==null?"Unavailable":t.score<0?"No longer matches":t.score+"/100";
        return `<article class="tripBanner" data-trip="${esc(t.id)}"><div class="tag">${date(t.day)} · ${sports[t.sport]}</div>
          <div class="line"><h2>${esc(this.data.sites[t.site]?.name||t.site)}</h2><b class="tripScore">${status}</b></div>
          <button class="btn" data-a="openJourney:${t.id}">Trip mode →</button><b>${rangeText(t)} SAST</b><small>Leave ${date(shift(t.day,leave<0?-1:0))} · ${displayMinute((leave+1440)%1440)} · ${t.travel} min travel</small>
          ${short?"":`<small>Original fit ${t.initial}/100 · ${t.alerts.length} ${t.alerts.length===1?"alert":"alerts"} · ${t.share?"Automations on":"Private"}</small><div class="actions">
          ${valid?`<button class="btn" data-a="visit:${t.site}:${t.sport}:${day}:${Math.floor(t.start/60)}">Current forecast</button>`:""}
          <button class="btn" data-a="cancelTrip:${t.id}">Cancel trip</button></div>${this.tripTools(t)}`}</article>`;
      }).join("")}<div class="bookStatus" aria-live="polite"></div></section>`;
    }
    heatmap() {
      const days=Array.from({length:7},(_,i)=>shift(this.now.slice(0,10),i));
      return this.activityPick()+`<div class="heatIntro"><div><div class="tag">Seven days · SAST</div><h2>${sports[this.activity]}</h2></div><small>Best fit / 100</small></div>
      <div class="heatGrid"><b>Beach</b>${days.map(day=>`<span>${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][weekday(day)]}<b>${day.slice(8)}</b></span>`).join("")}
      ${this.data.selected.map(k=>`<strong>${esc(this.data.sites[k].name)}</strong>`+days.map((day,i)=>{
        const plan=this.plan(k,i), w=plan.best;
        const status=w?w.score:plan.notes?.length?"!":/unavailable|incomplete/i.test(plan.reason)||(!plan.regional && wet(this.activity) && !this.data.quality?.[k])?"?":"–";
        const label=plan.site.name+" · "+date(day)+" · "+(w?rangeText(w)+" · "+w.score:plan.reason);
        return `<button title="${esc(label)}" aria-label="${esc(label)}" class="${w?grade(w.score):status==="!"?"notice":"none"}" data-a="weekPick:${k}:${i}">${status}</button>`;
      }).join("")).join("")}</div>
      <p class="heatKey">! City notice　 ? Missing data　 – No match</p><p>Tap a score for hours and exclusions. Today shows remaining daylight. Fit reflects preferences only.</p>`;
    }
    windDesk(plan) {
      const gear=this.personal.gear?.[this.activity]||[];
      const rows=plan.hours.filter(r=>r.h*60<plan.set && (r.h+1)*60>plan.rise);
      if(!rows.length) return "";
      const span=plan.best?.rows||rows;
      const winds=span.map(r=>r.wind).filter(finite);
      const range=winds.length===span.length?Math.max(...winds)-Math.min(...winds):null;
      const peak=Math.max(...rows.map(r=>r.gust||0),...rows.map(r=>r.wind||0),1);
      const options=this.data.selected.filter(k=>k!==this.slug).map(k=>this.plan(k)).filter(p=>p.best).sort((a,b)=>b.best.score-a.best.score);
      return `<section class="windDesk"><div class="line"><div><div class="tag">Wind & equipment · kt</div><b>${plan.best?"Best window":"Daylight"} · ${fmt(range," kt")} variation</b></div><button class="btn" data-a="dialog:prefs">My equipment</button></div>
        ${this.kiteGraph(plan,rows,gear)}<p>Wind range across the interval · compass shows source. Teal is sustained wind, amber is gust.</p>
        <div class="windRun">${rows.map(r=>`<button class="${r.shore.off?"off":""}" data-a="slot:${r.h}"><b>${hr(r.h)}</b><span>${fmt(r.wind,"",0)} / ${fmt(r.gust,"",0)}</span>
          <span class="windTrack" style="--gust:${100*(r.gust||0)/peak}%;--speed:${100*(r.wind||0)/peak}%"></span>
          <span>${r.shore.off?"⚠ ":""}${r.shore.label} · ${compass(r.wind_direction_10m)}</span>
          <small>${gear.length?gear.filter(g=>finite(r.wind)&&g.min<=r.wind&&r.wind<=g.max).map(g=>esc(g.name)).join(" · ")||"Outside range":"Spread "+fmt(finite(r.gust)&&finite(r.wind)?r.gust-r.wind:null," kt",0)}</small></button>`).join("")}</div>
        <small>Names match your sustained wind ranges only. Review gusts, direction and local rules. No launch clearance.</small>
        ${options.length?"<h4>Other matching spots</h4>"+options.slice(0,3).map(p=>`<button class="row" data-a="pickSession:${p.k}">${esc(p.site.name)} · ${rangeText(p.best)} <b>${p.best.score}/100</b></button>`).join(""):""}</section>`;
    }

    computePlan(rule,k,day,now,source=this.data){
      return calculate({...source,now},k,rule.sport,{...rule.profile,requirements:rule},day,areas,this.h.config);
    }
    fixedPlan(rule,k,day){
      return calculate({...this.data,now:this.now},k,rule.sport,{...rule.profile,requirements:rule},day,areas,this.h.config);
    }
    personalPlan(k, sport, day, now=this.now) {
      const rule=this.ruleFor(k,sport);
      return calculate({...this.data,now},k,sport,{...rule.profile,requirements:rule},day,areas,this.h.config);
    }
    outlookHistory() {
      const d=this.data, stats=d.trends?.[this.slug], rows=stats?.trail||[];
      const grade=["Steady","Moderate","Variable"];
      const logs=(d.timeline||[]).filter(t=>!t.sites.length || t.sites.includes(this.slug));
      const age=t=>{
        const hours=Math.max(0,Math.floor((Date.parse(this.now+"+02:00")-Date.parse(t))/3600000));
        return hours<1?"<1 h":hours<48?hours+" h":Math.floor(hours/24)+" d";
      };
      return `<details class="insight stability"><summary>Forecast stability
        <small>${d.air && d.marine ? grade[stats?.level]||"Collecting updates":"Feed unavailable"}</small>
        <span class="revisionBars" aria-hidden="true">${rows.slice().reverse().map(r=>`<i class="l${r.level}"></i>`).join("")}</span></summary>
        <p>Largest change for the same hour in the next 24 h. Based on the latest comparisons per model. This measures consistency, not accuracy.</p>
        ${rows.map(r=>`<div class="historyRow"><b>${date(r.at)} · ${clock(r.at)} · ${grade[r.level]}</b>
          <small>${date(r.target)} ${clock(r.target)} forecast · ${r.kind==="air"?"Wind / gust":"Swell"} ${r.deltas.map(x=>(x>0?"+":"")+x).join(" / ")} ${r.kind==="air"?"km/h":"m"}</small></div>`).join("")||"<p>Waiting for comparable forecast hours.</p>"}</details>
        <details class="insight coastLog"><summary>Rain & coastal notices<small>${this.s.region?"No City coverage":d.alerts?logs.length+(logs.length===1?" recent notice":" recent notices"):"Notice feed unavailable"}</small></summary>
        <div class="rainStats">${[24,48,72].map(n=>`<span>${n} h<b>${fmt(stats?.rain?.[n]," mm")}</b></span>`).join("")}</div>
        <p>Model rain before ${stats?.rain_at?date(stats.rain_at)+" "+clock(stats.rain_at)+" SAST":"the latest weather update"}. A dash means incomplete history.</p>
        ${this.s.region?"<p>Weather only. Local notices and water samples unavailable.</p>":logs.map(t=>`<div class="historyRow"><b>${esc(t.title)}</b><small>First seen ${date(t.since)} · ${clock(t.since)} SAST · ${esc(age(t.since))} ago</small><small>${t.until?"No longer listed · "+date(t.until)+" "+clock(t.until):d.alerts?"On latest board":"Status unavailable"}</small></div>`).join("")}
        <small>First seen by this installation. Removal does not confirm resolution.</small></details>`;
    }
    get mapTime() {
      return new Date(Date.parse(this.now.slice(0,13)+":00Z")+(this.mapOffset||0)*3600000).toISOString().slice(0,16);
    }
    mapFit(k) {
      const t=this.mapTime, day=t.slice(0,10), h=+t.slice(11,13);
      const sport=this.mapMode==="kite"?"kite":this.activity;
      const plan=this.personalPlan(k,sport,day);
      const window=plan.windows.find(w=>w.rows.some(r=>r.h===h));
      if(!window) return {value:plan.notes?.length?"Notice":plan.hours[h]?.reason==="Incomplete forecast"||/unavailable/i.test(plan.reason)||(!plan.regional && wet(sport) && !this.data.quality?.[k])?"—":"No fit",color:"#f4bf91",angle:null};
      return {value:window.score+"/100",color:window.score>=80?"#64ead2":window.score>=60?"#a0d5ff":"#ffcb79",angle:null};
    }
    mapCaption() {
      const t=this.mapTime,sun=this.air?.sun?.[t.slice(0,10)];
      const phase=sun?.[0]&&sun?.[1]?(t<sun[0]||t>=sun[1]?"Night":"Daylight"):"—";
      return `${date(t)} · ${clock(t)} SAST · ${phase}`;
    }
    playback() {
      if(this.mapMode==="quality") return "<p>Dated City tests · Cape Town only. A past result is not a current water assessment.</p>";
      const offset = this.mapOffset || 0;
      const caption = this.mapCaption();
      const lead = offset ? `+${offset} h` : this.book.language === "af" ? "Nou" : "Now";
      return `<div class="playback"><div class="line"><button class="btn" data-a="autoplay">${this.playing?"Pause":"Play"}</button>
        <b class="mapStamp" id="forecast-time">${caption}</b><button class="btn" data-a="mapNow">Now</button></div>
        <input type="range" class="timeRail" min="0" max="48" value="${offset}"
          aria-label="Forecast hour up to 48 hours ahead" aria-valuenow="${offset}"
          aria-valuetext="${lead}" aria-describedby="forecast-time">
        <div class="line"><small>Now</small><small>+12 h</small><small>+24 h</small><small>+36 h</small><small>+48 h</small></div></div>`;
    }
    stopPlay() {
      clearTimeout(this.playTimer);
      this.playing=false;
      const btn=this.el.querySelector('[data-a="autoplay"]');
      if(btn) btn.textContent=this.book.language==="af"?"Speel":"Play";
    }
    playStep() {
      clearTimeout(this.playTimer);
      if(!this.playing) return;
      this.playTimer=setTimeout(()=>{
        if(!this.isConnected || document.hidden || this.tab!=="atlas" || this.dialog) return this.stopPlay();
        this.updateMap((this.mapOffset||0)+1);
        if(this.mapOffset>=48) this.stopPlay();
        else this.playStep();
      },1300);
    }
    updateMap(offset) {
      this.mapOffset=offset;
      const slider=this.el.querySelector(".timeRail");
      if(!slider) return this.stopPlay();
      // Keep pointer capture on the slider, the dialog and the user's scroll position.
      const next=document.createElement("template");
      next.innerHTML=this.atlas();
      // Reflect programmatic changes as well as pointer and keyboard input.
      // Keep the same input so focus and pointer capture survive each frame.
      const frame = next.content.querySelector(".timeRail");
      if (!frame) return this.stopPlay();
      // Preserve the accessible description node while changing its time.
      this.el.querySelector(".mapStamp").textContent = next.content.querySelector(".mapStamp").textContent;
      slider.value = frame.value;
      for (const name of ["value", "aria-valuenow", "aria-valuetext"]) {
        slider.setAttribute(name, frame.getAttribute(name));
      }
      for(const selector of [".sea",".modelRail",".shoreRail",".coastTrack"]) {
        const old=this.el.querySelector(selector), fresh=next.content.querySelector(selector);
        if(old && fresh) old.replaceWith(fresh);
      }
      this.localise();
      this.pan();
    }


    readyAt(k=this.slug,prep=0) {
      return new Date(
        Date.parse(this.now + ":00Z") +
          (this.travelFor(k)+prep) * 60000,
      )
        .toISOString()
        .slice(0, 16);
    }
    picks() {
      const d=this.data,now=this.now;
      const plan=this.suggestions(0).picks[0]||this.suggestions(1).picks[0];
      const top=plan?{...plan,...plan.w}:null;
      this.topPick=top;
      if (!top)
        return `<button class="pickCard emptyPick" data-a="reviewPlan">${icon("best", 24)}<span><b>No match through tomorrow</b><small>Check filters and exclusions in Planner</small></span>${icon("arrow", 16)}</button>`;
      const { k, sport, offset, score, start, end } = top,
        left = offset * 1440 + start - minute(now),
        travel = this.travelFor(k),
        lead = start - travel;
      const depart = travel
        ? `Leave ${lead < 0 ? "today" : offset ? "tomorrow" : "today"} at ${displayMinute((lead + 1440) % 1440)} · ${travel} min travel`
        : left
          ? `Starts in ${Math.floor(left / 60)}h ${left % 60}m`
          : "Window open now";
      const q = d.quality?.[k],
        sample = q ? `Sample ${date(q.date)}` : "Check local guidance";
      return `<button class="pickCard" data-a="${this.planLink(top)}">
   <span><span class="tag">Beach concierge · ${offset ? "Tomorrow" : "Today"}</span>
   <b>${esc(d.sites[k].name)} · ${sports[sport]}</b>
   <span class="pickHours">${displayMinute(start)}–${displayMinute(end)} <em>SAST</em></span>
   <small>${depart}${this.prepMinutes&&travel?" · Get ready at "+this.departure(top).pack:""}</small><small>${this.forecastSentence(top)}</small><small>${d.sites[k].region ? "Weather only" : sample} · Check conditions on site</small></span>
   <span class="fitRing" style="--fit:${score * 3.6}deg"><strong>${score}</strong><small>Fit / 100</small></span></button>`;
    }
    waterLog() {
      if (this.s.region) return "";
      const rows = (this.data.samples?.[this.slug] || []).filter(q=>q.date>=shift(this.now.slice(0,10),1-(this.data.retention||30))),
        latest = rows.at(-1),
        earlier = rows.at(-2);
      const index = (r) => ["Green", "Amber", "Red"].indexOf(r?.flag);
      let text = "Waiting for a second sample";
      if (earlier)
        text =
          index(latest) < 0 || index(earlier) < 0
            ? "Unrated sample"
            : index(latest) > index(earlier)
              ? "Rating worsened"
              : index(latest) < index(earlier)
                ? "Rating improved"
                : "Rating unchanged";
      const item = (q) =>
        `<span class="sampleMark" data-rating="${esc(q.flag)}" title="${esc(q.date + " · " + q.flag)}"></span>`;
      return `<details class="insight waterLog"><summary>Water history · ${rows.length} ${rows.length === 1 ? "sample" : "samples"}<small>${text}</small><span class="samples">${rows.map(item).join("")}</span></summary>
   <p>Last ${this.data.retention||30} days collected locally. A past result cannot establish conditions today.</p>
   ${rows
     .slice()
     .reverse()
     .map(
       (q) =>
         `<div class="record">${item(q)}<b>${esc(q.date)}</b><span>${esc(q.flag)}</span><small>${fmt(q.count, " cfu/100 ml", 0)}</small></div>`,
     )
     .join("")}</details>`;
    }
    changesPanel() {
      const hours = this.data.revisions?.[this.slug] || {};
      const fields = [
        ["wind_speed_10m", "Wind", " km/h"],
        ["wind_gusts_10m", "Gust", " km/h"],
        ["swell_wave_height", "Swell", " m"],
        ["sea_surface_temperature", "Sea", "°C"],
        ["uv_index", "UV", ""],
        ["precipitation_probability", "Rain", " pp"],
      ];
      const p = this.ruleFor(this.slug).profile;
      const preference = (key, t, delta) => {
        const current =
          (this.air?.hours[t] || {})[key] ?? this.marine?.hours[t]?.[key];
        if (!finite(current)) return "";
        const ranges = {
          wind_speed_10m: [p.low * 1.852, p.high * 1.852],
          wind_gusts_10m: [0, p.gust * 1.852],
          swell_wave_height: [p.minWave, p.maxWave],
          sea_surface_temperature: [p.temp, Infinity],
          precipitation_probability: [0, p.rain],
        };
        if (!ranges[key]) return "";
        const [min, max] = ranges[key],
          fit = (v) => v >= min && v <= max;
        if (fit(current) === fit(current - delta)) return "";
        return fit(current) ? " · now in range" : " · outside range";
      };
      const rows = Object.entries(hours)
        .sort()
        .filter(([t]) => t >= this.now.slice(0, 13) + ":00")
        .map(([t, row]) => {
          const diffs = fields.flatMap(([key, name, unit]) => {
            if (!finite(row[key])) return [];
            const kt = unit === " km/h" && this.c.knots;
            const v = +(row[key] / (kt ? 1.852 : 1)).toFixed(1);
            return v
              ? [
                  `<span>${name} <b>${v > 0 ? "+" : ""}${v}${kt ? " kt" : unit}</b>${preference(key, t, row[key])}</span>`,
                ]
              : [];
          });
          return diffs.length
            ? `<div class="record"><time>${date(t.slice(0, 10))} · ${clock(t)}</time>${diffs.join("")}</div>`
            : "";
        })
        .filter(Boolean);
      return `<details class="insight changes"><summary>Forecast changes <small>${rows.length ? rows.length + " revised hours · Next 24h" : Object.keys(hours).length ? "No changes at displayed precision" : "Waiting for the next forecast"}</small></summary><p>Same hour versus the previous successful refresh of each source. Rain is in percentage points. Gaps are skipped. Range changes use your ${sports[this.activity]} filters for individual readings.</p>${!Object.keys(hours).length?this.comparisonStatus({},this.frameStats(this.slug,this.coastDay,+this.now.slice(11,13)*60,(+this.now.slice(11,13)+1)*60)):""}<button class="btn" data-a="dialog:delta">Same interval</button>${rows.join("")}</details>`;
    }
    journal() {
      const d = this.data;
      const alerts = [
        ...(d.events || []).map((k) => d.labels?.[k]),
        ...["daily", "weekend", "tomorrow", "sessions", "turns", "limits"]
          .filter((k) => d.plan?.[k])
          .map(
            (k) =>
              ({
                daily: "Daily outlook",
                weekend: "Friday outlook",
                tomorrow: "Tomorrow",
                sessions: "Sessions",
                turns: "Tide reminders",
                limits: "Custom limits",
              })[k],
          ),
      ].filter(Boolean);
      return `<details class="insight journal"><summary>Notification centre · ${d.log?.length || 0}<small>${d.phone ? esc((d.nickname || d.phone_details?.[d.phone]?.code || "Saved phone") + " · " + d.watched.map((k) => d.sites[k]?.name || k).join(", ")) : "No saved subscription"}</small></summary>
   ${d.phone ? `<p>${esc(alerts.join(" · "))}</p>` : ""}<p>Last 30 automatic attempts · SAST. Submitted means Home Assistant accepted the request. Check your phone for delivery.</p>
   ${(d.log || []).map((x) => `<article><small>${esc(x.at.slice(0, 16).replace("T", " "))} · ${esc(x.status)} · ${esc(x.code)}</small><b>${esc(x.title)}</b><p>${esc(x.body)}</p></article>`).join("") || "<p>No recorded attempts yet.</p>"}</details>`;
    }

    matchTable() {
      const d = this.data;
      this.duel = (
        this.duel ||
        [this.slug, ...d.selected.filter((k) => k !== this.slug)].slice(0, 3)
      ).filter((k) => d.selected.includes(k));
      if (!this.duel.length) this.duel = d.selected.slice(0, 3);
      const sites = this.duel;
      const row = (label, fn) =>
        `<div class="duelRow"><small>${label}</small>${sites.map((k) => `<span>${fn(d.snap[k] || {}, k, areas[k] || {})}</span>`).join("")}</div>`;
      const plans = Object.fromEntries(sites.map((k) => [k, this.plan(k, 0)]));
      return `${this.activityPick()}<h4>Compare up to three favourites</h4><div class="layers">${d.selected.map((k) => `<button data-a="duel:${k}" aria-pressed="${sites.includes(k)}" ${sites.includes(k) ? (sites.length === 1 ? "disabled" : "") : sites.length === 3 ? "disabled" : ""}>${esc(d.sites[k].name)}</button>`).join("")}</div>
   <div class="duel" style="--cols:${sites.length}"><div class="duelRow">${sites.map((k) => `<button data-a="weekPick:${k}:0">${esc(d.sites[k].name)}</button>`).join("")}</div>
   ${row("Best remaining window today", (_, k) => (plans[k].best ? rangeText(plans[k].best) + "<br>" + plans[k].best.score + "/100" : esc(plans[k].reason)))}
   ${row("Wind · from", (r) => this.wind(r.wind_speed_10m) + " " + compass(r.wind_direction_10m))}
   ${row("Gust", (r) => this.wind(r.wind_gusts_10m))}
   ${row("Swell · from", (r) => fmt(r.swell_wave_height, " m") + " " + compass(r.swell_wave_direction))}
   ${row("Sea temperature", (r) => fmt(r.sea_surface_temperature, "°C"))}
   ${row("UV index", (r) => fmt(r.uv_index))}
   ${row("Estimated tide", (r) => esc(r.tide || "—"))}
   ${row("City sample", (_, k) => (d.sites[k].region ? "No coverage" : d.quality?.[k] ? esc(d.quality[k].flag) + " · " + date(d.quality[k].date) : "Unavailable"))}
   ${row("City notices", (_, k) => (d.sites[k].region ? "No coverage" : d.alerts ? String(plans[k].notes.length) : "Unknown"))}
   ${row("Nearest listed toilet", (_, k) => fmt(d.sites[k].wc[0]?.[0], " m", 0))}
   ${row("Listed facilities", (_, k, a) => [a.park && "Parking", a.chair && "Beach chair", (a.guard || d.sites[k].roster) && "Lifeguard area"].filter(Boolean).join(" · ") || "Unconfirmed")}</div>
   <p>Current forecast readings · Tap a beach name to inspect the full session. Confirm access, staffing and local notices.</p>`;
    }
    profileControls() {
      const list = this.personal.saved?.[this.activity] || [];
      return `<div class="profileBox"><label>Saved profiles<select name="savedProfile"><option value="">Current filters</option>${list.map(({ name }, i) => `<option value="${i}">${esc(name)}</option>`).join("")}</select></label><label>Save a named copy<input name="profileName" maxlength="32" placeholder="Optional name"></label><small>Choose a profile to load it, then save. Reusing a name updates that copy.</small></div>`;
    }
    loadProfile(f) {
      const i = f.elements.savedProfile.value;
      const profile =
        i === "" ? null : this.personal.saved?.[this.activity]?.[i];
      f.elements.profileName.value = profile?.name || "";
      for (const [key, value] of Object.entries(
        profile?.values || this.prefs,
      )) {
        const input = f.elements.namedItem(key);
        if (input) input.value = String(value);
      }
    }
    gearEditor() {
      if (!kiters.includes(this.activity)) return "";
      const gear = this.personal.gear?.[this.activity] || [];
      return `<details><summary>My equipment · wind ranges in knots</summary><p>These are your notes only. Check gusts, site rules and equipment limits yourself. Clear a name to remove a row.</p>
   ${[0, 1, 2, 3].map((i) => `<div class="gearRow"><label>Name<input name="gear${i}" maxlength="25" value="${esc(gear[i]?.name || "")}"></label>${["min", "max"].map((key) => `<label>${key}<input name="${key}${i}" type="number" min="0" max="100" value="${gear[i]?.[key] ?? ""}"></label>`).join("")}</div>`).join("")}</details>`;
    }
    kit(r) {
      const gear = this.personal.gear?.[this.activity] || [];
      if (!gear.length) return "";
      return `<div class="insight"><div class="tag">Your notes · ${hr(r.h)} · sustained wind only</div>${gear.map((g) => `<div class="record">${esc(g.name)} <b>${g.min}–${g.max} kt</b><small>${finite(r.wind) ? (r.wind >= g.min && r.wind <= g.max ? "Within range" : "Outside range") : "Unknown"}</small></div>`).join("")}<small>Personal ranges only · Verify actual gusts and equipment limits.</small></div>`;
    }
    alertControls(list) {
      const plan = this.data.plan || {},
        limits = plan.limits || {},
        profile = Object.keys(plan.profiles || {});
      const tick = (k, label) =>
        `<label><input type="checkbox" name="${k}" ${plan[k] ? "checked" : ""}>${label}</label>`;
      const field = (key, label, value, kind = "time", attrs = "") =>
        `<label>${label}<input name="${key}" type="${kind}" value="${esc(value ?? "")}" ${attrs}></label>`;
      const lead = (key, label) =>
        field(
          key,
          label,
          plan[key] ?? 30,
          "number",
          'min="0" max="180" required',
        );
      return `<div class="advanced"><h4>Daily outlook · SAST</h4>
 ${tick("grouped","Group notifications by beach on supported phones")}
 ${tick("important","Significant changes only · Skip routine session openings, rising / falling tides, new sample and improvement messages. Keep scheduled reminders, thresholds, declines and notices.")}
 ${tick("daily", "Send a daily briefing")}<div class="fields">${field("brief", "Delivery", plan.daily || "06:00", "time", "required")}</div>
 ${tick("rest_day","Separate weekend briefing time")}${field("satSun","Saturday and Sunday",plan.rest_day||"08:00","time","required")}
 <p>Watched beaches, next tides, conditions, available City updates and the strongest remaining match per activity.</p>
 ${tick("weekend", "Friday weekend outlook")} ${tick("tomorrow", "Tomorrow scores at least 5 points higher")}
 <div class="fields">${field("fri", "Friday delivery", plan.weekend || "15:00", "time", "required")}${field("tom", "Daily comparison", plan.tomorrow || "16:00", "time", "required")}</div>
 <p>Choose activities below. Comparison uses two complete days with matching windows.</p>
 <h4>Activity windows</h4>
 ${tick("sessions", "Alert before matching sessions")}${tick("changes", "Follow up if a window stops matching")}${tick("decline", "Warn if forecast fit drops 10 points before a session")}
 <div class="fields">${lead("lead", "Minutes before")}</div>
 <details ${plan.sessions || plan.daily || plan.tomorrow || plan.weekend ? "open" : ""}><summary>Activities for alerts and briefing · ${profile.length} saved</summary>
 <div class="checkGrid">${list("sports", sports, profile)}</div>
 <p>New selections use your planner filters on this device. Existing filters stay saved in Home Assistant.</p>
 ${tick("sync", "Replace saved filters with this device’s preferences")}</details>
 <h4>Tide reminders</h4><div class="checkGrid">${list("turns", { High: "High tide", Low: "Low tide" }, plan.turns || [])}</div>
 <div class="fields">${lead("advance", "Minutes before turn")}</div>
 <h4>Custom thresholds</h4><p>Notify on crossing upwards. Filled limits replace the corresponding standard alerts above. Leave blank to disable each custom limit.</p>
 <div class="fields">${[
   ["wind", "Wind · km/h", 200],
   ["swell", "Swell · m", 20],
   ["uv", "UV index", 25],
 ]
   .map(([key, label, max]) =>
     field(
       "limit_" + key,
       label,
       limits[key],
       "number",
       `min="0.1" max="${max}" step="0.1" placeholder="Off"`,
     ),
   )
   .join("")}</div>
 <h4>Quiet hours · SAST</h4>${tick("quiet", "Skip all alerts during quiet hours")}
 <div class="fields">${field("from", "From", plan.quiet?.[0] || "21:00", "time", "required")}${field("until", "Until", plan.quiet?.[1] || "05:00", "time", "required")}</div></div>`;
    }
    readPlan(info) {
      const get = (k) => info.get(k),
        plan = {},
        profiles = {},
        limits = {};
      if(get("grouped"))plan.grouped=true;
      if(get("important"))plan.important=true;
      if(get("rest_day")){
        if(!get("daily"))throw Error("Enable daily briefing for a separate weekend time.");
        plan.rest_day=get("satSun");
      }
      if (get("outage"))plan.outage=true;
      if (get("quiet")) {
        if (get("from") === get("until"))
          throw Error("Choose different quiet hour times.");
        plan.quiet = [get("from"), get("until")];
      }
      if (get("weekend")) plan.weekend = get("fri");
      if (get("tomorrow")) plan.tomorrow = get("tom");
      if (get("daily")) plan.daily = get("brief");
      if ((get("decline") || get("changes")) && !get("sessions"))
        throw Error("Enable session alerts for forecast follow-ups.");
      if (get("sessions")) {
        plan.sessions = true;
        plan.lead = +get("lead");
        plan.changes = !!get("changes");
        if (get("decline")) plan.decline = true;
      }
      for (const id of info.getAll("sports")) {
        const saved = this.data.plan?.profiles?.[id];
        profiles[id] =
          saved && !get("sync")
            ? saved
            : { ...settings(id), ...this.personal?.[id] };
      }
      if (
        (plan.sessions || plan.tomorrow || plan.weekend) &&
        !Object.keys(profiles).length
      )
        throw Error(
          "Choose at least one activity for your outlook or session alerts.",
        );
      if (plan.sessions || plan.daily || plan.tomorrow || plan.weekend)
        plan.profiles = profiles;
      const turns = info.getAll("turns");
      if (turns.length) {
        plan.turns = turns;
        plan.advance = +get("advance");
      }
      for (const k of ["wind", "uv", "swell"])
        if (get("limit_" + k)) limits[k] = +get("limit_" + k);
      if (Object.keys(limits).length) plan.limits = limits;
      return plan;
    }
    sampleAge(q) {
      if (!q?.date) return "";
      const days = Math.round(
        (Date.parse(this.now.slice(0, 10)) - Date.parse(q.date)) / 86400000,
      );
      return `<small class="sampleAge ${days > 7 ? "older" : ""}">${days === 0 ? "Sampled today" : days > 0 ? days + " day" + (days === 1 ? "" : "s") + " old" : "Date unconfirmed"}${days > 7 ? " · Over a week old" : ""}</small>`;
    }
    freshness(k) {
      const source = this.data[k]?.[this.slug],
        health = this.data.health?.[k];
      if (!source) return "No forecast at this beach";
      const row = source.hours[this.now.slice(0, 13) + ":00"];
      const expected =
        k === "marine"
          ? [
              "sea_level_height_msl",
              "sea_surface_temperature",
              "swell_wave_height",
              "swell_wave_period",
              "swell_wave_direction",
              "ocean_current_velocity",
              "ocean_current_direction",
              "wave_height",
              "wind_wave_height",
              "wind_wave_period",
              "wind_wave_direction",
            ]
          : [
              "wind_speed_10m",
              "wind_direction_10m",
              "wind_gusts_10m",
              "precipitation_probability",
              "temperature_2m",
              "uv_index",
              "weather_code",
              "apparent_temperature",
              "cloud_cover",
              "visibility",
              "precipitation",
            ];
      const missing = expected.filter((x) => !finite(row?.[x])).length;
      const age = Math.max(
        0,
        Math.round(
          (Date.parse(this.now + "+02:00") - Date.parse(health?.last)) / 60000,
        ),
      );
      const km = dist(
        { latitude: source.grid?.[0], longitude: source.grid?.[1] },
        this.s,
      );
      return `${finite(age) ? (age > health.minutes ? "Refresh overdue · " : "") + "Fetched " + (age < 60 ? age + " min" : Math.floor(age / 60) + "h " + (age % 60) + "m") + " ago" : "Fetch time unknown"} · ${!row ? "Hour unavailable" : missing ? missing + " of " + expected.length + " fields missing" : "Current hour complete"} · ${finite(km) ? "Grid ≈ " + fmt(km, " km away") : "Grid unknown"}`;
    }
    rose() {
      const r = this.r,
        face = this.s.facing,
        dir = r.wind_direction_10m,
        wave = r.swell_wave_direction,
        flow = r.ocean_current_direction,
        shore = orientation(dir, face);
      const rays = [
        [
          dir,
          "#6af1da",
          "Wind from",
          this.wind(r.wind_speed_10m),
          "Gust " + this.wind(r.wind_gusts_10m),
        ],
        [
          wave,
          "#ffcb86",
          "Swell from",
          fmt(r.swell_wave_height, " m"),
          fmt(r.swell_wave_period, " s") + " period",
        ],
        [
          flow,
          "#bdadff",
          "Current to",
          fmt(r.ocean_current_velocity, " km/h"),
          "Model flow",
        ],
      ];
      const bearing = (v) =>
        finite(v) ? compass(v) + " " + fmt(v, "°", 0) : "—";
      return `<section class="instrument"><div class="line"><b>Wind & water</b><span class="capsule">${shore.label}</span></div>
 <div class="roseFlex"><svg class="rose" viewBox="-108 -108 216 216" role="img" aria-label="Direction compass · north up">
 <defs><radialGradient id="dialSea"><stop stop-color="#13586d"/><stop offset="1" stop-color="#092738"/></radialGradient></defs>
 <circle r="104" fill="url(#dialSea)" stroke="#45748b"/>
 ${Array.from({ length: 72 }, (_, i) => `<path transform="rotate(${i * 5})" d="M0 -100v${i % 3 ? 4 : 8}" stroke="${i % 3 ? "#42778c" : "#bfdbe5"}" />`).join("")}
 <g fill="#e0f7ff" text-anchor="middle" font-weight="700" font-size="12"><text y="-77">N</text><text x="81" y="4">E</text><text y="86">S</text><text x="-81" y="4">W</text></g>
 <circle r="69" stroke="#a6cfdd55" fill="none"/><circle r="38" stroke="#b5eefa55" stroke-dasharray="2 4" fill="none"/>
 ${finite(face) ? `<g transform="rotate(${face})"><path d="M-69 0a69 69 0 0 0 138 0Z" fill="#dec09233"/><path d="M-69 0H69" stroke="#ffe7ba" stroke-width="2" stroke-dasharray="5 3"/></g>` : ""}
 ${rays.map(([deg, color], i) => (!finite(deg) ? "" : `<g transform="rotate(${deg}) translate(0 ${-67 + i * 19})"><path d="${i === 2 ? "M0 -6l7 13-7-3-7 3Z" : "M0 8l7-13-7 3-7-3Z"}" fill="${color}" stroke="#071f30" stroke-width="1.2"/></g>`)).join("")}
 <circle r="5" fill="#e5fffe" stroke="#10293a" stroke-width="2"/></svg>
 <div class="bearingList">${rays.map(([deg, color, label, value, sub]) => `<div style="--accent:${color}"><b>${label} ${bearing(deg)}</b><small>${value} · ${sub}</small></div>`).join("")}</div></div>
 <small>${finite(face) ? "Estimated seaward bearing " + bearing(face) + " · dashed shoreline" : "Shoreline angle unverified"} · Offshore model</small></section>`;
    }
    weekend() {
      const today = this.now.slice(0, 10),
        wd = weekday(today),
        start = wd === 0 ? -1 : 6 - wd;
      const dayCard = (offset, name) => {
        const rows = this.data.selected
          .map((k) => this.plan(k, offset))
          .sort((a, b) => (b.best?.score ?? -1) - (a.best?.score ?? -1));
        return `<section><div class="line"><b>${name}</b><small>${date(rows[0].day)}</small></div>
 ${offset < 0 ? "<p>Saturday has passed.</p>" : rows.map(({ k, site, reason, best: w }, index) => `<button data-a="weekPick:${k}:${offset}" class="weekRow ${!index && w ? "winner" : ""}"><span>${esc(site.name)}<small>${w ? rangeText(w) : esc(reason)}</small></span>${w ? `<b>${w.score}<small>/100</small></b>` : icon("arrow", 15)}</button>`).join("")}</section>`;
      };
      return (
        this.activityPick() +
        `<p>${sports[this.activity]} · ${this.ruleFor(this.slug).profile.duration} h minimum · SAST. Select a beach for the full forecast. Scores measure preference fit only.</p><div class="duo">${dayCard(start, "Saturday")}${dayCard(start + 1, "Sunday")}</div>`
      );
    }
    comparison() {
      const fields = {
        wind: ["Wind", "wind_speed_10m", "air", this.c.knots ? " kt" : " km/h"],
        water: ["Sea", "sea_surface_temperature", "marine", "°C"],
        swell: ["Swell", "swell_wave_height", "marine", " m"],
        uv: ["UV", "uv_index", "air", ""],
      };
      const key = this.metric || "wind",
        [label, field, feed, unit] = fields[key],
        base = Date.parse(this.now.slice(0, 13) + ":00Z");
      const stamps = Array.from({ length: 24 }, (_, i) =>
        new Date(base + i * 3600000).toISOString().slice(0, 16),
      );
      const series = this.data.selected.map((k) => ({
        k,
        values: stamps.map((t) => {
          let v = this.data[feed]?.[k]?.hours[t]?.[field];
          return finite(v) ? v / (unit === " kt" ? 1.852 : 1) : null;
        }),
      }));
      const all = series.flatMap((x) => x.values).filter(finite),
        low = Math.min(...all),
        high = Math.max(...all);
      const x = (i) => 18 + (540 * i) / 23,
        y = (v) => (high === low ? 72 : 122 - (102 * (v - low)) / (high - low));
      const palette = [
        "#68efd4",
        "#ffb77e",
        "#b4adff",
        "#67b8ff",
        "#ff93bd",
        "#eff285",
        "#99d591",
        "#dbb795",
      ];
      return `<section class="instrument"><div class="line"><b>Favourite forecasts</b><small>24 h · SAST</small></div><div class="subtabs">${Object.entries(
        fields,
      )
        .map(
          ([k, [n]]) =>
            `<button data-a="metric:${k}" aria-pressed="${key === k}">${n}</button>`,
        )
        .join("")}</div>
 ${
   all.length
     ? `<div class="line"><small>${label} · ${fmt(low, unit)} to ${fmt(high, unit)}</small><b class="compareTime"></b></div>
 <svg viewBox="0 0 576 155" class="multi" role="img" aria-label="24 hour ${label} comparison">
 ${[0, 6, 12, 18, 23].map((i) => `<path d="M${x(i)} 10V130" stroke="#7193a655"/><text x="${x(i)}" y="149">${stamps[i].slice(11, 13)}h</text>`).join("")}
 ${series.map(({ values, k }, i) => `<path stroke="${palette[i]}" stroke-opacity="${k === this.slug ? 1 : 0.73}" fill="none" stroke-width="${k === this.slug ? 4 : 2.4}" stroke-linejoin="round" d="${values.map((v, j) => (finite(v) ? (finite(values[j - 1]) ? "L" : "M") + x(j) + " " + y(v) : "")).join(" ")}"/>`).join("")}
 <path class="comparePointer" stroke="#fff" stroke-dasharray="4 4" d="M0 5V129"/></svg>
 <input class="scrub" aria-label="Compare forecast hour" type="range" value="${this.compareHour || 0}" min="0" max="23">
 <div class="checkGrid">${series.map(({ k }, i) => `<button class="compareKey" style="--accent:${palette[i]}" data-a="site:${k}"><span>${esc(this.data.sites[k].name)}</span><b></b></button>`).join("")}</div>`
     : "<p>Forecast unavailable</p>"
 }</section>`;
    }
    scrubCompare(i) {
      const el = this.el;
      if (!el.querySelector(".comparePointer")) return;
      this.compareHour = i;
      const stamp = new Date(
        Date.parse(this.now.slice(0, 13) + ":00Z") + i * 3600000,
      )
        .toISOString()
        .slice(0, 16);
      el.querySelector(".compareTime").textContent =
        date(stamp) + " · " + clock(stamp);
      el.querySelector(".comparePointer").setAttribute(
        "transform",
        "translate(" + (18 + (540 * i) / 23) + " 0)",
      );
      el.querySelectorAll(".compareKey b").forEach((b, j) => {
        const k = this.data.selected[j],
          a = this.data.air?.[k]?.hours[stamp],
          m = this.data.marine?.[k]?.hours[stamp];
        b.textContent =
          {
            water: fmt(m?.sea_surface_temperature, "°C"),
            swell: fmt(m?.swell_wave_height, " m"),
            uv: fmt(a?.uv_index),
          }[this.metric] || this.wind(a?.wind_speed_10m);
      });
    }
    rollingContent() {
      const now = this.now,
        t0 = Date.parse(now + "Z"),
        base = Math.floor(t0 / 3600000) * 3600000 - 6 * 3600000,
        stamp = (i) => new Date(base + i * 3600000).toISOString().slice(0, 16),
        at = (t) => (Date.parse(t.slice(0, 16) + "Z") - base) / 3600000,
        values = Array.from(
          { length: 25 },
          (_, i) => this.marine?.hours[stamp(i)]?.sea_level_height_msl,
        ),
        levels = values.filter(finite);
      const turns = this.marine?.turns || [],
        before = turns.filter((t) => t.time <= now).at(-1),
        after = this.nextTurn(now),
        range =
          levels.length === 25
            ? Math.max(...levels) - Math.min(...levels)
            : null;
      const x = (i) => 22 + i * 23,
        hi = Math.max(0.25, ...levels),
        lo = Math.min(-0.25, ...levels),
        y = (v) => 134 - (104 * (v - lo)) / (hi - lo);
      const here = x(at(now));
      const period = moon(now.slice(0, 10)),
        lit = Number(period.split(" · ")[1].split("%")[0]);
      const phase =
        lit < 15 || lit > 85
          ? "Spring tendency"
          : lit > 35 && lit < 65
            ? "Neap tendency"
            : "Between spring & neap";
      const box = (t, label) =>
        `<div><small>${label}</small><b>${t ? t.kind + " · " + clock(t.time) : "—"}</b><small>${t ? date(t.time) + " · " + fmt(t.level, " m", 2) : "No estimate"}</small></div>`;
      const path = values
        .map((v, i) =>
          finite(v)
            ? (finite(values[i - 1]) ? "L" : "M") + x(i) + " " + y(v)
            : "",
        )
        .join(" ");
      return `<div class="line"><b>24-hour tide</b><span class="capsule">${after ? (after.kind === "High" ? "Rising" : "Falling") : "Turn unknown"} · ${clock(now)}</span></div>
 ${
   levels.length
     ? `<svg class="multi" viewBox="0 0 596 172" role="img" aria-label="Sea level relative to mean sea level, gold line marks now">
 <defs><linearGradient id="lagoon" x2="0" y2="1"><stop stop-color="#4df7df" stop-opacity=".52"/><stop offset="1" stop-color="#2574a2" stop-opacity=".08"/></linearGradient></defs>
 ${values
   .slice(0, 24)
   .map((_, i) => {
     const t = stamp(i),
       sun = this.air?.sun?.[t.slice(0, 10)];
     return sun?.[0] && t >= sun[0] && t < sun[1]
       ? `<rect x="${x(i)}" width="23" y="10" height="134" fill="#ffdba111"/>`
       : "";
   })
   .join("")}
 ${[0, 4, 8, 12, 16, 20, 24].map((i) => `<path stroke="#b9e4ed26" d="M${x(i)} 12V143"/><text x="${x(i)}" y="165">${stamp(i).slice(11, 13)}h</text>`).join("")}
 <path d="M22 ${y(0)}H574" stroke="#b0dbe461" stroke-dasharray="4 4"/>
 ${finite(range) ? `<path fill="url(#lagoon)" d="${path}V145H22Z"/>` : ""}
 <path d="${path}" stroke="#64efde" stroke-width="3" fill="none" stroke-linejoin="round"/>
 ${turns
   .filter((t) => at(t.time) >= 0 && at(t.time) <= 24)
   .map(
     (t) =>
       `<circle cx="${x(at(t.time))}" cy="${y(t.level)}" r="5" fill="#092031" stroke="#d1fffa" stroke-width="2"/><text x="${limits(x(at(t.time)), 30, 566)}" y="${y(t.level) + (t.kind === "High" ? -10 : 17)}">${clock(t.time)}</text>`,
   )
   .join("")}
 <path d="M${here} 7V146" stroke="#ffcb80" stroke-width="2"/><path fill="#ffcb80" d="M${here - 6} 4h12l-6 9Z"/>
 <path class="probe" stroke="#fff" stroke-dasharray="3 3" d="M0 12V145"/></svg>`
     : "<p>Sea level unavailable</p>"
 }
 <div class="tideBoxes">${box(before, "Previous")}${box(after, "Next turn")}<div><small>24 h range</small><b>${fmt(range, " m", 2)}</b><small>Modelled</small></div></div>
 <div class="lunar">${icon("moon", 20)}<span>${period}<small>${phase} · approximate lunar phase only</small></span></div>`;
    }
    rolling() {
      return `<section class="instrument rolling"><div class="rollPlot">${this.rollingContent()}</div>
 <div class="line"><small>Explore by hour · SAST</small><b class="levelTime"></b></div>
 <input class="tideScrub" aria-label="Explore tide hour" type="range" min="0" max="24" value="6"><small>Gold marks now. Shading marks daylight hours. Estimates in metres above or below mean sea level.</small></section>`;
    }
    scrubTide() {
      const input = this.el.querySelector(".tideScrub");
      if (!input) return;
      const i = +input.value,
        t = new Date(
          Date.parse(this.now.slice(0, 13) + ":00Z") + (i - 6) * 3600000,
        )
          .toISOString()
          .slice(0, 16);
      this.el.querySelector(".levelTime").textContent =
        date(t) +
        " · " +
        clock(t) +
        " · " +
        fmt(this.marine?.hours[t]?.sea_level_height_msl, " m", 2);
      this.el
        .querySelector(".probe")
        ?.setAttribute("transform", "translate(" + (22 + 23 * i) + " 0)");
    }
    fishing(plan) {
      const turns = (this.marine?.turns || []).filter(
        (t) => t.time.startsWith(plan.day) && t.time >= this.now,
      );
      return `<section class="instrument"><div class="line"><b>Fishing · tide turns</b><small>${date(plan.day)}</small></div>
 ${
   turns
     .map((t) => {
       const m = minute(t.time),
         w = plan.windows.find((x) => x.start <= m && m < x.end),
         r = plan.hours[Math.floor(m / 60)];
       return `<button class="weekRow ${w ? "winner" : ""}" data-a="slot:${r.h}"><span>${t.kind} · ${clock(t.time)} · ${fmt(t.level, " m", 2)}<small>${w ? "Within " + rangeText(w) : "Outside matching windows"} · Swell ${fmt(r.swell_wave_height, " m")} · ${fmt(r.wind, " kt", 0)}</small></span>${icon("arrow")}</button>`;
     })
     .join("") || "<p>No more estimated turns for this date.</p>"
 }
 <small>Tap to inspect the forecast hour. Tide turns do not predict catches or access.</small></section>`;
    }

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
        const info = new FormData(f),
          name = info.get("profileName")?.trim();
        if (kiters.includes(this.activity)) {
          const gear = [];
          for (let i = 0; i < 4; i++) {
            const label = info.get("gear" + i).trim();
            if (!label) continue;
            const min = info.get("min" + i),
              max = info.get("max" + i);
            if (!min || !max || +min >= +max) {
              f.querySelector("output").textContent =
                "Add an ordered wind range for each equipment name.";
              return;
            }
            gear.push({ name: label, min: +min, max: +max });
          }
          (this.personal.gear ??= {})[this.activity] = gear;
        }
        if (name) {
          const saved = (this.personal.saved ??= {});
          saved[this.activity] = [
            { name, values: p },
            ...(saved[this.activity] || []).filter((x) => x.name !== name),
          ].slice(0, 20);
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
      return `<form class="preferences">${this.profileControls()}${this.book.choices?.[this.slug]?.sport===this.activity?"<p>Beach preferences override these browser filters for "+esc(this.s.name)+". Edit or reset that beach from Activities.</p>":""}<p>${sports[this.activity]} · Saved for this HA user in this browser. These are personal filters, never operating limits.</p>
${kiters.includes(this.activity) ? select("level", "Starting preset", { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" }) : ""}
<h4>Wind · knots</h4><div class="fields">
${number("low", "Minimum", 0, 60)}${number("high", "Maximum", 1, 70)}${number("gust", "Peak gust", 1, 90)}
${select("preferred", "From ±45°", { any: "All directions", 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" })}</div>
${this.gearEditor()}<h4>Water & weather</h4><div class="fields">
${number("minWave", "Min swell · m", 0, 10, 0.1)}${number("maxWave", "Max swell · m", 0, 12, 0.1)}${number("period", "Min period · s", 0, 25)}${number("temp", "Min sea · °C", 0, 30)}${number("rain", "Max rain chance · %", 0, 100)}
${select("tide", "Tide", { any: "Either", Rising: "Rising", Falling: "Falling" })}</div>
<h4>Availability · SAST</h4><div class="fields">
${select("days", "Days", { all: "Every day", weekend: "Weekends", weekday: "Weekdays" })}${number("duration", "Min hours", 1, 10)}${number("start", "From hour", 0, 23)}${number("end", "Until hour", 1, 24)}
${number("range", "Radius · km", 0, 1500)}${select("facility", "Required", { any: "Any", wc: "Nearby toilet", park: "Parking listed", chair: "Beach chair access", guard: "Lifeguard area" })}</div>
<p>Radius is straight-line distance from HA home. Zero disables the radius or minimum period / temperature filter. Daylight only.</p><output role="alert"></output><div class="actions"><button type="button" data-a="resetPrefs">Reset</button><button type="button" class="btn" data-a="savePrefs">Save preferences</button></div></form>`;
    }
    activityPick(browse=false) {
      return `<div class="sportHead"><label>${icon("activities", 21)}<select aria-label="Choose activity" class="sport">${Object.entries(
        sports,
      )
        .map(
          ([id, n]) =>
            `<option value="${id}" ${id === this.activity ? "selected" : ""}>${n}</option>`,
        )
        .join(
          "",
        )}</select></label>${browse?`<button class="btn" data-a="tab:guide">Guide</button>`:`<button class="btn" data-a="dialog:prefs">${icon("tune", 16)} Filters</button>`}</div>${this.volatile ? "<small>Storage unavailable · Changes apply to this session.</small>" : ""}`;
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
    plan(k = this.slug, i = this.sessionIndex, now = this.now) {
      return this.personalPlan(k,this.activity,shift(this.now.slice(0,10),i),now);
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
    matchAt(plan,h,at=null) {
      const r=plan.hours[h];
      const slot=plan.windows.find(w=>w.rows.some(row=>row.h===h) &&
        (at===null || (w.start<=at && at<w.end)));
      const missing=!finite(r.weather_code)||!finite(r.wind)||!finite(plan.rise)||!finite(plan.set);
      const past=plan.day===this.now.slice(0,10) && h<+this.now.slice(11,13);
      const reason=missing?"Forecast unavailable":r.weather_code>=95?"Thunderstorms forecast":
        past?"Hour has passed":r.reason||plan.reason||
        (!slot?(r.score!=null?"Outside a matching window":"Outside preferred hours or daylight"):"");
      const score=slot&&!reason?r.score:null;
      const label=score==null?(/unavailable|unconfirmed|missing|incomplete|unverified|no confirmed|passed|review|check city|outside preferred|no matching/i.test(reason)?"Unavailable":"Poor"):
        score>=85?"Excellent":score>=70?"Good":score>=50?"Fair":"Poor";
      return {label,score,reason:reason||`${rangeText(slot)} · Matches your limits`};
    }
    compareSports(day,h,at=null) {
      return Object.keys(sports).map(id=>{
        const plan=at===null&&id===this.activity?this.activityPlan():this.personalPlan(this.slug,id,day);
        return {id,...this.matchAt(plan,h,at)};
      }).sort((a,b)=>(b.score??-1)-(a.score??-1));
    }
    bestNow(){
      const now=minute(this.now);
      return this.compareSports(this.now.slice(0,10),Math.floor(now/60),now).find(item=>item.score>=50);
    }
    nextMatch() {
      for(let i=0;i<7;i++){
        const plan=this.plan(this.slug,i);
        const w=plan.windows.reduce((a,b)=>!a||b.start<a.start?b:a,null);
        if(w)return {...w,day:plan.day,offset:i};
      }
    }
    activityMetric(id,r){
      const wave=fmt(r.swell_wave_height," m"),sea=fmt(r.sea_surface_temperature,"°C");
      const vis=fmt(finite(r.visibility)?r.visibility/1000:null," km");
      return ({
        kite:`Gust ${fmt(r.gust," kt",0)} · ${r.shore.label}`,
        sail:`${r.shore.label} · Chop ${fmt(r.wind_wave_height," m")}`,
        surf:`Swell ${wave} at ${fmt(r.swell_wave_period," s")}`,
        swim:`Sea ${sea} · Swell ${wave}`,
        sup:`Chop ${fmt(r.wind_wave_height," m")} · ${r.shore.label}`,
        snorkel:`Sea ${sea} · Swell ${wave}`,
        fish:`Tide ${r.tide} · Swell ${wave}`,
        kayak:`Current ${fmt(r.ocean_current_velocity," km/h")} · Swell ${wave}`,
        dog:`Tide ${r.tide} · Air ${fmt(r.temperature_2m,"°C")}`,
        family:`UV ${fmt(r.uv_index)} · Sea ${sea}`,
        photo:`Cloud ${fmt(r.cloud_cover,"%",0)} · Visibility ${vis}`,
        run:`Feels like ${fmt(r.apparent_temperature,"°C")} · UV ${fmt(r.uv_index)}`,
        whale:`Visibility ${vis} · Swell ${wave}`,
      })[id];
    }
    fadeScene(stage,old,duration=850){
      if(!stage||!old||stage.closest(".still,[data-motion=Lite]")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      const fresh=stage.querySelector(".panorama");
      if(!fresh||fresh.dataset.art!==old.dataset.art||
        (fresh.dataset.sky===old.dataset.sky&&fresh.dataset.light===old.dataset.light))return;
      old.querySelector("bwza-surf")?.remove();
      old.classList.add("skyFade");
      fresh.after(old);
      const fade=old.animate([{opacity:1},{opacity:0}],{duration,easing:"ease-in-out",fill:"forwards"});
      fade.onfinish=()=>old.remove();
    }
    activityScene(plan,r,id=this.activity,season=+plan.day.slice(5,7)>=6&&+plan.day.slice(5,7)<=11){
      const art=this.artFor(plan.k);
      const {weather_code:code}=r;
      const light=skyAt(r.t,plan.sun,code);
      const pause=!finite(code)||!finite(r.wind)||!finite(plan.rise)||!finite(plan.set)?"Forecast unavailable":
        code>=95?"Storm":r.t<plan.sun[0]||r.t>=plan.sun[1]?"Night":"";
      return `<div class="actionStage">${panorama(art,r.t,plan.sun,r)}
        ${!id||id==="living"&&this.look?.wildlife==="Off"?"":pause?`<small class="sceneNote">${pause} · Activity paused</small>`:
          `<bwza-action aria-hidden="true" data-sport="${id}" data-period="${finite(r.swell_wave_period)?r.swell_wave_period:11}" data-gust="${finite(r.wind_gusts_10m)?r.wind_gusts_10m:0}" data-people="${this.look?.wildlife==="Beachgoers"}" data-density="${this.look?.crowd==="Busy"?"busy":"quiet"}" data-season="${season}" data-light="${light}" data-wind="${r.wind}" data-swell="${r.swell_wave_height||0}" data-lite="${!!art.lite}"></bwza-action>`}
        </div>`;
    }
    hourRail(hour) {
      return `<label class="hourRail"><span>00h</span><input type="range" class="activityHour" min="0" max="23" step="1" value="${hour}" aria-label="Activity forecast hour" aria-valuetext="${hr(hour)} SAST"><span>23h</span></label>`;
    }
    scenePanel(plan,r){
      const m=this.matchAt(plan,r.h);
      return `<div class="sessionHero activityHero">${this.activityScene(plan,r)}
        <div class="sessionTitle"><div><div class="tag">${date(plan.day)} · ${hr(r.h)} SAST</div>
        <h2>${esc(plan.site.name)}</h2><small>${sports[this.activity]} · ${this.activityMetric(this.activity,r)}</small></div>
        <div class="knots">${fmt(r.wind,"",0)}<span>kt · ${compass(r.wind_direction_10m)}</span></div>
        ${this.dial(r,plan.site.facing)}</div></div>
        <div class="actionFit"><div><b>${m.label}${m.score!=null?` · ${m.score}/100`:""}</b> · ${esc(m.reason)}</div>
        <button class="btn" data-a="dialog:cinema">⛶ Full screen</button></div>`;
    }
    cinemaBody(){
      const plan=this.activityPlan(),r=plan.hours[this.chosenHour??this.sceneHour];
      return `${this.activityScene(plan,r)}<div class="cinemaInfo">${esc(plan.site.name)} · ${date(plan.day)} · ${hr(r.h)} SAST · ${fmt(r.wind," kt",0)} · ${this.activityMetric(this.activity,r)}<small>Illustration only · ${this.matchAt(plan,r.h).label} preference fit</small></div>`;
    }
    activitySummary(){
      const now=this.bestNow(),next=this.nextMatch();
      return `<div class="activityTools">
        ${now?`<button data-a="atBeach:${this.slug}:${now.id}:0:${+this.now.slice(11,13)}"><small>Best activity now</small><b>${sports[now.id]} · ${now.score}/100</b></button>`:"<div><small>Best activity now</small>No matching activity</div>"}
        ${next?`<button data-a="atBeach:${this.slug}:${this.activity}:${next.offset}:${next.rows[0].h}"><small>${sports[this.activity]} · ${date(next.day)} · ${rangeText(next)}</small><b class="nextTicker">${this.countdown(next)}</b></button>`:"<div>No match in the seven-day forecast</div>"}</div>`;
    }
    activityInsights(plan,r){
      return `${this.activitySummary()}
        <details class="compareSports"><summary>Compare activities · ${hr(r.h)} SAST</summary>
        ${this.compareSports(plan.day,r.h).map(m=>`<button class="row" data-a="sportHour:${m.id}"><span>${sports[m.id]}<small>${esc(m.reason)}</small></span><b>${m.label} ${m.score??""}</b></button>`).join("")}</details>
        <details class="packList"><summary>What to pack · ${sports[this.activity]}</summary><p>${esc(this.packFor(this.activity,[r]).join(" · "))}</p></details>`;
    }
    livingCard(){
      const now=this.now,day=now.slice(0,10),h=+now.slice(11,13);
      const plan=this.personalPlan(this.slug,this.activity,day);
      const r={...plan.hours[h],t:now};
      const light=skyAt(now,plan.sun,r.weather_code);
      const daylit=now>=plan.sun?.[0]&&now<plan.sun?.[1];
      const wildlife=daylit&&finite(r.weather_code)&&r.weather_code<45&&finite(r.wind);
      const weather=light==="storm"?"Thunderstorms":light==="fog"?"Mist":
        r.weather_code>=51?"Rain":!finite(r.weather_code)?"Forecast unavailable":
        light==="sunrise"?"Sunrise":light==="sunset"?"Sunset":!plan.sun?.[0]?"Coast":
        !daylit?"Night":light==="cloudy"?"Overcast":"Daylight";
      return `<div class="smallActivity livingCard">
        ${this.activityScene(plan,r,wildlife?"living":null)}
        <button data-a="tab:coast" aria-label="Open ${esc(this.s.name)}">
          <span class="livingName">${esc(this.s.name)}</span>
          <time>${clock(now)}</time>
          <span class="livingWeather">${weather} · ${fmt(r.temperature_2m,"°C",0)} · ${fmt(r.wind," kt",0)}</span>
          <span class="livingDate">${date(day)} · SAST</span>
        </button></div>`;
    }
    smallActivityCard(variant){
      const now=this.now,h=+now.slice(11,13),day=now.slice(0,10);
      const best=variant==="best-activity"?this.bestNow():null;
      const id=best?.id||this.activity,plan=this.personalPlan(this.slug,id,day),r=plan.hours[h];
      const conditions=variant==="conditions", empty=variant==="best-activity"&&!best;
      const title=conditions?"Beach conditions":empty?"No matching activity":sports[id];
      const metric=conditions||empty?`Sea ${fmt(r.sea_surface_temperature,"°C")} · Swell ${fmt(r.swell_wave_height," m")}`:this.activityMetric(id,r);
      return `<div class="smallActivity">${this.activityScene(plan,r,conditions||empty?null:id)}
        <button data-a="${conditions?"tab:coast":`atBeach:${this.slug}:${id}:0:${h}`}">
        <small>${esc(this.s.name)} · ${hr(h)} SAST</small><b>${best?"Best now · ":""}${title} · ${fmt(r.wind," kt",0)}</b>
        <small>${metric}${conditions||empty?"":` · ${this.matchAt(plan,h,minute(now)).label} fit`} · Illustration</small></button></div>`;
    }
    countdown(w=this.tickerWindow) {
      if (!w) return "";
      const delta = Math.round(
        (Date.parse(w.day + "T00:00Z") - Date.parse(this.now + ":00Z")) / 60000,
      );
      const left = delta + w.start,
        remaining = delta + w.end;
      if (remaining <= 0) return "Window ended";
      const n = left > 0 ? left : remaining;
      return (
        (left > 0 ? "Starts in " : "Ends in ") +
        Math.floor(n / 60) +
        "h " +
        (n % 60) +
        "m"
      );
    }
    browseActivities(){
      const id=this.activity,art=this.artFor(this.slug),d=this.data;
      const canAdd=d.demo||d.can_add;
      this.tickerWindow=null;
      return this.activityPick(true)+`<section class="activityBrowse">
        <div class="sessionHero activityHero">
          <div class="actionStage">${panorama(art)}
            <bwza-action aria-hidden="true" data-sport="${id}" data-light="day" data-wind="12" data-swell="1" data-lite="${!!art.lite}"></bwza-action>
          </div>
          <div class="sessionTitle"><div><div class="tag">Illustration only</div>
            <h2>${esc(this.s.name)} · ${sports[id]}</h2></div></div>
        </div>
        <small class="actionDisclaimer">Check local rules and conditions. This illustration does not show what is permitted or safe here.</small>
        ${this.offerForecast(this.slug)}
        <p>${tips[id]}</p>
        <div class="packList"><b>What to pack</b><p>${esc(this.packFor(id,[]).join(" · "))}</p></div>
        <div class="forecastInvite">
          <b>Keep this forecast updated</b>
          ${!canAdd?"<p>An administrator can add this beach to forecast favourites.</p>":
            d.selected.length>=16?"<p>All 16 forecast slots are in use. Change favourites in Beach Watch ZA → Configure.</p>":
            this.zaConfirm?this.confirmFavourite():'<button class="btn" data-a="za:confirm">Add to forecast favourites</button>'}
          <small class="zaFeedback" role="status">${esc(this.zaNote)}</small>
        </div>
      </section>`;
    }
    activities() {
      if(!this.data.selected.includes(this.slug)&&!this.isTemporary())return this.browseActivities();
      const plan = this.activityPlan(),
        { best, day, site, windows, hours } = plan,
        id = this.activity;
      const hour =
          this.chosenHour ??
          best?.rows[0].h ??
          (this.sessionIndex === 0 ? Number(this.now.slice(11, 13)) : 12),
        r = hours[hour];
      this.tickerWindow = best && { day, start: best.start, end: best.end };
      this.sceneHour=hour;
      const kt = (v) => fmt(v, " kt", 0);
      const diff =
        finite(r.gust) && finite(r.wind) ? Math.max(0, r.gust - r.wind) : null;
      let card = (label, value, sub) =>
        `<div><small>${label}</small><b>${value}</b><small>${sub}</small></div>`;
      const maxWind = best && Math.max(...best.rows.map((t) => t.wind)),
        minWind = best && Math.min(...best.rows.map((t) => t.wind));
      return (
        this.activityPick() +
        this.forecastStrip() +
        this.days(this.sessionIndex) +
        `
<div class="scenePanel">${this.scenePanel(plan,r)}</div>
${this.hourRail(hour)}
${this.reelControls()}
${this.dayTimeline(plan,hour)}
<div class="fitExplanation">${this.explainFit(plan,r)}</div>
<small class="actionDisclaimer">Illustration only · No live activity, wildlife sightings or safety assurance</small>
${this.activityInsights(plan,r)}
<small class="actionDisclaimer">${r.shore.label} · Gust ${kt(r.gust)} · Spread ${kt(diff)}</small>
<div class="key"><i></i>Wind from ${compass(r.wind_direction_10m)} · ${fmt(r.wind_direction_10m, "°", 0)}<span></span>Sea side ${compass(site.facing)} · est.</div>
${this.selectedWindow?.suggested?`<div class="studioBar"><b>Suggested time</b><button class="btn" data-a="${this.selectedWindow.finder?"openFinder":"compare:you"}">Back to picks</button><button class="btn" data-a="allDay">Show full day</button></div>`:this.selectedFamily?`<div class="studioBar"><b>Family filters applied</b><button class="btn" data-a="dialog:family">Family outing</button><button class="btn" data-a="allDay">Show full day</button></div>`:""}
${this.warning(plan, r)}${this.kit(r)}
<div class="sessionStats">
${card("Swell", fmt(r.swell_wave_height, " m"), compass(r.swell_wave_direction) + " · " + fmt(r.swell_wave_period, " s"))}
${card("Wind waves", fmt(r.wind_wave_height, " m"), compass(r.wind_wave_direction) + " · " + fmt(r.wind_wave_period, " s"))}
${card("Sea", fmt(r.sea_surface_temperature, "°C"), r.tide + " · est.")}
${card("Current", fmt(r.ocean_current_velocity, " km/h"), "Towards " + compass(r.ocean_current_direction))}
${card("Feels like", fmt(r.apparent_temperature, "°C"), "Air " + fmt(r.temperature_2m, "°C"))}
${card("Visibility", fmt(finite(r.visibility) ? r.visibility / 1000 : null, " km"), "Cloud " + fmt(r.cloud_cover, "%", 0))}
${card("UV index", fmt(r.uv_index), "Rain " + fmt(r.precipitation_probability, "%", 0))}
${card("Daylight", clock(plan.sun[0]), "Sunset " + clock(plan.sun[1]))}</div>
${best ? `<div class="window"><div><div class="tag">${this.selectedFamily?"Family window":"Best window"} · ${date(day)}</div><b>${rangeText(best)}</b><small class="sessionTicker">${this.countdown()}</small><small>Wind range ${fmt(minWind, "", 0)}–${kt(maxWind)} · ${windows.length} window${windows.length > 1 ? "s" : ""}</small></div><div class="score ${grade(best.score)}"><strong>${best.score}</strong><small>Fit / 100</small></div></div>` : ""}
${windows
  .slice(1)
  .map(
    (w) =>
      `<button data-a="slot:${w.rows[0].h}" class="row">${this.summary(w)}<b>${w.score}/100</b></button>`,
  )
  .join("")}
${this.isTemporary()?`<div class="forecastInvite"><b>Trips and alerts need a shared favourite</b>${this.keepForecast()}</div>`:`<div class="tripCtas">
${windows.map((w,i)=>`<button class="btn ${i?"":"primary"}" data-a="book:${i}">${icon("clock",16)} Plan a trip · ${rangeText(w)}</button>`).join("")}
<button class="btn" data-a="dialog:choice">${icon("tune",16)} Beach preferences</button>
<button class="btn" data-a="journeys">My trips</button></div>`}
<div class="sessionNav"><button data-a="${this.isTemporary()?"dialog:browser":"tab:best"}">${icon("best", 16)} Compare beaches</button><button data-a="tab:atlas">${icon("atlas", 16)} Map</button><button data-a="tab:cams">${icon("cams", 16)} Live</button></div>
<p class="fine">Preference fit only · Hourly models cannot confirm safe conditions. A score applies to the indicated window. Check signs and local guidance.</p>
${kiters.includes(id)?this.windDesk(plan):""}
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
${id === "fish" ? this.fishing(plan) : ""}${this.advice()}`
      );
    }
    fromHome(k) {
      return dist(this.h.config,this.data.sites[k]);
    }
    get prepMinutes(){
      const n=this.look?.prepare??this.c?.preparation;
      return Number.isInteger(n)&&n>=0&&n<=120?n:0;
    }
    journalMatch(k,sport){
      if(!this.look?.useJournal)return null;
      const ratings=this.myVisits.filter(v=>v.site===k&&v.sport===sport&&v.rating>=1&&v.rating<=5);
      if(!ratings.length)return null;
      const average=ratings.reduce((s,v)=>s+Number(v.rating),0)/ratings.length;
      // A single visit has less influence. Never alter the forecast score.
      return {count:ratings.length,average,boost:(average-3)*Math.min(2,ratings.length)};
    }
    itineraryTime(m){
      const label=m<0?"Previous day ":m>=1440?"Next day ":"";
      return label+displayMinute((m+1440)%1440);
    }
    departure(p){
      const leave=p.w.start-p.travel,prep=leave-this.prepMinutes;
      const minutes=p.offset*1440+leave-minute(this.now);
      const remaining=n=>n<=0?"now":n<60?`in ${n} min`:`in ${Math.floor(n/60)} h${n%60?" "+n%60+" min":""}`;
      const at=m=>this.itineraryTime(m);
      return {leave:at(leave),pack:at(prep),home:at(p.w.end+p.travel),
        countdown:!p.travel?"Set travel time":p.offset?`Leave ${date(leave<0?shift(p.day,-1):p.day)} at ${displayMinute((leave+1440)%1440)}`:
          this.prepMinutes&&minutes>=this.prepMinutes?`Get ready ${remaining(minutes-this.prepMinutes)}`:`Leave ${remaining(minutes)}`};
    }
    forecastSentence({w,sport}){
      const first=w.rows[0],last=w.rows.at(-1);
      if(["swim","snorkel"].includes(sport)&&finite(first.sea_surface_temperature))
        return `Expect ${fmt(first.sea_surface_temperature,"°C")} water and ${fmt(first.swell_wave_height," m")} swell on arrival.`;
      if(sport==="surf")return `Expect ${fmt(first.swell_wave_height," m")} swell at ${fmt(first.swell_wave_period," s")} on arrival.`;
      if(Math.abs(last.wind-first.wind)>=2)
        return `Wind ${last.wind>first.wind?"builds":"eases"} from ${fmt(first.wind," kt",0)} to ${fmt(last.wind," kt",0)}.`;
      const wind=w.rows.map(r=>Math.round(r.wind)),low=Math.min(...wind),high=Math.max(...wind);
      const conditions=low===high?`around ${low} kt`:`between ${low} and ${high} kt`;
      return `Expect wind ${conditions}.`;
    }
    briefText(p){
      const {sport,w,plan,travel,offset,day,journal}=p;
      const {leave,home,pack}=this.departure(p);
      const trip=travel?`${this.prepMinutes?"Start getting ready at "+pack+" and leave":"Leave"} at ${leave} to be home around ${home}.`:
        "Add your one-way travel time for a departure countdown.";
      const personal=journal?` You rated this activity here ${journal.average.toFixed(1)}/5 over ${journal.count} ${journal.count===1?"visit":"visits"}.`:"";
      return `Try ${sports[sport].toLowerCase()} at ${esc(plan.site.name)} ${offset?"on "+date(day):"today"} from ${displayMinute(w.start)} to ${displayMinute(w.end)}. ${this.forecastSentence(p)} ${trip}${personal} Forecast trend · ${this.modelSignal(p.k)}.`;
    }
    planLink(p){
      return `goPlan:${p.k}:${p.sport}:${p.offset}:${p.w.rows[0].h}:slot${p.slot}`;
    }
    briefSchedule(p){
      const {leave,home,pack}=this.departure(p);
      const entries=[
        ...(p.travel&&this.prepMinutes?[["Get ready",pack]]:[]),
        ...(p.travel?[["Leave",leave]]:[]),
        ["At the beach",rangeText(p.w)],
        ...(p.travel?[["Home by",home]]:[])];
      return `<div class="briefTimes">${entries.map(([label,t])=>`<span>${label}<strong>${t}</strong></span>`).join("")}</div>`;
    }
    backupLine(b){
      if(!b)return "";
      return `<button class="backupLine" data-a="${this.planLink(b)}"><b>Plan B</b>
        <span>${esc(b.plan.site.name)} · ${sports[b.sport]}<small>${rangeText(b.w)}${b.travel?" · Leave "+this.departure(b).leave:""} · ${b.w.score}% fit</small></span>${icon("arrow",17)}</button>`;
    }
    conciergeControls(){
      const prep=this.prepMinutes;
      return `<div class="tripBar conciergeControls"><button data-a="customiseBrief" aria-expanded="${!!this.customiseBrief}">${icon("tune",15)} ${prep?prep+" min prep":"Set prep time"}${this.look.useJournal?" · Journal on":""}</button>
        ${this.customiseBrief?`<span>Extra time before leaving</span>${[0,15,30,45,60].map(n=>`<button data-a="prepare:${n}" aria-pressed="${prep===n}">${n} min</button>`).join("")}
          <button data-a="useJournal" aria-pressed="${!!this.look.useJournal}">Use journal ratings</button>
          <small>${this.look.useJournal?"Your private beach and activity ratings can move close matches by up to four ranking points.":"Ratings are off."} Forecast fit stays the same. Only add prep if your travel time excludes it.</small>`:""}
      </div>`;
    }
    weekendSummary(days){
      return `<div class="weekPair">${days.map(({offset,pick})=>{
        const day=shift(this.now.slice(0,10),offset);
        return `<div><b>${weekday(day)===6?"Saturday":"Sunday"} · ${date(day)}</b>
          ${pick?`<h3>${esc(pick.plan.site.name)}</h3><small>${sports[pick.sport]} · ${pick.w.score}% fit</small>
          ${this.briefSchedule(pick)}<small>Forecast trend · ${this.modelSignal(pick.k)}</small><small>Pack ${esc(this.packFor(pick.sport,pick.w.rows).join(", "))}</small>
          <button class="btn" data-a="${this.planLink(pick)}">Review outing ${icon("arrow",15)}</button>`:"<p>No matching time. Check your limits and the available forecasts.</p>"}</div>`;
      }).join("")}</div>`;
    }
    outlookCard(){
      let next;
      for(let offset=0;offset<7&&!next;offset++){
        this.suggestions(offset,true);
        // Prioritise sessions with a known departure time on the same day.
        next=this.todayCandidates.matches.slice().sort((a,b)=>Number(!a.travel)-Number(!b.travel)||a.w.start-b.w.start||b.rank-a.rank)[0];
      }
      if(!next)return '<button class="smallActivity outlookEmpty" data-a="compare:you">Beach Outlook · No matching outing in seven days. Review your limits →</button>';
      const p=next;
      return `<section class="smallActivity outlookCard">
        <button data-a="${this.planLink(p)}">${this.activityScene(p.plan,{...p.w.rows[0],t:p.day+"T"+displayMinute(p.w.start)},p.sport)}
          <div class="outlookBody"><div class="tag">Beach Outlook · ${!p.offset?"Today":p.offset===1?"Tomorrow":date(p.day)}</div>
          <h3>${esc(p.plan.site.name)}</h3><b>${sports[p.sport]} · ${p.w.score}% fit</b>
          <small>${rangeText(p.w)} SAST · ${p.travel?this.departure(p).countdown:"Travel not included"}</small></div>
        </button>
        <div class="outlookFoot">${this.activityMetric(p.sport,p.w.rows[0])}<button data-a="compare:you">Planner ${icon("arrow",14)}</button></div>
      </section>`;
    }
    conciergeCard(){
      const {picks,backup}=this.suggestions(0),p=picks[0];
      const open=`<button class="briefOpen" data-a="compare:you">For you ${icon("arrow",16)}</button>`;
      if(!p)return `<section class="smallActivity briefCard"><div class="briefBody"><div class="tag">Beach concierge</div>
        <h3>No matching time today</h3>${this.nextRecommendation()}<p>Review activities, travel time or the weekend forecast.</p>${open}</div></section>`;
      return `<section class="smallActivity briefCard">
        <div class="briefCover">${this.activityScene(p.plan,{...p.w.rows[0],t:p.day+"T"+displayMinute(p.w.start)},p.sport)}
          <span>${p.w.score}% fit</span></div>
        <div class="briefBody"><div class="briefTop"><div class="tag">Beach concierge</div>${open}</div>
          <h3>${esc(p.plan.site.name)}</h3><div class="briefTop"><b>${sports[p.sport]}</b>
          <strong>${this.departure(p).countdown}</strong></div>
          ${this.briefSchedule(p)}
          <small>${this.activityMetric(p.sport,p.w.rows[0])} · SAST</small>
          ${this.pickNotice?`<p class="pickNotice">${esc(this.pickNotice)}</p>`:""}
          <button class="briefAction" data-a="${this.planLink(p)}">Review trip ${icon("arrow",16)}</button>
          <small>Preference fit only · Check local conditions</small>
          ${this.backupLine(backup)}
        </div></section>`;
    }
    conciergeSummary(lead,backup){
      if(!lead)return "";
      return `<section class="briefSummary"><div class="briefTop"><div class="tag">Beach concierge</div>
        <strong>${this.departure(lead).countdown}</strong></div>
        <p>${this.briefText(lead)}</p>${this.backupLine(backup)}</section>`;
    }
    get interests(){
      if(this.homePrefs.sports?.length)return this.homePrefs.sports;
      const choices=Object.values(this.book.choices||{});
      const preferred=Object.keys(sports).filter(id=>Array.isArray(this.look?.interests)
        ? this.look.interests.includes(id)
        : id===this.activity||this.personal?.[id]||choices.some(c=>c.sport===id));
      return preferred.length?preferred:[this.activity];
    }
    suggestionControl(cmd,v){
      if(cmd==="outingMode"){this.weekendFamily=v==="family";this.weekendPair=v==="weekend"}
      if(cmd==="customiseBrief")this.customiseBrief=!this.customiseBrief;
      if(cmd==="prepare")this.saveView({prepare:+v});
      if(cmd==="useJournal")this.saveView({useJournal:!this.look.useJournal});
      if(cmd==="interest"){
        const next=new Set(this.interests);
        if(next.has(v)&&next.size===1)return;
        if(next.has(v))next.delete(v);else next.add(v);
        if(this.homePrefs.sports?.length)return this.editBook({...this.homePrefs,op:"home_view",sports:[...next]});
        this.saveView({interests:[...next]});
      }
      if(cmd==="onlySaved")this.onlySaved=!this.onlySaved;
      if(cmd==="preferences")this.showInterests=!this.showInterests;
      this.draw();
      this.el.querySelector(`.forYou [data-a="${cmd}${v?":"+v:""}"]`)?.focus({preventScroll:true});
    }
    // Keep the same hourly fit calculation that the booking form uses.
    // Check both edges of partial hours, including the first possible arrival.
    bestSlice(plan,duration,except=null,earliest=false){
      let best=null;
      const length=duration*60;
      for(const window of plan.windows){
        const starts=new Set([...window.rows.map(r=>r.start),window.end-length]);
        for(const start of starts){
          const end=start+length;
          if(start<window.start||end>window.end||except&&(start<except.end&&end>except.start))continue;
          const rows=window.rows.filter(r=>r.start<end&&r.end>start);
          const score=Math.round(rows.reduce((s,r)=>s+r.score,0)/rows.length);
          if(earliest?(score>=50&&(!best||start<best.start)):(!best||score>best.score||(score===best.score&&start<best.start)))
            best={start,end,score,rows};
        }
      }
      return best;
    }
    suggestions(singleDay=null,earliest=false){
      const today=this.now.slice(0,10),family=singleDay===null&&this.weekendFamily;
      const sunday=(7-weekday(today))%7;
      const days=singleDay!==null?[singleDay]:family||this.weekendPair?[sunday-1,sunday].filter(i=>i>=0):[0];
      const ids=family?["family"]:this.interests;
      const pool=this.data.selected.filter(k=>singleDay!==null||!this.onlySaved||this.myBeaches.includes(k));
      const matches=[],excluded=[],daily=new Map(),key=JSON.stringify([today,ids,family,days,pool,this.prepMinutes,this.look.useJournal]);
      const previous=this.lastPick?.key===key?this.lastPick:null;
      let change="";
      for(const k of pool){
        const ready=this.readyAt(k,this.prepMinutes),km=this.fromHome(k),travel=this.travelFor(k);
        const penalty=travel?Math.min(30,travel/5):Math.min(30,(km??0)/5);
        const reasons=new Set();
        let choice=null;
        for(const sport of ids){
          const rule=this.ruleFor(k,sport);
          if(family){
            rule.wc=true;
            rule.family_limits={low:18,high:32,sea:15,park:true,roster:true,sample:false};
            rule.profile.high=Math.min(12,rule.profile.high);
          }
          for(const offset of days){
            const day=shift(today,offset);
            if(day<ready.slice(0,10)){reasons.add("No time after travel");continue}
            const plan=this.computePlan(rule,k,day,ready);
            const w=this.bestSlice(plan,rule.profile.duration,null,earliest);
            if(previous?.k===k&&previous.day===day&&previous.sport===sport){
              const old=previous.w;
              const valid=plan.windows.find(v=>v.start<=old.start&&v.end>=old.end);
              const rows=valid?.rows.filter(r=>r.start<old.end&&r.end>old.start);
              if(!valid)change=plan.reason||plan.hours.find(r=>r.h*60<old.end&&(r.h+1)*60>old.start&&r.reason)?.reason||"The earlier time no longer fits";
              else if(old.score-Math.round(rows.reduce((n,r)=>n+r.score,0)/rows.length)>=10)
                change="Fit fell by at least 10 points";
            }
            if(!w||w.score<50){reasons.add(plan.reason||"Fit below 50");continue}
            const journal=this.journalMatch(k,sport);
            const rank=w.score-penalty+(journal?.boost||0);
            const candidate={k,sport,day,offset,plan,w,rule,travel,km,rank,journal,suggested:true};
            const current=daily.get(offset);
            if(!current||rank>current.rank||(rank===current.rank&&w.start<current.w.start))daily.set(offset,candidate);
            if(!choice||(earliest&&w.start!==choice.w.start?w.start<choice.w.start:rank>choice.rank||(rank===choice.rank&&offset*1440+w.start<choice.offset*1440+choice.w.start)))
              choice=candidate;
          }
        }
        if(choice)matches.push(choice);
        else excluded.push([k,[...reasons].join(" · ")]);
      }
      matches.sort((a,b)=>b.rank-a.rank||a.offset-b.offset||a.w.start-b.w.start);
      const [lead]=matches;
      if(!previous||previous.k!==lead?.k||previous.day!==lead?.day||previous.w.start!==lead?.w.start)this.pickNotice="";
      if(change)this.pickNotice=`${this.data.sites[previous.k].name} · ${rangeText(previous.w)} — ${change}. ${lead?"Try "+this.data.sites[lead.k].name+" at "+displayMinute(lead.w.start)+".":"No alternative matches right now."}`;
      this.lastPick=lead&&{key,k:lead.k,sport:lead.sport,day:lead.day,w:lead.w};
      this.shortlist=matches.slice(0,3);
      if(singleDay!==null)this.todayCandidates={matches,excluded};
      // Keep a second, non-overlapping session at the same beach when it
      // ranks ahead of the next beach, or when only one beach qualifies.
      let backup=matches.find(m=>m!==lead&&m.offset===lead.offset);
      if(lead){
        const w=this.bestSlice(lead.plan,lead.rule.profile.duration,lead.w);
        if(w&&w.score>=50&&(!backup||lead.rank+w.score-lead.w.score>backup.rank))
          backup={...lead,w,rank:lead.rank+w.score-lead.w.score};
      }
      const weekend=days.map(offset=>({offset,pick:daily.get(offset)}));
      this.briefSlots=[...new Set([...matches,...daily.values(),backup].filter(Boolean))];
      this.briefSlots.forEach((p,i)=>p.slot=i);
      return {picks:this.shortlist,backup,weekend,excluded,pool};
    }
    suggestionTile(p,i){
      const {k,sport,day,offset,plan,w,travel,km}=p;
      const when=m=>this.itineraryTime(m);
      const r=w.rows[0],scene={...r,t:day+"T"+displayMinute(w.start)};
      return `<article class="itinerary">
        <div class="tripArt">${this.activityScene(plan,scene,sport)}
          <span>${i?"Alternative "+i:"Top pick"} · ${w.score}% fit</span></div>
        <div class="tripInfo">
          <div class="tag">${sports[sport]} · ${offset?["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][weekday(day)]+" "+date(day):"Today"}</div>
          <h3>${esc(plan.site.name)}</h3>
          <small>At arrival · ${fmt(r.wind," kt",0)} wind · ${this.activityMetric(sport,r)}</small>
          <div class="tripTimes">
            ${travel?`<span>Leave<b>${when(w.start-travel)}</b></span>`:""}
            <span>At the beach<b>${rangeText(w)}</b></span>
            ${travel?`<span>Home by<b>${when(w.end+travel)}</b></span>`:""}
          </div>
          <div class="tripResultActions"><button data-a="goPlan:${k}:${sport}:${offset}:${r.h}:suggested">Plan trip ${icon("arrow",14)}</button>
          <button data-a="za:travel/${k}">${travel?travel+" min each way":"Set travel time"}</button>
          ${finite(km)?`<small>${fmt(km," km",0)} from home</small>`:""}</div>
        </div></article>`;
    }
    forYouPanel(){
      const {picks,excluded,pool,backup,weekend}=this.suggestions(),family=this.weekendFamily,ids=this.interests;
      return `<section class="forYou">
        <div class="tripBar"><button data-a="outingMode:today" aria-pressed="${!family&&!this.weekendPair}">Today</button>
          <button data-a="outingMode:weekend" aria-pressed="${!!this.weekendPair}">Weekend</button>
          <button data-a="outingMode:family" aria-pressed="${!!family}">Family weekend</button>
          <button data-a="openFinder">Beach Finder →</button>
          <button data-a="onlySaved" aria-pressed="${!!this.onlySaved}">My saved beaches</button>
        </div>
        <h2>${family?"This weekend with the family":this.weekendPair?"Your weekend by the sea":"Where should I go today?"}</h2>
        ${family?`<p>Saturday and Sunday · Toilets, parking and published lifeguard hours required. Air 18–32 °C, sea ≥15 °C, wind ≤12 kt. Confirm staffing locally.</p>`:
          `<div class="tripBar"><button data-a="preferences" aria-expanded="${!!this.showInterests}">Choose activities ${this.showInterests?"−":"+"}</button>
          ${this.showInterests?Object.entries(sports).map(([id,title])=>`<button data-a="interest:${id}" aria-pressed="${ids.includes(id)}">${title}</button>`).join(""):`<small>${ids.map(id=>sports[id]).join(" · ")}</small>`}</div>`}
        ${this.conciergeControls()}
        <p>${pool.length} forecast beaches · SAST · Ranked by fit and travel time, or distance when travel is unset.</p>
        ${this.pickNotice?`<p class="pickNotice" role="status">${esc(this.pickNotice)}</p>`:""}
        ${family||this.weekendPair?this.weekendSummary(weekend):this.conciergeSummary(picks[0],backup)}
        ${picks.length?`<div class="itineraries">${picks.map((p,i)=>this.suggestionTile(p,i)).join("")}</div>`:
          `<p class="pickNotice">${pool.length?"No qualifying time with at least 50% fit. Try another day or activity.":"None of your saved beaches have a shared forecast. Turn off My saved beaches to see all forecasts."}</p>`}
        ${excluded.length?`<details><summary>Why ${excluded.length} didn’t match</summary>${excluded.map(([k,why])=>`<p><b>${esc(this.data.sites[k].name)}</b> · ${esc(why)}</p>`).join("")}</details>`:""}
        <small>Fit measures your preferences. Check local signs, flags and current conditions. Return estimates assume the same journey both ways.</small>
      </section>`;
    }
    tripMatch(k,offset) {
      const day=shift(this.now.slice(0,10),offset);
      const travel=this.travelFor(k), ready=this.readyAt(k);
      const km=this.fromHome(k);
      const missing=!this.data.air?.[k]||!this.data.marine?.[k];
      const plan=missing?{reason:"Forecast unavailable"}:ready.slice(0,10)>day?
        {reason:"No time left after travel"}:this.personalPlan(k,this.activity,day,ready);
      const best=plan.best;
      // Fit remains unchanged. Only the order uses the distance from HA home.
      const rank=best?best.score-Math.min(20,(km??0)/5):-Infinity;
      return {k,offset,travel,km,best,rank,reason:plan.reason};
    }
    tripTiming({best,travel,reason,offset}) {
      if(!best)return esc(reason);
      const leave=best.start-travel;
      const label=leave<0?"today ":offset?"tomorrow ":"";
      return `<b>${displayMinute(best.start)}–${displayMinute(best.end)}</b>
        <small>${travel?"Leave "+label+displayMinute((leave+1440)%1440)+" · "+travel+" min travel":"No travel time set"}</small>`;
    }
    rankToday(){
      const offset=this.rankOffset, d=this.data;
      const pool=Object.keys(d.sites).filter(k=>(!this.rankMine||this.myBeaches.includes(k))&&
        (!this.rankFiltered||this.zaIncludes(d.sites[k],k)));
      const rows=d.selected.filter(k=>pool.includes(k)).map(k=>this.tripMatch(k,offset))
        .sort((a,b)=>b.rank-a.rank||(a.km??Infinity)-(b.km??Infinity));
      const first=rows[0]?.best, guideOnly=pool.length-rows.length;
      const cards=rows.map(({k,km,best,reason,travel},i)=>{
        const s=d.sites[k],art=this.artFor(k);
        const act=best?"goPlan:"+k+":"+this.activity+":"+offset+":"+Math.floor(best.start/60):"details:"+k;
        const wind=best?.rows.map(r=>r.wind).filter(finite)||[];
        const swell=best?.rows.map(r=>r.swell_wave_height).filter(finite)||[];
        const conditions=[wind.length?fmt(Math.max(...wind)," kt peak wind",0):"",swell.length?fmt(Math.max(...swell)," m peak swell",1):""].filter(Boolean).join(" · ");
        return `<article class="tripResult ${!i&&first?"pick":""}">
          <div class="tripPic" data-art="${art.key}">${landscape(art)}</div>
          <div>${!i&&first?'<small class="tripLabel">TOP MATCH</small>':""}
          <b>${esc(s.name)}</b>
          <small>${km==null?"Home distance unknown":fmt(km," km from home",1)}${s.region?" · Weather only":""}</small>
          <div class="tripTime">${this.tripTiming({best,travel,reason,offset})}</div>
          ${conditions?`<small>${conditions}</small>`:""}</div>
          <div class="tripResultActions">${best?`<strong>${best.score}<small>/100 fit</small></strong>`:""}
          <button data-a="${act}">${best?"Plan trip":"Guide"} →</button>
          <button data-a="za:travel/${k}">Travel time</button></div>
        </article>`;
      }).join("");
      return `<section class="tripRank">
        <div class="line"><b>${offset?"Best beach tomorrow":"Best beach today"}</b><small>${rows.length} forecast ${rows.length===1?"beach":"beaches"}</small></div>
        ${this.activityPick()}
        <div class="tripBar"><button data-a="za:when/0" aria-pressed="${!offset}">Today</button><button data-a="za:when/1" aria-pressed="${!!offset}">Tomorrow</button>
        <button data-a="za:rankMine" aria-pressed="${!!this.rankMine}">♥ Mine</button>
        ${this.rankFiltered?'<button data-a="za:unfilter" aria-pressed="true">Map filters ×</button>':""}
        <button data-a="za:discover">Explore map →</button></div>
        ${first?"":"<p>No matching window. Try another activity, day or selection.</p>"}
        <small>${guideOnly&& (this.rankMine||this.rankFiltered)?guideOnly+" guide-only beaches excluded. ":""}Ordered by fit and distance from home · SAST · Check local notices and conditions.</small>
        ${cards}
        <details><summary>How the ranking works</summary><p>Fit uses your activity, forecast limits and time available after travel. The order gives nearby beaches an advantage of one point per 5 km, capped at 20, using straight-line distance from Home Assistant. Fit scores are unchanged. With no home coordinates only fit counts. Travel uses your minutes, without traffic estimates. A match is not a safety assessment.</p></details>
      </section>`;
    }
    best() {
      const active = this.quick === true;
      const toggle = `<div class="subtabs plannerNav"><button data-a="compare:you" aria-pressed="${!!this.forYou}">For you</button><button data-a="compare:today" aria-pressed="${!!this.todayRank}">Best beach today</button><button data-a="compare:session" aria-pressed="${!this.forYou && !this.todayRank && !this.tripTab && !this.heatTab && !active && !this.weekView && !this.side}">Session planner</button><button data-a="compare:quick" aria-pressed="${active}">Quick comparison</button><button data-a="compare:week" aria-pressed="${!!this.weekView}">Weekend</button><button data-a="compare:side" aria-pressed="${!!this.side}">Side by side</button><button data-a="heat" aria-pressed="${!!this.heatTab}">Seven days</button><button data-a="journeys" aria-pressed="${!!this.tripTab}">My trips · ${this.trips.length}</button></div>`;
      if(this.forYou)return toggle+this.forYouPanel();
      if(this.todayRank) return toggle+this.rankToday();
      if(this.heatTab) return toggle+this.heatmap();
      if(this.tripTab) return toggle+this.tripList()+this.pastTrips()+this.activityPick()+`<div class="actions"><button class="btn" data-a="dialog:choice">Beach preferences · ${esc(this.s.name)}</button>
      <button class="btn" data-a="heat">Seven days</button></div>`;
      if (this.side) return toggle + this.matchTable();
      if (this.weekView) return toggle + this.weekend();
      if (active) return toggle + this.quickCompare();
      let rows = this.data.selected
        .map((k) => this.plan(k))
        .sort((a, b) => (b.best?.score ?? -1) - (a.best?.score ?? -1));
      return (
        toggle +
        this.activityPick() +
        this.days(this.sessionIndex) +
        `<div class="line"><b>${sports[this.activity]} · ${date(rows[0].day)}</b><small>${Object.keys(this.book.choices||{}).length?"Personal beach limits":this.prefs.duration+" h minimum"}</small></div>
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
      const speed = entity.state?.trim?.() ? Number(entity.state) : NaN,
        factor = {
          "m/s": 3.6,
          "km/h": 1,
          kn: 1.852,
          kt: 1.852,
          knots: 1.852,
          mph: 1.609344,
        }[u];
      const delta =
        finite(speed) && factor && finite(this.r.wind_speed_10m)
          ? speed * factor - this.r.wind_speed_10m
          : null;
      return `<section class="station"><div class="tag">My wind sensor · Home Assistant</div><b>${esc(entity.attributes?.friendly_name || entity.entity_id)} · ${esc(entity.state)} ${esc(u)}</b><small>${entity.last_updated ? esc(new Date(entity.last_updated).toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg" })) + " SAST" : ""} · Separate from beach forecasts</small><small>${esc(this.s.name)} model ${this.wind(this.r.wind_speed_10m)}${finite(delta) ? " · Sensor " + (delta > 0 ? "+" : "") + this.wind(delta) : ""}</small></section>`;
    }
  };
}
