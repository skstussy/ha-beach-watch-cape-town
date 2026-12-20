// Local illustrations in a 900 × 300 scene. Share surf's visibility and motion controls.
class BeachAction extends customElements.get("bwza-surf") {
  setup() {
    this.heightUnits=300;
    this.paths=new Map();
    this.epoch=performance.now()/1000;
  }
  paint(time) {
    const g=this.ctx,{sport,wind,swell,light}=this.dataset;
    const {sin,cos,PI,max,min,abs,sqrt,hypot}=Math;
    const breeze=min(1,+wind/28), sea=min(1,+swell/3), warm=/sunrise|sunset/.test(light);
    const t=(time?time-this.epoch:0)*(.88+.28*breeze)+1.25;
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
      const u=x+dx/2-dy*k,v=y+dy/2+dx*k;
      line(c,w,x,y,u,v);line(tip,.72*w,u,v,...b);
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
          line(skin,6,0,-23,0,-29);
          at(0,-31,-lean*.65,1,()=>{
            path(skin,"M-5 -1Q-5 -8 2 -6Q6 -6 6 -1L8 1 6 2 5 6 0 6-4 3Z");
            path(navy,"M-5 3Q-11 -8 0 -8 Q7 -8 6 -3 L1 -3 -2 2Z");
            line("#14283a",2,1,-1,6,-1);
            if(cap){dot(gold,0,-5,6,4);line(gold,2,3,-4,10,-4)}
          });
        });
        limb(s,hand,13,1,5.4,i?blue:shirt,i?navy:skin);
        dot(skin,...hand,2.6);
      }
    };
    const foam=(x,y,count,height,spread,dir=-1)=>{
      g.save();
      for(let i=0;i<count;i+=this.lite?2:1){
        const u=(i*.618+t*(1.05+i%9*.09))%1;
        g.globalAlpha=(1-u)*.94;
        const dx=dir*spread*u*(.18+(i*17%37)/41);
        const dy=4*u*(1-u)*height*(.15+(i*7%29)/36);
        dot(white,x+dx,y-dy+3*sin(i*4),.6+i%5*.28,1.1+i%4*.38,u*dir);
      }
      g.restore();
    };
    const wake=(x,y,w)=>{
      dot(shade,x,y+3,w,4);
      for(let i=0;i<24;i++){
        const f=(i*.63+t*.87)%1;
        dot(i%2?white:"#78f5e1aa",x+w*(.5-2*f),y+sin(7*i+f*5)*f*7,1+9*(1-f),.7);
      }
    };
    const board=(size=1)=>at(0,0,0,size,()=>{
      path(white,"M-47 -4Q0 0 51 -7 Q47 4 -42 2Z",navy,1.4);
      line(coral,2,-36,0,10,0,38,-3);
      line(gold,2,31,-4,43,-5);
    });
    const bob=sin(t*2.65)*(1+sea*5)+sin(t*4.8)*1.5;
    // A tracking view keeps each rider in frame while the swell passes.
    const ride=(fn)=>{
      const paddle=sport==="kayak"||sport==="sup";
      const a=t*(paddle?.32:.69)-1.44,k=cos(a);
      at(298+136*sin(a),222+13*k+bob,0,.94+.1*k,fn);
    };
    if(["kite","surf","sail"].includes(sport)){
      ride(()=>{
        const jump=sport==="kite"?max(0,sin(t*2-1))**2*(28+34*breeze):0;
        const carve=sin(t*3),tilt=.08*carve;
        wake(0,0,55);
        if(jump<6)foam(-28,0,68,16+sea*16,76);
        if(sport==="surf"){
          at(-2,4,0,1,()=>{
            path(grad(-23,21,"#edffffdd","#23c5bfbb","#07587580","#16708700"),
              "M-170 14Q-115 2 -84 -16 Q-49 -36 -10 -12 Q-46 -20 -35 -2 Q-28 10 68 20 L-168 21Z");
            path(null,"M-125 3 Q-68 -42 -19 -16 Q-48 -22 -37 -4",white,3);
            foam(-34,-17,70,11,80);
          });
        }
        at(0,-jump,tilt-jump*.004,1,()=>{
          board(sport==="kite"?.83:1.15);
          const feet=[[-16,-5],[16,-6]];
          if(sport==="surf"){
            person([-6,-31+carve*4],.34+tilt,feet,[[-21,-45+carve*10],[28,-52-carve*8]],teal);
          }else if(sport==="sail"){
            const rake=-.13+.11*sin(t*1.75);
            at(18,-4,rake,1,()=>{
              path(grad(-137,0,coral,gold,"#fffdea88","#19b7bbcc"),"M0 0 Q18 -71 5 -134 Q-37 -119 -53 -58 L-48 -38Z",navy,2);
              path(coral,"M4 -133 Q-25 -118 -37 -96L7 -105Z M-50 -38 L0 0 4 -28Z");
              path(navy,"M8 -109L-30 -104 -40 -94 9 -100Z M-47 -70 L10 -75 10 -69 -49 -62Z");
              line(white,2,1,-4,9,-67,5,-132);
              line(navy,3,-52,-47,8,-54);
              line(white,1.4,-43,-83,7,-90);
            });
            person([-21,-31],-.44,feet,[[-13,-53],[-6,-56]],coral);
          }else{
            person([-9,-34+jump*.17],-.42,feet,[[-2,-60],[2,-52]],coral);
            const sweep=sin(t*1.3);
            const x=80+sweep*51,y=-159+jump*.68+19*sweep*sweep;
            const angle=.32+.38*sweep;
            line(navy,3,-5,-64,6,-50);
            for(const i of [-1,1]){
              const u=x+55*i*cos(angle)-17*sin(angle),v=y+55*i*sin(angle)+17*cos(angle);
              line(navy,.9,i*4,-57+i*5,u,v);
              line("#fff9",.8,0,-55,u-i*21,v-20);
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
        const kayak=sport==="kayak",a=t*(kayak?3.7:2.45),dx=sin(a);
        wake(0,0,76);
        at(0,0,bob*.013,1,()=>{
          if(kayak){
            path(grad(-16,4,gold,coral,"#920e19"),"M-75 -12Q-5 -19 75 -15Q58 7 -53 3Z",navy,1.6);
            dot(navy,1,-14,26,4);
            line(white,1.4,-61,-7,43,-8,67,-12);
            const angle=cos(a)*.96;
            const grip=i=>[11+dx*5+i*13*cos(angle),-33+i*13*sin(angle)];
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
            const angle=.46*dx;
            const grip=i=>[17+i*sin(angle),-62+i*cos(angle)];
            person([0,-38],.18+.12*cos(a),[[-10,-5],[7,-6]],
              cos(a)>0?[grip(22),grip(0)]:[grip(0),grip(22)],teal,blue,true);
            at(17,-62,-angle,1,()=>{
              line(navy,3,0,0,0,60);line(white,1,1,4,1,53);
              path(coral,"M0 52Q7 55 5 70Q0 72 -5 70Q-6 55 0 52",navy,1);
            });
            if(cos(a)<0)foam(grip(63)[0],0,24,7,18);
          }
        });
      });
    }
    if(sport==="swim"||sport==="snorkel"){
      const dive=sport==="snorkel",a=t*(dive?3:5);
      at(227+102*sin(t*.39),233+bob,0,1.17,()=>{
        wake(0,0,55);
        if(dive){
          dot("#01718d77",-9,14,77,15);
          for(let i=0;i<5;i++){
            const x=-69+(i*37+t*14)%112,y=20+i*5+sin(t+i);
            dot("#00375499",x,y,7,2.7);
            line("#00375499",2,x-9,y-2,x-6,y,x-9,y+2);
          }
        }
        for(const i of [-1,1]){
          const y=3+i*7*sin(a*2);
          limb([-13,2],[-46,y],17,1,6,blue);
          if(dive)line(i<0?gold:teal,6,-46,y,-66,y*1.7);
        }
        dot(navy,1,1,24,7);
        line(teal,2,-7,-4,9,-5);
        if(!dive)for(const i of [0,PI]){
          const x=13-26*cos(a+i),y=1-15*sin(a+i);
          limb([13,0],[x,y],15,cos(a+i)>0?1:-1,6,skin);
          dot(skin,x,y,4,2);
        }
        dot(skin,26,-3,8,7);
        dot(dive?navy:coral,24,-6,8,5,-.4);
        line(navy,3,26,-3,33,-5);line(white,1,30,-4,33,-5);
        if(dive){
          line(navy,3,31,0,24,-19,20,-21);line(coral,4,24,-19,20,-21);
          for(let i=0;i<10;i++){
            const u=(i*.61+t*.9)%1;
            dot("#ffffffbb",34+4*sin(i+u*5),10-17*u,1+i%3*.4);
          }
        }
        dot("#048eaa88",0,7,60,6);line("#e2fffbce",1.5,-34,3,12,2,42,1);
        foam(-46,2,36,dive?6:14,21);
        if(!dive)foam(36,1,22,8,18);
      });
    }
    if(sport==="whale"){
      const cycle=t%7.6,z=min(1,cycle/3.3),lift=sin(PI*z);
      at(288+86*z,210+bob*.36,0,1,()=>{
        wake(0,0,74);
        g.save();g.beginPath();g.rect(-150,-155,300,156);g.clip();
        if(cycle<3.3){
          at(0,44-119*lift,-.95+z*2.4,1,()=>{
            path(grad(-28,28,"#4b758e","#0b2338","#081521","#8ea4ac"),
              "M-94 11 Q-41 -9 -31 -20 Q12 -38 48 -20 Q80 -9 73 6 Q63 25 19 27 Q-18 29 -63 11L-95 17Z",navy,1.5);
            path("#bed2ce","M-16 20 Q40 25 73 4Q60 35 -16 20");
            path(navy,"M2 6 Q20 27 -29 53 Q-13 34 -21 13Z M-83 14Q-108 2 -123 -19Q-99 -16 -83 9Q-102 40 -115 42 Q-109 17 -83 14");
            path(null,"M35 11 Q60 10 72 1","#a0c1c8",1.6);
            dot(white,34,6,1.6);
            for(let i=0;i<11;i++)dot("#c3b7a0",48+i*1.8,-17+i+sin(i)*1.5,1+i%3*.65);
          });
        }else if(cycle>5.3){
          at(0,22-44*sin((cycle-5.3)*PI/2.3),.14*sin(t*3),1,()=>{
            path(grad(-28,25,blue,navy),"M-11 36Q-6 4 -36 -5L-53 -27 Q-26 -26 0 -13 Q22 -27 54 -26 L32 -4Q8 3 11 36Z",navy,2);
            path(null,"M-51 -26Q-25 -25 0 -12 Q34 -27 52 -26","#98c8c9",2);
          });
        }
        g.restore();
        for(const i of [1,-1]){
          const crash=max(0,1-abs(cycle-3.12)*1.6);
          foam(i*28,2,100,9+60*crash,60,i);
          if(cycle>3.6&&cycle<5.3)foam(40,0,55,55*sin((cycle-3.6)*PI/1.7),18,i);
        }
      });
    }
    if(["dog","family","photo","run","fish"].includes(sport)){
      // A thin sunlit strand along the bottom joins the various shoreline angles.
      path(grad(249,300,warm?"#e99861":"#fdd69a",warm?"#ae6048":"#d69d68"),
        "M261 301Q398 276 542 265T900 229V301Z");
      path(null,"M269 300Q405 276 542 265T900 229","#fff2ceaa",2);
      for(let i=0;i<160;i++)dot(i%3?"#74391944":"#fff6cc77",475+i*137%425,277+i*43%24,1+i%3,.55);
    }
    if(sport==="dog"||sport==="run"){
      const run=sport==="run",rate=run?9.7:5.6;
      // Advance one stride per cycle. Enter from the distant strand.
      const a=t*rate, distance=run?144:65;
      const x=454+((t-.92)*distance+82)%505,y=282-.083*(x-620);
      at(x,y,-.055,1.07+(x-454)*.00065,()=>{
        g.globalAlpha=min(1,(x-454)/55);
        const bob=abs(cos(a))*(run?5:2);
        dot(shade,-14,1,38,4);
        for(let i=0;i<6;i++){
          const v=(a/PI)%1+i;
          if(v*20<x-444)dot("#784a3977",-v*(run?37:27),2+sin(i*3)*2,4,1.2);
        }
        const foot=i=>[i*sin(a)*(run?21:15),-2-max(0,i*cos(a))*(run?23:8)];
        const hand=i=>[9-i*sin(a)*(run?16:13),-72+(run?10:23)-bob-i*cos(a)*5];
        const lead=run?hand(-1):[21,-49-bob];
        person([0,-33-bob],run?.23:.06,[foot(-1),foot(1)],[hand(1),lead],run?coral:teal,blue,true);
        if(!run){
          const dog=66+10*sin(t*2),lift=abs(cos(a*1.55))*4;
          line(navy,1.4,...lead,41,-29,dog+8,-19-lift);
          at(dog,-lift,0,1,()=>{
            dot(shade,2,2+lift,24,2);
            for(const i of [-1,1])for(const j of [-1,1]){
              const f=sin(a*1.55)*i*j;
              line(j>0?"#774025":"#b56224",3.7,i*8,-14,i*9+f*6,-7,i*9+f*8,-1,i*9+f*8+2,-1);
            }
            dot("#ad5222",0,-15,15,7,-.1);dot(gold,10,-18,6,7);
            line("#aa4818",4,-11,-16,-18,-21,-20+3*sin(t*11),-28+sin(t*11)*3);
            dot("#c96a21",14,-23,6.5);dot("#ffcc75",20,-21,5,3);dot(navy,24,-22,1.6);
            dot(navy,17,-25,1);dot("#6a2e14",10,-23,3,6,.3+sin(t*10)*.3);
            line(coral,2,9,-21,15,-16);
          });
        }
      });
    }
    if(sport==="fish"||sport==="photo"){
      at(628,281,0,-1.36,()=>{
        dot(shade,-8,0,39,4);
        const fish=sport==="fish",s=sin(t*1.9),cast=max(0,s)**3;
        person([0,-36],fish?.04+cast*.18:.26+.09*s,[[-9,-2],[11,-2]],
          fish?[[18,-51],[22,-57]]:[[22,-65],[19,-54]],fish?gold:coral,blue,true);
        if(fish){
          const endX=42+cast*60,endY=-138+cast*54;
          line(navy,3,14,-45,22,-57);
          g.beginPath();g.moveTo(22,-57);g.quadraticCurveTo(26+cast*56,-115,endX,endY);
          g.strokeStyle=navy;g.lineWidth=1.7;g.stroke();
          dot(navy,23,-48,4);dot(white,23,-48,2);
          const x=170+24*sin(t*1.9-1),y=-42+bob;
          g.beginPath();g.moveTo(endX,endY);g.quadraticCurveTo(156,-94+cast*30,x,y);
          g.strokeStyle="#fff9dc";g.lineWidth=1;g.stroke();
          dot(white,x,y,8,1.5);dot(coral,x,y-3,3,4);
        }else{
          for(const x of [12,29,43])line(navy,2,26,-59,x,0);
          line(blue,4,26,-55,26,-63);
          line(navy,10,18,-65,36,-65);
          line(navy,7,19,-70,24,-70);
          line(teal,2,32,-69,32,-61);
          if(s>.94)dot(white,37,-65,4+3*s,2.3);
          at(-4,-48,.13,1,()=>{dot(navy,-6,-4,8,12);line(blue,3,-9,-7,-8,1)});
        }
      });
    }
    if(sport==="family"){
      at(644,276,0,1.1,()=>{
        dot(shade,-22,1,83,7);
        path(coral,"M-80 0 L3 -5 19 7 -63 12Z");
        for(let i=0;i<5;i++)line(white,5,-74+16*i,1,-62+16*i,10);
        line(navy,3,-38,1,-27,-86);line(white,1,-37,0,-26,-86);
        at(-28,-83,.11+.05*sin(t*(2+breeze)),1,()=>{
          for(let i=0;i<6;i++)at(0,0,0,1,()=>{
            const x=-65+i*22;
            g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.81,1,x,28);
            g.quadraticCurveTo(x+10,38+sin(t*5+i)*3,x+22,28);g.quadraticCurveTo((x+22)*.81,1,0,0);
            g.fillStyle=i%2?white:teal;g.fill();
          });
          dot(gold,0,0,4);
        });
        at(-45,-1,0,.76,()=>person([0,-8],-.38,[[27,-2],[31,-3]],[[14,-17],[12,-25+3*sin(t*3)]],coral,skin,true));
        at(8,0,0,-.54,()=>person([0,-18],.2,[[-12,-3],[12,-3]],[[17,-27+7*sin(t*4)],[20,-24]],gold,skin));
        at(49,5,0,1,()=>{
          dot(shade,0,0,32,4);
          path(grad(-27,2,"#ffe1a2","#bb6a30"),"M-24 0L-21 -18H-10V-26H10V-18H20L24 0Z","#a36734");
          dot("#81421e",0,-4,5,7);line(navy,1,0,-26,0,-44);
          line(coral,6,1,-41,13,-40+2*sin(t*4));
        });
        at(94+13*sin(t*2),-7-19*abs(sin(t*3)),t*2,1,()=>{
          dot(white,0,0,13);path(coral,"M0 -13Q-14 0 0 13Q14 0 0 -13");dot(gold,0,0,3);
        });
      });
    }
  }
}
if(!customElements.get("bwza-action")) customElements.define("bwza-action",BeachAction);
