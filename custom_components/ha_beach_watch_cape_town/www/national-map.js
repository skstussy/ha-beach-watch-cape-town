// Municipal snapshots are never mixed with the Cape Town feed or its alert rules.
const durbanSamples = {
  "kzn-ushaka": [14,"<10"], "kzn-south": [14,30], "kzn-north": [14,216],
  "kzn-umhlanga": [14,158], "kzn-bronze": [14,336], "kzn-toti": [15,10],
  "kzn-ansteys": [15,345], "za-osm-n12987636647": [15,134],
  "za-geo-1012646":[14,309],"za-geo-1015658":[14,241],"za-geo-1020843":[14,292],"za-geo-1023677":[14,20]
};
export function municipalReport(key,site,ext,esc) {
  const sample=durbanSamples[key];
  const report="https://www.durban.gov.za/uploads/0000/12/2026/12/17/beachwaterqualityresults16dec2026.pdf";
  if(site.district==="eThekwini") return `<div class="zaReport"><b>eThekwini · Water quality</b>
    ${sample?`<p>Historical E. coli result · ${esc(sample[1])} per 100 mL · ${sample[0]} Dec 2026. This archived reading cannot indicate current conditions.</p>${ext(report,"Source PDF")} · `:""}
    ${ext("https://beachwater.durban.gov.za/","Check municipal results")}</div>`;
  if(key==="gr-knysna")return `<div class="zaReport">${ext("https://www.knysna.gov.za/live-here/environment/lagoon-update/","Knysna · Municipal estuary water reports")}<small>Lagoon tests apply to the sampling sites listed in each report.</small></div>`;
  return "";
}
const embeddedLine = null;
let nationalLine = embeddedLine, lineRequest;
const siteTypes={beach:"Beach",custom:"Custom beach"};
const visitFilters={flag:"Blue Flag",pilot:"Blue Flag pilot",guard:"Lifeguard information",wc:"Toilets",parking:"Parking",chair:"Beach wheelchair",access:"Access information",shower:"Showers"};
const provinces=["Northern Cape","Western Cape","Eastern Cape","KwaZulu-Natal"];
function province(s){
  if(s.region==="Northern Cape")return 0;
  if(s.region==="Eastern Cape")return 2;
  return ["KwaZulu-Natal","KZN · Far North"].includes(s.region)?3:1;
}
function closestShore(lon,lat){
  const xScale=111.195*Math.cos(lat*Math.PI/180);
  let best={distance:Infinity};
  for(let i=1;i<nationalLine.length;i++){
    const [x,y]=nationalLine[i-1],[u,v]=nationalLine[i];
    const dx=(u-x)*xScale,dy=(v-y)*111.195;
    const a=(lon-x)*xScale,b=(lat-y)*111.195;
    const t=Math.max(0,Math.min(1,(a*dx+b*dy)/(dx*dx+dy*dy||1)));
    const distance=Math.hypot(a-t*dx,b-t*dy);
    if(distance<best.distance)best={distance,lon:+(x+t*(u-x)).toFixed(5),lat:+(y+t*(v-y)).toFixed(5)};
  }
  return best;
}

export function buildNational(Base,{esc,fmt,icon,ext,root,project,clamp,reliefBounds,areas,landscape,beachScenes}){
 return class extends Base {
  resetDiscovery(){
    this.zaFilters=new Set();
    this.zaConfirm=this.zaPicking=false;
    this.zaNote="";
    this.zaMine=this.zaFavourites=this.zaGallery=this.zaMore=this.zaComparing=false;
    this.zaCompare=[];
    this.zaProvince=this.zaMembers=this.zaTarget=this.zaPin=null;
    this.zaScale=1;
    this.shortlist=this.lastPick=this.sessionSelection=this.briefSlots=null;
    this.weekendPair=this.customiseBrief=false;
    this.forYou=this.onlySaved=this.weekendFamily=this.showInterests=false;
    this.todayRank=this.rankMine=this.rankFiltered=false;
    this.rankOffset=0;
  }
  get myBeaches(){
    return (this.book.saved_beaches||[]).filter(k=>Object.hasOwn(this.data.sites,k));
  }
  saveBeachButton(k){
    const saved=this.myBeaches.includes(k);
    return `<button data-a="za:saveMine/${k}" aria-pressed="${saved}">${saved?"♥ Saved":"♡ Save for me"}</button>`;
  }
  rosterStatus(s,k){
    const today=this.now.slice(0,10);
    if(!this.zaRoster(s,k))return "Duty unknown";
    const schedule=s.patrol_window;
    const end=schedule?.[1]||(s.district==="George"&&s.roster?"2027-01-31":s.service?.includes("Dec 2026 festive")?"2026-12-31":null);
    if(end&&today>end)return "Schedule expired · Duty unknown";
    if(schedule&&today<schedule[0])return "Season ahead · Duty unknown";
    return "Published information only · Duty unknown";
  }
  refreshNational(){
    this.nationalAction(this.zaProvince==null?"all":"region/"+this.zaProvince);
  }
  get zaFamily(){
    return ["wc","guard","parking"].every(key=>this.zaFilters.has(key));
  }
  discoveryAction(op,val){
    const chips=this.zaFilters;
    switch(op){
      case "discover":
        this.tab="atlas";this.nationalView=true;this.dialog=null;
        this.refreshNational();return;
      case "feature":
        if(chips.has(val))chips.delete(val);
        else {
          if(val==="flag")chips.delete("pilot");
          if(val==="pilot")chips.delete("flag");
          chips.add(val);
        }
        break;
      case "family":{
        const active=this.zaFamily;
        for(const key of ["wc","guard","parking"])active?chips.delete(key):chips.add(key);
        break;
      }
      case "mine":this.zaMine=!this.zaMine;break;
      case "saveMine":
        return this.editBook({op:"save_beach",site:val,saved:!this.myBeaches.includes(val)});
      case "more":this.zaMore=!this.zaMore;return this.draw();
      case "gallery":this.zaGallery=!this.zaGallery;return this.draw();
      case "compare":
        this.zaComparing=!this.zaComparing;
        if(this.zaComparing&&!this.zaCompare.length)this.zaCompare.push(this.slug);
        return this.draw();
      case "add":
        if(Object.hasOwn(this.data.sites,val)&&this.zaCompare.length<3&&!this.zaCompare.includes(val))this.zaCompare.push(val);
        this.zaComparing=true;
        this.draw();
        this.el.querySelector(".tripCompare")?.scrollIntoView({block:"nearest"});return;
      case "remove":
        this.zaCompare=this.zaCompare.filter(k=>k!==val);return this.draw();
      case "travel":
        if(!this.data.selected.includes(val))return;
        this.slug=val;return this.click("dialog:choice");
      case "rank":
        if(this.zaFamily)this.activeSport="family";
        this.rankFiltered=true;this.rankMine=false;this.rankOffset=0;
        return this.click("compare:today");
      case "unfilter":this.rankFiltered=false;return this.draw();
      case "rankMine":this.rankMine=!this.rankMine;return this.draw();
      case "when":this.rankOffset=+val;return this.draw();
      default:return false;
    }
    this.refreshNational();
  }
  tripControls(sites){
    const chip=(op,label,active)=>`<button data-a="za:${op}" aria-pressed="${!!active}">${label}</button>`;
    const count=this.zaFilters.size;
    const features=Object.entries(visitFilters).map(([key,label])=>chip("feature/"+key,label,this.zaFilters.has(key))).join("");
    const title=Array.from(this.zaFilters,k=>visitFilters[k]).join(" · ");
    return `<div class="tripBar">
      ${chip("more","Filters"+(count?" · "+count:""),this.zaMore)}
      ${chip("family","Family",this.zaFamily)}
      ${chip("mine","♥ Mine · "+this.myBeaches.length,this.zaMine)}
      ${chip("compare","Compare"+(this.zaCompare.length?" · "+this.zaCompare.length:""),this.zaComparing)}
      ${chip("gallery","Gallery",this.zaGallery)}
      <button data-a="za:rank">Best beach today →</button>
      ${count||this.zaMine||this.zaFavourites?'<button data-a="za:all/reset">Clear filters</button>':""}
    </div>
    ${this.zaMore?`<div class="tripFilters"><small>Match every selection</small><div class="tripBar">${features}</div></div>`:""}
    ${count?`<small class="tripSummary">${title}${this.zaFamily?" · Access details first in gallery. Check duty on site.":""}</small>`:""}
    ${this.zaMine&&!this.myBeaches.length?"<p>Use Save for me on any beach to build your private list.</p>":""}
    ${this.zaComparing?this.compareBeaches(sites):""}`;
  }
  compareBeaches(sites){
    const keys=this.zaCompare=this.zaCompare.filter(k=>Object.hasOwn(this.data.sites,k));
    const options=sites.filter(([k])=>!keys.includes(k)).sort(([,a],[,b])=>a.name.localeCompare(b.name));
    const cards=keys.map(k=>{
      const s=this.data.sites[k], art=this.artFor(k), d=this.data, r=d.snap[k];
      const km=this.fromHome(k);
      const forecast=(d.selected.includes(k)||this.isTemporary(k))&&d.air?.[k]&&d.marine?.[k];
      const trip=forecast?this.tripMatch(k,0):null;
      const facility=(key)=>this.zaFeature(s,k,key)?"Listed":"Unknown";
      const facts=[["Toilets",s.wc.length?s.wc[0][0]+" m":facility("wc")],["Parking",s.nearby?.parking?s.nearby.parking.metres+" m":facility("parking")],["Showers",facility("shower")],["Access",esc(s.visitor?.access?.text||areas[k]?.access||"")||facility("access")],["Lifeguards",this.zaRoster(s,k)?"Info listed":"Unknown"],["Blue Flag",s.award?esc(s.award):"No listing"]];
      return `<article>
        <button class="tripImage" data-a="details:${k}" data-art="${art.key}">${landscape(art)}<span>${esc(s.name)}</span></button>
        <small>${km==null?"Home distance unknown":fmt(km," km from home",1)}</small>
        <div class="tripForecast">${forecast?`${r?this.wind(r.wind_speed_10m)+" · "+fmt(r.swell_wave_height," m swell"):""}<br>${this.tripTiming(trip)}`:"Guide & activities · No forecast"}${!forecast&&!d.selected.includes(k)?this.forecastButton(k):""}</div>
        ${facts.map(([label,value])=>`<div class="tripFact"><small>${label}</small><b>${value}</b></div>`).join("")}
        <div class="tripBar"><button data-a="activityAt:${k}">Activities</button>${this.saveBeachButton(k)}<button data-a="za:remove/${k}">Remove</button></div>
      </article>`;
    }).join("");
    return `<section class="tripCompare"><div class="line"><b>Compare beaches</b><button data-a="za:compare">Close</button></div>
      ${keys.length<3?`<select class="tripAdd" aria-label="Add beach to comparison"><option value="">Add a beach from this map…</option>${options.map(([k,s])=>`<option value="${k}">${esc(s.name)}</option>`).join("")}</select>`:""}
      ${this.activityPick()}
      <div class="tripCards">${cards}</div>
      <small>Today · SAST · Straight-line distances. Lifeguard listings do not confirm duty. Load a forecast for unmonitored beaches. Your comparison does not change them.</small>
    </section>`;
  }
  focusNational(key){
    const s=this.data.sites[key];
    if(!this.zaIncludes(s,key)){this.zaProvince=null;this.zaFilters.clear();this.zaMine=this.zaFavourites=false;}
    this.zaTarget=project(s.lon,s.lat);
    this.zaScale=this.zaProvince==null?24:7;
    this.zaPin=null;
    this.zaPicking=false;
    this.zaConfirm=false;
    this.zaMembers=null;
  }
  confirmFavourite(){
    return `<div class="zaConfirm">Add ${esc(this.s.name)} to shared forecast favourites?<button data-a="za:save">Add beach</button><button data-a="za:cancel">Cancel</button></div>`;
  }
  async addFavourite(pin){
    const status=this.el.querySelector(".zaFeedback");
    if(this.zaBusy)return;
    if(this.data.selected.length>=16){
      status.textContent="You have 16 favourites. Remove one in Beach Watch ZA → Configure first.";
      return;
    }
    this.zaBusy=true;
    try {
      status.textContent="Saving beach…";
      let key=this.slug;
      if(this.data.demo){
        const d=this.data;
        if(pin){
          const [name,lat,lon]=pin.split(",");
          if(Object.values(d.sites).some(s=>s.name.toLowerCase()===name.toLowerCase() || (s.lat===+lat && s.lon===+lon)))throw Error("Choose a different beach name and location.");
          key="za-gps-demo-"+d.selected.length;
          const closest=Object.values(d.sites).sort((a,b)=>Math.hypot(a.lat-lat,a.lon-lon)-Math.hypot(b.lat-lat,b.lon-lon))[0];
          const region=closest.region||"Cape Town";
          d.sites[key]={name,lat:+lat,lon:+lon,kind:"custom",region,coast:region,district:"Custom beach",wc:[],source:"https://www.openstreetmap.org/"};
        }
        d.selected.push(key);
        // The offline preview has no weather service. Reuse one fictional series.
        for(const field of ["snap","air","marine"])d[field][key]=structuredClone(d[field][d.selected[0]]);
        this.zaNote="Preview only · Sample forecast added until you reload.";
      }else{
        const response=await this.h.callWS({type:"ha_beach_watch_cape_town/dashboard",action:"favourite",...(pin?{pin}:{site:key})});
        key=response.site;
        this.zaNote="Beach saved. Forecasts will appear after Home Assistant reloads.";
      }
      this.zaPicking=false;
      this.zaPin=null;
      this.zaConfirm=false;
      this.slug=key;
      if(this.data?.sites[key])this.choose(key);
    }catch(e){status.textContent=e.message||"Could not add this beach. Try again.";}
    finally{this.zaBusy=false;}
  }
  nationalAction(action){
    if(action==="save")return this.addFavourite();
    this.zaNote="";
    this.zaConfirm=action==="confirm";
    this.stopPlay();
    const [op,val]=action.split("/");
    if(this.discoveryAction(op,val)!==false)return;
    if(op==="favourites"){
      this.zaFavourites=!this.zaFavourites;
      return this.nationalAction(this.zaProvince==null?"all":"region/"+this.zaProvince);
    }else if(op==="local"){
      this.nationalView=false;
      this.centreBeach();
      this.streetError=false;
    }else if(op==="all"||op==="region"){
      this.nationalView=true;
      this.zaScale=1;
      this.zaTarget=null;
      this.zaPicking=false;
      this.zaPin=null;
      this.zaProvince=op==="all"?null:+val;
      if(val==="reset"){this.zaFilters.clear();this.zaMine=false;this.zaGallery=false;}
      if(op==="all" && val==="reset")this.zaFavourites=false;
      this.zaMembers=null;
      this.zaError=false;
      if(!this.zaIncludes(this.s,this.slug)){
        const k=[...this.data.selected,...Object.keys(this.data.sites)].find(k=>this.zaIncludes(this.data.sites[k],k));
        if(k){this.slug=k;this.centreBeach();}
      }
    }else if(op==="group"){
      const g=this.zaGroups[+val];
      if(!g)return;
      this.zaMembers=g.keys.length>1?g.keys:null;
      if(g.keys.length===1)return this.choose(g.keys[0]);
      this.zaTarget=g.center;
      this.zaScale=Math.min(512,this.zaScale*3);
    }else if(op==="zoom"){
      this.zaScale=clamp(this.zaScale*Number(val),1,512);
      this.zaMembers=null;
      if(this.zaScale===1)this.zaTarget=null;
    }else if(op==="gps"){
      this.zaPicking=!this.zaPicking;
      this.zaPin=null;
      this.zaMembers=null;
    }
    this.draw();
  }
  zaRoster(s,k){
    const a=areas[k]||{};
    return !!(s.roster || s.service || (a.guard&&!a.patrol&&!a.guard.includes("unconfirmed")));
  }
  zaIncludes(s,k){
    if(this.zaProvince!=null&&province(s)!==this.zaProvince)return false;
    if(this.zaFavourites&&!this.data.selected.includes(k))return false;
    if(this.zaMine&&!this.myBeaches.includes(k))return false;
    return [...this.zaFilters].every(key=>this.zaFeature(s,k,key));
  }
  zaFeature(s,k,key){
    const a=areas[k]||{};
    switch(key){
      case "flag":return s.award==="Full award";
      case "pilot":return s.award==="Pilot site";
      case "wc":return !!(s.wc.length||s.visitor?.toilets);
      case "guard":return this.zaRoster(s,k);
      case "chair":return !!a.chair;
      case "shower":return !!(s.nearby?.shower||s.visitor?.shower);
      case "access":return !!(a.chair||a.access||s.visitor?.access||s.nearby?.toilets?.chair);
      case "parking":return !!(s.nearby?.parking||s.visitor?.parking||a.park);
      default:return true;
    }
  }
  nationalMap(){
    const d=this.data;
    const sites=Object.entries(d.sites).filter(([k,s])=>this.zaIncludes(s,k));
    if(sites.length&&!sites.some(([k])=>k===this.slug)){
      this.slug=sites[0][0];
      this.zaScale=1;
      this.zaTarget=this.zaMembers=null;
    }
    const width=this.fullMap?Math.min(window.innerWidth-12,1680):this.el.clientWidth||this.clientWidth||360;
    const w=Math.max(240,width-(width>570?40:26)),h=this.fullMap?clamp(window.innerHeight-275,330,1050):clamp(Math.round(w*.555),318,565);
    const points=sites.map(([k,s])=>[k,...project(s.lon,s.lat)]);
    const bounds=points.length?[1,2].map(i=>{
      const values=points.map(p=>p[i]);return [Math.min(...values),Math.max(...values)];
    }):[[-190000,1330000],[-793000,96000]];
    const [left,top,sx,sy]=reliefBounds.national;
    // Leave room for the zoom buttons beyond the outermost markers.
    const fit=Math.min((w-136)/(bounds[0][1]-bounds[0][0]+1000),(h-122)/(bounds[1][1]-bounds[1][0]+1000));
    const scale=(this.zaScale??=1)*Math.min(fit,.003);
    const [cx,cy]=this.zaTarget??=bounds.map(([lo,hi])=>(lo+hi)/2);
    this.zaFrame={cx,cy,w,h,scale};
    const xy=(x,y)=>[w/2+(x-cx)*scale,h/2+(y-cy)*scale];
    const coords=(lon,lat)=>xy(...project(lon,lat));
    const groups=this.zaGroups=[];
    const onScreen=(x,y)=>x>=12&&x<=w-12&&y>=12&&y<=h-24;
    const priority=k=>k===this.slug?0:d.selected.includes(k)?1:2;
    for(const [k,x,y] of points.sort((a,b)=>priority(a[0])-priority(b[0]))){
      const [a,b]=xy(x,y);
      if(!onScreen(a,b))continue;
      const group=groups.find(g=>Math.hypot(a-g.x,b-g.y)<(w<480?37:42));
      if(group)group.keys.push(k);
      else groups.push({keys:[k],x:a,y:b,center:[x,y]});
    }
    const labels=[],boxes=groups.map(g=>[g.x-19,g.y-19,g.x+19,g.y+19]);
    boxes.push([w-52,0,w,146],[0,h-27,w,h]);
    function label(lon,lat,name,style,size){
      const [x,y]=coords(lon,lat),b=name.length*size*.36;
      if(x-b<8||x+b>w-8||y<19||y>h-25||boxes.some(([l,t,r,u])=>x+b>l&&x-b<r&&y+10>t&&y-10<u))return;
      boxes.push([x-b,y-10,x+b,y+10]);
      labels.push(`<text x="${x}" y="${y+4}" class="${style}" font-size="${size}">${esc(name)}</text>`);
    }
    if(w>520){
      for(const [lon,lat,n] of [[20.2,-29.68,"NORTHERN CAPE"],[20.8,-33.25,"WESTERN CAPE"],[26.4,-31.7,"EASTERN CAPE"],[30.2,-28.55,"KWAZULU-NATAL"]])label(lon,lat,n,"zaLand",w<760?10:12);
      label(17.62,-34.5,"ATLANTIC","zaOcean",11);
      label(29.45,-34.12,"INDIAN OCEAN","zaOcean",12);
    }
    if(scale>.0012){
      for(const g of groups){
        const s=d.sites[g.keys[0]];
        label(s.lon,s.lat-30/scale/111195,s.name.split(" · ")[0],"zaTown",12);
      }
    }
    const markers=groups.map(({keys,x,y},i)=>{
      const s=d.sites[keys[0]],selected=keys.includes(this.slug),fav=keys.some(k=>d.selected.includes(k));
      const color=selected?"#ffd58b":fav?"#59f4df":"#a2d7eb";
      const title=keys.length>1?`${keys.length} beaches near ${s.name}`:s.name;
      return `<g data-a="za:group/${i}" tabindex="0" role="button" aria-label="${esc(title)}" transform="translate(${x} ${y})">
      <title>${esc(title)}</title><circle r="20" fill="transparent"/>
      ${selected?'<circle r="20" fill="#feb74f44" stroke="#ffd58b88"/>':""}
      <circle r="${keys.length>1?15:9}" fill="${selected||fav?color:"#092e48"}" stroke="${color}" stroke-width="1.7"/>
      <text y="4" fill="${selected||fav?"#052637":"white"}">${keys.length>1?keys.length:fav?"★":"•"}</text></g>`;
    }).join("");
    const [x0,y0]=xy(left,top);
    const path=nationalLine?"M"+nationalLine.map(p=>coords(...p).map(v=>v.toFixed(2)).join(",")).join(" "):"";
    const pin=this.zaPin;
    const bar=[.1,.2,.5,1,2,5,10,20,50,100,200,500].filter(v=>v*1000*scale<w*.21).pop()||.05;
    const active=d.selected.includes(this.slug),s=this.s,r=d.snap[this.slug],canAdd=d.demo||d.can_add;
    const art=this.artFor(this.slug);
    const tabs=["All coasts",...provinces].map((n,i)=>`<button data-a="za:${i?"region/"+(i-1):"all"}" aria-pressed="${i===0?this.zaProvince==null:this.zaProvince===i-1}">${n}</button>`).join("");
    return `<div class="zaAtlas">
      <div class="zaTop"><div><strong>South African coast</strong><small>${sites.length} ${sites.length===1?"beach":"beaches"} · ${this.zaProvince==null?"4 provinces":provinces[this.zaProvince]}</small></div>
      <div class="zaFind"><input type="search" autocomplete="off" placeholder="Find a beach" aria-label="Find a beach"><div class="zaHits"></div></div>
      <button class="expandMap" data-a="wideMap">${this.fullMap?"Exit":"Full screen"}</button></div>
      <div class="zaTabs">${tabs}<button class="zaBeachOnly" data-a="za:favourites" aria-pressed="${!!this.zaFavourites}">★ Forecasts</button></div>
      ${this.tripControls(sites)}
      <div class="zaCanvas">
      <svg viewBox="0 0 ${w} ${h}" role="group" aria-label="Interactive South African coastline">
      <defs><linearGradient id="zaFade" x2="0" y2="1"><stop stop-color="#0b3048"/><stop offset=".18" stop-color="#0b3048" stop-opacity="0"/><stop offset=".8" stop-color="#0b3048" stop-opacity="0"/><stop offset="1" stop-color="#0b3048"/></linearGradient></defs>
      <image href="${root}national-relief.webp" x="${x0}" y="${y0}" width="${sx*scale}" height="${sy*scale}" preserveAspectRatio="none"/>
      ${y0>0||y0+sy*scale<h?`<rect x="${x0}" y="${y0-1}" width="${sx*scale}" height="${sy*scale+2}" fill="url(#zaFade)"/>`:""}
      <rect width="100%" height="100%" fill="#001729" opacity=".21"/>
      <path d="${path}" fill="none" stroke="#60ffef" stroke-opacity=".18" stroke-width="8" stroke-linejoin="round"/>
      <path d="${path}" fill="none" stroke="#89ffe3" stroke-width="1.55" stroke-linejoin="round"/>
      ${labels.join("")}${markers}
      ${pin?`<g transform="translate(${coords(pin.lon,pin.lat).join(" ")})"><path d="M0 0Q-22 -25 0 -29Q22 -25 0 0" fill="#fb8f79" stroke="#fff" stroke-width="2"/><circle cy="-19" r="4" fill="#542332"/></g>`:""}</svg>
      <div class="zaZoom"><button data-a="za:zoom/2" aria-label="Zoom in" ${this.zaScale>=512?"disabled":""}>+</button><button data-a="za:zoom/0.5" aria-label="Zoom out" ${this.zaScale<=1?"disabled":""}>−</button><button data-a="za:all/reset" aria-label="Fit full coastline">${icon("atlas",17)}</button></div>
      <span class="zaBar" style="width:${bar*1000*scale}px">≈ ${bar>=1?bar+" km":bar*1000+" m"}</span>
      <div class="zaCredit">Mapzen · ${ext("https://www.openstreetmap.org/copyright","© OpenStreetMap contributors")}</div>
      </div>
      <div class="zaKey"><span>Selected</span><span>Favourite</span><span>Beaches</span><button ${canAdd?"":"hidden"} data-a="za:gps" aria-pressed="${!!this.zaPicking}">${this.zaPicking?"Cancel pin":"+ Add beach"}</button></div>
      ${this.zaError?'<button data-a="za:all">Shoreline unavailable · Retry</button>':""}
      ${this.zaPicking?`<form class="zaGPS"><b>Add a beach by GPS</b><small>Tap the map to snap to the nearest shoreline, or enter coordinates within 2 km of the mainland coast.</small>
      <div><input name="lat" required type="number" step="any" min="-35" max="-26" placeholder="Latitude" aria-label="Latitude" value="${pin?.lat??""}">
      <input name="lon" required type="number" step="any" min="16" max="33" placeholder="Longitude" aria-label="Longitude" value="${pin?.lon??""}"><button>Locate</button></div>
      <small role="status"></small></form>
      ${pin?`<form class="zaCopy"><input aria-label="Beach name" maxlength="48" placeholder="Beach name" required><button>Add to favourites</button></form><small>Only add a beach you know. Its name and location are shared with your dashboard users. Open-Meteo receives its coordinates.</small>`:""}`:""}
      <small class="zaFeedback" role="status">${esc(this.zaNote)}</small>
      ${this.zaMembers?`<div class="zaList">${this.zaMembers.map(k=>`<button data-a="site:${k}">${esc(d.sites[k].name)}</button>`).join("")}</div>`:""}
      ${sites.length?`<div class="zaInspect">
      <button class="zaThumbnail" aria-label="View ${esc(s.name)} guide" data-art="${art.key}" data-a="details:${this.slug}">${landscape(art)}</button>
      <div class="zaName"><small>${provinces[province(s)]} · ${siteTypes[s.kind]}</small>
      <strong>${esc(s.name)}</strong><small>${Math.abs(s.lat)}° S · ${s.lon}° E</small></div>
      ${active&&r?`<div class="zaReadings"><div>${fmt(r.sea_surface_temperature,"°C")}<small>Sea</small></div><div>${this.wind(r.wind_speed_10m)}<small>Wind</small></div><div>${fmt(r.swell_wave_height," m")}<small>Swell</small></div></div>`:""}
      <div class="zaActions"><button data-a="za:local">Local map</button><button data-a="details:${this.slug}">Guide</button><button data-a="tab:activities">Activities</button>${!active&&canAdd?'<button data-a="za:confirm">★ Favourite</button>':""}</div></div>
      <div class="tripBar">${this.saveBeachButton(this.slug)}
      ${this.zaCompare.includes(this.slug)?`<button data-a="za:remove/${this.slug}">Remove from comparison</button>`:this.zaCompare.length<3?`<button data-a="za:add/${this.slug}">+ Compare</button>`:""}
      <small>Personal saves are private. Forecasts are shared.</small></div><output class="bookStatus" role="status"></output>
      ${this.zaConfirm&&!active?this.confirmFavourite():""}
      ${active||canAdd?"":"<small>An administrator can add this beach to forecast favourites.</small>"}
      <div class="zaFacts">${[s.award==="Full award"?"Blue Flag 2026/27":s.award?"Blue Flag pilot":"",s.wc.length?"Toilets · "+s.wc[0][0]+" m":s.visitor?.toilets?"Toilets listed":"",this.zaRoster(s,this.slug)?"Lifeguard info":"",s.nearby?.parking||s.visitor?.parking||areas[this.slug]?.park?"Parking":"",s.nearby?.shower||s.visitor?.shower?"Showers":"",areas[this.slug]?.chair?"Beach wheelchair":s.visitor?.access?"Access info":""].filter(Boolean).map(t=>`<span>${t}</span>`).join("")}</div>
      ${this.zaGallery?`<div class="zaGallery" aria-label="Beach illustrations">${sites.sort(([k,a],[l,b])=>(this.zaFamily?(+this.zaFeature(b,l,"access")- +this.zaFeature(a,k,"access")):0)||a.name.localeCompare(b.name)).map(([k,site])=>`<button data-a="details:${k}"><span data-art="${k}">${landscape({key:k})}</span>${esc(site.name)}</button>`).join("")}</div>`:""}
      ${municipalReport(this.slug,s,ext,esc)}`:'<button class="zaOpen" data-a="za:all/reset">No matching beaches · Clear filters</button>'}
      <small>Tap a number to zoom or choose a beach. Drag to pan. A pin does not confirm public access or swimming conditions.</small></div>`;
  }

  bindNational(){
    const svg=this.el.querySelector(".zaCanvas>svg");
    if(!svg)return;
    if(!nationalLine && !this.zaError){
      lineRequest??=fetch(root+"shoreline.json?v=2.1.1").then(r=>{
        if(!r.ok)throw Error();
        return r.json();
      });
      lineRequest.then(line=>{nationalLine=line;}).catch(()=>{
        lineRequest=null;
        this.zaError=true;
      }).finally(()=>{if(svg.isConnected)this.draw();});
    }
    const add=this.el.querySelector(".tripAdd");
    if(add)add.onchange=e=>{if(e.target.value)this.nationalAction("add/"+e.target.value);};
    const search=this.el.querySelector(".zaFind input"),hits=this.el.querySelector(".zaHits");
    const clean=t=>t.normalize("NFD").replace(/\p{M}|['’]/gu,"").toLowerCase().trim();
    search.oninput=()=>{
      const q=clean(search.value);
      const match=Object.entries(this.data.sites).filter(([k,s])=>this.zaIncludes(s,k)&&clean(s.name+" "+(s.region||"Cape Town")+" "+s.district).includes(q));
      match.sort(([,a],[,b])=>a.name.localeCompare(b.name));
      hits.innerHTML=!q?"":match.map(([k,s])=>`<button data-a="site:${k}">${esc(s.name)}<small>${siteTypes[s.kind]} · ${provinces[province(s)]}</small></button>`).join("")||"<small>No beaches found in this view</small>";
    };
    search.onkeydown=e=>{
      if(e.key==="Enter")hits.querySelector("button")?.click();
      if(e.key==="Escape")hits.replaceChildren();
      if(e.key==="ArrowDown"){e.preventDefault();hits.querySelector("button")?.focus();}
    };
    const {cx,cy,w,h,scale}=this.zaFrame;
    const place=(lat,lon,snap)=>{
      const status=this.el.querySelector(".zaGPS [role=status]");
      if(!nationalLine){status.textContent="Waiting for shoreline data.";return;}
      const nearest=closestShore(lon,lat);
      if(!snap && nearest.distance>2){status.textContent="Choose a point within 2 km of the South African mainland coast.";return;}
      if(snap&&nearest.distance>Math.max(2,30/(scale*1000))){status.textContent="Tap closer to the coastline or zoom in.";return;}
      this.zaPin=snap?nearest:{lat:+lat.toFixed(5),lon:+lon.toFixed(5)};
      this.zaProvince=null;
      this.zaTarget=project(this.zaPin.lon,this.zaPin.lat);
      this.zaScale=100;
      this.draw();
    };
    const save=this.el.querySelector(".zaCopy");
    if(save)save.onsubmit=e=>{
      e.preventDefault();
      const name=save.querySelector("input").value.trim();
      if(!/^[\p{L}\p{N} .’()·'-]{1,48}$/u.test(name)){
        this.el.querySelector(".zaFeedback").textContent="Enter a short beach name without commas.";
        return;
      }
      this.addFavourite([name,this.zaPin.lat,this.zaPin.lon].join(","));
    };
    const gps=this.el.querySelector(".zaGPS");
    if(gps)gps.oninput=()=>{if(save)save.hidden=true;};
    if(gps)gps.onsubmit=e=>{
      e.preventDefault();
      place(+gps.elements.lat.value,+gps.elements.lon.value,false);
    };
    svg.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      const rect=svg.getBoundingClientRect();
      let dragged=false;
      svg.onpointermove=v=>{
        if(!v.isPrimary)return;
        const dx=v.clientX-e.clientX,dy=v.clientY-e.clientY;
        if(!dragged&&Math.hypot(dx,dy)<6)return;
        dragged=true;
        svg.setPointerCapture(e.pointerId);
        svg.style.transform=`translate(${dx}px,${dy}px)`;
        this.zaTarget=[clamp(cx-dx*w/rect.width/scale,-195000,1330000),clamp(cy-dy*h/rect.height/scale,-799000,104000)];
      };
      svg.onpointerup=svg.onpointercancel=v=>{
        svg.onpointermove=svg.onpointerup=svg.onpointercancel=null;
        if(dragged){this.zaMembers=null;this.draw();}
        else if(gps&&v.type==="pointerup"){
          const x=cx+((v.clientX-rect.left)/rect.width-.5)*w/scale;
          const y=cy+((v.clientY-rect.top)/rect.height-.5)*h/scale;
          place(-34-y/111195,18.5+x/92350,true);
        }
      };
    };
  }
 };
}
