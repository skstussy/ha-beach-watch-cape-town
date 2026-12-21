// The compact dashboard uses the same SAST snapshots and session rules as My Plans.
export function dayCardUI(Base,{sports,icon,esc,fmt,date,skyAt,panorama,areas,landscape}){
 const tabs=[["now","Now","coast"],["compare","Compare","best"],["sports","Activities","activities"],["map","Map","atlas"],["departure","Departure","clock"]];
 const pad=n=>String(n).padStart(2,"0");
 const clock=m=>pad(Math.floor(m/60))+":"+pad(m%60);
 const when=(now,i)=>new Date(Date.parse(now.slice(0,13)+":00Z")+i*3600000).toISOString().slice(0,16);
 const btn=(action,title,active=null,cls="")=>`<button type="button" class="${cls}" data-a="${esc(action)}" ${active==null?"":`aria-pressed="${active}"`}>${title}</button>`;
 const finite=Number.isFinite;
 const status=(r,sun)=>{
  const sky=skyAt(r.t,sun,r.weather_code);
  if(!finite(r.weather_code))return ["cloud","No forecast"];
  if(sky==="storm")return ["storm","Thunderstorms"];
  if(sky==="fog")return ["mist","Mist"];
  if(r.weather_code>=51)return ["rain","Rain"];
  if(sky==="sunrise")return ["rise","Sunrise"];
  if(sky==="sunset")return ["set","Sunset"];
  if(sky==="cloudy")return ["cloud","Overcast"];
  if(sun?.[0]&&(r.t<sun[0]||r.t>=sun[1]))return ["moon","Night"];
  return r.weather_code>0?["partly","Partly cloudy"]:["sun","Clear"];
 };
 return class DayCard extends Base{
  resetBeachDay(){
   this.dayOffset=0;this.dayManual=false;this.dayPeriod=0;this.dayOpen=false;
   this.stopBeachDay();
  }
  stopBeachDay(){
   clearInterval(this.dayTimer);this.dayTimer=null;
   cancelAnimationFrame(this.dayFrame);this.dayFrame=null;this.dayCache=null;
  }
  get beachPanel(){return this.quickPanel||this.c.variant}
  dayNotices(k){
   if(this.data.sites[k]?.region)return [];
   return this.data.alerts?.filter(n=>!n.sites.length||n.unresolved||n.sites.includes(k));
  }
  daySport(){
   return `<select class="compareActivity" aria-label="${this.beachPanel==="compare"?"Compare activity":"Beach activity"}">${Object.entries(sports).map(([id,t])=>`<option value="${id}" ${this.activity===id?"selected":""}>${t}</option>`).join("")}</select>`;
  }
  dayPlan(day){
   const cache=this.dayCache??=new Map();
   if(!cache.has(day))cache.set(day,this.personalPlan(this.slug,this.activity,day));
   return cache.get(day);
  }
  dayHour(i){
   const t=when(this.now,i),day=t.slice(0,10),h=+t.slice(11,13),plan=this.dayPlan(day);
   const r=i?plan.hours[h]:{...plan.hours[h],t:this.now},at=i?h*60:h*60+Number(this.now.slice(14,16));
   return {day,r,plan,fit:this.matchAt(plan,h,at),sky:status(r,plan.sun)};
  }
  dayDetails(){
   const k=this.slug,s=this.s,d=this.data,notes=this.dayNotices(k);
   const issue=!s.region&&(!notes||notes.length||d.quality?.[k]?.flag!=="Green");
   const feeds=[["air","Weather"],["marine","Marine"],...s.region?[]:[["alerts","Notices"],["quality","Samples"]]];
   const missing=id=>!this.sourceAvailable(id)||d.health?.[id]?.stale||
     (["air","marine"].includes(id)&&!d[id]?.[k]?.hours);
   const stale=feeds.some(([id])=>missing(id));
   return `<details class="dayStatus" ${this.dayOpen?"open":""}>
    <summary>${icon(issue||stale?"alert":"flag",17)} Beach status <span>${stale?"Feed unavailable":s.region?"Local checks needed":!notes?"Notices unavailable":notes.length?notes.length+" notice"+(notes.length===1?"":"s"):issue?"Check water sample":"Water & lifeguards"}</span></summary>
    <div>${this.advice()}<p><b>Lifeguards</b> · ${esc(s.roster||s.service||(areas[k]?.patrol?"Patrol only":areas[k]?.guard)||"Check on site")}<br>${esc(this.rosterStatus(s,k))}</p>
    ${feeds.map(([id,name])=>{
     const health=d.health?.[id],age=Math.round((Date.parse(d.demo?d.now:new Date().toISOString())-Date.parse(health?.last))/60000);
     return `<div class="bdLine"><span>${name}</span><b>${missing(id)?"Unavailable":!finite(age)?"Update time unknown":age<=0?"Just updated":age<60?age+" min ago":Math.floor(age/60)+" h ago"}</b></div>`;
    }).join("")}
    ${btn("hGuide:"+k,"Beach guide & facilities →")}</div></details>`;
  }
  dayConcierge(){
   const today=this.dayChoices(0),list=today.length?today:this.dayChoices(1),lead=list[0];
   const backup=list.find(p=>p.k!==lead?.k);
   if(!lead)return `<div class="bdNoPick">${icon("best")} No match today or tomorrow · ${btn("tab:week","Check the week →")}</div>`;
   const i=this.hPicks.push(lead)-1;
   const departure=lead.travel?"Leave "+this.departure(lead).leave:"Travel time unset";
   const reason=this.forecastSentence(lead);
   return `<div class="bdPick">
     <div><small>${icon("best",14)} BEACH CONCIERGE · ${lead.offset?"TOMORROW":"TODAY"}</small>
     <b>${sports[lead.sport]} · ${esc(lead.plan.site.name)}</b>
     <span>${clock(lead.w.start)}–${clock(lead.w.end)} · ${departure}</span></div>
     ${btn("hPick:"+i,`<strong>${lead.w.score}%</strong> Review ${icon("arrow",14)}`,null,"bdReview")}</div>
     <div class="bdReason">${esc(reason)} ${backup?btn("hPick:"+(this.hPicks.push(backup)-1),"Also "+esc(backup.plan.site.name)+" · "+backup.w.score+"% →"):btn("quickPanel:compare","Compare favourites →")}</div>`;
  }
  dayStage(){
   const {r,plan,sky,fit,day}=this.dayHour(this.dayOffset);
   const [symbol,condition]=sky;
   const metric=(k,t,value)=>`<div>${icon(k,17)}<span>${t}</span><b>${value}</b></div>`;
   const action=this.beachPanel==="sports";
   const showTime=this.dayOffset?date(day)+" · "+r.t.slice(11):"Now · "+this.now.slice(11);
   const art=action?this.activityScene(plan,r):`<div class="actionStage">${panorama(this.artFor(this.slug),r.t,plan.sun,r)}</div>`;
   return `<div class="bdHero ${action?"bdActive":""}">
    ${art}<div class="bdWeather">${icon(symbol,18)} ${condition} · ${showTime} SAST</div>
    ${action?"":`<div class="bdHeading"><small>${esc(this.s.region||"Cape Town")}</small><h2>${esc(this.s.name)}</h2></div>`}
    </div><div class="bdMetrics">
    ${metric("sun","Air",fmt(r.temperature_2m,"°C"))}
    ${metric("water","Sea",fmt(r.sea_surface_temperature,"°C"))}
    ${metric("wind","Wind",this.wind(r.wind_speed_10m))}
    ${metric("coast","Swell",fmt(r.swell_wave_height," m"))}</div>
    <div class="bdLine bdFit"><b>${finite(fit.score)?fit.score+"% fit":fit.label}</b><span>${esc(fit.reason)}</span>${btn("bdHour","Details "+icon("arrow",13))}</div>`;
  }
  beachDayTimeline(){
   const cells=Array.from({length:48},(_,i)=>{
    const {r,fit,plan}=this.dayHour(i);
    const h=finite(fit.score)?Math.max(12,fit.score):8;
    const night=plan.sun?.[0]&&(r.t<plan.sun[0]||r.t>=plan.sun[1]);
    return `<i class="${finite(fit.score)?"match":night?"dark":""}" style="height:${h}%"></i>`;
   });
   return `<div class="bdRail">
    <div class="bdLine"><b>48 hours</b>${this.daySport()}${this.motionOff()?"":btn("bdPlay","▶ Play")}</div>
    <div class="bdTrack"><div aria-hidden="true">${cells.join("")}</div>
     <input class="bdRange" type="range" aria-label="Forecast hour" min="0" max="47" step="1" value="${this.dayOffset}"></div>
    <div class="bdTicks">${[0,12,24,36,47].map(i=>btn("bdJump:"+i,i?"+"+i+"h":"Now",this.dayOffset===i)).join("")}</div></div>`;
  }
  dayCompare(){
   const offset=this.dayPeriod;
   const ranked=this.dayChoices(offset,[this.activity]),win=ranked[0];
   const manual=this.dayManual;
   const keys=this.data.selected;
   this.compareKeys=(this.compareKeys||[]).filter(k=>keys.includes(k));
   if(!this.compareKeys.length&&!this.dayManual)this.compareKeys=[...new Set([this.slug,...this.pinList,...keys])].filter(k=>keys.includes(k)).slice(0,3);
   const rows=ranked.slice(0,3).map((p,i)=>{
    const art=this.artFor(p.k),r=p.w.rows[0];
    return `<button data-a="hPick:${this.hPicks.push(p)-1}"><div class="findArt" data-art="${art.key}">${landscape(art)}</div>
     <b>${esc(p.plan.site.name)}</b><strong>${p.w.score}%</strong><small>${clock(p.w.start)}–${clock(p.w.end)}<br>${this.wind(r.wind_speed_10m)} wind<br>${fmt(r.swell_wave_height," m")} swell<br>${p.travel?p.travel+" min drive":"Travel unset"}</small></button>`;
   }).join("");
   return `<section class="shorePanel"><div class="bdLine"><b>Beach Compare</b>${this.daySport()}</div>
    <div class="hBar">${btn("bdRank:0","Today",!manual&&!offset)}${btn("bdRank:1","Tomorrow",!manual&&!!offset)}${btn("bdRank:manual","Choose beaches",manual)}</div>
    ${manual?`<small>Current conditions · SAST · Choose up to three</small>
      ${this.compareKeys.length?this.compareTiles(this.compareKeys,this.now):"<p>Select a beach below.</p>"}
      <div class="hBar">${keys.map(k=>btn("bdPair:"+k,esc(this.data.sites[k].name),this.compareKeys.includes(k))).join("")}</div>
      <small>Unselect a beach to make room for another.</small>`:win?`<h3>Top pick · ${esc(win.plan.site.name)}</h3>
      <p>${esc(this.forecastSentence(win))} ${win.travel?"Leave at "+this.departure(win).leave+".":""}</p>
      <div class="pairTiles">${rows}</div><small>Best matching sessions across ${keys.length} favourites. Ranking accounts for fit, travel or distance and any journal preferences. Select a beach to review the session.</small>`:
      `<p>No matching sessions for ${sports[this.activity].toLowerCase()}. Check the reasons below or try another day.</p>`}
    ${!manual?`<details><summary>Other forecast favourites</summary>${keys.filter(k=>!ranked.slice(0,3).some(p=>p.k===k)).map(k=>{
     const day=when(this.now,offset*24).slice(0,10);
     const result=this.fitFinder({sport:this.activity,day,start:0,end:24},[k]);
     return btn("hGuide:"+k,esc(this.data.sites[k].name)+" · "+esc(result.reasons.keys().next().value||"Lower ranked match"));
    }).join("")||"<p>All favourites shown above.</p>"}</details>`:""}</section>`;
  }
  dayDeparture(){
   const base=this.journey(true),t=this.trips.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start)[0];
   if(!t||!this.data.selected.includes(t.site))return base;
   const plan=this.personalPlan(t.site,t.sport,t.day),drive=this.routeMinutes(t.site)??t.travel??0;
   const elapsed=(Date.parse(this.now.slice(0,16)+"Z")-Date.parse(t.day+"T00:00Z"))/60000;
   const arrival=Math.max(t.start,elapsed+drive),r=plan.hours[Math.floor(arrival/60)];
   if(!r||arrival>=t.end)return base+"<p>Estimated arrival falls outside this trip.</p>";
   const match=plan.windows.find(w=>w.start<=arrival&&w.end>arrival);
   const notes=this.dayNotices(t.site);
   return base+`<div class="bdArrival"><b>Arrival · ${clock(arrival)} SAST</b>
    <p>${status(r,plan.sun)[1]} · ${fmt(r.temperature_2m,"°C")} · ${this.wind(r.wind_speed_10m)} wind · ${fmt(r.swell_wave_height," m")} swell</p>
    ${match?Math.min(t.end,match.end)-arrival+" min of matching conditions in this trip":"No confirmed match on arrival"}
    ${!notes||notes.length?btn("hGuide:"+t.site,"Check local notices →"):""}</div>`;
  }
  beachDayCard(){
   const panel=this.beachPanel,d=this.data,compact=this.look.dayCompact;
   const old=!d.demo&&d.version&&d.version!=="2.2.0";
   const scene=panel==="now"||panel==="sports";
   const beach=panel!=="departure"&&panel!=="map";
   return `<div class="quickDay ${compact?"bdCompact":""}">
    <div class="bdLine bdTop"><b>Beach Day</b>
    ${beach?`<select class="quickBeach" aria-label="Forecast favourite">${d.selected.map(k=>`<option value="${esc(k)}" ${k===this.slug?"selected":""}>${esc(d.sites[k].name)}</option>`).join("")}</select>`:"<span></span>"}
    ${btn("bdCompact",compact?"Expand":"Compact",!!compact)}
    <button data-a="bdFull" aria-label="Toggle full screen" title="Full screen">⛶</button></div>
    <div class="quickSwitch">${tabs.map(([id,title,key])=>btn("quickPanel:"+id,icon(key,17)+`<span>${title}</span>`,panel===id)).join("")}</div>
    ${old?`<div class="strip warn">Card 2.2.0 · Integration ${esc(d.version)}. After restarting Core, ${btn("bdReload","refresh the dashboard")}.</div>`:""}
    ${this.localWarning()}
    ${scene?`<div class="bdFrame">${this.dayStage()}</div>
      ${panel==="now"&&!compact?`<div class="bdAdvice">${this.dayConcierge()}</div>`:""}
      ${this.beachDayTimeline()}${this.dayDetails()}`:
     panel==="compare"?this.dayCompare():panel==="map"?this.weatherMap():this.dayDeparture()}
    <div class="quickLinks">${btn("tab:coast","Open full Beach Watch →")}</div></div>`;
  }
  beachDayClick(cmd,id){
   if(this.expanded)return false;
   switch(cmd){
    case "quickPanel":
     if(this.beachPanel==="map"&&this.wxSite){this.slug=this.wxSite;this.dayOffset=this.wxOffset||0;}
     this.quickPanel=id;
     if(id==="map"){this.wxSite=this.slug;this.wxOffset=this.dayOffset;}
     this.draw();this.el.querySelector(".quickSwitch [aria-pressed=true]")?.focus({preventScroll:true});return true;
    case "bdCompact":this.saveView({dayCompact:!this.look.dayCompact});break;
    case "bdFull":
     if(this.shadowRoot.fullscreenElement===this.el)document.exitFullscreen();
     else if(this.el.classList.contains("bdScreen")||!this.el.requestFullscreen)this.el.classList.toggle("bdScreen");
     else this.el.requestFullscreen().catch(()=>this.el.classList.add("bdScreen"));
     return true;
    case "bdReload":location.reload();return true;
    case "bdRank":this.dayManual=id==="manual";this.dayPeriod=Number(id)||0;break;
    case "bdPair":
     if(this.compareKeys.includes(id))this.compareKeys=this.compareKeys.filter(k=>k!==id);
     else if(this.compareKeys.length<3)this.compareKeys.push(id);
     break;
    case "bdHour":return this.horizonClick("hHour:"+this.dayOffset);
    case "bdJump":if(this.dayTimer)this.beachDayClick("bdPlay");this.showDayHour(+id);return true;
    case "bdPlay":{
     const b=this.el.querySelector('[data-a="bdPlay"]');
     if(this.dayTimer){clearInterval(this.dayTimer);this.dayTimer=null;b.textContent="▶ Play";}
     else if(!this.motionOff()){
      b.textContent="Ⅱ Pause";
      this.dayTimer=setInterval(()=>{
       if(!document.hidden&&this.visibleCard!==false&&!this.motionOff())this.showDayHour((this.dayOffset+1)%48);
      },2200);
     }
     return true;
    }
    default:return false;
   }
   this.draw();return true;
  }
  showDayHour(i){
   const frame=this.el.querySelector(".bdFrame"),range=this.el.querySelector(".bdRange");
   if(!frame||!range)return;
   this.dayOffset=i;range.value=i;
   const old=frame.querySelector(".panorama");
   frame.innerHTML=this.dayStage();
   const stage=frame.querySelector(".actionStage");
   if(old&&stage)this.fadeScene(stage,old);
   range.setAttribute("aria-valuetext",frame.querySelector(".bdWeather").textContent);
   for(const b of this.el.querySelectorAll(".bdTicks button"))b.setAttribute("aria-pressed",b.dataset.a==="bdJump:"+i);
  }
  bindBeachDay(){
   const q=sel=>this.el.querySelector(".quickDay "+sel),select=q(".quickBeach");
   const change=k=>{
    this.slug=k;this.sessionSelection=null;this.rememberBeach(k);this.draw();
   };
   if(select)select.onchange=e=>change(e.target.value);
   const sport=q(".compareActivity");
   if(sport)sport.onchange=e=>{
    this.activeSport=e.target.value;this.sessionSelection=null;this.saveView({lastSport:this.activity});this.draw();
    q(".compareActivity")?.focus({preventScroll:true});
   };
   const range=q(".bdRange");
   if(!range)return;
   range.setAttribute("aria-valuetext",q(".bdWeather").textContent);
   range.oninput=()=>{
    if(this.dayTimer)this.beachDayClick("bdPlay");
    cancelAnimationFrame(this.dayFrame);
    this.dayFrame=requestAnimationFrame(()=>this.showDayHour(+range.value));
   };
   const details=q(".dayStatus");
   details.ontoggle=()=>{if(details.isConnected)this.dayOpen=details.open;};
   const frame=q(".bdFrame");
   let start;
   frame.ontouchstart=e=>{start=e.touches.length===1&&e.target.closest(".bdHero")?e.touches[0]:null;};
   frame.ontouchcancel=()=>{start=null;};
   frame.ontouchend=e=>{
    if(!start)return;
    const dx=start.clientX-e.changedTouches[0].clientX,dy=start.clientY-e.changedTouches[0].clientY;
    start=null;
    const keys=this.data.selected,n=keys.length;
    if(n>1&&Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy))change(keys[(keys.indexOf(this.slug)+Math.sign(dx)+n)%n]);
   };
  }
 };
}
