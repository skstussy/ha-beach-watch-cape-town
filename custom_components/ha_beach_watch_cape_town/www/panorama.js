// Each local atlas has four 3:1 illustrations, ordered from top to bottom.
// The illustrations evoke an area. They are never camera or forecast data.
export const beachScenes = {
  "big-bay": "Big Bay · Table Mountain",
  "camps-bay-central": "Camps Bay · Twelve Apostles",
  "fish-hoek-beach": "Fish Hoek",
  "muizenberg-surfers-corner": "Muizenberg · Beach huts",
  "gr-wilderness": "Wilderness",
  "za-langebaan": "Langebaan Lagoon",
  "za-grotto": "Grotto Beach · Hermanus",
  "za-hobie": "Hobie Beach · Shark Rock Pier",
  atlantic:"Atlantic", "false-bay":"False Bay", west:"West Coast", overberg:"Overberg",
  garden:"Garden Route", eastern:"Eastern Cape", durban:"Durban", subtropical:"Subtropical coast",
};

export function coastArt(site, key) {
  if (Object.hasOwn(beachScenes, key)) return key;
  switch (site.region || site.coast) {
    case "Atlantic": return "atlantic";
    case "False Bay": return "false-bay";
    case "Northern Cape":
    case "West Coast": return "west";
    case "Overberg": return "overberg";
    case "Garden Route": return "garden";
    case "Eastern Cape": return "eastern";
    case "KwaZulu-Natal": return site.district === "eThekwini" ? "durban" : "subtropical";
    case "KZN · Far North": return "subtropical";
    default: return "garden";
  }
}

export function lightAt(now, sun) {
  const rise = sun?.[0]?.slice(0, 16),
    set = sun?.[1]?.slice(0, 16);
  if (!rise || !set || rise >= set) return "unknown";
  return now >= rise && now < set ? "day" : "night";
}

// Fixed patterns stay in place when the card refreshes.
const starField = Array.from({ length: 45 }, (_, i) =>
  `<circle cx="${305 + i * 137 % 470}" cy="${6 + i * i * 19 % 53}" r="${i % 6 ? 0.7 : 1.4}"/>`
).join("");
const rain = Array.from({ length: 80 }, (_, i) =>
  `M${180 + i * 137 % 650} ${i * 53 % 298 - 36}l-4 11`
).join("");
const reflections = Array.from({ length: 42 }, (_, i) =>
  `M${260 + i * 71 % 245} ${159 + i * 53 % 32}h${2 + i % 7}`
).join("");

// The same SAST clock drives Today, widget, wall display and activity hour.
export function skyAt(now, sun, code) {
  if (code >= 95) return "storm";
  if (code === 45 || code === 48) return "fog";
  if (code >= 3) return "cloudy";
  if (lightAt(now, sun) === "unknown") return "unknown";
  const delta = (event) => Math.abs(Date.parse(now.slice(0,16)+"Z") - Date.parse(event.slice(0,16)+"Z"));
  if (delta(sun[0]) <= 45*60000) return "sunrise";
  if (delta(sun[1]) <= 45*60000) return "sunset";
  return "fair";
}

export function landscape(art) {
  return `<div class="landscape">${art.photo ? `<img alt="" src="${art.photo}">` : ""}</div>`;
}

export function panorama(art, now, sun, reading = {}) {
  const light = now ? lightAt(now, sun) : "illustration";
  const { weather_code:code, wind_speed_10m:wind } = reading;
  const sky = now ? skyAt(now, sun, code) : "fair";
  const golden = sky === "sunrise" || sky === "sunset";
  const waveLight = golden || sky === "storm" ? sky : light;
  const number = (n, fallback) => Number.isFinite(n) ? Math.max(0,n) : fallback;
  const surf = now && Number.isFinite(reading.swell_wave_height)
    ? `<bwza-surf data-swell="${number(reading.swell_wave_height,0)}" data-wind="${number(wind,0)}"
       data-period="${number(reading.swell_wave_period,11)}" data-light="${waveLight}"></bwza-surf>` : "";
  const wet = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
  const fog = code === 45 || code === 48;
  const cloudy = code >= 3 || light === "unknown";
  const stars = light === "night" && code != null && sky === "fair";
  const birds = light !== "night" && !wet && !fog && !golden;
  return `<div class="panorama" aria-hidden="true" data-art="${art.key}" data-light="${light}"
      data-sky="${sky}" style="--flight:${wind > 25 ? 13 : 21}s">
    <div class="coastFrame">
      ${landscape(art)}
      ${golden || wet || sky==="cloudy" ? '<div class="weatherSky"></div>' : ""}
      ${golden ? '<div class="sunDisc"></div><div class="sunPath"></div>' : ""}
      <svg viewBox="0 0 810 270" xmlns="http://www.w3.org/2000/svg">
        ${sky === "storm" ? `<g class="sheetBolt" stroke="#e6eaff" fill="none" stroke-linejoin="round">
          <path stroke-width="1.8" d="M645 10l-8 19 4 5-16 13 5 11-22 14 9-1-5 13 6 5-24 32"/>
          <path stroke-width=".8" d="M630 58l-16 4-8 11-10 1-15 16m31-6 13 1 10 13 16 9"/>
        </g>` : ""}
        ${stars ? `<g class="stars" fill="#fff">${starField}</g>
          <path fill="#fff6db" d="M581 16a15 15 0 1 0 15 22 17 17 0 0 1-15-22Z"/>` : ""}
        ${birds ? `<g class="gulls" fill="#092c46">
          <path d="M0 0q6-2 11 3 3-6 13-7-8 2-13 11Q7 2 0 0"/>
          <path transform="translate(31 -10) scale(.7)" d="M0 0q6-2 11 3 3-6 13-7-8 2-13 11Q7 2 0 0"/>
          <path transform="translate(-23 -5) scale(.55)" d="M0 0q6-2 11 3 3-6 13-7-8 2-13 11Q7 2 0 0"/>
        </g>` : ""}
        ${cloudy ? "" : `<path class="glint" d="${reflections}" stroke="#eaffff" stroke-width="1.2" stroke-linecap="round"/>`}
        ${wet ? `<path class="shower" stroke="#def5ff" opacity=".4" d="${rain}"/>` : ""}
      </svg>
    </div>
    ${surf}
  </div>`;
}
