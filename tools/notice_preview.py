"""Offline comparison of the City alert matching rules using fictional data."""

import json
from datetime import datetime

from custom_components.ha_beach_watch_cape_town.model import current, notices
from tools.preview import ROOT, demo, render, with_hd


def preview():
    data = demo(favourites=["big-bay", "strand-lifesaving-club", "camps-bay-central", "tableview"])
    page = (
        '<span class="alerts-page__count">1</span><article class="alert-card">'
        '<h3 class="alert-card__title">Example advisory near Strand</h3>'
        '<a href="/strand-pipe-surfing/"></a></article>'
    )
    local = notices(page, data["sites"])
    alerts = [
        [{"title": "Example advisory near Strand", "sites": []}],
        local,
        local + data["alerts"],
        notices(page.replace("</article>", '<a href="/unlisted/"></a></article>'), data["sites"]),
    ]
    cases = []
    for group in alerts:
        data["alerts"] = group
        snap = {
            key: current(data, key, datetime.fromisoformat(data["now"])) for key in data["selected"]
        }
        cases.append(dict(alerts=group, snap=snap))
    data.update(cases[1])
    banner = """
<style>
body{max-width:920px;padding:0 16px 34px;color:#daeaf0;font-size:15px}
header{margin:32px 8px 20px}strong{color:#62e5cb;font-size:12px;letter-spacing:.12em}
h1{font-size:clamp(23px,4vw,35px);margin:8px 0 16px;line-height:1.14}
nav{display:flex;gap:8px;flex-wrap:wrap}nav button{padding:9px 14px;background:#143448;color:#fff;
border-radius:22px;border:1px solid #39617a;cursor:pointer;font:600 14px system-ui}
nav button[aria-pressed=true]{background:#65e6d2;border-color:#65e6d2;color:#002738}
p{line-height:1.5;max-width:78ch}footer{color:#a2baca;margin:16px 8px;font-size:13px}
beach-watch-za-compare{display:block}
</style>
<header><strong>BEACH WATCH ZA &nbsp; / &nbsp; 2.1.1 PREVIEW</strong>
<h1>Where does the City notice apply?</h1>
<nav aria-label="Sample notices">
<button>Before · 2.1.0</button><button aria-pressed="true">Strand only · 2.1.1</button>
<button>Two notices</button><button>Unknown location</button>
</nav>
<p id="explain" aria-live="polite"></p></header>
<beach-watch-za-compare></beach-watch-za-compare>
<footer>Fictional notices and forecasts · Activity scores measure preference fit only. Select a beach to explore its guide.</footer>
"""
    js = """
const scenarios=SCENARIOS;
const explanation=[
  "The old matcher lost the Strand Pipe Surfing link. One unmapped notice withheld scores across Cape Town.",
  "Strand Pipe Surfing is part of Strand Beach. Its notice pauses scoring there. Big Bay and Camps Bay keep their own forecasts.",
  "The Strand notice and a separate Tableview notice each apply locally. Big Bay still shows its forecast.",
  "One notice links to Strand and an unknown location. Cape Town scores stay on hold until the location is resolved."
];
const controls=[...document.querySelectorAll('nav button')];
function explain(i){
  document.querySelector('#explain').textContent=explanation[i];
  controls.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
}
explain(1);
controls.forEach((b,i)=>b.onclick=()=>{
  if(!card.data)return;
  Object.assign(mock,scenarios[i]);
  Object.assign(card.data,scenarios[i]);
  card.compareKeys=['big-bay','strand-lifesaving-club',i===2?'tableview':'camps-bay-central'];
  card.expanded=false;
  card.dialog=null;
  card.draw();
  explain(i);
});
"""
    html = with_hd(render(data), data["selected"])
    html = html[: html.index("<aside>")] + banner + html[html.index("</aside>") + len("</aside>") :]
    html = html.replace("<beach-watch-cape-town></beach-watch-cape-town>", "", 1)
    return (
        html.replace(
            'document.querySelector("beach-watch-cape-town")',
            'document.querySelector("beach-watch-za-compare")',
        )
        .replace(
            'tab:"activities",start:"big-bay",activity:"kite"', 'start:"big-bay",activity:"run"'
        )
        .replace(
            "</script></html>",
            js.replace("SCENARIOS", json.dumps(cases).replace("<", "\\u003c")) + "</script></html>",
        )
    )


if __name__ == "__main__":
    target = ROOT / "dist" / "Beach-Watch-ZA-2.1.1-Notices.html"
    target.parent.mkdir(exist_ok=True)
    target.write_text(preview(), encoding="utf8")
    print(target)
