// Open-water bounds on a 90 x 90 artwork grid, followed by the strand anchor.
// The last two vertical coordinates count from the centre of the panorama.
const beachZones={
  "atlantic":[0,63,12,45,63],
  "bakoven-beach":[23,67,15,40,75],
  "barley-bay":[0,55,12,45,75],
  "beta-beach":[0,36,14,42,63],
  "big-bay":[0,75,12,44,75],
  "boulders-beach":[0,65,15,45,70],
  "camps-bay-central":[0,62,12,45,75],
  "clifton-fourth-beach":[0,54,17,43,75],
  "clifton-second-beach":[0,57,19,45,75],
  "clovelly-beach":[0,58,12,45,75],
  "cosy-bay":[0,30,15,38,72],
  "dangers-beach":[0,40,12,45,65],
  "durban":[0,59,12,45,73],
  "eastern":[0,51,12,45,63],
  "false-bay":[0,50,12,45,75],
  "fish-hoek-beach":[0,62,12,45,75],
  "fishermans-beach":[0,50,12,45,56],
  "garden":[0,60,12,45,64],
  "glen-beach":[0,78,12,45,75],
  "glencairn-beach":[0,72,19,45,71],
  "gordons-bay-bikini-beach":[0,72,14,45,75],
  "gordons-bay-east-beach":[0,67,12,45,75],
  "gr-brenton":[0,62,12,45,74],
  "gr-buffalo":[0,61,12,45,74],
  "gr-central":[0,79,14,45,75],
  "gr-dana":[0,58,12,45,65],
  "gr-diaz":[0,54,12,45,65],
  "gr-hartenbos":[0,48,12,45,65],
  "gr-herolds":[0,69,12,40,74],
  "gr-keurbooms":[0,60,12,45,64],
  "gr-kleinkrantz":[0,61,12,45,75],
  "gr-knysna":[0,90,13,45,65],
  "gr-lookout":[0,57,12,45,75],
  "gr-myoli":[0,60,12,45,63],
  "gr-robberg":[0,79,12,45,75],
  "gr-santos":[0,68,12,45,75],
  "gr-stilbaai":[0,53,12,39,53],
  "gr-valley":[0,72,12,45,71],
  "gr-victoria":[0,81,12,45,75],
  "gr-wilderness":[0,53,12,45,65],
  "gr-witsand":[0,70,12,37,61],
  "kalk-bay-harbour-beach":[0,41,19,44,65],
  "kogel-bay-beach":[0,63,12,45,66],
  "kzn-ansteys":[0,63,17,45,75],
  "kzn-bronze":[0,64,23,45,72],
  "kzn-edward":[0,52,12,45,65],
  "kzn-glenmore":[0,68,17,45,75],
  "kzn-margate":[0,57,15,42,75],
  "kzn-new":[0,72,12,45,75],
  "kzn-north":[0,72,14,45,75],
  "kzn-pennington":[0,52,12,45,75],
  "kzn-ramsgate":[0,55,14,45,65],
  "kzn-salt-rock":[0,32,16,43,75],
  "kzn-scottburgh":[0,72,16,45,75],
  "kzn-south":[0,70,12,45,75],
  "kzn-st-michaels":[0,61,12,45,75],
  "kzn-suncoast":[0,70,23,45,75],
  "kzn-thompson":[0,40,12,45,73],
  "kzn-toti":[0,71,12,45,75],
  "kzn-trafalgar":[0,55,14,45,75],
  "kzn-umdloti":[0,64,12,45,75],
  "kzn-umhlanga":[0,49,14,45,65],
  "kzn-umtentweni":[0,54,16,45,74],
  "kzn-ushaka":[0,79,15,45,75],
  "kzn-uvongo":[0,69,19,45,75],
  "kzn-warner":[0,72,15,45,75],
  "kzn-willard":[0,58,14,45,65],
  "kzn-zinkwazi":[0,58,12,45,75],
  "lagoon-beach":[0,80,12,45,53],
  "llandudno":[0,69,19,45,75],
  "long-beach-kommetjie":[0,85,12,45,65],
  "macassar-beach":[0,54,12,45,71],
  "maidens-cove-north-sandy-cove":[0,55,18,45,75],
  "melkbosstrand":[0,73,13,45,65],
  "mnandi-beach":[0,44,12,45,57],
  "monwabisi-beach":[0,44,12,45,75],
  "mouille-point-beach":[0,60,12,45,65],
  "muizenberg-surfers-corner":[0,55,12,45,75],
  "noordhoek-beach-hoek":[0,62,12,45,72],
  "oudekraal":[0,56,14,39,71],
  "overberg":[0,48,12,45,62],
  "rocklands-beach":[0,54,12,45,67],
  "scarborough-beach":[0,53,12,45,71],
  "seaforth-beach":[0,51,21,45,65],
  "silwerstroomstrand":[0,45,12,45,66],
  "simons-town-long-beach":[0,83,12,45,65],
  "small-bay":[0,54,12,45,67],
  "strand-lifesaving-club":[0,62,12,45,75],
  "strandfontein-beach":[0,49,12,45,71],
  "subtropical":[0,65,12,45,67],
  "tableview":[0,63,14,45,62],
  "three-anchor-bay-beach":[0,48,12,41,75],
  "west":[0,57,12,45,75],
  "windmill-beach":[22,57,12,40,73],
  "za-alkantstrand":[0,61,12,45,64],
  "za-arniston":[0,58,17,45,75],
  "za-arthur":[0,65,12,45,70],
  "za-bettys":[0,80,19,45,65],
  "za-cintsa":[0,79,12,45,75],
  "za-coffee":[0,58,12,45,65],
  "za-dolphin":[0,74,12,45,65],
  "za-elands":[0,82,12,45,75],
  "za-francis":[0,64,12,45,65],
  "za-geo-1001518":[0,67,12,45,66],
  "za-geo-1004217":[0,54,12,27,75],
  "za-geo-1004244":[0,62,12,45,75],
  "za-geo-1006995":[0,47,12,45,67],
  "za-geo-1012646":[0,69,12,45,75],
  "za-geo-1015658":[0,43,12,45,65],
  "za-geo-1016705":[0,39,12,34,53],
  "za-geo-1017816":[0,68,12,45,64],
  "za-geo-1018617":[0,49,12,40,74],
  "za-geo-1020698":[0,56,15,45,60],
  "za-geo-1020843":[0,62,12,45,75],
  "za-geo-10235553":[0,45,12,45,74],
  "za-geo-1023677":[0,53,17,45,74],
  "za-geo-3359463":[0,47,9,27,54],
  "za-geo-3360876":[0,41,12,41,59],
  "za-geo-3360943":[0,34,10,33,72],
  "za-geo-3361607":[0,49,12,41,53],
  "za-geo-3362631":[0,36,11,35,75],
  "za-geo-3367007":[0,60,12,45,60],
  "za-geo-3368663":[0,52,10,25,65],
  "za-geo-939350":[0,55,12,42,75],
  "za-geo-940400":[0,68,12,45,75],
  "za-geo-947128":[0,47,12,45,75],
  "za-geo-947673":[0,27,12,36,75],
  "za-geo-948466":[0,48,6,18,75],
  "za-geo-950810":[0,30,10,31,65],
  "za-geo-952134":[0,57,12,45,57],
  "za-geo-952733":[0,44,12,42,53],
  "za-geo-954235":[0,38,9,20,53],
  "za-geo-956099":[0,63,12,32,61],
  "za-geo-956100":[0,69,12,39,65],
  "za-geo-958964":[0,55,12,42,57],
  "za-geo-962917":[0,40,12,45,71],
  "za-geo-966294":[0,40,7,20,53],
  "za-geo-966562":[0,43,9,24,53],
  "za-geo-971286":[0,51,12,42,60],
  "za-geo-972364":[0,49,12,45,75],
  "za-geo-975691":[0,50,12,45,66],
  "za-geo-977588":[0,46,12,30,75],
  "za-geo-979561":[0,30,10,29,67],
  "za-geo-990588":[0,77,12,45,67],
  "za-geo-992248":[0,34,12,31,75],
  "za-geo-994491":[0,36,10,26,75],
  "za-geo-996926":[0,55,12,45,65],
  "za-geo-999286":[0,33,12,45,75],
  "za-gonubie":[0,49,12,45,75],
  "za-grotto":[0,41,12,45,65],
  "za-hobie":[0,55,12,45,75],
  "za-hondeklip":[0,44,12,45,64],
  "za-humewood":[0,50,12,45,75],
  "za-kent":[0,56,12,45,65],
  "za-kings":[0,74,12,45,75],
  "za-kleinmond":[0,45,12,45,53],
  "za-kleinzee":[0,57,12,45,65],
  "za-koppie":[0,57,12,45,63],
  "za-langebaan":[0,58,12,45,75],
  "za-lucia":[0,73,12,45,75],
  "za-mcdougall":[0,74,12,45,75],
  "za-morgan":[0,60,12,45,65],
  "za-nahoon":[0,63,12,45,65],
  "za-nolloth":[0,67,12,45,75],
  "za-onrus":[0,69,12,45,65],
  "za-orient":[0,66,12,45,75],
  "za-osm-n10736651824":[0,55,12,45,63],
  "za-osm-n12513757917":[0,45,12,45,63],
  "za-osm-n12513757918":[0,39,12,41,62],
  "za-osm-n12987636646":[0,70,12,45,75],
  "za-osm-n12987636647":[0,70,15,45,75],
  "za-osm-n3497177661":[0,42,12,45,57],
  "za-osm-n3497177669":[0,43,12,29,64],
  "za-osm-n3497177675":[0,53,12,45,75],
  "za-osm-n3656906378":[0,47,12,45,65],
  "za-osm-n4043765967":[0,47,12,45,65],
  "za-osm-n4043765972":[0,54,12,45,75],
  "za-osm-n5053661139":[0,65,12,45,75],
  "za-osm-n589028388":[0,54,12,45,75],
  "za-osm-n5941029911":[0,70,12,45,65],
  "za-osm-n9073668920":[0,62,15,45,75],
  "za-osm-w1001328364":[0,62,12,34,54],
  "za-osm-w105257233":[0,35,14,41,58],
  "za-osm-w105309908":[0,36,12,39,68],
  "za-osm-w1060941267":[0,40,8,21,53],
  "za-osm-w1060952297":[0,58,12,42,53],
  "za-osm-w1067810038":[0,53,12,45,71],
  "za-osm-w113727849":[0,50,12,39,54],
  "za-osm-w1221855389":[0,59,12,40,65],
  "za-osm-w1234253882":[0,64,12,30,75],
  "za-osm-w1235493707":[0,59,12,45,70],
  "za-osm-w1322587550":[0,45,12,27,65],
  "za-osm-w1326466336":[0,54,12,45,70],
  "za-osm-w1460682985":[0,59,12,26,57],
  "za-osm-w1460684416":[0,72,12,39,75],
  "za-osm-w1481417103":[0,57,12,34,62],
  "za-osm-w1501294044":[11,48,15,35,60],
  "za-osm-w1530058722":[0,51,12,29,60],
  "za-osm-w1573333274":[0,43,12,35,75],
  "za-osm-w1573333277":[0,63,12,36,53],
  "za-osm-w175663469":[0,45,11,29,53],
  "za-osm-w175827090":[0,66,12,38,70],
  "za-osm-w204939281":[0,49,12,45,53],
  "za-osm-w207529568":[0,31,5,20,68],
  "za-osm-w207529572":[18,50,11,34,63],
  "za-osm-w207530805":[0,67,12,45,66],
  "za-osm-w222397483":[0,61,12,45,65],
  "za-osm-w229797080":[0,83,12,45,75],
  "za-osm-w253509542":[0,70,14,45,71],
  "za-osm-w315291173":[0,81,12,45,75],
  "za-osm-w390001827":[0,56,12,45,72],
  "za-osm-w56126047":[0,65,12,45,58],
  "za-osm-w677059936":[0,42,12,35,53],
  "za-osm-w754916286":[0,52,15,45,75],
  "za-osm-w776542852":[21,60,10,28,62],
  "za-osm-w783009707":[0,48,12,33,53],
  "za-osm-w88819991":[0,61,12,33,54],
  "za-osm-w95121953":[0,57,12,45,69],
  "za-paternoster":[0,51,12,45,60],
  "za-pearly":[0,53,12,45,60],
  "za-pringle":[0,66,12,45,65],
  "za-sardinia":[0,68,12,45,75],
  "za-sodwana":[0,67,12,45,75],
  "za-stjohns":[0,84,12,45,65],
  "za-strandfontein-west":[0,54,12,45,67],
  "za-struis":[0,83,12,45,65],
  "za-vidal":[0,47,12,45,65],
  "za-voelklip":[0,68,12,45,75],
  "za-yzerfontein":[0,61,12,45,55],
};
// A shallow, procedural surf zone. It illustrates the forecast, not local surf height.
// Drawing only the foreground keeps the entire landscape stationary.
class BeachWatchSurf extends HTMLElement {
  connectedCallback() {
    this.canvas = document.createElement("canvas");
    this.replaceChildren(this.canvas);
    this.ctx = this.canvas.getContext("2d");
    if (!this.ctx) return;
    this.quality=this.closest("[data-motion]")?.dataset.motion || "Balanced";
    this.lite=this.dataset.lite==="true" || this.quality==="Lite";
    this.interval=this.lite?84:this.quality==="High"?16:32;
    const scene=this.closest(".panorama")||this.closest(".actionStage")?.querySelector(".panorama");
    this.zone=scene&&!scene.hasAttribute("data-photo")?beachZones[scene.dataset.art]:null;
    if(this.zone&&this.localName==="bwza-surf"){
      const [left,right,top,bottom]=this.zone;
      Object.assign(this.style,{left:left/0.9+"%",width:(right-left)/0.9+"%",height:(bottom-top)/0.9+"%",bottom:(45-bottom)/0.9+"%"});
    }
    this.setup();
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.motion.addEventListener("change", this.update);
    this.visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.update();
    });
    this.visibility.observe(this);
    this.resize = new ResizeObserver(this.update);
    this.resize.observe(this);
    document.addEventListener("visibilitychange", this.update);
  }
  setup() {
    this.heightUnits=150;
    // Reuse deterministic spray locations. A regular grid looks mechanical.
    let seed = 17;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    this.spray = Array.from({length:640}, () => [random(),random(),random(),random()]);

    // Cache one feathered highlight instead of creating gradients per droplet.
    this.spark=document.createElement("canvas");
    this.spark.width=this.spark.height=24;
    const brush=this.spark.getContext("2d");
    const soft=brush.createRadialGradient(12,12,0,12,12,12);
    soft.addColorStop(0,"#fffbea");soft.addColorStop(1,"#fffbea00");
    brush.fillStyle=soft;brush.fillRect(0,0,24,24);
    this.outline=Array.from({length:451},()=>({}));
  }
  disconnectedCallback() {
    this.visibility?.disconnect();
    this.resize?.disconnect();
    this.motion?.removeEventListener("change", this.update);
    document.removeEventListener("visibilitychange", this.update);
    cancelAnimationFrame(this.frame);
  }
  update = () => {
    cancelAnimationFrame(this.frame);
    if (!this.isConnected || !this.visible || document.hidden || !this.clientWidth) return;
    const scale = Math.min(devicePixelRatio, this.lite?1:2, (this.lite?800:this.quality==="High"?3240:1800) / this.clientWidth);
    this.canvas.width = Math.round(this.clientWidth * scale);
    this.canvas.height = Math.round(this.clientHeight * scale);
    this.ctx.setTransform(this.canvas.width / 900, 0, 0, this.canvas.height / this.heightUnits, 0, 0);
    const animate = !this.motion.matches && !this.closest(".still");
    this.paint(animate ? performance.now()/1000 : 0);
    if (animate) this.frame = requestAnimationFrame(this.tick);
  };
  tick = (time) => {
    if (!this.isConnected) return;
    if (!this.last || time - this.last >= this.interval) {
      this.paint(time / 1000);
      this.last = time;
    }
    this.frame = requestAnimationFrame(this.tick);
  };
  paint(t) {
    const g = this.ctx, {swell, wind, period, light} = this.dataset;
    const energy = Math.min(1, +swell / 4.5), breeze = Math.min(1, +wind / 65);
    const warm = light === "sunrise" || light === "sunset";
    const dim = light === "night" || light === "storm";
    const foam = warm ? "#fff0cc" : dim ? "#bcddf0" : "#e7ffff";
    const {sin,cos,PI} = Math;
    g.clearRect(0,0,900,150);
    // Perspective spacing increases towards the shore. The swell period sets
    // the interval between crests, while wind creates short, irregular chop.
    const flow=Number(this.dataset.drift)||0;
    // Light is anchored in the masked water layer. A soft pool flickers in
    // place as wavelets pass, without moving a fixed pattern over the coast.
    if((warm || light==="night")&&!this.lite){
      const cx=warm?654:625;
      const tint=warm?"255,193,119":"182,213,245";
      const pool=g.createRadialGradient(cx,68,0,cx,68,81);
      pool.addColorStop(0,`rgba(${tint},${warm?.16:.085})`);
      pool.addColorStop(.55,`rgba(${tint},${warm?.07:.04})`);
      pool.addColorStop(1,`rgba(${tint},0)`);
      g.fillStyle=pool;g.fillRect(cx-82,0,164,150);
      for(let j=0;j<110;j++){
        const [pos,v,size,phase]=this.spray[j];
        const ripple=t*(1.2+breeze+size)+phase*18;
        const x=cx+(pos-.5)*(46+158*v);
        const y=21+v*113+sin(ripple)*1.3;
        const falloff=sin(v*PI)*(1-Math.abs(pos-.5)*2);
        g.globalAlpha=falloff*(warm?.32:.16)*(.5+.5*cos(ripple))**2;
        g.drawImage(this.spark,x-6,y-2,5+size*9,2+size*3);
      }
      g.globalAlpha=1;
    }
    const advance = t * (1 + .25*breeze) / (Math.max(4, Math.min(20, +period)) * .51);
    const phase = advance % 1;
    for (let row=-1; row<4; row++) {
      const depth = (row + phase + .45) / 3.45;
      if (depth <= 0 || depth > 1.2) continue;
      const seed = row - Math.floor(advance);
      const y = 12 + 142 * depth ** 1.55;
      const height = (7 + 32*energy + 5*breeze + (light==="storm"?10:0)) * depth;
      const breaking=sin(Math.max(0,Math.min(1,(depth-.31)/.69))*PI);
      const breakAt = 435 + 92 * sin(seed*4.9) - 148 * (depth-.5)+flow*38*breaking;
      const a = seed * 7.28 + t*.72;
      const outline = this.outline;
      for (let x=0; x<=900; x+=2) {
        const spread = (x-breakAt)/155;
        const curl = Math.exp(-spread*spread);
        const chop = sin(x*.115+a*3) + .55*cos(x*.29-a*3.5) + .3*sin(x*.51+a*6);
        const ripple = (.65+breeze*2)*chop;
        const top = y + depth*(8*sin(x*.014+a) + 3*cos(x*.031-a) + ripple)
          - height*curl + (x-breakAt)*sin(seed+1)*.046;
        const point=outline[x/2];
        point.x=x;point.top=top;point.curl=curl;point.chop=chop;
      }
      // Draw a continuous translucent face. Fade the shoulders into the
      // photograph and let only small, irregular sections of the lip break.
      const opacity = Math.min(.84, depth*1.5, (1.2-depth)*4)*(dim?.66:1);
      const tint=dim?"49,87,116":warm?"172,144,113":"23,145,155";
      const feather=g.createLinearGradient(breakAt-250,0,breakAt+250,0);
      feather.addColorStop(0,"transparent");feather.addColorStop(.5,foam);feather.addColorStop(1,"transparent");
      const face=g.createLinearGradient(breakAt-280,0,breakAt+280,0);
      face.addColorStop(0,"transparent");
      face.addColorStop(.5,`rgba(${tint},.46)`);
      face.addColorStop(1,"transparent");
      g.fillStyle=face;
      for(let layer=1;layer<=3;layer++){
        g.globalAlpha=opacity*(.5-layer*.08);
        g.beginPath();
        for(const pt of outline)g.lineTo(pt.x,pt.top);
        for(let i=outline.length-1;i>=0;i--){
          const pt=outline[i];
          g.lineTo(pt.x,pt.top+(.43*height*layer+4)*pt.curl);
        }
        g.closePath();g.fill();
      }
      g.fillStyle=feather;
      for(let i=0;i<outline.length;i+=this.lite?3:1){
        const {x,top,curl,chop}=outline[i];
        const lip=Math.max(0,curl*(.57+.4*sin(x*.057+a*1.6)+chop*.35));
        if(lip<.12)continue;
        const [jitter,r,offset]=this.spray[i];
        g.globalAlpha=opacity*lip*(.35+.45*r);
        g.beginPath();
        g.ellipse(x+jitter,top+lip*(offset-.4)*2,1.4+lip*2.5,.5+lip*1.35,chop*.15,0,2*PI);
        g.fill();
      }
      if(!this.lite){
        // The tip folds forward and spills onto the face at peak steepness.
        const crest=outline[Math.round(breakAt/2)];
        const roll=Math.max(0,sin((depth-.23)*PI*1.6));
        const curl=height*roll;
        // A hollow translucent lip falls down the face before the foam spreads.
        const tube=g.createLinearGradient(0,crest.top-2,0,crest.top+height*.7+3);
        tube.addColorStop(0,foam);tube.addColorStop(.38,warm?"#d6a16e":"#389fa9");
        tube.addColorStop(1,"#052c4a00");
        g.fillStyle=tube;g.globalAlpha=opacity*roll*.48;
        g.beginPath();g.moveTo(breakAt-72,crest.top+height*.42);
        g.bezierCurveTo(breakAt-27,crest.top-5,breakAt+33,crest.top-3,breakAt+26,crest.top+curl*.83);
        g.quadraticCurveTo(breakAt+11,crest.top+height*.18,breakAt-72,crest.top+height*.42);g.fill();
        g.beginPath();g.moveTo(breakAt-58,crest.top+height*.25);
        g.bezierCurveTo(breakAt-22,crest.top-3,breakAt+19,crest.top-3,breakAt+23,crest.top+curl*.56);
        g.quadraticCurveTo(breakAt+6,crest.top+curl*.19,breakAt-58,crest.top+height*.25);
        g.globalAlpha=opacity*roll*.28;g.fillStyle=foam;g.fill();
        for(let i=0;i<76;i++){
          const [dx,y,size,life]=this.spray[i],age=(life+t*.68)%1;
          const x=breakAt+(dx-.5)*235;
          const edge=outline[Math.round(x/2)];
          const retreat=Math.sin(age*PI);
          g.globalAlpha=opacity*(1-age)*.34;
          g.drawImage(this.spark,x+age*flow*15,edge.top+(9+y*height)*retreat+age*7,3+size*6,2+size);
        }
      }
      g.fillStyle=feather;
      // Dissipating lace behind the crest, broken into short foam streaks.
      for(let i=0;i<outline.length;i+=this.lite?4:2){
        const {x,top,curl,chop}=outline[i];
        const age=(this.spray[i][1]+advance*.8)%1;
        const wash=curl*(1-age)*(.6+.4*sin(chop*3+x*.04));
        g.globalAlpha=opacity*wash*.66;
        g.drawImage(this.spark,x+flow*age*12,top+age*(8+height*.92)+sin(x*.04+t)*1.8,4+age*6,2+wash*2);
      }
      for(let i=0;i<this.spray.length;i+=this.lite?2:1){
        const [x0,offset,size,life]=this.spray[i];
        const x=breakAt+(x0-.5)*490;
        if(x<0||x>900) continue;
        const {top,curl,chop}=outline[Math.round(x/2)];
        const froth=Math.max(0,curl+.18*chop+.26*breeze-.22);
        if(froth<=0)continue;
        const u=(offset+t*(.65+.5*breeze))%1;
        const drift=-flow*(1+14*breeze)*u;
        const drop=sin(PI*u)*height*froth*(.11+.32*breeze)*life;
        g.globalAlpha=opacity*froth*(1-u);
        g.fillRect(x-drift,top-drop+size*3,1+size*2,1.1);
        g.drawImage(this.spark,x+drift,top+u*u*height*life,2+size*4,1.5+size);
      }
    }
    // Shoreward run-up is quicker than the draining backwash.
    if(!this.lite){
      const cycle=(advance*.64)%1;
      const run=cycle<.32?sin(cycle/.32*PI/2):cos((cycle-.32)/.68*PI/2);
      for(let i=0;i<410;i++){
        const [u,v,size,phase]=this.spray[i],x=u*900;
        const edge=118+27*run-21*u+6*sin(12*u+advance)+4*sin(47*u-advance*2);
        const y=edge-(5+14*(1-run))*v;
        g.globalAlpha=(.05+.26*run)*sin(PI*u)*(.5+.5*cos(phase*8+t*1.6));
        g.drawImage(this.spark,x,y,3+size*12,1.2+size*3);
      }
    }
    g.globalAlpha=1;
  }
}
if (!customElements.get("bwza-surf")) customElements.define("bwza-surf", BeachWatchSurf);
