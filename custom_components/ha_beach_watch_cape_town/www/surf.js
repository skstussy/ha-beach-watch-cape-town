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
    // Broken specular reflections broaden towards the viewer.
    if(warm || light==="night"){
      const center=light==="sunrise"?662:666;
      g.fillStyle=warm?"#ffe5a4":"#adcaff";
      for(let j=0;j<180;j++){
        const [pos,v,size,phase]=this.spray[j];
        const ripple=t*(1.5+breeze)+phase*18;
        const x=center+(pos-.5)*(65+220*v)+sin(ripple)*6;
        g.globalAlpha=(1-v)*(.18+.16*cos(ripple*2));
        g.fillRect(x,3+v*127+sin(ripple*3),2+size*17,.5+v*1.5);
      }
    }
    const advance = t * (1 + .25*breeze) / (Math.max(4, Math.min(20, +period)) * .51);
    const phase = advance % 1;
    for (let row=-1; row<4; row++) {
      const depth = (row + phase + .45) / 3.45;
      if (depth <= 0 || depth > 1.2) continue;
      const seed = row - Math.floor(advance);
      const y = 12 + 142 * depth ** 1.55;
      const height = (7 + 32*energy + 5*breeze) * depth;
      const breakAt = 422 + 94 * sin(seed*4.9) - 170 * (depth-.5);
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
      const opacity = Math.min(.92, depth*2, (1.2-depth)*4);
      // Translucent face and luminous lip narrow to nothing at the shoulders.
      g.lineJoin="round";
      // Fade foam towards the shoulders.
      const feather=g.createLinearGradient(breakAt-355,0,breakAt+355,0);
      feather.addColorStop(0,"transparent");feather.addColorStop(.5,foam);feather.addColorStop(1,"transparent");
      for(let band=15;band>=0;band-=this.lite?2:1) {
        const v=band/15;
        g.globalAlpha=opacity*(1-v)*.36;
        g.strokeStyle=band>6 ? (dim ? "#0b213c" : "#074260")
          : band>2 ? (dim ? "#487389" : warm ? "#947474" : "#048b9c")
          : (dim ? "#a4c7dc" : warm ? "#ffe4b5" : "#8cf9e6");
        g.lineWidth=2+height/12;
        g.beginPath();
        for (const {x,top,curl,chop} of outline) {
          if(curl<.003)continue;
          g.lineTo(x,top + v*(height*1.18+4)*curl + v*chop*2);
        }
        g.stroke();
      }
      g.fillStyle=feather;
      // Dissipating lace behind the crest, broken into short foam streaks.
      for(let i=0;i<outline.length;i+=this.lite?4:2){
        const {x,top,curl,chop}=outline[i];
        const age=(this.spray[i][1]+advance*.8)%1;
        const wash=curl*(1-age)*(.6+.4*sin(chop*3+x*.04));
        g.globalAlpha=opacity*wash*.66;
        g.fillRect(x+flow*age*12,top+age*(8+height*.92)+sin(x*.04+t)*1.8,3+age*7,1+wash);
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
        g.fillRect(x+drift,top+u*u*height*life,1+size*6,.7+size);
      }
    }
    g.globalAlpha=1;
  }
}
if (!customElements.get("bwza-surf")) customElements.define("bwza-surf", BeachWatchSurf);
