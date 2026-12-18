// Local, decorative illustrations. Site groups share a silhouette, not a geographic view.
function headland(site) {
  if (!site.region && site.coast === "Atlantic")
    return `<g transform="translate(133 14) scale(.8 .91)">
<path fill="url(#rock)" d="M-176 166Q52 105 192 124L312 117l46 13 41-12 24-16 11-20 8 13 24 11 18-21 7-12 20 1 11-2 34 2 17-1 11 2 10 27 18 13 26 16 18 1 13-15 10-4 16-25 5 4 11 20 12 8 11 13 31-11 15 5 20 12 22 4v53H0Z"/>
<path fill="var(--shade)" d="m321 157 97-36 16-39-7 36 32 12 34-56-9 39 17 13 14-46-4 46 18 3 12-48 2 46 12-18 2-25 11 43 15-51 5 46 63 22 39-24 15-32-6 41 30 11 33-12 41 15v31H300Z"/>
</g>`;
  if (["West Coast", "Northern Cape"].includes(site.region))
    return `<path fill="url(#rock)" d="M320 157Q467 136 561 146T705 134Q761 121 821 127V160Z"/>
<path fill="var(--shade)" d="M623 158l69-14 18-7 24-2 19 4 18-5 42 3v26Z"/>
<g transform="translate(727 135)"><path fill="#e5e6cf" d="M-9 1l4-44H5L9 1Z"/><path fill="#b84542" d="M-7-20H7l1 11H-8Zm2-21H5l1 11H-6Z"/><path fill="var(--ink)" d="M-9-42h18v-4H-9Zm1-14 8-7 8 7Z"/><path fill="#ffdf98" d="M-5-55H5v9H-5Z"/><path d="M-6-50l-148-15L-6-47Z" fill="#fff7c9" opacity=".25"/></g>`;
  if (site.region === "KwaZulu-Natal" && site.district === "eThekwini")
    return `<path fill="url(#rock)" d="M440 156Q535 115 630 129L800 108V164H440Z"/>
<path fill="var(--shade)" d="M567 159v-18h13v-22h12v21h12v-7h16v-29h9v-4h5v41h11v-19h19v-9h17v22h12V84h6v-7h3v7h7v49h12v-15h5V95h11v31h16v-19h22v21h25v35Z"/>
<path d="M592 126V145M629 110V145M697 91V144M705 102V149M732 100V150M768 111V150" stroke="#ffc692" opacity=".7" stroke-width="3" stroke-dasharray="2 5"/>
<path d="M637 166H800m-156 1v8m24-8v8m24-8v8m24-8v8m24-8v8m24-8v8" stroke="var(--ink)" stroke-width="3" transform="translate(0 -18)"/>`;
  if (site.region === "Eastern Cape")
    return `<path fill="url(#rock)" d="M290 162Q510 98 549 123L592 116 659 136Q752 95 800 114V162Z"/><path fill="var(--ink)" fill-rule="evenodd" d="M586 162L625 127 651 126 670 95 701 91 725 111 771 110 800 87V162ZM671 151Q677 113 694 115T715 151Z"/><path fill="var(--shade)" d="M669 95L700 91 684 98 653 137 640 142Z"/>`;
  if (site.region === "Overberg")
    return `<path fill="url(#rock)" d="M325 165L510 103 570 121 634 75 678 115 735 79 800 104V165Z"/><path fill="var(--shade)" d="M634 75L585 132 573 121ZM735 79L702 129 685 126Z"/><path fill="var(--ink)" d="M435 165L584 135 611 134 664 149 740 118 800 122V165Z"/>`;
  const dunes = site.region?.startsWith("K");
  return `<path fill="url(#rock)" d="${dunes ? "M300 160Q440 115 601 139T800 95V165H300Z" : "M310 160L470 122 510 125 575 99 606 92 631 114 671 122 712 102 740 78 763 76 800 57V165H310Z"}"/>
<path fill="var(--shade)" d="M350 159Q480 125 536 132T625 144L672 135 713 131 755 115 773 116 800 107V164Z"/>
<path fill="var(--ink)" d="M666 161L706 147 721 148 730 135 776 124 800 127V165Z"/>`;
}

export function lightAt(now, sun) {
  const rise = sun?.[0]?.slice(0, 16),
    set = sun?.[1]?.slice(0, 16);
  if (!rise || !set || rise >= set) return "unknown";
  return now >= rise && now < set ? "day" : "night";
}

export function panorama(site, light, code, wind = 0) {
  const night = light === "night",
    clear = light !== "unknown" && code != null && code <= 2;
  const sky = night
    ? ["#071938", "#344576", "#ab7898"]
    : clear
      ? ["#1877af", "#5ec9de", "#ffe3ac"]
      : ["#34536e", "#8eaec3", "#e5dcd1"];
  const sea = night
    ? ["#285782", "#146279", "#071f3c"]
    : ["#2d8dac", "#26c3b4", "#065580"];
  const gradient = (id, cols) =>
    `<linearGradient id="${id}" x2="0" y2="1">${cols.map((c, i) => `<stop offset="${i / (cols.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const stars = Array.from(
    { length: 39 },
    (_, i) =>
      `<circle cx="${405 + ((i * 137) % 390)}" cy="${8 + ((i * i * 19) % 97)}" r="${i % 6 === 0 ? 1.5 : 0.76}"/>`,
  ).join("");
  return `<svg class="panorama" aria-hidden="true" viewBox="0 0 800 270" xmlns="http://www.w3.org/2000/svg">
  <defs>
    ${gradient("dusk", ["#664099", "#fc7779", "#ffd288"])}${gradient("sky", sky)}${gradient("ocean", sea)}${gradient("rock", night ? ["#52527a", "#182853"] : ["#508199", "#24516c"])}
    <radialGradient id="halo"><stop stop-color="#fff2b9" stop-opacity=".64"/><stop offset="1" stop-color="#ffefb5" stop-opacity="0"/></radialGradient>
    <pattern id="ripples" width="164" height="34" patternUnits="userSpaceOnUse"><path fill="none" stroke="#cdfbff" stroke-linecap="round" d="M4 5h16m10 0h8m40 9h52m12 0h6m-90 10h27m-61 6h19"/></pattern>
  </defs>
  <path d="M0 0H800V162H0Z" fill="url(#sky)"/><path d="M0 0H800V162H0Z" fill="url(#dusk)" style="opacity:calc(var(--twilight,0) * .7)"/>
  ${
    clear
      ? `<g fill="#eefbff">${night ? stars : ""}<circle cx="672" cy="63" r="104" fill="url(#halo)" opacity="${night ? 0.46 : 1}"/>
  ${night ? '<path d="M685 38a26 26 0 1 0 12 38 28 28 0 0 1-12-38Z"/>' : '<circle cx="672" cy="63" r="33" fill="#fff5c2"/>'}</g>`
      : ""
  }
  <g class="skyCloud" fill="#f1f9ff" opacity="${night ? 0.17 : 0.48}"><path d="M347 62q90-14 121-7l31-7 64 9 51 1-84 5ZM615 88l95-9 81 5-57 6ZM700 40q67-12 104-6v6Z"/>
  ${clear && code === 0 ? "" : '<path d="M422 47q50-27 88-17 20-16 59-6 46-2 74 17l49 6ZM549 76q43-18 70-13 35-16 83-6 26-15 65-7l45 16-60-1Z"/>'}</g>
  <path fill="var(--shade)" opacity=".38" d="M260 165l112-44 79-12 53 18 72-16 32-14 20 7 35 18 65-17 41-17 31-1v79Z"/>
  ${headland(site)}
  ${site.region === "Garden Route" ? `<g fill="var(--ink)">${Array.from({ length: 32 }, (_, i) => `<path transform="translate(${558 + i * 8} ${157 - Math.max(0, i - 10) * 0.95}) scale(${0.35 + (i % 5) * 0.11})" d="M-14 0L0-45 14 0Z"/>`).join("")}</g>` : ""}
  ${site.region === "KZN · Far North" ? '<path fill="var(--ink)" d="M750 157Q736 115 749 88Q721 92 711 116Q711 89 740 83Q727 70 704 77Q729 54 751 79Q766 51 791 61Q773 63 758 82Q790 75 798 102Q781 89 757 89Q780 108 765 126Q766 106 753 92Q745 123 762 158Z"/>' : ""}
  <path d="M0 160Q476 162 527 149L599 154 651 151 719 155 800 145V164H0Z" fill="var(--ink)"/>
  <path stroke="#ffda99" stroke-dasharray="1 5 2 7 1 3" stroke-width="2" d="M475 156 575 154 675 157 799 150M661 159H787" opacity="${night ? 1 : 0.55}"/>
  ${site.region?.startsWith("K")
    ? '<g stroke="var(--ink)" stroke-width="3"><path d="M692 158h108M696 158v15m19-15v15m19-15v15m19-15v15m19-15v15"/><path stroke-width="1.2" d="M692 154h108M696 154v4m19-4v4m19-4v4m19-4v4m19-4v4"/></g>'
    : `<g transform="translate(760 151)"><path fill="var(--ink)" d="M-17 1L-4-6 8-4 22 1Z"/><path fill="#ffe8cf" d="M-7 0l3-32h8l3 32Z"/><path fill="#ce5a4b" d="M-6-7l1-8H5l1 8ZM-5-22l1-8h8l1 8Z"/><path fill="var(--ink)" d="M-7-34H7v3H-7ZM-6-39L0-45 6-39Z"/><path fill="#ffe59a" d="M-4-39h8v5h-8Z"/>${night?'<path fill="#fff4bf" opacity=".16" d="M-5-36L-143-59v31Z"/>':""}</g>`}
  ${[45,48].includes(code)?'<path fill="#d6e4ed" opacity=".4" d="M0 108H800V162H0Z"/>':""}
  <path fill="url(#ocean)" d="M0 160H800V270H0Z"/>
  <path class="drift" fill="url(#ripples)" opacity=".24" d="M0 162H800V237H0Z"/>
  <path fill="${night ? "#accbff" : "#ffe7ad"}" opacity="${clear ? 0.78 : 0.27}" d="M638 161h69l-33 4 49 3-90 2 47 3-62 1 99 4-58 2 31 3-85 2 47 4 59 1-41 3-52-1 87 5-99 3 54-10-95-4 76-6-44-5 39-3Z"/>
  ${wind>15?`<g class="drift" fill="var(--foam)" opacity=".76">${Array.from({length:Math.min(36,Math.round(wind/1.7))},(_,i)=>`<path transform="translate(${349+i*173%447} ${166+i*29%35})" d="M-14 0l12-2 3-2 7 4 8 1Z"/>`).join("")}</g>`:""}
  <g class="boat" transform="translate(566 181)"><path fill="var(--ink)" d="M-19-3h36L12 1h-25Z"/><path fill="#fff5dc" d="M0-5v-32L-16-6ZM3-5V-28L13-6Z"/></g>
  <g class="glint" fill="none" stroke="var(--foam)" stroke-width="1.5" stroke-linecap="round">
    <path d="M375 188h44m18 0h6m85 26h85m-16 5h19m-160 15h55m7 0h15m148-39h55m8 0h14"/>
    </g><g fill="var(--foam)"><path class="crest" opacity=".65" d="M315 202Q450 174 592 201T805 183Q729 222 589 205Q452 180 315 202"/>
  <path fill="var(--surf)" d="M0 227Q348 179 496 211T800 211V270H0Z"/>
  <path d="M300 217Q373 189 501 210T800 205Q682 254 484 213T300 217"/>
  <path opacity=".45" d="M458 216Q610 253 770 225Q650 257 510 226Z"/>
  <path fill="var(--sand)" d="M427 270Q506 246 606 252T800 225V270Z"/>
  <path d="M414 270Q511 242 605 248T800 221V228Q738 259 602 254T420 270Z"/></g>
  ${night ? "" : '<path fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" d="M558 36q8-1 11 5 4-7 12-8M530 49q6-1 9 4 3-5 8-5M731 69q5-1 7 3 3-5 8-4"/>'}
${(code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95 ? `<g class="shower" stroke="#d7f7ff" stroke-width="1.3" opacity=".42">${Array.from({ length: 65 }, (_, i) => `<path d="M${340 + ((i * 137) % 480)} ${((i * 53) % 173) - 24}l-4 10"/>`).join("")}</g>` : ""} </svg>`;
}
