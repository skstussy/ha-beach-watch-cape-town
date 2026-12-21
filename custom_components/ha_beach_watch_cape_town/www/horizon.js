// SAST, using only the planner's current snapshot.
export function horizon(Base,{sports,fmt,esc,date,icon,landscape,root,project,reliefBounds,compass}){
 const pad=n=>String(n).padStart(2,"0"),hm=m=>pad(Math.floor(m/60))+":"+pad(m%60);
 const shift=(stamp,h)=>new Date(Date.parse(stamp.slice(0,13)+":00Z")+3600000*h).toISOString().slice(0,16);
 const stamp=(now,i)=>shift(now,24*i).slice(0,10);
 const btn=(a,text,on)=>`<button type="button" data-a="${a}" ${on==null?"":`aria-pressed="${!!on}"`}>${text}</button>`;
 const layers={wind:"Wind",waves:"Swell",sea:"Sea °C",rain:"Rain",clouds:"Cloud",fit:"Activity fit"};
 return class Horizon extends Base{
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
  newCard(){
   switch(this.c.variant){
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
   return `${living?`<bwza-action data-sport="living" data-people="${life==="Beachgoers"}" data-light="day" data-season="false" data-wind="${r.wind_speed_10m/1.852||0}" data-swell="${r.swell_wave_height||0}" aria-hidden="true"></bwza-action>`:""}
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
   return `<div class="hBrief"><small class="hLabel">${icon("rise",16)} Good ${hour<12?"morning":hour<18?"afternoon":"evening"}${name?", "+esc(name):""}</small>
     <div class="hBar">${["Today","Weekend","Week"].map(t=>btn("hPeriod:"+t.toLowerCase(),t,period===t.toLowerCase())).join("")}</div>
     ${lead?this.sessionLink(lead)+`<p>${this.briefText(lead)}</p>`+(alt?`<details><summary>Another beach · ${esc(alt.plan.site.name)}</summary>${this.sessionLink(alt)}<p>${this.forecastSentence(alt)}</p></details>`:""):'<p>No matching sessions for your interests. Try another day or check your limits.</p>'+(period==="today"?this.nextRecommendation():"")}
     ${best?`<small>Best now at ${esc(this.s.name)} · ${sports[best.id]} ${best.score}%</small>`:""}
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
    <div class="wxChart"></div><div class="wxTime">${btn("wxPlay",this.motionOff()?"Manual":"▶ Play")}<input aria-label="Forecast hour" type="range" min="0" max="47" value="${this.wxOffset}"><output></output></div>
    <select aria-label="Weather station">${this.data.selected.map(k=>`<option value="${k}" ${k===this.wxSite?"selected":""}>${esc(this.data.sites[k].name)}</option>`).join("")}</select>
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
   const markers=[],labels=[],halos=[],placed=[];
   const items=this.data.selected.slice().sort((a,b)=>Number(b===this.wxSite)-Number(a===this.wxSite));
   const moving=!this.motionOff(),lite=this.el.dataset.motion==="Lite";
   for(const k of items){
    const s=this.data.sites[k],r=this.data.air?.[k]?.hours?.[t]||{},m=this.data.marine?.[k]?.hours?.[t]||{};
    const fit=layer==="fit"?this.matchAt(this.personalPlan(k,this.activity,day),h).score:null;
    const [value,max,unit,dir]=({
     wind:[r.wind_speed_10m,60," km/h",r.wind_direction_10m],waves:[m.swell_wave_height,5," m",m.swell_wave_direction],
     sea:[m.sea_surface_temperature,30,"°C"],fit:[fit,100,"%"],clouds:[r.cloud_cover,100,"%"],rain:[r.precipitation_probability,100,"%"]
    })[layer];
    const active=k===this.wxSite,ok=Number.isFinite(value),f=ok?Math.max(0,Math.min(1,layer==="sea"?(value-10)/18:value/max)):0;
    const col=ok?`hsl(${layer==="fit"?15+150*f:layer==="rain"?185+68*f:layer==="clouds"?207:220-195*f} ${layer==="clouds"?20:90}% ${layer==="clouds"?50+40*f:65}%)`:"#94a8b2";
    const [px,py]=project(s.lon,s.lat),u=(px-left)/factor,v=(py-top)/factor;
    if(u<0||v<0||u>1000||v>575)continue;
    const amount=ok?fmt(value,unit,layer==="waves"?1:0):"—";
    const title=esc(s.name)+" · "+amount;
    if(active){
     el.querySelector(".wxDetails").innerHTML=`<button class="hPick" data-a="hGuide:${k}"><div class="findArt">${landscape(this.artFor(k))}</div><span><b>${esc(s.name)}</b><small>${layers[layer]} ${layer==="fit"?sports[this.activity]:""} · ${amount} ${Number.isFinite(dir)?"from "+compass(dir):""}</small></span>${icon("arrow")}</button>`;
    }
    const near=placed.some(([a,b])=>Math.abs(a-u)<102&&Math.abs(b-v)<58);
    if(near){markers.unshift(`<circle data-a="wxSite:${k}" cx="${u}" cy="${v}" r="5" fill="${col}" stroke="#062237"/>`);continue}
    placed.push([u,v]);
    let trails="";
    if(ok&&Number.isFinite(dir)&&value>0){
     for(let j=0;j<(lite?6:22);j++){
      const sway=Math.sin(j*73)*64,phase=j*0.231;
      trails+=`<path d="${layer==="waves"?"M-7 0 Q0 -4 7 0":"M0 0v"+(4+f*12)}" stroke="${col}" stroke-width="2" fill="none" opacity=".7" transform="translate(${sway} ${60-(j*37%120)})">${moving?`<animateTransform attributeName="transform" type="translate" from="${sway} 68" to="${sway} -68" dur="${4-2.6*f}s" begin="-${phase}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.92;.82;0" dur="${4-2.6*f}s" begin="-${phase}s" repeatCount="indefinite"/>`:""}</path>`;
     }
     trails=`<g transform="rotate(${dir+180})">${trails}<path d="M0 -13V-36m-7 8 7-8 7 8" fill="none" stroke="white" stroke-width="3"/></g>`;
    }
    if(ok&&moving&&!lite&&layer==="rain"){
     for(let i=0;i<Math.round(32*f);i++){
      const dx=48*Math.sin(i*23.1),delay=(i*.132)%1;
      trails+=`<path d="M${dx} 0l-4 9" stroke="#d8f5ff" stroke-width="1.5"><animateTransform attributeName="transform" type="translate" values="14 -40;-14 40" dur="1s" begin="-${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="1s" begin="-${delay}s" repeatCount="indefinite"/></path>`;
     }
    }
    if(ok&&layer==="clouds"&&f>0){
     trails=`<g fill="#dce8fc" opacity="${.64*f}"><ellipse cx="5" cy="-17" rx="34" ry="11"/><ellipse cy="-25" rx="18" ry="14"/>${moving?'<animateTransform attributeName="transform" type="translate" values="-16 0;16 0;-16 0" dur="12s" repeatCount="indefinite"/>':""}</g>`;
    }
    if(ok){
     const rad=layer==="rain"||layer==="clouds"?20+f*70:76;
     halos.push(`<g transform="translate(${u} ${v})"><defs><radialGradient id="glow${k}"><stop stop-color="${col}" stop-opacity=".8"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle r="${rad}" fill="url(#glow${k})">${moving&&!lite?`<animate attributeName="r" values="${rad};${rad*.78};${rad}" dur="4s" repeatCount="indefinite"/>`:""}</circle>${trails}</g>`);
    }
    markers.push(`<g data-a="wxSite:${k}" transform="translate(${u} ${v})"><title>${title}</title><circle r="21" fill="transparent"/><circle r="${active?11:8}" stroke="${active?"white":"#092238"}" stroke-width="3" fill="${col}"/></g>`);
    labels.push(`<g data-a="wxSite:${k}" transform="translate(${u} ${v+29})"><rect x="-43" y="-15" rx="10" width="86" height="28" fill="${active?"#ecffff":"#031b2ee6"}"/><text y="5" fill="${active?"#063048":"white"}">${amount}</text></g>`);
   }
   el.querySelector(".wxChart").innerHTML=`<svg viewBox="0 0 1000 575" aria-label="South Africa · ${layers[layer]}">
    <image href="${root}national-relief.webp" x="${(x-left)/factor}" y="${(y-top)/factor}" width="${width/factor}" height="${height/factor}" preserveAspectRatio="none"/>
    <rect width="100%" height="100%" fill="#021b34" opacity=".33"/>
    <g style="display:${this.wxZoom?"none":"block"}" fill="#d2ece5" opacity=".8" letter-spacing="3"><text x="395" y="177">SOUTH AFRICA</text><text x="850" y="460">INDIAN OCEAN</text><text x="83" y="350">ATLANTIC</text></g>
    ${halos.join("")}${markers.join("")}${labels.join("")}</svg>`;
   el.querySelector("output").textContent=date(day)+" · "+t.slice(11);
   el.querySelector("select").value=this.wxSite;
   el.querySelector("input").value=this.wxOffset;
  }
  bindHorizon(){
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
   this.stopWeather();this.hPicks=[];this.stopAudio();
  }
  horizonClick(a){
   const [cmd,id]=a.split(":"),el=this.el.querySelector(".wxView");
   switch(cmd){
    case "wxPlay":
     if(this.motionOff()||this.wxTimer){this.stopWeather();return true}
     el.querySelector('[data-a="wxPlay"]').textContent="Ⅱ Pause";
     this.wxTimer=setInterval(()=>{if(!document.hidden&&this.isConnected&&el.getClientRects().length){this.wxOffset=(this.wxOffset+1)%48;this.paintWeather()}},1400);return true;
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
