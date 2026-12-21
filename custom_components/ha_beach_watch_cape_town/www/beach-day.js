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
   this.dayOffset=0;this.dayManual=false;this.dayPeriod=0;this.dayOpen=false;this.daySlot="any";this.daySpan="today";this.wallIdle=false;this.dayTool=null;this.dayTrial=null;this.dayWhy=false;this.showReminders=false;this.wallSite=null;this.dayLayer="fit";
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
  dayMatches(offset,period="any",onlySport=null,trial=null){
   const key=offset+period+(onlySport||"");
   const cache=this.dayRanks??=new Map();
   if(!trial&&cache.has(key))return cache.get(key);
   const prefs=this.look.dayPrefs||{},day=when(this.now,offset*24).slice(0,10);
   const wd=new Date(day+"T12:00Z").getUTCDay(),weekend=wd===0||wd===6;
   if(prefs.days==="weekend"&&!weekend||prefs.days==="weekday"&&weekend)return [];
   const ids=onlySport?[onlySport]:prefs.sports?.length?prefs.sports:this.interests;
   const rows=[],start=Math.max(prefs.from??0,period==="pm"?12:0),end=Math.min(prefs.to??24,period==="am"?12:24);
   for(const k of trial?[trial.k]:this.data.selected){
    const travel=trial?trial.drive:this.travelFor(k),km=this.fromHome(k);
    if(prefs.drive&&((!trial&&!travel)||travel>prefs.drive)||prefs.radius&&(km==null||km>prefs.radius))continue;
    const ready=trial?trial.arrival:this.readyAt(k,this.prepMinutes);
    if(ready.slice(0,10)>day)continue;
    for(const sport of ids){
     const rule=this.ruleFor(k,sport),plan=this.computePlan(rule,k,day,ready);
     const windows=[];
     for(const session of plan.windows){
      let window=null;
      for(const r of session.rows){
       const a=Math.max(r.start,start*60),b=Math.min(r.end,end*60);
       if(b<=a||!this.dayWithin(r)){window=null;continue}
       if(!window||window.end!==a){window={start:a,end:b,rows:[]};windows.push(window)}
       window.rows.push({...r,start:a,end:b});window.end=b;
      }
     }
     const w=this.bestSlice({windows},rule.profile.duration);
     if(!w||w.score<50)continue;
     const journal=this.journalMatch(k,sport),coast=this.exposure(k,sport,w.rows);
     rows.push({k,w,day,sport,rule,plan,travel,km,offset,journal,coast,suggested:true,finder:true,
      rank:w.score+coast.adjust-Math.min(30,(travel||km||0)/5)+(journal?.boost||0)});
    }
   }
   rows.sort((a,b)=>b.rank-a.rank||a.w.start-b.w.start);
   if(!trial)cache.set(key,rows);return rows;
  }
  dayWithin(r){
   const p=this.look.dayPrefs||{};
   return (p.temp==null||finite(r.temperature_2m)&&r.temperature_2m>=p.temp)
    &&(p.maxTemp==null||finite(r.temperature_2m)&&r.temperature_2m<=p.maxTemp)
    &&(!p.wind||finite(r.wind)&&r.wind<=p.wind);
  }
  // Tie-break only after a session clears the activity and notice filters.
  exposure(k,sport,rows){
   const face=this.data.sites[k].facing,first=rows[0];
   const angle=(a,b)=>Math.abs((a-b+540)%360-180);
   const direct=r=>finite(face)&&finite(r.swell_wave_direction)?angle(face,r.swell_wave_direction):null;
   const lee=r=>["clifton-second-beach","clifton-fourth-beach"].includes(k)&&finite(r.wind_direction_10m)&&angle(r.wind_direction_10m,135)<=22.5;
   const dry=["dog","run","photo","family"].includes(sport);
   let adjust=0;
   for(const r of rows){
    const a=direct(r),head=r.shore?.delta;
    if(head!=null&&finite(r.wind)&&dry&&head<60)adjust-=Math.min(2,r.wind/9);
    if(dry&&lee(r)&&r.wind>5)adjust+=2;
    if(a!=null&&a<=55&&finite(r.swell_wave_height)){
     if(["family","swim","sup","kayak","snorkel"].includes(sport))adjust-=Math.min(3,2*r.swell_wave_height);
     if(sport==="surf"&&r.swell_wave_height>=.5)adjust+=1;
    }
   }
   const a=direct(first),label=first.shore?.delta==null?"Wind angle unknown":first.shore.label+" wind";
   return {adjust:adjust/rows.length,label:label+(a==null?" · Swell direction unknown":a<=55?" · Swell faces beach":a<=90?" · Angled swell":" · Indirect swell angle"),lee:dry&&lee(first)};
  }
  daySignal(p){
   const {k,w,rule,day}=p,d=this.data,past=d.runs?.[k]||[];
   const feeds=["air","marine"],now=Date.parse(d.demo?d.now:new Date().toISOString());
   const ages=feeds.map(key=>{
    const feed=d.health?.[key],age=Math.max(0,Math.floor((now-Date.parse(feed?.last))/60000));
    return feed?.stale||feed?.error||!d[key]?.[k]?"Unavailable":!finite(age)?"Age unknown":age<=0?"just now":age<60?age+"m ago":Math.floor(age/60)+"h ago";
   });
   const age="Weather "+ages[0]+" · Marine "+ages[1];
   let total=1,matched=1,change="";
   for(const patch of past.slice(0,2)){
    if(!w.rows.every(r=>patch[r.t]))continue;
    const source={...d};
    for(const feed of feeds){
     const batch=d[feed][k],hours={...batch.hours};
     for(const [stamp,values] of Object.entries(patch)){
      const row=hours[stamp];
      if(!row)continue;
      for(const [key,v] of Object.entries(values)){
       const marine=/^(sea_|swell_|wind_wave_)/.test(key);
       if(marine===(feed==="marine"))hours[stamp]={...hours[stamp],[key]:v};
      }
     }
     source[feed]={[k]:{...batch,hours}};
    }
    const old=this.computePlan(rule,k,day,this.readyAt(k,this.prepMinutes),source);
    const rows=w.rows.map(r=>old.hours[r.h]);
    if(rows.some(r=>r.reason==="Incomplete forecast"))continue;
    if(patch===past[0]){
     const values=[];
     // Compare each metric at the same hour. Show the biggest shift during the session.
     for(const [field,name,unit,precision] of [["wind_speed_10m","Wind"," km/h",0],["wind_gusts_10m","Gusts"," km/h",0],
       ["swell_wave_height","Swell"," m",1],["temperature_2m","Air","°C",1],["sea_surface_temperature","Sea","°C",1],
       ["precipitation_probability","Rain","%",0],["uv_index","UV","",1]]){
      let biggest=0,text="";
      rows.forEach((r,i)=>{
       const a=r[field],b=w.rows[i][field];
       if(!finite(a)||!finite(b))return;
       const delta=Math.abs(+a.toFixed(precision)- +b.toFixed(precision));
       if(delta>biggest){
        biggest=delta;
        text=`<div class="bdLine"><span>${name} · ${r.t.slice(11,16)}</span><b>${a.toFixed(precision)} → ${b.toFixed(precision)}${unit}</b></div>`;
       }
      });
      if(text)values.push(text);
     }
     const before=rows.every(r=>finite(r.score)&&this.dayWithin(r))?Math.round(rows.reduce((s,r)=>s+r.score,0)/rows.length):null;
     const fit=before==null?"Outside limits → "+w.score+"% fit":before===w.score?"Fit unchanged at "+w.score+"%":"Fit "+before+"% → "+w.score+"%";
     change=`<section class="bdChanges"><b>Since the previous refresh</b><p>${fit} · Same session</p>${values.join("")||"No change in the displayed readings."}</section>`;
    }
    total++;
    if(rows.every(r=>finite(r.score)&&this.dayWithin(r))&&rows.reduce((s,r)=>s+r.score,0)/rows.length>=49.5)matched++;
   }
   const label=ages.includes("Unavailable")?"Check feeds":total===1?"Building history":matched===total?"Consistent":"Changing";
   const detail=total===1?"Waiting for another comparable weather and marine refresh.":`${matched} of ${total} forecast pairs matched this session under current limits and notices.`;
   return `<details class="bdConfidence"><summary><span class="signalDots">${"●".repeat(matched)}${"○".repeat(total-matched)}</span> ${label} <small>${age}</small></summary>${change}<p>${detail} This compares the same hours and grid over the latest refreshes. It measures consistency, not the chance of good conditions.</p></details>`;
  }
  dayContrast(a,b){
   const diff=a.w.score-b.w.score,mins=a.travel&&b.travel?a.travel-b.travel:null;
   const wind=a.w.rows[0].wind_speed_10m-b.w.rows[0].wind_speed_10m;
   const facts=[diff?Math.abs(diff)+" fit points "+(diff>0?"higher":"lower"):"Equal fit"];
   if(mins)facts.push(Math.abs(mins)+" min "+(mins>0?"more":"less")+" travel");
   if(finite(wind)&&Math.abs(wind)>1)facts.push(this.wind(Math.abs(wind))+(wind>0?" stronger":" lighter")+" wind");
   return facts.join(" · ")+" vs "+esc(b.plan.site.name);
  }
  daySummary(p){
   const {w,travel,plan,sport,offset}=p,r=w.rows[0],last=w.rows.at(-1);
   const diff=last.wind_speed_10m-r.wind_speed_10m;
   const trend=!finite(diff)||Math.abs(diff)<3?"":diff>0?", picking up":", easing";
   const depart=travel?` Leave at ${this.departure(p).leave} for a ${travel}-minute drive.`:" Travel time unset.";
   const light=plan.sun?.[1],end=light?+light.slice(11,13)*60+ +light.slice(14,16)-w.end:null;
   const water=["swim","sup","surf","snorkel","kayak","kite","sail"].includes(sport);
   const feel=water&&finite(r.sea_surface_temperature)?` Water around ${fmt(r.sea_surface_temperature,"°C")}, with ${fmt(r.swell_wave_height," m")} swell.`:"";
   const timing=end!=null&&end>=0&&end<=45?` ${end?"Only "+end+" min until sunset after this session.":"This session ends at sunset."}`:"";
   const prep=travel&&this.prepMinutes?` Start getting ready at ${this.departure(p).pack}.`:"";
   const line=`For ${sports[sport].toLowerCase()} ${offset?"tomorrow":"today"}, try ${esc(plan.site.name)} at ${clock(w.start)}. Expect ${fmt(r.temperature_2m,"°C")} air and ${this.wind(r.wind_speed_10m)} wind${trend}.${feel}${prep}${depart}${timing}`;
   return `<div class="dayWords">${line}</div>${this.daySignal(p)}`;
  }
  dayAlternatives(){
   const t=[...this.trips].sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start)[0];
   if(!t||!this.data.selected.includes(t.site))return "";
   const offset=this.daysFromNow(t.day);
   if(offset<0||offset>6||t.day+"T"+clock(t.start)<=this.now)return "";
   const plan=this.computePlan(t,t.site,t.day,this.now);
   const current=plan.windows.find(w=>w.start<=t.start&&w.end>=t.end);
   const rows=plan.hours.filter(r=>r.h*60<t.end&&(r.h+1)*60>t.start);
   const score=current?Math.round(rows.reduce((v,r)=>v+r.score,0)/rows.length):null;
   const drop=(t.initial??t.score)-score;
   if(current&&drop<5)return "";
   const why=current?"Fit down "+drop+" points":rows.find(r=>r.reason)?.reason||plan.reason||"Timing no longer matches";
   const options=this.dayMatches(offset,"any",t.sport).filter(p=>p.k!==t.site||p.w.end<=t.start||p.w.start>=t.end);
   const list=[options.find(p=>p.k!==t.site),options.find(p=>p.k===t.site),
    this.dayMatches(offset).find(p=>p.sport!==t.sport&&p.k===t.site),
    offset<6?this.dayMatches(offset+1,"any",t.sport)[0]:null].filter(p=>p&&(!current||p.w.score>score));
   return `<section class="coastSwap"><b>Recheck ${esc(plan.site.name)} · ${esc(why)}</b>
    <p>${list.length?"Other matches for your preferences. Your trip stays unchanged.":"No better matching session found. Review your trip before leaving."}</p>
    ${list.slice(0,3).map(p=>this.sessionLink(p," · "+(p.day!==t.day?"Next day":p.k!==t.site?"Different beach":p.sport!==t.sport?"Different activity":"Different time"))+this.noticeCaption(p.k)).join("")}</section>`;
  }
  dayWeek(){
   const span=this.daySpan||"today";
   const head=`<div class="dayPeriods weekChoice">${[["today","Next trips"],["weekend","Weekend"],["week","7 days"]].map(([k,n])=>btn("bdSpan:"+k,n,span===k)).join("")}</div>`;
   if(span==="today")return head;
   const rows=[];
   for(let i=0;i<7;i++){
    const day=when(this.now,24*i).slice(0,10),wd=new Date(day+"T12:00Z").getUTCDay();
    if(span==="weekend"&&wd!==0&&wd!==6)continue;
    const p=this.dayMatches(i)[0],label=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][wd];
    const known=this.data.selected.some(k=>this.data.air?.[k]?.sun?.[day]);
    const saved=p&&this.trips.some(t=>t.day===day&&t.site===p.k&&t.start===p.w.start&&t.sport===p.sport);
    rows.push(`<div class="coastDate"><b>${label}<small>${date(day)}</small></b>${p?`<div>${this.sessionLink(p)}${this.noticeCaption(p.k)}</div>${saved?'<span class="coastSaved">✓ Saved</span>':btn("bdSave:"+(this.hPicks.length-1),"Save trip")}`:`<small>${known?"No match within your limits":"Awaiting forecast"}</small>`}</div>`);
   }
   return head+`<section class="coastWeek"><b>${span==="week"?"Best session each day":"Weekend sessions"} · SAST</b><small>Next seven days · Concierge preferences apply</small>${rows.join("")}</section>`;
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
  dayTools(){
   const toolbar=`<div class="bdToolbar">${[["explore","Beach Explorer","coast"],["trial","What if?","clock"],["life","Beach life","activities"]].map(([key,name,symbol])=>btn("bdTool:"+key,icon(symbol,16)+name,this.dayTool===key)).join("")}</div>`;
   if(!this.dayTool)return toolbar;
   const close=btn("bdTool:close","Close");
   if(this.dayTool==="life"){
    const level=this.look.wildlife==="Beachgoers"?this.look.crowd||"Quiet":this.look.wildlife||"Wildlife";
    return toolbar+`<section class="dayLab"><div class="bdLine"><b>Beach life</b>${close}</div>
     <div class="lifeModes">${["Off","Wildlife","Quiet","Busy"].map(v=>btn("bdLife:"+v,v,v===level)).join("")}</div>
     <small>Quiet adds walkers. Busy adds runners, umbrellas and swimmers in suitable scenes. Illustrations only. Lite and reduced motion pause the animations.</small></section>`;
   }
   const keys=this.data.selected;
   if(this.dayTool==="explore"){
    const picks=this.dayMatches(0,"any",this.activity);
    return toolbar+`<section class="dayLab"><div class="bdLine"><b>${sports[this.activity]} · Today</b>
     <span>${btn("bdScroll:prev","←") }${btn("bdScroll:next","→")}${close}</span></div>
     <div class="beachReel" aria-label="Browse forecast favourites">${keys.map(k=>{
      const s=this.data.sites[k],p=picks.find(q=>q.k===k),a=this.artFor(k),r=this.data.air?.[k]?.hours?.[when(this.now,0)];
      const facilities=[s.wc?.length||s.visitor?.toilets?"Toilets":"",s.nearby?.parking||s.visitor?.parking?"Parking":"",s.visitor?.shower||s.nearby?.shower?"Showers":""].filter(Boolean);
      const notices=this.dayNotices(k);
      const status=notices?.length?"Review notice":!r?"Forecast missing":p?clock(p.w.start)+" · "+p.w.score+"% fit":"No match today";
      return btn("bdExplore:"+k,`<div class="findArt">${landscape(a,true)}<strong>${status}</strong></div>
       <b>${this.myBeaches.includes(k)?"♥ ":""}${esc(s.name)}</b><span>${fmt(r?.temperature_2m,"°C")} · ${this.wind(r?.wind_speed_10m)} wind</span>
       <small>${facilities.join(" · ")||"Check facilities"}</small>`,k===this.slug);
     }).join("")}</div><small>Swipe or choose a beach to open its forecast. Facility listings do not confirm availability.</small></section>`;
   }
   const k=this.slug,s=this.data.sites[k],lead=this.dayMatches(0,"any",this.activity).find(p=>p.k===k);
   const now=+this.now.slice(11,13)*60+ +this.now.slice(14,16);
   const earliest=now+this.prepMinutes;
   const initial=lead?Math.max(earliest,lead.w.start-lead.travel):earliest;
   const v=this.dayTrial?.k===k?this.dayTrial:{sport:this.activity,drive:this.travelFor(k)||0,leave:clock(initial%1440),offset:initial>=1440?1:0};
   return toolbar+`<section class="dayLab"><div class="bdLine"><b>What if I leave later? · ${esc(s.name)}</b>${close}</div>
    <div class="trialGrid"><label>Day<select name="offset"><option value="0" ${!v.offset?"selected":""}>Today</option><option value="1" ${v.offset?"selected":""}>Tomorrow</option></select></label>
    <label>Leave · SAST<input name="leave" type="time" value="${esc(v.leave)}" required></label>
    <label>Drive · min<input name="drive" type="number" min="0" max="240" step="1" value="${v.drive}" required></label>
    <label>Activity<select name="sport">${Object.entries(sports).map(([id,n])=>`<option value="${id}" ${v.sport===id?"selected":""}>${n}</option>`).join("")}</select></label></div>
    <output class="trialResult" aria-live="polite"></output>
    <small>Preview only · Uses your limits. Enter 0 for no drive. Saved plans and reminders stay unchanged.</small></section>`;
  }
  tryDeparture(grid){
   const q=n=>grid.querySelector(`[name="${n}"]`),out=grid.nextElementSibling;
   if([...grid.querySelectorAll("input")].some(node=>!node.validity.valid)){
    out.textContent="Enter a departure time and a drive of 0 to 240 minutes.";return;
   }
   const [leave,sport]=[q("leave").value,q("sport").value],drive=+q("drive").value,offset=+q("offset").value,k=this.slug;
   const start=when(this.now,24*offset).slice(0,10)+"T"+leave;
   this.dayTrial={k,leave,drive,sport,offset};
   if(start<this.now){out.textContent="Choose a future departure time.";return}
   const arrival=new Date(Date.parse(start+"Z")+drive*60000).toISOString().slice(0,16);
   const day=arrival.slice(0,10),minute=+arrival.slice(11,13)*60+ +arrival.slice(14);
   const p=this.dayMatches(this.daysFromNow(day),"any",sport,{k,drive,arrival})[0];
   const prep=Date.parse(start+"Z")-this.prepMinutes*60000<Date.parse(this.now+"Z")?"Less preparation time than usual. ":"";
   const detail=!this.data.air?.[k]?.sun?.[day]||!this.data.marine?.[k]?"Forecast unavailable.":!p?"No matching session after arrival. Try an earlier time or a different activity.":
     `<b>${clock(p.w.start)}–${clock(p.w.end)} · ${p.w.score}% fit</b>${p.w.start>minute?"Starts "+(p.w.start-minute)+" min after arrival.":"Matches on arrival."} ${esc(this.forecastSentence(p))}`;
   out.innerHTML=`<strong>Arrive ${date(day)} · ${arrival.slice(11)}</strong>${prep}${detail}${this.noticeCaption(k)}`;
  }
  dayBrief(){
   const slot=this.daySlot||"any",today=this.dayMatches(0,slot),tomorrow=this.dayMatches(1,slot);
   const list=today.length?today:tomorrow,lead=list[0];
   const other=list.find(p=>p.k!==lead?.k);
   const head=`<div class="bdLine dayBriefTop"><b>${icon("best",16)} Beach Concierge</b>${this.dayPrefsPanel()}</div>
    <div class="dayPeriods">${[["any","Best time"],["am","Morning"],["pm","Afternoon"]].map(([id,name])=>btn("bdSlot:"+id,name,slot===id)).join("")}</div>`;
   if(!lead)return head+`<p>No match today or tomorrow for this time. Try another period or check your preferences.</p>${btn("tab:week","Check the week →")}`;
   const i=this.hPicks.push(lead)-1;
   const second=tomorrow[0],diff=second?.w.score-lead.w.score;
   const saved=this.trips.find(t=>t.site===lead.k&&t.sport===lead.sport&&t.day===lead.day&&t.start===lead.w.start);
   return head+`<div class="bdPick"><div><small>${lead.offset?"TOMORROW":"TODAY"} · ${clock(lead.w.start)}–${clock(lead.w.end)}</small>
    <b>${esc(lead.plan.site.name)} · ${sports[lead.sport]}</b></div>
    ${btn("hPick:"+i,`<strong>${lead.w.score}%</strong> Review ${icon("arrow",13)}`,null,"bdReview")}</div>
    ${this.daySummary(lead)}${this.noticeCaption(lead.k)}
    <div class="dayActions">${saved?btn("quickPanel:departure","View trips →"):btn("bdSave:"+i,"Save trip")}${btn("bdWhy","Why here?",!!this.dayWhy)}${saved?btn("bdExisting:"+saved.id,"Reminders"):btn("bdRemind:"+i,"Reminders")}</div>
    ${this.dayWhy?`<p class="dayExplain">${esc(this.forecastSentence(lead))} ${lead.travel?lead.travel+" min travel.":finite(lead.km)?fmt(lead.km," km",0)+" from home.":""} Ranked by activity fit, coast exposure and travel or distance${lead.journal?.boost?" with your journal preferences":""}. ${lead.coast.label}. ${lead.coast.lee?'<a href="https://www.capetown.travel/clifton/" target="_blank" rel="noopener noreferrer">Clifton has some shelter from SE wind</a>. ':""}Forecast fit only.${other?"<br>"+this.dayContrast(lead,other):""}</p>`:""}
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
   const best=hours.findIndex(h=>h.fit.score===peak);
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
    <div class="bdPeak">${best<0?"No matching hours in this forecast":btn("bdPeak:"+best,"Best hour · "+date(hours[best].day)+" "+hours[best].r.t.slice(11,16)+" · "+peak+"% ↗")}</div>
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
  wallSleeping(){
   return !!this.c.wall_presence&&this.h?.states?.[this.c.wall_presence]?.state==="off";
  }
  updateWallTrip(){
   const box=this.el.querySelector(".wallTrip");
   if(!box)return;
   const t=this.trips.filter(t=>this.data.selected.includes(t.site)).sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start)[0];
   if(!t){box.textContent="";return}
   if(this.needsTripReview(t)){
    box.textContent=this.data.sites[t.site].name+" · Recheck before leaving";
    return;
   }
   const mins=this.daysFromNow(t.day)*1440+t.start-(+this.now.slice(11,13)*60 + +this.now.slice(14,16));
   const travel=this.routeMinutes(t.site)??t.travel??0,left=mins-travel;
   const label=mins<=0?"In progress":!travel?"Starts in":left<=0?"Time to leave":"Leave in";
   const n=travel?left:mins;
   box.textContent=`${this.data.sites[t.site].name} · ${label}${n>0?" "+(n>=60?Math.floor(n/60)+"h ":"")+(n%60)+"m":""}`;
  }
  wallSeconds(){
   const speed=Number(this.look.wallSeconds||this.c.wall_seconds);
   return speed>=10&&speed<=300?speed:this.el.dataset.motion==="Lite"?60:24;
  }
  wallOptions(){
   const s=this.look.wallSeconds;
   return `<details class="wallOptions"><summary>Wall settings</summary><label>Seconds per beach
    <select aria-label="Wall rotation">${[0,10,20,30,60,120,300].map(n=>`<option value="${n}" ${Number(s||0)===n?"selected":""}>${n||"Default"}</option>`).join("")}</select></label>
    <small>Dims after sunset. ${this.motionOff()?"Automatic rotation is off with reduced motion.":"Rotates every "+this.wallSeconds()+" seconds."} ${this.c.wall_presence?"Presence sensor enabled.":"Optional presence sensor in the Home Assistant card editor."}</small></details>`;
  }
  dayWall(){
   this.wallIdle=this.wallSleeping();
   const shell='role="button" tabindex="0" aria-label="Return to Beach Day" data-a="bdExit"';
   if(this.wallIdle)return `<div class="wallScene wallIdle" ${shell}><span class="wallHint">Paused · No presence detected · Tap to return</span></div>`;
   const k=this.wallSite,s=this.data.sites[k],time=this.now;
   const plan=this.personalPlan(k,this.activity,time.slice(0,10)),r=plan.hours[+time.slice(11,13)];
   const options=this.dayMatches(0).filter(p=>p.k===k);
   if(!options.length)options.push(...this.dayMatches(1).filter(p=>p.k===k));
   const pick=options[(this.wallRound||0)%Math.max(1,options.length)];
   const notes=this.dayNotices(k),night=plan.sun?.[0]&&(time<plan.sun[0]||time>=plan.sun[1]);
   const notice=!notes?"City notices unavailable":notes.map(n=>n.title).join(" · ");
   return `<div class="wallScene ${night?"wallNight":""}" ${shell}>
    ${this.livingFrame(plan,{...r,t:time})}
    <div class="wallTime"><small>${date(plan.day)} · SAST</small><b>${time.slice(11)}</b><span class="wallTrip"></span></div>
    <div class="wallBeach"><small>${esc(s.region||"Cape Town")} · ${status({...r,t:time},plan.sun)[1]}</small>
     <h2>${esc(s.name)}</h2><div>${fmt(r.temperature_2m,"°C")} air &nbsp; ${fmt(r.sea_surface_temperature,"°C")} sea &nbsp; ${this.wind(r.wind_speed_10m)} wind &nbsp; ${fmt(r.swell_wave_height," m")} swell</div>
     <p>${pick?(pick.offset?"Tomorrow · ":"Today · ")+sports[pick.sport]+" · "+clock(pick.w.start)+"–"+clock(pick.w.end)+" · "+pick.w.score+"% fit":"No matching session today"}</p>
     ${notice?`<strong>${esc(notice.length>130?notice.slice(0,126)+"…":notice)}</strong>`:""}</div>
    <div class="wallSequence" aria-hidden="true">${this.data.selected.map(key=>`<i class="${key===k?"current":""}"></i>`).join("")}</div>
    <span class="wallHint">Tap to return</span></div>`;
  }
  bindWall(){
   const scene=this.el.querySelector(".wallScene");
   scene.onkeydown=e=>{if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();this.beachDayClick("bdExit")}};
   if(this.wallFocus){scene.focus({preventScroll:true});this.wallFocus=false;}
   if(this.wallIdle)return;
   this.updateWallTrip();
   scene.onpointermove=()=>{scene.classList.add("awake");clearTimeout(this.wallHint);this.wallHint=setTimeout(()=>scene.classList.remove("awake"),2500)};
   scene.onpointermove();
   if(this.motionOff())return;
   this.wallTimer=setInterval(()=>{
    if(document.hidden||this.visibleCard===false||this.motionOff())return;
    const keys=this.data.selected;
    if(!keys.length)return;
    const next=(keys.indexOf(this.wallSite)+1)%keys.length;
    if(!next)this.wallRound=(this.wallRound||0)+1;
    this.wallSite=keys[next];
    this.draw();
   },this.wallSeconds()*1000);
  }
  blendWall(old){
   const fresh=this.el.querySelector(".wallScene:not(.wallIdle) .actionStage");
   if(!fresh||!old||this.motionOff()||this.el.dataset.motion==="Lite")return;
   old.querySelectorAll("bwza-action,bwza-surf").forEach(x=>x.remove());
   old.setAttribute("aria-hidden","true");old.style.animation="none";
   fresh.after(old);
   const fade=old.animate([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(1.028)"}],{duration:1950,easing:"ease-in-out",fill:"forwards"});
   fade.onfinish=()=>old.remove();
  }
  beachSheet(){
   const card=this.el.querySelector(".quickDay");
   if(!card||card.querySelector(".beachSheet"))return;
   if(this.dayTimer)this.beachDayClick("bdPlay");
   const sheet=document.createElement("dialog"),hour=this.dayHour(this.dayOffset);
   sheet.className="beachSheet";sheet.setAttribute("aria-label","Beach details");
   sheet.innerHTML=`<div class="sheetGrip"><div class="bdLine"><b>${esc(this.s.name)}</b>${btn("bdDismiss","Close")}</div>
     <small>${date(hour.day)} · ${hour.r.t.slice(11)} SAST · ${hour.sky[1]}</small></div>
     <div class="sheetNumbers">${[["Air",fmt(hour.r.temperature_2m,"°C")],["Sea",fmt(hour.r.sea_surface_temperature,"°C")],["Wind",this.wind(hour.r.wind_speed_10m)],["Swell",fmt(hour.r.swell_wave_height," m")],["UV",fmt(hour.r.uv_index,"")],["Rain",fmt(hour.r.precipitation_probability,"%")]].map(([n,v])=>`<div>${n}<b>${v}</b></div>`).join("")}</div>
     ${this.noticeCaption(this.slug)}<details class="dayEvents" open>${this.dayEvents(hour)}</details>
     ${this.dayDetails()}${this.dayFacilities()}`;
   card.append(sheet);sheet.querySelector(".dayFacilities").open=true;
   const grip=sheet.querySelector(".sheetGrip");let start;
   grip.ontouchstart=e=>{start=e.touches[0].clientY};
   grip.ontouchend=e=>{if(e.changedTouches[0].clientY-start>45)sheet.close()};
   sheet.onclose=()=>sheet.remove();
   sheet.showModal();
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
   const ranked=this.dayMatches(offset,"any",this.activity),win=ranked[0];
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
      <div class="coastEdge">${ranked[1]?this.dayContrast(win,ranked[1]):"Only matching beach"} · ${win.coast.label}</div>
      <p>${esc(this.forecastSentence(win))} ${win.travel?"Leave at "+this.departure(win).leave+".":""}</p>
      <div class="pairTiles">${rows}</div><small>Best matching sessions across ${keys.length} favourites. Ranking accounts for fit, coast exposure, travel or distance and any journal preferences. Select a beach to review the session.</small>`:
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
   const old=!d.demo&&d.version&&d.version!=="2.5.0";
   const scene=panel==="now"||panel==="sports";
   const beach=panel!=="departure"&&panel!=="map";
   return `<div class="quickDay ${compact?"bdCompact":this.look.dayCinema?"bdCinema":""}">
    <div class="bdLine bdTop"><b>Beach Day</b>
    ${beach?`<select class="quickBeach" aria-label="Forecast favourite">${d.selected.map(k=>`<option value="${esc(k)}" ${k===this.slug?"selected":""}>${esc(d.sites[k].name)}</option>`).join("")}</select>`:"<span></span>"}
    ${btn("bdCompact",compact?"Expand":"Compact",!!compact)}
    ${btn("bdWall","Wall")}
    <button data-a="bdFull" aria-label="Toggle full screen" title="Full screen">⛶</button></div>
    <div class="quickSwitch">${tabs.map(([id,title,key])=>btn("quickPanel:"+id,icon(key,17)+`<span>${title}</span>`,panel===id)).join("")}</div>
    ${old?`<div class="strip warn">Card 2.5.0 · Integration ${esc(d.version)}. After restarting Core, ${btn("bdReload","refresh the dashboard")}.</div>`:""}
    ${this.localWarning()}
    ${panel==="now"&&!compact?this.dayTools():""}
    ${scene?`<div class="bdFrame">${this.dayStage()}</div><button class="bdGrip" data-a="bdSheet" aria-label="Open beach details">⌃ &nbsp; Beach details</button>
      ${panel==="now"&&!compact?`<div class="bdAdvice">${this.dayBrief()}</div>`:""}
      ${this.beachDayTimeline()}${this.dayDetails()}${this.dayFacilities()}`:
     panel==="compare"?this.dayCompare():panel==="map"?this.weatherMap():this.dayWeek()+(this.daySpan&&this.daySpan!=="today"?"":this.dayAlternatives()+this.dayReminders()+this.dayDeparture()+this.dayTripIdeas())}
    <output class="bookStatus" role="status"></output>
    <div class="quickLinks">${this.wallOptions()}${btn("bdCinema",this.look.dayCinema&&!compact?"Standard layout":"Cinematic layout")}${btn("tab:coast","Open full Beach Watch →")}</div></div>`;
  }
  beachDayClick(cmd,id){
   if(this.expanded)return false;
   switch(cmd){
    case "bdTool":this.dayTool=id==="close"||this.dayTool===id?null:id;break;
    case "bdLife":
     this.saveView(["Off","Wildlife"].includes(id)?{wildlife:id}:{wildlife:"Beachgoers",crowd:id});break;
    case "bdScroll":{
     const rail=this.el.querySelector(".beachReel");
     rail?.scrollBy({left:(id==="next"?1:-1)*rail.clientWidth*.82,behavior:this.motionOff()?"instant":"smooth"});return true;
    }
    case "bdExplore":
     if(!this.data.selected.includes(id))return true;
     this.slug=id;this.rememberBeach(id);this.dayOffset=0;this.sessionSelection=null;this.dayTool=null;break;
    case "bdSheet":this.beachSheet();return true;
    case "bdDismiss":this.el.querySelector(".beachSheet")?.close();return true;
    case "bdWall":
     this.wallSite=this.slug;this.wallRound=0;this.wallFocus=true;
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
    case "bdSpan":this.daySpan=id;break;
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
    case "bdExisting":this.daySpan="today";this.quickPanel="departure";this.showReminders=true;break;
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
     this.dayTool=null;this.showReminders=false;this.quickPanel=id;this.daySpan="today";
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
    case "bdPeak":case "bdJump":if(this.dayTimer)this.beachDayClick("bdPlay");this.showDayHour(+id);return true;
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
   const trial=q(".trialGrid");
   if(trial){trial.oninput=()=>this.tryDeparture(trial);this.tryDeparture(trial)}
   const speed=q(".wallOptions select");
   if(speed)speed.onchange=()=>{this.saveView({wallSeconds:+speed.value});this.draw();this.el.querySelector(".wallOptions").open=true;};
   const grip=q(".bdGrip");
   if(grip){
    let y;
    grip.ontouchstart=e=>{y=e.touches[0].clientY};
    grip.ontouchend=e=>{if(y-e.changedTouches[0].clientY>32){e.preventDefault();this.beachSheet()}};
   }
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
