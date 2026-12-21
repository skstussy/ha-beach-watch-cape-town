// Per-card browsing state. A temporary lookup never joins the monitored list.
export function explorer(Base,{esc,icon,fmt,sports,landscape,local,compass,areas,ext,satellite,map}){
 const normalize=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const hour=h=>String(h).padStart(2,"0")+":00";
 const places=["Western Cape","Eastern Cape","KwaZulu-Natal","Northern Cape"];
 const region=s=>s.region==="KZN · Far North"?"KwaZulu-Natal":places.includes(s.region)?s.region:"Western Cape";
 return class Explorer extends Base{
  prepField(minutes=this.prepMinutes){
    return `<label>Prep minutes<input type="number" min="0" max="120" name="prep" value="${minutes}"></label>`;
  }
  keepForecast(){
    const d=this.data;
    return `${!(d.demo||d.can_add)?"Ask an administrator to add this beach.":d.selected.length>=16?"All 16 slots are full. Edit favourites in Configure.":this.zaConfirm?this.confirmFavourite():'<button class="btn" data-a="za:confirm">Add to forecast favourites</button>'}
      <small class="zaFeedback" role="status">${esc(this.zaNote)}</small>`;
  }
  dayTimeline(plan,selected){
    const peak=plan.hours.reduce((best,r)=>{
      const score=this.matchAt(plan,r.h).score;
      return score!=null&&(!best||score>best.score)?{h:r.h,score}:best;
    },null);
    const cols=plan.hours.map(r=>{
      const m=this.matchAt(plan,r.h),fit=m.score;
      const night=r.t<plan.sun[0]||r.t>=plan.sun[1],code=r.weather_code;
      const symbol=!Number.isFinite(code)?"–":code>=95?"ϟ":code>=51?"☂":night?"☾":code>=3?"☁":"☀";
      const best=!!plan.best?.rows.some(t=>t.h===r.h);
      const tide=r.tide==="Rising"?"↗":r.tide==="Falling"?"↘":r.tide==="Level"?"→":"–";
      return `<button class="dayHour${best?" prime":""}" data-a="scrubHour:${r.h}" aria-pressed="${selected===r.h}"
        aria-label="${hour(r.h)} SAST, ${fmt(r.wind," knots",0)}, ${fmt(r.swell_wave_height," m swell")}, tide ${r.tide}, ${fit==null?esc(m.reason):fit+' percent fit'}">
        <strong>${hour(r.h)}</strong><i>${symbol}</i><span>${fmt(r.wind,"",0)}</span><span>${fmt(r.swell_wave_height,"")}</span><span>${tide}</span><b>${fit==null?"–":fit+"%"}</b></button>`;
    }).join("");
    return `<section class="dayRibbon">
      <div class="dayTop"><b>Day timeline</b>${peak?`<button data-a="scrubHour:${peak.h}">Top fit ${hour(peak.h)} ↗</button>`:""}<small>SAST</small></div>
      <div class="dayGrid"><div class="dayLabels"><b>Hour</b><span>Sky</span><span>Wind kt</span><span>Swell m</span><span>Tide</span><b>Fit</b></div>
      <div class="dayHours" role="group" aria-label="Hourly activity forecast">${cols}</div></div></section>`;
  }
  centreTimeline(h){
    const bar=this.el.querySelector(".dayHours");
    if(!bar)return;
    const count=Math.min(24,Math.max(3,Math.floor((bar.clientWidth+4)/56)));
    bar.style.setProperty("--hours",count);
    for(const button of bar.children)button.setAttribute("aria-pressed",button===bar.children[h]);
    if(bar.children[h])bar.scrollLeft=bar.children[Math.max(0,h-Math.floor(count/2))].offsetLeft;
  }
  explainFit(plan,r){
    const k=plan.k,s=plan.site,id=this.activity,m=this.matchAt(plan,r.h);
    const degree=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?Math.round(Math.abs((a-b+540)%360-180))+"°":"unknown";
    const next=this.data.marine?.[k]?.turns?.find(t=>t.time>r.t);
    const wind=`${r.shore.label} · ${fmt(r.wind," kt",0)}, gusts ${fmt(r.gust," kt",0)}`;
    const surf=`${fmt(r.swell_wave_height," m")} swell from ${compass(r.swell_wave_direction)} every ${fmt(r.swell_wave_period," s",0)}`;
    const facts=[m.reason];
    if(id==="surf")facts.push(surf,`Swell angle to estimated sea side ${degree(r.swell_wave_direction,s.facing)} · ${wind}`);
    else if(["kite","sail"].includes(id))facts.push(wind,`Gust spread ${Number.isFinite(r.gust)&&Number.isFinite(r.wind)?fmt(Math.max(0,r.gust-r.wind)," kt"):"unknown"} · sea side ${compass(s.facing)}`,
      this.book.profiles?.[k]?.[this.book.active?.[k]]?.gear||"Review your equipment ranges and local launch rules.");
    else if(id==="swim")facts.push(this.rosterStatus(s,k),s.region?"No automated municipal water feed":`City sample · ${this.data.quality?.[k]?.flag||"Unknown"} ${this.data.quality?.[k]?.date||""}`,"Check flags and lifeguard presence on arrival.");
    else if(id==="dog")facts.push(areas[k]?.dog||"Dog access unconfirmed. Check local seasonal rules and signs.",`Air ${fmt(r.temperature_2m,"°C")} · UV ${fmt(r.uv_index)}`);
    else if(id==="family")facts.push(["wc","parking","guard"].map((key,i)=>["Toilets","Parking","Guard info"][i]+(this.zaFeature(s,k,key)?" listed":" unknown")).join(" · "),`Air ${fmt(r.temperature_2m,"°C")} · UV ${fmt(r.uv_index)} · ${wind}`);
    else if(["fish","photo"].includes(id))facts.push(`Sunrise ${plan.sun[0]?.slice(11,16)||"—"} · Sunset ${plan.sun[1]?.slice(11,16)||"—"}`,`Tide ${r.tide.toLowerCase()}${next?" · "+next.kind+" ≈ "+next.time.slice(5,16).replace("T"," "):""}`);
    else facts.push(wind,id==="run"?`Air ${fmt(r.temperature_2m,"°C")} · UV ${fmt(r.uv_index)}`:surf);
    return `<details><summary>Why this rating? · ${m.label}</summary>
     ${facts.map(v=>`<p>${esc(v)}</p>`).join("")}
     <small>Preference fit only. Access and current safety require local confirmation.</small></details>`;
  }
  diagnostics(){
    const d=this.data,k=this.slug;
    const ideas=[];
    if(d.selected.includes(k)){
      ideas.push("Notify when a favourite becomes the highest-ranked match.");
      if(this.r.wind_gusts_10m!=null)ideas.push("Use the gust sensor in a numeric state automation with your own wind limit.");
      if(this.r.uv_index!=null)ideas.push("Use a UV threshold to add a sun protection reminder.");
    }
    return `<div class="installState"><b>Beach Watch ZA · Frontend 2.4.0</b>
      <small>Integration ${esc(d.version|| (d.demo?"offline demo":"version unknown"))} · ${d.selected.length}/16 favourites · ${this.temporary.size} temporary</small>
      ${!d.demo&&d.version!=="2.4.0"?"<p>Check the installed version in HACS, restart Core and refresh the dashboard.</p><button data-a='reloadWatch'>Reload dashboard</button>":""}
      ${this.isTemporary()?`<p>On demand · ${this.stampFor(k)}</p>`:""}
      ${this.loadIssue.k?`<p>Last lookup · ${esc(this.loadIssue.text)}</p>`:""}
      <details><summary>Automation ideas</summary>${ideas.length?ideas.map(x=>`<p>${x}</p>`).join(""):"Add a forecast favourite for sensors and automations."}<small>Set up in Home Assistant → Automations. Nothing is enabled automatically.</small></details></div>`;
  }
  resetBrowser(){
    this.cinemaBeach=this.searchKey=this.pausedAt=this.findBusy=this.findQuery=this.cardPicks=this.findResults=this.reelHour=this.reelDate=this.autoCoast=null;
    this.browse={term:"",group:"all",province:"",sport:"",compare:[],side:false};
    this.temporary=new Map();
    this.loadingBeach=null;
    this.loadIssue={};
  }
  get recent(){
    return Array.isArray(this.look.recent)?this.look.recent.filter(k=>Object.hasOwn(this.data.sites,k)):[];
  }
  rememberBeach(k){
    this.saveView({recent:[k,...this.recent.filter(x=>x!==k)].slice(0,10),lastSport:this.activity});
  }
  isTemporary(k=this.slug){
    return !this.data.selected.includes(k)&&this.temporary.has(k);
  }
  restoreForecasts(){
    const d=this.data;
    if(!d||!this.temporary.size)return;
    for(const [k,item] of this.temporary){
      if(!d.sites[k]||d.selected.includes(k)||item.expires<=Date.now()){
        this.temporary.delete(k);
        if(!d.selected.includes(k))for(const field of ["air","marine","snap"])if(d[field])delete d[field][k];
        continue;
      }
      const stamp=this.now.slice(0,13)+":00";
      if(item.hour!==stamp){
        item.hour=stamp;
        item.snap={...item.snap,...item.marine.hours[stamp],...item.air.hours[stamp]};
      }
      if(d.snap[k]===item.snap)continue;
      for(const field of ["air","marine","snap"])d[field]={...d[field],[k]:item[field]};
    }
  }
  async requestForecast(k){
    const d=this.data,store=this.temporary;
    if(this.loadingBeach||!Object.hasOwn(d.sites,k)||d.selected.includes(k)||store.has(k))return;
    this.loadingBeach=k;this.loadIssue={};
    this.redrawLookup();
    try{
      let item;
      if(d.demo){
        const source=d.selected.find(id=>d.sites[id].region===d.sites[k].region)||d.selected[0];
        item={site:k,updated:{air:d.now,marine:d.now}};
        for(const name of ["air","marine","snap"])item[name]=structuredClone(d[name]?.[source]);
      }else item=await this.h.callWS({type:"ha_beach_watch_cape_town/dashboard",action:"forecast",site:k});
      if(this.temporary!==store||!this.data||this.data.selected.includes(k))return;
      if(item.site!==k||!item.air?.hours||!item.marine?.hours||!item.snap)throw Error("Incomplete forecast");
      // Never extend a cached series beyond the normal refresh time.
      item.expires=d.demo?Infinity:Math.min(Date.parse(item.updated.air)+3600000,Date.parse(item.updated.marine)+10800000);
      if(!(item.expires>Date.now()))throw Error("Forecast has expired. Try again.");
      // Bound memory on wall panels that stay open for days.
      if(store.size>=12){
        const oldest=[...store.keys()].find(id=>id!==this.slug&&!this.browse.compare.includes(id));
        if(oldest)store.get(oldest).expires=0;
      }
      store.set(k,item);
      this.restoreForecasts();
    }catch(e){
      if(store===this.temporary)this.loadIssue={k,text:e.message||"Forecast unavailable"};
    }finally{
      if(store===this.temporary){this.loadingBeach=null;this.redrawLookup()}
    }
  }
  redrawLookup(){
    if(!this.data||!this.isConnected)return;
    if(this.dialog==="browser")this.updateBrowser();
    else if(!this.dialog)this.draw();
  }
  forecastButton(k){
    const busy=this.loadingBeach===k,err=this.loadIssue.k===k;
    return `<button class="btn getForecast" data-a="lookup:${k}" ${this.loadingBeach?"disabled":""}>${busy?"Loading…":err?"Retry forecast":"Load forecast"}</button>
      ${err?`<small role="alert">${esc(this.loadIssue.text)}</small>`:""}`;
  }
  stampFor(k){
    const item=this.temporary.get(k),d=this.data;
    if(d.demo)return item?"Sample forecast · Preview only":"Sample forecast";
    const time=kind=>{
      const stamp=item?item.updated[kind]:d.health?.[kind]?.last;
      return stamp&&Number.isFinite(Date.parse(stamp))?local(stamp).slice(5,16).replace("T"," "):"—";
    };
    return `Weather ${time("air")} · Sea ${time("marine")} SAST`;
  }
  forecastStrip(){
    const k=this.slug;
    return `<div class="fetchStrip"><div><b>${this.isTemporary()?"On demand":"Forecast favourite"}</b><small>${this.stampFor(k)}</small></div>
      <button class="btn" data-a="dialog:feeds">Status</button></div>`;
  }
  offerForecast(k){
    return `<section class="offerForecast"><div><b>Hourly forecast</b><small>${this.data.demo?"Load a fictional forecast in this demo.":"Request weather and sea conditions from Open-Meteo."} Your favourites stay unchanged.</small></div>${this.forecastButton(k)}</section>`;
  }
  temporaryToday(){
    const k=this.slug,r=this.r;
    const links=`<div class="maplinks">${ext(satellite(this.s),"Google Maps · Satellite","btn satellite")}${ext(map(this.s.lat,this.s.lon),"Open pin","btn")}<button class="btn" data-a="tab:guide">Guide</button></div>`;
    return this.guideBanner()+(!this.isTemporary()?this.offerForecast(k)+links:`${this.forecastStrip()}
      <div class="sessionStats">${[["Air",fmt(r.temperature_2m,"°C")],["Sea",fmt(r.sea_surface_temperature,"°C")],["Wind",this.wind(r.wind_speed_10m)],["Swell",fmt(r.swell_wave_height," m")]].map(([title,value])=>`<div><small>${title}</small><b>${value}</b></div>`).join("")}</div>
      <p>${this.tideReading(this.now).join(" · ")}</p><button class="btn" data-a="tab:tides">Seven-day forecast</button>`);
  }
  browserButton(){
    return `<button class="browseKey" data-a="dialog:browser" aria-label="Browse beaches" title="Browse beaches"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>Browse</span></button>`;
  }
  browserPanel(){
    const b=this.browse;
    const options=rows=>rows.map(([id,label])=>`<option value="${id}">${label}</option>`).join("");
    return `<div class="findBar">
      <input type="search" autofocus autocomplete="off" aria-label="Search beaches" placeholder="Search beaches or towns" value="${esc(b.term)}">
      <select aria-label="Province" data-filter="province"><option value="">All provinces</option>${options(places.map(p=>[p,p]))}</select>
      <select aria-label="Activity" data-filter="sport"><option value="">All activities</option>${options(Object.entries(sports))}</select>
    </div>
    <div class="findTabs"><button data-a="openFinder">Beach Finder →</button>${[["all","All"],["near","Nearest"],["mine","Saved"],["recent","Recent"],["shared","Forecasts"]].map(([id,label])=>`<button data-a="browseGroup:${id}" aria-pressed="${b.group===id}">${label}</button>`).join("")}</div>
    <div class="findContent"></div>`;
  }
  bindBrowser(){
    const dialog=this.el.querySelector(".beachBrowser"),b=this.browse;
    const search=dialog.querySelector("input");
    search.oninput=()=>{b.term=search.value;b.side=false;this.updateBrowser();dialog.querySelector(".findGrid").scrollTop=0};
    for(const field of dialog.querySelectorAll("[data-filter]")){
      field.value=b[field.dataset.filter];
      field.onchange=()=>{b[field.dataset.filter]=field.value;b.side=false;this.updateBrowser();dialog.querySelector(".findGrid").scrollTop=0};
    }
    this.updateBrowser();
  }
  browserAction(cmd,v){
    const b=this.browse;
    if(cmd==="dialog"&&v==="browser")this.restoreForecasts();
    if(cmd==="lookup"){this.requestForecast(v);return true}
    if(cmd==="browseVisit"){
      if(!Object.hasOwn(this.data.sites,v))return true;
      this.dialog=null;
      if(b.sport){this.activeSport=b.sport;this.tab="activities"}
      else if(this.tab==="best")this.tab="activities";
      this.choose(v);
      return true;
    }
    if(cmd==="browseGroup"){b.group=v;b.side=false}
    else if(cmd==="browseCompare"){
      if(b.compare.includes(v))b.compare=b.compare.filter(k=>k!==v);
      else if(b.compare.length<3)b.compare.push(v);
      if(!b.compare.length)b.side=false;
    }else if(cmd==="browseSide")b.side=!b.side;
    else if(cmd==="browseClear"){
      Object.assign(b,{term:"",sport:"",province:"",group:"all",side:false});
      return this.draw(),true;
    }else return false;
    this.updateBrowser();
    if(cmd!=="browseCompare")this.el.querySelector(".findGrid").scrollTop=0;
    return true;
  }
  updateBrowser(){
    this.restoreForecasts();
    const panel=this.el.querySelector(".findContent");
    if(!panel)return;
    const d=this.data,b=this.browse,q=normalize(b.term),saved=this.myBeaches,recent=this.recent;
    b.compare=b.compare.filter(k=>d.sites[k]);
    const monitored=k=>d.selected.includes(k);
    const ready=k=>monitored(k)||this.isTemporary(k);
    const dist=k=>this.fromHome(k);
    const sport=b.sport||this.activity;
    for(const button of this.el.querySelectorAll(".findTabs button"))
      button.setAttribute("aria-pressed",!b.side&&button.dataset.a==="browseGroup:"+b.group);
    const group={recent,mine:saved,shared:d.selected}[b.group]||Object.keys(d.sites);
    const plans=new Map();
    const plan=k=>{
      if(!plans.has(k))plans.set(k,this.personalPlan(k,sport,this.now.slice(0,10)));
      return plans.get(k);
    };
    const rows=b.side?b.compare:group.filter(k=>{
      const s=d.sites[k];
      if(b.province&&region(s)!==b.province)return false;
      if(q&&!normalize([s.name,s.district||"",s.region||"Cape Town",k].join(" ")).includes(q))return false;
      return !b.sport||ready(k)&&plan(k).best;
    });
    if(!b.side&&["near","all"].includes(b.group))rows.sort((a,c)=>{
      if(b.group==="near")return (dist(a)??Infinity)-(dist(c)??Infinity);
      const rank=k=>k===this.slug?-1:monitored(k)?0:this.isTemporary(k)?1:2;
      return rank(a)-rank(c)||d.sites[a].name.localeCompare(d.sites[c].name);
    });
    const render=k=>{
      const site=d.sites[k],km=dist(k),art=this.artFor(k),checked=b.compare.includes(k);
      const badge=monitored(k)?"Favourite":ready(k)?"On demand":"Load on demand";
      const best=ready(k)&&(b.side||b.sport)?plan(k).best:null;
      const match=best?`${hour(Math.floor(best.start/60)).slice(0,3)}${String(best.start%60).padStart(2,"0")} · ${best.score}% fit`:"No matching window";
      const r=d.snap[k]||{};
      return `<article class="findTile" data-key="${k}">
        <button class="findPick" data-a="browseVisit:${k}">
          <div class="findArt" data-art="${art.key}">${landscape(art)}<span>${badge}</span></div>
          <strong>${esc(site.name)}</strong><small>${esc(site.region||"Cape Town")}${km==null?"":" · "+fmt(km," km",0)}</small>
          ${b.sport||b.side?`<small>${ready(k)?match:"Forecast needed"}</small>`:""}
        </button>
        ${b.side?`<div class="findFacts">${ready(k)?`<b>${this.wind(r.wind_speed_10m)} · ${fmt(r.swell_wave_height," m swell")}</b><small>${this.stampFor(k)}</small>`:this.forecastButton(k)}
          <small>${["wc","parking","guard"].map((key,i)=>this.zaFeature(site,k,key)?["Toilets","Parking","Guard info"][i]:"").filter(Boolean).join(" · ")||"Facilities unconfirmed"}</small></div>`:""}
        <button class="markCompare" aria-pressed="${checked}" data-a="browseCompare:${k}" ${!checked&&b.compare.length>=3?"disabled":""}>${checked?"✓ Selected":"+ Compare"}</button>
      </article>`;
    };
    const scroll=panel.querySelector(".findGrid")?.scrollTop||0;
    const focused=this.shadowRoot.activeElement?.dataset?.a;
    panel.innerHTML=`<div class="findCount"><b aria-live="polite">${b.side?sports[sport]+" · Today":rows.length+(rows.length===1?" beach":" beaches")}</b>
      ${b.term||b.province||b.sport?`<button data-a="browseClear">Clear</button>`:""}<button data-a="browseSide" ${b.compare.length?"":"disabled"}>${b.side?"Back to beaches":"Compare "+b.compare.length+" / 3"}</button></div>
      ${b.sport||b.side?"<small>Today’s matches use loaded forecasts and personal limits. Check local rules.</small>":""}
      ${b.group==="near"&&!b.side?"<small>Distance from Home Assistant’s home location.</small>":""}
      <div class="findGrid">${rows.map(render).join("")}</div>
      ${rows.length?"":'<p>No matches. Try a different search or load a forecast first.</p><button class="btn" data-a="browseClear">Reset filters</button>'}`;
    panel.querySelector(".findGrid").scrollTop=scroll;
    if(focused)for(const node of panel.querySelectorAll("[data-a]")){
      if(node.dataset.a===focused){node.focus({preventScroll:true});break}
    }
  }
 };
}
