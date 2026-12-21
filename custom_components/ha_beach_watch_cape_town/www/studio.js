// Local visual tools. No fetches, external libraries, location lookups or timers.
const pad2 = n=>String(n).padStart(2,"0");
const timeLabel = m=>pad2(Math.floor(m/60))+":"+pad2(m%60);
const stamp = (t,h=0)=>new Date(Date.parse(t+"Z")+h*3600000).toISOString().slice(0,16);
const views = ["Explorer","Essential","Pro"];
const sections = {readings:"Conditions",recommend:"Recommendations",line:"24-hour timeline",records:"Local history",wind:"Wind & water",insights:"Forecast changes"};
const btn = (a,t,on)=>`<button type="button" class="btn" data-a="${a}" ${on==null?"":'aria-pressed="'+on+'"'}>${t}</button>`;
const details=(title,content,open=false)=>`<details class="bwPanel" ${open?"open":""}><summary>${title}</summary>${content}</details>`;
const numeric = Number.isFinite;
const mean = rows=>rows.length?rows.reduce((a,b)=>a+b,0)/rows.length:null;
const selectOptions=(options,current)=>Object.entries(options).map(([key,title])=>`<option value="${key}" ${key===current?"selected":""}>${title}</option>`).join("");
const slots = ["Tide","Wind","Gust","Swell","Period","Sea","Air","UV","Rain"];
const series = ["sea_level_height_msl","wind_speed_10m","wind_gusts_10m","swell_wave_height","swell_wave_period","sea_surface_temperature","temperature_2m","uv_index","precipitation_probability"];
const units = [" m"," kt"," kt"," m"," s","°C","°C","","%"];
const inks = ["#47d9ca","#6db8ff","#badbff","#9c91ff","#ccbaff","#4be3ff","#ffb47a","#ffdb7d","#7fa7ff"];
function downloadCalendar(t,site,sport) {
  const utc = min=>new Date(Date.parse(t.day+"T00:00:00+02:00")+min*60000).toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const escape = s=>s.replace(/[\\;,]/g,"\\$&").replace(/\r?\n/g,"\\n");
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Beach Watch ZA//Trips//EN","BEGIN:VEVENT",
    "UID:"+t.id+"@beachwatch.local","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",
    "DTSTART:"+utc(t.start),"DTEND:"+utc(t.end),"SUMMARY:"+escape(sport+" · "+site),"LOCATION:"+escape(site),
    "DESCRIPTION:Travel "+t.travel+" minutes. Check current conditions before leaving.","END:VEVENT","END:VCALENDAR",""];
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([lines.map(s=>s.replace(/(.{34})(?=.)/gu,"$1\r\n ")).join("\r\n")],{type:"text/calendar;charset=utf-8"}));
  a.download="Beach-Watch-"+t.day+".ics";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

export function studio(Base,{esc,fmt,date,clock,icon,sports,compass,ext,cams,coastArt,beachScenes,landscape}) {
  return class Studio extends Base {
    get view(){return this.look?.view||"Explorer";}
    get hasAlerts(){
      const d=this.data,plan=d.plan||{};
      return !!(this.myRules.length||d.events?.length||["daily","sessions","outage","weekend","tomorrow","limits","turns"].some(k=>plan[k])||
        this.trips.some(t=>t.alerts.length)||Object.entries(this.book.active||{}).some(([k,id])=>this.book.profiles[k][id].notify));
    }
    readView(){
      this.look={};this.indexHour=0;this.mapPair=[];this.editing=null;
      try {this.look=JSON.parse(localStorage.getItem(this.storageKey+":view"))||{};} catch {}
      if(this.look.theme==="Ocean")this.look.theme="Midnight";
      this.layers=Array.isArray(this.look.layers)?new Set(this.look.layers):null;
      this.mapMode=this.look.mode;
      this.explicitWC=this.look.explicitWC;
      this.centre=null;
    }
    saveView(patch){
      Object.assign(this.look,patch);
      try {
        localStorage.setItem(this.storageKey+":view",JSON.stringify(this.look));
        if(["prepare","useJournal","interests"].some(key=>key in patch))
          window.dispatchEvent(new Event("bwza-preferences"));
      } catch {}
    }
    artFor(slug) {
      let choice;
      try { choice=localStorage.getItem(this.storageKey+":art:"+slug); } catch {}
      const key=coastArt(this.data.sites[slug], Object.hasOwn(beachScenes,choice) ? choice : slug);
      // Only our encoded raster images can be inserted into the local card.
      const photo=/^data:image\/(?:webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(choice) ? choice : null;
      return {key,photo,lite:this.look?.artQuality==="Lite",choice:photo ? "photo" : Object.hasOwn(beachScenes,choice) ? choice : "auto"};
    }
    async changeArtwork(input) {
      const key=this.storageKey+":art:"+this.slug;
      const status=this.el.querySelector(".artStatus");
      try {
        let value=input.value;
        if(input.type==="file"){
          const file=input.files[0];
          if(!file)return;
          if(!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size>12000000)
            throw Error("Choose a JPEG, PNG or WebP up to 12 MB.");
          status.textContent="Preparing image…";
          const bitmap=await createImageBitmap(file);
          const scale=Math.min(1,1680/bitmap.width,1000/bitmap.height);
          const canvas=document.createElement("canvas");
          canvas.width=Math.max(1,Math.round(bitmap.width*scale));
          canvas.height=Math.max(1,Math.round(bitmap.height*scale));
          canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
          bitmap.close();
          value=canvas.toDataURL("image/webp",.86);
          if(!input.isConnected || key!==this.storageKey+":art:"+this.slug)return;
        }
        if(value==="auto") localStorage.removeItem(key);
        else localStorage.setItem(key,value);
        this.draw();
        this.el.querySelector("[data-background]")?.focus();
      } catch(error) {
        if(input.type==="file") input.value="";
        else input.value=this.artFor(this.slug).choice;
        status.textContent=error.name==="QuotaExceededError"
          ? "Browser storage full. Choose a bundled scene or remove another photo."
          : error.name==="Error" ? error.message : "Could not save this background in your browser.";
      }
    }
    artworkControls(){
      const art=this.artFor(this.slug);
      const choices={auto:"Automatic",...beachScenes};
      if(art.photo)choices.photo="My photo";
      return `<fieldset class="artSettings"><legend>Beach background</legend>
        <label>${esc(this.s.name)}<select data-background>${selectOptions(choices,art.choice)}</select></label>
        <div class="artPreview" data-art="${art.key}">${landscape(art)}</div>
        <label>Use a photo<input type="file" data-photo accept="image/jpeg,image/png,image/webp"></label>
        <small>Saved on this browser for this beach. Choose Automatic to remove the override.</small>
        <output class="artStatus" role="status"></output></fieldset>`;
    }
    favouriteRail(){
      const {selected,sites,snap}=this.data;
      if(selected.length<2)return "";
      return `<div class="favouriteRail" role="group" aria-label="Favourite beaches">
        ${selected.map(key=>{
          const art=this.artFor(key),reading=snap?.[key]||{};
          return `<button type="button" data-a="favourite:${key}" data-art="${art.key}" aria-current="${key===this.slug}">
            ${landscape(art)}<b>${esc(sites[key].name)}</b><span>${fmt(reading.sea_surface_temperature,"°")} · ${this.wind(reading.wind_speed_10m)}</span>
          </button>`;
        }).join("")}</div>`;
    }
    alignFavourites(){
      const rail=this.el.querySelector(".favouriteRail");
      const active=rail?.querySelector('[aria-current="true"]');
      if(active)rail.scrollLeft=active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2;
    }
    bindStudio() {
      this.el.addEventListener("keydown",e=>{
        if(!e.target.closest(".favouriteRail"))return;
        const buttons=[...this.el.querySelectorAll(".favouriteRail button")];
        const i=buttons.indexOf(e.target);
        const index={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1}[e.key];
        if(!Number.isInteger(index))return;
        e.preventDefault();
        buttons[(index+buttons.length)%buttons.length].focus();
      });
      let x0=null;
      this.el.addEventListener("toggle",e=>{
        if(e.target.matches(".bwPanel:has(.histData)"))this.historyOpen=e.target.open;
      },true);
      this.el.addEventListener("touchstart",e=>{
        x0=e.target.closest(".hero")&&e.touches.length===1?e.touches[0]:null;
      },{passive:true});
      this.el.addEventListener("touchend",e=>{
        if(!x0 || !this.data)return;
        let end=e.changedTouches[0], dx=end.clientX-x0.clientX, dy=end.clientY-x0.clientY;
        x0=null;
        const keys=this.data.selected;
        if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*2)this.choose(keys[(keys.indexOf(this.slug)+(dx<0?1:-1)+keys.length)%keys.length]);
      },{passive:true});
      this.el.addEventListener("input",e=>{
        if(e.target.matches(".hourCursor"))this.paintHour(+e.target.value);
      });
      this.el.addEventListener("change",e=>{
        if(e.target.matches("[data-background],[data-photo]"))return this.changeArtwork(e.target);
        if(e.target.matches("[data-style]")){
          this.saveView({[e.target.dataset.style]:e.target.type==="checkbox"?e.target.checked:e.target.value});
          this.draw();
        }
        if(e.target.matches("[data-wizard]")){
          this.wizard[e.target.dataset.wizard]=e.target.value;
          if(e.target.dataset.wizard==="region")this.wizard.beach=null;
          this.draw();
        }
        if(e.target.matches("[data-tripdate]"))this.refreshSlots(e.target.form);
      });
      const drag=e=>{
        const svg=e.target.closest(".dayPlot");if(!svg)return;
        if(e.type==="pointerdown")svg.setPointerCapture(e.pointerId);
        if(!svg.hasPointerCapture(e.pointerId))return;
        const box=svg.getBoundingClientRect();
        this.paintHour(Math.min(23,Math.max(0,Math.round(23*(e.clientX-box.left)/box.width))));
      };
      this.el.addEventListener("pointerdown",drag);this.el.addEventListener("pointermove",drag);
    }
    paintHour(i){
      this.indexHour=i;
      for(const panel of this.el.querySelectorAll(".dayPlotPanel")){
        panel.style.setProperty("--cursor",100*i/23+"%");
        const input=panel.querySelector(".hourCursor");
        input.value=i;
        input.setAttribute("aria-valuetext",date(this.frames[i].t)+" "+clock(this.frames[i].t)+" SAST");
        panel.querySelector(".hourRead").innerHTML=this.hourRead(i);
      }
      if(this.book.language==="af")this.localise();
    }
    hourRead(i){
      const {t,values,trip,fit,light}=this.frames[i];
      return `<div class="line"><b>${date(t)} · ${clock(t)} SAST</b><small>${light}${trip?" · Saved trip":""}${fit?" · "+sports[this.activity]+" "+fit+"/100":""}</small></div>
      <div class="hourStats">${slots.map((s,n)=>`<div><small><i style="background:${inks[n]}"></i>${s}</small><b>${fmt(values[n],units[n],[1,2,8].includes(n)?0:1)}</b></div>`).join("")}</div>`;
    }
    dayPlot(wide=false) {
      const hour=this.now.slice(0,13)+":00", days=new Map(), sunTimes=[];
      this.frames=Array.from({length:24},(_,i)=>{
        const t=stamp(hour,i), day=t.slice(0,10);
        if(!days.has(day))days.set(day,this.personalPlan(this.slug,this.activity,day));
        const p=days.get(day), r=p.hours[+t.slice(11,13)],m=r.h*60;
        const fit=p.windows.find(w=>w.rows.includes(r))?.score;
        const trip=this.trips.some(t=>t.site===this.slug&&t.day===day&&t.start<m+60&&t.end>m);
        const light=!p.sun[0]||!p.sun[1]?"—":p.sun[0]<=t&&p.sun[1]>t?"Daylight":"Night";
        return {t,fit,trip,light,values:series.map((key,n)=>n===1?r.wind:n===2?r.gust:r[key])};
      });
      const frames=this.frames;
      const limits=[[0],[1,2],[3],[4],[5,6],[7],[8]];
      const lanes=limits.map((indices,j)=>{
        const nums=frames.flatMap(f=>indices.map(n=>f.values[n])).filter(numeric);
        const min=Math.min(...nums), range=Math.max(...nums)-min;
        return `<path d="M0 ${j*47+46}H920" stroke="currentColor" opacity=".12"/>`+indices.map(n=>{
          let pen=false;
          const path=frames.map((f,i)=>{
            let v=f.values[n];
            if(!numeric(v)){pen=false;return "";}
            let x=i*40,y=j*47+39-30*(range?(v-min)/range:.5);
            let op=pen?"L":"M";pen=true;
            return op+x+","+y.toFixed(1);
          }).join("");
          return `<path d="${path}" fill="none" stroke="${inks[n]}" stroke-width="2" vector-effect="non-scaling-stroke" ${n===2?'stroke-dasharray="4 3"':""}/>`;
        }).join("");
      }).join("");
      for(const p of days.values())for(const [i,t] of p.sun.entries()){
        if(t>=hour && t<stamp(hour,24))sunTimes.push([i?"Sunset":"Sunrise",t]);
      }
      const turns=(this.marine?.turns||[]).filter(x=>x.time>=hour&&x.time<stamp(hour,24));
      return `<section class="dayPlotPanel" style="--cursor:${100*this.indexHour/23}%">
        <div class="line"><h3>24-hour timeline</h3>${wide?"":btn("dialog:timeline",icon("tides",16)+" Full screen")}</div>
        <div class="hourRead">${this.hourRead(this.indexHour)}</div>
        <div class="dayLanes"><div>${["Tide","Wind / gust","Swell","Period","Sea / air","UV","Rain"].map(x=>`<small>${x}</small>`).join("")}</div>
        <div class="plotWrap"><svg class="dayPlot" aria-hidden="true" viewBox="0 0 920 329" preserveAspectRatio="none">
          ${frames.map((f,i)=>`<rect x="${i*40}" width="40" height="329" fill="${f.light==="Daylight"?"#ffd879":"#669de3"}" opacity="${f.light==="Daylight"?.085:.045}"/>${i%4===0?`<path d="M${40*i} 0v329" stroke="currentColor" opacity=".14"/>`:""}${f.fit?`<rect x="${40*i}" width="40" height="5" fill="#56d9b2"/>`:""}${f.trip?`<rect x="${40*i}" y="321" width="40" height="7" fill="#ffb267"/>`:""}`).join("")}
          ${sunTimes.map(([,t])=>`<path d="M${(Date.parse(t+"Z")-Date.parse(hour+"Z"))/90000} 0v329" stroke="#ffcf74" stroke-dasharray="4 6"/>`).join("")}${lanes}</svg>
          <i class="hairline"></i>
          <input class="hourCursor" type="range" aria-label="Timeline hour" aria-valuetext="${date(frames[this.indexHour].t)} ${clock(frames[this.indexHour].t)} SAST" min="0" max="23" value="${this.indexHour}">
          <div class="scaleHours">${[0,6,12,18,23].map(i=>`<small>${clock(frames[i].t)}</small>`).join("")}</div>
        </div></div>
        <div class="turnRow">${[...sunTimes,...turns.map(x=>[x.kind,x.time])].sort((a,b)=>a[1].localeCompare(b[1])).map(([label,t])=>`<span>${label} <b>${clock(t)}</b></span>`).join("")}</div>
        <small>Teal · Activity window &nbsp; Orange · Saved trip &nbsp; Dashed · Gusts</small>
        <small>Each row has its own scale. Tide heights and turns are estimates.</small>
      </section>`;
    }

    confidence(){
      const k=this.slug, d=this.data, r=this.r, p=this.ruleFor(k).profile, q=d.quality?.[k];
      const entries=["air","marine"].map(x=>Date.parse(d.health?.[x]?.last));
      const age=Math.max(0,Math.floor((Date.parse(this.now+":00+02:00")-Math.min(...entries))/60000));
      const wind=r.wind_speed_10m/1.852, gust=r.wind_gusts_10m/1.852;
      const level=d.trends?.[k]?.level;
      const notes=d.alerts?.filter(x=>!x.sites.length||x.unresolved||x.sites.includes(k));
      const row=(title,value,bad)=>`<div data-tone="${bad==null?"muted":bad?"amber":"teal"}"><small>${title}</small><b>${value}</b></div>`;
      const range=(name,v,ok)=>row(name,v==null?"Unavailable":ok?"Within limits":"Outside limits",v==null?null:!ok);
      return `<div class="confidence" aria-label="Conditions and coverage">
        ${row("Stability",["Steady","Moderate","Variable"][level]||"Collecting updates",level==null?null:level>0)}
        ${range("Wind / gust",r.wind_gusts_10m==null?null:r.wind_speed_10m,wind>=p.low&&wind<=p.high&&gust<=p.gust)}
        ${range("Swell",r.swell_wave_height,r.swell_wave_height>=p.minWave&&r.swell_wave_height<=p.maxWave)}
        ${this.s.region?row("City reports","No coverage",null):row("City notices",notes?String(notes.length)+" listed":"Unavailable",notes?notes.length>0:null)+row("Water sample",q?esc(q.flag)+" · "+date(q.date):"Unavailable",!q?null:q.flag!=="Green"||this.daysFromNow(q.date)<-7?true:null)}
        ${row("Oldest model fetch",!this.air||!this.marine||!numeric(age)?"Unavailable":age+" min ago",!this.air||!this.marine)}
      </div><small class="fitNote">${sports[this.activity]} · Personal limits and model consistency only. Check local flags and notices.</small>`;
    }
    explain(){
      const top=this.topPick, d=this.data, sport=top?.sport||this.activity, offset=top?.offset??1;
      const day=stamp(this.now,24*offset).slice(0,10);
      const {matches,excluded}=this.todayCandidates;
      const rows=matches.map(p=>{
        const {k,sport,w}=p;
        const saved=this.book.choices?.[k],prior=this.book.scores?.[k]?.[day];
        let txt=sports[sport]+" · "+timeLabel(w.start)+"–"+timeLabel(w.end)+" · "+this.forecastSentence(p);
        if(saved?.sport===sport && prior?.fit>=0 && prior?.prior>=0){
          const delta=prior.fit-prior.prior;
          txt+=" · Full day vs yesterday "+(delta>0?"+":"")+delta;
        }
        return {k,txt,action:this.planLink(p),score:w.score+"/100"};
      });
      for(const [k,txt] of excluded)rows.push({k,txt,action:`visit:${k}:${sport}:${offset}:12`,score:"—"});
      return details(top?"Why this pick?":"Why no match?",`<p>${date(day)} · Ranked by forecast fit, travel or distance${this.look.useJournal?" and private journal ratings":""}. Your score shows forecast fit only.</p>${rows.map(({k,txt,action,score})=>`<button class="row matchReason" data-a="${action}"><span><b>${esc(d.sites[k].name)}</b><small>${esc(txt)}</small></span><b>${score}</b></button>`).join("")}<small>Day-on-day differences appear after two forecast days for a saved beach profile.</small>`);
    }
    historyPanel(){
      const d=this.data,days=Math.min(this.historyDays||7,d.retention||30),today=this.now.slice(0,10);
      const keys=Array.from({length:days},(_,i)=>stamp(today+"T00:00",(i-days+1)*24).slice(0,10));
      const list=d.selected.map(k=>{
        const series=keys.map(day=>({...d.daily?.[k]?.[day],day,fit:this.book.scores?.[k]?.[day]?.fit}));
        const avg=field=>mean(series.map(x=>x[field]).filter(numeric));
        const x=avg("x"),y=avg("y");
        const recorded=series.filter(x=>x.fit!=null);
        return {k,series,sea:avg("sea"),wind:avg("wind"),swell:avg("swell"),direction:x==null||Math.hypot(x,y)<.01?"—":compass((Math.atan2(y,x)*180/Math.PI+360)%360),
        consistency:recorded.length?Math.round(recorded.filter(x=>x.fit>=0).length*100/recorded.length):null};
      });
      const current=list.find(x=>x.k===this.slug);
      if(!current)return "";
      const winner=field=>list.filter(x=>numeric(x[field])&&(field!=="consistency"||this.book.choices?.[x.k]?.sport===this.activity)).sort((a,b)=>b[field]-a[field])[0];
      const hot=winner("sea"),regular=winner("consistency");
      const best=current.series.filter(s=>s.fit>=0).sort((a,b)=>b.fit-a.fit)[0];
      const plot=(field,label,unit,col)=>{
        const arr=current.series.map(x=>x[field]);
        const values=arr.filter(numeric),lo=Math.min(...values),hi=Math.max(...values);
        return `<div class="histData"><span>${label}<b>${fmt(current[field],unit)}</b></span><svg viewBox="0 0 ${days*10} 38" preserveAspectRatio="none">${arr.map((v,i)=>{const height=numeric(v)?8+27*(v-lo)/(hi-lo||1):1;return `<rect x="${i*10+1}" y="${37-height}" width="8" height="${height}" rx="2" fill="${numeric(v)?col:"#839ba5"}"><title>${keys[i]} · ${fmt(v,unit)}</title></rect>`;}).join("")}</svg></div>`;
      };
      return details("Local history",`<div class="studioBar">${[7,30,90].filter(n=>n<=(d.retention||30)).map(n=>btn("rangeDays:"+n,n+" d",days===n)).join("")}<small>${date(keys[0])} – ${date(today)}</small></div>
      ${plot("sea","Sea","°C",inks[5])}${plot("wind","Wind · "+current.direction," km/h",inks[1])}${plot("swell","Swell"," m",inks[3])}
      <p>${hot?"Warmest average · "+esc(d.sites[hot.k].name)+" "+fmt(hot.sea,"°C"):"Collecting updates"}</p>
      ${regular?`<p>Most matching days · ${sports[this.activity]} · ${esc(d.sites[regular.k].name)} ${regular.consistency}%</p>`:""}
      ${best?`<p>Best day · ${sports[this.book.choices[this.slug].sport]} · ${date(best.day)} · ${best.fit}/100</p>`:""}
      <small>Daily model averages from available hours only. Gaps are missing days. Save an activity profile for fit history.</small>
      <div class="scrollHistory">${current.series.slice().reverse().filter(x=>x.sea!=null||x.wind!=null||x.fit!=null).map(x=>`<div>${date(x.day)} · ${fmt(x.sea,"°C")} · ${fmt(x.wind," km/h")} · ${fmt(x.swell," m")} · ${x.fit>=0?x.fit+"/100":"—"}</div>`).join("")}</div>`,this.historyOpen||this.view==="Pro");
    }
    todayContent(){
      const essential=this.view==="Essential"||this.homeMode==="Compact", pro=this.view==="Pro";
      const parts={
        readings:()=>this.confidence(),
        recommend:()=>this.picks()+this.explain(),
        line:()=>pro?this.dayPlot():details("24-hour timeline",this.dayPlot()),
        records:()=>this.historyPanel(),
        wind:()=>this.rose(),
        insights:()=>'<div class="insights">'+this.outlookHistory()+this.changesPanel()+this.waterLog()+"</div>",
      };
      const order=this.look.order||Object.keys(sections);
      return `<div class="coastGrid horizonHome"><div>${this.hero()}</div><div class="hAside">${this.briefing()}<div class="coastUpdates">
        <div class="tripLinks"><button data-a="compare:you">Where should I go? ${icon("arrow",16)}</button><button data-a="compare:today">Best beach today ${icon("arrow",16)}</button><button data-a="za:discover">Explore beaches ${icon("atlas",16)}</button></div>
        ${this.coastDock()}<div class="coastAdvice">${this.advice()}</div>${this.tripList(true)}
        ${order.map(k=>(essential&&!["recommend","readings"].includes(k))||this.look.hidden?.includes(k)?"":parts[k]?.()).join("")}
        ${this.shortcuts()}</div></div></div>`;
    }
    customView(){
      const order=this.look.order||Object.keys(sections);
      const choose=(k,label,opts,def)=>`<label>${label}<select data-style="${k}">${selectOptions(Object.fromEntries(opts.map(o=>[o,o])),this.look[k]||def)}</select></label>`;
      return `<div class="setupBody"><div class="hBar">${btn("dialog:arrange","Set up Today")}${btn("dialog:gallery","Card gallery")}</div><div class="studioBar">${views.map(x=>btn("modeView:"+x,x,this.view===x)).join("")}</div>
        <p>Essential keeps the daily summary. Explorer opens charts on demand. Pro expands charts and local history.</p>
        ${choose("theme","Theme",["Home Assistant","Midnight","Light","System"],"Home Assistant")}
        ${choose("screen","Display",["Automatic","Wall panel"],"Automatic")}
        ${choose("wildlife","Beach life",["Wildlife","Beachgoers","Off"],"Wildlife")}
        ${choose("crowd","Beachgoer density",["Quiet","Busy"],"Quiet")}
        ${choose("motion","Animation quality",["Auto","High","Balanced","Lite","Off"],"Auto")}
        ${choose("artQuality","Artwork quality",["Full HD","Lite"],"Full HD")}
        <small>Lite reuses the small illustrations and draws fewer wave frames. Open View artwork for full resolution.</small>
        <label class="check"><input type="checkbox" data-style="still" ${this.look.still?"checked":""}>Reduce motion</label>
        ${this.artworkControls()}
        <h4>Today sections</h4>
        ${order.map((k,i)=>`<div class="orderRow"><label class="check"><input type="checkbox" data-section="${k}" ${this.look.hidden?.includes(k)?"":"checked"}>${sections[k]}</label>
        <button aria-label="Move ${sections[k]} up" data-a="reorder:${k}:up" ${!i?"disabled":""}>↑</button><button aria-label="Move ${sections[k]} down" data-a="reorder:${k}:down" ${i===order.length-1?"disabled":""}>↓</button></div>`).join("")}
        <small>Display choices apply to this browser. Notices stay visible.</small>
        ${btn("setupStart","Quick setup")}${btn("close","Done")}</div>`;
    }
    wizardView(){
      const w=this.wizard,d=this.data,regions=[...new Set(d.selected.map(k=>d.sites[k].region||"Cape Town"))];
      w.region??=this.s.region||"Cape Town";
      if(!regions.includes(w.region))w.region=regions[0];
      const available=d.selected.filter(k=>(d.sites[k].region||"Cape Town")===w.region);
      w.beach??=available[0];w.activity??=this.activity;
      const option=(key,label,options)=>`<label>${label}<select data-wizard="${key}">${selectOptions(options,w[key])}</select></label>`;
      return `<div class="setupBody"><div class="tag">Beach Watch ZA · ${w.step+1} / 3</div>
       ${w.step===0?option("region","Coast",Object.fromEntries(regions.map(k=>[k,esc(k)])))+option("beach","Opening beach",Object.fromEntries(available.map(k=>[k,esc(d.sites[k].name)])))+'<small>To change the shared forecast favourites, open Beach Watch ZA → Configure in Devices & services.</small>':
       w.step===1?option("activity","Activity",sports)+option("view","Layout",Object.fromEntries(views.map(x=>[x,x])))+'<p>Personalise the limits in Beach preferences after setup.</p>':
       `<div class="tripBanner"><h2>${esc(d.sites[w.beach].name)}</h2><b>${sports[w.activity]} · ${w.view}</b><p>${fmt(d.snap[w.beach]?.sea_surface_temperature,"°C")} · ${this.wind(d.snap[w.beach]?.wind_speed_10m)}</p></div><p>Choose a next step. Phone alerts are optional.</p>${btn("finishSetup:choice","Beach preferences")}${btn("finishSetup:bell","Phone alerts")}`}
       <div class="studioBar">${w.step?btn("stepWizard:back","Back"):btn("close","Skip")}${w.step<2?btn("stepWizard:next","Next"):btn("finishSetup","View dashboard")}</div></div>`;
    }

    camera(k){
      const index=["kzn-north","kzn-willard","gr-wilderness","gr-central","muizenberg-surfers-corner","muizenberg-surfers-corner","gordons-bay-milkwoods",null,"camps-bay-central","milnerton-lighthouse","mouille-point-beach","three-anchor-bay-beach"];
      return cams.filter((_,i)=>k&&index[i]===k);
    }
    mapTools(k){
      const d=this.data,pair=this.mapPair.filter(x=>d.selected.includes(x));
      return `<div class="mapExtra"><div class="studioBar">
        ${[["camera","Webcams"],["trip","Trips"]].map(([v,t])=>btn("layer:"+v,t,this.layers.has(v))).join("")}
        ${d.selected.includes(k)?btn("pair:"+k,pair.includes(k)?"Remove from comparison":"Add to comparison",pair.includes(k)):""}
        ${pair.length===2?btn("viewPair","Compare two"):""}</div>
        ${pair.length?`<small>${pair.map(x=>esc(d.sites[x].name)).join(" · ")}${pair.length===1?" · Select another favourite":""}</small>`:""}
        ${this.layers.has("camera")?this.camera(k).map(c=>ext(c[2],icon("cams")+" "+esc(c[1]),"btn")).join("")+"<small>Webcam pins indicate nearby beach areas, not exact camera positions.</small>":""}
        ${this.layers.has("trip")?this.trips.filter(t=>t.site===k).map(t=>btn("journeys",date(t.day)+" · "+timeLabel(t.start)+" · "+sports[t.sport])).join(""):""}</div>`;
    }
    tripTools(t){
      return `<div class="studioBar">${btn("editTrip:"+t.id,"Edit trip")}${btn("cloneTrip:"+t.id,"Duplicate")}${btn("ics:"+t.id,"Calendar")}</div>
        ${this.tripCheck(t)}${details("Packing list · "+(t.pack||[]).filter(x=>x.done).length+"/"+(t.pack||[]).length,`<form class="pack">${(t.pack||[]).map((x,i)=>`<label class="check"><input type="checkbox" name="item${i}" ${x.done?"checked":""}>${esc(x.text)}</label>`).join("")}
        <label>Add items<input name="more" maxlength="240" placeholder="Towel, sunscreen"></label>${btn("savePack:"+t.id,"Save list")}</form>`)}
        ${details("Forecast since booking",(t.track||[]).map(x=>`<p>${date(x.at)} · ${clock(x.at)} · ${x.score==null?"Unavailable":x.score<0?"No fit":x.score+"/100"}</p>`).join("")||"<p>Collecting updates</p>")}
        ${this.alternatives(t)}`;
    }
    alternatives(t){
      return this.replacementList(t);
    }
    slotPlan(t,k,day){
      return this.fixedPlan(t,k,day);
    }
    refreshSlots(form) {
      const {t}=this.editing;
      const k=form.elements.site.value,day=form.elements.day.value;
      const windows=this.slotPlan(t,k,day).windows;
      const slot=this.editing.proposed&&k===this.editing.site&&day===t.day?this.editing.proposed:t;
      const match=windows.find(w=>w.start<=slot.start&&w.end>=slot.end);
      form.querySelector(".slotList").innerHTML=windows.map(w=>btn("fillSlot:"+w.start+":"+w.end,timeLabel(w.start)+"–"+timeLabel(w.end)+" · "+w.score)).join("")||"<small>No matching window</small>";
      form.elements.start.value=timeLabel(match?slot.start:windows[0]?.start??t.start);
      form.elements.end.value=timeLabel(match?slot.end:windows[0]?.end??t.end);
      form.elements.travel.value=k===t.site?t.travel:this.travelFor(k);
    }
    reschedule(){
      const {t,duplicate,site}=this.editing, d=this.data;
      const dates=Array.from({length:7},(_,i)=>stamp(this.now,24*i).slice(0,10));
      const day=duplicate?dates[(dates.indexOf(t.day)+1)%7]:t.day;
      return `<form class="setupBody moveForm"><div class="tag">${sports[t.sport]} · SAST</div>
        <label>Beach<select data-tripdate name="site">${selectOptions(Object.fromEntries(d.selected.map(k=>[k,esc(d.sites[k].name)])),site)}</select></label>
        <label>Date<select data-tripdate name="day">${selectOptions(Object.fromEntries(dates.map(k=>[k,date(k)])),day)}</select></label>
        <div class="slotList studioBar"></div><div class="bookFields"><label>Start<input required type="time" name="start"></label><label>End<input required type="time" name="end"></label><label>Travel minutes<input required type="number" min="0" max="240" name="travel"></label></div>
        <small>Uses the original activity limits. Moving a trip resets its forecast comparison and reminders.</small>
        ${d.phone&&d.phones?.[d.phone]?this.prepField(t.prep)+this.leadSelect(t.lead)+Object.entries({prepare:"Get ready · use prep minutes",leave:"Time to leave",remind:"Before departure",evening:"Evening before · 18:00",morning:"Trip morning · 06:00",weather:"Forecast shift",gain:"Fit improves by 10 points",drop:"Fit drops by 10 points",lost:"Window stops matching",notice:"New City notice",alternative:"Better alternative"}).map(([id,label])=>`<label class="check"><input type="checkbox" name="alerts" value="${id}" ${!duplicate&&t.alerts.includes(id)?"checked":""}>${label}</label>`).join(""):""}
        <label class="check"><input type="checkbox" name="share" ${!duplicate&&t.share?"checked":""}>Enable trip events for household automations</label>
        <output class="bookStatus" role="status"></output>${btn("applyTrip",duplicate?"Save copy":"Save changes")}</form>`;
    }
    saveMove(){
      const form=this.el.querySelector(".moveForm");if(!form.reportValidity())return;
      const {t,duplicate}=this.editing, f=new FormData(form), site=f.get("site"),day=f.get("day");
      const toMin=s=>+s.slice(0,2)*60 + +s.slice(3);
      const {sport,profile,wc,chair,family}=t;
      const rule={sport,profile,wc,chair,family,travel:+f.get("travel"),share:f.has("share")};
      if(t.family_limits)rule.family_limits=t.family_limits;
      const alerts=f.getAll("alerts").filter(k=>k!=="notice"||!this.data.sites[site].region);
      this.editBook({op:"trip",site,day,rule,alerts,prep:+f.get("prep")||0,lead:+f.get("lead")||30,route:this.data.phone,replace:duplicate?null:t.id,
        start:toMin(f.get("start")),end:toMin(f.get("end")),pack:(t.pack||[]).map(x=>({...x,done:!duplicate&&x.done}))},"journeys");
    }
    pastTrips(){
      return `<div class="pastTrips">${btn("historyToggle","Keep completed trips",!!this.book.keep)}
        <small>Private · Up to ${this.data.retention||30} days. Turning this off clears completed trips.</small>
        ${(this.book.past||[]).map(t=>`<p>${date(t.day)} · ${esc(this.data.sites[t.site]?.name)} · ${sports[t.sport]} · ${timeLabel(t.start)}–${timeLabel(t.end)}</p>`).join("")}</div>`;
    }
    profilesUI(){
      const k=this.slug,active=this.book.active?.[k],saved=this.book.profiles?.[k]||{},current=saved[active];
      const use=current?.rule.sport===this.activity;
      return `<div class="setupBody"><div class="studioBar">${Object.keys(saved).map((key,i)=>btn("useProfile:"+i,esc(key),key===active)).join("")}</div>
      <label>Profile name<input name="presetName" maxlength="32" placeholder="Optional" value="${use?esc(active):""}"></label>
      <label>Equipment<input name="equipment" maxlength="240" placeholder="Board, harness, wetsuit" value="${use?esc(current.gear):""}"></label>
      <small>Use a new name to keep both profiles. Equipment becomes a packing list.</small>
      ${this.data.phone?`<label class="check"><input type="checkbox" name="notify" ${use&&current.notify?"checked":""}>Remind me 30 minutes before leaving for the active profile</label>`:""}
      ${use?btn("removeProfile","Remove named profile"):""}</div>`;
    }
    pausePanel(){
      const until=this.data.muted?.[this.slug]||0;
      return `<div class="setupBody"><h3>${esc(this.s.name)}</h3><small>${until>Date.now()/1000?"Paused until "+clock(new Date(until*1000+7200000).toISOString())+" SAST":"Beach and trip messages"}</small>
        <div class="studioBar">${btn("pauseBeach:hour","Snooze 1 hour")}${btn("pauseBeach:today","Mute today")}${btn("pauseBeach:resume","Resume")}</div>
        <small>Skipped messages are not replayed. Other beaches and feed status alerts stay unchanged.</small><output class="muteStatus"></output></div>`;
    }
    async mute(site,pause){
      const uid=this.user;
      try{
        if(this.data.demo){
          const now=Date.now()/1000;
          (this.data.muted??={})[site]=pause==="resume"?0:pause==="hour"?now+3600:Math.floor((now+7200)/86400+1)*86400-7200;
        }else{
          const data=await this.h.callWS({type:"ha_beach_watch_cape_town/dashboard",action:"mute",site,pause});
          if(this.user!==uid)return;
          this.data=data;
        }
        this.draw();
      } catch(e){const out=this.el.querySelector(".muteStatus");if(out)out.textContent=e.message;}
    }
    studioClick(cmd,v,key){
      const k=this.slug,t=this.trips.find(x=>x.id===v),name=this.book.active?.[k];
      switch(cmd){
        case "favourite":{
            const keyboard=this.shadowRoot.activeElement?.matches(".favouriteRail button:focus-visible");
            this.choose(v);
            if(keyboard)this.el.querySelector('.favouriteRail [aria-current="true"]')?.focus({preventScroll:true});
            return true;
          }
          case "setupStart":this.wizard={step:0,view:this.view};this.dialog="wizard";break;
        case "stepWizard":this.wizard.step+=v==="next"?1:-1;break;
        case "finishSetup":{
          const w=this.wizard;
          this.slug=w.beach;this.activeSport=w.activity;this.tab="coast";this.dialog=v||null;
          this.saveView({start:w.beach,activity:w.activity,view:w.view});break;
        }
        case "modeView":this.saveView({view:v});break;
        case "reorder":{
          const order=this.look.order||Object.keys(sections),i=order.indexOf(v);
          order.splice(i,1);order.splice(i+(key==="up"?-1:1),0,v);
          this.saveView({order});break;
        }
        case "rangeDays":this.historyDays=+v;this.historyOpen=true;break;
        case "pair":this.mapPair=this.mapPair.includes(v)?this.mapPair.filter(x=>x!==v):[...this.mapPair,v].slice(-2);break;
        case "viewPair":this.duel=[...this.mapPair];this.fullMap=false;this.click("compare:side");return true;
        case "historyToggle":
          if(this.book.keep && this.book.past?.length&&!this.historyConfirmed){
            this.historyConfirmed=true;this.el.querySelector('[data-a="historyToggle"]').textContent="Confirm clear history";return true;
          }
          this.historyConfirmed=false;this.editBook({op:"history",keep:!this.book.keep});return true;
        case "editTrip":case "cloneTrip":
          if(!t)return true;
          this.editing={t,duplicate:cmd==="cloneTrip",site:key||t.site};this.dialog="move";break;
        case "fillSlot":{
          const e=this.el.querySelector(".moveForm").elements;e.start.value=timeLabel(+v);e.end.value=timeLabel(+key);return true;
        }
        case "applyTrip":this.saveMove();return true;
        case "ics":if(t)downloadCalendar(t,this.data.sites[t.site].name,sports[t.sport]);return true;
        case "savePack":{
          const f=new FormData(this.el.querySelector('[data-a="savePack:'+v+'"]').form);
          const pack=(t.pack||[]).map((x,i)=>({...x,done:f.has("item"+i)})).concat(this.packItems(f.get("more")));
          this.editBook({op:"pack",id:v,pack});return true;
        }
        case "useProfile":{
          const label=Object.keys(this.book.profiles[k])[+v];
          this.activeSport=this.book.profiles[k][label].rule.sport;
          this.editBook({op:"activate",site:k,name:label},"dialog:choice");return true;
        }
        case "removeProfile":{
          const button=this.el.querySelector('[data-a="removeProfile"]');
          if(!button.dataset.confirm){button.dataset.confirm="yes";button.textContent=this.book.language==="af"?"Bevestig verwydering":"Confirm removal";return true;}
          this.editBook({op:"remove",site:k,name});return true;
        }
        case "pauseBeach":this.mute(this.slug,v);return true;
        default:return false;
      }
      this.draw();return true;
    }
    packItems(value){
      return (value||"").split(",").map(x=>x.trim()).filter(Boolean).map(text=>({text,done:false}));
    }
  };
}

// Interface copy only. Do not translate names or provider content.
export const afCopy = {
  "My Beaches":"My strande","My Plans":"My planne","Discover":"Ontdek",
  "Beach Week":"Strandweek","Weather map":"Weerkaart","Coastal Weather":"Kusweer",
  "Beach life":"Strandlewe","Beachgoers":"Strandgangers","Wildlife":"Wildlewe",
  "Sound on":"Klank aan","Sound off":"Klank af","Ocean volume":"Seevolume",
  "Zoom in":"Zoem in","Good morning":"Goeiemôre","Good evening":"Goeienaand",
  "Good afternoon":"Goeiemiddag","Household sharing":"Deel met huisgenote",
  "Share trips with calendar":"Deel uitstappies met kalender",
  "Disable trip calendar":"Skakel uitstappiekalender af",
  "Beach concierge":"Strandgids",
  "Set prep time":"Stel voorbereidingstyd",
  "Use journal ratings":"Gebruik dagboekgraderings",
  "Get ready":"Maak gereed",
  "Review outing":"Hersien uitstappie",
  "Review trip":"Hersien reis",
  "Where should I go?":"Waarheen moet ek gaan?",
  "Where should I go today?":"Waarheen moet ek vandag gaan?",
  "For you":"Vir jou",
  "Family weekend":"Gesinsnaweek",
  "This weekend with the family":"Hierdie naweek saam met die gesin",
  "My saved beaches":"My gestoorde strande",
  "Suggested time":"Voorgestelde tyd",
  "Back to picks":"Terug na voorstelle",
  "At the beach":"By die strand",
  "Home by":"Tuis teen",
  "Set travel time":"Stel reistyd",
  "Choose activities +":"Kies aktiwiteite +",
  "Choose activities −":"Kies aktiwiteite −",
  "Plan trip":"Beplan uitstappie",
  "Fit measures your preferences. Check local signs, flags and current conditions. Return estimates assume the same journey both ways.":"Die telling weerspieël jou voorkeure. Gaan plaaslike tekens, vlae en huidige toestande na. Reistyd word in albei rigtings dieselfde geraam.",
  "Best beach today":"Beste strand vandag",
  "Best beach tomorrow":"Beste strand môre",
  "Explore beaches":"Verken strande",
  "Explore map →":"Verken kaart →",
  "Plan trip →":"Beplan uitstappie →",
  "Travel time":"Reistyd",
  "TOP MATCH":"BESTE PASSING",
  "No travel time set":"Geen reistyd gestel nie",
  "How the ranking works":"Hoe die rangorde werk",
  "Artwork quality":"Beeldgehalte",
  "Animation quality":"Animasiegehalte",
  "Balanced":"Gebalanseerd",
  "Off":"Af",
  "Fair":"Redelik",
  "Poor":"Swak",
  "Best activity now":"Beste aktiwiteit nou",
  "Activity paused":"Aktiwiteit onderbreek",
  "Hour has passed":"Uur reeds verby",
  "Compare activities":"Vergelyk aktiwiteite",
  "What to pack":"Wat om in te pak",
  "Activity forecast hour":"Aktiwiteitsvoorspellingsuur",
  "⛶ Full screen":"⛶ Volskerm",
  "Matches your limits":"Binne jou perke",
  "No matching activity":"Geen passende aktiwiteit nie",
  "No match in the seven-day forecast":"Geen passing in die sewedagvoorspelling nie",
  "Illustration only":"Slegs ter illustrasie",
  "Check local rules and conditions. This illustration does not show what is permitted or safe here.":"Gaan plaaslike reëls en toestande na. Hierdie illustrasie wys nie wat hier toegelaat of veilig is nie.",
  "Hourly scores and session times":"Uurlikse tellings en sessietye",
  "An administrator can add this beach to forecast favourites.":"’n Administrateur kan hierdie strand by voorspellingsgunstelinge voeg.",
  "All 16 forecast slots are in use. Change favourites in Beach Watch ZA → Configure.":"Al 16 voorspellingsplekke is in gebruik. Verander gunstelinge in Beach Watch ZA → Configure.",
  "Add to forecast favourites":"Voeg by voorspellingsgunstelinge",
  "Guide & activities · No forecast":"Gids en aktiwiteite · Geen voorspelling",
  "No live activity, wildlife sightings or safety assurance":"Geen regstreekse aktiwiteit, dierewaarnemings of veiligheidswaarborg nie",
  "Lite":"Liggewig",
  "Full HD":"Volle HD",
  "♥ Mine":"♥ Myne",
  "♡ Save for me":"♡ Stoor vir my",
  "♥ Saved":"♥ Gestoor",
  "Compare beaches":"Vergelyk strande",
  "Compare":"Vergelyk",
  "Departure":"Vertrek",
  "Review City notice →":"Lees die stadskennisgewing →",
  "Show Now, Compare and Departure together":"Wys Nou, Vergelyk en Vertrek saam",
  "← Back to Beach Day":"← Terug na Stranddag",
  "Open dashboard →":"Maak paneelbord oop →",
  "Gallery":"Galery",
  "Clear filters":"Wis filters",
  "Match every selection":"Pas alle keuses toe",
  "Lifeguard information":"Lewensredderinligting",
  "Access information":"Toegangsinligting",
  "Sources and review dates":"Bronne en hersieningsdatums",
  "Check date unavailable":"Kontroledatum onbekend",
  "No published hours found":"Geen gepubliseerde ure gevind nie",
  "Duty unknown":"Diensstatus onbekend",
  "Add a beach from this map…":"Voeg ’n strand op hierdie kaart by…",
  "Family filters applied": "Gesinsfilters toegepas",
  "Family window": "Gesinstyd",
  "Show full day": "Wys volle dag",
  "The family window has changed. Search again.": "Die gesinstyd het verander. Soek weer.",
  "Waiting for a second forecast": "Wag vir 'n tweede voorspelling",
  "Partial comparison": "Gedeeltelike vergelyking",
  "After the next successful refresh": "Ná die volgende suksesvolle bywerking",
  "Next refresh": "Volgende bywerking",
  "Incomplete forecast for these hours": "Onvolledige voorspelling vir hierdie ure",
  "Waiting for the feed to recover": "Wag vir die databron om te herstel",
  "Comparisons need two forecasts for the same hours and location. After a restart, each feed builds history on its own schedule.": "Vergelykings vereis twee voorspellings vir dieselfde ure en plek. Ná 'n herbegin bou elke bron geskiedenis volgens sy eie skedule op.",
  "Session mode": "Sessiemodus",
  "Session": "Sessie",
  "Find a window": "Vind 'n tydgleuf",
  "Windows": "Tydgleuwe",
  "Family": "Gesin",
  "Collections": "Versamelings",
  "Journal": "Dagboek",
  "Rules": "Reëls",
  "Beach collections": "Strandversamelings",
  "Beach journal": "Stranddagboek",
  "Notification rules": "Kennisgewingreëls",
  "Household sensors": "Huishoudelike sensors",
  "Hourly model": "Uurlikse model",
  "Wind from": "Wind vanaf",
  "Daylight left": "Daglig oor",
  "Next hour": "Volgende uur",
  "Improving": "Verbeter",
  "Steady": "Bestendig",
  "Deteriorating": "Verswak",
  "No comparable fit": "Geen vergelykbare passing",
  "Window remaining": "Tyd oor",
  "Forecast fit only. Check local notices, flags and actual conditions.": "Slegs 'n voorspelling. Gaan plaaslike kennisgewings, vlae en werklike toestande na.",
  "All favourites": "Alle gunstelinge",
  "Right now": "Op die oomblik",
  "This afternoon": "Vanmiddag",
  "Right now assumes you are on site. Later matches include travel. Scores measure personal fit only.": "Die huidige passing aanvaar jy is reeds daar. Latere tye sluit reistyd in. Tellings meet slegs persoonlike voorkeure.",
  "Alternative": "Alternatief",
  "All beaches": "Alle strande",
  "No match now": "Geen passing nou nie",
  "Read the notice before planning": "Lees die kennisgewing voor jy beplan",
  "Choose a verified spot": "Kies 'n bevestigde plek",
  "Check another spot": "Probeer 'n ander plek",
  "Metric": "Maatstaf",
  "Latest": "Jongste",
  "Change": "Verandering",
  "Same forecast hour at the same model point. Dashes indicate missing data or no earlier forecast. Saved trips include a comparison with booking.": "Dieselfde uur en modelpunt. 'n Strepie dui ontbrekende data of geen vorige voorspelling aan. Vergelyk gestoorde uitstappies met die oorspronklike voorspelling.",
  "Minimum air °C": "Minimum lug °C",
  "Maximum air °C": "Maksimum lug °C",
  "Wind ceiling": "Windperk",
  "Hours together": "Ure saam",
  "Published guard hours": "Gepubliseerde lewensredderure",
  "Green City sample": "Groen stadsmonster",
  "Find family windows": "Vind gesinstye",
  "Listed facilities and historical samples only. Check actual staffing, local notices and flags.": "Slegs gelyste geriewe en vorige monsters. Gaan personeel, plaaslike kennisgewings en vlae na.",
  "No qualifying City result": "Geen toepaslike stadstoets",
  "No confirmed roster": "Geen bevestigde rooster",
  "Outside family limits": "Buite gesinsperke",
  "No City sample": "Geen stadsmonster",
  "Seasonal roster": "Seisoenrooster",
  "Check staffing": "Bevestig personeel",
  "Only include profiles and trips with household sharing enabled. Other Home Assistant users can see the recommended beach, window, departure, minutes remaining, trip changes and readiness. Journal entries and phones stay private.": "Slegs profiele en uitstappies wat jy deel tel. Ander Home Assistant-gebruikers kan die voorgestelde strand, tyd, vertrek, oorblywende minute, veranderinge en gereedheid sien. Jou dagboek en fone bly privaat.",
  "Enable household sensors": "Aktiveer huishoudelike sensors",
  "Disable household sensors": "Deaktiveer huishoudelike sensors",
  "New rule": "Nuwe reël",
  "Cooldown": "Wagtyd",
  "Repeats daily with the chosen activity limits and travel time. Quiet hours apply. Matching rules are grouped per beach.": "Herhaal daagliks met die gekose perke en reistyd. Stil ure geld. Reëls word per strand gegroepeer.",
  "Save a phone in Phone alerts first.": "Stoor eers 'n foon in Foonkennisgewings.",
  "Preview": "Voorskou",
  "Save rule": "Stoor reël",
  "Check wind limits and duration": "Gaan windperke en duur na",
  "Awaiting check": "Wag vir kontrole",
  "Already processed": "Reeds verwerk",
  "Cooling down": "Wagtyd geld",
  "Phone changed": "Foon het verander",
  "Queued": "In die ry",
  "New collection": "Nuwe versameling",
  "Drag to reorder or use the arrows.": "Sleep om te rangskik of gebruik die pyltjies.",
  "Move up": "Skuif op",
  "Move down": "Skuif af",
  "Save collection": "Stoor versameling",
  "Visit": "Besoek",
  "Rating": "Gradering",
  "Observed wind": "Gemete wind",
  "Observed sea °C": "Gemete see °C",
  "Notes": "Notas",
  "Log visit": "Teken besoek aan",
  "Top beaches by month": "Beste strande per maand",
  "Observed / model": "Waarneming / model",
  "Reminder lead": "Herinner vooraf",
  "Review trip": "Hersien uitstappie",
  "Booking": "Bespreking",
  "Other windows": "Ander tydgleuwe",
  "Matching now": "Pas nou",
  "Large dots match saved equipment": "Groot kolletjies pas by gestoorde toerusting",
  "Sustained wind and gusts in knots": "Aanhoudende wind en rukwinde in knope",
  "Before departure": "Voor vertrek",
  "Evening before": "Vorige aand",
  "Trip morning": "Oggend van uitstappie",
  "Forecast shift": "Verandering in voorspelling",
  "Suggest equipment": "Stel toerusting voor",
  "Estimated tide direction over the next hour": "Beraamde getyrigting oor die volgende uur",
  "↑ Rising": "↑ Stygend",
  "↓ Falling": "↓ Dalend",
  "→ Level": "→ Gelyk",
  "Session fit": "Sessiepassing",
  "Same interval": "Dieselfde tydperk",
  "Selected profile": "Gekose profiel",
  "View rules": "Bekyk reëls",
  "Remove this item?": "Verwyder hierdie item?",
  "Best fit": "Beste passing",
  "No match": "Geen passing",
  "Visit saved": "Besoek gestoor",
  "Rule saved": "Reël gestoor",
  "Collection saved": "Versameling gestoor",
  "Choose a name and beaches": "Kies 'n naam en strande",
  "No previous forecast": "Geen vorige voorspelling",
  "No change": "Geen verandering",
  "Cross-offshore": "Skuins aflandig",
  "Cross-onshore": "Skuins aanlandig",
  "Pause 1 h": "Onderbreek 1 u",
  "Pause 24 h": "Onderbreek 24 u",
  "Day": "Dag",
  "Beach": "Strand",
  "Activity": "Aktiwiteit",
  "Remove": "Verwyder",
  "Phone alerts": "Foonkennisgewings",
  "Forecast changes": "Voorspellingsveranderinge",
  "No scheduled hours": "Geen geskeduleerde ure",
  "Growing": "Neem toe",
  "Easing": "Neem af",
  "Earlier forecast": "Vroeër voorspelling",
  "Matching hours": "Gepaste ure",
  "Review limits": "Hersien perke",
  "Top pick": "Beste keuse",
  "Open planner": "Maak beplanner oop",
  "Historical sample": "Vorige monster",
  "Tide direction": "Getyrigting",
  "Session duration": "Sessieduur",
  "From now": "Van nou af",
  "Last check": "Laaste kontrole",
  "Local time": "Plaaslike tyd",
  "Trip changes": "Veranderinge aan uitstappie",
  "Minimum air must be below maximum": "Minimum lugtemperatuur moet laer wees as die maksimum",
  "Same interval and profile. Dashes indicate missing data or no earlier forecast. Gusts are peaks. Other values are averages.": "Dieselfde tydperk en profiel. Strepe dui ontbrekende data of geen vorige voorspelling aan. Rukwinde is pieke. Ander waardes is gemiddeldes.",
  "Dashboard settings": "Paneelinstellings",
  "Opening beach": "Beginstrand",
  "Quick setup": "Vinnige opstelling",
  "Choose a next step. Phone alerts are optional.": "Kies die volgende stap. Foonkennisgewings is opsioneel.",
  "To change the shared forecast favourites, open Beach Watch ZA → Configure in Devices & services.": "Om gedeelde gunstelinge te wysig, kies Beach Watch ZA → Stel op onder Toestelle en dienste.",
  "Personalise the limits in Beach preferences after setup.": "Pas die perke ná opstelling in Strandvoorkeure aan.",
  "Display": "Vertoning",
  "Theme": "Tema",
  "Light": "Lig",
  "Midnight": "Middernag",
  "Regional art": "Streekkuns",
  "System": "Stelsel",
  "Essential": "Basies",
  "Explorer": "Verkenner",
  "Automatic": "Outomaties",
  "Wall panel": "Muurpaneel",
  "Beach background": "Strandagtergrond",
  "Use a photo": "Gebruik ’n foto",
  "My photo": "My foto",
  "Favourite beaches": "Gunstelingstrande",
  "Saved on this browser for this beach. Choose Automatic to remove the override.": "In hierdie blaaier vir dié strand gestoor. Kies Outomaties om dit te verwyder.",
  "Reduce motion": "Verminder beweging",
  "Today sections": "Vandag se afdelings",
  "Recommendations": "Aanbevelings",
  "Essential keeps the daily summary. Explorer opens charts on demand. Pro expands charts and local history.": "Basies wys die dagopsomming. Verkenner maak grafieke op versoek oop. Pro wys ook grafieke en plaaslike geskiedenis.",
  "Display choices apply to this browser. Notices stay visible.": "Vertoonkeuses geld vir hierdie blaaier. Kennisgewings bly sigbaar.",
  "Done": "Klaar",
  "Skip": "Slaan oor",
  "Next": "Volgende",
  "Back": "Terug",
  "Coast": "Kus",
  "Layout": "Uitleg",
  "View dashboard": "Wys paneel",
  "Local history": "Plaaslike geskiedenis",
  "24-hour timeline": "24-uurtydlyn",
  "Timeline hour": "Uur op tydlyn",
  "Conditions and coverage": "Toestande en dekking",
  "Daily model averages from available hours only. Gaps are missing days. Save an activity profile for fit history.": "Daaglikse modelgemiddeldes vir beskikbare ure. Gapings dui ontbrekende dae aan. Stoor ’n aktiwiteitsprofiel om vorige passings te sien.",
  "Warmest average": "Warmste gemiddeld",
  "Most matching days": "Meeste passende dae",
  "Best day": "Beste dag",
  "Why this pick?": "Hoekom dié keuse?",
  "Why no match?": "Hoekom geen passing nie?",
  "Highest fit after travel and your filters. Wind in knots and mean swell for each window.": "Beste passing ná reistyd en jou filters. Wind in knope en gemiddelde deining per tydgleuf.",
  "Day-on-day differences appear after two forecast days for a saved beach profile.": "Daaglikse verskille verskyn ná twee voorspellingsdae vir ’n gestoorde strandprofiel.",
  "Wind sport area unverified": "Windsportgebied onbevestig",
  "Check conditions on site": "Gaan toestande op die strand na",
  "Stability": "Bestendigheid",
  "City notices": "Stadskennisgewings",
  "Oldest model fetch": "Oudste modelopdatering",
  "Good": "Goed",
  "Excellent": "Uitstekend",
  "Amber": "Oranje",
  "Green": "Groen",
  "Red": "Rooi",
  "Black": "Swart",
  "Within limits": "Binne perke",
  "Outside limits": "Buite perke",
  "Wind / gust": "Wind / rukwind",
  "Sea / air": "See / lug",
  "Air": "Lug",
  "Rain": "Reën",
  "Period": "Periode",
  "Gust": "Rukwind",
  "Wave": "Golf",
  "Current →": "Stroom →",
  "Wind wave": "Windgolf",
  "Wind waves": "Windgolwe",
  "Rising": "Stygend",
  "Falling": "Dalend",
  "Level": "Gelyk",
  "Unavailable": "Onbeskikbaar",
  "Water & weather": "Water en weer",
  "Hourly outlook": "Uurlikse vooruitsig",
  "Previous": "Vorige",
  "Next turn": "Volgende kering",
  "Personal limits and model consistency only. Check local flags and notices.": "Slegs persoonlike perke en modelbestendigheid. Gaan plaaslike vlae en kennisgewings na.",
  "Each row has its own scale. Tide heights and turns are estimates.": "Elke ry het sy eie skaal. Getyhoogtes en keerpunte is ramings.",
  "Teal": "Turkoois",
  "Activity window   Orange": "Aktiwiteitstyd   Oranje",
  "Saved trip   Dashed": "Gestoorde uitstappie   Stippellyn",
  "Gusts": "Rukwinde",
  "Saved trip": "Gestoorde uitstappie",
  "Samples describe past conditions. Check": "Monsters beskryf vorige toestande. Gaan",
  "and beach flags before entering the water.": "en strandvlae na voordat jy in die water gaan.",
  "City alerts": "stadskennisgewings",
  "First seen by this installation. Removal does not confirm resolution.": "Eerste keer deur hierdie installasie aangeteken. Verwydering bevestig nie ’n oplossing nie.",
  "Rating improved": "Gradering verbeter",
  "Rating unchanged": "Gradering onveranderd",
  "Rating worsened": "Gradering verswak",
  "Waiting for a second sample": "Wag op ’n tweede monster",
  "View wind, waves and session windows": "Bekyk wind, golwe en tydgleuwe",
  "Beach patrol": "Strandpatrollie",
  "Flag guide ⌄": "Vlaggids ⌄",
  "No matched area schedule.": "Geen ooreenstemmende gebiedsrooster nie.",
  "City programme": "Stadsprogram",
  "Live flag unknown. Check at the beach. City notices may be delayed. No flag means no spotter on duty.": "Huidige vlag onbekend. Gaan by die strand na. Stadskennisgewings kan vertraag word. Geen vlag beteken geen waarnemer aan diens nie.",
  "Shark seen": "Haai opgemerk",
  "leave water immediately": "verlaat die water onmiddellik",
  "White + siren": "Wit + sirene",
  "High shark alert": "Hoë haaiwaarskuwing",
  "Poor visibility for spotting": "Swak sig vir waarneming",
  "Good visibility for spotting": "Goeie sig vir waarneming",
  "Flag meanings": "Vlagbetekenisse",
  "Sightings": "Waarnemings",
  "Favourite forecasts": "Gunstelingvoorspellings",
  "Forecasts in SAST": "Voorspellings in SAST",
  "City of Cape Town": "Stad Kaapstad",
  "Profile name": "Profielnaam",
  "Equipment": "Toerusting",
  "Use a new name to keep both profiles. Equipment becomes a packing list.": "Gebruik ’n nuwe naam om albei profiele te behou. Toerusting word ’n paklys.",
  "Choose the activity and detailed filters in Activities first. Save this profile for this beach across your Home Assistant devices.": "Kies eers ’n aktiwiteit en filters onder Aktiwiteite. Stoor dié strandprofiel op al jou Home Assistant-toestelle.",
  "Save up to ten named profiles per beach. One is active at a time. Current filters are copied with your limits. Phone subscriptions and existing trips stay unchanged.": "Stoor tot tien benoemde profiele per strand. Een is op ’n slag aktief. Die huidige filters en perke word saam gestoor. Foonintekeninge en bestaande uitstappies bly onveranderd.",
  "Remind me 30 minutes before leaving for the active profile": "Herinner my 30 minute voor vertrek vir die aktiewe profiel",
  "Remove named profile": "Verwyder benoemde profiel",
  "Reset this beach": "Stel hierdie strand terug",
  "Edit trip": "Wysig uitstappie",
  "Reschedule trip": "Herskeduleer uitstappie",
  "Duplicate": "Dupliseer",
  "Calendar": "Kalender",
  "Save changes": "Stoor veranderinge",
  "Save copy": "Stoor afskrif",
  "Date": "Datum",
  "Add items": "Voeg items by",
  "Packing list": "Paklys",
  "Save list": "Stoor lys",
  "Forecast since booking": "Voorspelling sedert bespreking",
  "Original fit": "Oorspronklike passing",
  "Keep completed trips": "Behou vorige uitstappies",
  "Private": "Privaat",
  "Automations on": "Outomatisering aan",
  "Check travel before switching": "Gaan reistyd na voordat jy verander",
  "Same hours": "Dieselfde ure",
  "Better alternative": "Beter alternatief",
  "30 min before departure": "30 min voor vertrek",
  "Fit improves by 10 points": "Passing verbeter met 10 punte",
  "Fit drops by 10 points": "Passing daal met 10 punte",
  "Another favourite scores 5+ points higher": "’n Ander gunsteling vaar minstens 5 punte beter",
  "Save a phone in Phone alerts to enable trip messages. You can still save a trip without messages.": "Stoor ’n foon onder Foonkennisgewings om uitstappieboodskappe te kry. Jy kan steeds ’n uitstappie sonder boodskappe stoor.",
  "Expires at the end of this session. A fit score is a preference match only.": "Verval aan die einde van die sessie. Die telling meet slegs jou voorkeure.",
  "Uses the original activity limits. Moving a trip resets its forecast comparison and reminders.": "Gebruik die oorspronklike aktiwiteitsperke. Herskedulering stel die vergelyking en herinneringe terug.",
  "Online": "Aanlyn",
  "Offline": "Vanlyn",
  "Weather": "Weer",
  "Marine": "Seeweer",
  "Cape Town water samples": "Kaapstad se watermonsters",
  "Cape Town notices": "Kaapstad se kennisgewings",
  "Current hour complete": "Huidige uur volledig",
  "Requests since HA started": "Versoeke sedert HA begin het",
  "Alerts off": "Kennisgewings af",
  "Choose one phone": "Kies een foon",
  "Date unavailable": "Datum onbekend",
  "Direct registration": "Direkte registrasie",
  "Test sends one message without saving. Allow a minute between tests. Home Assistant can confirm submission only.": "Die toets stuur een boodskap sonder om te stoor. Wag ’n minuut tussen toetse. Home Assistant kan slegs indiening bevestig.",
  "Notification centre": "Kennisgewingsentrum",
  "No saved subscription": "Geen gestoorde intekening nie",
  "No recorded attempts yet.": "Nog geen pogings aangeteken nie.",
  "Phone nickname": "Foonbynaam",
  "Open this dashboard when tapping alerts": "Maak dié paneel oop wanneer jy op ’n kennisgewing tik",
  "Optional": "Opsioneel",
  "Uses the current dashboard path when saved.": "Gebruik die huidige paneelpad wanneer jy stoor.",
  "Include action buttons with dashboard links": "Sluit aksieknoppies met paneelskakels in",
  "Six-hour forecast outage and recovery": "Ses uur sonder voorspellings en herstel",
  "Beaches": "Strande",
  "Save a phone alone, or choose beaches and events for alerts. Change alerts start silently. City notices can be delayed. Never rely on these alerts for emergencies.": "Stoor net ’n foon of kies strande en gebeure vir kennisgewings. Veranderings word eers stil gevolg. Stadskennisgewings kan vertraag word. Moet nooit vir noodgevalle op dié kennisgewings staatmaak nie.",
  "Notify me about": "Stel my in kennis van",
  "Daily outlook": "Daaglikse vooruitsig",
  "Send a daily briefing": "Stuur ’n daaglikse opsomming",
  "Delivery": "Aflewering",
  "Watched beaches, next tides, conditions, available City updates and the strongest remaining match per activity.": "Gevolgde strande, volgende getye, toestande, beskikbare stadsnuus en beste oorblywende passing per aktiwiteit.",
  "Friday weekend outlook": "Vrydag se naweekvooruitsig",
  "Tomorrow scores at least 5 points higher": "Môre vaar minstens 5 punte beter",
  "Friday delivery": "Vrydagaflewering",
  "Daily comparison": "Daaglikse vergelyking",
  "Choose activities below. Comparison uses two complete days with matching windows.": "Kies aktiwiteite hieronder. Die vergelyking gebruik twee volle dae met passende tydgleuwe.",
  "Activity windows": "Aktiwiteitstye",
  "Alert before matching sessions": "Waarsku voor passende sessies",
  "Follow up if a window stops matching": "Volg op as die tydgleuf nie meer pas nie",
  "Warn if forecast fit drops 10 points before a session": "Waarsku as die passing voor ’n sessie met 10 punte daal",
  "Minutes before": "Minute voor",
  "Activities for alerts and briefing": "Aktiwiteite vir kennisgewings en opsomming",
  "New selections use your planner filters on this device. Existing filters stay saved in Home Assistant.": "Nuwe keuses gebruik die beplannerfilters op dié toestel. Bestaande filters bly in Home Assistant gestoor.",
  "Replace saved filters with this device’s preferences": "Vervang gestoorde filters met dié toestel se voorkeure",
  "Tide reminders": "Getyherinneringe",
  "High tide": "Hoogwater",
  "Low tide": "Laagwater",
  "Minutes before turn": "Minute voor kering",
  "Custom thresholds": "Eie drempelwaardes",
  "Notify on crossing upwards. Filled limits replace the corresponding standard alerts above. Leave blank to disable each custom limit.": "Stel in kennis as ’n waarde bo die perk styg. Ingevulde perke vervang die ooreenstemmende standaardkennisgewings. Laat leeg om ’n pasgemaakte perk af te skakel.",
  "Quiet hours": "Stil ure",
  "Skip all alerts during quiet hours": "Slaan alle kennisgewings gedurende stil ure oor",
  "From": "Vanaf",
  "Until": "Tot",
  "Preview only": "Slegs voorskou",
  "No messages sent": "Geen boodskappe gestuur nie",
  "Test": "Toets",
  "Turn off": "Skakel af",
  "Alert controls": "Kennisgewingbeheer",
  "Snooze 1 hour": "Sluimer 1 uur",
  "Mute today": "Demp vandag",
  "Resume": "Hervat",
  "Beach and trip messages": "Strand- en uitstappieboodskappe",
  "Skipped messages are not replayed. Other beaches and feed status alerts stay unchanged.": "Oorgeslane boodskappe word nie weer gestuur nie. Ander strande en bronstatus bly onveranderd.",
  "Sea rescue": "Seeredding",
  "Emergency contacts": "Noodkontakte",
  "National": "Nasionaal",
  "City emergency": "Stadsnooddienste",
  "City": "Stad",
  "mobile": "selfoon",
  "landline": "landlyn",
  "Give your actual location and nearest landmark. Beach pins are approximate reference points.": "Gee jou werklike ligging en naaste landmerk. Strandspelde dui benaderde verwysingspunte aan.",
  "Sample and notice alerts cover Cape Town only. Shark notifications match City titles. No live flag feed.": "Monster- en stadskennisgewings dek net Kaapstad. Haaikennisgewings gebruik die Stad se opskrifte. Geen regstreekse vlae nie.",
  "Profile": "Profiel",
  "Wind range across the interval": "Windreeks oor die tydperk",
  "compass shows source. Teal is sustained wind, amber is gust.": "die kompas wys die bron. Turkoois dui volgehoue wind aan en oranje rukwinde.",
  "Names match your sustained wind ranges only. Review gusts, direction and local rules. No launch clearance.": "Name pas slegs by jou volgehoue windperke. Gaan rukwinde, rigting en plaaslike reëls na. Geen toestemming om te begin nie.",
  "Other matching spots": "Ander passende plekke",
  "Wind outlook": "Windvooruitsig",
  "Peak gust": "Sterkste rukwind",
  "Knots": "Knope",
  "knots": "knope",
  "Select an hour": "Kies ’n uur",
  "Field notes": "Veldnotas",
  "Preference fit only": "Slegs voorkeure",
  "Hourly models cannot confirm safe conditions. A score applies to the indicated window. Check signs and local guidance.": "Uurlikse modelle kan nie veilige toestande bevestig nie. Die telling geld vir die aangeduide tyd. Gaan tekens en plaaslike riglyne na.",
  "Wind stations": "Windstasies",
  "Saved profiles": "Gestoorde profiele",
  "Save a named copy": "Stoor ’n benoemde afskrif",
  "Current filters": "Huidige filters",
  "Choose a profile to load it, then save. Reusing a name updates that copy.": "Kies ’n profiel om dit te laai en stoor dit dan. Hergebruik van ’n naam werk die afskrif by.",
  "Saved for this HA user in this browser. These are personal filters, never operating limits.": "In hierdie blaaier vir die HA-gebruiker gestoor. Dit is persoonlike filters en geen bedryfsperke nie.",
  "Starting preset": "Beginprofiel",
  "Maximum": "Maksimum",
  "From ±45°": "Vanaf ±45°",
  "wind ranges in knots": "windperke in knope",
  "These are your notes only. Check gusts, site rules and equipment limits yourself. Clear a name to remove a row.": "Hierdie is jou eie notas. Gaan self rukwinde, plaaslike reëls en toerustingperke na. Vee ’n naam uit om ’n ry te verwyder.",
  "Name": "Naam",
  "Min swell": "Min. deining",
  "Max swell": "Maks. deining",
  "Min period": "Min. periode",
  "Min sea": "Min. see",
  "Max rain chance": "Maks. reënkans",
  "Availability": "Beskikbaarheid",
  "Days": "Dae",
  "Min hours": "Min. ure",
  "Required": "Vereis",
  "Radius is straight-line distance from HA home. Zero disables the radius or minimum period / temperature filter. Daylight only.": "Die radius is die reguit afstand vanaf jou HA-huis. Nul skakel die radius, minimum periode of temperatuurfilter af. Slegs daglig.",
  "Closest forecast match": "Beste voorspelling",
  "Forecast preferences only. Tap a beach for all matching windows and exclusions. A missing report never indicates clearance. Only Cape Town has City notices and water samples.": "Slegs voorspellingsvoorkeure. Tik op ’n strand vir passende tye en uitsluitings. ’n Ontbrekende verslag beteken nie toestemming nie. Slegs Kaapstad het stadskennisgewings en watermonsters.",
  "! City notice　 ? Missing data　 – No match": "! Stadskennisgewing　 ? Data ontbreek　 – Geen passing",
  "Tap a score for hours and exclusions. Today shows remaining daylight. Fit reflects preferences only.": "Tik op ’n telling vir ure en uitsluitings. Vandag wys die oorblywende daglig. Passings weerspieël net jou voorkeure.",
  "Compare up to three favourites": "Vergelyk tot drie gunstelinge",
  "Best remaining window today": "Beste oorblywende tydgleuf vandag",
  "Sea temperature": "Seetemperatuur",
  "Estimated tide": "Beraamde gety",
  "City sample": "Stadsmonster",
  "Nearest listed toilet": "Naaste gelyste toilet",
  "Listed facilities": "Gelysde geriewe",
  "Parking": "Parkering",
  "Beach chair": "Strandstoel",
  "Lifeguard area": "Lewensreddergebied",
  "Current forecast readings": "Huidige voorspelling",
  "Tap a beach name to inspect the full session. Confirm access, staffing and local notices.": "Tik op ’n strandnaam om die hele sessie te sien. Bevestig toegang, personeel en plaaslike kennisgewings.",
  "Choose a score on the seven-day planner, then select Plan a trip.": "Kies ’n telling op die sewedagbeplanner en kies dan Beplan ’n uitstappie.",
  "24-hour tide": "24-uurgety",
  "First quarter": "Eerste kwartier",
  "Last quarter": "Laaste kwartier",
  "New moon": "Nuwemaan",
  "Full moon": "Volmaan",
  "Neap tendency": "Doodtyneiging",
  "Spring tendency": "Springtyneiging",
  "approximate lunar phase only": "slegs benaderde maanfase",
  "Explore by hour": "Verken per uur",
  "Gold marks now. Shading marks daylight hours. Estimates in metres above or below mean sea level.": "Goud wys die huidige tyd. Skakering dui daglig aan. Ramings in meter bo of onder gemiddelde seevlak.",
  "Modelled sea level relative to mean sea level. Approximate turns only. Unsuitable for navigation or judging access.": "Modelseevlak relatief tot gemiddelde seevlak. Keerpunte is benaderd. Ongeskik vir navigasie of toegangsbepaling.",
  "↓ Low": "↓ Laag",
  "↑ High": "↑ Hoog",
  "Beach sampling point": "Strandmonsterpunt",
  "Beach reference point": "Strandverwysingspunt",
  "Pilot site": "Proefgebied",
  "Satellite": "Satelliet",
  "Webcams": "Webkameras",
  "Trips": "Uitstappies",
  "Add to comparison": "Voeg by vergelyking",
  "Remove from comparison": "Verwyder uit vergelyking",
  "Compare two": "Vergelyk twee",
  "Select another favourite": "Kies nog ’n gunsteling",
  "Pin": "Speld",
  "Forecast favourites": "Voorspellingsgunstelinge",
  "Arrows show where wind or swell is going": "Pyle wys waarheen die wind of deining beweeg",
  "City monitoring point": "Stad se moniteringspunt",
  "City facilities": "Stadsgeriewe",
  "Plan your visit": "Beplan jou besoek",
  "Beach area": "Strandgebied",
  "Parking search": "Soek parkering",
  "City lists parking": "Stad lys parkering",
  "Accessibility": "Toeganklikheid",
  "Confirm access with the City": "Bevestig toegang by die Stad",
  "Dog zones": "Hondegebiede",
  "Dogs prohibited": "Geen honde toegelaat nie",
  "Local signs take priority. Facilities and award boundaries can vary along a beach.": "Plaaslike tekens geniet voorrang. Geriewe en toekenningsgrense kan langs ’n strand wissel.",
  "Nearby public toilets": "Nabygeleë openbare toilette",
  "Public toilet directory": "Openbare toiletgids",
  "City beach information & lifeguard schedule": "Stad se strandinligting en lewensredderrooster",
  "Understanding sample results": "Verstaan monsteruitslae",
  "Coastal cameras": "Kuskameras",
  "Open the host’s page for its latest view. Some feeds are snapshots or may be offline.": "Maak die gasheer se bladsy oop vir die jongste beeld. Sommige kameras wys stilbeelde of is vanlyn.",
  "External": "Ekstern",
  "Full guide": "Volledige gids",
  "Zoom in": "Zoem in",
  "Zoom out": "Zoem uit",
  "Centre on beach": "Sentreer op strand",
  "Move": "Skuif",
  "Beginner": "Beginner",
  "Intermediate": "Intermediêr",
  "Advanced": "Gevorderd",
  "All days": "Alle dae",
  "Weekdays": "Weeksdae",
  "Weekends": "Naweke",
  "Any": "Enige",
  "None": "Geen",
  "No matching window": "Geen passende tydgleuf nie",
  "No matching windows": "Geen passende tydgleuwe nie",
  "Weather only": "Slegs weer",
  "No coverage": "Geen dekking",
  "Clear sky": "Helder lug",
  "Partly cloudy": "Gedeeltelik bewolk",
  "Overcast": "Bewolk",
  "Mist": "Mis",
  "Drizzle": "Motreën",
  "Thunderstorms": "Donderstorms",
  "within range": "binne bereik",
  "Outside range": "Buite bereik",
  "Within range": "Binne bereik",
  "High": "Hoog",
  "Low": "Laag",
  "Temperature": "Temperatuur",
  "Forecast unavailable": "Voorspelling onbeskikbaar",
  "Optional name": "Opsionele naam",
  "Saved phone": "Gestoorde foon",
  "Quiet hours apply. Only for this trip.": "Stil ure geld. Slegs vir hierdie uitstappie.",
  "Board, harness, wetsuit": "Plank, harnas, duikpak",
  "Board, towel, wetsuit": "Plank, handdoek, duikpak",
  "Towel, sunscreen": "Handdoek, sonroom",
  "No fit": "Geen passing",
  "Selected": "Gekies",
  "Loading…": "Laai…",
  "Retry": "Probeer weer",
  "Exit": "Verlaat",
  "Collapse": "Vou toe",
  "Saved": "Gestoor",
  "View trips": "Bekyk uitstappies",
  "Play": "Speel",
  "Pause": "Wag",
  "Tide height": "Getyhoogte",
  "Zoomed group": "Vergrote groep",
  "Choose a location": "Kies ’n ligging",
  "City notices unavailable": "Stadskennisgewings onbeskikbaar",
  "Outside selected days": "Buite gekose dae",
  "Home distance unavailable": "Huisafstand onbekend",
  "Outside distance limit": "Buite afstandsperk",
  "Facility unconfirmed": "Gerief onbevestig",
  "Pool sampling site": "Swembadmonsterpunt",
  "No matching summer roster": "Geen ooreenstemmende somerrooster nie",
  "No continuous window long enough": "Geen aaneenlopende tydgleuf lank genoeg nie",
  "No remaining daylight in range": "Geen oorblywende daglig binne perke nie",
  "No sample": "Geen monster",
  "Estimated tide starts rising": "Geraamde gety begin styg",
  "Estimated tide starts falling": "Geraamde gety begin daal",
  "Wind reaches 35 km/h": "Wind bereik 35 km/h",
  "Swell reaches 2 m": "Deining bereik 2 m",
  "UV index reaches 6": "UV-indeks bereik 6",
  "New City water sample": "Nuwe stadswatermonster",
  "New City coastal notice": "Nuwe kuskennisgewing van die Stad",
  "City sample rating worsens": "Stadsmonstergradering verswak",
  "City sample rating improves": "Stadsmonstergradering verbeter",
  "City notice no longer listed": "Stadskennisgewing nie meer gelys nie",
  "Shark-related City notice": "Stadskennisgewing oor haaie",
  "Opening view": "Beginaansig",
  "Card title": "Kaarttitel",
  "Show wind in knots": "Wys wind in knope",
  "Compact conditions": "Kompakte toestande",
  "Travel allowance for top match (minutes)": "Reistyd vir beste passing (minute)",
  "Favourite beach mini widget": "Minikaart vir gunstelingstrand",
  "Dashboard layout": "Paneeluitleg",
  "Opening activity": "Beginaktiwiteit",
  "Optional local wind speed sensor": "Opsionele plaaslike windsnelheidsensor",
  "Quick comparison preference": "Voorkeur vir vinnige vergelyking",
  "Maximum wind (km/h, default 35)": "Maksimum wind (km/h, verstek 35)",
  "Minimum sea temperature (°C, default 10)": "Minimum seetemperatuur (°C, verstek 10)",
  "First favourite": "Eerste gunsteling",
  "Responsive": "Aanpasbaar",
  "Tablet": "Tablet",
  "Light wind": "Ligte wind",
  "Warm water": "Warm water",
  "Breezy": "Winderig",
  "Today": "Vandag",
  "Activities": "Aktiwiteite",
  "Forecast": "Voorspelling",
  "Planner": "Beplanner",
  "Explore": "Verken",
  "Guide": "Gids",
  "Live": "Regstreeks",
  "Kitesurfing": "Vlieërplankry",
  "Surfing": "Branderplankry",
  "Swimming": "Swem",
  "Stand-up paddling": "Staanroei",
  "Snorkelling": "Snorkel",
  "Fishing": "Visvang",
  "Kayaking": "Kajakvaart",
  "Windsurfing": "Seilplankry",
  "Dog walking": "Hondestap",
  "Family outing": "Gesinsuitstappie",
  "Photography": "Fotografie",
  "Beach running": "Strandhardloop",
  "Whale watching": "Walviskyk",
  "Swell": "Deining",
  "Sunrise": "Sonsopkoms",
  "Sunset": "Sonsondergang",
  "Outside travel time": "Buite reistyd",
  "No available phone": "Geen foon beskikbaar nie",
  "Phone saved": "Foon gestoor",
  "Phone unavailable": "Foon nie beskikbaar nie",
  "Device notification": "Toestelkennisgewing",
  "Unique phone name": "Unieke foonnaam",
  "Unavailable registrations": "Onbeskikbare registrasies",
  "Matching names found. Each code identifies a separate registration. Test one and check the code on your phone before saving.": "Identiese name gevind. Elke kode dui ’n afsonderlike registrasie aan. Toets een en bevestig die kode op jou foon voor jy stoor.",
  "Open the Companion App with this Home Assistant account. Check notification permissions, then refresh this dashboard.": "Maak die Companion App met hierdie Home Assistant-rekening oop. Gaan kennisgewingtoestemmings na en herlaai dié paneel.",
  "Select a phone to continue": "Kies ’n foon om voort te gaan",
  "Sample results": "Monsteruitslae",
  "Sea Rescue": "Seeredding",
  "Confirm clear history": "Bevestig uitvee van geskiedenis",
  "No longer listed": "Nie meer gelys nie",
  "Offshore model": "Aflandige model",
  "dashed shoreline": "gestreepte kuslyn",
  "Last available": "Laas beskikbaar",
  "Cached only": "Slegs gestoorde data",
  "New City notice": "Nuwe stadskennisgewing",
  "Drag to pan. Tap a group to zoom. The selected beach stays visible with layers off. Sampling points can be offshore. Check access locally. Blue Flag includes pilots.": "Sleep om te skuif. Tik op ’n groep om in te zoem. Die gekose strand bly sigbaar al is lae afgeskakel. Monsterpunte kan in die see wees. Bevestig toegang plaaslik. Blouvlag sluit proefgebiede in.",
  "Webcam pins indicate nearby beach areas, not exact camera positions.": "Kameraspelde wys die strandgebied. Kameraposisies is benaderd.",
  "Largest change for the same hour in the next 24 h. Based on the latest comparisons per model. This measures consistency, not accuracy.": "Grootste verandering vir dieselfde uur in die volgende 24 uur volgens die jongste vergelyking per model. Dit meet bestendigheid en gee geen waarborg van akkuraatheid nie.",
  "A dash means incomplete history.": "’n Strepie dui onvolledige geskiedenis aan.",
  "SAST. Submitted means Home Assistant accepted the request. Check your phone for delivery.": "SAST. Ingedien beteken Home Assistant het die versoek aanvaar. Bevestig ontvangs op jou foon.",
  "Off": "Af",
  "Outside roster hours": "Buite diensure",
  "Incomplete forecast": "Onvolledige voorspelling",
  "Thunderstorms forecast": "Donderstorms voorspel",
  "Dog zone or hours unconfirmed": "Hondegebied of tye onbevestig",
  "Coast angle unverified": "Kusrigting onbevestig",
  "Direct onshore wind": "Direkte aanlandige wind",
  "Outside wind sector": "Buite windsektor",
  "Gust above limit": "Rukwind bo perk",
  "Swell outside limits": "Deining buite perke",
  "Swell period too short": "Deiningsperiode te kort",
  "Water below preference": "Water kouer as verkies",
  "Rain above preference": "Reën bo voorkeur",
  "Tide outside preference": "Gety buite voorkeur"
};
