// Local illustrations in a 900 × 300 scene. Share surf's visibility and motion controls.
const sandLanes={"clifton-second-beach": [780, 255],
  "cosy-bay": [768, 280],
  "fishermans-beach": [564, 275],
  "gordons-bay-bikini-beach": [804, 275],
  "gr-brenton": [792, 270],
  "gr-buffalo": [792, 255],
  "gr-central": [804, 260],
  "gr-diaz": [720, 220],
  "gr-herolds": [756, 280],
  "gr-kleinkrantz": [804, 275],
  "gr-lookout": [600, 220],
  "gr-robberg": [792, 265],
  "gr-santos": [804, 280],
  "gr-stilbaai": [516, 280],
  "gr-valley": [720, 280],
  "gr-witsand": [660, 270],
  "kzn-margate": [804, 280],
  "kzn-trafalgar": [804, 220],
  "kzn-umtentweni": [804, 280],
  "kzn-zinkwazi": [804, 280],
  "mnandi-beach": [612, 250],
  "noordhoek-beach-hoek": [744, 260],
  "strand-lifesaving-club": [804, 280],
  "windmill-beach": [768, 280],
  "za-alkantstrand": [612, 280],
  "za-arniston": [780, 260],
  "za-geo-1001518": [792, 255],
  "za-geo-1016705": [660, 220],
  "za-geo-3359463": [564, 280],
  "za-geo-939350": [804, 270],
  "za-geo-952134": [636, 260],
  "za-geo-966294": [576, 240],
  "za-geo-966562": [480, 245],
  "za-humewood": [804, 280],
  "za-kings": [804, 280],
  "za-kleinzee": [744, 220],
  "za-langebaan": [768, 275],
  "za-lucia": [792, 270],
  "za-orient": [792, 275],
  "za-osm-n10736651824": [780, 280],
  "za-osm-w105309908": [804, 260],
  "za-osm-w1221855389": [744, 260],
  "za-osm-w1235493707": [720, 280],
  "za-osm-w1460684416": [804, 275],
  "za-osm-w1501294044": [624, 275],
  "za-osm-w1530058722": [480, 245],
  "za-osm-w175663469": [612, 250],
  "za-osm-w677059936": [684, 225],
  "za-osm-w783009707": [492, 250],
  "za-strandfontein-west": [720, 260]};
class BeachAction extends customElements.get("bwza-surf") {
  setup(mask) {
    this.heightUnits=300;
    this.paths=new Map();
    const scene=this.closest(".panorama")||this.closest(".actionStage")?.querySelector(".panorama");
    this.sand=this.zone && sandLanes[scene.dataset.art];
    if(this.dataset.sport==="living"&&!this.lite&&mask){
      const water=atob(mask);
      this.layout=()=>this.placeSail(water);
    }
    this.epoch=performance.now()/1000;
  }
  // Find a visible stretch of open water in the same 64 × 20 mask used by
  // the surf. Work in panorama units so narrow bays do not shrink the boat.
  placeSail(water) {
    const [left,right,top,bottom]=this.zone;
    const frame=this.parentElement.getBoundingClientRect(),art=this.getBoundingClientRect();
    const size=Math.min(1.22,Math.max(.86,625/this.clientWidth));
    const edge=22*size,unit=900/art.width;
    const start=Math.max(left*10,(frame.left-art.left)*unit);
    const end=Math.min(right*10,(frame.right-art.left)*unit);
    const cell=(right-left)*10/64;
    const cropped=frame.width<art.width*.85;
    // Keep the crossing clear of the lower-left title on cropped phone scenes.
    const title=this.closest(".bdHero")?.querySelector(".bdHeading");
    const region=title?.querySelector("small")?.getBoundingClientRect();
    const name=title?.querySelector("h2")?.getBoundingClientRect();
    const preferred=cropped?(frame.left-art.left+frame.width*.34)*unit:118;
    const length=cropped?128:360;
    this.sail=null;
    let best=0;
    for(let row=1;row<=8;row++){
      const y=150+(top+(bottom-top)*(row+.5)/20)*300/90;
      const base=art.top+y*art.height/300;
      if(base+5>frame.bottom||base-40*size*art.height/300<frame.top)continue;
      if(name&&base+5>name.top)continue;
      const safe=region&&base+5>region.top?Math.max(start,(region.right+4-art.left)*unit):start;
      let from=safe;
      for(let i=0;i<=64;i++){
        const open=r=>water.charCodeAt(r*8+(i>>3))&(128>>(i%8));
        if(i<64&&open(row-1)&&open(row)&&open(row+1))continue;
        const to=Math.min(end,left*10+i*cell)-edge;
        const x=Math.max(from+edge,Math.min(preferred,to-(cropped?55:length)));
        const span=Math.min(length,to-x);
        const score=span-Math.abs(row-5)*9;
        if(span>=35&&score>best){
          best=score;
          this.sail={x,y,span,size};
        }
        from=Math.max(safe,left*10+(i+1)*cell);
      }
    }
  }
  paint(time) {
    const g=this.ctx,{sport,wind,swell,light}=this.dataset;
    const {sin,cos,PI,max,min,abs,sqrt,hypot}=Math;
    const breeze=min(1,+wind/28), sea=min(1,+swell/3), warm=/sunrise|sunset/.test(light);
    const seconds=time?time-this.epoch:0;
    const period=max(5,min(20,+this.dataset.period||11));
    const gust=min(1,max(0,((+this.dataset.gust||0)/1.852-wind)/16));
    // Keep cadence continuous as gusts pass. Land activities keep their own pace.
    const shore=/^(run|family|dog|photo|fish)$/.test(sport);
    const base=seconds*(shore?.96:.92+.16*breeze)+1.25+.09*sin(seconds*.81)+.06*sin(seconds*1.12);
    // Every pass has a different catch and recovery, without a velocity jump.
    const cadence=.115*sin(base*.57)+.048*sin(base*1.14);
    const t=base+cadence;
    const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
    const gustLoad=breeze*.45+gust*(.5+.5*sin(t*.94+.4*sin(t*.33)))**3;
    // Continuous changes of pace and balance avoid identical passes.
    const pulse=sin(t*.72+.35*sin(.24*t)),swellPhase=t*(1.1+16/period)+.36*sin(.64*t);
    const navy="#0a2033",blue="#174462",coral="#ff5426",gold="#ffbc39",teal="#12cec1",
      white=warm?"#fff2ce":"#efffff",skin=warm?"#a54926":"#ba633c",shade="#04243e60";
    g.clearRect(0,0,900,300);
    g.lineCap=g.lineJoin="round";
    const at=(x,y,a,s,draw)=>{
      g.save();g.translate(x,y);g.rotate(a);g.scale(s,abs(s));draw();g.restore();
    };
    const line=(c,w,...p)=>{
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();
      for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
      g.stroke();
    };
    const dot=(c,x,y,r,h=r,a=0)=>{
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,a,0,2*PI);g.fill();
    };
    const path=(c,d,stroke,w=1)=>{
      if(!this.paths.has(d))this.paths.set(d,new Path2D(d));
      const p=this.paths.get(d);
      if(c){g.fillStyle=c;g.fill(p)}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
    };
    const grad=(y,end,...cs)=>{
      const fill=g.createLinearGradient(0,y,0,end);
      cs.forEach((c,i)=>fill.addColorStop(i/(cs.length-1),c));
      return fill;
    };
    // Bend a two-segment limb in the direction of its knee or elbow.
    const limb=(a,b,len,side,w,c,tip=c)=>{
      const [x,y]=a,dx=b[0]-x,dy=b[1]-y,d=max(.1,hypot(dx,dy));
      const k=side*sqrt(max(0,len*len-d*d/4))/d;
      const [u,v]=b.elbow||[x+dx/2-dy*k,y+dy/2+dx*k];
      const segment=(ax,ay,bx,by,r,s,color)=>{
        const angle=Math.atan2(by-ay,bx-ax),nx=sin(angle),ny=-cos(angle);
        g.beginPath();g.moveTo(ax+nx*r,ay+ny*r);g.lineTo(bx+nx*s,by+ny*s);
        g.lineTo(bx-nx*s,by-ny*s);g.lineTo(ax-nx*r,ay-ny*r);
        g.fillStyle=color;g.fill();dot(color,ax,ay,r);dot(color,bx,by,s);
      };
      segment(x,y,u,v,w*.6,w*.43,c);
      segment(u,v,...b,w*.43,w*.27,tip);
      line("#ffffff36",w*.14,u,v,b[0],b[1]);
      line("#ffffff45",w*.16,x-1,y,u-1,v);
    };
    // Torso rotates from the hip. Head, hands and feet have independent targets.
    const person=(hip,lean,feet,hands,shirt=coral,legs=navy,cap=false)=>{
      const [x,y]=hip,s=[x+sin(lean)*21,y-cos(lean)*21];
      for(const i of [1,0]){
        const foot=feet[i],hand=hands[i];
        limb(hip,foot,18,-1,7,i?navy:legs,i?navy:legs);
        line(i?navy:blue,4,...foot,foot[0]+6,foot[1]+1);
        if(!i)line(white,1,foot[0]-1,foot[1]+2,foot[0]+7,foot[1]+3);
        if(!i)at(x,y,lean,1,()=>{
          path(grad(-26,0,shirt,shirt,navy),"M-6 1 Q-5 -7 -8 -18 Q-9 -27 1 -26 Q12 -24 7 -14 L6 1Z",navy,1.2);
          line(white,1.6,-6,-20,-3,-10,-4,-6);
          line(navy,3,-6,-3,6,-3);
          line("#102d47a6",2,4,-21,2,-12,5,-4);
          line("#ffffffe0",.9,-6,-23,0,-21,6,-23);
          line("#d6fffa95",1,-5,-8,4,-8);
          dot(gold,3,-3,1.2);
          line(skin,6,0,-23,0,-29);
          at(0,-31,-lean*.65,1,()=>{
            path(skin,"M-5 -1Q-5 -8 2 -6Q6 -6 6 -1L8 1 6 2 5 6 0 6-4 3Z");
            path(navy,"M-5 3Q-11 -8 0 -8 Q7 -8 6 -3 L1 -3 -2 2Z");
            dot(skin,-2,1,1.7,2.2);
            line("#14283a",2,0,-1,6,-1);
            line("#8ff7fe",.9,4,-1,6,-1);
            line("#ffcfaa",.8,5,3,3,4);
            if(cap){dot(gold,0,-5,6,4);line(gold,2,3,-4,10,-4)}
          });
        });
        limb(s,hand,13,1,5.4,i?blue:shirt,i?navy:skin);
        dot(skin,...hand,2.6);
      }
    };
    const foam=(x,y,count,height,spread,dir=-1)=>{
      g.save();
      const initialAlpha=g.globalAlpha;
      for(let i=0;i<count;i+=this.lite?2:1){
        const u=(i*.618+t*(1.05+i%9*.09))%1;
        g.globalAlpha=initialAlpha*(1-u)*.94;
        const dx=dir*spread*u*(.18+(i*17%37)/41);
        const dy=4*u*(1-u)*height*(.15+(i*7%29)/36);
        const px=x+dx-breeze*11*u*u,py=y-dy+3*sin(i*4);
        dot(white,px,py,.4+i%5*.24,.7+i%4*.46,dir*(1.5-u));
        if(i%3===0&&!this.lite)dot(white,px+sin(i)*4,py-5*u,.57);
      }
      g.restore();
    };
    // Displacement at a paddle, landing or splash. Individual arcs decay in place.
    const ring=(x,y,age,r,alpha=1)=>{
      if(this.lite||age<0||age>1)return;
      const radius=1+r*Math.sqrt(age);
      g.save();g.globalAlpha*=alpha*(1-age)**2;
      for(let j=0;j<3;j++){
        g.beginPath();g.ellipse(x,y,radius*(1+j*.18),radius*(.135+j*.025),.015,j*2+age,j*2+age+1.65);
        g.strokeStyle=j===1?teal:white;g.lineWidth=1.7-age;g.stroke();
      }
      g.restore();
    };
    const wake=(x,y,w)=>{
      dot(shade,x,y+3,w,4);
      if(!this.lite)for(let i=0;i<15;i++){
        const age=(t*.87+i/15)%1;
        const d=w*age*1.62;
        for(const side of [-1,1])dot("#d2fffc77",x-d,y+side*(1+age*(10+sea*5))+sin(i+2*t),3*(1-age)+.3,.86,side*-.15);
      }
      g.save();
      const opacity=g.globalAlpha;
      for(let i=0;i<(this.lite?12:32);i++){
        const f=(i*.618+t*(.76+sea*.16))%1;
        const spread=sin(i*17+f*4)*(3+sea*7)*f;
        g.globalAlpha=opacity*sin(PI*f)**.65*(.85-.52*f);
        dot(i%2?white:"#90f5e1cc",x+w*(.46-1.96*f),y+spread+sin(i+t)*1.4,1.2+1.4*(1-f),.7+.4*cos(i),spread*.04);
      }
      g.restore();
    };
    const board=(size=1)=>at(0,0,0,size,()=>{
      path(white,"M-47 -4Q0 0 51 -7 Q47 4 -42 2Z",navy,1.4);
      line(coral,2,-36,0,10,0,38,-3);
      line(gold,2,31,-4,43,-5);
    });
    const bob=sin(swellPhase)*(1+sea*5)+sin(t*4.8)*(.5+gustLoad);
    // A tracking view keeps each rider in frame while the swell passes.
    const ride=(fn)=>{
      const paddle=sport==="kayak"||sport==="sup";
      const a=t*(paddle?.28:.47)-1.44+.21*pulse,k=cos(a);
      const trim=sin(a*2+.28*sin(swellPhase))*(paddle?1:3.5);
      const approach=.86+.16*k+.035*sin(a*2);
      const drive=sport==="kayak"?sin(7.4*t+.92*pulse)*3:sport==="sup"?sin(2.45*t+.46*pulse)*5:6*sin(2.2*t);
      const bank=sin(swellPhase+1.4)*(paddle?.025:.052)*(.7+sea)+.025*gustLoad*sin(t*1.27)+(paddle?0:.075*sea*sin(t*2.2+.7*pulse));
      const carve=sport==="surf"?sin(t*2.2+.7*pulse)*(.45+.8*sea):0;
      at(300+116*sin(a)+drive+carve*16,222+15*k+bob-carve*15+trim,bank+.025*trim+.105*carve,approach,()=>{
        // Follow the rider from the side. Foreshorten the board as it angles out.
        g.scale(.77+.23*k*k,1);
        fn();
      });
    };
    // A short ballistic arc. The trailing animal follows a different line.
    const dolphin=(phase,x,y,size)=>{
      const u=phase/2.35;
      if(u>1.18)return;
      at(x+122*u,y+1.2*sin(4*t),0,size,()=>{
        const lift=4*u*(1-u);
        dot(shade,0,1,26*max(0,lift),2);
        if(u<1){
          g.save();g.beginPath();g.rect(-85,-95,170,95);g.clip();
          at(0,14-52*lift,Math.atan((u-.5)*3.1),1,()=>{
            path(grad(-11,10,"#8eb8c6","#24516c","#0e334d","#e6f4eb"),
              "M-39 6 Q-24 0 -13 -6 Q-13 -10 -20 -16 Q-10 -17 -4 -9 Q17 -13 29 -4 L39 -1 Q41 2 29 1 Q10 15 -17 4 L-39 10Z",navy,.85);
            path(blue,"M4 2 Q2 13 -10 15 L-4 4Z");
            at(-36,7,.4*sin(9*t),1,()=>path(navy,"M3 -2 Q-5 -8 -16 -5 L-6 1 -12 9 Q-3 8 3 2Z"));
            dot(navy,22,-3,1.4);line("#dcfbff",1,1,-8,12,-8,19,-6);
          });
          g.restore();
        }
        const splash=max(0,1-abs(u-.89)*5,1-u*5);
        if(splash)foam(0,1,40,22*splash,25);
        if(u>.82||u<.2)dot("#ffffff99",0,1,15,1.2);
      });
    };
    if(sport==="living"&&this.sail&&!this.lite&&sea<.83&&breeze<.87){
      const passage=(t+12)%67;
      if(passage<38){
        const travel=passage/38,{x,y,size,span}=this.sail;
        at(x+span*travel,y+2*sin(t*.31)+.2*bob,.042*sin(swellPhase),size,()=>{
          g.globalAlpha*=.92*smooth(8*travel)*smooth(8*(1-travel));
          dot("#10385575",-2,.4,19,1.5);
          dot("#f2ffff70",-18,1,23,1.05);
          path(navy,"M-17 -5 Q-6 -4 20 -6 L13 0H-12Z");
          path(white,"M-17 -5 Q-6 -4 20 -6 L17 -3 Q0 -2 -15 -3Z");
          path("#accddd","M-9 -5L-6 -8H3L7 -5Z");
          line(navy,1.05,0,-4,0,-39);
          path(grad(-38,-8,white,white,"#c4d8e6"),"M-1 -37 Q-12 -21 -16 -10 L-1 -8Z","#19345265",.55);
          path(grad(-31,-9,"#fff5d6","#ffbd67"),"M2 -32Q9 -18 16 -9L2 -8Z","#273d5450",.5);
          path("#ef703e","M-1 -23L-8 -22L-10 -19L-1 -20Z");
          line("#183953aa",.7,0,-39,17,-6);
          for(let i=0;i<13;i++){
            const u=(t*.42+i*.618)%1;
            dot("#caf1ff65",9-50*u,1+u*(i%4)+.6*sin(i+t*4),2*(1-u),.55);
          }
        });
      }
    }
    g.save();
    if(this.zone){
      const [left,right,top,bottom]=this.zone;
      const scale=min(1,(right-left)*10/386,(bottom-top)*3.33/60);
      const x=left*10+min(306,(right-left)*4.67);
      const y=(45+top+(bottom-top)*.54)*300/90;
      g.translate(x,y);g.scale(scale,scale);g.translate(-300,-222);
    }
    const season=this.dataset.season==="true";
    const living=sport==="living"&&!this.lite;
    const people=living&&this.dataset.people==="true",busy=people&&this.dataset.density==="busy";
    if(sport!=="whale"&&!this.lite){
      if(season){
        const u=(t%15)/6;
        if(u<1)at(345+58*u,194+bob*.16,0,.52,()=>{
          g.save();g.beginPath();g.rect(-90,-100,200,100);g.clip();
          at(0,19-29*sin(PI*u),-.16*cos(PI*u),1,()=>{
            path(grad(-9,9,blue,navy),"M-70 8 Q-27 -21 31 -8 Q58 -6 72 9Z");
            if(u>.2&&u<.65)for(const side of [-1,1])foam(32,-6,46,51*sin(PI*(u-.2)/.45),21,side);
          });
          g.restore();dot("#fff9",0,0,65*sin(PI*u),1.6);
        });
      }
      const delay=season?8:["kite","sup","living"].includes(sport)?0:4+sport.length;
      const pod=living?3:2;
      for(let i=0;i<pod;i++){
        const pass=(t+delay+(i===2?1.84:i*.87))%(living?21:14);
        dolphin(pass,292+i*34,205-i*5,.66-i*.12);
        if(living)ring(402+i*34,205-i*5,(pass-2.14)/1.6,25-i*3,.64);
      }
      if(living&&season){
        const breathe=(t+1.1)%15;
        if(breathe<2.3)for(let i=0;i<37;i++){
          const u=(breathe-.015*i)/1.7;
          if(u<=0||u>=1)continue;
          g.save();g.globalAlpha*=.55*sin(PI*u);
          dot(white,390+u*(sin(i)*8-breeze*15),194-(21+i%9)*sin(2.4*u),.5+u,1+u*2);g.restore();
        }
      }
    }
    // The board tracks the curling face. The lip spills over just behind the tail.
    const breaker=(lift,cut)=>{
      at(-14,3,0,1,()=>{
        g.scale(1,.78+sea*.35+lift*.32);
        const lip=grad(-55,35,"#eaffff","#51e0daed","#038fa6e8","#04496aaa","#0aa6a800");
        path(lip,"M-249 29 Q-193 22 -113 -25 Q-55 -66 -12 -47 Q6 -40 1 -26 Q-4 -40 -32 -31 Q-57 -20 -27 -5 Q-15 6 127 23 L133 43 L-235 40Z");
        path("#04446188","M-116 -17 Q-76 -50 -21 -38 Q-69 -22 -28 -3 Q-92 -14 -137 5Z");
        for(let j=0;j<16;j++){
          const f=(j*.618+t*(.32+.015*(j%5)))%1;
          g.beginPath();g.moveTo(-100+67*f,-20-21*f);
          g.quadraticCurveTo(-150+89*f,-6+10*f,-123+164*f,18+7*f);
          g.strokeStyle="rgba(177,252,248,"+(.14*sin(f*PI))+")";g.lineWidth=.58+j%3*.35;g.stroke();
        }
        path(null,"M-178 10Q-133 -10 -94 -34Q-34 -66 -6 -43 Q4 -37 2 -26",white,3);
        path(null,"M-100 -23 Q-56 -52 -16 -40","#ddffffcc",2);
        for(let i=0;i<58;i+=this.lite?3:1){
          const f=(i*.618+t*.28)%1;
          const x=-162+164*f,y=6-60*sin(f*1.94)+16*f*f*f;
          dot("#edffffbb",x,y+3*sin(i+t*6),2+i%5,1+i%4,.5-f);
        }
        foam(-15,-46,84,14+11*breeze,83);
        foam(0,-32,55,8+5*cut,24,1);
      });
    };
    if(["kite","surf","sail"].includes(sport)){
      ride(()=>{
        const air=(t+.32)%5.8,phase=min(1,air/2.12);
        const load=sport==="kite"?smooth((air-5.17)/.49)*(1-smooth((air-5.66)/.14)):0;
        const tuck=sport==="kite"?4*phase*(1-phase):0;
        const trick=Math.floor((t+.32)/5.8)%3;
        const jump=tuck*((trick===1?30:48)+23*breeze+5*gustLoad)*(1-.09*sin(2*PI*phase));
        const recoil=air>2.12?sin((air-2.12)*10)*Math.exp(-4*(air-2.12)):0;
        const landing=sport==="kite"?max(0,1-abs(air-2.17)*2.5):0;
        if(sport==="kite"){
          ring(-10,1,(air-2.09)/1.25,80);
          if(air>2.12&&air<3.18){
            const age=(air-2.12)/1.06;
            ring(-35-27*age,3,age,62,.6);
            for(let j=0;j<23;j++){
              const u=(age*1.4-j*.018);
              if(u>0&&u<1)dot("#edffff99",16-(38+j*3)*u,2-4*u*(1-u)*(13+j%9*3),.4+1.6*(1-u));
            }
          }
        }
        if(sport==="surf")ring(-28,2,(t%11-3.2)/1.4,57);
        const carve=sin(t*2.2+.7*pulse),lift=(1+carve)*.5;
        const tilt=sport==="kite"?.045*carve-.24*tuck+.16*tuck*cos(PI*phase)+(trick===2?.28*tuck**3:0):.13*cos(t*2.2+.7*pulse);
        if(sport==="surf"){
          const cycle=t%11;
          // One in two rides ends with a spill, followed by a board recovery.
          const fall=t%22-8.35;
          if(fall>=0&&fall<2.65){
            const u=min(1,fall/1.05),rise=max(0,(fall-1.45)/1.2);
            const sep=sin(PI*fall/2.65),splash=max(0,1-abs(fall-1.04)/.44);
            breaker(lift,carve);
            at(-26*sep,1,tilt+.24*sep,1,()=>board(1.15));
            g.save();g.beginPath();g.rect(-120,-150,240,154);g.clip();
            at(32*sep,48*u*u-15*sin(PI*u)-48*rise,1.45*sep,1,()=>{
              person([-8,-34],.3,[[-16,-5],[16,-6]],[[-27,-42-14*sep],[26,-54]],teal);
            });
            g.restore();wake(0,2,41);
            if(splash)for(const sign of [-1,1])foam(30,0,60,splash*43,48,sign);
            ring(30,0,(fall-.85)/1.75,64);
            return;
          }
          const prone=max(0,min(1,(cycle-.24)/.55,(3.6-cycle)/.77));
          if(prone>0){
            at(0,0,tilt*.48,1,()=>{
              board(1.15);
              const stroke=t*5.2+.38*sin(t*2.6);
              const hip=[-9,-34+26*prone],feet=[[-16-20*prone,-5],[16-47*prone,-6]];
              const hands=[-1,1].map(i=>[4+i*22+prone*(16+i*16*sin(stroke)-i*22),-52+prone*(44+12*i*cos(stroke))]);
              person(hip,.3+prone*1.05,feet,hands,teal);
              wake(-14,0,38);foam(15,0,21,8*abs(sin(stroke)),12);
            });
            return;
          }
          breaker(lift,carve);
        }
        if(jump<6){
          wake(0,0,55);
          foam(-28,0,74,14+sea*16+landing*38+lift*8,83);
          if(landing)foam(19,0,64,34*landing,48,1);
        }else{
          dot(shade,0,1,47-jump*.25,3);
          if(phase<.45)foam(-29-phase*108,0,74,24*(1-phase*2),55);
        }
        at(0,-jump,tilt,1,()=>{
          board(sport==="kite"?.83:1.15);
          const feet=[[-16,-5],[16,-6]];
          if(sport==="surf"){
            const pump=sin(t*3.1-.35*swellPhase),cutback=max(0,-carve)**3;
            const flex=7*lift+2*pulse+max(0,-bob)*.38+3*abs(carve)+3*pump+4*cutback;
            if(cutback>.18)foam(-33,-4,33,cutback*37,51);
            person([-8,-34+flex],.32+.18*carve,feet,[[-23,-43+carve*9],[25,-55-carve*11]],teal);
            line(navy,1,-16,-9,-28,-11,-45,0,-49,6);
            foam(-38,0,54,10+lift*22+cutback*24,62);
          }else if(sport==="sail"){
            const rake=-.13+.08*sin(2.9*t)*gustLoad-.12*gustLoad+.035*sin(swellPhase-.32)-.16*breeze*max(0,sin(t*1.7))**4+.11*sin(t*1.75)+.11*pulse-.07*lift+.055*breeze*sin(5*t);
            at(18,-4,rake,1,()=>{
              path(grad(-137,0,coral,gold,"#fffdea88","#19b7bbcc"),"M0 0 Q18 -71 5 -134 Q-37 -119 -53 -58 L-48 -38Z",navy,2);
              path(coral,"M4 -133 Q-25 -118 -37 -96L7 -105Z M-50 -38 L0 0 4 -28Z");
              path(navy,"M8 -109L-30 -104 -40 -94 9 -100Z M-47 -70 L10 -75 10 -69 -49 -62Z");
              line(white,2,1,-4,9,-67,5,-132);
              line(navy,3,-52,-47,8,-54);
              line(white,1.4,-43,-83,7,-90);
              // Leech telltale and the loaded section of the sail.
              line(gold,1.8,-32,-105,-42,-104+2*pulse,-51-3*breeze,-105+3*sin(t*11)+3*gustLoad);
              g.beginPath();g.moveTo(-49,-56);g.quadraticCurveTo(-25+gustLoad*7,-68,6,-64);
              g.strokeStyle="#ecffff99";g.lineWidth=1.4;g.stroke();
            });
            const hold=x=>[18+x*cos(rake)+51*sin(rake),-4+x*sin(rake)-51*cos(rake)];
            person([-21+6*pulse,-31+3*lift],-.44+.14*pulse,feet,[hold(-34),hold(-18)],coral);
          }else{
            const hip=-34+13*tuck+6*landing+6*recoil+9*load;
            const barX=-3+5*tuck+3*carve-3*load,barY=hip-21-5*tuck-5*load;
            const grab=trick===1?0:tuck**6;
            const hand=[barX-4-13*grab,barY-5+(-7-barY+5)*grab];
            person([-9,hip],-.42+.49*tuck,feet,[hand,[barX+4,barY+5]],coral);
            for(const i of [-1,1]){
              path(null,i===1?"M13 -4 Q15 -13 23 -5":"M-19 -4 Q-17 -13 -9 -5",gold,2);
            }
            line(navy,2,-4,hip-4,barX,barY);
            line(navy,3,barX-6,barY-8,barX+6,barY+8);
            line(coral,3,barX-6,barY-8,barX-3,barY-4);
            const sweep=sin(t*1.3+.38*pulse+.38*sin(t*1.67)-.7*tuck);
            const x=83+sweep*38-91*tuck-23*load,y=-163+jump*.74+13*sweep*sweep-5*load;
            const angle=.23+.35*sweep-.3*tuck+.12*cos(t*1.3);
            for(const i of [-1,1]){
              const u=x+55*i*cos(angle)-17*sin(angle),v=y+55*i*sin(angle)+17*cos(angle);
              const midX=(barX+u)*.5,midY=(barY+v)*.5+2;
              line(navy,.95,barX+i*4,barY+i*5,midX,midY,u,v);
              line("#ffffffe0",.85,barX,barY,u-i*23,v-21);
              line(navy,.75,midX,midY,x+42*i*cos(angle)+10*sin(angle),y+42*i*sin(angle)-10*cos(angle));
            }
            at(x,y,angle,1,()=>{
              path(grad(-29,19,gold,coral,"#cf2125"),"M-56 19Q-51 -32 0 -29Q51 -32 56 19Q0 -21 -56 19Z",navy,1.6);
              path(navy,"M-56 19Q-55 -5 -35 -20L-26 2Z M56 19Q55 -5 35 -20L26 2Z M-11 -28L0 -29 0 -1 -7 0Z");
              for(const i of [-2,-1,1,2])line(white,1.2,i*15,-28+2*i*i,i*11,-2+i*i);
              path(null,"M-51 2Q-39 -35 6 -28Q42 -27 51 2",white,1.7);
            });
          }
        });
      });
    }
    if(sport==="kayak"||sport==="sup"){
      ride(()=>{
        const kayak=sport==="kayak",cad=t*(kayak?3.7:2.45)+.46*pulse;
        const a=cad+.23*sin(cad*(kayak?2:1)),dx=sin(a);
        const power=cos(a),rock=(kayak?.062:.041)*sin(2*a+.44)+.028*sin(swellPhase-.6);
        const stroke=(a/(2*PI)+1)%1;
        if(!this.lite){
          const out=kayak?stroke*2%1:stroke;
          const side=kayak?(stroke<.5?1:-1):Math.sign(sin(a/3));
          ring((kayak?11+33*side:33)-out*39,side*3,out,37,.85);
          const exit=11+side*(kayak?34:16);
          if(out<.5)foam(exit,0,11,6*(1-out),10);
          ring(exit-12*out,1,out,23+6*sea,.75);
          for(let i=0;i<6;i++){
            const v=(out*1.4-i*.038);
            if(v<0||v>1)continue;
            dot("#e8ffffb0",exit-17*v+sin(i)*v*7,-(5+i)*4*v*(1-v),1.1-v);
          }
          for(let i=0;i<24;i++){
            const theta=i*PI/12;
            dot("#d5ffff88",-10-out*45+out*26*cos(theta),2+out*4*sin(theta),2*(1-out)+.2,.6);
          }
        }
        wake(0,0,76);
        at(0,0,bob*.013+rock,1,()=>{
          if(kayak){
            path(grad(-16,4,gold,coral,"#920e19"),"M-75 -12Q-5 -19 75 -15Q58 7 -53 3Z",navy,1.6);
            dot(navy,1,-14,26,4);
            line(white,1.4,-61,-7,43,-8,67,-12);
            const angle=cos(a)*(.86+.1*pulse);
            const grip=i=>[11+dx*5+i*13*cos(angle),-33+i*13*sin(angle)];
            const tip=11+dx*5+Math.sign(power)*56*cos(angle);
            const depth=56*abs(sin(angle))-33;
            if(depth>0){ring(tip,2,depth/16,17);foam(tip,0,12,depth*.84,10)}
            person([0,-15],.15+dx*.18,[[33,-14],[30,-14]],[grip(-1),grip(1)],gold);
            at(11+dx*5,-33,angle,1,()=>{
              line(navy,3,-52,0,52,0);
              for(const i of [-1,1])at(i*40,0,0,i,()=>{
                path(teal,"M0 0Q6 -6 19 -5L20 4Q6 6 0 0",navy,1.2);
                line(white,1,0,0,17,-2);
              });
            });
            if(abs(cos(a))>.65)foam(11+Math.sign(cos(a))*33,0,20,7,20);
          }else{
            board(1.48);
            const angle=.46*dx+.08*pulse,reach=5*power;
            const grip=i=>[17+i*sin(angle),-62+reach+i*cos(angle)];
            person([0,-38+3*power],.18+.12*cos(a),[[-10,-5],[7,-6]],
              sin(a/3)>0?[grip(22),grip(0)]:[grip(0),grip(22)],teal,blue,true);
            at(17,-62+reach,-angle,1,()=>{
              line(navy,3,0,0,0,60);line(white,1,1,4,1,53);
              path(coral,"M0 52Q7 55 5 70Q0 72 -5 70Q-6 55 0 52",navy,1);
            });
            if(cos(a)<0)foam(grip(63)[0],0,24,7,18);
          }
        });
      });
    }
    if(sport==="swim"||sport==="snorkel"){
      const dive=sport==="snorkel",a=t*(dive?3:5)+.57*pulse+.18*sin(t*(dive?3:5))+.22*sea*sin(swellPhase);
      const breath=dive?0:max(0,cos((a-1.35)/3))**10;
      const dip=dive?max(0,sin(.94*t+.18*pulse))**3:0;
      const roll=sin(a+.22*sea),glide=sin(2*a)*1.5;
      at(227+102*sin(t*.39)+glide,233+bob+15*dip,.065*cos(a)+.23*dip-.12*breath,1.12+.08*cos(t*.39),()=>{
        if(dive)g.globalAlpha*=1-.39*dip;
        else if(!this.lite){
          for(let i=0;i<16;i++){
            const f=(a/PI+.02*i)%1;
            dot("#c3f5ff9a",31-f*(30+1.5*i),-13*4*f*(1-f)*(.36+(i%6)*.12),.35+(1-f)*.93);
          }
        }
        wake(0,0,55);
        const stroke=(a/PI+1)%1;
        ring(35-33*stroke,1,stroke,dive?14:32,.8);
        if(dive){
          if(!this.lite)for(let i=0;i<10;i++){
            const v=(t*.86+i*.27)%1;
            dot("#d7ffff78",19-42*v+sin(i*13)*6,7+4*dip-v*11,.5+v*.88);
          }
          for(const side of [1,-1])limb([9,1],[27+7*cos(a*.57+side),7+side*5*sin(a*.57)],14,1,4,skin);
        }else if(breath>.3){
          dot(white,31,-7-2*breath,3,1.4,-.6);
          dot(navy,32,-1-2*breath,2,1);
        }
        if(!this.lite)for(let j=0;j<12;j++){
          const u=(t*.89+j*.37)%1;
          dot("#c4f4ff80",dive?24-34*u+4*sin(j+t*5):-40-u*37,2+(dive?dip*11:0)-u*6+2*sin(j),1.45*(1-u));
        }
        if(dive){
          dot("#01718d77",-9,14,77,15);
          for(let i=0;i<5;i++){
            const x=-69+(i*37+t*14)%112,y=20+i*5+sin(t+i);
            dot("#00375499",x,y,7,2.7);
            line("#00375499",2,x-9,y-2,x-6,y,x-9,y+2);
          }
        }
        for(const i of [-1,1]){
          const y=3+i*7*sin(a*2+.23*roll);
          limb([-13,2],[-46,y],17,1,6,blue);
          if(dive){
            const tip=y*1.4+4*i*sin(a*2-1);
            line(i<0?gold:teal,6,-46,y,-56,y*1.25,-67,tip);
            if(tip<0)foam(-65,0,12,7,11);
          }
        }
        dot(navy,1,1,24,7);
        line(teal,2,-7,-4,9,-5);
        if(!dive)for(const i of [0,PI]){
          const cycle=a+i+.22*sin(a+i);
          const x=13-26*cos(cycle),y=1-(sin(cycle)>0?19:12)*sin(cycle);
          if(y>0&&cos(a+i)<-.8)foam(x,y,26,13,14);
          limb([13,2*roll],[x,y],15,cos(cycle)>0?1:-1,6,skin);
          dot(skin,x,y,4,2);
        }
        dot(skin,26,-3-3*breath,8,7,-.32*breath);
        dot(dive?navy:coral,24,-6-2*breath,8,5,-.4-.27*breath);
        line(navy,3,26,-3,33,-5);line(white,1,30,-4,33,-5);
        if(dive){
          line(navy,3,31,0,24,-19,20,-21);line(coral,4,24,-19,20,-21);
          for(let i=0;i<10;i++){
            const u=(i*.61+t*.9)%1;
            dot("#ffffffbb",34+4*sin(i+u*5),10-(17+9*dip)*u,1+i%3*.4+dip*.6);
          }
        }
        dot("#048eaa88",0,7,60,6);line("#e2fffbce",1.5,-34,3,12,2,42,1);
        foam(-46,2,36,dive?6:14,21);
        if(!dive)foam(36,1,22,8,18);
      });
    }
    if(living){
      // Bobbing heads and alternating recovery strokes behind the shore break.
      if(busy&&sea<.56&&breeze<.6)for(const i of [0,1]){
        const q=t*3.5+i*1.72,x=318+63*sin(t*.14)+i*35;
        at(x,237+1.8*sin(swellPhase+i)+4*i,0,.33,()=>{
          dot("#f5ffff7a",-5,1,24,2);dot(navy,0,-3,12,3);
          dot(i?gold:coral,9,-6,5,4);
          line(navy,3,-4,-3,6+12*sin(q),-5-10*max(0,cos(q)),13+21*sin(q),0);
          ring(20,0,(q/(2*PI))%1,25);
        });
      }
      // A seal surfaces briefly, then sinks into a spreading ring.
      const u=(t+4)%16/6;
      if(u>=.75&&u<1.24)ring(270,212,(u-.75)/.49,37,.65);
      if(u<1)at(245+28*u,212+bob*.25,0,.62,()=>{
        const lift=sin(PI*u);
        dot("#e0f9ff70",0,0,32*lift,1.8);
        g.save();g.beginPath();g.rect(-40,-40,80,40);g.clip();
        at(0,16-31*lift,.14*sin(3*t),1,()=>{
          dot(navy,0,10,8,17);dot(blue,1,0,9,8);dot("#887362",8,2,7,4);
          dot(navy,14,0,2);dot(white,4,-2,1.3);
        });g.restore();
      });
      if(this.dataset.people==="true")for(const i of [0,1]){
        const a=t*3+i*1.1;
        at(358+36*sin(.23*t)+i*27,220+bob*.23+i*7,0,.21,()=>{
          wake(0,0,35);dot(navy,0,0,23,4);dot(i?gold:coral,21,-6,7);
          line(navy,5,11,-3,10+13*sin(a),-6-14*max(0,cos(a)),13+23*sin(a),0);
        });
      }
    }
    if(sport==="whale"){
      const plume=(t+2)%7.6;
      if(plume<1.45&&!this.lite)for(let i=0;i<54;i++){
        const u=(plume+i*.018)/2.4;
        g.save();g.globalAlpha*=sin(PI*plume/1.45);
        dot("#e8ffff70",324+sin(i*6.9)*u*23+u*12*breeze,209-52*4*u*(1-u)+sin(i)*u*19,1.4*(1-u));g.restore();
      }
      const cycle=t%7.6,z=min(1,cycle/3.3),lift=4*z*(1-z);
      const pass=Math.floor(t/7.6)%4,breach=pass===0||pass===3;
      const arcHeight=[119,38,28,98][pass]+5*sin(3.1*z);
      if(cycle>3.1)ring(375,211,(cycle-3.1)/3.5,114,.72);
      at(288+86*z+16*sin(pass),210+bob*.36,0,pass===2?.76:1,()=>{
        const impact=(cycle-3.02)/1.8;
        if(impact>0&&impact<1&&!this.lite)for(let i=0;i<52;i++){
          const age=max(0,impact-i%7*.025);
          dot("#e2fbff99",sin(27*i)*age*120,-4*age*(1-age)*(14+i%19)*(breach?1:.42),2*(1-age)+.25);
        }
        wake(0,0,74);
        ring(-12,1,(cycle-3.05)/2.1,130);
        ring(0,3,(cycle-5.35)/2.2,80,.76);
        g.save();g.beginPath();g.rect(-150,-155,300,156);g.clip();
        if(cycle<3.3){
          at(0,44-arcHeight*lift,breach?-.95+z*(pass===3?1.76:2.4):.21*(2*z-1),1,()=>{
            path(grad(-28,28,"#4b758e","#0b2338","#081521","#8ea4ac"),
              "M-94 11 Q-41 -9 -31 -20 Q12 -38 48 -20 Q80 -9 73 6 Q63 25 19 27 Q-18 29 -63 11L-95 17Z",navy,1.5);
            path("#bed2ce","M-16 20 Q40 25 73 4Q60 35 -16 20");
            path(navy,"M2 6 Q20 27 -29 53 Q-13 34 -21 13Z M-83 14Q-108 2 -123 -19Q-99 -16 -83 9Q-102 40 -115 42 Q-109 17 -83 14");
            path(null,"M35 11 Q60 10 72 1","#a0c1c8",1.6);
            dot(white,34,6,1.6);
            for(let i=0;i<11;i++)dot("#c3b7a0",48+i*1.8,-17+i+sin(i)*1.5,1+i%3*.65);
          });
        }else if(cycle>5.3){
          const dive=(cycle-5.3)/2.3;
          at(17*dive,31-53*sin(dive*PI),.19*sin(t*3)+.24*dive,1-.22*dive,()=>{
            path(grad(-28,25,blue,navy),"M-11 36Q-6 4 -36 -5L-53 -27 Q-26 -26 0 -13 Q22 -27 54 -26 L32 -4Q8 3 11 36Z",navy,2);
            path(null,"M-51 -26Q-25 -25 0 -12 Q34 -27 52 -26","#98c8c9",2);
          });
        }
        g.restore();
        for(const i of [1,-1]){
          const crash=max(0,1-abs(cycle-3.12)*1.6)*(breach?1:.4);
          if(!breach&&z>.2&&z<.7)foam(44,-19,52,50*sin(PI*(z-.2)/.5),16,i);
          foam(i*28,2,100,9+60*crash,60,i);
          if(cycle>3.6&&cycle<5.3)foam(40,0,55,55*sin((cycle-3.6)*PI/1.7),18,i);
        }
      });
    }
    g.restore();
    if(living&&breeze<.8){
      const flight=(t+3)%32/16;
      if(flight<1)for(let i=0;i<3;i++){
        const x=960-flight*1080+24*i;
        at(x,84+9*sin(flight*6.2)+i*7+sin(2*t+i),-.1,.58-i*.08,()=>{
          const flap=sin(t*6.2+i)*max(0,cos(t*.85+i*.2));
          g.globalAlpha*=.7;
          line(navy,1.85,-11,-4+flap*8,-5,-4+flap*3,0,0,6,-5+flap*4,14,-6+flap*9);
        });
      }
    }
    if(people&&this.sand){
      const [centre,foot]=this.sand;
      const shoreY=x=>foot-(x-centre)*.08;
      if(busy&&breeze<.74){
        const anchor=centre+48;
        at(anchor,shoreY(anchor),0,.86,()=>{
          dot("#11293962",-5,1,31,3);
          line(navy,1.7,0,0,-4,-30);
          at(-4,-29,.05*sin(2*t)+.06*breeze,1,()=>{
            path("#fff5dd","M-29 0Q0 -28 29 0Q20 5 11 1Q1 6 -9 1Q-18 5 -29 0");
            path("#e65b39","M-29 0Q-19 -11 0 -14Q-13 -7 -9 1Q-18 5 -29 0 M0 -14Q14 -9 21 2L12 1Q7 -9 0 -14");
            dot(gold,0,-14,1.5);
          });
          dot(teal,9,-1,13,2);
        });
        const lap=(t+4)%24;
        if(lap<10){
          const x=centre+32-lap*10,a=t*8;
          at(x,shoreY(x)-3-abs(sin(a))*1.2,.07,-.25,()=>{
            g.globalAlpha*=smooth(lap)*smooth(10-lap);
            person([0,-30],.19,[[-15*cos(a),-3-10*max(0,sin(a))],[15*cos(a),-3-10*max(0,-sin(a))]],[[13*cos(a),-39],[-13*cos(a),-39]],coral,navy,true);
          });
        }
      }
      const phase=(t+8)%49;
      if(phase<24)for(const i of [0,1]){
        const x=centre-68+phase*3.4+i*13,q=t*4.2+i;
        at(x,shoreY(x)+3+.4*i,-.065,.25+.02*i,()=>{
          g.globalAlpha*=smooth(phase/3)*smooth((24-phase)/3);
          dot(shade,-3,1,19,3);
          person([0,-32],.04,[[-8*cos(q),-3-3*max(0,sin(q))],[8*cos(q),-3-3*max(0,-sin(q))]],[[7*cos(q),-34],[-7*cos(q),-34]],i?gold:teal,navy,true);
        });
      }
    }
    if(["dog","family","photo","run","fish"].includes(sport)){
      // An oscillating edge leaves a glossy band between the foam and dry sand.
      const wash=(t/(6.4+sea*4))%1;
      const reach=wash<.35?sin(wash/.35*PI/2):cos((wash-.35)/.65*PI/2);
      const edge=x=>291-.109*(x-320)+max(0,340-x)*.13+3*sin(x*.034+t*2)+4*sin(t*1.3+x*.01)+reach*(7+sea*6);
      g.beginPath();g.moveTo(250,316);
      for(let x=250;x<=910;x+=5)g.lineTo(x,edge(x));
      g.lineTo(910,316);g.closePath();
      const sand=g.createLinearGradient(648,251,653,305);
      [warm?"#ae8177":"#85acb1",warm?"#d99764":"#f0cc92",warm?"#aa5c42":"#d79e68"].forEach((c,i)=>sand.addColorStop(i*.5,c));
      g.fillStyle=sand;g.fill();
      const wet=g.createLinearGradient(0,249,0,300);
      wet.addColorStop(0,"#468ea577");wet.addColorStop(1,"#ffffff06");
      g.fillStyle=wet;g.fill();
      // A wet border retreats behind the leading foam. Fine sand blows inland.
      for(let i=0;i<104;i+=this.lite?3:1){
        const x=390+i*101%510;
        const y=edge(x)+5+4*sin(x*.02+t*1.4);
        dot("#fff7d45e",x,y,4+sin(x)*2,.65,-.12);
        if(!this.lite&&breeze>.18){
          const u=(i*.379+t*(.21+breeze*.44))%1;
          const px=410+(i*37%380)+u*86;
          dot("#fff5d16e",px,edge(px)+17+i%23-12*sin(u*PI)*breeze,1+3*breeze,.42,-.09);
        }
      }
      for(let i=0;i<196;i++){
        const x=303+i*137%600,y=edge(x);
        dot("#edffffa8",x,y+2*sin(t*3+i),1+i%5,.6+i%3*.45);
        dot(i%3?"#74391944":"#fff6cc88",x,y+6+i*43%44,1+i%3,.55);
      }
    }
    // Redraw the figure below its feet and break up its reflection with ripples.
    const onSand=(x,y,angle,size,draw)=>{
      if(!this.lite){
        g.save();g.translate(x,y+1);g.scale(size,-abs(size)*.55);
        g.globalAlpha=.28;g.rotate(-angle);
        draw(true);
        g.restore();
        for(let i=1;i<23;i+=2)dot("#fff0ca44",x+17*sin(t*2+i),y+i,2+2*cos(i+t),.74);
        if(warm)dot("#512c284a",x-24,y+1,55,3,.07);
      }
      at(x,y,angle,size,()=>draw(false));
    };
    if(sport==="dog"||sport==="run"){
      const run=sport==="run",rate=run?9.7:5.6;
      // Advance one stride per cycle. Enter from the distant strand.
      // Integrate the stride over a sniffing pause, keeping planted feet still.
      const lap=t%10,rest=run?0:Math.min(1.8,max(0,lap-3.1));
      const sniff=run?0:min(1,rest*3,max(0,(5.2-lap)*3));
      const pace=run?t+.075*pulse+.033*sin(2.4*t):t-1.8*Math.floor(t/10)-rest;
      const a=pace*rate, distance=run?144:65;
      const x=454+((pace-.92)*distance+82)%505,y=282-.083*(x-620)+2*sin(.8*t);
      onSand(x,y,-.055,1.07+(x-454)*.00065,()=>{
        g.globalAlpha*=max(0,min(1,(x-454)/55));
        const bob=cos(a-.6)**2*(run?5.8:2.5)*(1-sniff)+.65*sin(a*.5);
        if(!this.lite){
          const step=(a/PI)%1;
          for(let i=0;i<8;i++){
            const u=(step+i*.029)%1;
            dot("#ebd6b27a",-9-u*(run?32:17)+i*.5,1-(run?8:4)*sin(PI*u)*(1-i/9),.85*(1-u));
          }
        }
        dot(shade,-14,1,38,4);
        for(let i=0;i<6;i++){
          const v=(a/PI)%1+i;
          const heel=-v*distance*PI/rate/(1.07+(x-454)*.00065),toe=2+sin(i*3)*2;
          if(-heel<x-444){
            g.save();g.globalAlpha*=max(0,1-v/6);
            dot("#784a3977",heel,toe,3.5,1.4);
            dot("#784a3960",heel+5,toe-1,2.6,1.7);g.restore();
          }
        }
        if(run&&abs(sin(a))<.5)foam(-10,-1,9,5,11);
        if(!run)for(let i=0;i<7;i++){
          const x=58-((pace*distance+i*14)%98),y=4+(i%2)*2;
          dot("#65453155",x,y,1.9,1.25);
          dot("#65453155",x+2,y-1,.88);
        }
        const foot=i=>{
          const p=((a+(i<0?PI:0))/(2*PI))%1;
          const stance=run?.34:.54,stride=distance*2*PI/rate/(1.07+(x-454)*.00065);
          const swing=max(0,(p-stance)/(1-stance));
          const advance=swing*swing*(3-2*swing);
          return [stride*(stance/2-p+advance),-2-sin(swing*PI)*(run?23:8)];
        };
        const hand=i=>{
          // Counter-swing the shoulders. Keep the elbows flexed through the stride.
          const swing=i*cos(a-1.15),angle=(run?.79:.55)*swing-.16;
          const elbow=[(run?4.8:1.25)+13*sin(angle),-54-bob+13*cos(angle)];
          const forearm=angle+(run?1.64:.57);
          const target=[elbow[0]+13*sin(forearm),elbow[1]+13*cos(forearm)];
          target.elbow=elbow;
          return target;
        };
        const lead=run?hand(-1):[21,-49-bob];
        person([0,-33-bob],run?.23:.06,[foot(-1),foot(1)],[hand(1),lead],run?coral:teal,blue,true);
        if(!run){
          const pounce=max(0,sin(2.1*t))**9*(1-sniff);
          const dog=61+14*sin(pace*2)+8*pulse+10*pounce,lift=(1-sniff)*(abs(cos(a*1.55))*4+9*max(0,sin(2.1*t))**9);
          g.beginPath();g.moveTo(...lead);g.quadraticCurveTo(40,-21-7*pulse,dog+8,-19-lift);
          g.strokeStyle=navy;g.lineWidth=1.4;g.stroke();
          at(dog,-lift,0,1,()=>{
            dot(shade,2,2+lift,24,2);
            for(const i of [-1,1])for(const j of [-1,1]){
              const f=sin(a*1.55)*i*j*(1-sniff)+i*.47*pounce;
              line(j>0?"#774025":"#b56224",3.7,i*8,-14,i*9+f*6,-7,i*9+f*8,-1,i*9+f*8+2,-1);
            }
            dot("#ad5222",0,-15,15,7,-.1);dot(gold,10,-18,6,7);
            line("#aa4818",4,-11,-16,-18,-21,-20+3*sin(t*11),-28+sin(t*11)*3);
            const lower=sniff*(15+sin(7*t));
            line("#b95725",8,9,-15,14+sniff*3,-22+lower);
            g.save();g.translate(3*sniff,lower);dot("#c96a21",14,-23,6.5);dot("#ffcc75",20,-21,5,3);dot(navy,24,-22,1.6);
            dot(navy,17,-25,1);dot("#6a2e14",10,-23,3,6,.3+sin(t*10)*.3);
            g.restore();line(coral,2,9,-21+sniff*9,15,-16+sniff*4);
          });
        }
      });
    }
    if(sport==="fish"||sport==="photo"){
      const anchor=this.zone?.[4]*10||628;
      onSand(anchor,275-(anchor-628)*.09,0,-1.36,()=>{
        dot(shade,-8,0,39,4);
        const fish=sport==="fish",s=sin(t*1.9+.6*pulse);
        const loop=(t+.7)%6.8,cast=max(0,sin(min(1,loop/1.7)*PI))**3;
        const flex=sin(6*loop)*cast*15+sin(14*loop)*Math.exp(-3*max(0,loop-1.3))*cast*5;
        const crouch=(fish?5*cast:11*max(0,pulse)**2)+1.6*gustLoad+1.1*sin(2.5*t);
        person([0,-36+crouch],fish?.04+cast*.18:.26+.09*s,[[-9,-2],[11,-2]],
          fish?[[18,-51],[22,-57]]:[[22,-65],[19,-54]],fish?gold:coral,blue,true);
        if(fish){
          const tug=loop>3?max(0,sin(4*loop))**6*sin(PI*(loop-3)/3.8):0;
          const endX=42+cast*60+11*tug,endY=-138+cast*54+8*tug;
          line(navy,3,14,-45,22,-57);
          g.beginPath();g.moveTo(22,-57);g.quadraticCurveTo(26+cast*56+flex,-115+flex,endX,endY);
          g.strokeStyle=navy;g.lineWidth=1.7;g.stroke();
          dot(navy,23,-48,4);dot(white,23,-48,2);line(navy,1,23,-48,23+4*cos(t*8),-48+4*sin(t*8));
          const flight=min(1,loop/1.65);
          const retrieve=max(0,loop-1.65)/5.15;
          const x=152+53*(1-cos(flight*PI))*.5-53*retrieve+2.3*sin(retrieve*PI*6),y=-42+bob-94*4*flight*(1-flight);
          ring(x,-42,(loop-1.6)/1.4,22);
          if(loop>1.5&&loop<1.92)foam(x,-42,16,7,8);
          g.beginPath();g.moveTo(endX,endY);g.quadraticCurveTo((endX+x)/2+8*breeze,(endY+y)/2+14+18*cast-10*tug+4*sin(t*2),x,y);
          g.strokeStyle="#fff9dc";g.lineWidth=1;g.stroke();
          dot(white,x,y,8,1.5);dot(coral,x,y-3,3,4);
        }else{
          for(const x of [12,29,43])line(navy,2,26,-59,x,0);
          line(blue,4,26,-55,26,-63);
          line(navy,10,18,-65,36,-65);
          line(navy,7,19,-70,24,-70);
          line(teal,2,32,-69,32,-61);
          const focus=max(0,s)**14;
          dot("#e7b149",19,-67,1.45*focus+.05);
          line(navy,1.4,24,-54,29+2*pulse,-47,31+4*pulse,-44);
          if(focus>.2)ring(36,-65,1-focus,8,.45);
          dot("#51ddee",35,-65,2.5,4);
          dot("#fff9",36,-66,1+focus*2,1.4);
          if(focus>.6)dot("#fff2",37,-65,10*focus,7*focus);
          line(navy,1.3,18,-60,15,-43+2*pulse,9,-53);
          if(pulse>.3)at(-12,-40,.16,1,()=>{dot(navy,0,0,6,4);dot("#8de0ed",0,0,4,2.5)});
          at(-4,-48,.13,1,()=>{dot(navy,-6,-4,8,12);line(blue,3,-9,-7,-8,1)});
        }
      });
    }
    if(sport==="family"){
      const anchor=this.zone?.[4]*10||644;
      onSand(anchor,271-(anchor-644)*.09,0,1.1,()=>{
        dot(shade,-22,1,83,7);
        path(coral,"M-80 0 L3 -5 19 7 -63 12Z");
        for(let i=0;i<5;i++)line(white,5,-74+16*i,1,-62+16*i,10);
        line(navy,3,-38,1,-27,-86);line(white,1,-37,0,-26,-86);
        at(-28,-83,.11+(.025+.05*gustLoad)*sin(t*(2+breeze)),1,()=>{
          for(let i=0;i<6;i++)at(0,0,0,1,()=>{
            const x=-65+i*22;
            g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.81,1,x,28);
            g.quadraticCurveTo(x+10,38+sin(t*5+i)*3,x+22,28);g.quadraticCurveTo((x+22)*.81,1,0,0);
            g.fillStyle=i%2?white:teal;g.fill();
          });
          dot(gold,0,0,4);
        });
        at(-45,-1,0,.76,()=>person([0,-8],-.38,[[27,-2],[31,-3]],[[14,-17],[12,-25+3*sin(t*3)]],coral,skin,true));
        at(8,-2*max(0,pulse),.085*sin(t*2),-.54,()=>person([0,-18],.2,[[-12,-3],[12,-3]],[[17,-27+7*sin(t*4)],[20,-24+8*pulse]],gold,skin));
        at(49,5,0,1,()=>{
          dot(shade,0,0,32,4);
          path(grad(-27,2,"#ffe1a2","#bb6a30"),"M-24 0L-21 -18H-10V-26H10V-18H20L24 0Z","#a36734");
          dot("#81421e",0,-4,5,7);line(navy,1,0,-26,0,-44);
          g.beginPath();g.moveTo(0,-44);g.quadraticCurveTo(9,-46+sin(t*5)*3,14+3*breeze,-39+2*sin(t*5-.8));g.lineTo(0,-36);g.fillStyle=coral;g.fill();
        });
        const arc=(t*1.08+.14*sin(t*1.2))%1;
        const bx=92+25*sin(t*2)+7*pulse;
        dot(shade,bx,4,12-6*sin(PI*arc),2);
        at(132+18*sin(t*2),5-5*max(0,cos(arc*2*PI)),0,-.58,()=>person([0,-33],.18,[[12*cos(t*6),-7*max(0,sin(t*6))],[-12*cos(t*6),-7*max(0,-sin(t*6))]],[[22,-35+10*sin(t*4)],[28,-23+12*cos(t*4)]],teal,skin,true));
        at(bx,-9-(16+7*pulse)*4*arc*(1-arc),t*2,1,()=>{
          const squash=.14*max(0,1-12*min(arc,1-arc));
          g.scale(1+squash,1-squash);
          dot(white,0,0,13);path(coral,"M0 -13Q-14 0 0 13Q14 0 0 -13");dot(gold,0,0,3);
        });
      });
    }
  }
}
if(!customElements.get("bwza-action")) customElements.define("bwza-action",BeachAction);
