// Beach discovery, trip review and the forecast player share the dashboard snapshot.
export function experience(Base,{sports,fmt,esc,landscape,date,areas,icon}){
 const hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
 const dayAt=(now,n)=>new Date(Date.parse(now.slice(0,10)+"T00:00Z")+n*86400000).toISOString().slice(0,10);
 const region=s=>s.region==="KZN · Far North"?"KwaZulu-Natal":["Eastern Cape","Northern Cape","KwaZulu-Natal"].includes(s.region)?s.region:"Western Cape";
 const fields={wc:"Toilets",parking:"Parking",guard:"Guard info",access:"Access info",chair:"Beach wheelchair",shower:"Showers",flag:"Blue Flag"};
 const options=(choices,current)=>Object.entries(choices).map(([id,label])=>`<option value="${esc(id)}" ${id===String(current)?"selected":""}>${esc(label)}</option>`).join("");
 const any=(arr)=>Object.fromEntries(arr.map(x=>[x,x]));
 const minutes=(day,m,now)=>(Date.parse(day+"T00:00Z")-Date.parse(now+"Z"))/60000+m;
 return class Experience extends Base{
  finderForm(){
    const q=this.findQuery||{},days=Array.from({length:7},(_,i)=>dayAt(this.now,i));
    const hours=Array.from({length:25},(_,i)=>[i,hm(i*60)]);
    return `<div class="hBar finderPresets">${Object.entries({family:"Family",sea:"Warmest sea",wind:"Least wind",surf:"Surf",sunset:"Sunset photos",dog:"Dog zones",access:"Access info",flag:"Blue Flag",near:"≤30 min saved",weekend:"Weekend",reset:"Clear"}).map(([id,label])=>`<button type="button" data-a="preset:${id}" aria-pressed="${q.preset===id}">${label}</button>`).join("")}</div>
    <div class="finderControls">
      <label>Activity<select name="sport">${options(sports,q.sport||this.activity)}</select></label>
      <label>Date · SAST<select name="day">${options(Object.fromEntries(days.map((d,i)=>[d,i?date(d):"Today"])),days.includes(q.day)?q.day:days[this.sessionIndex]||days[0])}</select></label>
      <label>From<select name="start">${options(Object.fromEntries(hours.slice(0,-1)),q.start??5)}</select></label>
      <label>Until<select name="end">${options(Object.fromEntries(hours.slice(1)),q.end??21)}</select></label>
      <label>Province<select name="province">${options({"":"All coasts",...any(["Western Cape","Northern Cape","Eastern Cape","KwaZulu-Natal"])},q.province)}</select></label>
      <label>Beach or town<input type="search" name="term" value="${esc(q.term||"")}" placeholder="Anywhere"></label>
      <label>Radius from home<input aria-label="Radius in kilometres" name="radius" type="number" min="0" max="5000" placeholder="Any km" value="${q.radius||""}"></label>
      <label>Search<select name="scope">${options({all:"All beaches",saved:"Saved by me",shared:"Favourites"},q.scope)}</select></label>
    </div>
    <div class="finderNeeds">${Object.entries(fields).map(([k,label])=>`<label><input type="checkbox" name="facility" value="${k}" ${q.needs?.includes(k)?"checked":""}><span>${label}</span></label>`).join("")}</div>
    <div class="finderSubmit"><button type="button" class="btn" data-a="findNow">Find beaches ${icon("arrow",15)}</button><small>Uses your activity limits and straight-line distance. Checks up to five new forecasts per search. ${this.data.demo?"Fictional readings.":"Open-Meteo receives beach coordinates."}</small></div>
    <section class="finderResults" aria-live="polite"></section>`;
  }
  finderPool(q){
    const d=this.data, words=q.term.toLowerCase().trim().split(/\s+/);
    return Object.keys(d.sites).filter(k=>{
      const s=d.sites[k],km=this.fromHome(k);
      if(q.preset==="near"&&!(this.book.choices?.[k]?.travel>0&&this.book.choices[k].travel<=30))return false;
      if(q.preset==="dog"&&(!areas[k]?.dog||areas[k].dog==="Dogs prohibited"))return false;
      return (!q.radius||km!=null&&km<=q.radius)&&(!q.province||region(s)===q.province)&&
        (q.scope==="all"||(q.scope==="saved"?this.myBeaches:d.selected).includes(k))&&
        q.needs.every(id=>this.zaFeature(s,k,id))&&
        words.every(term=>[s.name,s.district,s.region,k.replaceAll("-"," ")].join(" ").toLowerCase().includes(term));
    }).sort((a,b)=>(this.fromHome(a)??Infinity)-(this.fromHome(b)??Infinity)||a.localeCompare(b));
  }
  fitFinder(q,pool){
    const matches=[],reasons=new Map();
    for(const k of pool){
      const rule=this.ruleFor(k,q.sport),travel=this.travelFor(k),km=this.fromHome(k);
      const ready=this.readyAt(k,this.prepMinutes),plan=this.computePlan(rule,k,q.day,ready);
      const windows=plan.windows.map(v=>({...v,start:Math.max(v.start,q.start*60),end:Math.min(v.end,q.end*60)}));
      if(q.preset==="sunset")for(const w of windows){
        w.start=Math.max(w.start,plan.set-120);w.end=Math.min(w.end,plan.set);
      }
      const w=this.bestSlice({windows},rule.profile.duration);
      if(!w||w.score<50||ready.slice(0,10)>q.day){
        const why=ready.slice(0,10)>q.day?"Too late after travel":plan.reason||"No matching time within your limits";
        reasons.set(why,(reasons.get(why)||0)+1);continue;
      }
      const journal=this.journalMatch(k,q.sport),penalty=Math.min(30,(travel||km||0)/5);
      const key=q.preset==="wind"?"wind":q.preset==="sea"?"sea_surface_temperature":null;
      if(key&&w.rows.some(r=>!Number.isFinite(r[key])))continue;
      const metric=key?w.rows.reduce((sum,r)=>sum+r[key],0)/w.rows.length:0;
      matches.push({metric,k,travel,km,w,day:q.day,sport:q.sport,rule,plan,suggested:true,finder:true,rank:w.score-penalty+(journal?.boost||0),journal});
    }
    return {matches:matches.sort((a,b)=>(q.preset==="wind"?a.metric-b.metric:b.metric-a.metric)||b.rank-a.rank||a.w.start-b.w.start),reasons};
  }
  modelSignal(k){
    const trend=this.data.trends?.[k];
    return ["Steady","Moderate change","Variable"][trend?.level]||"No history yet";
  }
  finderTiles(items,mini=false){
    return items.slice(0,3).map(({k,w,plan,sport,travel,km,journal,metric},i)=>{
      const s=plan.site,r=w.rows[0],art=this.artFor(k);
      const why=[travel?travel+" min drive":"Travel unset",km==null?"":fmt(km," km",0)].filter(Boolean);
      if(!mini&&["sea","wind"].includes(this.findQuery?.preset))why.unshift(fmt(metric,this.findQuery.preset==="sea"?"°C sea":" kt wind"));
      return `<button class="finderPick" data-a="findVisit:${i}">
        <div class="findArt" data-art="${art.key}">${landscape(art)}<span>${w.score}% fit</span></div>
        <div><b>${esc(s.name)}</b><strong>${date(plan.day)} · ${hm(w.start)}–${hm(w.end)}</strong>
        <small>${why.join(" · ")}</small>
        ${mini?"":`<small>${esc(this.activityMetric(sport,r))}</small>
        <small>${Object.entries(fields).filter(([key])=>this.zaFeature(s,k,key)).map(([,v])=>v).join(" · ")||"Facilities unconfirmed"}</small>
        <small>${this.isTemporary(k)?"On demand":this.modelSignal(k)}${journal?.boost?" · Journal included":""}</small><strong>Review session →</strong>`}</div></button>`;
    }).join("");
  }
  async findNow(){
    const box=this.el.querySelector(".finderPanel");
    if(!box||this.findBusy||!box.reportValidity())return;
    const info=new FormData(box),q=Object.fromEntries(info),out=box.querySelector(".finderResults");
    q.preset=this.findQuery?.preset;
    q.needs=info.getAll("facility");
    for(const field of ["start","end","radius"])q[field]=Number(q[field]);
    if(q.start>=q.end){out.textContent="Choose an end time after the start.";return}
    this.restoreForecasts();
    const pool=this.finderPool(q),d=this.data;
    const loaded=k=>this.data.selected.includes(k)||this.isTemporary(k);
    const searchKey=JSON.stringify(q);
    if(searchKey!==this.searchKey){
      this.searchKey=searchKey;
      this.findTried=new Set();
    }
    // Round-robin nearby towns for broad searches so that a dense group of
    // adjacent sites cannot consume all five on-demand checks.
    const buckets=new Map(),pending=[];
    for(const k of pool){
      if(loaded(k)||this.findTried.has(k))continue;
      const site=d.sites[k],key=site.district||site.region||"Cape Town";
      if(!buckets.has(key))buckets.set(key,[]);
      buckets.get(key).push(k);
    }
    while(buckets.size&&pending.length<5)for(const [key,keys] of buckets){
      pending.push(keys.shift());if(!keys.length)buckets.delete(key);
      if(pending.length===5)break;
    }
    this.findQuery=q;
    const valid=()=>box.isConnected&&this.dialog==="finder"&&this.findBusy===box;
    this.findBusy=box;
    const warnings=[];
    for(const input of box.elements)input.disabled=true;
    try{
      for(const [i,k] of pending.entries()){
        out.textContent=`Checking ${i+1} of ${pending.length} · ${d.sites[k].name}`;
        await this.requestForecast(k);
        if(!valid())return;
        if(loaded(k))this.findTried.add(k);
        else{
          const error=this.loadIssue.text||"Another forecast is loading. Try again.";
          warnings.push(d.sites[k].name+" · "+error);
          if(/minute|limit|another|wait/i.test(error))break;
        }
      }
      if(pool.every(k=>loaded(k)||this.findTried.has(k)))this.findTried.clear();
      const checked=pool.filter(loaded),{matches,reasons}=this.fitFinder(q,checked);
      if(q.preset==="weekend"){
        const other=Array.from({length:7},(_,i)=>dayAt(this.now,i)).filter(d=>d!==q.day&&[0,6].includes(new Date(d+"T12:00Z").getUTCDay()));
        for(const day of other)matches.push(...this.fitFinder({...q,day},checked).matches);
        matches.sort((a,b)=>b.rank-a.rank);
      }
      this.findResults=matches;
      out.innerHTML=`<div class="finderCount"><b>${matches.length? "Best matches · "+sports[q.sport]:"No matching session"}</b>
        <small>${pool.length} beaches in search · ${checked.length} checked · ${matches.length} matches</small></div>
        ${warnings.length?`<p role="alert">${esc(warnings.join(" / "))}</p>`:""}
        <div class="finderGrid">${this.finderTiles(matches)}</div>
        <small>${!pool.length?"Try a wider radius or fewer facilities.":matches.length&&q.preset==="dog"?"Read the beach’s posted zone and seasonal restrictions before taking a dog.":matches.length&&["sea","wind"].includes(q.preset)?"Ordered by mean conditions in each best matching session.":matches.length?"Ranked by fit, then adjusted for travel or distance and optional journal ratings. Check local conditions.":"Try another time or review your activity limits."}</small>
        ${reasons.size?`<details><summary>Why were beaches excluded?</summary>${[...reasons].map(([reason,n])=>`<p>${n} · ${esc(reason)}</p>`).join("")}</details>`:""}
        ${pool.length>checked.length?'<small>Showing checked forecasts only. Narrow the search by town or run again to check more beaches.</small>':""}`;
    }finally{
      if(this.findBusy===box)this.findBusy=null;
      for(const input of box.elements)input.disabled=false;
    }
  }
  finderCard(){
    const day=dayAt(this.now,this.sessionIndex),sport=this.activity;
    const {matches}=this.fitFinder({sport,day,start:0,end:24},this.data.selected);
    this.cardPicks=matches;
    return `<section class="smallActivity finderCard"><div class="finderCount"><b>Beach Finder</b><small>${sports[sport]} · ${date(day)}</small></div>
      ${this.finderTiles(matches,true)||"<p>No matching sessions among your favourites.</p>"}
      <button class="btn" data-a="openFinder">Search all beaches ${icon("arrow",16)}</button></section>`;
  }
  tripChoices(t){
    const length=t.end-t.start,choices=[];
    for(const k of this.data.selected){
      const travel=k===t.site?t.travel:this.travelFor(k);
      const ready=new Date(Date.parse(this.now+"Z")+60000*(travel+(t.prep||0))).toISOString().slice(0,16);
      const plan=this.computePlan(t,k,t.day,ready);
      if(ready.slice(0,10)>t.day)continue;
      const same=plan.windows.find(w=>w.start<=t.start&&w.end>=t.end);
      const w=same?{start:t.start,end:t.end,rows:same.rows.filter(r=>r.start<t.end&&r.end>t.start)}:this.bestSlice(plan,length/60);
      if(!w||!w.rows.length||k===t.site&&w.start===t.start)continue;
      const score=Math.round(w.rows.reduce((a,r)=>a+r.score,0)/w.rows.length);
      if(score>=50&&(t.score==null||score>t.score))choices.push({k,score,start:w.start,end:w.end,travel,rank:score-Math.min(30,(travel||this.fromHome(k)||0)/5)});
    }
    return choices.sort((a,b)=>Number(!a.travel)-Number(!b.travel)||b.rank-a.rank).slice(0,3);
  }
  replacementList(t){
    const choices=this.tripChoices(t);
    return choices.length?`<div class="replacement"><b>Other options · ${date(t.day)}</b><small>Allows for preparation and saved travel time. Confirm before changing your trip.</small>
      ${choices.map(({k,score,start,end,travel})=>`<button data-a="replaceSlot:${t.id}:${k}:${start}:${end}"><b>${esc(this.data.sites[k].name)} · ${score}%</b>
      <small>${hm(start)}–${hm(end)} · ${travel?"Leave "+hm((start-travel+1440)%1440)+(start<travel?" previous day":"")+" · "+travel+" min":"Check travel time"} →</small></button>`).join("")}</div>`:"";
  }
  beachDay(){
    const t=this.trips.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start)[0];
    if(!t)return `<section class="smallActivity dayCard"><b>Beach Day</b><p>No upcoming trips. Pick a shared favourite and save a session to see your countdown and packing list.</p><button class="btn" data-a="compare:you">Plan an outing →</button></section>`;
    const left=minutes(t.day,t.start-t.travel,this.now),pack=t.pack||[],done=pack.filter(x=>x.done).length;
    const due=this.needsTripReview(t)?"Recheck before leaving":left>0?(left<=t.prep?"Get ready · ":"")+"Leave in "+(left>=60?Math.floor(left/60)+" h ":"")+left%60+" min":left===0?"Departure time":left+t.travel>0?"Departure time passed":"Session underway";
    const score=t.score==null?"No forecast":t.score<0?"Forecast changed · Review needed":t.score+"% fit"+(t.initial!=null&&t.score!==t.initial?" · "+(t.score>t.initial?"+":"")+(t.score-t.initial)+" points":"");
    return `<section class="smallActivity dayCard"><div class="finderCount"><b>Beach Day</b><small>${date(t.day)} · ${hm(t.start)}–${hm(t.end)}</small></div>
      ${this.data.sites[t.site]?`<div class="findArt" data-art="${this.artFor(t.site).key}">${landscape(this.artFor(t.site))}<span>${sports[t.sport]}</span></div>`:""}
      <h3>${esc(this.data.sites[t.site]?.name||t.site)}</h3><b>${due}</b>
      <small>${score} · ${this.modelSignal(t.site)}</small>
      ${pack.length?`<progress value="${done}" max="${pack.length}"></progress><small>${done} of ${pack.length} packed</small>`:""}
      <button class="btn" data-a="tripReview">Review trip &amp; alternatives →</button></section>`;
  }
  cinemaFrame(hour=this.reelHour){
    const site=this.dialog==="theatre"?this.cinemaBeach||this.slug:this.slug;
    const now=this.now,day=this.reelDate||now.slice(0,10),h=hour??Number(now.slice(11,13));
    const plan=this.personalPlan(site,this.activity,day),r=plan.hours[h];
    const clock=hour==null?now.slice(11,16):hm(h*60);
    const wildlife=r.weather_code<45&&r.t>=plan.sun[0]&&r.t<plan.sun[1];
    this.filmReading={...r,daylight:wildlife};
    const level=r.weather_code>=95?"Storm":r.weather_code>=51?"Rain":r.weather_code==null?"Missing weather":r.weather_code===45||r.weather_code===48?"Mist":"";
    const text=[level,fmt(r.temperature_2m,"°C",0),fmt(r.wind," kt",0),fmt(r.swell_wave_height," m swell"),r.tide].filter(Boolean);
    const time=hour==null?{...r,t:now}:r;
    return `${this.activityScene(plan,time,wildlife?"living":null)}
      <div class="reelCaption"><small>${date(day)} · SAST${hour!=null?" · Forecast":""}</small>
      <b>${esc(plan.site.name)}</b><time>${clock}</time><small>${text.join(" · ")}</small></div>`;
  }
  reelControls(theatre=false){
    const disabled=this.motionOff();
    return `<div class="reelControls">
      <button class="btn playDay" data-a="runDay" ${disabled?"disabled":""}>${disabled?"Reduced motion":this.runningDay?"Ⅱ Pause":"▶ Play day"}</button>
      <button class="btn" data-a="speedDay" aria-label="Change playback speed">${this.daySpeed||1}×</button>
      <button class="btn" data-a="resetDay">${theatre?"Now":"Start of day"}</button>
      ${theatre?`<button class="btn" data-a="nextCoast">Next beach →</button>
      <button class="btn" data-a="rotateCoast" aria-pressed="${!!this.autoCoast}">Rotate ${this.autoCoast?"on":"off"}</button>`:'<button class="btn" data-a="openCinema">Beach Cinema</button>'}
      ${theatre?'<button class="btn" data-a="hAudio">Sound off</button><input type="range" class="hVolume" aria-label="Ocean volume" min="0" max="100" value="22"><button class="btn" data-a="wideCoast">⛶ Full screen</button>':""}
      </div>`;
  }
  cinemaCard(){
    return `<section class="cinemaCard">
      <div class="reelStage">${this.cinemaFrame()}</div>
      <div class="reelDock"><input aria-label="Cinema hour" class="reelHour" type="range" min="0" max="23" value="${this.reelHour??+this.now.slice(11,13)}">
      ${this.reelControls(true)}</div></section>`;
  }
  motionOff(){
    return this.el.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  bindCinema(){
    const theatre=this.el.querySelector(".cinemaCard");
    if(!theatre)return;
    const wake=()=>{
      theatre.classList.remove("hideDock");clearTimeout(this.dockTimer);
      if(this.motionOff())return;
      this.dockTimer=setTimeout(()=>theatre.classList.add("hideDock"),4500);
    };
    theatre.onpointermove=theatre.onpointerdown=theatre.onfocusin=wake;
    theatre.querySelector(".reelHour").oninput=e=>{this.stopDay();this.setFilmHour(+e.target.value)};
    wake();
    clearInterval(this.coastTimer);
    this.autoCoast??=this.c.rotate===true;
    this.el.querySelector('[data-a="rotateCoast"]').textContent="Rotate "+(this.autoCoast?"on":"off");
    this.el.querySelector('[data-a="rotateCoast"]').setAttribute("aria-pressed",String(this.autoCoast));
    if(this.autoCoast&&!this.motionOff())this.coastTimer=setInterval(()=>{
      if(!this.runningDay&&this.canPlay(theatre)&&!theatre.querySelector(":focus-visible"))this.nextCoast();
    },30000);
  }
  canPlay(node){
    return node?.isConnected&&!document.hidden&&this.visibleCard!==false&&!this.motionOff();
  }
  nextCoast(){
    const list=this.data.selected;
    const key=this.dialog==="theatre"?"cinemaBeach":"slug";
    this[key]=list[(list.indexOf(this[key])+1)%list.length];
    this.setFilmHour(this.reelHour);
  }
  setFilmHour(h){
    if(!this.runningDay)this.pausedAt=null;
    const stage=this.el.querySelector(".reelStage");
    if(stage){
      const old=stage.querySelector(".panorama");
      this.reelHour=h;
      stage.innerHTML=this.cinemaFrame();
      const rail=this.el.querySelector(".reelHour");
      rail.value=h??+this.now.slice(11,13);
      rail.setAttribute("aria-valuetext",hm(+rail.value*60)+" SAST");
      if(old&&!this.motionOff()&&this.el.dataset.motion!=="Lite"){
        old.querySelector("bwza-surf")?.remove();
        old.classList.add("skyFade");
        stage.querySelector(".actionStage").append(old);
        old.animate([{opacity:1},{opacity:0}],{duration:Math.min(950,1300/(this.daySpeed||1)),fill:"forwards"}).onfinish=()=>old.remove();
      }
    }else{
      const rail=this.el.querySelector(".activityHour");
      if(!rail)return this.stopDay();
      const current=this.el.querySelector("dialog .activityHour")||rail;
      current.value=h;
      current.dispatchEvent(new Event("input",{bubbles:true}));
      this.sceneHour=h;
    }
  }
  stopDay(){
    this.runningDay=false;
    clearTimeout(this.dayTimer);
    for(const btn of this.el?.querySelectorAll(".playDay")||[])if(!btn.disabled)btn.textContent="▶ Play day";
  }
  clearCinema(){
    this.stopDay();clearInterval(this.coastTimer);clearTimeout(this.dockTimer);
  }
  runDay(){
    this.runningDay=true;
    const stage=this.el.querySelector(".cinemaCard")||this.el.querySelector(".cinemaBody")||this.el.querySelector(".scenePanel");
    for(const btn of this.el.querySelectorAll(".playDay"))btn.textContent="Ⅱ Pause";
    const frame=()=>{
      if(!stage?.isConnected||!this.runningDay||this.motionOff())return this.stopDay();
      if(this.canPlay(stage)&&stage.getBoundingClientRect().bottom>=0&&stage.getBoundingClientRect().top<=innerHeight){
        const h=stage.matches(".cinemaCard")?this.reelHour:this.chosenHour;
        if(h===23){
          if(!stage.matches(".cinemaCard")){this.stopDay();if(!this.dialog)this.draw();return}
          if(this.autoCoast)this.nextCoast();
        }
        this.setFilmHour(((h??-1)+1)%24);
      }
      this.dayTimer=setTimeout(frame,2400/(this.daySpeed||1));
    };
    const first=this.pausedAt;
    this.pausedAt=null;
    this.setFilmHour(first==null||first===23?0:first);
    this.dayTimer=setTimeout(frame,2400/(this.daySpeed||1));
  }
  experienceClick(a){
    const [cmd,id,k,start,end]=a.split(":");
    switch(cmd){
      case "preset":{
        if(this.findBusy)return true;
        const q={preset:id,sport:({surf:"surf",family:"family",sunset:"photo",dog:"dog"})[id]||this.activity,day:this.now.slice(0,10),needs:({family:["wc","parking","guard"],access:["access"],flag:["flag"]})[id]||[]};
        if(id==="weekend")q.day=Array.from({length:7},(_,i)=>dayAt(this.now,i)).find(d=>[0,6].includes(new Date(d+"T12:00Z").getUTCDay()));
        this.findResults=[];this.findQuery=q;
        const box=this.el.querySelector(".finderPanel");box.innerHTML=this.finderForm();
        if(id==="weekend")box.elements.day.onchange=()=>{this.findQuery.preset=null;box.querySelector('[aria-pressed=true]')?.setAttribute("aria-pressed","false")};
        return true;
      }
      case "findNow":this.findNow();return true;
      case "openFinder":
        this.expanded=true;this.dialog="finder";this.draw();return true;
      case "findVisit":{
        const pick=(this.dialog==="finder"?this.findResults:this.cardPicks)?.[+id];
        if(!pick)return true;
        this.dialog=null;this.expanded=true;this.tab="activities";this.slug=pick.k;
        this.activeSport=pick.sport;this.sessionSelection=pick;this.outing=this.daysFromNow(pick.day);
        this.chosenHour=Math.floor(pick.w.start/60);this.rememberBeach(pick.k);this.draw();
        this.el.querySelector(".scenePanel")?.scrollIntoView({block:"nearest"});return true;
      }
      case "tripReview":this.expanded=true;this.click("journeys");return true;
      case "replaceSlot":{
        const t=this.trips.find(t=>t.id===id);
        if(t&&this.data.selected.includes(k)){
          this.editing={t,site:k,duplicate:false,proposed:{start:+start,end:+end}};
          this.dialog="move";this.draw();
        }
        return true;
      }
      case "runDay":
        if(this.runningDay){this.pausedAt=this.el.querySelector(".cinemaCard")?this.reelHour:this.chosenHour;this.stopDay();if(!this.dialog&&this.tab==="activities"&&!this.el.querySelector(".cinemaCard"))this.draw()}
        else if(!this.motionOff())this.runDay();
        return true;
      case "speedDay":
        this.daySpeed=({1:2,2:4,4:.5})[this.daySpeed||1]||1;
        for(const b of this.el.querySelectorAll('[data-a="speedDay"]'))b.textContent=this.daySpeed+"×";
        return true;
      case "resetDay":
        this.pausedAt=null;this.stopDay();
        if(this.el.querySelector(".cinemaCard")){this.reelDate=null;this.setFilmHour(null)}
        else{this.setFilmHour(0);if(!this.dialog)this.draw()}
        return true;
      case "nextCoast":this.nextCoast();return true;
      case "rotateCoast":this.autoCoast=!this.autoCoast;this.bindCinema();return true;
      case "openCinema":
        this.expanded=true;
        this.cinemaBeach=this.slug;this.pausedAt=null;this.reelDate=this.activityPlan().day;this.reelHour=this.chosenHour??this.sceneHour;
        this.dialog="theatre";this.draw();return true;
      case "wideCoast":{
        const theatre=this.el.querySelector(".cinemaCard");
        if(this.shadowRoot.fullscreenElement)document.exitFullscreen();
        else if(theatre.requestFullscreen)theatre.requestFullscreen().catch(()=>theatre.classList.toggle("wideFallback"));
        else theatre.classList.toggle("wideFallback");
        return true;
      }
      default:return false;
    }
  }
 }
}
