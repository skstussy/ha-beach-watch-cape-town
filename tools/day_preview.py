"""Build an offline review of the actual Beach Day card with synthetic readings."""

import json

from tools.activity_preview import BEACHES, tour_data
from tools.preview import ROOT, render, with_hd

CONTROLS = """
<style>
body{padding:0 10px 24px;background:#061624;color:#e5f7ff}
aside{font-size:12px;color:#aac8d8;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:14px 0}
aside strong{color:#89ede1;letter-spacing:1px}
aside button,aside select{font:600 13px system-ui;padding:8px 12px;border-radius:20px;border:1px solid #365d74;background:#102b40;color:#def5fa;cursor:pointer;max-width:100%}
aside button[aria-pressed=true],aside button:hover{background:#8beadc;color:#052736}
#frame{margin:auto}#frame.phone{max-width:390px}
beach-watch-za-now{display:block}
#caption{width:100%}
</style>
<aside><strong>BEACH WATCH ZA · 2.5.0</strong>
<button id="desktop" aria-pressed="true">Desktop</button><button id="phone" aria-pressed="false">Mobile</button>
<button id="theme">Light theme</button>
<select id="weather" aria-label="Weather scene"></select><button id="film">▶ Scenes</button>
<select id="sport" aria-label="Animated activity"></select><button id="tour">▶ All 13</button>
<button id="mapTour">Weather map</button><button id="wallTour">Wall display</button>
<button id="shoreTour">Beach life</button><button id="weekTour">7 days</button><button id="shiftTour">Forecast change</button>
<button id="hazardTour">Notice example</button><button id="resetDay">Reset demo</button>
<div id="caption">Offline sample · Fictional conditions and trips · External links and dialler remain active</div></aside>
"""
SCRIPT = """
const byId=id=>document.getElementById(id);
const beaches=BEACH_LIST,ids=Object.keys(sports),scenes=[
 ["Sunrise",6,0],["Daylight",10,1],["Coastal mist",9,45],["Rain",13,63],
 ["Thunderstorm",14,95],["Sunset",19,0],["Moonlight",22,0]];
const initialTime=mock.now,day=mock.now.slice(0,10),original=structuredClone(mock.air),originalAlerts=mock.alerts;
function demoBase(){
 stop();mock.air=structuredClone(original);mock.now=initialTime;card.data.air=mock.air;card.data.now=initialTime;card.wallSite=null;card.dayTool=null;card.daySpan="today";if(mock.book.trips?.[0]?.id==="sample")mock.book.trips[0].score=90;card.expanded=false;card.dialog=null;card.sessionSelection=null;
 mock.alerts=originalAlerts;card.data.alerts=mock.alerts;
 byId("sport").selectedIndex=0;byId("weather").selectedIndex=0;
}

let timer;
function stop(){
 clearInterval(timer);timer=null;
 byId("film").textContent="▶ Scenes";byId("tour").textContent="▶ All 13";
}
function show(mode,i){
 card.wallSite=null;card.dayTool=null;card.daySpan="today";if(mock.book.trips?.[0]?.id==="sample")mock.book.trips[0].score=90;card.dialog=null;mock.alerts=originalAlerts;card.data.alerts=mock.alerts;
 const isSport=mode==="sport",k=isSport?beaches[i]:"big-bay";
 const [label,h,code]=isSport?[sports[ids[i]],i===10?18:10,1]:scenes[i];
 const stamp=day+"T"+String(h).padStart(2,"0")+":00";
 mock.air=structuredClone(original);mock.now=stamp+":00+02:00";
 const r=mock.air[k].hours[stamp];
 r.weather_code=code;
 if(code===95)Object.assign(r,{wind_speed_10m:48,wind_gusts_10m:73});
 card.data.air=mock.air;card.data.now=mock.now;
 card.expanded=false;card.slug=k;card.quickPanel=isSport?"sports":"now";
 card.dayOffset=0;card.sessionSelection=null;
 if(isSport)card.activeSport=ids[i];
 const old=card.el.querySelector(".bdHero .panorama");
 card.draw();
 if(!isSport)card.fadeScene(card.el.querySelector(".bdHero .actionStage"),old,1150);
 byId("sport").selectedIndex=isSport?i+1:0;
 byId("weather").selectedIndex=isSport?0:i+1;
 byId("caption").textContent=(i+1)+" / "+(isSport?13:scenes.length)+"  ·  "+label+"  ·  "+mock.sites[k].name+"  ·  Simulated conditions"+(isSport&&ids[i]==="whale"?" · Seasonal animation example":"");
}
function play(mode){
 if(timer){stop();return;}
 const sport=mode==="sport",n=sport?13:scenes.length;
 let i=0;show(mode,i);
 byId(sport?"tour":"film").textContent="Ⅱ Stop";
 timer=setInterval(()=>{if(!document.hidden){if(++i>=n)stop();else show(mode,i)}},sport?7200:5500);
}
function begin(){
 if(!card.data)return requestAnimationFrame(begin);
 Object.assign(card.look,{theme:"Midnight",motion:"High",wildlife:"Beachgoers",crowd:"Busy",dayCompact:false,dayCinema:false,dayPrefs:{},interests:["kite","surf","swim"]});
 card.data.runs=Object.fromEntries(mock.selected.map(k=>[k,[0,1].map(i=>
  Object.fromEntries(Object.entries(original[k].hours).map(([stamp,r])=>[stamp,{wind_speed_10m:r.wind_speed_10m+(i?1:-2),wind_gusts_10m:r.wind_gusts_10m+(i?1:3),temperature_2m:r.temperature_2m-.7}])))]));
 const plan=card.ruleFor("big-bay","kite");
 mock.book.trips=[{...plan,site:"big-bay",id:"sample",start:960,end:1080,day,prep:15,travel:26,alerts:[],score:90,initial:90,
 pack:["Water","Sunscreen","Kite","Harness","Towel"].map((text,i)=>({text,done:i<3}))}];
 card.data.book=mock.book;
 card.draw();
 for(const [id,items] of [["sport",ids.map(k=>sports[k])],["weather",scenes.map(a=>a[0])]]){
  const el=byId(id);
  el.add(new Option(id==="sport"?"Activities":"Weather"));
  for(const item of items)el.add(new Option(item));
  el.onchange=()=>{stop();if(el.selectedIndex)show(id,el.selectedIndex-1);else location.reload();};
 }
 for(const id of ["desktop","phone"])byId(id).onclick=()=>{
  byId("frame").classList.toggle("phone",id==="phone");
  for(const b of ["desktop","phone"])byId(b).setAttribute("aria-pressed",b===id);
 };
 byId("theme").onclick=()=>{
  const dark=card.look.theme!=="Midnight";card.look.theme=dark?"Midnight":"Light";
  byId("theme").textContent=dark?"Light theme":"Midnight";card.draw();
 };
 byId("tour").onclick=()=>play("sport");byId("film").onclick=()=>play("weather");
 byId("mapTour").onclick=()=>{
  demoBase();card.quickPanel="map";card.wxOffset=0;card.wxSite="big-bay";card.wxLayer="wind";card.wxZoom=false;card.wxPair=["big-bay","camps-bay-central","gr-wilderness"];
  card.draw();if(!card.motionOff())card.horizonClick("wxPlay");
  byId("caption").textContent="48-hour simulated forecast · Switch layers or select a station to see its HD scene";
 };
 byId("wallTour").onclick=()=>{
  demoBase();card.quickPanel="now";card.dayOffset=0;card.draw();card.beachDayClick("bdWall");
  byId("caption").textContent="Wall display · Select the scene to return · Simulated conditions";
 };
 byId("shoreTour").onclick=()=>{
  demoBase();show("weather",1);card.slug="za-langebaan";
  Object.assign(card.look,{wildlife:"Beachgoers",crowd:"Busy"});
  const r=mock.air[card.slug].hours[mock.now.slice(0,16)];
  Object.assign(r,{weather_code:1,wind_speed_10m:13,wind_gusts_10m:20});
  card.dayTool="life";card.draw();
  byId("caption").textContent="Langebaan · Select Quiet or Busy to compare beach life · Simulated scene";
 };
 byId("weekTour").onclick=()=>{
  demoBase();card.quickPanel="departure";card.daySpan="week";card.draw();
  byId("caption").textContent="Best session each day · Select Weekend for Saturday and Sunday · Simulated forecasts";
 };
 byId("shiftTour").onclick=()=>{
  demoBase();
  if(mock.book.trips[0]?.id==="sample")mock.book.trips[0].score=-1;
  for(const h of [16,17])mock.air["big-bay"].hours[day+"T"+h+":00"].wind_gusts_10m=89;
  card.quickPanel="departure";card.draw();
  byId("caption").textContent="Simulated gusts at Big Bay during your 16:00 trip · Review alternatives before changing your plans";
 };
 byId("hazardTour").onclick=()=>{
  demoBase();show("weather",1);card.activeSport="run";
  mock.alerts=[{sites:["big-bay"],title:"Water quality advisory",impact:"water"}];card.data.alerts=mock.alerts;
  card.dayOpen=true;card.draw();
  byId("caption").textContent="Fictional water advisory at Big Bay · Switch Beach running to Swimming and compare the notice";
 };
 byId("resetDay").onclick=()=>location.reload();
 card.addEventListener("pointerdown",stop);
 window.ready=true;
}
begin();
"""


def preview(hd=True):
    data = tour_data()
    # Give the demo week a mix of sheltered mornings and gusty afternoons.
    for k, forecast in data["air"].items():
        days = sorted(day for day in forecast["sun"] if day >= data["now"][:10])
        for stamp, row in forecast["hours"].items():
            if stamp[:10] in days[1::2] and k == "big-bay":
                row["wind_gusts_10m"] = 78
            if stamp[:10] in days[2::3]:
                row.update(wind_speed_10m=9, wind_gusts_10m=14)
    data["book"]["home_view"] = {
        "layout": "Standard",
        "sports": ["kite", "surf", "swim"],
        "pins": data["selected"][:3],
    }
    html = render(data)
    if hd:
        html = with_hd(html, data["selected"])
    # Only the animation gallery demonstrates a seasonal whale in December.
    html = html.replace('data-season="${season}"', "data-season=\"${season||id==='whale'}\"")
    html = html[: html.index("<aside>")] + CONTROLS + html.split("</aside>", 1)[1]
    return (
        html.replace(
            "<beach-watch-cape-town></beach-watch-cape-town>",
            '<div id="frame"><beach-watch-za-now></beach-watch-za-now></div>',
        )
        .replace(
            'document.querySelector("beach-watch-cape-town")',
            'document.querySelector("beach-watch-za-now")',
        )
        .replace(
            'tab:"activities",start:"big-bay",activity:"kite"',
            'quick_switch:true,start:"big-bay",activity:"kite"',
        )
        .replace(
            "</script></html>",
            SCRIPT.replace("BEACH_LIST", json.dumps(BEACHES)) + "</script></html>",
        )
    )


if __name__ == "__main__":
    dest = ROOT / "dist" / "Beach-Watch-ZA-2.5.0-Review.html"
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(preview(), encoding="utf8")
    print(dest, dest.stat().st_size)
