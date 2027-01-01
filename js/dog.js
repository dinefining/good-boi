import * as T from 'three';
import{MOUTH}from'mouth';
const {min,max,abs,PI,hypot,cos,sin}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},fr=x=>x-Math.floor(x),wrap=a=>{a=(a+PI)%(2*PI);return(a<0?a+2*PI:a)-PI},cyc=a=>fr(a+.5)-.5;
const Eu=T.Euler,V=T.Vector3,Qt=T.Quaternion,Y=new V(0,1,0),san=T.PropertyBinding.sanitizeNodeName;
const LEG=[['rearLeg.L_01','rearLwr.L','rearHorselink.L','rearFoot.L','rearToe.L'],['frontUpr.L','frontLwr.L','frontHorselink.L','frontFoot.L','frontToe.L'],['rearLeg.R_01','rearLwr.R','rearHorselink.R','rearFoot.R','rearToe.R'],['frontUpr.R','frontLwr.R','frontHorselink.R','frontFoot.R','frontToe.R']]; // LH LF RH RF
// Leg action for walk and trot, read off the reference: [part of stance 0..1 | part of swing 1..2, walk, trot], degrees.
// lean: the segment below the hock/wrist, + means the paw trails behind. roll: the paw itself.
const ACT=[{lean:[[0,-34,-32],[.25,-28,-25],[.5,-17,-13],[.75,-3,2],[1,16,20],[1.17,33,40],[1.36,40,50],[1.56,20,27],[1.76,-12,-10],[1.91,-30,-29]],
 roll:[[0,-3,-3],[.12,0,0],[.68,0,0],[1,30,34],[1.24,56,66],[1.45,52,60],[1.7,16,20],[1.9,-8,-8]],up:[.022,.034],c:-.052},
{lean:[[0,-12,-11],[.25,-7,-5],[.5,-1,1],[.75,8,10],[1,23,27],[1.2,50,58],[1.38,63,76],[1.58,42,52],[1.78,9,11],[1.92,-11,-11]],
 roll:[[0,-3,-3],[.12,0,0],[.68,0,0],[1,31,35],[1.22,74,84],[1.42,90,106],[1.62,58,70],[1.82,10,10],[1.94,-8,-8]],up:[.008,.014],c:.39}];
// smooth closed curve through the keys, at leg phase u with stance share d
const crv=(K,u,d,s)=>{const n=K.length,X=i=>{const k=K[(i%n+n)%n][0],o=Math.floor(i/n);return(k<=1?k*d:d+(k-1)*(1-d))+o},Y=i=>{const k=K[(i%n+n)%n];return k[1]+(k[2]-k[1])*s};let i=0;while(i<n-1&&X(i+1)<=u)i++;
 const x0=X(i),x1=X(i+1),h=x1-x0,y0=Y(i),y1=Y(i+1),sl=(a)=>{const p=(Y(a)-Y(a-1))/(X(a)-X(a-1)),q=(Y(a+1)-Y(a))/(X(a+1)-X(a));return p*q<=0?0:2*p*q/(p+q)},t=(u-x0)/h,t2=t*t,t3=t2*t;return y0*(2*t3-3*t2+1)+h*sl(i)*(t3-2*t2+t)+y1*(3*t2-2*t3)+h*sl(i+1)*(t3-t2)};
const REACH=.17,PIV=.09,LEAN=[.050,.19],BOW=.066,WRIST=.38,SPD={walk:.85,trot:1.75,run:4.0};
const NECK=[.50,.26]; // turns freely to the first, then eases to a stop
// ---- resting and playing: sit, lie on his belly, dive into a roll, freeze at something, play bow, shake. Posed from film of real dogs.
// Angles in degrees. Body: x z = where the hips go, dy = sinks, pit = chest up, rol = onto his side, g = 1 his weight is on the ground.
// s1 s2 s3 = bend along the back, b = sideways bend, w = twist (chest ahead of hips), n* neck, h* head, e* tail against the horizon.
// legs: a = 1 carried with the body, 0 on the ground; x y z paw; m = foot, k = toes (57 is flat on the ground); o = knee or elbow outwards; v = toes turned out
const SOFT=(x,s)=>x>25*s?x:x<-25*s?0:s*Math.log1p(Math.exp(x/s));
const RAD=PI/180,BODY=['x','z','yaw','pit','rol','g','h','s1','s2','s3','b','w','np','ny','nr','hp','hy','hr','tw','e2','e3','e4','ty','scL','scR','dy'],LEGK=['a','x','y','z','m','k','o','u','v'],SIDE=[1,1,-1,-1];
const CH=[...BODY];for(let i=0;i<4;i++)for(const k of LEGK)CH.push(k+i);const NC=CH.length,CI={};CH.forEach((c,i)=>CI[c]=i);
const both=(i,o)=>{const r={};for(const k in o){r[k+i]=o[k];r[k+(i+2)]=k=='x'||k=='v'?-o[k]:o[k]}return r};
// the same pose the other way round, and moved over
const OTHER=CH.map(c=>/\d$/.test(c)&&!/^[se]/.test(c)?c.slice(0,-1)+(+c.slice(-1)+2)%4:c=='scL'?'scR':c=='scR'?'scL':c).map(c=>CI[c]),FLIP=CH.map(c=>/^(x|yaw|rol|b|w|ny|nr|hy|hr|ty)$|^[xv]\d$/.test(c)?-1:1);
const mirror=t=>{const o=new Float64Array(NC);for(let c=0;c<NC;c++)o[c]=FLIP[c]*t[OTHER[c]];return o};
const leg1=(i,o)=>{const r={};for(const k in o)r[k+i]=(k=='x'||k=='v')&&i>1?-o[k]:o[k];return r};
// loose legs, x outwards. front: folded with the wrist hanging, reaching, across the chest. back: knee fallen open, tucked, a long stretch
const LOOSE={
 f:{tuck:{a:1,x:.045,y:-.125,z:.085,m:186,k:238,o:26,u:0,v:0},limp:{a:1,x:.085,y:-.165,z:.03,m:160,k:216,o:34,u:0,v:0},reach:{a:1,x:.03,y:-.235,z:.15,m:96,k:150,o:10,u:0,v:0},cross:{a:1,x:-.045,y:-.15,z:.09,m:172,k:226,o:22,u:0,v:0}},
 h:{open:{a:1,x:.165,y:-.150,z:.095,m:18,k:36,o:58,u:0,v:8},tuck:{a:1,x:.075,y:-.135,z:.135,m:4,k:22,o:30,u:0,v:0},kick:{a:1,x:.07,y:-.31,z:-.12,m:104,k:112,o:16,u:0,v:0},half:{a:1,x:.12,y:-.205,z:.05,m:44,k:62,o:36,u:0,v:4}}};
const AT={a:0,y:.012};
export const POSE={
 sit:{x:0,z:.12,yaw:0,pit:52,rol:3,g:1,h:.104,s1:-3,s2:-5,s3:-6,b:-3,w:-3,np:-33,ny:0,nr:0,hp:-5,hy:0,hr:0,tw:1,e2:0,e3:0,e4:0,ty:18,scL:-34,scR:-34,dy:0,...both(0,{...AT,x:.118,z:.215,m:12,k:55,o:26,u:.8,v:16}),z0:.235,x0:.128,v0:22,...both(1,{...AT,x:.056,z:.295,m:70,k:57,o:4,u:0,v:5}),z3:.275},
 // lying loose: one hip under him, elbows out, forearms flat, one paw further out than the other, wrists slack
 lie:{x:0,z:.06,yaw:0,pit:-4,rol:16,g:1,h:-.006,s1:1,s2:2,s3:4,b:15,w:-16,np:-2,ny:-3,nr:0,hp:-2,hy:-8,hr:0,tw:1,e2:-50,e3:-40,e4:0,ty:-34,scL:4,scR:4,dy:0,
  ...leg1(1,{...AT,x:.115,z:.52,m:14,k:57,o:30,u:-.35,v:15}),...leg1(3,{...AT,x:.052,z:.455,m:22,k:64,o:34,u:-.35,v:-16}),
  ...leg1(0,{...AT,x:.215,z:.15,m:12,k:55,o:50,u:.62,v:26}),...leg1(2,{...AT,x:.03,y:.016,z:.165,m:10,k:55,o:36,u:.4,v:-14})},
 side:{x:-.16,z:.06,yaw:0,pit:0,rol:88,g:1,h:0,s1:-3,s2:-5,s3:-3,b:-6,w:8,np:-14,ny:0,nr:0,hp:-4,hy:0,hr:0,tw:1,e2:-20,e3:-20,e4:0,ty:0,scL:0,scR:0,dy:0,
  ...leg1(1,LOOSE.f.cross),...leg1(3,{...LOOSE.f.limp,z:.13,y:-.17}),...leg1(0,LOOSE.h.half),x0:.03,...leg1(2,{...LOOSE.h.tuck,y:-.19})},
 back:{x:-.36,z:.06,yaw:0,pit:0,rol:176,g:1,h:0,s1:-4,s2:-6,s3:-3,b:0,w:0,np:-46,ny:0,nr:0,hp:44,hy:0,hr:0,tw:1,e2:-20,e3:-10,e4:0,ty:0,scL:6,scR:6,dy:0,
  ...leg1(1,LOOSE.f.limp),...leg1(3,LOOSE.f.tuck),...leg1(0,LOOSE.h.open),...leg1(2,LOOSE.h.half)},
};
const P0=POSE,on=(p,o)=>({...p,...o}),pick=(p,re)=>{const r={};for(const k in p)if(re.test(k))r[k]=p[k];return r},bodyOf=p=>pick(p,/^(?!.*\d$)|^[se]\d$/);
const FR=pick(P0.lie,/^[^se].*[13]$/),HI=pick(P0.lie,/^[^se].*[02]$/);
Object.assign(POSE,{
 // passing poses: never held, only travelled through
 nod:{z:-.02,dy:-.012,pit:4,np:-14,hp:-8,s2:-3},
 drop:on(bodyOf(P0.sit),{z:.07,pit:33,g:.55,h:.15,s1:-6,s2:-9,s3:-6,np:-30,hp:-10,ty:8}),
 crouch:{z:.02,dy:-.075,pit:-7,rol:3,s1:-3,s2:-4,np:-26,hp:-4,scL:-8,scR:-8,tw:.4,e2:6},
 bow:{x:0,z:-.03,yaw:0,pit:-19,rol:0,g:1,h:0,s1:3,s2:5,s3:9,b:0,w:0,np:20,ny:0,nr:0,hp:4,hy:0,hr:0,tw:1,e2:34,e3:44,e4:50,ty:0,scL:12,scR:12,dy:0,...both(1,{...AT,x:.085,z:.53,m:14,k:57,o:26,u:-.3,v:8})},
 half:on(bodyOf(P0.lie),{z:.05,pit:-9,rol:9,g:1,b:8,w:-9,np:-20,hp:-4,ny:4,e2:-10,e3:-10,ty:-14}),
 tuck:on(bodyOf(P0.sit),{z:.08,pit:25,g:.75,h:.10,rol:6,s1:-6,s2:-10,s3:-4,np:-34,hp:-8,b:4,ty:4}),
 slide:on(bodyOf(P0.sit),{z:.10,pit:24,rol:9,g:1,h:.06,s1:-3,s2:-6,s3:0,b:7,w:-8,np:-26,hp:-10,ty:-10}),
 dip:{x:-.01,z:.03,dy:-.09,pit:-13,rol:7,g:.1,s1:-4,s2:-6,b:-5,w:14,np:-40,nr:8,hp:-10,hr:12,ny:-6,tw:.5,e2:20,e3:25},
 dive:{x:-.07,z:.05,yaw:0,pit:-21,rol:34,g:1,h:0,s1:-5,s2:-9,s3:-5,b:-12,w:44,np:-32,ny:-8,nr:12,hp:4,hy:0,hr:16,tw:.7,e2:12,e3:16,e4:8,ty:0,scL:0,scR:0,dy:0,...leg1(1,LOOSE.f.cross),...leg1(3,LOOSE.f.tuck)},
 prop:on(bodyOf(P0.lie),{z:.07,pit:19,rol:11,g:1,h:.045,s1:0,s2:-3,s3:2,b:7,w:-10,np:-8,hp:-8,ny:0,hy:0,e2:-8,e3:0,ty:-14}),
 push:{z:.05,dy:-.075,pit:3,rol:4,g:.12,s1:-4,s2:-5,b:3,np:-14,hp:-4,tw:.7,e2:0,e3:10},
 rise1:{z:.05,dy:-.035,pit:17,rol:1,g:.10,h:.12,s1:-3,s2:-3,np:-22,hp:-6,tw:.7,e2:5,e3:8},
 // caught by something: low, long, still, one paw forgotten in the air
 spot:{x:0,z:.045,dy:-.042,pit:-5,rol:1.5,s1:2,s2:2,s3:3,np:-27,hp:21,ny:0,hy:0,hr:0,nr:0,tw:.92,e2:5,e3:9,e4:13,ty:0,scL:9,scR:-3},
 load:{z:-.055,dy:-.085,pit:-2,rol:-3,s1:-7,s2:-9,b:14,ny:26,hy:18,np:-6,hp:-2,tw:.5,e2:16,e3:20},
 hop:{z:-.01,dy:.035,pit:15,rol:-5,s1:-4,s2:-5,b:22,ny:22,hy:14,np:2,hp:-4,tw:.5,e2:24,e3:26},
 brace:{z:0,dy:-.03,pit:-2,np:-24,hp:-6,s1:-2,s2:-2,tw:.3}});
// clips. k: [when, pose] he travels through, body; H and L lead or trail. st: steps {leg:[from,to,lift,pose]}. air/land: when a leg leaves or meets the ground. 
const GO={
 sit:{k:[[.26,'nod'],[.66,'drop'],[1.08,'sit']],T:1.2,H:-.05,L:.12,st:{0:[.10,.46,.05,'sit'],2:[.36,.72,.045,'sit'],1:[.52,.80,.022,'sit'],3:[.74,.98,.02,'sit']},q:[.2,1.05]},
 fold:{k:[[.30,'crouch'],[.72,'half'],[1.22,'lie']],T:1.5,H:-.06,L:.14,st:{1:[.04,.36,.05,'lie'],3:[.24,.58,.045,'lie'],0:[.78,1.18,.018,'lie'],2:[.62,.98,.012,'lie']},q:[.12,1.15]},
 sink:{k:[[.22,'nod'],[.58,'tuck'],[.95,'slide'],[1.42,'lie']],T:1.7,H:-.04,L:.14,st:{2:[.06,.42,.045,'lie'],0:[.30,.66,.04,'lie'],1:[.50,.86,.035,'lie'],3:[.76,1.10,.03,'lie']},q:[.15,1.3]},
 slide:{k:[[.36,'slide'],[.92,'lie']],T:1.2,H:-.05,L:.12,st:{1:[.0,.34,.03,'lie'],3:[.22,.60,.026,'lie'],0:[.40,.85,.012,'lie'],2:[.34,.76,.008,'lie']},q:[.05,.9]},
 flop:{k:[[.30,'dip'],[.60,'dive'],[.88,'side'],[1.20,'back']],T:1.22,H:-.07,L:.10,st:{1:[.02,.26,.02,'ahead'],3:[.0,.0,0]},q:[0,.5],air:{3:.30,1:.42,0:.60,2:.68}},
 tip:{k:[[.24,'lean'],[.52,'side'],[.88,'back']],T:.9,H:-.07,L:.10,air:{1:.08,3:.20,0:.16,2:.26}},
 slump:{k:[[.34,'slide'],[.70,'side'],[1.04,'back']],T:1.06,H:-.07,L:.1,st:{1:[.0,.28,.03,'lie']},q:[0,.5],air:{3:.26,1:.36,0:.40,2:.46}},
 over:{k:[[.26,'sideX'],[.70,'lieX']],T:.95,H:-.08,L:.08,all:1,land:{1:.45,3:.40,0:.56,2:.52},st:{},to:'lieX'},
 unroll:{k:[[.26,'sideB'],[.70,'lie']],T:.95,H:-.08,L:.08,all:1,land:{1:.45,3:.40,0:.56,2:.52},st:{},to:'lie'},
 lieUp:{k:[[.30,'prop'],[.60,'push'],[.98,'stand']],T:1.05,H:-.08,L:.08,st:{3:[.0,.24,.035,'stand'],1:[.16,.42,.035,'stand'],2:[.34,.62,.045,'stand'],0:[.52,.82,.05,'stand']},q:[.05,.85]},
 sitUp:{k:[[.34,'rise1'],[.78,'stand']],T:.9,H:-.08,L:.08,st:{1:[.0,.26,.03,'stand'],2:[.24,.54,.05,'stand'],0:[.46,.76,.05,'stand'],3:[.20,.44,.03,'stand']},q:[.05,.75]},
 lieSit:{k:[[.34,'prop'],[.80,'sit']],T:.95,H:-.06,L:.08,st:{1:[.0,.28,.035,'sit'],3:[.22,.50,.035,'sit'],2:[.3,.62,.01,'sit'],0:[.42,.76,.014,'sit']},q:[.05,.75]},
 ease:{k:[[.42,'stand']],T:.46,st:{0:[0,.3,.03,'stand'],1:[.05,.34,.03,'stand'],2:[.1,.4,.03,'stand'],3:[.0,.3,.02,'stand']},q:[0,.36]},
 spot:{k:[[.20,'spot']],T:.34,H:-.05,L:.05,st:{1:[.06,.30,.02,'paw']},q:[.04,.34]},
 spin:{k:[[.13,'load'],[.30,'hop'],[.47,'stand']],T:.5,H:-.05,st:{1:[.08,.40,.085,'stand'],3:[.10,.43,.075,'stand'],0:[.17,.44,.045,'stand'],2:[.14,.47,.04,'stand']},q:[.05,.42],yaw:[.09,.44]},
 bow:{k:[[.14,'nod'],[.40,'bow']],T:.5,H:-.03,L:.05,st:{1:[.02,.26,.05,'bow'],3:[.10,.34,.05,'bow']},q:[.02,.4]},
 shake:{k:[[.24,'brace']],T:.3,st:{},q:[0,.2]}};
const partOf=c=>/^(np|ny|nr|hp|hy|hr)$/.test(c)?'H':/^(tw|e2|e3|e4|ty)$/.test(c)?'L':/\d$/.test(c)&&!/^s\d/.test(c)?'leg':'B',PART=CH.map(partOf);
// how loosely each part follows: quickness, damping
const LAG=CH.map(c=>/^(g|h|tw|dy)$/.test(c)?null:/^(x|z|yaw)$/.test(c)?[17,.9]:/^(pit|rol)$/.test(c)?[15,.72]:/^(s\d|b|w)$/.test(c)?[11.5,.56]:/^sc/.test(c)?[13,.8]:/^(np|ny|nr)$/.test(c)?[12,.60]:/^(hp|hy|hr)$/.test(c)?[10.5,.52]:/^(e\d|ty)$/.test(c)?[8,.5]:/^[xyz]\d/.test(c)?[10,.52]:/^[mk]\d/.test(c)?[8.5,.42]:/^a\d/.test(c)?null:[8,.7]);
const track=(t0,x0,v0,keys)=>{const T=[t0],X=[x0];for(const[t,x]of keys)if(t>T[T.length-1]+.02){T.push(t);X.push(x)}const n=T.length,M=new Array(n).fill(0);M[0]=v0;for(let i=1;i<n-1;i++){const a=(X[i]-X[i-1])/(T[i]-T[i-1]),b=(X[i+1]-X[i])/(T[i+1]-T[i]);M[i]=a*b<=0?0:Math.sign(a)*min(abs(a)*2.4,abs(b)*2.4,abs((X[i+1]-X[i-1])/(T[i+1]-T[i-1])))}
 if(n>1){const l=3*abs(X[1]-X[0])/(T[1]-T[0])+1e-6;if(abs(M[0])>l*2)M[0]=Math.sign(M[0])*l*2}return{T,X,M}};
const sample=(k,t)=>{const{T,X,M}=k,n=T.length;if(t<=T[0])return X[0];if(t>=T[n-1])return X[n-1];let i=0;while(t>T[i+1])i++;const h=T[i+1]-T[i],s=(t-T[i])/h,q=s*s,c=q*s;return X[i]*(2*c-3*q+1)+M[i]*h*(c-2*q+s)+X[i+1]*(3*q-2*c)+M[i+1]*h*(c-q)};
const REST={CI,
 // ask for something; he finds his own way there from whatever he is doing
 want(n){let a=this.act;if(n=='stand'&&!a)return false;
  if(!a){if(this.mv||this.m>.45)return false;const th=this.standing();a=this.act={node:'stand',goal:n,q:[],mir:Math.random()<.5?-1:1,th,f:null,fv:new Float64Array(NC),v:new Float64Array(NC),t:0,seg:null,hold:0,k:1,wr:0,W:null,sh:0,gl:{y:0,p:0,r:0,vy:0,vp:0,vr:0,ty:0,tp:0,tr:0,n:1.2},ch:[0,0,0],ph:0};if(this.side3){a.mir=this.side3;this.side3=0}if(a.mir<0)a.th=mirror(a.th);a.f=a.th.slice();this.to3=[];this.po3=[];this.tw3=[];this.len3=[]}
  if(a.goal==n&&(a.seg||a.node==n))return true;a.goal=n;this.route();return true},
 route(){const a=this.act,g=a.goal,T=a.th,air=[0,1,2,3].some(i=>T[CI['a'+i]]>.5),low=T[CI.g]>.6,sat=low&&T[CI.pit]>20,up=()=>low?(sat?['sitUp']:['lieUp']):['ease'],R=Math.random;let q;
  if(air&&g!='roll'){const out=T[CI.rol]>176+(R()-.6)*50?'over':'unroll';q=[out,...(g=='lie'?[]:g=='sit'?['lieSit']:['lieUp'])]}
  else if(g=='stand')q=/^(spot|bow)$/.test(a.node)&&a.goal0=='spot'?['spin']:up();
  else if(g=='sit')q=sat?['sitB']:low?['lieSit']:['sit'];
  else if(g=='lie')q=sat?['slide']:low?['lieB']:[R()<.55?'fold':'sink'];
  else if(g=='roll')q=air?['toBack']:sat?['slump']:low?['tip']:['flop'];
  else q=low?[...up(),g]:[g];
  a.goal0=g;a.q=q;this.next()},
 rise(q=1){const a=this.act;if(!a)return;if(a.goal!='stand'){if(q>1)a.fast=1;this.want('stand')}},
 named(n){const a=this.act,P=POSE;if(n=='stand')return this.standC();
  if(n=='lieX'||n=='sideX'){const m=mirror(this.vec(P[n=='lieX'?'lie':'side'],1)),dx=n=='lieX'?-.70:-.40;m[CI.x]+=dx;m[CI.rol]+=360;for(let i=0;i<4;i++)if(m[CI['a'+i]]<.5)m[CI['x'+i]]+=dx;return m}
  if(n=='ahead'){const o=this.standC();for(const i of[1,3])o[CI['z'+i]]+=.07;return o}
  if(n=='paw'){const o=this.standC();o[CI.y1]=.125;o[CI.z1]+=.035;o[CI.x1]-=.012;o[CI.m1]=112;o[CI.k1]=172;return o}
  if(n=='lean'){const p=this.vec(P.lie,1);p[CI.x]=-.05;p[CI.rol]=46;p[CI.w]=20;p[CI.b]=-6;p[CI.np]=-24;p[CI.hr]=14;p[CI.nr]=10;return p}
  if(n=='sideB')n='side';return this.vec(P[n],1)},
 standC(){const s=this.standing();return this.act&&this.act.mir<0?mirror(s):s},
 next(){const a=this.act;let n=a.q.shift();if(!n){a.seg=null;a.node=a.goal;a.hold=0;return}
  let C=GO[n];const R=Math.random;if(n=='sitB')C={k:[[.6,'sit']],T:.6,st:{1:[.1,.4,.02,'sit'],3:[.2,.5,.02,'sit'],0:[.0,.4,.02,'sit'],2:[.1,.5,.02,'sit']},q:[0,.5]};if(n=='lieB')C={k:[[.6,'lie']],T:.6,st:{1:[.0,.3,.02,'lie'],3:[.2,.5,.02,'lie'],0:[.0,.4,.01,'lie'],2:[.1,.5,.01,'lie']},q:[0,.5]};if(n=='toBack')C={k:[[.5,'back']],T:.5,all:1};
  if(/Up$/.test(n)&&!a.seg)this.recentre(n);
  // no two alike: the pace, and the timing inside it, shift a little each time
  a.k=(a.fast?1.32:1)*(.90+R()*.22);a.seg=n;a.C=C;a.t=0;const J=C.k.map(([t,p],i)=>[t*(i<C.k.length-1?.92+R()*.16:1),this.named(p),p]);a.J=J;a.node=n;a.done={};
  if(C.all)for(let i=0;i<4;i++)this.shift(i,1);
  a.tr=[];for(let c=0;c<NC;c++){const p=PART[c];if(p=='leg'){a.tr.push(null);continue}const lag=C[p]||0;a.tr.push(track(0,a.th[c],a.v[c],J.map(([t,q])=>[max(.05,t+lag),q[c]])))}
  for(let i=0;i<4;i++)this.legTrack(i,0);this.jolt()},
 legTrack(i,t){const a=this.act,C=a.C,air=a.th[CI['a'+i]]>.5,st=C.st&&C.st[i];for(const k of LEGK){const c=CI[k+i];if(k=='a'){a.tr[c]=null;continue}
   if(air){const ks=[];for(const[T,q]of a.J)if(q[CI['a'+i]]>.5)ks.push([max(t+.12,T),q[c]]);a.tr[c]=ks.length?track(t,a.th[c],a.v[c],ks):null}
   else if(C.land&&C.land[i]!=null){const q=a.J[a.J.length-1][1];a.tr[c]=track(t,a.th[c],a.v[c],[[t+(k=='y'?.16:.30),q[c]]])}
   else if(st&&st[3]){const q=this.named(st[3]),w=/[xyz]/.test(k)?st:C.q||st;a.tr[c]={step:1,a:a.th[c],b:q[c],t0:w[0],t1:w[1]}}else a.tr[c]=null}},
 // a leg leaves the ground, or meets it: the same leg described the other way
 shift(i,air){const a=this.act,m=a.mir<0,j=m?(i+2)%4:i,c=k=>CI[k+i];if((a.th[c('a')]>.5)==!!air)return;const T=m?mirror(a.th):a.th,un=o=>m?mirror(o):o,o=un(this.legIn(j,air,T)),b=this.P4&&this.Rp?un(this.legIn(j,air,T,this.P4,this.Rp)):o;
  for(const k of LEGK){const q=c(k);a.th[q]=a.f[q]=o[q];a.fv[q]=/[xyzmk]/.test(k)?clamp((o[q]-b[q])/max(this.dt3||.016,.002),...(/[mk]/.test(k)?[-700,700]:[-3,3])):0;a.v[q]=a.fv[q]/a.k}this.jolt(.20)},
 vec(p,C){const o=C?this.standC():this.standing();for(const k in p)o[CI[k]]=p[k];return o},
 // exact: paw, foot and toe direction, and which way the knee or elbow points, all in the new frame
 legIn(i,air,th,P=this.P,R=this.R){const o=th.slice(),{ix}=this,l=this.leg[i],hind=i%2==0,s=SIDE[i],iv=(hind?R[ix.hips]:R[ix.chest]).clone().invert(),A=P[l[0]],D=(p,q)=>{const d=q.clone().sub(p);if(air)d.applyQuaternion(iv);return d},near=(x,r)=>x-360*Math.round((x-r)/360),c=k=>CI[k+i],e=air?D(A,P[l[4]]):P[l[4]];
  const m=D(P[l[2]],P[l[3]]).normalize(),k=D(P[l[3]],P[l[4]]).normalize(),h=new V(m.x,0,m.z).multiplyScalar(m.z<0?-1:1).add(_v.set(k.x,0,k.z).multiplyScalar(k.z<0?-1:1)),v=clamp(Math.atan2(h.x,max(h.z,1e-3)),-1.2,1.2)*sm(hypot(h.x,h.z)/.5),q=d=>Math.atan2(-d.y,d.x*sin(v)+d.z*cos(v))/RAD;
  o[c('a')]=air;o[c('x')]=e.x;o[c('y')]=e.y;o[c('z')]=e.z;o[c('m')]=near(q(m),90);o[c('k')]=near(q(k),100);o[c('v')]=v/RAD;
  const to=D(A,P[l[2]]).normalize(),p=D(A,P[l[1]]);p.addScaledVector(to,-p.dot(to)).normalize();const X=new V(1,0,0),f=to.clone().cross(X).normalize().multiplyScalar(hind?1:-1),u=X.addScaledVector(to,-X.dot(to)).normalize();o[c('o')]=clamp(Math.atan2(p.dot(u)*s,p.dot(f))/RAD,-85,85);o[c('u')]=0;return o},
 jolt(T=.40){this.jl={T,n:0,t:0,A:this.P3,B:this.P4,q:this.Q3,qb:this.Q4}},
 // he gets up where he is, not where he lay down from: move the whole frame of reference under him
 recentre(n){const a=this.act,T=a.th,S=this.standC(),c=k=>CI[k];if(T[c('a1')]>.5||T[c('a3')]>.5)return;const k=n=='lieUp'?.55:.8,dx=(T[c('x1')]+T[c('x3')]-S[c('x1')]-S[c('x3')])/2*.8,dz=(T[c('z1')]+T[c('z3')]-S[c('z1')]-S[c('z3')])/2*k;this.rebase(dx,dz)},
 rebase(dx,dz){const a=this.act;for(const V_ of[a.th,a.f]){V_[CI.x]-=dx;V_[CI.z]-=dz;for(let i=0;i<4;i++)if(a.th[CI['a'+i]]<.5){V_[CI['x'+i]]-=dx;V_[CI['z'+i]]-=dz}}
  dx*=a.mir;const old=this.foot.map(f=>this.toM(f.pos,new V())),w=this.toW(new V(dx,0,dz),new V());this.x=w.x;this.z=w.z;this.foot.forEach((f,i)=>{this.toW(old[i],f.pos);f.step=null});
  const s=new V(dx,0,dz);for(const A of[this.P3,this.P4])if(A)A.forEach(p=>p.sub(s));if(this.jl){if(this.jl.N)this.jl.N.sub(s);for(const k of['A','B'])if(this.jl[k]&&this.jl[k]!=this.P3&&this.jl[k]!=this.P4)this.jl[k].forEach(p=>p.sub(s))}},
 play(dt){const a=this.act;if(!a)return;const h=dt*a.k,k=r=>1-Math.exp(-r*dt),R=Math.random;this.lift3.fill(0);this.flop3.fill(0);
  if(a.seg){a.t+=h;const C=a.C;
   for(let i=0;i<4;i++){const w=C.air&&C.air[i];if(w!=null&&a.t>=w&&!a.done[i]){a.done[i]=1;this.shift(i,1);this.legTrack(i,a.t)}const l=C.land&&C.land[i];if(l!=null&&a.t>=l&&!a.done[i]){a.done[i]=1;this.shift(i,0);this.legTrack(i,a.t)}}
   const old=a.th.slice();for(let c=0;c<NC;c++){const r=a.tr[c];if(!r)continue;a.th[c]=r.step?r.a+(r.b-r.a)*sm((a.t-r.t0)/max(.01,r.t1-r.t0)):sample(r,a.t)}
   for(let i=0;i<4;i++){const w=C.st&&C.st[i],r=a.tr[CI['x'+i]];if(w&&w[2]&&r&&r.step){const z=a.tr[CI['z'+i]],u=clamp((a.t-w[0])/(w[1]-w[0]),0,1),far=min(1,hypot(r.b-r.a,z.b-z.a)/.05),b=Math.pow(sin(PI*u),1.4)*far;this.lift3[i]=w[2]*b;this.flop3[i]=b*sm(1-u*.6)}}
   for(let c=0;c<NC;c++)a.v[c]=(a.th[c]-old[c])/max(h,1e-5);
   if(a.t>=C.T){a.v.fill(0);if(C.to=='lieX'){a.th[CI.rol]-=360;a.f[CI.rol]-=360;this.rebase(-.70,0);a.th=mirror(a.th);a.f=mirror(a.f);a.fv=mirror(a.fv);a.mir*=-1}
    if(!a.q.length&&a.goal=='stand'){this.act=null;this.jolt();return}a.seg=null;this.next()}}
  else a.hold+=dt;
  // the hop that turns him round
  if(a.seg=='spin'&&a.turn){const y=a.C.yaw,q=x=>sm(clamp((x-y[0])/(y[1]-y[0]),0,1)),dy=a.turn*(q(a.t)-q(a.t-h));if(dy){const old=this.foot.map(f=>this.toM(f.pos,new V())),pv=this.toW(new V(0,0,-.10),new V());this.yaw+=dy;const p2=this.toW(new V(0,0,-.10),new V());this.x+=pv.x-p2.x;this.z+=pv.z-p2.z;this.foot.forEach((f,i)=>{this.toW(old[i],f.pos);f.step=null})}}
  // loose follow-through: the body leads, the spine, head, tail and hanging legs come after and settle
  const W=this.wriggle(dt,a);
  for(let c=0;c<NC;c++){const l=LAG[c],gl=PART[c]=='leg'&&a.th[CI['a'+CH[c].slice(-1)]]<.5;if(!l||gl){a.f[c]=a.th[c];a.fv[c]=0;continue}let to=a.th[c]+(W?W[c]:0);a.fv[c]+=((to-a.f[c])*l[0]*l[0]-2*l[1]*l[0]*a.fv[c])*dt;a.f[c]+=a.fv[c]*dt}
  // looking about: his eyes find something, he watches it for a bit, sometimes tilting his head, sometimes laying his chin down
  const G=a.gl,calm=!a.seg&&(a.node=='sit'||a.node=='lie');if((G.n-=dt)<0){a.ch[1]=0;if(calm&&a.node=='lie'&&a.hold>2.5&&R()<.4){a.ch[1]=1;G.ty=(R()-.5)*26;G.tp=0;G.tr=(R()-.5)*8;G.n=2.6+R()*3}else if(calm&&R()<.72){G.ty=(R()-.5)*(a.node=='lie'?64:54);G.tp=(R()-.35)*10;G.tr=R()<.4?(R()<.5?-1:1)*(10+R()*8):0;G.n=1.2+R()*2.6}else{G.ty=G.tp=G.tr=0;G.n=.8+R()*2}}if(!calm){G.ty=G.tp=G.tr=0;a.ch[1]=0}
  a.ch[2]+=((a.ch[1]-a.ch[0])*16-7*a.ch[2])*dt;a.ch[0]+=a.ch[2]*dt;
  for(const c of['y','p','r']){G['v'+c]+=((G['t'+c]-G[c])*30-9.5*G['v'+c])*dt;G[c]+=G['v'+c]*dt}},
 lift3:[0,0,0,0],flop3:[0,0,0,0],
 // on his back: nothing repeats. he throws himself to one side, hangs there, wriggles, kicks; every leg does as it likes
 wriggle(dt,a){const on=a.goal=='roll'&&(!a.seg&&a.node=='roll'||/^(flop|tip|slump|toBack)$/.test(a.seg||'')&&a.th[CI.rol]>140),R=Math.random;a.wr+=((on?1:0)-a.wr)*(1-Math.exp(-(on?5:7)*dt));if(a.wr<.002&&!on){a.W=null;return null}
  const w=a.W||(a.W={s:-1,A:.4,n:.35,rest:0,cu:0,leg:[0,1,2,3].map(i=>({n:.1+.2*i,p:i%2?'limp':'half',sp:0})),o:new Float64Array(NC),hd:0,hr:0,ph:0,b:.6,yw:0}),o=w.o;o.fill(0);
  if((w.n-=dt)<0){w.rest=R()<.16;w.s=R()<.86?-w.s:w.s;w.A=w.rest?.15+R()*.4:.45+R()*.65;w.n=w.rest?1+R()*.7:.40+R()*.42;w.cu=(R()-.4)*12;w.hd=(R()-.5)*34;w.hr=(R()-.5)*30;w.b=.55+R()*.6;w.yw=(R()-.5)*16}
  w.ph+=dt*2*PI*2.1;const E=a.wr,s=w.s*w.A,fz=w.rest?0:sin(w.ph)*.5+.5*sin(w.ph*1.37+1),add=(c,v)=>o[CI[c]]+=v*E,now=a.f[CI.rol]-176;
  add('rol',s*50);add('x',-s*.112);add('w',clamp((s*50-now)*.55,-34,34));add('b',s*24*w.b+fz*5);add('ny',s*20*w.b);add('hy',s*12+w.hd*.6);add('nr',-s*10);add('hr',w.hr);add('hp',-abs(s)*8+fz*4);add('s1',w.cu*.4+fz*2);add('s2',w.cu*.7+fz*3);add('yaw',w.yw+fz*2);add('z',fz*.012);
  // each leg picks what to do on its own clock
  for(let i=0;i<4;i++){const g=w.leg[i],h=i%2==0,top=SIDE[i]*w.s<0;if((g.n-=dt)<0){const x=R();g.p=h?(w.rest?(x<.6?'open':'half'):x<.30?'kick':x<.55?'open':x<.75?'tuck':'half'):(w.rest?(x<.6?'limp':'tuck'):x<.32?'reach':x<.6?'tuck':x<.82?'limp':'cross');g.n=(g.p=='kick'?.28:.38)+R()*.62;g.r=[(R()-.5)*.05,(R()-.5)*.05,(R()-.5)*.05,(R()-.5)*30]}
   const L=LOOSE[h?'h':'f'][g.p],q=g.r||[0,0,0,0];for(const k of LEGK){if(k=='a')continue;const c=CI[k+i];let v=L[k]*((k=='x'||k=='v')?SIDE[i]:1);if(k=='x')v+=q[0];if(k=='y')v+=q[1]+fz*(h?.018:.012)*(i>1?1:-1);if(k=='z')v+=q[2];if(k=='m'||k=='k')v+=q[3];o[c]+=(v-a.th[c])*E}}
  return o},
 // called once he has been posed standing: puts him in the pose of the moment
 settle3(dt){this.dt3=dt;this.Rp=this.R.map(q=>q.clone());const a=this.act;if(!a){if(this.jl)this.melt(dt);return}
  const th=a.f.slice(),add=(c,v)=>th[CI[c]]+=v,G=a.gl,W=a.wr,t=this.t,br=sin(t*2*PI*mix(.30,1.5,this.M.puff)),dn=clamp(th[CI.g],0,1),up=1-clamp(abs(th[CI.rol])/60,0,1),calm=!a.seg&&(a.node=='sit'||a.node=='lie')?1:0;a.cm=(a.cm||0)+(calm-(a.cm||0))*(1-Math.exp(-2*dt));
  for(let i=0;i<4;i++){const h=i%2==0;add('y'+i,this.lift3[i]);add('m'+i,this.flop3[i]*(h?22:46));add('k'+i,this.flop3[i]*(h?30:70));
   // hanging legs give in to gravity and lag behind the turn of the body
   if(th[CI['a'+i]]>.5){const g=_v.set(0,-1,0).applyQuaternion(_q.copy(this.R[h?this.ix.hips:this.ix.chest]).invert()),m=a.mir;add('x'+i,g.x*m*(h?.085:.075)-clamp(a.fv[CI.rol],-500,500)*.00012);add('z'+i,g.z*.05);add('y'+i,g.y*.022);if(!h){add('m'+i,g.y*10);add('k'+i,g.y*16)}}}
  add('s1',br*.5*dn);add('s2',br*.7*dn);add('np',-br*.9*dn);add('ny',G.y*.45);add('hy',G.y*.55);add('hp',G.p);add('hr',G.r);add('nr',G.r*.3);
  // never quite still: weight drifts over the hip, the back gives a little
  const c=a.cm,n1=sin(t*.43)+.6*sin(t*.71+2),n2=sin(t*.37+1)+.5*sin(t*.93);add('rol',c*n1*1.5);add('b',c*n2*2.4+c*G.y*.10);add('w',-c*n1*1.3);add('s2',c*n2*1.1);
  {const d=clamp(a.ch[0],-.1,1.1);add('np',-d*25);add('hp',d*10);add('s3',-d*5);add('scL',d*5);add('scR',d*5)}
  let wag=dn*up*(.20*sin(t*2*PI*.55)*(.4+.6*sm(.5+.8*sin(t*.7))))+W*.35*sin(t*7.5);
  if(a.node=='spot'){const q=a.hold;add('z',.022*sm(q/1.6));add('np',-2.5*sm(q/1.2)+.5*sin(t*15)*(sin(t*1.9)>.55?1:0));add('hp',.6*sin(t*17)*(sin(t*1.9)>.55?1:0));add('hr',9*sm((q-.9)/.18)*(a.tilt||0));wag=.02*sin(t*9);add('y1',.004*sin(t*3))}
  if(a.goal=='bow'&&(a.node=='bow')){wag=.62*sin(t*2*PI*3.1);add('rol',2.6*sin(t*2*PI*3.1-.6));add('w',-3.5*sin(t*2*PI*3.1-.6));add('b',-3*sin(t*2*PI*3.1))}
  if(a.goal=='shake'&&a.node=='shake'){a.sh+=dt;const T=1.15,e=sm(a.sh/.22)*(1-sm((a.sh-T*.55)/(T*.45))),f=a.sh*2*PI*4.3;const s=q=>e*sin(f-q);add('nr',24*s(0));add('hr',13*s(.35));add('w',-13*s(.9));add('rol',9*s(1.6));add('b',3*s(1.2));add('ny',5*s(.5));wag=.5*s(2.4);this.flap=e*sin(f-1.1)}else this.flap=0;
  this.tailW=wag;this.pose3(a.mir<0?mirror(th):th);this.earFall();if(this.flap)this.earFlap(this.flap);this.melt(dt)},
 earFlap(x){const{P,Q,ix,par}=this,f=_v2.set(0,0,1).applyQuaternion(this.R[ix.head]);for(const[s,d]of[['L',1],['R',-1]]){const q=new Qt().setFromAxisAngle(f,x*.75+d*abs(x)*.45),r=ix['ear'+s+'_01'],t=ix['ear'+s];for(const b of[r,t])if(b!=null)Q[b].premultiply(q);if(r!=null&&t!=null){const[a,b]=par[t]==r?[r,t]:[t,r];P[b].copy(this.lp[b]).applyQuaternion(Q[a]).add(P[a])}}},
 // ears hang towards the ground whichever way up he is
 earFall(){const{P,Q,ix,par}=this,hR=this.R[ix.head],g=_v.set(0,-1,0).applyQuaternion(_q.copy(hR).invert()),up=(1+g.y)/2,f=_v2.set(0,0,1).applyQuaternion(hR);if(up<.004&&abs(g.x)<.05)return;for(const[s,d]of[['L',1],['R',-1]]){const q=new Qt().setFromAxisAngle(f,d*1.15*sm(up*1.1)+.45*g.x*sm(abs(g.x)*2));const r=ix['ear'+s+'_01'],t=ix['ear'+s];for(const b of[r,t])if(b!=null)Q[b].premultiply(q);if(r!=null&&t!=null){const[a,b]=par[t]==r?[r,t]:[t,r];P[b].copy(this.lp[b]).applyQuaternion(Q[a]).add(P[a])}}},
 melt(dt){const J=this.jl,{P,Q,par}=this,lg=(a,b)=>{const q=a.clone().multiply(b.clone().invert());if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const l=hypot(q.x,q.y,q.z);return l<1e-7?new V():new V(q.x,q.y,q.z).multiplyScalar(2*Math.atan2(l,q.w)/l)};
  if(J&&J.A){const T=J.T;
   if(!J.n){const B=J.B||J.A,qb=J.qb||J.q;J.vp=J.A[0].clone().sub(B[0]);J.p=J.A[0].clone().add(J.vp).sub(P[0]);J.vq=J.q.map((q,b)=>lg(q,qb[b]));J.d=J.q.map((q,b)=>{const e=J.vq[b],l=e.length(),x=q.clone();if(l>1e-7)x.premultiply(new Qt().setFromAxisAngle(e.clone().divideScalar(l),l));return lg(x,Q[b])});J.N=P[0].clone();J.M=Q.map(q=>q.clone());J.dt=dt;J.t=0}
   else{if(J.n==1){J.vp.sub(P[0].clone().sub(J.N)).divideScalar(J.dt);J.vq.forEach((v,b)=>v.sub(lg(Q[b],J.M[b])).divideScalar(J.dt))}J.t+=dt}
   const x=min(1,J.t/T),w=1-x*x*x*(x*(x*6-15)+10),u=J.n?J.t*(1-x)**3*(1+3*x):0,q=new Qt(),v=new V();J.n++;
   P[0].addScaledVector(J.p,w).addScaledVector(J.vp,u);for(let b=0;b<this.n;b++){v.copy(J.d[b]).multiplyScalar(w).addScaledVector(J.vq[b],u);const l=v.length();if(l>1e-7)Q[b].premultiply(q.setFromAxisAngle(v.divideScalar(l),l))}
   for(let b=0;b<this.n;b++){const p=par[b];if(p>=0)P[b].copy(this.lp[b]).applyQuaternion(Q[p]).add(P[p])}if(x>=1)this.jl=null}else if(J)this.jl=null;
  this.P4=this.P3;this.Q4=this.Q3;this.P3=P.map(v=>v.clone());this.Q3=Q.map(q=>q.clone())},
 init(){const sk=this.mesh,K=sk.skeleton,g=sk.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=this.ix;
  const kb=K.bones.map(b=>this.B.indexOf(b)),pick=[[],[],[]],v=new V(),B=this.B;let c=0;
  for(let i=0;i<p.count;i++){let body=0,head=0,nk=0;for(let q=0;q<4;q++){const w=sw.getComponent(i,q);if(w<=0)continue;const n=B[kb[si.getComponent(i,q)]].name;if(/^(root|spine|hips|chest)/.test(n))body+=w;else if(/^(head$|neck1)/.test(n)){head+=w;if(n=='neck1')nk+=w}}
   if(body+head<.9)continue;c++;const t=head>.6?(nk>.35?2:1):0;if(t==2||c%(t?9:7))continue;const o=[];for(let q=0;q<4;q++){const w=sw.getComponent(i,q);if(w>.01){const j=si.getComponent(i,q);v.fromBufferAttribute(p,i).applyMatrix4(sk.bindMatrix).applyMatrix4(K.boneInverses[j]);o.push([kb[j],w,v.x,v.y,v.z])}}pick[t].push(o)}
  this.skinPts=pick;const id=n=>ix[n];
  this.bodyB=['root','spine_07','spine_08','hips','spine1','spine2','spine_04','chest','clavicleL','clavicleR','neck1','head'].map(id);
  this.SP=this.B.map(()=>new V());this.SQ=this.B.map(()=>new Qt());this.R=this.B.map(()=>new Qt())},
 low(t){let m=9;const{P,Q}=this;for(const o of this.skinPts[t]){let y=0;for(const[b,w,x,z,u]of o){_v.set(x,z,u).applyQuaternion(Q[b]);y+=w*(_v.y+P[b].y)}if(y<m)m=y}return m},
 // where every channel is when he simply stands as he stands now
 standing(){const o=new Float64Array(NC),P=this.act?this.SP:this.P;this.leg.forEach((l,i)=>{const[a,b,c,d,e]=l.map(k=>P[k]),A=(p,q)=>Math.atan2(p.y-q.y,q.z-p.z)/RAD;o[CI['x'+i]]=e.x;o[CI['y'+i]]=e.y;o[CI['z'+i]]=e.z;o[CI['m'+i]]=A(c,d);o[CI['k'+i]]=A(d,e)});return o},
 // put the pose on him. th = channel values
 pose3(th,W=1){const{P,Q,SP,SQ,R,ix,par}=this,c=k=>th[CI[k]],E=(y,p,r)=>new Qt().setFromEuler(_e.set(-p*RAD,y*RAD,r*RAD,'YXZ'));
  for(let b=0;b<this.n;b++){SQ[b].copy(Q[b]);const p=par[b];if(p<0)SP[b].copy(P[b]);else SP[b].copy(this.lp[b]).applyQuaternion(SQ[p]).add(SP[p])}
  const r0=E(c('yaw'),0,0).multiply(E(0,0,c('rol'))).multiply(E(0,c('pit'),0)),put=(b,rot)=>{R[b].copy(rot);Q[b].copy(rot).multiply(SQ[b]);const p=par[b];if(p>=0)P[b].copy(SP[b]).sub(SP[p]).applyQuaternion(R[p]).add(P[p])};
  const yb=SP[0].y+c('dy');P[0].set(SP[0].x+c('x'),yb,SP[0].z+c('z'));
  const rel={spine1:E(c('b')*.35,c('s1'),c('w')*.4),spine2:E(c('b')*.35,c('s2'),c('w')*.4),spine_04:E(c('b')*.3,c('s3'),c('w')*.2),neck1:E(c('ny'),c('np'),c('nr')),head:E(c('hy'),c('hp'),c('hr')),clavicleL:E(0,c('scL'),0),clavicleR:E(0,c('scR'),0)};
  const body=()=>{for(let b=0;b<this.n;b++){if(this.group[b]>=0&&!/^clavicle/.test(this.B[b].name))continue;const p=par[b],nm=this.B[b].name;put(b,p<0?r0:rel[nm]?R[p].clone().multiply(rel[nm]):R[p])}};body();
  const g=c('g');if(g>.001){const d=mix(0,c('h')-.006-this.low(0),g);for(let b=0;b<this.n;b++)P[b].y+=d;
   const H=[];for(let b=0;b<this.n;b++)if(this.kind3(b)=='H')H.push(b);const nk=ix.neck1,hd=ix.head;let tot=0;for(let it=0;it<5&&tot<.7;it++){const lo=this.low(1),o=SOFT(-lo,.006);if(o<.0015)break;const dr=_v2.copy(P[hd]).sub(P[nk]),ax=_v3.copy(dr).cross(Y).normalize();const q=new Qt().setFromAxisAngle(ax,min(.7-tot,o/.15));tot+=min(.7-tot,o/.15);for(const b of H){if(b==nk)R[b].premultiply(q);Q[b].copy(R[b]).multiply(SQ[b]);if(b!=nk){const p=par[b];P[b].copy(SP[b]).sub(SP[p]).applyQuaternion(R[p]).add(P[p])}}}}
  {const X0=new V(1,0,0);for(let it=0;it<3;it++){const sh=new V();let n=0;this.leg.forEach((l,i)=>{const w=1-c('a'+i);if(w<.01)return;const[a,b,d,e,f]=l,pa=par[a],A=new V().copy(SP[a]).sub(SP[pa]).applyQuaternion(R[pa]).add(P[pa]),dr=q=>new V(sin(c('v'+i)*RAD)*cos(q*RAD),-sin(q*RAD),cos(c('v'+i)*RAD)*cos(q*RAD)),C=new V(c('x'+i),c('y'+i),c('z'+i)).addScaledVector(dr(c('k'+i)),-SP[f].distanceTo(SP[e])).addScaledVector(dr(c('m'+i)),-SP[e].distanceTo(SP[d])).sub(A);const Lm=(SP[a].distanceTo(SP[b])+SP[b].distanceTo(SP[d]))*.975,x=C.length()-Lm,o=SOFT(x,.012);sh.addScaledVector(C.normalize(),o*w);n=max(n,o)});if(n<1e-4)break;if(g>.9&&sh.y<0)sh.y*=(1-g)*10;for(let b=0;b<this.n;b++)P[b].addScaledVector(sh,.8)}}
  // tail: against the ground, not against him
  {const w=clamp(c('tw'),0,1);if(w>.001){const f=_v.set(0,0,1).applyQuaternion(R[0]),pl=_v2.set(0,1,0).applyQuaternion(R[0]);const hx=f.x+pl.x*0,hz=f.z,hy=abs(f.y)>.94?c('yaw')*RAD:Math.atan2(hx,hz);const T4=['tail2','tail3','tail4','tail_04'].map(n=>ix[n]);
    T4.forEach((b,j)=>{const n=T4[j+1],p=par[b];P[b].copy(SP[b]).sub(SP[p]).applyQuaternion(R[p]).add(P[p]);const ln=n!=null?SP[n].distanceTo(SP[b]):.09,el=max((j==0?c('e2'):j==1?c('e3'):c('e4'))*RAD,Math.asin(clamp(([.055,.05,.046,.04][j]-P[b].y)/ln,-1,1))),ya=hy+PI+c('ty')*RAD*[.35,.8,1.1,1.1][j]+(this.tailW||0)*[.4,.8,1.2,1.2][j],want=new V(sin(ya)*cos(el),sin(el),cos(ya)*cos(el)),s=n!=null?SP[n].clone().sub(SP[b]):SP[b].clone().sub(SP[p]);s.normalize().applyQuaternion(R[p]);R[b].setFromUnitVectors(s,want).multiply(R[p]);R[b].slerp(R[p],1-w);Q[b].copy(R[b]).multiply(SQ[b])})}}
  // legs
  const X=new V(1,0,0);this.leg.forEach((l,i)=>{const[a,b,d,e,f]=l,pa=par[a],T=R[pa],air=c('a'+i),s=SIDE[i],hind=i%2==0;P[a].copy(SP[a]).sub(SP[pa]).applyQuaternion(T).add(P[pa]);
   const fr=new Qt().slerp(hind?R[ix.hips]:R[ix.chest],air),tv=c('v'+i)*RAD,dir=(q,o)=>o.set(sin(tv)*cos(q*RAD),-sin(q*RAD),cos(tv)*cos(q*RAD)).applyQuaternion(fr);
   const G=new V(c('x'+i),c('y'+i),c('z'+i));if(air>.001){const L=new V(c('x'+i),c('y'+i),c('z'+i));if(air<.999){/* the same numbers mean different places; the caller blends them */}G.copy(L).applyQuaternion(hind?R[ix.hips]:R[ix.chest]).add(P[a]).lerp(L,1-air);G.y=.014+SOFT((G.y-.014),.02)}
   const D=P[f].copy(G).addScaledVector(dir(c('k'+i),_v),-SP[f].distanceTo(SP[e])),kd=_v.clone();P[e].copy(D);const Cc=D.clone().addScaledVector(dir(c('m'+i),_v),-SP[e].distanceTo(SP[d])),md=_v.clone();P[f].copy(G);
   const l1=SP[a].distanceTo(SP[b]),l2=SP[b].distanceTo(SP[d]);let to=Cc.clone().sub(P[a]),L=to.length();const lo=abs(l1-l2)*1.12,sf=mix(.003,.014,air);let Lm=min(lo+SOFT((L-lo),sf),(l1+l2)*.992);{const O=this.len3[i],mx=2.6*(this.dt3||9);if(O!=null)Lm=clamp(Lm,O-mx,O+mx);this.len3[i]=Lm}to.normalize();
   // keep the wrist or hock above the ground, and never let a limb whip round faster than a real one could
   {const lo2=.028,ty=(lo2-P[a].y)/Lm;if(air>.5&&to.y<ty&&ty<.95){const h=hypot(to.x,to.z)||1e-3,w=Math.sqrt(1-ty*ty)/h;to.set(to.x*w,ty,to.z*w).normalize()}
    const O=this.to3[i],mx=13*(this.dt3||9);if(O){const g=O.angleTo(to);if(g>mx){const q=new Qt().setFromUnitVectors(O,to);to.copy(O).applyQuaternion(new Qt().slerp(q,mx/g)).normalize()}}this.to3[i]=to.clone()}
   this.over3[i]=L-Lm;
   {Cc.copy(P[a]).addScaledVector(to,Lm);const sh=Cc.clone().sub(D.clone().addScaledVector(md,-SP[e].distanceTo(SP[d])));P[e].add(sh);P[f].add(sh);if(air>.5){P[e].y=.016+SOFT(P[e].y-.016,.006);P[f].y=.012+SOFT(P[f].y-.012,.006)}}
   const sx=X.clone().applyQuaternion(fr),oa=c('o'+i)*RAD,pole=to.clone().cross(sx).normalize().multiplyScalar(hind?1:-1),out=sx.addScaledVector(to,-sx.dot(to)).normalize();pole.multiplyScalar(cos(oa)).addScaledVector(out,sin(oa)*s);const xx=(l1*l1-l2*l2+Lm*Lm)/(2*Lm),hh=Math.sqrt(max(0,l1*l1-xx*xx));P[b].copy(P[a]).addScaledVector(to,xx).addScaledVector(pole,hh);P[d].copy(Cc);
   // each bone turns with its own piece of the leg, hinge axis kept sideways
   {const O=this.po3[i],mx=16*(this.dt3||9);if(O){const w=O.clone().addScaledVector(to,-O.dot(to)).normalize(),g=w.angleTo(pole);if(g>mx){pole.lerpVectors(w,pole,mx/g);if(pole.lengthSq()<.02)pole.copy(w);pole.addScaledVector(to,-pole.dot(to)).normalize();P[b].copy(P[a]).addScaledVector(to,(l1*l1-l2*l2+Lm*Lm)/(2*Lm)).addScaledVector(pole,hh)}}this.po3[i]=pole.clone()}
   const hinge=new V().crossVectors(hind?to:pole,hind?pole:to).normalize();const sd=new V(cos(tv),0,-sin(tv)).applyQuaternion(fr);if(hinge.dot(sd)<0)hinge.negate();
   const fm=(dv,sv)=>{const z=dv.clone().normalize(),x=sv.clone().addScaledVector(z,-sv.dot(z)).normalize(),y=new V().crossVectors(z,x);return new Qt().setFromRotationMatrix(new T4M().makeBasis(x,y,z))};
   const seg=(k,p0,p1,q0,q1,sv)=>{const o=fm(SP[p1].clone().sub(SP[p0]),X),n=fm(q1.clone().sub(q0),sv);R[k].copy(n).multiply(o.invert());Q[k].copy(R[k]).multiply(SQ[k]);const V0=this.tw3[k],mx=17*(this.dt3||9);if(V0){const g=V0.angleTo(Q[k]);if(g>mx){Q[k].copy(V0.clone().slerp(Q[k],mx/g));R[k].copy(Q[k]).multiply(SQ[k].clone().invert())}}this.tw3[k]=Q[k].clone()};
   seg(a,a,b,P[a],P[b],hinge);seg(b,b,d,P[b],P[d],hinge);const sm2=hinge.clone().lerp(sd,.7).normalize();seg(d,d,e,P[d],P[e],sm2);seg(e,e,f,P[e],P[f],sd);R[f].copy(R[e]);Q[f].copy(R[f]).multiply(SQ[f])});
  for(let b=0;b<this.n;b++){const p=par[b];if(p>=0){_v.copy(this.lp[b]).applyQuaternion(Q[p]).add(P[p]);this.gap=max(this.gap||0,_v.distanceTo(P[b]));P[b].copy(_v)}}
  if(W<.999){const x=1-W;P[0].lerp(SP[0],x);for(let b=0;b<this.n;b++)Q[b].slerp(SQ[b],x);for(let b=0;b<this.n;b++){const p=par[b];if(p>=0)P[b].copy(this.lp[b]).applyQuaternion(Q[p]).add(P[p])}}},
 kind3(b){return/^(neck1|head|jaw|ear)/.test(this.B[b].name)?'H':''},over3:[0,0,0,0],to3:[],tw3:[],po3:[],len3:[]};
const T4M=T.Matrix4;

// what he gets up to. do(name): sit, lie, roll, spot (dashes to a spot, freezes, tears back)
export class Play{
 constructor(d,f){this.d=d;this.f=f;this.s=null}
 get busy(){return!!this.s}
 stop(){this.s=null;this.f.burst=0;this.d.zest=0}
 do(n,o={}){this.stop();this.s={n,p:0,t:0,...o};return true}
 update(dt){const s=this.s,{d,f}=this,R=Math.random;if(!s)return false;s.t+=dt;const a=d.act,at=n=>a&&!a.seg&&a.node==n&&a.goal==n,go=p=>{s.p=p;s.t=0};
  if(s.n=='spot'){const near=(x,z)=>hypot(x-d.x,z-d.z);
   if(s.p==0){if(!s.home)s.home=[d.x,d.z];if(!s.aim){s.aim=1;const L=near(s.x,s.z)||1,k=max(.35,1-.98/L);s.x=d.x+(s.x-d.x)*k;s.z=d.z+(s.z-d.z)*k}f.burst=1;d.zest=1;f.update(s.x,s.z,dt);if(!f.go&&near(s.x,s.z)<1.1||s.t>9){d.vt=0;d.omt=0;const e=wrap(Math.atan2(s.home[0]-d.x,s.home[1]-d.z)-d.yaw);d.side3=e<0?-1:1;if(d.want('spot')){d.act.tilt=R()<.6?1:0;s.hold=1.5+R()*1.3;go(1)}}}
   else if(s.p==1){d.vt=0;d.omt=0;d.lookT=d.lookPT=0;if(at('spot')&&a.hold>.12&&!s.seen){s.seen=1;s.freeze&&s.freeze()}if(at('spot')&&a.hold>s.hold){s.flee&&s.flee();const L=near(...s.home);s.L=L;{const e=wrap(Math.atan2(s.home[0]-d.x,s.home[1]-d.z)-d.yaw);a.turn=a.mir*min(abs(e)*.86,2.75)}s.sw=(R()<.5?-1:1)*min(.55,L*.13);d.M.puff=max(d.M.puff,.75);d.M.out=1;d.M.left=6;d.M.far=.95;go(2)}}
   else if(s.p==2){const[hx,hz]=s.home,L=near(hx,hz),q=clamp(1-L/max(1,s.L),0,1),w=s.sw*sin(q*PI*2)*sm(L/1.6),nx=(hz-d.z)/max(.1,L),nz=-(hx-d.x)/max(.1,L);d.zest=1;f.burst=1;f.update(hx+nx*w,hz+nz*w,dt);if(!f.go&&!a&&s.t>.6&&L<1.3||s.t>9){f.burst=0;d.vt=0;d.omt=0;if(d.want('bow'))go(3)}}
   else if(s.p==3){d.vt=0;d.omt=0;d.zest=0;if(at('bow')&&a.hold>1.1){d.want('stand');go(4)}}
   else if(!a)this.stop();
   return true}
  d.vt=0;d.omt=0;d.lookT=d.lookPT=0;
  if(s.p==0){if(d.want(s.n))go(1)}
  else if(s.p==1){if(at(s.n)&&a.hold>(s.hold||(s.n=='roll'?5:8))){if(s.n=='roll'&&R()<.45){d.want('lie');go(2)}else{d.want('stand');go(3)}}}
  else if(s.p==2){if(at('lie')&&a.hold>1.6){d.want('stand');go(3)}}
  else if(s.p==3){if(!a){if(s.n=='roll'){if(d.want('shake'))go(4)}else this.stop()}}
  else if(s.p==4){if(at('shake')&&a.sh>1.05){d.want('stand');go(5)}}
  else if(!a)this.stop();
  return true}
}

const JAWB={value:.11},LIPU=.0575,jopen=a=>clamp((a+.349)/.549,0,1.1);export const jawBack=x=>{JAWB.value=x};
export class Dog{
 constructor(g){
  this.obj=g.scene;let sk;g.scene.traverse(o=>{if(o.isSkinnedMesh)sk=o});this.mesh=sk;sk.frustumCulled=false;this.wrist(sk);
  const B=[];g.scene.getObjectByName('root').traverse(o=>{if(o.isBone||o.isObject3D)B.push(o)});this.B=B;this.n=B.length;const ix={};B.forEach((b,i)=>ix[b.name]=i);this.ix=ix;
  this.par=B.map(b=>B.indexOf(b.parent));const id=n=>ix[san(n)];this.leg=LEG.map(l=>l.map(id));
  this.group=new Int8Array(this.n).fill(-1);this.leg.forEach((l,k)=>l.forEach(b=>this.group[b]=k));this.group[id('clavicle.L')]=1;this.group[id('clavicle.R')]=3;
  this.P=B.map(()=>new V());this.Q=B.map(()=>new Qt());this.lp=B.map(()=>new V());this.lq=B.map(()=>new Qt());this.ex=B.map(()=>null);
  this.clip={};for(const n of['walk','run','idle'])this.clip[n]=this.table(g.animations.find(a=>a.name==n),n);
  this.even();this.soften('walk');this.soften('run');
  // toe height when standing on the ground, from the bind pose
  this.rest=this.leg.map(l=>{const i=sk.skeleton.bones.indexOf(B[l[4]]);return new V().setFromMatrixPosition(sk.skeleton.boneInverses[i].clone().invert()).y});
  this.bq=this.leg.map(l=>l.map(b=>{const i=sk.skeleton.bones.indexOf(B[b]);return new Qt().setFromRotationMatrix(sk.skeleton.boneInverses[i].clone().invert())}));
  this.bo=this.leg.map((l,i)=>l.map((b,k)=>k?B[b].position.clone().applyQuaternion(this.bq[i][k-1]):null));
  {const p=sk.geometry.attributes.position;const fx=[];for(let i=0;i<p.count;i++)if(p.getZ(i)>.51&&p.getY(i)>.5)fx.push(p.getX(i));fx.sort((a,b)=>a-b);const hi=sk.skeleton.bones.indexOf(B[ix.head]);const nose=new V((fx[fx.length*.03|0]+fx[fx.length*.97|0])/2,.555,.53).applyMatrix4(sk.bindMatrix).applyMatrix4(sk.skeleton.boneInverses[hi]);
   this.nose=nose;this.chB=null;
   // each clip's average twist and tilt, measured against a straight dog, so it can be taken out bone by bone
   this.skew={};const J=['root','chest','neck1','head'],at=n=>sk.skeleton.bones.indexOf(B[ix[n]]),bi={};for(const n of['hips','chest','neck1','head'])bi[n]=new Qt().setFromRotationMatrix(sk.skeleton.boneInverses[at(n)]).normalize();this.chB=bi.chest;
   for(const n of['walk','run','idle']){const K={y:[0,0,0,0],r:[0,0,0,0],xc:0};this.skew[n]=K;const v=new V(),q=new Qt();
    for(let pass=0;pass<4;pass++){const dy=[0,0,0,0],dr=[0,0,0,0];let xc=0;for(let k=0;k<32;k++){this.pose(n,k/32);J.forEach((b,m)=>(this.ex[ix[b]]||(this.ex[ix[b]]=new Qt())).setFromEuler(_e.set(0,K.y[m],K.r[m],'YXZ')));this.fk();
      ['hips','chest','neck1','head'].forEach((b,m)=>{q.copy(this.Q[ix[b]]).multiply(bi[b]);v.set(0,1,0).applyQuaternion(q);dr[m]+=Math.atan2(v.x,v.y)/32;if(m<3){v.set(0,0,1).applyQuaternion(q)}else v.copy(nose).applyQuaternion(this.Q[ix.head]);dy[m]+=Math.atan2(v.x,v.z)/32});xc+=(this.P[ix.hips].x+this.P[ix.chest].x)/64}
     for(let m=0;m<4;m++){K.y[m]-=dy[m]-(m?dy[m-1]:0);K.r[m]+=dr[m]-(m?dr[m-1]:0)}K.xc=xc-.003}
    if(n=='run'){const m=[0,0];for(let k=0;k<32;k++){this.pose(n,k/32);J.forEach((b,m)=>this.ex[ix[b]].setFromEuler(_e.set(0,K.y[m],K.r[m],'YXZ')));this.fk();this.leg.forEach((l,i)=>m[i%2]+=(this.P[l[4]].x-K.xc)/64)}this.runMid=m}
    J.forEach(b=>this.ex[ix[b]]=null)}}
  // a small glint in each eye, fixed to the head
  {const p=sk.geometry.attributes.position,hi=sk.skeleton.bones.indexOf(B[ix.head]);for(const[x,y]of[[-.0252,.6182],[.0434,.6187]]){let b=-1,bz=-9;for(let i=0;i<p.count;i++)if(hypot(p.getX(i)-x,p.getY(i)-y)<.0035&&p.getZ(i)>bz){bz=p.getZ(i);b=i}
   const m=new T.Mesh(new T.SphereGeometry(.00095,10,8),new T.MeshBasicMaterial({color:'#a99d8c'}));m.position.set(x,y,bz-.0004).applyMatrix4(sk.bindMatrix).applyMatrix4(sk.skeleton.boneInverses[hi]);B[ix.head].add(m)}}
  // the lower jaw swings in the shader; inside of the mouth and tongue move with it
  this.U={value:0};const swing=(m,skin)=>{m.onBeforeCompile=q=>{q.uniforms.jawA=this.U;q.uniforms.jawB=JAWB;if(skin)q.fragmentShader='varying float vLip;\n'+q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.012,.010),vLip*.9);');q.vertexShader=(skin?'attribute vec2 _jaw;varying float vLip;\n#define JW _jaw.x':'attribute float _jaw;\n#define JW _jaw')+'\n#define LIPF .044\nuniform float jawA,jawB;\nvec3 jawR(vec3 v){vec3 k=vec3('+MOUTH.axis.map(x=>x.toFixed(5))+');float a=jawA*JW;return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(skin?'vLip=_jaw.y;':'')+'if(JW!=0.){vec3 h=vec3('+MOUTH.hinge.map(x=>x.toFixed(5))+');vec3 jv=transformed-h,jd=vec3('+MOUTH.rail.d.map(x=>x.toFixed(5))+');float ju=max(0.,dot(jv,jd)),jo=clamp((jawA+.349)/.549,0.,1.1),jx=max(0.,ju-LIPF),jc=jx*jx/(jx+.006)*smoothstep(0.,.45,jo);jv-=jd*(ju*jawB*jo+jc*.55*step(1e-5,jawB));jv.y-=jc*.22*step(1e-5,jawB);transformed=jawR(jv)+h;}')};m.customProgramCacheKey=()=>skin?'jaw11':'jaw10';return m};
  swing(sk.material,true);{const g=new T.BufferGeometry(),A=(n,a,w,C=Float32Array)=>g.setAttribute(n,new T.BufferAttribute(new C(a),w));A('position',MOUTH.p,3);A('color',MOUTH.c,3);A('skinIndex',MOUTH.j,4,Uint8Array);A('skinWeight',MOUTH.k,4);A('_jaw',MOUTH.w,1);g.setIndex(MOUTH.f);g.computeVertexNormals();
   const m=new T.SkinnedMesh(g,swing(new T.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:0,side:T.DoubleSide})));m.frustumCulled=false;sk.parent.add(m);m.position.copy(sk.position);m.quaternion.copy(sk.quaternion);m.scale.copy(sk.scale);m.bind(sk.skeleton,sk.bindMatrix);this.mouth=m;this.tongue=new Tongue(sk,B[ix['jaw_01']]);this.hb=new Qt().setFromRotationMatrix(sk.skeleton.boneInverses[sk.skeleton.bones.indexOf(B[ix.head])]).normalize()}
  this.tdW=[.53,.744,.03,.244];this.w=this.analyse('walk');this.w.td[2]=fr(this.w.td[0]+.5);this.w.du[2]=this.w.du[0];this.w.td[3]=fr(this.w.td[1]+.5);this.w.du[3]=this.w.du[1];this.r=this.analyse('run');
  const W=this.w,R=this.r;
  // trot: same legs as the walk, re-timed so diagonal pairs land together
  const lf=this.tdW[1];this.tdT=[lf+.5,lf,lf,lf+.5].map(fr);
  // line the gallop up with the trot so the legs travel the least between them
  let b=9;for(let k=0;k<100;k++){const o=k/100,e=this.tdT.reduce((s,t,i)=>s+cyc(R.td[i]+o-t)**2,0);if(e<b){b=e;this.ro=o}}
  this.tdR=R.td.map(t=>fr(t+this.ro));
  // standing feet: average of the idle, on a slightly squarer base
  const I=this.clip.idle,st=[0,1,2,3].map(()=>new V());for(let k=0;k<20;k++){this.pose('idle',k/20);this.fk();this.leg.forEach((l,i)=>st[i].addScaledVector(this.P[l[4]],.05))}
  const xm=(st[0].x+st[2].x)/2,xf=(st[1].x+st[3].x)/2;st.forEach((p,i)=>p.x-=i%2?xf:xm);const h=(st[0].z+st[2].z)/2,f=(st[1].z+st[3].z)/2;this.stand=st.map((p,i)=>new V(p.x,this.rest[i],mix(i%2?f:h,p.z,.75)));
  this.dev={};for(const n of['walk','run','idle']){const a=[];for(let k=0;k<48;k++){this.pose(n,k/48);this.fk();a.push((this.P[ix.hips].y+this.P[ix.chest].y)/2)}const m=a.reduce((x,y)=>x+y)/48;this.dev[n]=a.map(x=>x-m);this.dev[n].m=m}
  this.reset(0,0,0);REST.init.call(this)}
 // The model's front wrist sits halfway up the leg. Bring it down to where a retriever's is, and hand the skin between to the forearm.
 wrist(sk,t=WRIST){this.fixed={};const K=sk.skeleton,ix=n=>K.bones.findIndex(b=>b.name==san(n)),M=i=>K.boneInverses[i].clone().invert(),g=sk.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  for(const s of['L','R']){const e=ix('frontLwr.'+s),h=ix('frontHorselink.'+s),f=ix('frontFoot.'+s),W=new V().setFromMatrixPosition(M(h)),F=new V().setFromMatrixPosition(M(f)),N=W.clone().lerp(F,t);
   const m=M(h).setPosition(N);K.boneInverses[h].copy(m).invert();const hp=N.clone().applyMatrix4(K.boneInverses[e]),fp=F.clone().applyMatrix4(K.boneInverses[h]);K.bones[h].position.copy(hp);K.bones[f].position.copy(fp);this.fixed[K.bones[h].name]=hp.toArray();this.fixed[K.bones[f].name]=fp.toArray();
   for(let i=0;i<p.count;i++){let a=-1,b=-1,z=-1,w=0;for(let c=0;c<4;c++){const j=si.getComponent(i,c),x=sw.getComponent(i,c);if(x>0&&j==e){a=c;w+=x}else if(x>0&&j==h){b=c;w+=x}else if(x<.02)z=c}if(!w||w<.02)continue;if(a<0){a=z;z=-1}else if(b<0){b=z}if(a<0||b<0)continue;
    const u=sm((p.getY(i)-(N.y-.036))/.072);si.setComponent(i,a,e);si.setComponent(i,b,h);sw.setComponent(i,a,w*u);sw.setComponent(i,b,w*(1-u))}}
  si.needsUpdate=sw.needsUpdate=true}
 table(a,n){const o=[];const D=a.duration,N=Math.round(D*24),per=n=='run'?N+1:N,cnt=n=='idle'?N-18:per;const get=(tr,t,w)=>{const it=tr.createInterpolant(new Float32Array(w));return Array.from(it.evaluate(t))};
  for(let b=0;b<this.n;b++){const nm=this.B[b].name,q=a.tracks.find(t=>t.name==nm+'.quaternion'),p=a.tracks.find(t=>t.name==nm+'.position');const F=[];let last=null;
   for(let k=0;k<cnt;k++){const s=(tr,w)=>{if(!tr)return null;let v=get(tr,k/24,w);if(n=='idle'&&k<18){const u=get(tr,min((k+cnt)/24,D),w),x=sm(k/18);const d=w==4&&u[0]*v[0]+u[1]*v[1]+u[2]*v[2]+u[3]*v[3]<0?-1:1;v=v.map((y,i)=>mix(u[i]*d,y,x))}return v};
    let v=s(q,4)||this.B[b].quaternion.toArray();if(last&&last[0]*v[0]+last[1]*v[1]+last[2]*v[2]+last[3]*v[3]<0)v=v.map(x=>-x);last=v;let w=this.fixed[nm]||s(p,3)||this.B[b].position.toArray();
     if(n=='idle'&&/^(root|spine|hips|chest)/.test(nm)){if(q){const e=get(q,D,4),d=e[0]*v[0]+e[1]*v[1]+e[2]*v[2]+e[3]*v[3]<0?-1:1;v=v.map((y,i)=>mix(y,e[i]*d,.75))}if(p){const e=get(p,D,3);w=w.map((y,i)=>mix(y,e[i],.75))}}F.push([...v,...w])}o.push(F)}
  return{F:o,n:cnt,T:cnt/24}}
 // The file's walk favours one side. Rebuild it so each step is the mirror of the one before, with a calmer sway.
 even(){const{B,ix}=this,c=this.clip.walk,N=c.n,H=N/2,sk=this.mesh.skeleton,bq=B.map(b=>{const i=sk.bones.indexOf(b);return i<0?new Qt():new Qt().setFromRotationMatrix(sk.boneInverses[i].clone().invert()).normalize()});
  const T=B.map((b,i)=>i).filter(i=>/^(root|spine|hips|chest|neck1|head$|clavicle|tail)/.test(B[i].name)),pair=i=>{const n=B[i].name;return/L$/.test(n)?ix[n.slice(0,-1)+'R']:/R$/.test(n)?ix[n.slice(0,-1)+'L']:i};
  const D=[],RP=[],mir=q=>new Qt(q.x,-q.y,-q.z,q.w),em=new Eu();for(let k=0;k<N;k++){for(let b=0;b<this.n;b++){this.lq[b].fromArray(c.F[b][k]);this.lp[b].fromArray(c.F[b][k],4)}this.fk();D.push(this.Q.map((q,b)=>q.clone().multiply(bq[b].clone().invert())));RP.push(this.P[0].clone())}
  const mean=T.map(b=>{const m=[0,0,0];for(let k=0;k<N;k++)for(let a=0;a<3;a++)m[a]+=c.F[b][k][4+a]/N;return m});
  const sway=n=>/head/.test(n)?.2:/neck/.test(n)?.3:/tail/.test(n)?1:.42,out=[];
  for(let k=0;k<N;k++){const o=(k+H)%N,W={};for(const b of T){const q=D[k][b].clone(),m=mir(D[o][pair(b)]);if(q.dot(m)<0)m.set(-m.x,-m.y,-m.z,-m.w);q.slerp(m,.5);if(!/clavicle/.test(B[b].name)){const w=sway(B[b].name);em.setFromQuaternion(q,'YXZ');em.y*=w;em.z*=w;q.setFromEuler(em)}W[b]=q.multiply(bq[b])}out.push(W)}
  for(let k=0;k<N;k++){const o=(k+H)%N;T.forEach((b,j)=>{const p=this.par[b],q=p<0?out[k][b].clone():out[k][p].clone().invert().multiply(out[k][b]);let v=mean[j].slice();const pb=T.indexOf(pair(b));if(/clavicle/.test(B[b].name)){v[1]=(v[1]+mean[pb][1])/2;v[2]=(v[2]+mean[pb][2])/2}if(p<0)v=[(RP[k].x-RP[o].x)*.5*.35,(RP[k].y+RP[o].y)/2,(RP[k].z+RP[o].z)/2];c.F[b][k]=[...q.toArray(),...v]})}
  }
 // take the small ticks out of the body's keys; legs keep their exact timing
 soften(n){const c=this.clip[n],N=c.n;for(let b=0;b<this.n;b++){if(this.group[b]>=0)continue;const F=c.F[b];c.F[b]=F.map((B,i)=>{const A=F[(i+N-1)%N],C=F[(i+1)%N],d=E=>B[0]*E[0]+B[1]*E[1]+B[2]*E[2]+B[3]*E[3]<0?-1:1,a=d(A),e=d(C),o=B.map((v,q)=>.5*v+.25*(A[q]*(q<4?a:1)+C[q]*(q<4?e:1))),l=hypot(o[0],o[1],o[2],o[3]);return o.map((v,q)=>q<4?v/l:v)})}}
 // smooth cyclic sample of one bone
 smp(c,b,u,out){const F=c.F[b],n=c.n,x=fr(u)*n,i=Math.floor(x)%n,t=x-Math.floor(x),A=F[(i+n-1)%n],B=F[i],C=F[(i+1)%n],D=F[(i+2)%n];
  const sg=E=>B[0]*E[0]+B[1]*E[1]+B[2]*E[2]+B[3]*E[3]<0?-1:1,a=sg(A),cc=sg(C),d=sg(D);
  for(let k=0;k<7;k++){const q=k<4,p0=A[k]*(q?a:1),p1=B[k],p2=C[k]*(q?cc:1),p3=D[k]*(q?d:1);out[k]=p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)))}const l=hypot(out[0],out[1],out[2],out[3]);for(let k=0;k<4;k++)out[k]/=l;return out}
 pose(n,u){const o=[];for(let b=0;b<this.n;b++){this.smp(this.clip[n],b,u,o);this.lq[b].fromArray(o);this.lp[b].fromArray(o,4)}}
 fk(from=0){const{P,Q,lp,lq,par,ex}=this;for(let b=from;b<this.n;b++){const p=par[b];if(p<0){P[b].copy(lp[b]);Q[b].copy(lq[b])}else{P[b].copy(lp[b]).applyQuaternion(Q[p]).add(P[p]);Q[b].copy(Q[p]).multiply(lq[b])}if(ex[b])Q[b].premultiply(ex[b])}}
 analyse(n){const K=240,z=[[],[],[],[]],y=[[],[],[],[]],x=[[],[],[],[]];for(let k=0;k<K;k++){this.pose(n,k/K);this.fk();this.leg.forEach((l,i)=>{const p=this.P[l[4]];z[i].push(p.z);y[i].push(p.y);x[i].push(p.x)})}
  const td=[],du=[],g=[],cz=[],S=[];for(let i=0;i<4;i++){const v=z[i].map((_,k)=>(z[i][(k+3)%K]-z[i][(k+K-3)%K])*K/6),lo=min(...v),yl=min(...y[i]),yr=max(...y[i])-yl;const ok=v.map((s,k)=>s<.3*lo&&y[i][k]<yl+(n=='run'?.4:.55)*yr);
   let bs=0,bl=0;for(let k=0;k<K;k++)if(ok[k]&&!ok[(k+K-1)%K]){let l=0;while(ok[(k+l)%K]&&l<K)l++;if(l>bl){bl=l;bs=k}}
   const fx={walk:{3:[.235,.54]},run:{1:[.8,.27]}}[n][i];if(fx){bs=Math.round(fx[0]*K);bl=Math.round(fx[1]*K)}
   td.push(bs/K);du.push(bl/K);let s=0;for(let k=0;k<bl;k++)s+=y[i][(bs+k)%K]/bl;g.push(s);const a=z[i][bs],b=z[i][(bs+bl)%K];cz.push((a+b)/2);S.push(a-b)}
  const f=1/this.clip[n].T;return{td,du,g,cz,S,f,V:S.reduce((s,x,i)=>s+x/du[i]*f/4,0)}}
 reset(x,z,yaw){this.x=x;this.z=z;this.yaw=yaw;this.v=0;this.vt=0;this.om=0;this.omt=0;this.omf=0;this.p=0;this.m=0;this.mv=false;this.s=0;this.rn=0;this.sL=0;this.rL=0;this.ear=[0,0];this.tl=[0,0];this.hy=null;this.pp=0;this.jaw=-.2;this.M={puff:0,been:0,out:0,left:1+Math.random()*2,far:.8,e:0,ev:0,o:.4,f:[0,0],s:[0,0],p:0};this.bend=0;this.look=0;this.lookV=0;this.lookP=0;this.lookT=0;this.lookPT=0;this.t=0;this.act=null;this.jl=null;this.P3=this.P4=null;this.Q3=this.Q4=null;this.lift3=[0,0,0,0];this.flop3=[0,0,0,0];this.flap=0;this.side3=0;this.roll=0;this.limbs=[0,1,2,3].map(()=>({l:0,p:0,e:0}));this.acc=0;this.drop=0;this.dT=0;this.dV=0;
  this.foot=this.stand.map((s,i)=>({pos:this.toW(s,new V()),st:1,off:new V(),sp0:0,step:null,u:0,cd:0,tg:new V()}));this.step(1/60)}
 toW(p,o){const c=cos(this.yaw),s=sin(this.yaw);return o.set(this.x+p.x*c+p.z*s,p.y,this.z-p.x*s+p.z*c)}
 toM(p,o){const c=cos(this.yaw),s=sin(this.yaw),x=p.x-this.x,z=p.z-this.z;return o.set(x*c-z*s,p.y,x*s+z*c)}
 params(){const{w,r,s,rn}=this,v=this.v,td=[],du=[];for(let i=0;i<4;i++){const a=this.tdW[i]+cyc(this.tdT[i]-this.tdW[i])*s;td.push(a+cyc(this.tdR[i]-a)*rn);du.push(mix(mix(mix(.68,.6,min(1,v/.85)),.455,s),max(r.du[i],.24),rn))}
  const f=mix(mix(.95+.55*min(v/.85,1.2),1.52+.36*v,s),r.f*(.72+.28*v/4),rn);return{td,du,f:f*(1+sm(abs(this.om)/1.7)*mix(mix(.16,.06,s),.05,rn))}}
 // walk/trot leg: where the paw goes and how the lower leg is folded, in the dog's own space
 limb(i,o){const A=ACT[i%2],G=this.G2,d=G.du[i],u=this.foot[i].u,s=sm(this.s),S=min(.42,this.v/G.f*d),am=sm(clamp(.35+this.v/.7,0,1)),L=this.limbs[i],R=PI/180;
  const j=this.P[this.leg[i][0]],x=(i<2?1:-1)*(i%2?.074:.064),fold=(u)=>{const l=crv(A.lean,u,d,s),p=crv(A.roll,u,d,s);return[mix(-3,l,am)*R,mix(0,p,am)*R]};
  const o3=this.bo[i][3],o4=this.bo[i][4],arm=(l,p)=>{const cl=cos(l),sl=sin(l),cp=cos(p),sp=sin(p);return[o3.y*cl-o3.z*sl+o4.y*cp-o4.z*sp,o3.y*sl+o3.z*cl+o4.y*sp+o4.z*cp]}; // y,z from hock to toe
  const[l,p]=fold(u);L.l=l;L.p=p;L.e=u<d?0:p*sm((u-d)/(1-d)*4)*1.0;const y0=this.rest[i];
  if(u<d)return o.set(x,y0,A.c+S*(.5-u/d));
  const q=(u-d)/(1-d),f0=fold(d),f1=fold(0),a0=arm(...f0),a1=arm(...f1),a=arm(l,p),z0=A.c-S/2-a0[1],z1=A.c+S/2-a1[1],Y0=y0-a0[0],Y1=y0-a1[0],m=-S/d*(1-d)*.55,q2=q*q,q3=q2*q;
  const cz=z0*(2*q3-3*q2+1)+m*(q3-2*q2+q)+z1*(3*q2-2*q3)+m*(q3-q2),b=Math.pow(q,.85),cy=mix(Y0,Y1,sm(q))+mix(A.up[0],A.up[1],s)*am*16*b*b*(1-b)*(1-b);
  const fl=y0+.026*sin(clamp(L.e,0,1.57)),yy=cy+a[0],e=yy-fl;return o.set(x,fl+(e+Math.sqrt(e*e+1.6e-5*q*(1-q)*4))/2,cz+a[1])}
 // lay the folded shape over the clip's leg
 fold(i,w){const l=this.leg[i],L=this.limbs[i],{P,Q}=this,ang=[0,0,L.l,L.p,L.e],yw=_q.setFromAxisAngle(Y,-this.bend*(i%2?-.35:.45));
  for(let k=0;k<5;k++){_q2.setFromAxisAngle(XX,ang[k]).multiply(this.bq[i][k]).premultiply(yw);Q[l[k]].slerp(_q2,w)}
  for(let k=1;k<5;k++)P[l[k]].copy(this.lp[l[k]]).applyQuaternion(Q[l[k-1]]).add(P[l[k-1]])}
 target(i,o,rn,sc){const{w,r}=this,p=this.P[this.leg[i][4]],g=mix(w.g[i],r.g[i],rn),c=mix(w.cz[i],r.cz[i],rn);const px=p.x-this.runMid[i%2]*rn;return o.set(i%2?px:px*mix(1,.62,rn),this.rest[i]+max(0,p.y-g)*mix(clamp(.45+.6*sc,.45,1.1),.9,rn),c+(p.z-c)*sc)}
 // set local pose for current phases
 build(G){const a=[],b=[],q=new Qt(),q2=new Qt(),v=new V(),C=this.clip,{w,r}=this,L=this.foot;
  const cl=(A,i,u,d)=>A.td[i]+(u<d?u/d*A.du[i]:A.du[i]+(u-d)/(1-d)*(1-A.du[i]));
  for(let k=0;k<this.n;k++){const g=this.group[k];let uw=this.p,ur=this.p-this.ro;if(g>=0){uw=cl(w,g,L[g].u,G.du[g]);ur=cl(r,g,L[g].u,G.du[g])}
   this.smp(C.walk,k,uw,a);q.fromArray(a);v.fromArray(a,4);
   if(this.rn>.001){this.smp(C.run,k,ur,b);q.slerp(q2.fromArray(b),this.rn);v.lerp(_v.fromArray(b,4),this.rn)}
   if(this.m<.999){this.smp(C.idle,k,this.t/C.idle.T,b);q2.fromArray(b);const x=sm(this.m);q.slerp(q2,1-x);v.lerp(_v.fromArray(b,4),1-x)}
   this.lq[k].copy(q);this.lp[k].copy(v)}
  const d=(n,u)=>{const A=this.dev[n],x=fr(u)*48,i=Math.floor(x),t=x-i,a=A[(i+47)%48],b=A[i%48],c=A[(i+1)%48],e=A[(i+2)%48];return b+.5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*(b-c)+e-a)))},x=sm(this.m);
  const bob=x*mix(mix(.62,.5,this.s)*d('walk',this.p),.22*d('run',this.p-this.ro),this.rn)+(1-x)*.75*d('idle',this.t/C.idle.T);
  const lvl=(1-x)*(this.dev.walk.m+.016-this.dev.idle.m)+x*this.rn*(this.dev.walk.m+.012-this.dev.run.m);
  this.lp[0].y+=lvl-bob-this.drop-x*(1-this.rn)*mix(.004,.012,this.s);
  const e=(n,f)=>{const i=this.ix[n];(this.ex[i]||(this.ex[i]=new Qt())).copy(f)},E=(y,p=0,r=0)=>_q.setFromEuler(_e.set(p,y,r,'YXZ')),B=this.bend;
  const wt=x*(1-this.rn),W=this.skew,K=(k,m)=>(1-x)*W.idle[k][m]+x*mix(W.walk[k][m],W.run[k][m],this.rn);this.lp[0].x-=(1-x)*W.idle.xc+x*mix(W.walk.xc,W.run.xc,this.rn)-B*BOW+Math.tan(this.roll)*.40;e('chest',E(K('y',1),0,K('r',1)));e('root',E(-B*.45+K('y',0),-.075*wt,this.roll+K('r',0)));e('spine1',E(B*.3));e('spine2',E(B*.3));e('spine_04',E(B*.3));const wn=this.wan||0;e('neck1',E(B*.25+this.look*.45+wn*.5+K('y',2),this.lookP*.4,K('r',2)-this.roll*.4));e('head',E(this.look*.45+wn*.6+K('y',3),this.lookP*.6-.05+.02*sin(this.t*.73+2),K('r',3)+wn*.45+this.look*.10-this.roll*.5));const wg=((1-x)*.34+x*(1-this.rn)*.12)*(.75+.25*sin(this.t*.9)),wp=this.t*2*PI*2.1;e('tail2',E(-B*.35+wg*sin(wp),this.tl[0]));e('tail3',E(-B*.3+wg*.8*sin(wp-.7)));e('tail4',E(wg*.7*sin(wp-1.4),this.tl[0]*.8));const ea=this.ear[0],eb=.16*this.rn*x;e('earL',E(0,eb,ea));e('earR',E(0,eb,-ea));e('earL_01',E(0,eb*.6,ea*.8));e('earR_01',E(0,eb*.6,-ea*.8));this.fk();
  // a neck only turns so far: whatever the pose, the look and the wandering add up to, ease it off before the jaw meets the shoulder
  {const f=_v.set(0,0,1).applyQuaternion(q.copy(this.Q[this.ix.chest]).multiply(this.chB)),cy=Math.atan2(f.x,f.z),n=_v.copy(this.nose).applyQuaternion(this.Q[this.ix.head]),a=wrap(Math.atan2(n.x,n.z)-cy),t=abs(a);this.turn=a;
   if(t>NECK[0]){const to=NECK[0]+NECK[1]*Math.tanh((t-NECK[0])/NECK[1]),w=(to-t)*Math.sign(a)*.5;q2.setFromAxisAngle(Y,w);for(const b of[this.ix.neck1,this.ix.head])this.ex[b].premultiply(q2);this.fk(min(this.ix.neck1,this.ix.head));this.turn=Math.sign(a)*to}}}
 step(dt){this.t+=dt;const k=(r)=>1-Math.exp(-r*dt);
  if(this.act&&this.vt>.03)this.rise(2);this.play(dt);const want=this.vt>.03&&!this.act;
  // speed and turn: eased so nothing starts or stops dead
  const amax=this.zest&&(this.vt>this.v||this.v>1)?(this.vt>this.v?5.2:6.2):this.vt>this.v?(this.v<.9?1.45:this.vt>2.5?3.2:1.9):(this.v>2?4.2:1.9);this.acc+=(clamp((this.vt-this.v)*5,-amax,amax)-this.acc)*k(9);
  if(this.mv||want){this.v=max(0,this.v+this.acc*dt)}
  this.omf+=((this.mv?this.omt:0)-this.omf)*k(11);this.om+=(this.omf-this.om)*k(9);
  const s1=this.v>1.12?1:this.v<1.02?0:this.s>.5?1:0;this.sL+=clamp(s1-this.sL,-dt/.42,dt/.5);this.s=sm(this.sL);const r1=this.v>2.55?1:this.v<2.25?0:this.rn>.5?1:0;this.rL+=clamp(r1-this.rL,-dt/.55,dt/.55);this.rn=sm(this.rL);
  if(!this.mv&&want){this.mv=true;this.begin()}
  if(this.mv&&!want&&this.v<.1){this.mv=false;this.v=0;this.acc=0;for(const f of this.foot)if(!f.st)f.go=1}
  this.m=clamp(this.m+(this.mv?dt/.3:-dt/.42),0,1);
  this.yaw+=this.om*dt;{const s=this.om*PIV*sm(this.v/.5);this.x+=(sin(this.yaw)*this.v+cos(this.yaw)*s)*dt;this.z+=(cos(this.yaw)*this.v-sin(this.yaw)*s)*dt}
  this.bend+=(clamp(this.om*.3,-.6,.6)-this.bend)*k(6);this.roll+=(-LEAN[1]*Math.tanh(this.om*this.v*LEAN[0]/LEAN[1])-this.roll)*k(6);this.lookV=(this.lookV||0)+((clamp(this.lookT,-1,1)-this.look)*27-10*(this.lookV||0))*dt;this.look+=this.lookV*dt;this.lookP+=(this.lookPT-this.lookP)*k(4);
  const G=this.params(),t=this.t;this.wan=.05*sin(t*.61)+.035*sin(t*1.07+1.3)+.02*sin(t*1.93+.4);if(this.mv)this.p=fr(this.p+G.f*dt*(1+.018*sin(t*.83)+.012*sin(t*1.71+2)));
  this.foot.forEach((f,i)=>f.u=fr(this.p-G.td[i]));this.build(G);this.G=G;{const h=this.P[this.ix.head].y,q=this.P[this.ix.hips].y,sp=(a,to,w,z)=>{a[1]+=((to-a[0])*w*w-2*z*w*a[1])*dt;a[0]+=a[1]*dt};if(this.hy){sp(this.ear,clamp((this.hy[0]-h)/dt*.55,-.10,.34),15,.42);sp(this.tl,clamp((q-this.hy[1])/dt*.35,-.2,.2),10,.5)}this.hy=[h,q];
  this.mood(dt)}
  const tg=new V(),tm=new V();
  this.foot.forEach((f,i)=>{
   if(this.mv){const S=mix(this.w.S[i],this.r.S[i],this.rn),d=G.du[i],sc=clamp(this.v/G.f*d/S,0,1.5);this.target(i,tm,this.rn,sc);if(this.rn<.999){this.G2=G;this.limb(i,_v2);tm.lerp(_v2,1-this.rn)}
    if(f.u>=d||f.u<d*.4)f.early=0;const sw=f.u>=d||f.early,sp=f.u>=d?(f.u-d)/(1-d):0;const la=this.om*d/G.f*.5*sm(sp),c=cos(la),s=sin(la);tm.set(tm.x*c+REACH*Math.tanh((tm.z*s+this.om*PIV*sm(this.v/.5)*d/G.f*.5*sm(sp))/REACH),tm.y,tm.z*c-tm.x*s);this.toW(tm,tg);f.tg.copy(tg);f.step=null;
    if(sw){if(f.st){f.st=0;f.off.copy(f.pos).sub(tg);f.sp0=sp}f.pos.copy(tg).addScaledVector(f.off,1-sm((sp-f.sp0)/max(.02,.94-f.sp0)));f.pos.y=max(f.pos.y,this.rest[i])}
    else{if(!f.st){f.st=1}f.pos.y+=(this.rest[i]-f.pos.y)*k(30)}
   }else{ // settle: one small step at a time until the stance is comfortable
    this.toW(this.stand[i],tg);f.tg.copy(tg);f.cd-=dt;
    if(!f.step&&(f.go||(f.st&&this.m<.6&&f.cd<0&&hypot(f.pos.x-tg.x,f.pos.z-tg.z)>.035&&!this.foot.some(o=>o.step)))){const L=hypot(f.pos.x-tg.x,f.pos.z-tg.z);f.step={a:f.pos.clone(),t:0,T:f.go?.2+L*.35:.27+L*.4,h:f.go?.012:.022+L*.12};f.go=0;f.st=0}
    if(f.step){const q=f.step;q.t+=dt/q.T;const x=sm(q.t);f.pos.lerpVectors(q.a,tg,x);f.pos.y=mix(q.a.y,this.rest[i],x)+q.h*4*x*(1-x);if(q.t>=1){f.step=null;f.st=1;f.cd=.12;f.pos.copy(tg)}}}
  });
  // sink the body a touch if a planted leg would otherwise overreach
  let need=0;this.err=0;this.foot.forEach((f,i)=>{this.toM(f.pos,tm);const fw=sm(this.m)*(1-this.rn);if(fw>.001)this.fold(i,fw);const o=this.ik(i,tm);if(this.mv&&f.st&&o>.02&&f.u>this.G.du[i]*.5)f.early=1;need=max(need,f.st?o:0);this.err=max(this.err,f.st?this.P[this.leg[i][4]].distanceTo(tm):0)});
  this.dT=clamp(this.dT+(need>.001?need*k(12):-this.dT*k(.9)),0,.05);this.dV+=((this.dT-this.drop)*81-18*this.dV)*dt;this.drop+=this.dV*dt;
  if(this.R)if(this.act||this.jl)this.settle3(dt);else{this.P4=this.P3;this.Q4=this.Q3;this.P3=this.P.map(v=>v.clone());this.Q3=this.Q.map(q=>q.clone())}
 }
 // When the tongue is out. Running gets him going; he keeps panting for a while after he stops, then settles into a smile.
 // On a stroll it comes out now and then, and he lets it out when he has just arrived somewhere.
 mood(dt){const k=r=>1-Math.exp(-r*dt),M=this.M,R=Math.random,run=this.rn>.5,trot=!run&&this.v>1.2;
  M.puff+=((run?1:trot?.55:this.v>.2?.12:0)-M.puff)*k(run?.55:trot?.3:.16);
  if(this.v>.5)M.been+=dt;else if(M.been>1.5&&!this.mv){M.been=0;if(!M.out&&R()<.75){M.out=1;M.left=3+R()*2.5}}
  if((M.left-=dt)<0){const p=M.puff;if(M.out&&!(run&&R()<.5)){M.out=0;M.left=run?.5+R()*.5:mix(7+R()*8,1.2+R()*1.6,sm(p*1.5))}else{M.out=1;M.left=mix(2.6+R()*2.4,5+R()*4,p);M.far=mix(.80+R()*.15,.90+R()*.10,p)}}
  if(run&&!M.out&&M.left>1.1)M.left=.3+R()*.6;
  if(this.act&&/^(roll|spot)$/.test(this.act.goal)){M.out=0;M.left=max(M.left,.5);if(this.act.goal=='spot')M.e*=1-min(1,dt*9)}
  // the jaw opens before the tongue comes, and closes after it has gone
  const o=M.out||M.grin||M.e>.12||(this.act&&(this.act.wr>.15||this.act.goal=='bow'))?1:0,open=o?1:0;M.o+=(open-M.o)*k(o?7:5.5);
  const to=M.out&&M.o>.6?M.far:0;M.ev+=((to-M.e)*30-10.2*M.ev)*dt;M.e=clamp(M.e+M.ev*dt,0,1.08);
  this.pp+=dt*2*PI*mix(1.3,3.0,M.puff);const pt=sin(this.pp)*M.o*M.o*mix(.35,1,M.puff);this.jaw=mix(-.349,.20,M.o)+.045*pt;
  // the hanging part: weight, bounce and swing
  const g=_v.set(0,-1,0).applyQuaternion(_q.copy(this.Q[this.ix.head]).multiply(this.hb).invert()),sp=(a,to,w,z)=>{a[1]+=((to-a[0])*w*w-2*z*w*a[1])*dt;a[0]+=a[1]*dt};
  sp(M.f,clamp(Math.atan2(g.z,-g.y)*.8-this.jaw*.6+this.ear[0]*.8+.04*pt-.10,-.22,.16),15,.4);sp(M.s,clamp(Math.atan2(g.x,-g.y)-this.om*.16+.05*sin(this.t*1.3),-.45,.45),10,.35);M.p=pt}
 begin(){let b=1e9,bp=0;const G=this.params();const keep=this.p;for(let q=0;q<60;q++){const p=q/60;let bad=0,c=0;this.foot.forEach((f,i)=>{f.u=fr(p-G.td[i]);if(f.u>=G.du[i]&&(f.u-G.du[i])/(1-G.du[i])>.2)bad=1});if(bad)continue;this.p=p;const m=this.m;this.m=1;this.build(G);this.m=m;
   this.foot.forEach((f,i)=>{this.G2=G;const v0=this.v;this.v=.5;const t=this.limb(i,_v2);this.v=v0;this.toW(t,_v3);c+=(_v3.x-f.pos.x)**2+(_v3.z-f.pos.z)**2});if(c<b){b=c;bp=p}}this.p=b<1e9?bp:keep;this.foot.forEach(f=>{f.st=1;f.step=null;f.go=0})}
 ik(i,t){const[a,b,c,d,e]=this.leg[i],{P,Q}=this,A=P[a],Bq=P[b],C=P[c],D=_a.copy(t).sub(P[e]);const l1=A.distanceTo(Bq),l2=Bq.distanceTo(C),Lm=(l1+l2)*.985;
  const C2=_b.copy(C).add(D),dir=_c.copy(C2).sub(A);const L0=dir.length(),sa=(l1+l2)*.955;let L=L0;if(L>sa)L=sa+(Lm-sa)*(1-Math.exp(-(L-sa)/(Lm-sa)));const over=max(0,L0-L);L=max(L,abs(l1-l2)*1.05+.005);dir.normalize();
  const o=_d.copy(C).sub(A).normalize(),u=_f.copy(Bq).sub(A);const pole=u.addScaledVector(o,-u.dot(o));_q2.setFromUnitVectors(o,dir);pole.applyQuaternion(_q2);
  // a leg that is almost straight has no bend to go by: then the knee points forward and the elbow back, so it can't flick sideways
  if(!(this.rw>.001)&&!(this.lowW>.05)){const w=max(0,1-pole.length()/.075);pole.z+=(i%2?-1:1)*.075*w*w}
  pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(max(0,l1*l1-x*x));const B2=_g.copy(A).addScaledVector(dir,x).addScaledVector(pole,h),C3=_h.copy(A).addScaledVector(dir,L);
  const rot=(k,p0,p1,n0,n1)=>{_q2.setFromUnitVectors(_i.copy(p1).sub(p0).normalize(),_j.copy(n1).sub(n0).normalize());Q[k].premultiply(_q2)};
  rot(a,A,Bq,A,B2);rot(b,Bq,C,B2,C3);
  // leftover: lower leg aims at the paw's spot
  const e0=_k.copy(P[e]).sub(C),d0=_l.copy(P[d]).sub(C);Bq.copy(B2);C.copy(C3);_q2.identity();if(over>1e-5){_q2.setFromUnitVectors(_i.copy(e0).normalize(),_j.copy(t).sub(C).normalize());Q[c].premultiply(_q2);Q[d].premultiply(_q2);Q[e].premultiply(_q2)}
  P[d].copy(d0).applyQuaternion(_q2).add(C);P[e].copy(e0).applyQuaternion(_q2).add(C);return over}
 apply(){this.U.value=this.jaw;this.tongue.set(this.M,this.jaw);const{P,Q,par,B}=this;for(let b=0;b<this.n;b++){const p=par[b];if(p<0){B[b].position.copy(P[b]);B[b].quaternion.copy(Q[b])}else{B[b].position.copy(this.lp[b]);if(b==this.ix.head)B[b].scale.setScalar(this.hs??1.06);B[b].quaternion.copy(_q2.copy(Q[p]).invert().multiply(Q[b]))}}
  this.obj.position.set(this.x,0,this.z);this.obj.rotation.y=this.yaw}
 update(dt){dt=min(dt,.1);const n=max(1,Math.ceil(dt*62));for(let i=0;i<n;i++)this.step(dt/n);this.apply()}
}
// A soft tongue of fixed length. It slides out along the jaw, over the lip, and hangs from there.
class Tongue{constructor(sk,bone){const A=this.NR=44,D=this.ND=24,n=(A+1)*D,R=MOUTH.rail,P=R.pts.map(p=>new V(...p));this.R=R;
  // even spacing along the rail
  const c=[],cat=(a,b,e,h,t)=>b+.5*t*(e-a+t*(2*a-5*b+4*e-h+t*(3*(b-e)+h-a)));let L=0;for(let i=0;i<P.length-1;i++)for(let q=0;q<12;q++){const g=k=>P[clamp(k,0,P.length-1)],t=q/12,p=new V(...['x','y','z'].map(m=>cat(g(i-1)[m],g(i)[m],g(i+1)[m],g(i+2)[m],t)));if(c.length)L+=p.distanceTo(c[c.length-1].p);if(i==R.lip&&!q)this.lip=L;c.push({p,s:L,w:mix(R.w[i],R.w[i+1],t)})}this.c=c;
  this.ax=new V(...MOUTH.axis);this.h=new V(...MOUTH.hinge);this.d=new V(...R.d);this.side=new V(R.d[2],0,-R.d[0]);
  const g=this.g=new T.BufferGeometry(),j=sk.skeleton.bones.indexOf(bone),J=new Uint8Array(n*4),W=new Float32Array(n*4),C=new Float32Array(n*3),I=[],a=new T.Color('#8a3f4e'),b=new T.Color('#d47480'),e=new T.Color();
  for(let r=0;r<=A;r++)for(let k=0;k<D;k++){const i=r*D+k,s=sin(k/D*2*PI),x=cos(k/D*2*PI);J[i*4]=j;W[i*4]=1;e.copy(a).lerp(b,sm(r/A*2.4)).multiplyScalar(s>0?1-.2*Math.exp(-((x/.14)**2)):.86).toArray(C,i*3);if(r<A){const m=(k+1)%D,q=r*D;I.push(q+k,q+D+m,q+m,q+k,q+D+k,q+D+m)}}
  g.setAttribute('position',this.pos=new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',this.nor=new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('skinIndex',new T.BufferAttribute(J,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));g.setIndex(I);
  const m=this.m=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:0,side:T.DoubleSide,emissive:'#5a1c28',emissiveIntensity:.4}));m.frustumCulled=false;m.castShadow=true;sk.parent.add(m);m.position.copy(sk.position);m.quaternion.copy(sk.quaternion);m.scale.copy(sk.scale);m.bind(sk.skeleton,sk.bindMatrix);
  this.ce=Array.from({length:A+1},()=>new V());this.sd=Array.from({length:A+1},()=>new V())}
 at(s,o){const c=this.c;let i=0,j=c.length-2;while(i<j){const m=(i+j+1)>>1;if(c[m].s<=s)i=m;else j=m-1}const a=c[i],b=c[i+1],t=clamp((s-a.s)/(b.s-a.s||1),0,1);o.lerpVectors(a.p,b.p,t);return mix(a.w,b.w,t)}
 // the root stays in the throat; only the tip travels, so the tongue is always one unbroken arc
 set(M,jaw){const{NR,ND,ce,sd,ax,h,lip}=this,tip=lip+mix(-.022,.043,M.e),q=_q,piv=_g;this.m.visible=jaw>-.31;if(!this.m.visible)return;this.at(max(0,lip-.012),piv);const S=[];
  for(let r=0;r<=NR;r++){const s=S[r]=tip*(1-Math.pow(1-r/NR,1.35)),p=ce[r],w=this.at(s,p),o=max(0,s-lip+.012),f=sm(o/.05);sd[r].copy(this.side);
   if(o>0){const b=M.f[0]*f,l=M.s[0]*f;q.setFromAxisAngle(this.side,-b);p.sub(piv).applyQuaternion(q);sd[r].applyQuaternion(q);q.setFromAxisAngle(this.d,l);p.applyQuaternion(q).add(piv);sd[r].applyQuaternion(q)}
   q.setFromAxisAngle(ax,jaw*w);p.sub(h);if(JAWB.value){const jo=jopen(jaw),y=clamp(s/(lip*1.25),0,1),e=y*y*y*(y*(y*6-15)+10)*.45+y*(2-y)*.55;p.addScaledVector(this.d,-(JAWB.value*jo*LIPU+.0050*sm(jo/.45))*e);p.y-=.0018*sm(jo/.45)*e}p.applyQuaternion(q).add(h);sd[r].applyQuaternion(q)}
  const P=this.pos.array,tg=_h,nn=_i;
  for(let r=0;r<=NR;r++){const s=S[r],p=ce[r],e=sd[r];tg.copy(ce[min(NR,r+1)]).sub(ce[max(0,r-1)]).normalize();nn.crossVectors(tg,e).normalize();
   const x=clamp((s-tip+.024)/.024,0,1),end=Math.sqrt(max(0,1-Math.pow(x,2.1))),belly=1+2.6*sm(s/.02)*(1-sm((s-lip+.010)/.018)),wd=(.0115+.0062*sm(s/lip*1.15)+.0026*sm((s-lip+.014)/.036))*end+.0002,th=mix(.0054,.0042,sm((s-lip+.02)/.06))*Math.pow(end,.5)+.0001;
   for(let k=0;k<ND;k++){const a=k/ND*2*PI,c=cos(a),z=sin(a),u=Math.sign(z)*Math.pow(abs(z),.75),y=th*u*(z<0?belly:1)+(-.0009*c*c-(z>0?.0011*Math.exp(-((c/.17)**2)):0))*end,i=(r*ND+k)*3;P[i]=p.x+e.x*wd*c+nn.x*y;P[i+1]=p.y+e.y*wd*c+nn.y*y;P[i+2]=p.z+e.z*wd*c+nn.z*y}}
  this.pos.needsUpdate=true;this.g.computeVertexNormals();this.nor.needsUpdate=true}}
const XX=new V(1,0,0);const[_v,_v2,_v3,_a,_b,_c,_d,_f,_g,_h,_i,_j,_k,_l]=Array.from({length:14},()=>new V()),_q=new Qt(),_q2=new Qt(),_e=new T.Euler();
for(const k in REST)if(k!='over3')Dog.prototype[k]=REST[k];Dog.prototype.over3=[0,0,0,0];
// follow a point on the ground
const asinIn=(y,c,r,L)=>{const m=abs(sin(wrap(c-y)))*L;return clamp((r*1.05-m)/(r*.5),0,1)};
export class Follow{constructor(d){this.d=d;this.g=0;this.n=0;this.w=0;this.go=false}
 update(tx,tz,dt){const d=this.d;let dx=tx-d.x,dz=tz-d.z,slow=1;const R=hypot(dx,dz);
  // anything solid in the way: pass it on the nearer side, and keep to that side until it is behind him
  for(const o of this.obs||[]){ // nose to tail, no part of him goes into it: he shuffles aside as he turns
   let px=0,pz=0,pn=0;for(const k of[-.42,-.2,0,.25,.52]){const x=d.x+sin(d.yaw)*k-o.x,z=d.z+cos(d.yaw)*k-o.z,l=max(.01,hypot(x,z)),n=.74-l;if(n>pn){pn=n;px=x/l;pz=z/l}}
   if(pn>0){const m=min(pn,dt*(.25+pn*9));d.x+=px*m;d.z+=pz*m;const into=-(sin(d.yaw)*px+cos(d.yaw)*pz);if(into>.3)slow=min(slow,mix(1,.12,sm(pn/.2)*into))}}
  for(const o of this.obs||[]){const ox=o.x-d.x,oz=o.z-d.z,L=max(.01,hypot(ox,oz)),c=Math.atan2(ox,oz),t=wrap(Math.atan2(dx,dz)-c),A=L>o.r?Math.asin(o.r/L):PI/2+min(.9,(o.r-L)*3);
   if(abs(t)<A&&R>L*.8&&R>.3){if(!o.side)o.side=o.inn&&Math.abs(Math.cos(c))>.3?o.inn*(Math.cos(c)<0?-1:1):t<0?-1:1;const g=c+o.side*(A+.04),l=max(R,1.2);dx=sin(g)*l;dz=cos(g)*l}else if(abs(t)>A+.15||R<L*.7)o.side=0;
   const h=cos(wrap(c-d.yaw));if(h>.2)slow=min(slow,mix(1,clamp((L-o.r+.10)/1.7,.16,1),h*sm((L<o.r+2?1:0)*(asinIn(d.yaw,c,o.r,L)))))}
  const e=wrap(Math.atan2(dx,dz)-d.yaw),near=.72;
  this.lk=(this.lk||0)+(e-(this.lk||0))*(1-Math.exp(-6*dt));d.lookT=abs(e)>2.5&&!this.go?d.lookT:clamp(e-(d.mv?d.bend*.6:0),-.95,.95);d.lookPT=R<1.6?.18*(1.6-R):0;
  if(!this.go){this.w=(R>near+.4||(abs(e)>1.2&&R>.45))?this.w+dt:0;if(this.w>(this.burst?0:this.dl||.2)){this.dl=.14+Math.random()*.24;this.go=true;this.g=0;this.n=0}}else if(R<near&&abs(e)<1.0||R<.35){this.go=false;this.w=0}
  if(!this.go){d.vt=0;d.omt=0;return}
  // walk, then trot, then run: each gait gets a few full strides before the next one
  const a=abs(e),want=min(this.cap??2,this.g==2?(R<2.6?1:2):this.g==1?(R>4.2?2:R<1.15?0:1):(R>(this.eager||1.9)?1:0));this.n=(this.n||0)+(d.mv?d.G.f*dt:0);
  if(d.v<.3&&this.g){this.g=0;this.n=0}else if(this.burst&&R>1){this.g=d.v>.5?2:1;this.n=0}else if(want<this.g){this.g=want;this.n=0}else if(want>this.g&&d.v>[.52,1.45][this.g]&&this.n>[.9,1.3][this.g]&&a<[.75,.5][this.g]&&(this.g==0||d.s>.98)){this.g++;this.n=0}
  // the further he has to go, the harder he runs
  let v=[.66,1.65,3.05+.35*sm((R-6)/8)][this.g];
  v=min(v,.35+Math.sqrt(max(0,2*(this.burst?1.7:1.5)*(R-near))));if(a>.5)v=min(v,mix(v,[.72,1.25,1.75][this.g],sm((a-.5)/.9)));if(this.burst)v=min(v,2);d.vt=v*slow;d.omt=clamp(e*2.05,-1,1)*min(1.75,1.0+d.v*.8);if(this.burst&&a>.48){d.omt=clamp(e*3,-1,1)*1.75;d.vt=min(d.vt,mix(d.vt,.9,sm((a-.5)/.9)))}if(a<.48)d.omt=e*2.05}
}
export{SPD};
