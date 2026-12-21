// Browser-only views over the current HA snapshot. Never fetch a forecast here.
export function coastal(Base,{esc,fmt,icon,sports,compass,date,clock,areas}) {
 const n=Number.isFinite, pad=v=>String(v).padStart(2,"0");
 const hm=m=>pad(Math.floor(m/60))+":"+pad(m%60), minute=t=>+t.slice(11,13)*60 + +t.slice(14,16);
 const time=(t,minutes=0)=>new Date(Date.parse(t.slice(0,16)+"Z")+minutes*60000).toISOString().slice(0,16);
 const duration=m=>m>59?Math.floor(m/60)+"h "+(m%60)+"m":m+" min";
 const button=(a,t,on)=>`<button type="button" class="btn" data-a="${esc(a)}" ${on==null?"":'aria-pressed="'+on+'"'}>${t}</button>`;
 const field=(name,label,val,min,max,step=1,required=true)=>`<label>${label}<input type="number" name="${name}" value="${val??""}" min="${min}" max="${max}" step="${step}" ${required?"required":""}></label>`;
 const select=(name,label,rows,current)=>`<label>${label}<select name="${name}">${Object.entries(rows).map(([k,v])=>`<option value="${esc(k)}" ${String(current)===k?"selected":""}>${esc(v)}</option>`).join("")}</select></label>`;
 const tick=(name,label,checked=false)=>`<label class="check"><input type="checkbox" name="${name}" ${checked?"checked":""}>${label}</label>`;
 const summary=(label,value,sub="")=>`<div class="readout"><small>${label}</small><b>${value}</b>${sub?`<small>${sub}</small>`:""}</div>`;
 const feedback='<output role="status" class="bookStatus"></output>';
 const metrics=[["wind","Wind","wind_speed_10m"," kt",1.852],["gust","Peak gust","wind_gusts_10m"," kt",1.852],["swell","Swell","swell_wave_height"," m",1],["sea","Sea","sea_surface_temperature","°C",1],["air","Air","temperature_2m","°C",1]];
 const titles={session:"Session mode",decisions:"Find a window",house:"Household sensors",groups:"Beach collections",diary:"Beach journal",rules:"Notification rules",family:"Family outing",delta:"Forecast changes"};
 const rowText=w=>hm(w.start)+"–"+hm(w.end);
 const days={today:"Today",tomorrow:"Tomorrow"};
 const hint=(reason,p)=>({
   "Wind outside limits":p.low+"–"+p.high+" kt","Gust above limit":"≤ "+p.gust+" kt",
   "Swell outside limits":p.minWave+"–"+p.maxWave+" m","Water below preference":"≥ "+p.temp+"°C",
   "Rain above preference":"≤ "+p.rain+"%","No continuous window long enough":p.duration+" h",
   "Tide outside preference":p.tide,"Swell period too short":"≥ "+p.period+" s",
   "Offshore wind component":"Check another spot","Direct onshore wind":"Check another spot",
   "Review City notice":"Read the notice before planning","Wind sport area unverified":"Choose a verified spot"
 })[reason]||"";
 return class Coastal extends Base {
    get coastTitles(){return titles;}
    get coastDay(){return this.now.slice(0,10);}
    get beachOptions(){return Object.fromEntries(this.data.selected.map(k=>[k,this.data.sites[k].name]));}
    get myGroups(){return this.book.groups||[];}
    get myRules(){return this.book.watches||[];}
    get myVisits(){return this.book.visits||[];}
    coastDock(){
      return `<div class="coastDock">${[["session","clock","Session"],["decisions","best","Windows"],["family","sun","Family"],["groups","atlas","Collections"],["diary","journal","Journal"],["rules","bell","Rules"]].map(([action,i,label])=>`<button type="button" data-a="dialog:${action}">${icon(i,18)}<span>${label}</span></button>`).join("")}</div>`;
    }
    coastDialog(){
      const render={session:"sessionView",decisions:"decisionView",family:"familyView",rules:"ruleView",groups:"groupView",diary:"diaryView",house:"houseView",delta:"deltaView"}[this.dialog];
      return `<div class="coastBody">${this[render]()}</div>`;
    }
    liveReadings(){
      const now=this.now, day=this.coastDay, m=minute(now), h=Math.floor(m/60);
      const plan=this.personalPlan(this.slug,this.activity,day,day+"T00:00"),r=plan.hours[h],next=plan.hours[h+1];
      const active=plan.windows.find(w=>w.start<=m&&m<w.end);
      const upcoming=plan.windows.filter(w=>w.start>m).sort((a,b)=>a.start-b.start)[0];
      const trend=!next||!n(r.score)||!n(next.score)?"No comparable fit":next.score>r.score?"Improving":next.score<r.score?"Deteriorating":"Steady";
      const dir=r.wind_direction_10m, tide=this.tideReading(now);
      return `<div class="line"><div><div class="tag">${sports[this.activity]} · ${clock(now)} SAST</div><h2>${esc(this.s.name)}</h2></div><small>Hourly model</small></div>
      <div class="sessionDial"><div class="windFace" style="--wind:${n(dir)?dir:0}deg"><b>N</b>${n(dir)?'<i></i>':""}<strong>${compass(dir)}</strong></div><div><small>Wind from · ${fmt(dir,"°",0)}</small><strong>${fmt(r.wind," kt",0)}</strong><span>Gust ${fmt(r.gust," kt",0)} · ${r.shore.label}</span></div></div>
      <div class="sessionPath"><div class="line"><small>Wind · kt</small><small>${clock(now)} SAST</small></div>
        <div>${plan.hours.slice(h,h+6).map(q=>`<span><b>${fmt(q.wind,"",0)}</b><i style="height:${n(q.wind)?4+Math.min(q.wind,50)*.52:0}px"></i><small>${pad(q.h)}h</small></span>`).join("")}</div></div>
      <div class="coastMetrics">${summary("Swell",fmt(r.swell_wave_height," m"),fmt(r.swell_wave_period," s"))}${summary(tide[0],tide[1],tide[2])}
       ${summary("Daylight left",n(plan.set)&&n(plan.rise)?duration(Math.max(0,plan.set-Math.max(m,plan.rise))):"—",n(plan.set)?hm(plan.set)+" SAST":"")}
       ${summary("Next hour",trend,next?fmt(next.wind," kt",0):"")}</div>
       <div class="signalNote"><b>${active?"Window remaining · "+duration(active.end-m):upcoming?"Starts in "+duration(upcoming.start-m):plan.reason||"No match"}</b>
       <small>${esc(plan.notes?.[0]?.title||"Forecast fit only. Check local notices, flags and actual conditions.")}</small></div>`;
    }
    sessionView(){
      return `<div class="liveReadings">${this.liveReadings()}</div><div class="coastActions">${button("dialog:sos",icon("sos")+" SOS")}${button("coastTab:cams",icon("cams")+" Webcams")}${button("dialog:delta","Forecast changes")}</div>`;
    }
    rankDay(offset,period="all",keys=this.data.selected,sport=this.activity){
      const now=this.now,day=time(now,1440*offset).slice(0,10), at=minute(now);
      return keys.map(k=>{
        const ready=period==="now"?now:this.readyAt(k);
        const from=period==="pm"?[ready,day+"T12:00"].sort().at(-1):ready;
        const plan=this.personalPlan(k,sport,day,from);
        const w=plan.windows.find(w=>period!=="now"||w.start<=at);
        return {k,sport,offset,w,reason:plan.reason||"No match now",plan};
      }).sort((a,b)=>(b.w?.score??-1)-(a.w?.score??-1)||(a.w?.start??0)-(b.w?.start??0));
    }
    windowRow({k,sport,offset,w,reason},label=""){
      const p=this.ruleFor(k,sport), explanation=hint(reason,p.profile);
      const context=w?.rows?.length?`<small>${duration(w.end-w.start)} · ${fmt(Math.min(...w.rows.map(r=>r.wind)),"",0)}–${fmt(Math.max(...w.rows.map(r=>r.wind))," kt",0)} · Gust ${fmt(Math.max(...w.rows.map(r=>r.gust))," kt",0)}</small>`:"";
      const depart=w?time(time(this.now,1440*offset).slice(0,10)+"T"+hm(w.start),-p.travel):null;
      return `<button class="coastRow" data-a="inspectSpot:${k}:${sport}:${offset}:${w?.start??-1}"><span>${label?`<small>${label}</small>`:""}<b>${esc(this.data.sites[k].name)}</b>
      <small>${w?rowText(w)+(p.travel&&depart>this.now?" · Leave "+date(depart)+" "+clock(depart):""):esc(reason)+(explanation?" · "+esc(explanation):"")}</small>${context}</span><strong>${w?w.score+"/100":"—"}</strong>${icon("arrow",15)}</button>`;
    }
    decisionView(){
      const group=this.myGroups.find(g=>g.id===this.groupFilter);
      const keys=group?group.sites.filter(k=>this.data.selected.includes(k)):this.data.selected;
      const filters=this.myGroups.length?`<div class="studioBar">${button("chooseGroup","All favourites",!group)}${this.myGroups.map(g=>button("chooseGroup:"+g.id,esc(g.name),group===g)).join("")}</div>`:"";
      return `<div class="tag">${sports[this.activity]} · SAST</div>${filters}
      <small>Right now assumes you are on site. Later matches include travel. Scores measure personal fit only.</small>
      ${[["Right now",0,"now"],["This afternoon",0,"pm"],["Tomorrow",1,"all"]].map(([label,offset,period])=>{
        const rows=this.rankDay(offset,period,keys), matches=rows.filter(r=>r.w);
        return `<section class="coastBlock"><h3>${label}</h3>${matches.length?this.windowRow(matches[0],"Top pick"):"<b>No matching window</b>"}${matches[1]?this.windowRow(matches[1],"Alternative"):""}
        <details><summary>All beaches · ${rows.length}</summary>${rows.map(r=>this.windowRow(r)).join("")}</details></section>`;
      }).join("")}${button("dialog:delta","Forecast changes")}`;
    }
    frameStats(k,day,start,end,prior=false){
      const stats={};
      for(const [id,,field,,scale] of metrics){
        const vals=[];
        for(let h=Math.floor(start/60);h<Math.ceil(end/60);h++){
          const stamp=day+"T"+hm(h*60),d=this.data;
          const val=d.air?.[k]?.hours?.[stamp]?.[field]??d.marine?.[k]?.hours?.[stamp]?.[field];
          const change=prior?d.revisions?.[k]?.[stamp]?.[field]:0;
          if(!n(val)||!n(change)){vals.length=0;break;}
          vals.push((val-change)/scale);
        }
        if(vals.length)stats[id]=id==="gust"?Math.max(...vals):vals.reduce((a,b)=>a+b,0)/vals.length;
      }
      return stats;
    }
    deltaRows(before,latest,label="Previous"){
      return `<div class="deltaGrid"><small>Metric</small><small>${label}</small><small>Latest</small><small>Change</small>
        ${metrics.map(([id,title,,unit])=>{
          const a=before?.[id],b=latest?.[id],diff=n(a)&&n(b)?Math.round((b-a)*10)/10:null;
          return `<span>${title}</span><span>${fmt(a,unit)}</span><b>${fmt(b,unit)}</b><span>${diff>0?"+":""}${fmt(diff,"")}</span>`;
        }).join("")}</div>`;
    }
    // Rebuild only the matched model fields. All other inputs (including
    // notices and preferences) stay fixed so a change of profile cannot look
    // like a change of forecast.
    intervalFit(day,m,before){
      const d=this.data,k=this.slug,rule=this.ruleFor(k),end=m+60*rule.profile.duration;
      if(end>1440||!d.air?.[k]||!d.marine?.[k])return "—";
      const snapshot={...d};
      if(before){
        for(const src of ["air","marine"]){
          const grid=d[src][k],hours={...grid.hours};
          for(let h=m;h<=end;h+=60){
            const stamp=time(day+"T00:00",h),changes=d.revisions?.[k]?.[stamp];
            if(h<end&&(!n(changes?.wind_speed_10m)||!n(changes?.sea_surface_temperature)))return "—";
            const row={};
            for(const [field,value] of Object.entries(hours[stamp]||{})){
              if(n(value)&&n(changes?.[field]))row[field]=value-changes[field];
            }
            hours[stamp]=row;
          }
          snapshot[src]={[k]:{...grid,hours}};
        }
      }
      const plan=this.computePlan(rule,k,day,day+"T"+hm(m),snapshot);
      const w=plan.windows.find(w=>w.start===m&&w.end>=end);
      if(!w)return plan.reason==="Incomplete forecast"||plan.reason==="Forecast unavailable"?"—":"No fit";
      const scores=w.rows.filter(r=>r.start<end).map(r=>r.score);
      return Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)+"/100";
    }
    comparisonStatus(old,latest){
      const missing=[];
      // Use the last successful refresh plus the configured interval as an
      // estimate. The coordinator alone decides when to make another request.
      for(const [source,label,keys] of [["air","Weather",["air","wind","gust"]],["marine","Marine",["sea","swell"]]]){
        if(keys.every(k=>n(old[k])))continue;
        const h=this.data.health?.[source]||{};
        const next=Date.parse(h.last)+h.minutes*60000;
        let status="After the next successful refresh";
        if(!this.data[source]?.[this.slug]||h.stale||h.error)status="Waiting for the feed to recover";
        else if(!keys.every(k=>n(latest[k])))status="Incomplete forecast for these hours";
        else if(n(next)&&h.minutes>0){
          const at=new Date(next+7200000).toISOString().slice(0,16);
          if(at>this.now)status="Next refresh · ≈ "+date(at)+" "+clock(at)+" SAST";
        }
        missing.push(`<div><b>${label}</b><small>${status}</small></div>`);
      }
      if(!missing.length)return "";
      return `<div class="forecastWait" role="status">
        <b>${!Object.keys(latest).length?"Forecast unavailable":Object.keys(old).length?"Partial comparison":"Waiting for a second forecast"}</b>
        <small>Comparisons need two forecasts for the same hours and location. After a restart, each feed builds history on its own schedule.</small>
        ${missing.join("")}</div>`;
    }
    deltaView(){
      const offset=Math.min(this.deltaOffset||0,24-this.ruleFor(this.slug).profile.duration),t=time(this.now.slice(0,13)+":00",offset*60),day=t.slice(0,10),m=minute(t);
      const hours=this.ruleFor(this.slug).profile.duration,end=m+60*hours;
      const old=this.frameStats(this.slug,day,m,Math.min(end,1440),true),latest=this.frameStats(this.slug,day,m,Math.min(end,1440));
      const first=this.intervalFit(day,m,true),last=this.intervalFit(day,m,false);
      const comparison=Object.keys(old).length?this.deltaRows(old,latest):
        `<div class="coastMetrics">${metrics.map(([key,label,,unit])=>summary(label,fmt(latest[key],unit))).join("")}</div>`;
      return `<div class="tag">${esc(this.s.name)} · ${date(t)} · ${clock(t)} SAST</div>
        <div class="studioBar">${[...new Set([0,1,3,6,12,18,24-hours])].filter(x=>x<=24-hours).map(x=>button("deltaAt:"+x,x?"+"+x+" h":"Now",x===offset)).join("")}</div>
        ${end>1440?"<p>No matching window</p>":`<div class="signalNote"><small>${sports[this.activity]} · ${rowText({start:m,end})} SAST</small>
        <b>${first==="—"?"Latest · "+last:first+" → "+last}</b></div>${this.comparisonStatus(old,latest)}${comparison}`}
        <small>Same interval and profile. Dashes indicate missing data or no earlier forecast. Gusts are peaks. Other values are averages.</small>`;
    }
    familyView(){
      return `<form class="familyForm">
        <div class="bookFields">${select("day","Day",days,"today")}${field("low","Minimum air °C",18,-10,48)}${field("high","Maximum air °C",32,0,55)}${field("wind","Wind ceiling · kt",12,1,60)}${field("sea","Minimum sea °C",15,0,35)}${field("duration","Hours together",2,1,8)}</div>
        <div class="bookFields">${tick("wc","Toilets",true)}${tick("park","Parking")}${tick("chair","Beach wheelchair")}${tick("roster","Published guard hours")}${tick("sample","Green City sample")}</div>
        ${button("familyCheck","Find family windows")}<p>Listed facilities and historical samples only. Check actual staffing, local notices and flags.</p></form>
        <div class="familyResults" aria-live="polite"></div>`;
    }
    familyCheck(){
      const f=this.el.querySelector(".familyForm");if(!f.reportValidity())return;
      const form=new FormData(f), offset=+(form.get("day")==="tomorrow"),val=k=>+form.get(k);
      if(val("low")>val("high")){
        this.el.querySelector(".familyResults").textContent="Minimum air must be below maximum";
        this.localise();return;
      }
      const day=time(this.now,offset*1440).slice(0,10);
      const results=this.data.selected.map(k=>{
        const q=this.data.quality?.[k];
        const rule=this.ruleFor(k,"family");
        rule.wc ||= form.has("wc");
        rule.chair ||= form.has("chair");
        rule.family_limits={low:val("low"),high:val("high"),sea:val("sea"),park:form.has("park"),sample:form.has("sample"),roster:form.has("roster")};
        rule.profile.duration=val("duration");
        rule.profile.high=Math.min(rule.profile.high,val("wind"));
        const p=this.computePlan(rule,k,day,this.readyAt(k));
        // Rank qualifying prefixes as well as full runs. A cooler or calmer
        // morning can be a better fit than the entire remaining day.
        let best=null;
        for(const w of p.windows){
          let sum=0;
          for(const [i,r] of w.rows.entries()){
            sum+=r.score;
            if(r.end-w.start<rule.profile.duration*60)continue;
            const score=Math.round(sum/(i+1));
            if(!best||score>best.score)best={start:w.start,end:r.end,score};
          }
        }
        return {k,sport:"family",offset,w:best,reason:p.reason||"Outside family limits",q,day,rule};
      }).sort((a,b)=>(b.w?.score||0)-(a.w?.score||0));
      this.familyPicks=new Map(results.map(r=>[r.k,r]));
      this.el.querySelector(".familyResults").innerHTML=results.map(x=>this.windowRow(x)+`<small>${x.q?esc(x.q.flag)+" · "+date(x.q.date):"No City sample"} · ${esc(this.data.sites[x.k].roster||((areas[x.k]?.guard&&!areas[x.k]?.patrol)?"Seasonal roster":"Check staffing"))}</small>`).join("");
      this.localise();
    }
    get selectedFamily(){
      return this.selectedWindow?.rule.family_limits?this.selectedWindow:null;
    }
    get selectedWindow(){
      const pick=this.sessionSelection;
      return pick && pick.k===this.slug && this.activity===pick.sport ? pick : null;
    }
    activityPlan(){
      const pick=this.selectedWindow;
      const ready=pick?.suggested?this.readyAt(this.slug,this.prepMinutes):this.tripStart;
      const now=ready>this.now?ready:this.now;
      if(!pick)return this.plan(this.slug,this.sessionIndex,now);
      // Revalidate against the current snapshot and never substitute a
      // different window when the chosen interval no longer qualifies.
      const {day,rule,k,w}=pick;
      const plan=this.computePlan(rule,k,day,now);
      if(!w)return {...plan,best:null,windows:[],reason:plan.reason||pick.reason};
      const start=Math.max(w.start,day===now.slice(0,10)?minute(now):0);
      const match=plan.windows.find(v=>v.start<=start && v.end>=w.end);
      if(!match || w.end-start<rule.profile.duration*60){
        return {...plan,windows:[],best:null,reason:plan.reason||(pick.suggested?"The suggested time has changed. Check your picks again.":"The family window has changed. Search again.")};
      }
      const rows=match.rows.filter(r=>r.start<w.end&&r.end>start);
      const best={start,end:w.end,rows,score:Math.round(rows.reduce((s,r)=>s+r.score,0)/rows.length)};
      return {...plan,best,windows:[best]};
    }
    houseView(){
      return `<p>Only include profiles and trips with household sharing enabled. Other Home Assistant users can see the recommended beach, window, departure, minutes remaining, trip changes and readiness. Journal entries and phones stay private.</p>
        <p>The optional household calendar shares times, activity and beach for trips with household automations enabled. Everyone with calendar access can see those details.</p>
        ${button("publishCalendar",this.book.publish_calendar?"Disable trip calendar":"Share trips with calendar",!!this.book.publish_calendar)}
        ${button("publishPlan",this.book.publish_plan?"Disable household sensors":"Enable household sensors",!!this.book.publish_plan)}${feedback}`;
    }
    ruleView(){
      const d=this.data,phone=d.phone&&d.phones?.[d.phone],p=this.ruleFor(this.slug).profile;
      return `<div class="studioBar">${button("dialog:bell","Phone alerts")}${button("dialog:house","Household sensors")}</div>
      ${this.myRules.map(r=>`<section class="coastBlock"><b>${esc(d.sites[r.site]?.name)} · ${sports[r.rule.sport]} · ${days[r.when]}</b>
        <p>${r.rule.profile.low}–${r.rule.profile.high} kt · Gust ≤ ${r.rule.profile.gust} kt · ${r.rule.profile.duration} h</p>
        <small>${esc(r.status||"Awaiting check")} · ${r.cooldown} h${r.sent?" · "+new Date((r.sent+7200)*1000).toISOString().slice(0,16).replace("T"," ")+" SAST":""}</small>
        <div class="studioBar">${button("pauseRule:"+r.id+":1","Pause 1 h")}${button("pauseRule:"+r.id+":24","Pause 24 h")}${button("pauseRule:"+r.id+":0","Resume")}${button("watch_remove:"+r.id,"Remove")}</div></section>`).join("")}
        <form class="watchForm"><h3>New rule</h3><div class="bookFields">
        ${select("site","Beach",this.beachOptions,this.slug)}${select("sport","Activity",sports,this.activity)}${select("when","Day",days,"tomorrow")}
        ${field("low","Minimum kt",p.low,0,60)}${field("high","Maximum kt",p.high,1,70)}${field("gust","Gust limit kt",p.gust,1,90)}
        ${field("duration","Minimum hours",p.duration,1,10)}${select("cooldown","Cooldown",{1:"1 h",3:"3 h",6:"6 h",12:"12 h",24:"24 h"},6)}</div>
        <p>Repeats daily with the chosen activity limits and travel time. Quiet hours apply. Matching rules are grouped per beach.</p>
        ${phone?`<small>Saved phone · ${esc(d.phone_details?.[d.phone]?.code||phone)}</small>`:"<small>Save a phone in Phone alerts first.</small>"}
        <div class="coastActions">${button("previewRule","Preview")}${phone?button("saveRule","Save rule"):""}</div>${feedback}</form>${this.journal()}`;
    }
    checkRule(save){
      const form=this.el.querySelector(".watchForm");if(!form.reportValidity())return;
      const f=new FormData(form),site=f.get("site"),sport=f.get("sport"),when=f.get("when");
      const rule=this.ruleFor(site,sport),p=rule.profile,out=form.querySelector("output");
      for(const key of ["low","high","gust","duration"])p[key]=+f.get(key);
      if(p.low>p.high||p.high>p.gust||p.duration>p.end-p.start){out.textContent="Check wind limits and duration";return;}
      if(save)return this.editBook({op:"watch",site,when,rule,cooldown:+f.get("cooldown"),route:this.data.phone},"dialog:rules");
      const plan=this.computePlan(rule,site,time(this.now,when==="today"?0:1440).slice(0,10),this.readyAt(site));
      out.textContent=plan.best?rowText(plan.best)+" SAST · "+plan.best.score+"/100":(plan.reason||"No match")+" "+hint(plan.reason,p);
      this.localise();
    }
    groupView(){
      const g=this.myGroups.find(x=>x.id===this.groupId),names=this.beachOptions;
      const order=[...new Set([...(g?.sites||[]),...Object.keys(names)])].filter(k=>names[k]);
      return `<div class="studioBar">${button("editGroup","New collection",!g)}${this.myGroups.map(r=>button("editGroup:"+r.id,esc(r.name),g===r)).join("")}</div>
        <form class="groupForm"><label>Name<input name="title" maxlength="36" required value="${esc(g?.name||"")}"></label><p>Drag to reorder or use the arrows.</p>
        <div class="sortGroup">${order.map(k=>`<div class="orderSite" draggable="true" data-site="${k}"><label class="check"><input type="checkbox" name="sites" value="${k}" ${(g?g.sites.includes(k):k===this.slug)?"checked":""}>${esc(names[k])}</label>
        <button type="button" data-a="raise:${k}" aria-label="Move up">↑</button><button type="button" data-a="lower:${k}" aria-label="Move down">↓</button></div>`).join("")}</div>
        <div class="coastActions">${button("saveGroup","Save collection")}${g?button("forget_group:"+g.id,"Remove"):""}${button("seeGroup:"+(g?.id||""),"Find a window")}</div>${feedback}</form>`;
    }
    diaryView(){
      const visits=this.myVisits,stats=new Map();
      for(const v of visits){
        const key=v.at.slice(0,7)+" · "+sports[v.sport],bySite=stats.get(key)||{};
        const s=bySite[v.site]??={total:0,count:0};s.total+=v.rating;s.count++;stats.set(key,bySite);
      }
      const name=k=>esc(this.data.sites[k]?.name||k);
      return `<form class="diaryForm"><small>Private · SAST · ${visits.length}/250</small>
        <div class="bookFields">${select("site","Beach",this.beachOptions,this.slug)}${select("sport","Activity",sports,this.activity)}
        <label>Visit<input type="datetime-local" name="at" value="${this.now}" required max="${this.now}"></label>
        ${select("rating","Rating",Object.fromEntries([5,4,3,2,1].map(i=>[i,"★".repeat(i)])),5)}
        ${field("wind","Observed wind · kt","",0,150,0.1,false)}${field("sea","Observed sea °C","",-5,45,0.1,false)}</div>
        <label>Equipment<input name="gear" maxlength="120"></label><label>Notes<input name="notes" maxlength="360"></label>
        ${button("saveVisit","Log visit")}${feedback}</form>
        ${visits.length?"<h3>Top beaches by month</h3>":""}
        ${Array.from(stats).sort(([a],[b])=>b.localeCompare(a)).map(([k,sites])=>{
          const [site,r]=Object.entries(sites).sort(([,a],[,b])=>b.total/b.count-a.total/a.count)[0];
          return `<div class="signalNote"><small>${k}</small><b>${name(site)} · ${(r.total/r.count).toFixed(1)} ★ (${r.count})</b></div>`;
        }).join("")}
        ${visits.map(v=>`<details class="coastBlock"><summary>${name(v.site)} · ${date(v.at)} · ${v.rating} ★</summary><b>${sports[v.sport]} · ${clock(v.at)} SAST</b>
          <p class="privateText">${esc(v.gear)} ${esc(v.notes)}</p><small>Observed / model</small>
          <p>${fmt(v.wind," kt")} / ${fmt(v.model?.wind," kt")}　${fmt(v.sea,"°C")} / ${fmt(v.model?.sea,"°C")}</p>
          ${button("forget_visit:"+v.id,"Remove")}</details>`).join("")}`;
    }
    leadSelect(value=30){
      return select("lead","Reminder lead",Object.fromEntries([5,10,15,30,45,60,90,120].map(m=>[m,m+" min"])),value);
    }
    tripCheck(t){
      const done=(t.pack||[]).filter(r=>r.done).length,len=t.pack?.length||0;
      const alternatives=this.computePlan(t,t.site,t.day,time(this.now,t.travel)).windows.filter(w=>w.start!==t.start||w.end!==t.end);
      return `<div class="signalNote"><b>${t.score==null?"Forecast unavailable":t.score<0?"Review trip":"Fit · "+t.score+"/100"} · ${done}/${len} packed</b>
        ${len?`<progress max="${len}" value="${done}"></progress>`:""}</div>
        <details class="coastBlock"><summary>Forecast changes</summary>${t.score==null?"<p>Forecast unavailable</p>":this.deltaRows(t.original,t.latest,"Booking")}${t.previous&&t.score!=null?this.deltaRows(t.previous,t.latest):""}
        ${alternatives.length?"<h4>Other windows</h4>":""}${alternatives.slice(0,3).map(w=>button("moveSlot:"+t.id+":"+w.start+":"+w.end,rowText(w)+" · "+w.score)).join("")}</details>`;
    }
    packFor(id,rows){
      const gear={kite:"Kite, harness",surf:"Board, leash",swim:"Goggles, towel",family:"Shade, towels",photo:"Camera, tripod, spare battery",snorkel:"Mask, fins, snorkel",sup:"Board, paddle, flotation aid",kayak:"Paddle, flotation aid, dry bag",sail:"Board, rig, harness",dog:"Lead, bowl, waste bags",fish:"Rod, tackle, permit",run:"Running shoes, cap",whale:"Binoculars, camera"};
      const items=["Water","Sunscreen",...gear[id].split(", ")];
      if(["kite","surf","swim","sup","snorkel","kayak","sail"].includes(id)&&rows.some(r=>n(r.sea_surface_temperature)&&r.sea_surface_temperature<18))items.push("Wetsuit");
      if(rows.some(r=>r.gust>18||(n(r.temperature_2m)&&r.temperature_2m<16)))items.push("Windbreaker");
      if(rows.some(r=>r.precipitation_probability>=40||r.precipitation>0))items.push("Rain jacket");
      if(rows.some(r=>r.uv_index>=6))items.push("Sun hat");
      return items;
    }
    suggestGear(){
      const form=this.el.querySelector(".bookForm"),f=new FormData(form);
      const start=minute(this.coastDay+"T"+f.get("start")),end=minute(this.coastDay+"T"+f.get("end"));
      const rows=(this.booking.window?.rows||[]).filter(r=>r.start<end&&r.end>start);
      const items=[form.elements.equipment.value,...this.packFor(this.activity,rows)];
      const af={Water:"Water",Sunscreen:"Sonskerm",Kite:"Vlieër",harness:"Harnas",Board:"Plank",leash:"Lyn",Goggles:"Swembril",Shade:"Skadu",towels:"Handdoeke",Camera:"Kamera",Mask:"Masker",fins:"Paddavoete",Wetsuit:"Duikpak",Windbreaker:"Windjakker"};
      const extras=items.slice(1).filter(Boolean).join(", ").split(", ").map(s=>this.book.language==="af"&&Object.hasOwn(af,s)?af[s]:s);
      form.elements.equipment.value=[...new Set([...items[0].split(",").map(s=>s.trim()),...extras].filter(Boolean))].join(", ").slice(0,240);
    }
    kiteGraph(plan,rows,gear){
      const p=this.ruleFor(this.slug).profile,ceil=Math.max(10,p.gust,...gear.map(g=>g.max),...rows.map(r=>r.gust||0),...rows.map(r=>r.wind||0));
      const x=i=>14+452*i/Math.max(1,rows.length-1),y=v=>112-v*100/ceil;
      const path=key=>rows.map((r,i)=>n(r[key])?(n(rows[i-1]?.[key])?"L":"M")+x(i)+" "+y(r[key]):"").join(" ");
      const w=[...plan.windows].sort((a,b)=>a.start-b.start)[0],mins=w?this.daysFromNow(plan.day)*1440+w.start-minute(this.now):null;
      const current=rows.find(r=>r.h===+this.now.slice(11,13))||rows[0];
      return `<div class="windGlass"><div class="line"><b>${w?mins>0?"Starts in "+duration(mins):"Matching now":"No match"}</b><small>${current.shore.label} · ${compass(current.wind_direction_10m)}</small></div>
        <svg viewBox="0 0 480 140" role="img" aria-label="Sustained wind and gusts in knots">
        <rect x="10" width="460" y="${y(p.high)}" height="${y(p.low)-y(p.high)}" rx="5" fill="currentColor" opacity=".10"/>
        ${[0,ceil/2,ceil].map(v=>`<path d="M10 ${y(v)}h460" stroke="currentColor" opacity=".2" stroke-dasharray="3 5"/>`).join("")}
        <path d="${path("gust")}" fill="none" stroke="#e99d38" stroke-width="2.5" stroke-dasharray="4 3"/>
        <path d="${path("wind")}" fill="none" stroke="var(--teal)" stroke-width="3"/>
        ${rows.map((r,i)=>`${n(r.wind)?`<circle cx="${x(i)}" cy="${y(r.wind)}" r="${gear.some(g=>g.min<=r.wind&&g.max>=r.wind)?5:2}" fill="var(--teal)"/>`:""}${i%3===0?`<text x="${x(i)}" y="135" text-anchor="middle" fill="currentColor" font-size="14">${pad(r.h)}h</text>`:""}`).join("")}</svg>
        <small>${p.low}–${p.high} kt · Large dots match saved equipment</small></div>`;
    }
    mapTrack(){
      if(this.mapMode==="quality")return "";
      const offset=this.mapOffset||0,t=this.mapTime;
      const field=({swell:"swell_wave_height",tide:"sea_level_height_msl",water:"sea_surface_temperature",uv:"uv_index"})[this.mapMode]||"wind_speed_10m";
      const values=Array.from({length:49},(_,i)=>{const h=time(t,60*(i-offset));return this.air?.hours?.[h]?.[field]??this.marine?.hours?.[h]?.[field];});
      const nums=values.filter(n),lo=Math.min(...nums),range=Math.max(...nums)-lo||1;
      return `<div class="coastTrack"><small>${esc(this.s.name)} · ${({swell:"Swell",tide:"Tide",water:"Sea °C",uv:"UV"})[this.mapMode]||"Wind"}</small>
        <div>${values.map((v,i)=>`<i class="${i===offset?"cursor":""}" style="height:${n(v)?12+88*(v-lo)/range:3}%"></i>`).join("")}</div></div>`;
    }
    bindCoastal(){
      this.el.addEventListener("input",e=>{
        if(e.target.closest(".familyForm")){
          this.familyPicks=null;
          this.el.querySelector(".familyResults").replaceChildren();
        }
      });
      this.el.addEventListener("change",e=>{
        const f=e.target.closest(".watchForm");if(!f)return;
        f.querySelector("output").textContent="";
        if(!["sport","site"].includes(e.target.name))return;
        const p=this.ruleFor(f.elements.site.value,f.elements.sport.value).profile;
        for(const key of ["low","high","gust","duration"])f.elements[key].value=p[key];
      });
      this.el.addEventListener("dragstart",e=>{
        const row=e.target.closest(".orderSite");
        if(row){this.dragRow=row;e.dataTransfer.setData("text/plain",row.dataset.site);}
      });
      this.el.addEventListener("dragend",()=>this.dragRow=null);
      this.el.addEventListener("dragover",e=>{
        const row=e.target.closest(".orderSite"),from=this.dragRow;
        if(!row||!from||row.parentNode!==from.parentNode)return;
        e.preventDefault();
        if(row!==from)row.compareDocumentPosition(from)&4?row.before(from):row.after(from);
      });
    }
    demoExtras(book,e){
      const {op,id,site}=e,uid=String(Date.now());
      if(["publish_plan","publish_calendar"].includes(op))book[op]=e.enabled;
      if(op==="visit")(book.visits??=[]).unshift({...e,id:uid,model:e.at.slice(0,10)===this.coastDay?this.frameStats(site,this.coastDay,minute(e.at),minute(e.at)+1):{}});
      if(op==="collection"){
        if(!e.sites.length||!e.name)throw Error("Choose a name and beaches");
        book.groups=[...(book.groups||[]).filter(r=>r.id!==id),{...e,id:id||uid}];
        this.groupId=id||uid;
      }
      if(op==="watch")(book.watches??=[]).push({...e,id:uid,status:"Preview only"});
      if(op==="watch_pause")book.watches.find(r=>r.id===id).status=e.hours?"Paused":"Preview only";
      const key={forget_group:"groups",forget_visit:"visits",watch_remove:"watches"}[op];
      if(key)book[key]=book[key].filter(r=>r.id!==id);
    }
    tidePin(k,t){
      const v=s=>this.data.marine?.[k]?.hours?.[s]?.sea_level_height_msl;
      const a=v(t),b=v(time(t,60));
      return {value:!n(a)||!n(b)?"—":a<b?"↑ Rising":a>b?"↓ Falling":"→ Level",angle:null,color:a<b?"#72edce":"#88c8ff"};
    }
    coastClick(a){
      const [cmd,id,arg,x,y]=a.split(":");
      switch(cmd){
        case "allDay":this.sessionSelection=null;this.chosenHour=null;this.tripStart=null;break;
        case "inspectSpot":{
          const pick=this.dialog==="family"?this.familyPicks?.get(id):null;
          this.dialog=null;
          if(+y>=0){
            this.click("goPlan:"+id+":"+arg+":"+(pick?this.daysFromNow(pick.day):x)+":"+Math.floor(+y/60)+(pick?":familyPick":""));
            return true;
          }
          this.sessionSelection=pick;
          this.chosenHour=null;this.activeSport=arg;this.slug=id;this.outing=+x;this.tripStart=null;this.tab="activities";break;
        }
        case "coastTab":this.dialog=null;this.click("tab:"+id);return true;
        case "chooseGroup":this.groupFilter=id;break;
        case "seeGroup":this.groupFilter=id;this.dialog="decisions";break;
        case "deltaAt":this.deltaOffset=+id;break;
        case "familyCheck":this.familyCheck();return true;
        case "editGroup":this.groupId=id;break;
        case "raise":case "lower":{
          const row=this.el.querySelector(`.orderSite[data-site="${id}"]`);
          if(cmd==="raise")row.previousElementSibling?.before(row);else row.nextElementSibling?.after(row);
          row.querySelector(`[data-a="${a}"]`).focus();return true;
        }
        case "saveGroup":{
          const form=this.el.querySelector(".groupForm");if(!form.reportValidity())return true;
          const f=new FormData(form),name=f.get("title").trim(),sites=f.getAll("sites");
          if(!sites.length||!name){form.querySelector("output").textContent="Choose a name and beaches";this.localise();return true;}
          this.editBook({op:"collection",id:this.myGroups.find(g=>g.id===this.groupId)?.id||null,name,sites},"dialog:groups");return true;
        }
        case "saveVisit":{
          const form=this.el.querySelector(".diaryForm");if(!form.reportValidity())return true;
          const f=Object.fromEntries(new FormData(form));
          this.editBook({...f,op:"visit",rating:+f.rating,wind:f.wind?+f.wind:null,sea:f.sea?+f.sea:null},"dialog:diary");return true;
        }
        case "forget_group":case "forget_visit":case "watch_remove":
          if(window.confirm(this.book.language==="af"?"Verwyder hierdie item?":"Remove this item?"))this.editBook({op:cmd,id},"dialog:"+this.dialog);return true;
        case "previewRule":case "saveRule":this.checkRule(cmd==="saveRule");return true;
        case "pauseRule":this.editBook({op:"watch_pause",id,hours:+arg},"dialog:rules");return true;
        case "publishCalendar":this.editBook({op:"publish_calendar",enabled:!this.book.publish_calendar},"dialog:house");return true;
        case "publishPlan":this.editBook({op:"publish_plan",enabled:!this.book.publish_plan},"dialog:house");return true;
        case "suggestGear":this.suggestGear();return true;
        case "moveSlot":this.click("editTrip:"+id);this.click("fillSlot:"+arg+":"+x);return true;
        default:return false;
      }
      this.draw();return true;
    }
  };
}
