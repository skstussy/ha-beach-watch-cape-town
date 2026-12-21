// SAST, using only the planner's current snapshot.
export function horizon(Base,{sports,fmt,esc,date,icon,landscape,root,project,reliefBounds,compass,panorama}){
 const pad=n=>String(n).padStart(2,"0"),hm=m=>pad(Math.floor(m/60))+":"+pad(m%60);
 const shift=(stamp,h)=>new Date(Date.parse(stamp.slice(0,13)+":00Z")+3600000*h).toISOString().slice(0,16);
 const stamp=(now,i)=>shift(now,24*i).slice(0,10);
 const btn=(a,text,on)=>`<button type="button" data-a="${a}" ${on==null?"":`aria-pressed="${!!on}"`}>${text}</button>`;
 const layers={wind:"Wind",waves:"Swell",sea:"Sea °C",rain:"Rain",clouds:"Cloud",fit:"Activity fit"};
 return class Horizon extends Base{
  get homePrefs(){return this.book.home_view||{}}
  get pinList(){return (this.homePrefs.pins||[]).filter(k=>this.data.sites[k])}
  get homeMode(){return this.homePrefs.layout||"Standard"}
  get mainPanel(){return !this.c.variant&&!this.c.compact&&!this.c.widget}
  applyHome(){
   if(!this.mainPanel||this.homeLoaded)return;
   this.homeLoaded=true;
   const p=this.homePrefs,last=p.sync&&this.book.resume;
   if(last&&this.data.sites[last.site]&&!this.c.start&&!this.c.tab){
    this.slug=last.site;this.tab=last.tab;
   }
   this.lastLocation=[this.slug||this.data.selected[0],this.tab].join("/");
  }
  syncView(){
   if(!this.mainPanel||this.c.start||this.c.tab||!this.homePrefs.sync||this.data.demo||!this.homeLoaded||this.dialog)return;
   const site=this.slug,tab=this.tab,key=site+"/"+tab;
   if(this.lastLocation===key)return;
   clearTimeout(this.homeTimer);
   const user=this.user;
   this.homeTimer=setTimeout(async()=>{
    if(!this.isConnected||user!==this.user||!this.homePrefs.sync||this.tab!==tab||this.slug!==site)return;
    try{
     await this.h.callWS({type:"ha_beach_watch_cape_town/dashboard",action:"planner",edit:{op:"resume",site,tab}});
     if(this.user===user)this.lastLocation=key;
    }catch{if(this.user===user)this.lastLocation=null}
   },550);
  }
  homeShelf(){
   const pins=this.pinList,ids=this.homePrefs.sports||[];
   return `<div class="homeShelf"><div class="hBar">${btn("dialog:arrange",icon("tune",15)+" Set up Today")}${btn("dialog:gallery","Card gallery")}${this.trips.length?btn("openJourney","Trip mode"):""}</div>
   ${pins.length||ids.length?`<div class="pinRail">${pins.map(k=>btn("site:"+k,icon("star",13)+" "+esc(this.data.sites[k].name),k===this.slug)).join("")}${ids.map(id=>btn("pinSport:"+id,sports[id])).join("")}</div>`:""}</div>`;
  }
  arrange(){
   const check=(name,k,label,on)=>`<label class="check"><input name="${name}" type="checkbox" value="${esc(k)}" ${on?"checked":""}>${esc(label)}</label>`;
   const p=this.homePrefs,keys=[...new Set([...this.pinList,this.slug,...this.myBeaches,...this.data.selected,...Object.keys(this.data.sites).sort((a,b)=>this.data.sites[a].name.localeCompare(this.data.sites[b].name))])];
   return `<form class="setToday"><h4>1 · Pick a layout</h4>
    ${Object.entries({Compact:"Concierge and essentials",Standard:"Panorama and daily briefing",Cinematic:"Full-width scene with hourly forecasts"}).map(([k,v])=>`<label class="layoutTile"><input type="radio" name="layout" value="${k}" ${this.homeMode===k?"checked":""}><span><b>${k}</b><small>${v}</small></span></label>`).join("")}
    <h4>2 · Pin up to six beaches</h4><input type="search" placeholder="Filter by name" aria-label="Filter beach pins" class="pinSearch">
    <div class="pinOptions">${keys.filter(k=>this.data.sites[k]).map(k=>check("pins",k,this.data.sites[k].name,this.pinList.includes(k))).join("")}</div>
    <h4>3 · Pin activities</h4><div class="crewOptions">${Object.entries(sports).map(([k,v])=>check("sports",k,v,p.sports?.includes(k))).join("")}</div>
    <p>Layout and pins follow your Home Assistant account. Concierge uses your pinned activities first.</p>
    ${check("sync","yes","Resume my beach and tab across devices on cards without a configured start or tab",p.sync)}
    ${check("share","yes","Share my pinned activity list with other Beach Watch users on this Home Assistant for group suggestions",p.share)}
    <output class="bookStatus"></output><div class="hBar">${btn("saveToday","Save layout")}${btn("dialog:custom","Reorder or hide sections")}</div></form>`;
  }
  gallery(){
   const cards=window.customCards.filter(c=>c.type.startsWith("beach-watch-za-"));
   const card=cards.find(c=>c.type==="beach-watch-za-"+this.sampleCard)||cards.find(c=>c.type.endsWith("-now"));
   this.sampleCard=card.type.slice("beach-watch-za-".length);
   return `<div class="setToday"><small>${cards.length} dashboard cards · Preview one at a time</small>
    <select aria-label="Preview card" class="tryCard">${cards.map(c=>`<option value="${c.type.slice(15)}" ${c===card?"selected":""}>${esc(c.name.split(" · ").pop())}</option>`).join("")}</select>
    <p>${esc(card.description)}</p><div class="tryHere"></div>
    <p>Try Concierge beside Departure on desktop, or stack Beach Now and Beach Compare on your phone.</p>
    <small>Home Assistant → Edit dashboard → Add card → Manual</small>
    <textarea aria-label="Card YAML" readonly>type: custom:${card.type}
activity: ${this.activity}</textarea>
    <div class="hBar">${btn("yamlCopy","Copy YAML")}</div></div>`;
  }
  previewCard(){
   const mount=this.el.querySelector(".tryHere");if(!mount)return;
   const c=document.createElement("beach-watch-za-"+this.sampleCard);
   c.setConfig({activity:this.activity});
   c.h=this.h;c.user=this.user;c.look={...this.look};c.personal=this.personal;
   c.data={...this.data,demo:true,now:this.now,book:structuredClone(this.book)};c.slug=this.slug;
   mount.replaceChildren(c);c.draw();
  }
  crewBrief(){
   const crew=[this.homePrefs.sports||[],...(this.data.crew||[])].filter(a=>a.length);
   if(crew.length<2)return "";
   const ids=[...new Set(crew.flat())];
   const common=ids.filter(id=>crew.every(a=>a.includes(id)));
   const options=common.length?this.dayChoices(0,common):[];
   return `<details class="crewBrief"><summary>Plan together · ${crew.length} activity lists</summary>
    <small>${common.length?"Shared interests · "+common.map(id=>sports[id]).join(", "):"Different interests · Try a joint time in Beach Week."} Uses your own forecast limits.</small>
    ${options.length?this.sessionLink(options[0]):""}${btn("crewWeek","Check group times →")}</details>`;
  }
  changeNote(p){
   const yesterday=this.data.daily?.[p.k]?.[stamp(this.now,-1)],now=this.data.snap[p.k];
   if(!yesterday||!now)return "";
   const delta=(v,old,unit)=>Number.isFinite(v)&&Number.isFinite(old)?((v-old)>=0?"+":"")+(v-old).toFixed(1)+unit:null;
   const diff=[delta(now.sea_surface_temperature,yesterday.sea,"°C sea"),delta(now.swell_wave_height,yesterday.swell," m swell")].filter(Boolean);
   return diff.length?`<small>Now vs yesterday’s mean at ${esc(p.plan.site.name)} · ${diff.join(" · ")}</small>`:"";
  }
  compareTiles(keys,t,map=false){
   const day=t.slice(0,10),hour=+t.slice(11,13),at=t.slice(0,13)+":00";
   return `<div class="pairTiles">${keys.map(k=>{
    const m=this.data.marine?.[k]?.hours?.[at],r=this.data.air?.[k]?.hours?.[at],s=this.data.sites[k];
    const {score:fit,label,reason}=this.matchAt(this.personalPlan(k,this.activity,day),hour);
    return `<button data-a="${map?"wxSite":"hGuide"}:${k}"><div class="findArt" data-art="${this.artFor(k).key}">${landscape(this.artFor(k),true)}</div>
     <b>${esc(s.name)}</b><strong>${Number.isFinite(fit)?fit+"%":label==="Poor"?"Poor":"N/A"}</strong>${fit==null?`<small>${esc(reason)}</small>`:""}<small>${this.wind(r?.wind_speed_10m)} wind<br>${fmt(m?.swell_wave_height," m")} swell<br>${fmt(m?.sea_surface_temperature,"°C")} sea</small></button>`;
   }).join("")}</div>`;
  }
  comparePanel(){
   const keys=this.compareKeys?.filter(k=>this.data.selected.includes(k))||[...new Set([this.slug,...this.pinList,...this.data.selected])].filter(k=>this.data.selected.includes(k)).slice(0,3);
   this.compareKeys=keys;
   return `<section class="shorePanel"><div class="line"><b>Beach Compare</b><small>Now · SAST</small></div>
    <select class="compareActivity" aria-label="Compare activity">${Object.entries(sports).map(([id,title])=>`<option value="${id}" ${this.activity===id?"selected":""}>${title}</option>`).join("")}</select>${this.compareTiles(keys,this.now)}
     <details><summary>Choose up to three</summary><div class="hBar">${this.data.selected.map(k=>btn("duo:"+k,esc(this.data.sites[k].name),keys.includes(k))).join("")}</div><small>Unselect a beach to make room for another.</small></details></section>`;
  }
  nowPanel(){
   const p=this.dayChoices(0,this.interests,[this.slug])[0],best=this.bestNow();
   const notice=!this.s.region&&this.data.alerts?.some(n=>!n.sites.length||n.unresolved||n.sites.includes(this.slug));
   return `<section class="shorePanel instant">${this.scene(this.now)}<div class="line"><b>Beach Now</b><small>${best?sports[best.id]+" · "+best.score+"% now":"No current match"}</small></div>
    ${notice?btn("hGuide:"+this.slug,"Review City notice →"):p?this.sessionLink(p):btn("tab:activities","Explore activities →")}</section>`;
  }
  needsTripReview(t){
   return !this.data.selected.includes(t.site)||!Number.isFinite(t.score)||t.score<0;
  }
  journey(short=false){
   const t=this.trips.find(t=>!short&&t.id===this.journeyId)||this.trips.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start)[0];
   if(!t)return `<section class="shorePanel"><h3>Beach Departure</h3><p>Save a trip to start your countdown.</p>${btn("planFirst","Plan a trip →")}</section>`;
   const k=t.site,s=this.data.sites[k],car=s?.nearby?.parking,drive=this.routeMinutes(k)??t.travel;
   const minutes=Math.ceil((Date.parse(t.day+"T00:00Z")-Date.parse(this.now.slice(0,16)+"Z"))/60000)+t.start-drive;
   const leave=hm((t.start-drive+1440)%1440),pack=t.pack||[],done=pack.filter(x=>x.done).length;
   const countdown=this.needsTripReview(t)?"Recheck before leaving":minutes>0?`Leave in ${Math.floor(minutes/60)?Math.floor(minutes/60)+"h ":""}${minutes%60} min`:minutes===0?"Time to leave":minutes+drive>0?"Departure time passed":"Session underway";
   const sun=this.data.air?.[k]?.sun?.[t.day]?.[1]?.slice(11,16);
   const turns=this.data.marine?.[k]?.turns?.filter(a=>a.time.startsWith(t.day))||[];
   const fit=t.score==null||!this.data.selected.includes(k)?"Forecast unavailable":t.score<0?"No longer matches":t.score+"% fit"+(Number.isFinite(t.initial)&&t.score!==t.initial?` · ${t.score>t.initial?"+":""}${t.score-t.initial} points`:"");
   const directions=Number.isFinite(car?.lat)&&Number.isFinite(car?.lon)?`<a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${car.lat},${car.lon}" rel="noopener" target="_blank">Navigate to parking ↗</a>`:"";
   return `<section class="shorePanel journey"><div class="line"><b>Beach Departure</b><small>${done}/${pack.length} packed</small></div>
    ${s?`<div class="findArt" data-art="${this.artFor(k).key}">${landscape(this.artFor(k),true)}</div>`:""}
    <div class="tripSnapshot"><h3>${esc(s?.name||k)}</h3><small>${sports[t.sport]} · ${t.day} · ${hm(t.start)}–${hm(t.end)} SAST</small>
    <h2 class="journeyTime">${countdown}</h2>
    <p>${drive?`${leave}${t.start<drive?" previous day":""} · ${drive} min drive · ${this.routeMinutes(k)!=null?"Travel sensor":"Saved estimate"}`:"Start time only · Add travel minutes"}</p>
    <strong>${fit}</strong>
    ${t.repeat_at?`<p>Reminder set for ${esc(t.repeat_at.slice(11,16))} SAST · Quiet hours apply</p>`:t.can_repeat&&minutes>10?btn("repeatReminder:"+t.id,"Remind me again in 10 min"):""}
    ${!short?`<p>Sunset ${sun||"—"} · Estimated tides</p><div class="turnLine">${turns.map(a=>`<span>${a.kind} ${a.time.slice(11,16)}</span>`).join("")||"Unavailable"}</div>
     <p>${directions||"No mapped car park"}</p>
     <small>Listed facilities · ${[s?.wc?.length||s?.visitor?.toilets?"Toilets":"",car||s?.visitor?.parking?"Parking":"",s?.nearby?.shower||s?.visitor?.shower?"Showers":"",s?.visitor?.access?.text].filter(Boolean).map(esc).join(" · ")||"Check local signs"}</small>
     <h4>Packing list</h4>${pack.map((item,i)=>`<button class="packItem" data-a="toggleGear:${i}" aria-pressed="${item.done}">${item.done?"✓":"○"} ${esc(item.text)}</button>`).join("")||"No items saved."}`:""}</div>
    ${pack.length?`<progress max="${pack.length}" value="${done}"></progress>`:""}
    <div class="hBar">${short?btn("openJourney:"+t.id,"Open trip mode →"):btn("tripReview21","Review alternatives")+btn("journal21:"+k,"Log visit")+btn("offline21","Save offline copy")}</div>
    <output class="bookStatus"></output>${short?"":"<small>Offline copies include your packing list and forecast snapshot. Save privately and check conditions again before leaving.</small>"}</section>`;
  }
  saveSnapshot(){
   const content=this.el.querySelector(".tripSnapshot").cloneNode(true);
   content.querySelector("h2")?.remove();
   content.querySelectorAll("button").forEach(b=>{
    const p=document.createElement("p");p.textContent=b.textContent;b.replaceWith(p);
   });
   const html=`<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Beach Watch · Saved trip</title><style>body{max-width:540px;margin:6vh auto;padding:25px;background:#052235;color:#f2ffff;font:17px/1.5 system-ui}span{display:inline-block;margin-right:12px}a,strong,h3{color:#70e2d4}h3{font-size:28px}</style><b>BEACH WATCH ZA · OFFLINE</b><p>Saved ${esc(this.now.slice(0,16).replace("T"," "))} SAST · Forecast and packing snapshot only. Check for updates and local notices. Navigation requires maps.</p>${content.innerHTML}`;
   const a=document.createElement("a");a.download="Beach-trip-"+this.now.slice(0,10)+".html";
   a.href=URL.createObjectURL(new Blob([html],{type:"text/html"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  shoreClick(cmd,id){
   switch(cmd){
    case "reloadWatch":location.reload();return true;
    case "saveToday":{
     const f=new FormData(this.el.querySelector(".setToday")),pins=f.getAll("pins");
     if(pins.length>6){this.el.querySelector(".setToday output").textContent="Choose at most six beaches.";return true}
     this.editBook({op:"home_view",layout:f.get("layout"),pins,sports:f.getAll("sports"),sync:f.has("sync"),share:f.has("share")});return true;
    }
    case "crewWeek":this.hGroup=[...new Set([...(this.homePrefs.sports||[]),...(this.data.crew||[]).flat()])];this.expanded=true;this.tab="week";break;
    case "pinSport":this.sessionSelection=null;this.activeSport=id;this.chosenHour=this.outing=null;this.tab="activities";break;
    case "duo":{
     const keys=this.compareKeys;
     if(keys.includes(id)&&keys.length>1)keys.splice(keys.indexOf(id),1);
     else if(!keys.includes(id)&&keys.length<3)keys.push(id);
     this.draw();this.el.querySelector(".shorePanel details").open=true;return true;
    }
    case "yamlCopy":{
     const text=this.el.querySelector(".setToday textarea"),b=this.el.querySelector('[data-a="yamlCopy"]');
     text.select();
     if(navigator.clipboard)navigator.clipboard.writeText(text.value).then(()=>b.textContent="Copied",()=>b.textContent="Select and copy");
     else b.textContent="Select and copy";return true;
    }
    case "openJourney":this.expanded=true;this.journeyId=id||this.trips.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start)[0]?.id;this.dialog="journey";break;
    case "planFirst":this.expanded=true;this.click("compare:you");return true;
    case "tripReview21":this.dialog=null;this.click("journeys");return true;
    case "journal21":if(this.data.sites[id])this.slug=id;this.dialog="diary";break;
    case "offline21":this.saveSnapshot();return true;
    case "repeatReminder":this.editBook({op:"repeat_reminder",id},"openJourney:"+id);return true;
    case "toggleGear":{
     const t=this.trips.find(t=>t.id===this.journeyId);if(!t?.pack?.[+id])return true;
     const pack=t.pack.map((x,i)=>({...x,done:i===+id?!x.done:x.done}));
     this.editBook({op:"pack",id:t.id,pack},"openJourney:"+t.id);return true;
    }
    case "wxPair":{
     const keys=this.wxPair??=[];
     if(keys.includes(id))keys.splice(keys.indexOf(id),1);else if(keys.length<3)keys.push(id);
     this.paintWeather();return true;
    }
    default:return false;
   }
   this.draw();return true;
  }
  navigation(){
   const selected=({guide:"atlas",weatherMap:"atlas",week:"best",tides:"coast",cams:"coast"})[this.tab]||this.tab;
   const keys=[["coast","Today"],["atlas","Discover"],["activities","Activities"],["best","My Plans"],["mine","My Beaches"]];
   return `<nav class="hNav">${keys.map(([k,n])=>btn("tab:"+k,icon(k==="mine"?"star":k==="best"?"clock":k)+n,selected===k)).join("")}</nav>
    <nav class="hMore">${[["guide","Guide"],["tides","Forecast"],["cams","Live"],["weatherMap","Weather map"],["week","Week"]].map(([k,n])=>btn("tab:"+k,n,this.tab===k)).join("")}</nav>`;
  }
  routeMinutes(k){
   const start=this.c.start||this.look?.start;
   if(k!==(this.data?.selected?.includes(start)?start:this.data?.selected?.[0]))return null;
   const entity=this.h?.states?.[this.c.travel_sensor],n=Number(entity?.state);
   return String(entity?.state??"").trim()&&["min","minutes"].includes(entity.attributes?.unit_of_measurement)&&n>=0&&n<=240?Math.ceil(n):null;
  }
  localWarning(){
   if(!this.c.warning_sensor)return "";
   const signal=this.h.states[this.c.warning_sensor];
   return signal?.state==="off"?"":`<div class="strip warn" role="status">${esc(signal?.attributes?.friendly_name||"Local weather warning")} · ${signal?.state==="on"?"Active · Check the local advisory":"Status unavailable"}</div>`;
  }
  get hasQuickSwitch(){
   return this.c.quick_switch===true&&["now","compare","departure"].includes(this.c.variant);
  }
  newCard(){
   if(this.hasQuickSwitch)return this.beachDayCard();
   return this.singleCard(this.c.variant);
  }
  singleCard(variant){
   switch(variant){
    case "now":return this.nowPanel();
    case "compare":return this.comparePanel();
    case "departure":return this.journey(true);
    case "weather":return this.weatherMap();
    case "briefing":return this.localWarning()+this.briefing();
    case "week":return this.week();
    case "hero":return `<div class="hSolo">${this.localWarning()}${this.scene(this.now)}${this.hourStrip()}</div>`;
   }
  }
  seaOverlay(){
   if(this.c.compact&&!this.expanded)return "";
   const r=this.r,life=this.look?.wildlife||"Wildlife",sun=this.air?.sun?.[this.now.slice(0,10)];
   const living=life!=="Off"&&Number.isFinite(r.weather_code)&&r.weather_code<45&&this.now>=sun?.[0]&&this.now<sun?.[1];
   return `${living?`<bwza-action data-sport="living" data-people="${life==="Beachgoers"}" data-density="${this.look?.crowd==="Busy"?"busy":"quiet"}" data-light="day" data-season="false" data-wind="${r.wind_speed_10m/1.852||0}" data-swell="${r.swell_wave_height||0}" aria-hidden="true"></bwza-action>`:""}
    <div class="seaOverlay">${btn("openCinema",icon("sun",15)+" Cinema")}
    <span>${icon("wind",16)} ${this.wind(r.wind_speed_10m)}</span><span>${icon("coast",16)} ${fmt(r.swell_wave_height," m")}</span></div>`;
  }
  hourStrip(){
   const hours=Array.from({length:12},(_,i)=>{
    const t=shift(this.now,i),r=this.air?.hours?.[t],m=this.marine?.hours?.[t];
    return btn("hHour:"+i,`<small>${i?t.slice(11):"Now"}</small><b>${fmt(r?.temperature_2m,"°",0)}</b><small>${fmt(m?.swell_wave_height," m")}</small>`);
   });
   return `<div class="hHours" aria-label="Hourly air and swell · Open activity forecast">${hours.join("")}</div>`;
  }
  dayChoices(offset,ids=this.interests,keys=this.data.selected){
   const day=stamp(this.now,offset);
   return ids.flatMap(sport=>this.fitFinder({sport,day,start:0,end:24},keys).matches.map(p=>({...p,offset})))
     .sort((a,b)=>b.rank-a.rank||a.w.start-b.w.start);
  }
  sessionLink(p,subtitle=""){
   if(!p)return "";
   const i=this.hPicks.push(p)-1;
   return `<button class="hPick" data-a="hPick:${i}"><span><b>${esc(p.plan.site.name)}</b>
    <small>${sports[p.sport]} · ${date(p.day)} · ${hm(p.w.start)}–${hm(p.w.end)}${subtitle}</small></span><strong>${p.w.score}%</strong>${icon("arrow",15)}</button>`;
  }
  nextRecommendation(){
   for(let offset=1;offset<7;offset++){
    const next=this.dayChoices(offset)[0];
    if(next)return this.sessionLink(next);
   }
   return "<small>No further matching sessions in the next six days.</small>";
  }
  briefing(){
   const hour=+this.now.slice(11,13),name=this.h?.user?.name?.trim().split(/\s+/)[0];
   const period=this.hPeriod||"today";
   const offsets=[0,1,2,3,4,5,6].filter(i=>period==="week"||(!i&&period==="today")||(period==="weekend"&&[0,6].includes(new Date(stamp(this.now,i)+"T12:00Z").getUTCDay())));
   const choices=offsets.flatMap(i=>this.dayChoices(i)).sort((a,b)=>b.rank-a.rank);
   const lead=choices[0],alt=choices.find(p=>p.k!==lead?.k),best=this.bestNow();
   return `<div class="hBrief"><div class="conciergeTitle"><b>Beach Concierge</b>${btn("compare:you","Open →")}</div><small class="hLabel">${icon("rise",16)} Good ${hour<12?"morning":hour<18?"afternoon":"evening"}${name?", "+esc(name):""}</small>
     <div class="hBar">${["Today","Weekend","Week"].map(t=>btn("hPeriod:"+t.toLowerCase(),t,period===t.toLowerCase())).join("")}</div>
     ${lead?this.sessionLink(lead)+`<p>${this.briefText(lead)}</p>`+(alt?`<details><summary>Another beach · ${esc(alt.plan.site.name)}</summary>${this.sessionLink(alt)}<p>${this.forecastSentence(alt)}</p></details>`:""):'<p>No matching sessions for your interests. Try another day or check your limits.</p>'+(period==="today"?this.nextRecommendation():"")}
     ${lead?this.changeNote(lead):""}${this.crewBrief()}${best?`<small>Best now at ${esc(this.s.name)} · ${sports[best.id]} ${best.score}%</small>`:""}
     <div class="hBar">${btn("tab:week","Beach Week →")}${btn("compare:you","Personalise")}</div>
     <small>Forecast fit · Check local flags and notices.${this.routeMinutes(this.slug)!=null?" Travel sensor · "+this.routeMinutes(this.slug)+" min":""}</small></div>`;
  }
  week(){
   const group=this.hGroup||[],ids=group.length?group:Object.keys(sports),cells=[];
   for(let i=0;i<7;i++){
    const day=stamp(this.now,i),joint=group.length>1,choices=joint?[]:this.dayChoices(i,ids);
    const top=joint?this.groupWindow(day,i,group):choices[0];
    const rows=ids.map(id=>choices.find(p=>p.sport===id)).filter(Boolean);
    cells.push(`<div class="hDay"><b>${i?date(day):"Today"}</b>${top?this.sessionLink(top,joint?" · Together":""):"<small>No match within limits</small>"}
     ${joint||!rows.length?"":`<details><summary>${rows.length} activity matches</summary>${rows.map(p=>this.sessionLink(p)).join("")}</details>`}</div>`);
   }
   return `<div class="hWeek"><small class="hLabel">Seven days · SAST</small><h2>Beach Week</h2>
    <details ${group.length?"open":""}><summary>Choose activities · ${group.length||"All"}</summary><div class="hBar">${Object.entries(sports).map(([id,n])=>btn("hGroup:"+id,n,group.includes(id))).join("")}${btn("hGroup:all","Reset")}</div></details>
    <p>${group.length>1?"Simultaneous fit for "+group.map(k=>sports[k]).join(" + ")+". Lowest fit shown. Review and save the first activity.":"Top sessions across forecast favourites. Open each day for other activities."}</p>
    ${cells.join("")}<small>Includes travel and preparation. Check flags and local conditions.</small></div>`;
  }
  groupWindow(day,offset,group){
   let best;
   for(const k of this.data.selected){
    const ready=this.readyAt(k,this.prepMinutes);
    if(ready.slice(0,10)>day)continue;
    const rules=group.map(id=>this.ruleFor(k,id)),plans=rules.map(r=>this.computePlan(r,k,day,ready));
    const duration=Math.max(...rules.map(r=>r.profile.duration))*60;
    const starts=new Set(plans.flatMap(p=>p.windows.flatMap(w=>[w.start,w.end-duration,...w.rows.map(r=>r.start)])));
    for(const start of starts){
     const end=start+duration,windows=plans.map(p=>p.windows.find(w=>w.start<=start&&end<=w.end));
     if(!windows.every(Boolean))continue;
     const slots=windows.map(w=>w.rows.filter(r=>r.start<end&&r.end>start));
     const score=Math.min(...slots.map(rows=>Math.round(rows.reduce((a,r)=>a+r.score,0)/rows.length)));
     if(score>=50&&(!best||score>best.w.score))best={k,day,offset,rule:rules[0],sport:group[0],plan:plans[0],suggested:true,w:{start,end,score,rows:slots[0]}};
    }
   }
   return best;
  }
  visitNotes(k){
   return this.myVisits.filter(v=>v.site===k).slice(0,4).map(v=>`<p>${date(v.at)} · ${sports[v.sport]} · ${v.rating} ★<br>${esc(v.notes||"")}</p>`).join("");
  }
  mine(){
   const keys=[...new Set([...this.myBeaches,...this.data.selected,...this.myVisits.map(v=>v.site)])].filter(k=>this.data.sites[k]);
   return `<div class="hBar">${btn("dialog:groups","Collections")}${btn("dialog:house","Household sharing")}${btn("dialog:diary","Journal")}${btn("za:discover","Browse all beaches")}</div>
    <div class="hShelf">${keys.map(k=>{const art=this.artFor(k);return `<div><button data-a="hGuide:${k}"><div class="findArt" data-art="${art.key}">${landscape(art)}</div><b>${esc(this.data.sites[k].name)}</b><small>${this.data.selected.includes(k)?"Forecast favourite":"Beach guide"}</small></button>${this.saveBeachButton(k)}${this.visitNotes(k)}</div>`}).join("")}</div>`;
  }
  destination(){
   const k=this.slug,loaded=this.data.selected.includes(k)||this.isTemporary(k);
   const choices=loaded?[0,1,2].flatMap(i=>this.dayChoices(i,Object.keys(sports),[k])):[];
   const ids=new Set();
   return `<div class="hDestination"><div class="hBar">${this.saveBeachButton(k)}${btn("dialog:diary","Visit journal")}${btn("tab:activities","All 13 activities")}</div>
    <b>Next three days · Activity fit</b>${choices.filter(p=>!ids.has(p.sport)&&ids.add(p.sport)).slice(0,3).map(p=>this.sessionLink(p)).join("")||`<p>${loaded?"No sessions within your current limits":"Open Activities to check this beach’s forecast"}</p>`}
    ${loaded&&this.data.trends?.[k]?`<details><summary>Forecast trend · ${this.modelSignal(k)}</summary>${this.outlookHistory()}${this.historyPanel()}</details>`:""}${this.visitNotes(k)}</div>`;
  }
  weatherMap(){
   this.wxLayer??="wind";this.wxOffset??=0;
   if(!this.data.selected.includes(this.wxSite))this.wxSite=this.data.selected.includes(this.slug)?this.slug:this.data.selected[0];
   return `<div class="wxView"><div class="line"><b>Coastal Weather</b>${btn("wxZoom",this.wxZoom?"All coasts":"Zoom in")}${btn("wxWide","⛶ Full screen")}</div>
    <div class="hBar">${Object.entries(layers).map(([k,n])=>btn("wxLayer:"+k,n,this.wxLayer===k)).join("")}</div>
    <div class="wxChart"></div><div class="wxKey"></div><div class="wxTime">${btn("wxPlay",this.motionOff()?"Manual":"▶ Play")}<input aria-label="Forecast hour" type="range" min="0" max="47" value="${this.wxOffset}"><output></output></div>
    <div class="wxSunTrack" aria-hidden="true"></div><div class="wxClock"></div>
    <select aria-label="Weather station">${this.data.selected.map(k=>`<option value="${k}" ${k===this.wxSite?"selected":""}>${esc(this.data.sites[k].name)}</option>`).join("")}</select>
    <div class="wxReadings"></div><div class="wxFilm" aria-label="Choose a forecast beach">${this.data.selected.map(k=>btn("wxSite:"+k,`<div class="findArt">${landscape(this.artFor(k),true)}</div><span>${esc(this.data.sites[k].name)}</span>`,k===this.wxSite)).join("")}</div>
    <div class="wxDetails"></div><small>48 hourly forecasts · SAST · Open-Meteo · Copernicus Marine. Colours cover sampled points only. Rain shows probability, not radar. Arrows show movement.</small></div>`;
  }
  paintWeather(){
   const el=this.el.querySelector(".wxView");if(!el)return;
   const layer=this.wxLayer,t=shift(this.now,this.wxOffset),day=t.slice(0,10),h=+t.slice(11,13);
   const [x,y,width,height]=reliefBounds.national;
   const centre=this.data.sites[this.wxSite],scale=this.wxZoom?6:1;
   const [cx,cy]=project(centre.lon,centre.lat);
   const left=this.wxZoom?cx-1050000/scale:-350000,top=this.wxZoom?cy-603750/scale:-950000;
   const factor=2100/scale;
   const markers=[],labels=[],halos=[],placed=[],readings=new Map();
   const items=this.data.selected.slice().sort((a,b)=>Number(b===this.wxSite)-Number(a===this.wxSite));
   const sun=this.data.air?.[this.wxSite]?.sun?.[day],light=sun?.[0]&&sun?.[1]?Math.min(Date.parse(t+"Z")-Date.parse(sun[0]+"Z"),Date.parse(sun[1]+"Z")-Date.parse(t+"Z"))/60000:null;
   const moving=!this.motionOff()&&!document.hidden&&this.visibleCard!==false,lite=this.el.dataset.motion==="Lite";
   const skyKey=this.wxSite+this.now.slice(0,13);
   const rail=el.querySelector(".wxSunTrack");
   if(rail.dataset.beach!==skyKey){
    rail.dataset.beach=skyKey;
    rail.innerHTML=Array.from({length:48},(_,i)=>{
     const stamp=shift(this.now,i),s=this.data.air?.[this.wxSite]?.sun?.[stamp.slice(0,10)];
     const event=s?.some(v=>v?.slice(0,13)===stamp.slice(0,13));
     return `<i class="${event?"gold":!s?.[0]?"missing":stamp>=s[0]&&stamp<s[1]?"day":"night"}"></i>`;
    }).join("");
   }
   rail.style.setProperty("--hour",(this.wxOffset+.5)/48*100+"%");
   el.querySelector(".wxClock").innerHTML=`<span>${sun?.[0]?"☀ "+sun[0].slice(11,16)+" · ◐ "+sun[1].slice(11,16):"Sun times unknown"}</span>${btn("wxStep:-1","−1h")}${btn("wxStep:now","Now")}${btn("wxStep:1","+1h")}`;
   for(const card of el.querySelectorAll(".wxFilm button"))card.setAttribute("aria-pressed",card.dataset.a==="wxSite:"+this.wxSite);
   const key={wind:"0–60 km/h",waves:"0–5 m",sea:"10–28°C",clouds:"0–100% cover",rain:"0–100% probability",fit:"0–100% match"};
   el.querySelector(".wxKey").innerHTML=`<span class="wxGradient ${layer}"></span>${key[layer]} <small>${layer==="rain"?"Forecast · Not radar":"Forecast points · SAST"}</small>`;
   for(const k of items){
    const s=this.data.sites[k],r=this.data.air?.[k]?.hours?.[t]||{},m=this.data.marine?.[k]?.hours?.[t]||{};
    const activeSite=k===this.wxSite;
    const fit=layer==="fit"||activeSite?this.matchAt(this.personalPlan(k,this.activity,day),h,this.wxOffset?null:h*60+(+this.now.slice(14,16))).score:null;
    const [value,max,unit,dir]=({
     wind:[r.wind_speed_10m,60," km/h",r.wind_direction_10m],waves:[m.swell_wave_height,5," m",m.swell_wave_direction],
     sea:[m.sea_surface_temperature,30,"°C"],fit:[fit,100,"%"],clouds:[r.cloud_cover,100,"%"],rain:[r.precipitation_probability,100,"%"]
    })[layer];
    const active=k===this.wxSite,ok=Number.isFinite(value),f=ok?Math.max(0,Math.min(1,layer==="sea"?(value-10)/18:value/max)):0;
    const col=ok?`hsl(${layer==="fit"?15+150*f:layer==="rain"?185+68*f:layer==="clouds"?207:220-195*f} ${layer==="clouds"?20:90}% ${layer==="clouds"?50+40*f:65}%)`:"#94a8b2";
    const number=ok?fmt(value,unit,layer==="waves"||layer==="sea"?1:0):"—";
    readings.set(k,{value,unit,number,dir});
    const [px,py]=project(s.lon,s.lat),u=(px-left)/factor,v=(py-top)/factor;
    if(u<0||v<0||u>1000||v>575)continue;
    const amount=number;
    const title=esc(s.name)+" · "+amount+(this.myBeaches.includes(k)?" · Saved":"");
    if(active){
     const pair=this.wxPair=(this.wxPair||[]).filter(k=>this.data.selected.includes(k));
     const art=this.artFor(k),stampLabel=light==null?"":light<0?"Night":light<60?"Low sun":"Daylight";
     const previous=el.querySelector(".wxScene .panorama");
     el.querySelector(".wxDetails").innerHTML=`<button class="hPick wxHero" data-a="hGuide:${k}"><div class="findArt wxScene">${panorama(art,t,sun,{...r,...m})}</div><span><b>${esc(s.name)}</b><small>${layers[layer]} ${layer==="fit"?sports[this.activity]:""} · ${amount} ${Number.isFinite(dir)?"from "+compass(dir):""}</small></span>${icon("arrow")}</button>
      <div class="wxPair">${btn("wxPair:"+k,pair.includes(k)?"Remove from comparison":pair.length<3?"+ Compare":"3 selected · Remove one first",pair.includes(k))}<small>${stampLabel} · ${sports[this.activity]} · ${Number.isFinite(fit)?fit+"% fit":"No confirmed match"} · ${pair.length}/3</small></div>
      ${this.compareTiles(pair,t,true)}`;
     if(previous&&moving)this.fadeScene(el.querySelector(".wxScene"),previous,650);
    }
    const near=placed.some(([a,b])=>Math.abs(a-u)<102&&Math.abs(b-v)<58);
    if(near){markers.unshift(`<circle data-a="wxSite:${k}" cx="${u}" cy="${v}" r="5" fill="${col}" stroke="#062237"/>`);continue}
    placed.push([u,v]);
    let trails="";
    if(ok&&Number.isFinite(dir)&&value>0){
     for(let j=0;j<(lite||!moving?6:0);j++){
      const sway=Math.sin(j*73)*64,phase=j*0.231+u*.023;
      trails+=`<path d="${layer==="waves"?"M-7 0 Q0 -4 7 0":"M0 0v"+(4+f*12)}" stroke="${col}" stroke-width="2" fill="none" opacity=".7" transform="translate(${sway} ${60-(j*37%120)})">${moving?`<animateTransform attributeName="transform" type="translate" from="${sway} 68" to="${sway} -68" dur="${4-2.6*f}s" begin="-${phase}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.92;.82;0" dur="${4-2.6*f}s" begin="-${phase}s" repeatCount="indefinite"/>`:""}</path>`;
     }
     trails=`<g transform="rotate(${dir+180})">${trails}<path d="M0 -13V-36m-7 8 7-8 7 8" fill="none" stroke="white" stroke-width="3"/></g>`;
    }
    if(ok&&moving&&!lite&&layer==="wind"&&Number.isFinite(dir)&&value>0){
     // Separate station plumes. Never interpolate a forecast between beaches.
     const ribbons=Array.from({length:lite?6:24},(_,j)=>{
      const x=Math.sin(j*23+v)*59,d=5-f*3.5+.25*Math.sin(j),delay=j*.39+.008*u;
      const bend=8+Math.sin(j*.32+v)*5;
      return `<g><path d="M0 0h-${5+f*13}" stroke="#c3fff8" stroke-opacity=".45" stroke-linecap="round" stroke-width="1.4"/><circle r="${1.1+j%3*.55}" fill="white"/><animateMotion rotate="auto" path="M${x} 82 c${bend} -29 ${bend} -53 0 -81 s${-bend} -54 0 -83" begin="-${delay}s" dur="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.95;.65;0" begin="-${delay}s" dur="${d}s" repeatCount="indefinite"/></g>`;
     });
     trails+=`<g transform="rotate(${dir+180})">${ribbons.join("")}</g>`;
    }
    if(ok&&moving&&!lite&&layer==="waves"&&Number.isFinite(dir)&&value>0){
     const interval=Math.max(2,Math.min(6,(m.swell_wave_period||10)/3));
     trails+=`<g transform="rotate(${dir+180})">${[0,1,2].map(j=>`<path d="M-55 4 Q-33 -7 -12 -6 T21 -1 T54 3" fill="none" stroke="#e4ffff" stroke-linecap="round" stroke-width="${1+2*f}"><animateTransform attributeName="transform" type="translate" from="0 56" to="0 -68" dur="${interval}s" begin="-${j*interval/3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${interval}s" begin="-${j*interval/3}s" repeatCount="indefinite"/><animate attributeName="d" values="M-39 2 Q-23 -4 -11 -3 T14 -1 T39 2;M-65 7 Q-37 -11 -18 -8 T22 -2 T64 4;M-78 8 Q-41 -4 -18 -3 T30 -4 T78 9" dur="${interval}s" begin="-${j*interval/3}s" repeatCount="indefinite"/></path>`).join("")}</g>`;
    }
    if(ok&&moving&&!lite&&layer==="rain"){
     const drift=Number.isFinite(r.wind_direction_10m)?-Math.sin(r.wind_direction_10m*Math.PI/180)*Math.min(28,(r.wind_speed_10m||0)*.8):0;
     for(let i=0;i<Math.round(48*f);i++){
      const dx=54*Math.sin(i*23.1),delay=(i*.132)%1,fall=.78+.12*Math.sin(i*1.4)-.31*f;
      trails+=`<path d="M${dx} 0l${drift*.17} ${6+i%6}" stroke="#d8f5ff" stroke-width="1.5"><animateTransform attributeName="transform" type="translate" values="${-drift} -48;${drift} 44" dur="${fall}s" begin="-${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${fall}s" begin="-${delay}s" repeatCount="indefinite"/></path>`;
     }
    }
    if(ok&&(layer==="clouds"||layer==="rain")&&f>0){
     const dx=Number.isFinite(r.wind_direction_10m)?-Math.sin(r.wind_direction_10m*Math.PI/180)*24:0;
     trails+=Array.from({length:lite?1:4},(_,j)=>{
      const x=12*j-19,y=-35+6*Math.sin(j*11),d=6+j;
      return `<g fill="#dae6fe" opacity="${(.11+.28*f)*(layer==="rain"?.5:1)}"><ellipse cx="${x}" cy="${y}" rx="${17+17*f}" ry="10"/><ellipse cx="${x+4}" cy="${y-8}" rx="16" ry="10"/>${moving?`<animateTransform attributeName="transform" type="translate" values="${-dx} 0;${dx} 0" dur="${d}s" begin="-${1+j*2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;${.12+.26*f};0" dur="${d}s" begin="-${1+j*2}s" repeatCount="indefinite"/>`:""}</g>`;
     }).join("");
    }
    if(ok){
     const rad=layer==="rain"||layer==="clouds"?24+f*84:76;
     halos.push(`<g transform="translate(${u} ${v})"><defs><radialGradient id="glow${k}"><stop stop-color="${col}" stop-opacity=".8"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle r="${rad}" fill="url(#glow${k})">${moving&&!lite?`<animate attributeName="r" values="${rad};${rad*.78};${rad}" dur="4s" repeatCount="indefinite"/>`:""}</circle>${trails}</g>`);
    }
    markers.push(`<g data-a="wxSite:${k}" transform="translate(${u} ${v})"><title>${title}</title><circle r="21" fill="transparent"/><circle r="${active?11:8}" stroke="${active?"white":"#092238"}" stroke-width="3" fill="${col}"/></g>`);
    labels.push(`<g data-a="wxSite:${k}" transform="translate(${u} ${v+29})"><rect x="-43" y="-15" rx="10" width="86" height="28" fill="${active?"#ecffff":"#031b2ee6"}"/><text y="5" fill="${active?"#063048":"white"}">${amount}</text>${this.myBeaches.includes(k)?'<text x="0" y="-49" fill="#fff2be">♥</text>':""}</g>`);
   }
   const pair=this.wxPair||[],first=readings.get(pair[0]);
   const row=el.querySelector(".wxReadings");
   row.innerHTML=pair.length?`<small>${layers[layer]} · ${t.slice(11)} SAST${pair.length>1?" · Difference from "+esc(this.data.sites[pair[0]].name):" · Add another beach below to compare"}</small>
    <div>${pair.map(k=>{
     const v=readings.get(k),delta=Number.isFinite(v.value)&&Number.isFinite(first.value)?+(v.value-first.value).toFixed(["sea","waves"].includes(layer)?1:0):null;
     const diff=delta==null?"—":delta===0?"Same":(delta>0?"+":"")+delta+(v.unit==="%"?" pts":v.unit);
     return `<section><small>${esc(this.data.sites[k].name)}</small><b>${v.number}</b><small>${k===pair[0]?"Reference":diff}${Number.isFinite(v.dir)?" · from "+compass(v.dir):""}</small></section>`;
    }).join("")}</div>`:"";
   const chart=el.querySelector(".wxChart"),previous=chart.querySelector("svg");
   chart.innerHTML=`<svg viewBox="0 0 1000 575" aria-label="South Africa · ${layers[layer]}">
    <image href="${root}national-relief.webp" x="${(x-left)/factor}" y="${(y-top)/factor}" width="${width/factor}" height="${height/factor}" preserveAspectRatio="none"/>
    <rect width="100%" height="100%" fill="#021b34" opacity="${light==null?.33:Math.max(.23,Math.min(.68,.45-light/200))}"/>
    ${light!=null&&Math.abs(light)<65?`<defs><linearGradient id="wxSun"><stop stop-color="#ff9844" stop-opacity=".48"/><stop offset="1" stop-color="#ff9844" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#wxSun)" transform="${h<12?"translate(1000 0) scale(-1 1)":""}"/>`:""}
    <g style="display:${this.wxZoom?"none":"block"}" fill="#d2ece5" opacity=".8" letter-spacing="3"><text x="395" y="177">SOUTH AFRICA</text><text x="850" y="460">INDIAN OCEAN</text><text x="83" y="350">ATLANTIC</text></g>
    ${halos.join("")}${markers.join("")}${labels.join("")}</svg>`;
   const map=chart.querySelector("svg");
   if(moving&&!lite){
    // Keep the wind field moving continuously as the next forecast frame arrives.
    map.setCurrentTime?.((performance.now()/1000)%3600);
    if(previous&&this.wxTimer){
     previous.classList.add("wxGhost");previous.setAttribute("aria-hidden","true");
     previous.querySelectorAll("defs").forEach(e=>e.remove());previous.querySelectorAll("[data-a]").forEach(e=>e.removeAttribute("data-a"));
     chart.append(previous);
     const fade=previous.animate([{opacity:.9},{opacity:0}],{duration:590,fill:"forwards"});
     fade.onfinish=()=>previous.remove();
    }
   }
   el.querySelector("output").textContent=date(day)+" · "+t.slice(11);
   el.querySelector("select").value=this.wxSite;
   el.querySelector("input").value=this.wxOffset;
  }
  bindHorizon(){
   const compare=this.el.querySelector(".compareActivity");
   if(compare&&!this.el.querySelector(".quickDay"))compare.onchange=()=>{this.activeSport=compare.value;this.draw();this.el.querySelector(".compareActivity")?.focus({preventScroll:true})};
   const search=this.el.querySelector(".pinSearch"),card=this.el.querySelector(".tryCard");
   if(search)search.oninput=()=>{for(const l of this.el.querySelectorAll(".pinOptions label"))l.hidden=!l.textContent.toLowerCase().includes(search.value.trim().toLowerCase())};
   if(card){card.onchange=()=>{this.sampleCard=card.value;this.draw()};this.previewCard()}
   const el=this.el.querySelector(".wxView");
   if(!el)return;
   el.querySelector("input").oninput=e=>{this.stopWeather();this.wxOffset=+e.target.value;this.paintWeather()};
   el.querySelector("select").onchange=e=>this.horizonClick("wxSite:"+e.target.value);
   this.paintWeather();
  }
  stopWeather(){
   clearInterval(this.wxTimer);this.wxTimer=null;
   const play=this.el?.querySelector('[data-a="wxPlay"]');
   if(play)play.textContent=this.motionOff()?"Manual":"▶ Play";
  }
  clearHorizon(){
   this.stopBeachDay();this.stopWeather();this.hPicks=[];this.stopAudio();
  }
  horizonClick(a){
   const [cmd,id]=a.split(":"),el=this.el.querySelector(".wxView");
   if(this.hasQuickSwitch&&this.beachDayClick(cmd,id))return true;
   if(this.shoreClick(cmd,id))return true;
   switch(cmd){
    case "wxStep":
     this.stopWeather();this.wxOffset=id==="now"?0:Math.min(47,Math.max(0,this.wxOffset+Number(id)));
     this.paintWeather();el.querySelector(`[data-a="wxStep:${id}"]`)?.focus({preventScroll:true});return true;
    case "wxPlay":
     if(this.motionOff()||this.wxTimer){this.stopWeather();return true}
     el.querySelector('[data-a="wxPlay"]').textContent="Ⅱ Pause";
     this.wxTimer=setInterval(()=>{if(!document.hidden&&this.visibleCard!==false&&this.isConnected&&el.getClientRects().length){this.wxOffset=(this.wxOffset+1)%48;this.paintWeather()}},1400);return true;
    case "wxZoom":
     this.wxZoom=!this.wxZoom;el.querySelector('[data-a="wxZoom"]').textContent=this.wxZoom?"All coasts":"Zoom in";
     this.paintWeather();return true;
    case "wxLayer":
     this.wxLayer=id;
     for(const b of el.querySelectorAll(".hBar button"))b.setAttribute("aria-pressed",b.dataset.a===a);
     this.paintWeather();return true;
    case "wxSite":this.wxSite=id;this.paintWeather();return true;
    case "wxWide":
     if(this.shadowRoot.fullscreenElement)document.exitFullscreen();
     else if(el.requestFullscreen)el.requestFullscreen().catch(()=>el.classList.toggle("wideFallback"));
     else el.classList.toggle("wideFallback");
     return true;
    case "hGuide":this.slug=id;this.expanded=true;this.tab="guide";this.sessionSelection=null;break;
    case "hPick":{
     const pick=this.hPicks[+id];if(!pick)return true;
     this.expanded=true;this.tab="activities";this.slug=pick.k;this.activeSport=pick.sport;
     this.sessionSelection=pick;this.outing=pick.offset;this.chosenHour=Math.floor(pick.w.start/60);this.rememberBeach(pick.k);break;
    }
    case "hHour":{
     const t=shift(this.now,+id);this.expanded=true;this.tab="activities";this.sessionSelection=null;
     this.outing=this.daysFromNow(t.slice(0,10));this.chosenHour=+t.slice(11);break;
    }
    case "hPeriod":this.hPeriod=id;break;
    case "hGroup":{
     const ids=new Set(this.hGroup);if(ids.has(id))ids.delete(id);else ids.add(id);
     this.hGroup=id==="all"?[]:[...ids];break;
    }
    case "hAudio":this.toggleAudio();return true;
    default:return false;
   }
   this.draw();return true;
  }
  stopAudio(){
   if(!this.sound)return;
   clearInterval(this.sound.timer);this.sound.ctx.close().catch(()=>{});
   document.removeEventListener("visibilitychange",this.sound.hide);
   this.sound=null;
   const b=this.el.querySelector('[data-a="hAudio"]');if(b)b.textContent="Sound off";
  }
  toggleAudio(){
   if(this.sound)return this.stopAudio();
   const b=this.el.querySelector('[data-a="hAudio"]'),input=this.el.querySelector(".hVolume");
   try{
    const ctx=new AudioContext(),master=ctx.createGain(),buf=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
    const hide=()=>{if(document.hidden)this.stopAudio()};
    this.sound={ctx,hide};document.addEventListener("visibilitychange",hide);
    const data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const noise=(hz,q)=>{
     const s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain();
     filter.type="bandpass";filter.frequency.value=hz;filter.Q.value=q;
     s.buffer=buf;s.loop=true;s.connect(filter).connect(volume).connect(master);
     volume.gain.value=0;s.start(0,Math.random()*4);return volume.gain;
    };
    const surf=noise(660,.45),wind=noise(230,1.4),rain=noise(4300,.55),thunder=noise(70,.75);
    master.gain.value=+input.value/100;master.connect(ctx.destination);
    input.oninput=()=>master.gain.setTargetAtTime(+input.value/100,ctx.currentTime,.05);
    let next=0;
    const pulse=()=>{
     const t=ctx.currentTime,stage=this.el.querySelector(".cinemaCard");
     if(!stage||!stage.getClientRects().length)return this.stopAudio();
     const r=this.filmReading||{},storm=r.weather_code>=95;
     surf.setTargetAtTime((.24+.1*Math.min(4,r.swell_wave_height||0))*(.8+.5*Math.sin(t*.97)+.19*Math.sin(t*2.31)),t,.22);
     wind.setTargetAtTime(Math.min(.48,(r.wind||0)/75)*(.8+.2*Math.cos(t*.71)),t,.4);
     rain.setTargetAtTime(r.weather_code>=51?.29:0,t,.45);
     if(t<next)return;
     next=t+6+Math.random()*9;
     if(storm){
      thunder.setTargetAtTime(1.3,t,.11);thunder.setTargetAtTime(0,t+.45,.9);
     }else if(r.daylight&&r.weather_code<45){
      const bird=ctx.createOscillator(),g=ctx.createGain();
      bird.frequency.value=1400;bird.frequency.exponentialRampToValueAtTime(2350,t+.09);bird.frequency.linearRampToValueAtTime(1580,t+.32);
      g.gain.value=0;g.gain.linearRampToValueAtTime(.028,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+.34);
      bird.connect(g).connect(master);bird.start();bird.stop(t+.36);
     }
    };
    b.textContent="Sound on";this.sound.timer=setInterval(pulse,150);pulse();
    ctx.resume().catch(()=>this.stopAudio());
   }catch{this.stopAudio();b.textContent="Audio unavailable"}
  }
 }
}
