"""Build the offline concierge and living beach preview from the shipped cards."""

from tools.activity_preview import tour_data
from tools.preview import ROOT, render, with_hd

LAYOUT = """
<style>
body{max-width:1160px;padding:0 3vw 60px;color:#ecf9fa;background:radial-gradient(ellipse at 40% -10%,#12394c,#041623 68%) fixed}
aside,[hidden]{display:none!important}
header,.rail,.label,nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{padding:22px 0 17px;gap:12px}
header b{font:650 21px system-ui;letter-spacing:-.7px}
header svg{width:36px;height:36px}
header small{margin-left:auto;color:#a4c3d2;letter-spacing:.8px}
nav{margin-left:24px}
button,select{border:1px solid #315061;border-radius:22px;font:550 13px system-ui;background:#0c2639;color:#f2ffff;padding:10px 16px;cursor:pointer}
button:hover,select:hover{border-color:#7ce1d5}
button[aria-pressed=true],#openPlanner{background:#8de9d7;color:#032b33;border-color:transparent}
.rail{margin:12px 0 18px}
#sceneControls select{max-width:230px}
#sceneControls #full{margin-left:auto}
#skyOptions{display:flex;gap:6px;flex-wrap:wrap}
#skyOptions button{padding:9px 13px}
#screen{overflow:hidden;border-radius:22px}
#screen:fullscreen{display:flex;align-items:center;background:#03121d}
#living,#compact{display:block;width:100%}
.label{color:#8bd9d1;letter-spacing:1.9px;font-weight:650;text-transform:uppercase;font-size:11px}
.label:before{content:"";height:2px;width:22px;background:#8bd9d1}
#lower{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:4vw;align-items:start;margin-top:26px}
#intro{padding:10px 2px}
#intro h1{font:normal clamp(28px,3.3vw,44px) Georgia,serif;letter-spacing:-1px;line-height:1.07;margin:11px 0}
#summary{font-size:16px;line-height:1.55;color:#d1e5ee;margin:10px 0 17px}
#reasons,#help{color:#a6c3d2;font-size:13px;line-height:1.5}
#reasons{border-left:2px solid #f3b678;padding-left:12px;color:#fbd296}
#example{display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin:14px 0}
#example label{display:flex;align-items:center;gap:7px;color:#c3dce6}
#example select{padding:7px 10px}
#example input{width:17px;height:17px;accent-color:#8de9d7}
#lower:has(#compact.expanded){grid-template-columns:1fr}
#lower:has(#compact.expanded) #intro{display:none}
#livingTitle{display:none}
#stage[data-view=living] #lower,#stage[data-view=card] #screen,#stage[data-view=card] #sceneControls{display:none}
#stage[data-view=living] #livingTitle{display:block}
#stage[data-view=card] #lower{margin-top:15px}
#scenario{background:#482c2b;color:#ffdbb6;border-color:#72493f}
#scenario[aria-pressed=true]{background:#ffcb9d;color:#281915}
#closeCompact{margin:14px 0}
#help{margin-bottom:0}
#cardShelf{display:none;margin-top:20px;gap:30px;grid-template-columns:1fr 1fr}
#stage[data-view=card] #cardShelf{display:grid}
#cardShelf:has(.expanded){grid-template-columns:1fr}
@media(max-width:720px){#stage[data-view=card] #cardShelf{grid-template-columns:1fr}}
@media(min-width:801px){header small{width:100%;text-align:right}header nav{margin-left:auto}}
body>header{gap:8px}
body>header nav{gap:5px}
body>header nav button{padding:9px 12px}
#stage[data-view=card] #lower{grid-template-columns:1fr 1fr;gap:30px}
@media(max-width:720px){#stage[data-view=card] #lower{grid-template-columns:1fr}}
@media(min-width:721px){
 #stage[data-view=card]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;margin-top:22px}
 #stage[data-view=card] #lower{display:contents}
 #stage[data-view=card] #compact{grid-column:1;grid-row:1;align-self:center}
 #stage[data-view=card] #cardShelf{grid-column:2;grid-row:1;display:grid;grid-template-columns:minmax(0,1fr);gap:18px;margin:0}
 #stage[data-view=card] #intro{grid-column:1/-1;grid-row:2}
 #stage[data-view=card]:has(.expanded){display:block}
 #stage[data-view=card]:has(#compact.expanded) #cardShelf{display:none}
 #stage[data-view=card]:has(#cardShelf .expanded) :is(#compact,#intro,#cardShelf>div:not(:has(.expanded))){display:none}
}
#cardShelf p{margin:0 0 8px}
#stage[data-view=card] #intro h1{font-size:24px}
@media(max-width:720px){
 #stage[data-view=card] #lower{display:contents}
 #stage[data-view=card]{display:flex;flex-direction:column;gap:16px}
 #stage[data-view=card] #intro{order:3}
 #cardShelf{margin-top:0;gap:16px}
}
@media(max-width:800px){
 #lower{grid-template-columns:1fr;gap:10px}
 nav{margin:0;order:3;width:100%;gap:5px}
 nav button{padding:8px 6px;flex:auto}
 header small{letter-spacing:0;font-size:10px}
 header{padding:14px 0 4px}
 header b{font-size:17px}
 button,select,#skyOptions button{padding:8px 11px;font-size:12px}
 #skyOptions{order:3;gap:4px;width:100%;display:grid;grid-template-columns:repeat(3,1fr)}
 #sceneControls{display:grid;grid-template-columns:minmax(0,1fr) auto auto}
 #sceneControls select{width:100%;max-width:100%;min-width:0}
 #sceneControls button{padding:8px}
 #skyOptions{grid-column:1/-1}
 #lower{gap:0}
 #sceneControls select{max-width:45vw}
 #intro{padding:0}
}
#showcase{display:grid;grid-template-columns:1.25fr 1fr;gap:18px;align-items:start}
#showcase>:first-child,#showcase>.rail,#showcase:has(.expanded)>*{grid-column:1/-1}
#showcase:has(.expanded)>:not(.expanded){display:none}
#showcase .label{margin:5px 0 12px}
#showcase>.rail{margin:0}
header nav{margin-left:0}
#weatherChips>.label{margin:0 9px 0 0}
@media(max-width:720px){#showcase{grid-template-columns:1fr}header{gap:7px}nav button{padding:7px 10px}}
#four{display:grid;gap:22px;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start}
#four .label{margin:0 0 10px}
#four:has(.expanded){display:block}
#four:has(.expanded)>:not(.expanded){display:none}
@media(max-width:760px){#four{grid-template-columns:1fr}}
body>header>nav{order:3;margin:0;gap:5px;display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;max-width:100%;padding-bottom:4px}
body>header>nav button{white-space:nowrap;flex-shrink:0}
body>header>nav button{font-size:12px;padding:8px 8px}
body>header small{width:auto}
body>header>nav [data-mode=overview],body>header>nav [data-mode=timeline],body>header>nav [data-mode=browser],body>header>nav [data-mode=card]{order:1}
</style>
<header>
<svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#112d40"/>
<path d="M4 19a16 16 0 0 1 32 0Q27 11 19 18T4 19" fill="#ffbd79"/>
<path d="M3 21Q9 28 19 21T37 21M7 28Q12 34 22 28T35 27" stroke="#74e7d5" stroke-width="3"/></svg>
<b>Beach Watch ZA</b>
<nav><button data-mode="desktop">Desktop</button><button data-mode="mobile">Mobile</button><button data-mode="weather">Weather map</button><button data-mode="week">Beach Week</button><button data-mode="new">Cinema</button><button data-mode="four">Three new cards</button><button data-mode="finder">Beach Finder</button><button data-mode="overview">Overview</button><button data-mode="living">Living beach</button>
<button data-mode="browser">Beach browser</button><button data-mode="timeline">Timeline</button><button data-mode="card">Cards</button><button data-mode="planner">Concierge</button><button data-mode="activities">Activities</button></nav>
<small>2.5.0 &nbsp;·&nbsp; Offline preview &nbsp;·&nbsp; Sample data</small>
</header>
<section id="four" hidden></section>
<section id="showcase" hidden>
<div><p class="label">Beach Cinema</p><beach-watch-za-cinema id="movie"></beach-watch-za-cinema></div>
<div class="rail" id="weatherChips"><span class="label">Jump to</span></div>
<div><p class="label">Beach Finder</p><beach-watch-za-finder id="quickFind"></beach-watch-za-finder></div>
<div><p class="label">Beach Day</p><beach-watch-za-day id="dayTrip"></beach-watch-za-day></div>
</section>
<section id="stage" data-view="overview">
<div class="rail" id="sceneControls"><select id="place" aria-label="Living beach"></select>
<div id="skyOptions"></div><button id="cycle">▶ Day cycle</button><button id="full">Full screen</button></div>
<div id="screen"><beach-watch-za-living id="living"></beach-watch-za-living></div>
<div id="livingTitle"><p>Choose a beach and a time of day, or play the cycle. Tap the panorama to open the dashboard.</p></div>
<section id="lower"><div id="intro"><div class="label">Personal beach concierge</div>
<h1 id="headline"></h1><div id="summary"></div><p id="reasons" hidden></p>
<div id="example"><label>Get ready
<select id="prep" aria-label="Preparation minutes"><option value="0">No extra time</option>
<option value="15" selected>15 min</option><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option></select></label>
<label><input type="checkbox" id="journal"> Use sample journal ratings</label>
<label>Planner clock <select id="planningTime" aria-label="Planner time"><option>09:30</option><option>15:10</option><option>15:19</option><option>21:00</option></select></label></div>
<div class="rail"><button id="openPlanner">Open planner →</button>
<button id="weekend">Weekend</button><button id="scenario">Storm at top pick</button></div>
<p id="help">The clock scene and trip forecast are independent examples. Change the sample forecast to try Plan B. All times are SAST.</p>
</div><beach-watch-za-concierge id="compact"></beach-watch-za-concierge></section>
<section id="cardShelf"><div><p class="label">Beach Outlook</p><beach-watch-za-outlook id="outlook"></beach-watch-za-outlook></div><div><p class="label">Living Beach</p><beach-watch-za-living id="miniLiving"></beach-watch-za-living></div></section>
<button hidden id="closeCompact">Back to cards</button>
</section>
<div id="plannerRail" class="rail" hidden><button id="resetPlanner">Today</button>
<button id="weekPlan">Compare weekend</button><button id="familyPlan">Family weekend</button>
<button id="change">Storm at top pick</button></div>
"""

SCRIPT = """
const el=id=>document.getElementById(id),living=el("living"),compact=el("compact");
const ocean=structuredClone(mock),original=structuredClone(mock.air);
const skies={Sunrise:[6,0],Daylight:[13,1],Sunset:[19,0],Night:[22,0],Mist:[9,45],Storm:[15,95]};
let timer,storm=null,sky="Sunset";
for(const k of mock.selected)el("place").add(new Option(mock.sites[k].name,k));
for(const name of Object.keys(skies)){
 const b=document.createElement("button");b.textContent=name;
 b.onclick=()=>{stop();scene(name)};el("skyOptions").append(b);
}
function scene(name){
 const [h,code]=skies[name],k=el("place").value;
 sky=name;ocean.now=mock.now.slice(0,10)+"T"+String(h).padStart(2,"0")+":00:00+02:00";
 const t=ocean.now.slice(0,16);
 const storm=code===95;
 Object.assign(ocean.air[k].hours[t],original[k].hours[t],{weather_code:code,cloud_cover:storm?100:code===1?54:16});
 if(storm)Object.assign(ocean.air[k].hours[t],{wind_speed_10m:61,wind_gusts_10m:84});
 ocean.marine[k].hours[t].swell_wave_height=storm?4.1:mock.marine[k].hours[t].swell_wave_height;
 Object.assign(ocean.snap[k],ocean.air[k].hours[t],ocean.marine[k].hours[t]);
 living.expanded=false;living.slug=k;living.draw();
 [...el("skyOptions").children].forEach(b=>b.setAttribute("aria-pressed",b.textContent===name));
}
function stop(){clearInterval(timer);timer=null;el("cycle").textContent="▶ Day cycle"}
el("cycle").onclick=()=>{
 if(timer)return stop();
 let i=0;const step=()=>{if(!document.hidden)scene(["Sunrise","Daylight","Sunset","Night"][i++%4])};
 step();timer=setInterval(step,5700);el("cycle").textContent="Ⅱ Pause";
};
el("place").onchange=()=>{stop();scene(sky)};
el("full").onclick=()=>el("screen").requestFullscreen();
function sync(){
 const pick=compact.shortlist?.[0],notice=compact.pickNotice;
 el("headline").textContent=pick?pick.plan.site.name+" · "+sports[pick.sport]:"No matching time today";
 el("summary").innerHTML=pick?compact.briefText(pick):"Choose another activity or try the weekend.";
 el("reasons").textContent=notice||"";el("reasons").hidden=!notice;
 el("journal").checked=!!compact.look.useJournal;el("prep").value=compact.prepMinutes;
 for(const id of ["scenario","change"]){
   el(id).textContent=storm?"Restore forecast":"Storm at top pick";
   el(id).setAttribute("aria-pressed",!!storm);
 }
}
function resetShortlist(c){
 c.onlySaved=false;c.weekendFamily=false;c.weekendPair=false;c.expanded=false;
}
function update(){
 resetShortlist(compact);compact.draw();sync();
 for(const c of [el("outlook"),el("miniLiving")]){
   if(!c.data)continue;
   Object.assign(c.look,compact.look);resetShortlist(c);c.draw();
 }
}
function switchMode(mode,period="today"){
 stop();card.clearCinema();card.clearHorizon();el("movie").stopDay();el("movie").stopAudio();
 const dashboard=["desktop","mobile","weather","week"].includes(mode);
 el("four").hidden=mode!=="four";
 for(const c of newCards){c.stopWeather();if(mode==="four"){c.expanded=false;c.draw()}}
 card.style.maxWidth=mode==="mobile"?"390px":"100%";card.style.margin="0 auto";
 const planner=mode==="planner",activities=["activities","browser","timeline","finder"].includes(mode);
 el("showcase").hidden=mode!=="new";
 if(mode==="new"){
   for(const id of ["movie","quickFind","dayTrip"]){const c=el(id);c.expanded=false;c.dialog=null;c.draw()}
 }
 el("stage").hidden=dashboard||mode==="four"||planner||activities||mode==="new";el("stage").dataset.view=mode;
 card.style.display=dashboard||planner||activities?"block":"none";el("plannerRail").hidden=!planner;
 document.querySelectorAll("nav [data-mode]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mode===mode));
 if(dashboard){
   Object.assign(card,{slug:"big-bay",expanded:true,dialog:null,forYou:false,activeSport:"kite",hPeriod:"today"});
   card.click("tab:"+({weather:"weatherMap",week:"week"}[mode]||"coast"));
 }else if(activities){
   card.dialog=null;card.forYou=false;card.expanded=true;card.tab="activities";card.browse.sport="";
   if(mode==="browser")Object.assign(card.browse,{side:false,group:"all",province:"",term:""});
   card.choose(mode==="activities"?"tableview":"big-bay");
   if(mode==="finder"){card.click("openFinder");card.click("findNow")}
   if(mode==="browser")card.click("dialog:browser");
   if(mode==="timeline"){card.activeSport="kite";card.chosenHour=16;card.draw()}
 }else if(planner){
   Object.assign(card.look,compact.look);card.dialog=null;card.weekendFamily=period==="family";
   card.weekendPair=period==="weekend";card.click("compare:you");
 }else{
   if(card.forYou)Object.assign(compact.look,card.look);card.forYou=false;
   if(living.expanded)scene(sky);
   update();
 }
 window.scrollTo(0,0);
}
function changeForecast(){
 if(storm){mock.air=structuredClone(original);storm=null;compact.lastPick=card.lastPick=null}
 else{
   const owner=el("stage").hidden?card:compact;
   const p=owner.shortlist?.[0];if(!p)return;
   storm=p.k;
   for(const [stamp,r] of Object.entries(mock.air[storm].hours))if(stamp.startsWith(p.day))r.weather_code=95;
 }
 if(el("stage").hidden){card.click("compare:you");sync();window.scrollTo(0,0)}else update();
}
el("scenario").onclick=el("change").onclick=changeForecast;
el("planningTime").onchange=()=>{
 mock.now=mock.now.slice(0,11)+el("planningTime").value+":00+02:00";
 compact.lastPick=card.lastPick=null;update();
};
el("prep").onchange=()=>{compact.look.prepare=+el("prep").value;update()};
el("journal").onchange=()=>{compact.look.useJournal=el("journal").checked;update()};
el("openPlanner").onclick=()=>switchMode("planner");
el("weekend").onclick=()=>switchMode("planner","weekend");
for(const [id,mode] of [["resetPlanner","today"],["weekPlan","weekend"],["familyPlan","family"]])
 el(id).onclick=()=>{card.weekendPair=mode==="weekend";card.weekendFamily=mode==="family";card.click("compare:you");window.scrollTo(0,0)};
document.querySelectorAll("nav [data-mode]").forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
new MutationObserver(()=>{
 compact.classList.toggle("expanded",compact.expanded);
 el("closeCompact").hidden=!compact.expanded&&!living.expanded;
}).observe(compact.el,{childList:true});
new MutationObserver(()=>{
 if(living.expanded)stop();
 el("closeCompact").hidden=!compact.expanded&&!living.expanded;
}).observe(living.el,{childList:true});
el("closeCompact").onclick=()=>{scene(sky);update();window.scrollTo(0,0)};
card.style.display="none";
living.setConfig({start:"big-bay"});living.hass={...card.h,callWS:async()=>ocean};
compact.setConfig({activity:"kite",preparation:15});compact.hass=card.h;
el("outlook").setConfig({activity:"kite",preparation:15});el("outlook").hass=card.h;
el("miniLiving").setConfig({start:"kzn-umhlanga"});el("miniLiving").hass={...card.h,callWS:async()=>ocean};
for(const c of [el("outlook"),el("miniLiving")])new MutationObserver(()=>c.classList.toggle("expanded",c.expanded)).observe(c.el,{childList:true});
const movie=el("movie"),sample=structuredClone(mock),dayDemo=structuredClone(mock);
for(const k of sample.selected){
 const day=sample.now.slice(0,10);
 for(let h=0;h<24;h++){
   const stamp=day+"T"+String(h).padStart(2,"0")+":00",r=sample.air[k].hours[stamp];
   const code=h===15?95:h===14||h===16?63:h===13?3:0;
   Object.assign(r,{weather_code:code,cloud_cover:code>=3?98:12});
   if(code>=51){r.wind_speed_10m=code===95?57:38;sample.marine[k].hours[stamp].swell_wave_height=code===95?3.8:2.1}
 }
}
movie.setConfig({start:"big-bay"});movie.hass={...card.h,callWS:async()=>sample};
el("quickFind").setConfig({activity:"kite"});el("quickFind").hass={...card.h,callWS:async()=>structuredClone(mock)};
el("dayTrip").setConfig({activity:"kite"});el("dayTrip").hass={...card.h,callWS:async()=>dayDemo};
for(const c of [el("quickFind"),el("dayTrip")])new MutationObserver(()=>c.parentNode.classList.toggle("expanded",c.expanded)).observe(c.el,{childList:true});
for(const [label,h] of [["Sunrise",6],["Daylight",11],["Rain",14],["Storm",15],["Sunset",19],["Night",22]]){
 const b=document.createElement("button");b.textContent=label;
 b.onclick=()=>{movie.stopDay();movie.setFilmHour(h)};
 el("weatherChips").append(b);
}
const newCards=Object.entries({now:"Beach Now",compare:"Beach Compare",departure:"Beach Departure"}).map(([type,title])=>{
 const panel=document.createElement("div"),c=document.createElement("beach-watch-za-"+type);
 panel.innerHTML='<p class="label">'+title+'</p>';panel.append(c);el("four").append(panel);
 c.setConfig({start:"big-bay",activity:type==="compare"?"run":"kite"});c.hass=card.h;
 new MutationObserver(()=>panel.classList.toggle("expanded",c.expanded)).observe(c.el,{childList:true});
 return c;
});
function begin(){
 if(newCards.some(c=>!c.data))return requestAnimationFrame(begin);
 for(const c of newCards)Object.assign(c.look,{theme:"Midnight",interests:["kite","surf","swim"],prepare:15});
 if(!movie.data||!el("quickFind").data||!el("dayTrip").data||!living.data||!compact.data||!card.data||!el("outlook").data||!el("miniLiving").data)return requestAnimationFrame(begin);
 for(const c of [card,compact,living])Object.assign(c.look,{interests:["kite","surf","swim"],theme:"Midnight",prepare:15,useJournal:false});
 const trip=el("dayTrip"),k="big-bay",day=mock.now.slice(0,10);
 const plan=trip.ruleFor(k,"kite"),pack=["Water","Sunscreen","Kite","Harness","Towel"].map((name,i)=>({name,text:name,done:i<3}));
 dayDemo.book.trips=[{...plan,site:k,id:"preview",start:960,end:1080,day,prep:15,alerts:[],score:76,initial:87,pack}];
 for(const c of [movie,trip,el("quickFind")])Object.assign(c.look,{theme:"Midnight",prepare:15});
 dayDemo.trends={...dayDemo.trends,[k]:{level:1,trail:[]}};
 for(const stamp of ["16:00","17:00"])dayDemo.air[k].hours[day+"T"+stamp].wind_gusts_10m=67;
 dayDemo.book.trips[0].score=-1;
 mock.book.trips=structuredClone(dayDemo.book.trips);
 mock.book.trips[0].score=84;mock.book.trips[0].travel=26;
 mock.book.home_view={layout:"Standard",sports:["kite","surf","swim"],pins:mock.selected.slice(0,3)};
 mock.crew=[["swim","surf"]];
 mock.daily={"big-bay":{"2026-12-16":{sea:17.6,swell:1.7}}};
 movie.reelHour=6;scene("Sunset");switchMode("desktop");
}
begin();
"""


def preview():
    data = tour_data()
    # A wind shift on Sunday illustrates a different outing for the second day.
    for t, weather in data["air"]["big-bay"]["hours"].items():
        if t.startswith("2026-12-20"):
            weather["wind_speed_10m"] = 13
            weather["wind_gusts_10m"] = 18
    data["book"]["visits"] = [
        dict(
            site=k,
            sport=sport,
            rating=rating,
            at=f"2026-12-{day:02d}T11:00",
            id=str(day),
            gear="",
            notes="",
            model={},
        )
        for k, sport, rating, day in [
            ("big-bay", "kite", 4, 10),
            ("big-bay", "kite", 5, 8),
            ("fish-hoek-beach", "swim", 5, 5),
            ("fish-hoek-beach", "swim", 5, 2),
        ]
    ]
    html = render(data).replace("<aside>", LAYOUT + "<aside>")
    html = html.replace("</script></html>", SCRIPT + "</script></html>")
    return with_hd(html)


if __name__ == "__main__":
    dest = ROOT / "dist" / "Beach-Watch-ZA-2.5.0-Preview.html"
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(preview(), encoding="utf8")
    print(dest, dest.stat().st_size)
