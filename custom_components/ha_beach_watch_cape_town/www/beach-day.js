// The compact dashboard uses the same SAST snapshots and session rules as My Plans.
export function dayCardUI(Base,{sports,icon,esc,fmt,date,skyAt,panorama,areas,landscape}){
 const tabs=[["now","Now","coast"],["compare","Compare","best"],["sports","Activities","activities"],["map","Map","atlas"],["departure","Trips","clock"]];
 const layers={
  fit:["Activity fit","%",0],temperature_2m:["Air temperature","°C",1],sea_surface_temperature:["Sea temperature","°C",1],
  wind_speed_10m:["Wind speed & direction","",0],swell_wave_height:["Swell height"," m",1],swell_wave_period:["Swell period"," s",1],
  sea_level_height_msl:["Estimated tide · MSL"," m",2],precipitation_probability:["Rain probability","%",0],uv_index:["UV index","",1]
 };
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
   this.dayOffset=0;this.dayManual=false;this.dayPeriod=0;this.dayOpen=false;this.daySlot="any";this.dayWhy=false;this.showReminders=false;this.wallSite=null;this.dayLayer="fit";
   this.stopBeachDay();
  }
  stopBeachDay(){
   clearInterval(this.dayTimer);this.dayTimer=null;
   cancelAnimationFrame(this.dayFrame);this.dayFrame=null;this.dayCache=this.dayRanks=null;clearTimeout(this.wallHint);clearInterval(this.wallTimer);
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
  // Keep discovery preferences separate from the saved activity and trip rules.
  dayMatches(offset,period="any",onlySport=null){
   const key=offset+period+(onlySport||"");
   const cache=this.dayRanks??=new Map();
   if(cache.has(key))return cache.get(key);
   const prefs=this.look.dayPrefs||{},day=when(this.now,offset*24).slice(0,10);
   const wd=new Date(day+"T12:00Z").getUTCDay(),weekend=wd===0||wd===6;
   if(prefs.days==="weekend"&&!weekend||prefs.days==="weekday"&&weekend)return [];
   const ids=onlySport?[onlySport]:prefs.sports?.length?prefs.sports:this.interests;
   const rows=[],start=Math.max(prefs.from??0,period==="pm"?12:0),end=Math.min(prefs.to??24,period==="am"?12:24);
   for(const k of this.data.selected){
    const travel=this.travelFor(k),km=this.fromHome(k);
    if(prefs.drive&&(!travel||travel>prefs.drive)||prefs.radius&&(km==null||km>prefs.radius))continue;
    const ready=this.readyAt(k,this.prepMinutes);
    if(ready.slice(0,10)>day)continue;
    for(const sport of ids){
     const rule=this.ruleFor(k,sport),plan=this.computePlan(rule,k,day,ready);
     const windows=[];
     for(const session of plan.windows){
      let window=null;
      for(const r of session.rows){
       const a=Math.max(r.start,start*60),b=Math.min(r.end,end*60);
       if(b<=a||prefs.temp!=null&&(!finite(r.temperature_2m)||r.temperature_2m<prefs.temp)||
        prefs.maxTemp!=null&&(!finite(r.temperature_2m)||r.temperature_2m>prefs.maxTemp)||
        prefs.wind&&(!finite(r.wind)||r.wind>prefs.wind)){window=null;continue}
       if(!window||window.end!==a){window={start:a,end:b,rows:[]};windows.push(window)}
       window.rows.push({...r,start:a,end:b});window.end=b;
      }
     }
     const w=this.bestSlice({windows},rule.profile.duration);
     if(!w||w.score<50)continue;
     const journal=this.journalMatch(k,sport);
     rows.push({k,w,day,sport,rule,plan,travel,km,offset,journal,suggested:true,finder:true,
      rank:w.score-Math.min(30,(travel||km||0)/5)+(journal?.boost||0)});
    }
   }
   rows.sort((a,b)=>b.rank-a.rank||a.w.start-b.w.start);
   cache.set(key,rows);return rows;
  }
  dayPrefsPanel(){
   const p=this.look.dayPrefs||{};
   const field=(id,label,min,max,def="")=>`<label>${label}<input name="${id}" type="number" min="${min}" max="${max}" value="${esc(p[id]??def)}" placeholder="Any"></label>`;
   return `<details class="dayPrefs"><summary>Personalise</summary><div class="dayForm">
    <b>My Concierge · SAST</b><small>Applies to suggestions on this device. Your activity limits still apply.</small>
    <div class="dayFields"><label>Days<select name="days">${Object.entries({all:"Every day",weekday:"Weekdays",weekend:"Weekends"}).map(([id,label])=>`<option value="${id}" ${p.days===id?"selected":""}>${label}</option>`).join("")}</select></label>
    ${field("from","Start hour",0,23,0)}${field("to","End hour",1,24,24)}
    ${field("radius","Radius · km",1,3000)}${field("drive","Drive · min",1,240)}
    ${field("temp","Min air · °C",-10,50)}${field("maxTemp","Max air · °C",-10,50)}${field("wind","Max wind · kt",1,90)}</div>
    <small>Radius uses straight-line distance from home. A driving limit excludes beaches without travel times.</small>
    <div class="daySports">${Object.entries(sports).map(([id,n])=>`<label><input type="checkbox" name="sports" value="${id}" ${p.sports?.includes(id)?"checked":""}>${n}</label>`).join("")}</div>
    <small>Leave activities blank to use your usual interests.</small>
    <div class="hBar">${btn("bdApply","Save preferences")}${btn("bdReset","Reset")}</div><output role="status"></output></div></details>`;
  }
  dayBrief(){
   const slot=this.daySlot||"any",today=this.dayMatches(0,slot),tomorrow=this.dayMatches(1,slot);
   const list=today.length?today:tomorrow,lead=list[0];
   const other=list.find(p=>p.k!==lead?.k);
   const head=`<div class="bdLine dayBriefTop"><b>${icon("best",16)} Beach Concierge</b>${this.dayPrefsPanel()}</div>
    <div class="dayPeriods">${[["any","Best time"],["am","Morning"],["pm","Afternoon"]].map(([id,name])=>btn("bdSlot:"+id,name,slot===id)).join("")}</div>`;
   if(!lead)return head+`<p>No match today or tomorrow for this time. Try another period or check your preferences.</p>${btn("tab:week","Check the week →")}`;
   const i=this.hPicks.push(lead)-1,r=lead.w.rows[0],travel=lead.travel?"Leave "+this.departure(lead).leave:"Travel time unset";
   const second=tomorrow[0],diff=second?.w.score-lead.w.score;
   const saved=this.trips.find(t=>t.site===lead.k&&t.sport===lead.sport&&t.day===lead.day&&t.start===lead.w.start);
   return head+`<div class="bdPick"><div><small>${lead.offset?"TOMORROW":"TODAY"} · ${clock(lead.w.start)}–${clock(lead.w.end)}</small>
    <b>${esc(lead.plan.site.name)} · ${sports[lead.sport]}</b><span>${travel} · ${fmt(r.temperature_2m,"°C")} · ${this.wind(r.wind_speed_10m)}</span></div>
    ${btn("hPick:"+i,`<strong>${lead.w.score}%</strong> Review ${icon("arrow",13)}`,null,"bdReview")}</div>
    ${this.noticeCaption(lead.k)}
    <div class="dayActions">${saved?btn("quickPanel:departure","View trips →"):btn("bdSave:"+i,"Save trip")}${btn("bdWhy","Why here?",!!this.dayWhy)}${saved?btn("bdExisting:"+saved.id,"Reminders"):btn("bdRemind:"+i,"Reminders")}</div>
    ${this.dayWhy?`<p class="dayExplain">${esc(this.forecastSentence(lead))} ${lead.travel?lead.travel+" min travel.":finite(lead.km)?fmt(lead.km," km",0)+" from home.":""} Ranked by activity fit and travel or distance${lead.journal?.boost?" with your journal preferences":""}. Scores show forecast fit only.</p>`:""}
    <div class="bdReason">${!lead.offset&&second?`Tomorrow · ${esc(second.plan.site.name)} ${second.w.score}%${diff>0?" (+"+diff+" points)":""}`:esc(this.forecastSentence(lead))}
    ${other?btn("hPick:"+(this.hPicks.push(other)-1),"Also "+esc(other.plan.site.name)+" · "+other.w.score+"% →"):btn("quickPanel:compare","Compare →")}</div>`;
  }
  noticeCaption(k){
   const notes=this.dayNotices(k);
   return notes?.length?`<div class="dayCaution">${icon("alert",15)} ${esc(notes.map(n=>n.title).join(" · "))} ${btn("hGuide:"+k,"Review notice →")}</div>`:"";
  }
  daySave(p){
   if(!p)return;
   const rule={...p.rule,share:false};
   const pack=this.packItems(this.packFor(p.sport,p.w.rows).join(", ")).slice(0,20);
   this.editBook({op:"trip",site:p.k,day:p.day,rule,start:p.w.start,end:p.w.end,
    prep:0,lead:30,pack,alerts:[]},"quickPanel:departure");
  }
  dayReminders(){
   if(!this.trips.length)return "";
   return `<details class="dayFacilities dayReminders" ${this.showReminders?"open":""}><summary>Departure reminders <span>${this.data.demo?"Simulation only":"Quiet hours apply"}</span></summary>
    ${this.trips.map(t=>{
     const enabled=t.alerts.includes("remind"),s=this.data.sites[t.site];
     const minutes=Math.floor((Date.parse(t.day+"T00:00Z")-Date.parse(this.now+"Z"))/60000)+t.start-t.travel;
     return `<div class="bdLine"><div><b>${esc(s?.name||t.site)} · ${sports[t.sport]}</b>
      <small>${date(t.day)} · ${clock(t.start)} SAST · ${t.travel} min saved travel</small></div>
      ${enabled?btn("bdAlert:"+t.id,"Disable "+t.lead+" min reminder"):minutes<=30?"Too late for 30 min reminder":
       this.data.phone||this.data.demo?btn("bdAlert:"+t.id,"Remind 30 min before leaving"):btn("bdPhone","Set up phone")}</div>`;
    }).join("")}
    <output class="bookStatus" role="status"></output>
    <small>Based on the saved travel time. ${this.data.demo?"No message will be sent.":"Uses your saved Companion App phone."}</small></details>`;
  }
  dayTripIdeas(){
   const ideas=[...this.dayMatches(0),...this.dayMatches(1)].filter(p=>
    !this.trips.some(t=>t.day===p.day&&t.site===p.k&&t.start===p.w.start&&t.sport===p.sport));
   const cards=ideas.slice(0,3).map(p=>{
    const i=this.hPicks.push(p)-1;
    return `<div class="tripIdea"><div class="findArt">${landscape(this.artFor(p.k),true)}</div>
     <div><b>${esc(p.plan.site.name)} · ${sports[p.sport]}</b>
     <small>${p.offset?"Tomorrow":"Today"} · ${clock(p.w.start)}–${clock(p.w.end)} · ${p.w.score}% fit</small>
     ${this.noticeCaption(p.k)}</div><div>${btn("bdSave:"+i,"Save trip")}${btn("bdRemind:"+i,"Options")}</div></div>`;
   });
   return `<div class="dayIdeas"><div class="bdLine"><b>Suggested trips</b>${btn("bdManage","My plans →")}</div>
    ${cards.join("")||"<p>No further matches. Check another day or your Concierge preferences.</p>"}
    <small>Save trip adds a packing list. Use Departure reminders or Options to turn on phone alerts.</small>
    <div class="dayActions">${btn("bdPhone","Phone alerts")}${btn("bdCalendar","Calendar & sharing")}</div></div>`;
  }
  dayLayerValue(hour){
   const {r,fit}=hour;
   if(!this.dayLayer||this.dayLayer==="fit")return fit.score;
   return r[this.dayLayer];
  }
  dayReading(){
   const hour=this.dayHour(this.dayOffset),value=this.dayLayerValue(hour),key=this.dayLayer||"fit";
   const extra=key==="wind_speed_10m"&&finite(hour.r.wind_direction_10m)?" from "+["N","NE","E","SE","S","SW","W","NW"][Math.round(hour.r.wind_direction_10m/45)%8]:"";
   return finite(value)?(key==="wind_speed_10m"?this.wind(value):fmt(value,layers[key][1],layers[key][2]))+extra:"Unavailable";
  }
  beachDayTimeline(){
   const key=this.dayLayer||"fit",hours=Array.from({length:48},(_,i)=>this.dayHour(i));
   const values=hours.map(h=>this.dayLayerValue(h)).filter(finite);
   const low=Math.min(...values,0),high=["fit","precipitation_probability"].includes(key)?100:Math.max(...values,1);
   const peak=Math.max(...hours.map(h=>h.fit.score??-1));
   const cells=hours.map(hour=>{
    const {r,plan,fit}=hour,v=this.dayLayerValue(hour);
    const height=finite(v)?Math.max(10,100*(v-low)/(high-low)):7;
    const night=plan.sun?.[0]&&(r.t<plan.sun[0]||r.t>=plan.sun[1]);
    const sun=plan.sun?.findIndex(t=>t?.slice(0,13)===r.t.slice(0,13));
    const tide=this.data.marine?.[this.slug]?.turns?.find(t=>t.time.slice(0,13)===r.t.slice(0,13));
    const marker=sun===0?"☀":sun===1?"◐":tide?.kind==="High"?"H":tide?.kind==="Low"?"L":"";
    return `<i class="${finite(v)?"match":night?"dark":""} ${fit.score===peak?"peak":""}" style="height:${height}%"><em>${marker}</em></i>`;
   });
   return `<div class="bdRail">
    <div class="bdLine"><b>48 hours</b>${this.daySport()}${this.motionOff()?"":btn("bdPlay","▶ Play")}</div>
    <div class="bdLine dayLayer"><select aria-label="Timeline layer">${Object.entries(layers).map(([id,[label]])=>`<option value="${id}" ${key===id?"selected":""}>${label}</option>`).join("")}</select><output class="dayReading">${this.dayReading()}</output></div>
    <div class="bdTrack"><div aria-hidden="true">${cells.join("")}</div>
     <input class="bdRange" type="range" aria-label="Forecast hour" min="0" max="47" step="1" value="${this.dayOffset}"></div>
    <div class="bdTicks">${[0,12,24,36,47].map(i=>btn("bdJump:"+i,i?"+"+i+"h":"Now",this.dayOffset===i)).join("")}</div>
    <details class="dayEvents">${this.dayEvents(hours[this.dayOffset])}</details></div>`;
  }
  dayEvents(selected){
   const turns=(this.data.marine?.[this.slug]?.turns||[]).filter(t=>t.time.startsWith(selected.day));
   return `<summary>Sun & estimated tides · ${date(selected.day)}</summary><small>☀ Sunrise ${selected.plan.sun?.[0]?.slice(11,16)||"—"} · ◐ Sunset ${selected.plan.sun?.[1]?.slice(11,16)||"—"} · ${turns.map(t=>t.kind+" "+t.time.slice(11,16)).join(" · ")||"Tide turns unavailable"} · H high, L low · Gold marks peak activity fit</small>`;
  }
  dayFacilities(){
   const k=this.slug,s=this.s,info=s.visitor||{},a=areas[k]||{};
   const rows=[["wc","Toilets"],["guard","Lifeguards"],["parking","Parking"],["shower","Showers"],["access","Access"],["flag","Blue Flag"],["dogs","Dogs"],["food","Food"]];
   const value=id=>{
    if(id==="dogs")return info.dogs?.text||a.dog||"Check signs";
    if(id==="food")return info.refreshments?.text||"Unknown";
    if(id==="flag")return s.award?s.award+" · 2026/27":"No matched listing";
    if(id==="guard")return this.zaRoster(s,k)?this.rosterStatus(s,k):a.patrol?"Patrol only":"Duty unknown";
    if(id==="wc"&&s.wc?.length)return s.wc[0][0]+" m from pin";
    return info[id==="wc"?"toilets":id]?.text|| (this.zaFeature(s,k,id)?"Listed":"Unknown");
   };
   const dates=Object.values(info).map(x=>x.checked).filter(Boolean).sort();
   return `<details class="dayFacilities"><summary>Facilities & access <span>${this.zaFeature(s,k,"wc")?"Toilets listed":"Check facilities"}${s.award==="Full award"?" · Blue Flag":""}</span></summary>
    <div class="dayAmenities">${rows.map(([id,n])=>`<div><b>${n}</b><small>${esc(value(id))}</small></div>`).join("")}</div>
    <small>${dates.length?"Latest visitor source check · "+esc(dates.at(-1)):"Review date unknown"} · Listings may be seasonal. Check on site.</small>
    ${btn("hGuide:"+k,"Facilities, sources & directions →")}</details>`;
  }
  livingFrame(plan,r){
   const show=!this.motionOff()&&this.el.dataset.motion!=="Lite"&&r.weather_code<3&&r.t>=plan.sun?.[0]&&r.t<plan.sun?.[1]&&finite(r.wind);
   return show?this.activityScene(plan,r,"living"):`<div class="actionStage">${panorama(this.artFor(plan.k),r.t,plan.sun,r)}</div>`;
  }
  dayWall(){
   const k=this.wallSite,s=this.data.sites[k],time=this.now;
   const plan=this.personalPlan(k,this.activity,time.slice(0,10)),r=plan.hours[+time.slice(11,13)];
   const pick=this.dayMatches(0).find(p=>p.k===k);
   const notes=this.dayNotices(k);
   return `<div class="wallScene" role="button" tabindex="0" aria-label="Return to Beach Day" data-a="bdExit">
    ${this.livingFrame(plan,{...r,t:time})}
    <div class="wallTime"><small>${date(plan.day)} · SAST</small><b>${time.slice(11)}</b></div>
    <div class="wallBeach"><small>${esc(s.region||"Cape Town")} · ${status({...r,t:time},plan.sun)[1]}</small>
     <h2>${esc(s.name)}</h2><div>${fmt(r.temperature_2m,"°C")} air &nbsp; ${fmt(r.sea_surface_temperature,"°C")} sea &nbsp; ${this.wind(r.wind_speed_10m)} wind &nbsp; ${fmt(r.swell_wave_height," m")} swell</div>
     <p>${pick? sports[pick.sport]+" · "+clock(pick.w.start)+"–"+clock(pick.w.end)+" · "+pick.w.score+"% fit":"No matching session today"}</p>
     ${!notes||notes.length?'<strong>Check City notices before going</strong>':""}</div>
    <span class="wallHint">Tap to return</span></div>`;
  }
  bindWall(){
   const scene=this.el.querySelector(".wallScene");
   scene.onkeydown=e=>{if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();this.beachDayClick("bdExit")}};
   scene.onpointermove=()=>{scene.classList.add("awake");clearTimeout(this.wallHint);this.wallHint=setTimeout(()=>scene.classList.remove("awake"),2500)};
   scene.onpointermove();
   if(this.wallFocus){scene.focus({preventScroll:true});this.wallFocus=false;}
   this.wallTimer=setInterval(()=>{
    if(document.hidden||this.visibleCard===false||this.motionOff())return;
    const keys=this.data.selected;
    if(keys.length<2)return;
    this.wallSite=keys[(keys.indexOf(this.wallSite)+1)%keys.length];
    this.draw();
   },this.el.dataset.motion==="Lite"?60000:24000);
  }
  dayStage(){
   const {r,plan,sky,fit,day}=this.dayHour(this.dayOffset);
   const [symbol,condition]=sky;
   const metric=(k,t,value)=>`<div>${icon(k,17)}<span>${t}</span><b>${value}</b></div>`;
   const action=this.beachPanel==="sports";
   const showTime=this.dayOffset?date(day)+" · "+r.t.slice(11):"Now · "+this.now.slice(11);
   const art=action?this.activityScene(plan,r):this.livingFrame(plan,r);
   return `<div class="bdHero ${action?"bdActive":""}">
    ${art}<button class="dayHeart" data-a="za:saveMine/${this.slug}" aria-label="Save for me" aria-pressed="${this.myBeaches.includes(this.slug)}">${this.myBeaches.includes(this.slug)?"♥":"♡"}</button><div class="bdWeather">${icon(symbol,18)} ${condition} · ${showTime} SAST</div>
    ${action?"":`<div class="bdHeading"><small>${esc(this.s.region||"Cape Town")}</small><h2>${esc(this.s.name)}</h2></div>`}
    </div><div class="bdMetrics">
    ${metric("sun","Air",fmt(r.temperature_2m,"°C"))}
    ${metric("water","Sea",fmt(r.sea_surface_temperature,"°C"))}
    ${metric("wind","Wind",this.wind(r.wind_speed_10m))}
    ${metric("coast","Swell",fmt(r.swell_wave_height," m"))}</div>
    <div class="bdLine bdFit"><b>${finite(fit.score)?fit.score+"% fit":fit.label}</b><span>${esc(fit.reason)}</span>${btn("bdHour","Details "+icon("arrow",13))}</div>${plan.notes?.length&&finite(fit.score)?this.noticeCaption(this.slug):""}`;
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
   const plan=this.computePlan(t,t.site,t.day,this.now),drive=this.routeMinutes(t.site)??t.travel??0;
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
   if(this.wallSite&&d.selected.includes(this.wallSite))return this.dayWall();
   this.wallSite=null;
   const old=!d.demo&&d.version&&d.version!=="2.3.0";
   const scene=panel==="now"||panel==="sports";
   const beach=panel!=="departure"&&panel!=="map";
   return `<div class="quickDay ${compact?"bdCompact":this.look.dayCinema?"bdCinema":""}">
    <div class="bdLine bdTop"><b>Beach Day</b>
    ${beach?`<select class="quickBeach" aria-label="Forecast favourite">${d.selected.map(k=>`<option value="${esc(k)}" ${k===this.slug?"selected":""}>${esc(d.sites[k].name)}</option>`).join("")}</select>`:"<span></span>"}
    ${btn("bdCompact",compact?"Expand":"Compact",!!compact)}
    ${btn("bdWall","Wall")}
    <button data-a="bdFull" aria-label="Toggle full screen" title="Full screen">⛶</button></div>
    <div class="quickSwitch">${tabs.map(([id,title,key])=>btn("quickPanel:"+id,icon(key,17)+`<span>${title}</span>`,panel===id)).join("")}</div>
    ${old?`<div class="strip warn">Card 2.3.0 · Integration ${esc(d.version)}. After restarting Core, ${btn("bdReload","refresh the dashboard")}.</div>`:""}
    ${this.localWarning()}
    ${scene?`<div class="bdFrame">${this.dayStage()}</div>
      ${panel==="now"&&!compact?`<div class="bdAdvice">${this.dayBrief()}</div>`:""}
      ${this.beachDayTimeline()}${this.dayDetails()}${this.dayFacilities()}`:
     panel==="compare"?this.dayCompare():panel==="map"?this.weatherMap():this.dayReminders()+this.dayDeparture()+this.dayTripIdeas()}
    <output class="bookStatus" role="status"></output>
    <div class="quickLinks">${btn("bdCinema",this.look.dayCinema&&!compact?"Standard layout":"Cinematic layout")}${btn("tab:coast","Open full Beach Watch →")}</div></div>`;
  }
  beachDayClick(cmd,id){
   if(this.expanded)return false;
   switch(cmd){
    case "bdWall":
     this.wallSite=this.slug;this.wallFocus=true;
     this.wallOwnsScreen=!this.shadowRoot.fullscreenElement&&!this.el.classList.contains("bdScreen");
     if(this.wallOwnsScreen)this.beachDayClick("bdFull");
     break;
    case "bdExit":
     this.wallSite=null;
     if(this.wallOwnsScreen){
      if(this.shadowRoot.fullscreenElement===this.el)document.exitFullscreen();
      this.el.classList.remove("bdScreen");
     }
     break;
    case "bdSlot":this.daySlot=id;break;
    case "bdCinema":this.saveView({dayCompact:false,dayCinema:this.look.dayCompact||!this.look.dayCinema});break;
    case "bdWhy":this.dayWhy=!this.dayWhy;break;
    case "bdReset":this.saveView({dayPrefs:{}});break;
    case "bdApply":{
     const panel=this.el.querySelector(".dayForm"),prefs={sports:[]};
     for(const input of panel.querySelectorAll("input,select")){
      if(!input.reportValidity())return true;
      if(input.type==="checkbox"){if(input.checked)prefs.sports.push(input.value);}
      else if(input.value!=="")prefs[input.name]=input.name==="days"?input.value:+input.value;
     }
     if((prefs.from??0)>=(prefs.to??24)||prefs.temp>prefs.maxTemp){
      panel.querySelector("output").textContent="Check the order of your hours and temperatures.";return true;
     }
     this.saveView({dayPrefs:prefs});break;
    }
    case "bdManage":this.expanded=true;this.click("journeys");return true;
    case "bdPhone":case "bdCalendar":
     this.expanded=true;this.dialog=cmd==="bdPhone"?"bell":"house";break;
    case "bdExisting":this.quickPanel="departure";this.showReminders=true;break;
    case "bdAlert":{
     const t=this.trips.find(t=>t.id===id);
     this.showReminders=true;
     if(t)this.editBook({op:"departure_alert",id,enabled:!t.alerts.includes("remind"),route:this.data.phone});
     return true;
    }
    case "bdSave":this.daySave(this.hPicks[+id]);return true;
    case "bdRemind":{
     const p=this.hPicks[+id];if(!p)return true;
     this.expanded=true;this.sessionSelection=p;this.activeSport=p.sport;this.slug=p.k;this.tab="activities";
     this.outing=p.offset;this.bookingIndex=0;this.chosenHour=p.w.rows[0].h;this.dialog="trip";break;
    }
    case "quickPanel":
     if(this.beachPanel==="map"&&this.wxSite){this.slug=this.wxSite;this.dayOffset=this.wxOffset||0;}
     this.showReminders=false;this.quickPanel=id;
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
   this.el.querySelector(".dayReading").textContent=this.dayReading();
   const events=this.el.querySelector(".dayEvents"),opened=events.open;
   events.innerHTML=this.dayEvents(this.dayHour(i));
   events.open=opened;
   range.setAttribute("aria-valuetext",frame.querySelector(".bdWeather").textContent+" · "+this.dayReading());
   for(const b of this.el.querySelectorAll(".bdTicks button"))b.setAttribute("aria-pressed",b.dataset.a==="bdJump:"+i);
  }
  bindBeachDay(){
   if(this.el.querySelector(".wallScene"))return this.bindWall();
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
   q(".dayLayer select").onchange=e=>{this.dayLayer=e.target.value;this.draw();q(".dayLayer select")?.focus({preventScroll:true});};
   range.setAttribute("aria-valuetext",q(".bdWeather").textContent+" · "+this.dayReading());
   range.oninput=()=>{
    if(this.dayTimer)this.beachDayClick("bdPlay");
    cancelAnimationFrame(this.dayFrame);
    this.dayFrame=requestAnimationFrame(()=>this.showDayHour(+range.value));
   };
   const details=q(".dayStatus");
   details.ontoggle=()=>{if(details.isConnected)this.dayOpen=details.open;};
   const frame=q(".bdFrame");
   let start;
   frame.ontouchstart=e=>{start=e.touches.length===1&&e.target.closest(".bdHero")&&!e.target.closest("button")?e.touches[0]:null;};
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
