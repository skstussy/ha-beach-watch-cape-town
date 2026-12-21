"""Run python -m tools.activity_preview for an offline thirteen-activity tour."""

from tools.preview import ROOT, demo, render, with_hd

BEACHES = [
    "big-bay",
    "muizenberg-surfers-corner",
    "kzn-umhlanga",
    "za-langebaan",
    "za-sodwana",
    "gr-herolds",
    "za-hobie",
    "gr-wilderness",
    "camps-bay-central",
    "gr-santos",
    "clifton-fourth-beach",
    "kzn-north",
    "za-grotto",
]

TOUR = """
<style>
body{max-width:1180px;padding:0 2vw 50px;color:#eaf8fa;background:radial-gradient(ellipse at 60% -30%,#11425a,#041523 75%) fixed}
aside{display:none}
#tour{padding:20px 0 10px}
#backTour{position:fixed;right:16px;bottom:12px;z-index:2;box-shadow:0 2px 10px #0005}
#tour #backTour{background:#08566b;color:white}
#examples{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:16px}
#tour #recommend,#tour #changeForecast{border-color:#72dec9;color:#a2ffec}
#examples span{font-size:13px;color:#abc9d6}
#tour h1{display:flex;align-items:center;gap:16px;margin:0 0 18px;font:600 18px system-ui;letter-spacing:-.5px}
#tour h1 small{margin-left:auto;color:#83d8d0;font:600 11px system-ui;letter-spacing:1.7px;text-transform:uppercase}
#tour button,#tour select{font:600 14px system-ui;cursor:pointer;border:1px solid #35566a;background:#0a2335;color:#deeff7;border-radius:999px;padding:10px 16px}
#tour button:hover{border-color:#94efde}
#tour button[aria-pressed=true],#tour #play{background:#85efda;color:#032d32;border-color:transparent}
#tour nav,#options,#modes{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
#options{margin:18px 0}
#options select{max-width:100%}
#tour #play{margin-left:auto}
#modes{padding:12px 0}
#tour p{color:#abc9d6;font-size:13px;margin:4px 0}
#tour [hidden]{display:none}
#tour .frame{border:1px solid #456178;border-radius:21px;overflow:hidden;background:#082336}
#caption{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:20px 25px}
#caption strong{display:block;font:normal clamp(24px,3vw,40px) Georgia,serif}
#caption small{display:block;font:500 14px system-ui;margin-top:6px;color:#a9d5df}
#step{color:#7ee3cf;font-size:17px}
#tour input{flex:1;accent-color:#6ce4ce;width:100px}
#cards{display:grid;grid-template-columns:1fr 1fr;gap:16px}
#cards[hidden]{display:none}
#cards h2{font-size:14px}
.frame:fullscreen{display:flex;justify-content:center;flex-direction:column}
@media(max-width:630px){#cards{grid-template-columns:1fr}#tour button,#tour select{padding:8px 11px;font-size:12px}#tour h1{font-size:15px}#tour h1 small{font-size:10px;letter-spacing:0}#tour nav{flex-wrap:nowrap;overflow:auto;padding-bottom:8px}#tour nav button{flex:none}#caption{padding:12px}#caption small{font-size:12px}#step{font-size:13px}#options{margin:10px 0}}
</style>
<section id="tour">
<h1>Beach Watch ZA <small>2.0.0 &nbsp; / &nbsp; Local preview</small></h1>
<div id="examples"><button id="recommend">Where should I go? ↓</button>
<button id="familyExample">Family weekend ↓</button><button id="changeForecast">Simulate storm at top pick ↓</button>
<span>Sample forecasts · No live conditions</span></div>
<button id="backTour" hidden>↑ Animation tour</button><nav aria-label="Activities"></nav>
<div id="options"><button id="prev" aria-label="Previous activity">←</button><button id="next" aria-label="Next activity">→</button>
<select id="place" aria-label="Beach"></select>
<select id="sky" aria-label="Scene"><option>Featured</option><option>Sunrise</option><option>Daylight</option><option>Sunset</option><option>Rain</option><option>Mist</option><option>Storm</option><option>Night</option></select>
<button id="cycle">Day cycle</button><select id="wildlife" aria-label="Season"><option>Dolphins</option><option>Whale season</option></select>
<button id="play">▶ Play all 13</button></div>
<div class="frame"><div id="view"></div><div id="caption"><div><strong></strong><small></small></div><span id="step"></span></div></div>
<div id="modes"><span id="time"></span><input aria-label="Hour" type="range" min="0" max="23" id="hour">
<button id="expand">Full screen</button><button id="dashboard">Open planner ↓</button><button id="widgets">Four cards ↓</button></div>
<p>Choose Day cycle to watch sunrise through night. Whale season illustrates June–November. Wildlife and forecasts are fictional.</p>
<div id="cards" hidden></div></section>
"""
SCRIPT = """
const byId=id=>document.getElementById(id), ids=Object.keys(sports);
const view=byId("view").attachShadow({mode:"open"});
view.append(card.shadowRoot.querySelector("style").cloneNode(true));
const stage=document.createElement("ha-card");
stage.style.cssText="border:none;border-radius:0";
view.append(stage);
const beach=byId("place"),sky=byId("sky"),hour=byId("hour");
const hours=[19,6,12,10,11,16,9,14,17,11,19,7,15];
let index=0,timer,cycleTimer;
const nav=document.querySelector("#tour nav");
const buttons=ids.map((id,i)=>{
 const b=document.createElement("button");b.textContent=sports[id];
 b.onclick=()=>{stopTour();chooseScene(i)};nav.append(b);return b;
});
mock.selected.forEach(k=>beach.add(new Option(mock.sites[k].name,k)));
function updateScene(){
 const k=beach.value,h=+hour.value,id=ids[index],plan=card.personalPlan(k,id,mock.now.slice(0,10));
 const r={...plan.hours[h],weather_code:({Rain:63,Mist:45,Storm:95})[sky.value]||0};
 stage.classList.toggle("still",!!card.el.classList.contains("still"));
 stage.dataset.motion=card.el.dataset.motion;
 const old=stage.querySelector(".panorama");
 stage.innerHTML=card.activityScene(plan,r,id,byId("wildlife").selectedIndex===1);
 card.fadeScene(stage.querySelector(".actionStage"),old,cycleTimer?1750:720);
 const stamp=String(h).padStart(2,"0")+":00 SAST";
 byId("time").textContent=stamp;
 byId("step").textContent=String(index+1).padStart(2,"0")+" / 13";
 document.querySelector("#caption strong").textContent=sports[id];
 document.querySelector("#caption small").textContent=mock.sites[k].name+"   ·   "+stamp+"   ·   "+card.activityMetric(id,r);
 if(!card.hidden&&card.tab==="activities"&&!cycleTimer&&!timer)openPlanner(false);
}
function chooseScene(i){
 index=(i+ids.length)%ids.length;
 beach.selectedIndex=index;
 sky.selectedIndex=0;
 hour.value=hours[index];
 buttons.forEach((b,j)=>b.setAttribute("aria-pressed",j===index));
 if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=buttons[index].offsetLeft-nav.offsetLeft;
 updateScene();
}
byId("wildlife").onchange=()=>{stopTour();updateScene()};
byId("cycle").onclick=()=>{
 if(cycleTimer)return stopTour();
 stopTour();let sequence=0;
 byId("cycle").textContent="Ⅱ Pause day";
 const step=()=>{
   if(document.hidden)return;
   const [weather,h]=[["Sunrise",6],["Daylight",13],["Sunset",19],["Night",22]][sequence++%4];
   sky.value=weather;hour.value=h;updateScene();
 };
 cycleTimer=setInterval(step,4000);step();
};
function stopTour(){clearInterval(cycleTimer);cycleTimer=null;byId("cycle").textContent="Day cycle";clearInterval(timer);timer=null;byId("play").textContent="▶ Play all 13"}
byId("play").onclick=()=>{
 if(timer)return stopTour();
 chooseScene(0);byId("play").textContent="Ⅱ Pause";
 timer=setInterval(()=>{if(!document.hidden){if(index===12)stopTour();else chooseScene(index+1)}},6200);
};
byId("prev").onclick=()=>{stopTour();chooseScene(index-1)};
byId("next").onclick=()=>{stopTour();chooseScene(index+1)};
beach.onchange=()=>{stopTour();updateScene()};
sky.onchange=()=>{
 stopTour();hour.value=({Sunrise:6,Daylight:13,Sunset:19,Night:22})[sky.value]??(sky.value==="Featured"?hours[index]:14);updateScene();
};
hour.oninput=()=>{stopTour();sky.selectedIndex=0;updateScene()};
byId("expand").onclick=()=>document.querySelector(".frame").requestFullscreen();
function openPlanner(scroll){
 card.hidden=false;card.style.display="block";card.tab="activities";card.slug=beach.value;
 card.sessionSelection=card.tripStart=null;card.chosenHour=+hour.value;card.activeSport=ids[index];card.outing=0;card.dialog=null;
 card.draw();if(scroll)card.scrollIntoView();
}
byId("backTour").onclick=()=>{window.scrollTo(0,0)};
window.addEventListener("scroll",()=>byId("backTour").hidden=window.scrollY<500);
function showPicks(family){
 stopTour();card.hidden=false;card.style.display="block";card.dialog=null;
 card.weekendFamily=family;card.click("compare:you");
}
byId("recommend").onclick=()=>showPicks(false);
byId("familyExample").onclick=()=>showPicks(true);
let original;
byId("changeForecast").onclick=()=>{
 if(original){
   mock.air=original;original=null;card.lastPick=null;
   byId("changeForecast").textContent="Simulate storm at top pick ↓";
 }else{
   card.weekendFamily=false;card.onlySaved=false;
   const first=card.suggestions().picks[0];
   if(first){
     original=mock.air;mock.air=structuredClone(original);
     for(const [stamp,h] of Object.entries(mock.air[first.k].hours))
       if(stamp.startsWith(first.day))h.weather_code=95;
     byId("changeForecast").textContent="Restore forecast ↓";
   }
 }
 card.data.air=mock.air;showPicks(false);
};
byId("dashboard").onclick=()=>{stopTour();openPlanner(true)};
byId("widgets").onclick=()=>{
 stopTour();const box=byId("cards");box.hidden=!box.hidden;
 if(!box.childElementCount)for(const spec of window.customCards.slice(-4)){
   const slot=document.createElement("div"),title=document.createElement("h2"),widget=document.createElement(spec.type);
   title.textContent=spec.name;slot.append(title,widget);box.append(slot);
   widget.setConfig({start:beach.value,activity:ids[index]});widget.hass=card.h;
 }
 if(!box.hidden)box.scrollIntoView();
};
card.hidden=true;card.style.display="none";
function startTour(){if(!card.data)return requestAnimationFrame(startTour);card.look.interests=["kite","surf","swim"];chooseScene(0)}
startTour();
"""


def tour_data():
    beaches = BEACHES + ["melkbosstrand", "fish-hoek-beach"]
    data = demo(favourites=beaches)
    travel = dict(
        zip(
            [beaches[i] for i in (0, 1, 3, 8, 10, 13, 14)],
            [26, 33, 98, 18, 22, 40, 38],
            strict=True,
        )
    )
    data["book"] = {
        "choices": {k: {"travel": t} for k, t in travel.items()},
        "saved_beaches": beaches[:3],
    }
    for k in beaches:
        for day, sun in data["air"][k]["sun"].items():
            sun[1] = day + "T19:24"
    return data


def preview():
    data = tour_data()
    html = render(data).replace("<aside>", TOUR + "<aside>")
    html = html.replace("</script></html>", SCRIPT + "</script></html>")
    return with_hd(html, data["selected"])


if __name__ == "__main__":
    dest = ROOT / "dist" / "Beach-Watch-ZA-2.0.0-Activities.html"
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(preview(), encoding="utf8")
    print(dest, dest.stat().st_size)
