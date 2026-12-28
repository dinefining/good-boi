// What he does with his time. He has energy that running spends and resting gives back, he gets
// calmer the longer he is left alone, and nothing happens again until a good while has passed.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{min,max,hypot,random:R}=Math,clamp=(x,a,b)=>max(a,min(b,x)),pick=o=>{let s=0;for(const k in o)s+=max(0,o[k]);let q=R()*s;for(const k in o)if((q-=max(0,o[k]))<0)return k;return null},bt=(a,b)=>a+R()*(b-a);
export class Mind{
 // d dog, f follow, spot the "spots something" play, tp where he wants to be, ways into the scene in o
 constructor(d,f,spot,tp,o){Object.assign(this,{d,f,spot,tp,o,e:.8,n:'',q:0,next:3.5,t:0,dur:0,then:[],seat:[0,0],calm:0,run:0,wake:0,treat:3,eye:null,ecd:4,wcd:bt(18,40),vcd:bt(45,90),idle:0,grin:0,wag:0,joy:0,fuss:0,glad:0,came:0,cd:{roll:2,spot:2,bow:2,nap:50,chase:2,amble:14}})}
 get busy(){return this.n!=''}
 dist(){return hypot(this.tp.x-this.d.x,this.tp.z-this.d.z)}
 can(n){return!(this.cd[n]>0)}
 go(n,then=[]){const d=this.d;this.then=then;this.t=0;this.on=0;this.wake=0;this.seat=[this.tp.x,this.tp.z];
  if(n=='spot'){if(!this.o.spot()){this.n='';this.next=this.q+.6;return false}this.cd.spot=bt(70,130);this.last=n;this.n=n;return true}
  // his place is where you left him: whatever he gets up to, it goes on around there
  if(n=='chase'||n=='amble'||n=='back'){this.anc=this.anc||[d.x,d.z];const c=this.c={t:0,wt:0,a:R()*6.3,s:R()<.5?-1:1,dur:bt(8,14),i:0,wait:0,pts:[]};
   if(n=='chase'){c.b=this.o.lead();if(!c.b||!this.way(c)){if(c.b)c.b.lead=0;this.n='';this.next=this.q+1;return false}this.cd.chase=bt(50,110)}
   else{for(let k=n=='back'?0:R()<.55?1:2;k>0;k--){const p=this.near(.9,2.1);if(p)c.pts.push(p)}const p=this.near(0,.45);if(p)c.pts.push(p);if(!c.pts.length){this.n='';this.next=this.q+1;return false}this.cd.amble=bt(35,80)}
   this.last=n;this.n=n=='chase'?n:'amble';return true}
  if(n=='stand'){d.act_('stand');this.n='stand';return true}
  // he never settles with his back to you: a small unhurried circle first, then down
  {const y=wrap(d.yaw);if(d.up&&n!='bow'&&Math.abs(y)>1.72){this.n='turn';this.to=[n,then,Math.sign(y)*bt(.75,1.35)];return true}}
  this.n=n;d.act_(n);const e=this.e;
  this.dur=n=='sit'?bt(6,12):n=='lie'?bt(9,18)+(1-e)*14:n=='nap'?bt(20,42)+(1-e)*15:0;if(this.calm<70&&n!='nap')this.dur*=.6;
  if(n=='roll')this.cd.roll=bt(80,170);if(n=='nap')this.cd.nap=bt(110,220);if(n=='bow')this.cd.bow=bt(70,140);if(n!='sit'||!this.last)this.last=n;return true}
 near(r0,r1){this.anc=this.anc||[this.d.x,this.d.z];for(let i=0;i<24;i++){const a=R()*6.283,l=r0+(r1-r0)*R(),x=this.anc[0]+Math.sin(a)*l,z=this.anc[1]+Math.cos(a)*l*.8;if(this.o.fits(x,z))return[x,z]}return null}
 // where the butterfly leads him next: loosely round his place
 way(c){this.anc=this.anc||[this.d.x,this.d.z];for(let i=0;i<16;i++){c.a+=c.s*bt(.6,1.3);const l=bt(1.0,2.3),x=this.anc[0]+Math.sin(c.a)*l,z=this.anc[1]+Math.cos(c.a)*l*.75;if(this.o.fits(x,z)&&(i>10||hypot(x-this.d.x,z-this.d.z)>1.3)){c.b.home=[x,z,.5];c.b.tn=0;c.w=[x,z];c.wt=bt(2,3.4);if(R()<.2)c.s*=-1;return true}}return false}
 // stop where he is
 stay(){const d=this.d;this.tp.set(d.x+Math.sin(d.yaw)*.5,0,d.z+Math.cos(d.yaw)*.5);this.n='';this.q=0;this.f.go=false}
 // someone asked for it: get there the way he would
 ask(n){this.rq=n;this.rt=0}
 thrill(t){this.joy=max(this.joy,t);this.wag=max(this.wag,t+1);this.grin=max(this.grin,t+1)}
 // from standing
 // you are only here for a moment, so he saves his best for it: fresh, and ready to play twice before he settles
 greet(){this.glad=1;this.e=max(this.e,.8);for(const k in this.cd)this.cd[k]=min(this.cd[k],2);this.treat=3}
 choose(){const e=this.e,away=this.calm>9;
  if(this.treat>0&&e>.35){this.treat--;const k=pick({roll:away&&this.can('roll')&&this.last!='roll'?1:0,bow:this.can('bow')&&this.last!='bow'?.6:0,spot:this.can('spot')&&this.last!='spot'?1:0,chase:this.can('chase')&&this.last!='chase'?1.3:0});if(k){this.go(k);return}}if(away&&this.anc&&hypot(this.d.x-this.anc[0],this.d.z-this.anc[1])>1.15&&R()<.75&&this.go('back'))return;this.go(pick({sit:1,lie:.25+1.3*(1-e)+(away?.25:0),roll:away&&this.can('roll')&&e>.35&&this.last!='roll'?.45:0,spot:this.can('spot')&&e>.45&&this.last!='spot'?.6:0,chase:away&&this.can('chase')&&e>.35?1.3:0,amble:away&&this.can('amble')&&e>.2?1:0})||'sit')}
 // one thing leads to another
 after(n){const e=this.e,still=this.calm>70,fun=this.calm>9&&!still?1:0;let k;const out=this.o.off();
  if(n=='sit')k=pick({lie:.35+.7*(1-e),nap:still&&this.can('nap')?.3+.4*(1-e):0,stand:.25+.25*e+fun*.3,spot:this.can('spot')&&e>.5?.3+fun*.3:0,chase:(still||fun)&&this.can('chase')&&e>.4?.4+fun*.4:0,amble:(still||fun)&&this.can('amble')?.25+fun*.2:0});
  else if(n=='lie')k=pick({roll:this.calm>9&&this.can('roll')&&e>.35?.4:0,nap:still&&this.can('nap')?.4:0,sit:.25,stand:.2+fun*.4,more:fun?0:.3});
  else if(n=='nap')k='sit';else k='stand';
  if(k=='more'){this.dur+=bt(10,20);return}
  if(out&&(k=='roll'||k=='nap'))k='stand';
  if(k=='nap'&&n=='lie'){this.go('sit',['nap']);this.dur=bt(.6,2);return}
  if(k=='spot'||k=='chase'||k=='amble'){this.go('stand',[k]);return}
  this.go(k)}
 // his attention: butterflies first, then the breeze, then nothing at all. Call after update, before the dog steps
 // his face never turns past side-on while he rests: you always see it
 // (sitting, his head is already turned a little to his left)
 face(v){const y=wrap(this.d.yaw+(this.d.state=='sit'||this.d.state=='sitting'?.42:0));if(Math.abs(y)>2.3)return v;return clamp(v,clamp(-1.22-y,-.72,.72),clamp(1.22-y,-.72,.72))}
 gaze(dt){const{d,o}=this,s=d.state,M=d.M,rest=s=='sit'||s=='lie',ok=(d.up?!this.n:rest&&(this.n==s))&&!d.freeze&&this.calm>2.2&&(d.up?d.v<.8&&!(o.live()&&d.vt>0):true);
  this.ecd-=dt;this.wcd-=dt;this.vcd-=dt;this.grin-=dt;this.wag-=dt;this.joy-=dt;this.fuss=max(0,this.fuss-dt*1.2);let tilt=0,perk=0,E=this.eye;
  const see=b=>{const x=b.x-d.x,z=b.z-d.z;return[wrap(Math.atan2(x,z)-d.yaw),hypot(x,z),b.y-o.h(d.x,d.z)]};
  if(E&&(!ok||E.b&&(!E.b.on||E.b.al<.15&&E.t>2.5))){if(E.nose&&E.b)o.leave(E.b);if(E.b&&ok)this.grin=1.5;this.eye=E=null;this.ecd=bt(3,9)}
  if(!E&&ok){
   if(this.ecd<0){this.ecd=.5;let best=null,bl=5.2;for(const b of o.flies()){if(b.al<.5||b.nose||b.hold)continue;const[a,L]=see(b);if(Math.abs(a)<1.15&&Math.abs(wrap(d.yaw+a))<1.95&&L<bl){bl=L;best=b}}
    if(best){this.eye=E={b:best,t:0,dur:bt(7,15),late:bt(.15,.5),tl:bt(1.5,4),ts:0,x:best.x,y:best.y,z:best.z};this.none=0}
    else if(rest&&this.on&&(this.none=(this.none||0)+.5)>bt(5,12)){this.none=0;if(this.vcd<0&&this.t>5&&s=='lie'){const b=o.nose();if(b){this.vcd=bt(170,320);this.eye=E={b,t:0,dur:30,late:.2,tl:99,ts:0,nose:1,x:b.x,y:b.y,z:b.z}}}else o.invite()}}
   if(!E&&this.wcd<0&&o.wind()>.86){this.wcd=bt(55,120);this.eye=E={wind:1,t:0,dur:bt(3.2,5)}}}
  if(E){E.t+=dt;this.idle=0;if(!d.up)this.t=min(this.t,max(this.dur-1.5,0));else if(d.vt<.03)this.q=max(0,this.q-dt);
   if(E.b){const b=E.b,k=1-Math.exp(-dt*3.2);E.x+=(b.x-E.x)*k;E.y+=(b.y-E.y)*k;E.z+=(b.z-E.z)*k;const[a,L,y]=see(E),on=min(1,max(0,(E.t-E.late)/.5)),sat=b.st=='sit';
    if(E.nose&&sat){ // hold very still
     E.sat=(E.sat||0)+dt;d.lookT=0;d.lookPT=-.10;M.out=0;M.left=max(M.left,.8);M.grin=0;perk=1;tilt=E.sat>1.4?.10*(E.side||(E.side=R()<.5?1:-1)):0;if(E.sat>(E.stay||(E.stay=bt(5,9)))){o.leave(b);E.nose=0;E.t=0;E.late=.1;E.dur=bt(5,8);E.tl=99}
    }else{ // head only as far round and up as is comfortable, and never in a hurry
     const go=(v,to,r)=>v+clamp(to-v,-r*dt,r*dt);E.yw=go(E.yw??d.look,this.face(clamp(a*.72,-.72,.72))*on+d.look*(1-on),1.5);const side=Math.abs(E.yw)/.72;E.pt=go(E.pt??d.lookP,clamp((.52-y)*(1.0/max(.9,L*.8)),-.42+.20*side,.42)*on,.9);d.lookT=E.yw;d.lookPT=E.pt;perk=1;
     if(!E.nose){if((E.tl-=dt)<0){E.ts=E.ts?0:(R()<.5?-1:1)*bt(.15,.26);E.tl=E.ts?bt(1.6,3.2):bt(2.5,6)}tilt=E.ts*(1-.7*side);if(E.t>1.1)this.grin=max(this.grin,.4);if(sat&&L<1.7&&E.t>1.5)this.wag=max(this.wag,.4)}
     if(Math.abs(a)>1.5||L>6.2||E.t>E.dur&&!E.nose||E.t>14&&E.nose){if(E.nose)o.leave(b);this.eye=null;this.ecd=bt(16,38);this.grin=2}}}
   else{const a=wrap(-1.5708-d.yaw),x=min(1,E.t/1.2);d.lookT=clamp(a*.35,-.4,.4)*x;d.lookPT=-.30*x;perk=1;M.out=0;M.left=max(M.left,.5);if(E.t>E.dur){this.eye=null;this.ecd=max(this.ecd,3);this.grin=2.5}}
  }else this.idle+=dt;
  // you are right there with him: a slow wag. You came back, or you are playing with him: a quick one
  if(o.live()&&this.calm<2.5&&this.dist()<1.5&&(rest||d.up&&d.v<.1)){this.wag=max(this.wag,1.4);this.grin=max(this.grin,1.4);if(this.glad){this.glad=0;this.thrill(bt(3,5))}else if(this.fuss>4)this.thrill(1.2)}
  // nothing going on: his chin goes down on the grass
  d.chin=s=='lie'&&this.on&&!E&&this.idle>4&&this.calm>7&&!this.rq?1:0;if(d.chin&&this.grin<0){d.lookT*=.3;M.out=0;M.left=max(M.left,.6)}
  if(rest&&!(E&&E.b))d.lookT=this.face(d.lookT||0);
  if(d.up&&d.vt>.9||s=='roll'||s=='nap')this.grin=min(this.grin,0);
  // he looks at the ground he is about to lie on, and up and ahead as he gets to his feet
  if(s=='sitting'){d.lookPT=.10;d.lookT=this.face(d.lookT||0)}else if(s=='lying')d.lookPT=.20;else if(s=='rising')d.lookPT=-.10;
  if(this.n=='chase'){perk=1;this.grin=max(this.grin,.3)}d.tilt=tilt;d.perk=perk;d.wag=this.wag>0?1:0;d.joy=this.joy>0?1:0;M.grin=this.grin>0}
 // returns true while he is minding his own business
 update(dt){const{d,f,cd}=this,e0=this.e;for(const k in cd)cd[k]-=dt;this.calm+=dt;const s=d.state;if(this.o.live()&&hypot(this.tp.x-(this.lx??0),this.tp.z-(this.lz??0))>.25){if(this.calm>45)this.greet();this.calm=0;if(this.dist()<1.6)this.fuss=min(7,this.fuss+1);this.anc=null;this.lx=this.tp.x;this.lz=this.tp.z}
  this.e=clamp(e0+dt*(d.v>2.1?-1/28:d.v>1.1?-1/75:s=='nap'?1/45:s=='lie'?1/70:s=='sit'?1/130:1/200),0,1);
  if(d.v>2.1)this.run+=dt;if(!this.n&&d.v>.9&&this.o.live())this.came+=dt;f.cap=this.n=='chase'?1:this.n=='amble'?0:2;f.eager=this.n=='chase'?1.35:1.9;
  if(this.rq){this.rt+=dt;this.calm=0;const n=this.rq;if(this.rt>14){this.rq=null}
   else if(this.n&&this.n!='stand'){if(this.n=='spot'){this.o.drop();this.spot.stop();this.n=''}else if(s==n){this.rq=null;this.dur=max(this.dur,this.t+9)}else if(n=='nap'&&s=='sit'||n=='roll'&&s=='lie'||n=='lie'&&s=='sit'||n=='sit'&&(s=='lie'||s=='nap')){this.rq=null;this.go(n)}else if(this.n!='bow')this.go('stand')}
   else if(!this.n&&d.up&&!f.go&&!d.mv&&d.m<.05&&!this.o.off()){if(n=='spot'||n=='chase'||n=='amble'){if(this.go(n))this.rq=null}else{this.rq=null;this.go(n)}if(this.n)return true}
   else if(!this.n&&this.o.off()&&!f.go)this.o.home()}
  if(!this.n){
   if(f.go||f.w>0||d.mv||!d.up||this.o.live()&&this.dist()>1.15){this.q=0;return false}
   this.q+=dt;
   // he ran all the way over to you
   if(this.q>.12&&this.came>0){if(this.came>.8){this.glad=0;this.thrill(bt(2.6,4.2))}this.came=0}
   // out of breath and pleased with himself after a good run
   if(this.run>1.1&&this.q>.35){this.run=0;if(this.can('bow')&&this.e>.4&&R()<.35&&!this.o.off()){this.go('bow');return true}this.next=this.e<.4?bt(.8,2):bt(2.5,5.5);if(this.e<.3){this.go('lie');return true}}
   if(this.q>(this.treat>0?min(this.next,1.8):this.next)&&d.m<.05&&!this.rq){if(this.o.off()){if(!this.o.live()){this.o.home();this.next=this.q+1.2;return false}this.next=bt(3,7);this.go(R()<.3+.5*(1-this.e)?'lie':'sit');return true}this.next=bt(3,7);this.choose();return this.n!=''}
   return false}
  this.t+=dt;
  if(this.n=='spot'){if(hypot(this.tp.x-this.seat[0],this.tp.z-this.seat[1])>.55){this.o.drop();this.spot.stop();this.n='';this.q=0;this.next=bt(3,6);return false}if(!this.spot.update(dt)){this.n='';this.q=0;this.next=bt(2,5)}return true}
  if(this.n=='chase'||this.n=='amble'){const c=this.c,b=c.b;c.t+=dt;
   if(hypot(this.tp.x-this.seat[0],this.tp.z-this.seat[1])>.55){if(b)b.lead=0;this.n='';this.q=0;return false}
   if(b){ // after a butterfly: trot, stop and look, trot again
    c.wt-=dt;const L=hypot(b.x-d.x,b.z-d.z);b.fast=L<1.25;if(c.wt<0||hypot(b.x-c.w[0],b.z-c.w[1])<.4)this.way(c);
    if(!b.on||c.t>c.dur&&!d.mv||c.t>c.dur+4){b.lead=0;if(b.on){b.n=bt(4,7);b.up=1;if(!this.eye)this.eye={b,t:0,dur:bt(4,7),late:.05,tl:bt(1.5,3),ts:0,x:b.x,y:b.y,z:b.z}}this.stay();this.next=bt(5,9);this.grin=4;this.wag=2;return true}
    if(c.t<.7){d.vt=0;d.omt=0;d.lookT=clamp(wrap(Math.atan2(b.x-d.x,b.z-d.z)-d.yaw)*.8,-.8,.8);return true}
    f.update(b.x,b.z,dt);d.lookPT=clamp((.55-(b.y-this.o.h(d.x,d.z)))*.8,-.32,.25);return true}
   const p=c.pts[c.i],x=p[0]-d.x,z=p[1]-d.z,L=max(.01,hypot(x,z));
   if(c.wait>0){c.wait-=dt;d.vt=0;d.omt=0;d.lookT=this.face(c.lk);d.lookPT=c.lp;if(c.wait<=0){c.i++;c.t=0;c.g=null;if(c.i>=c.pts.length){this.stay();this.next=bt(2,5)}}return true}
   if(c.t>.5&&!f.go&&!d.mv||c.t>16){c.wait=bt(1.4,3.8);c.lk=bt(-.6,.6);c.lp=bt(-.12,.16);d.vt=0;d.omt=0;return true}
   if(!c.g)c.g=[p[0]+x/L*.68,p[1]+z/L*.68];f.update(c.g[0],c.g[1],dt);return true}
  if(this.n=='turn'){const[n,th,y]=this.to,g=wrap(y-d.yaw);d.lookPT=.05;
   if(hypot(this.tp.x-this.seat[0],this.tp.z-this.seat[1])>.7){this.n='';this.q=0;return false}
   if(!this.dn&&Math.abs(g)>.22&&this.t<7){d.vt=.46;d.omt=clamp(g*1.8,-1.45,1.45);d.lookT=clamp(g*.5,-.5,.5);return true}
   this.dn=1;d.vt=0;d.omt=0;d.lookT=0;if(!d.mv&&d.m<.05||this.t>10){this.dn=0;if(Math.abs(wrap(d.yaw))>1.72&&this.t<10)return true;this.n='';this.go(n,th)}return true}
  this.dn=0;d.vt=0;d.omt=0;
  // he follows you with his eyes, and only gets up when it is worth it: the deeper he rests, the more it takes
  const a=Math.atan2(this.tp.x-d.x,this.tp.z-d.z)-d.yaw,w=Math.atan2(Math.sin(a),Math.cos(a)),flat=s=='roll'||s=='nap';d.lookT=!flat&&this.o.live()&&this.dist()>.5&&Math.abs(w)<2?clamp(w*.8,-.85,.85):0;d.lookPT=0;
  const tol={sit:.55,lie:.9,nap:1.4,roll:1.4}[this.n]??.6;
  if(this.n!='stand'&&this.n!='bow'&&hypot(this.tp.x-this.seat[0],this.tp.z-this.seat[1])>(this.o.live()&&!flat&&this.dist()>1.3?.2:tol)){if(this.dist()<1.15)this.seat=[this.tp.x,this.tp.z];else{this.calm=0;if(!this.wake)this.wake=this.t+({sit:.12,lie:.4,nap:.75}[this.n]||0);if(this.t>=this.wake){d.act_('stand');this.n='';this.q=0;this.next=bt(3,6);return false}}}
  if(this.n=='stand'){if(d.up){this.n='';this.q=0;this.next=bt(2,6);const k=this.then.shift();if(k)this.go(k)}return true}
  if(this.n=='bow'){this.thrill(.3);if(d.up&&this.t>.6){this.thrill(2);this.n='';this.q=0;this.next=bt(2,5)}return true}
  // a roll ends lying down, all by itself
  if(this.n=='roll'){if(s=='lie'){this.thrill(2);this.grin=5;this.n='lie';this.t=0;this.on=1;this.dur=bt(5,13)}return true}
  if(s!=this.n)return true;if(!this.on){this.on=1;this.t=0}
  if(this.t>this.dur){const k=this.then.shift();k?this.go(k):this.after(this.n)}
  return true}
}
