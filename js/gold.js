// Our golden, moved by a real animator's hand: every clip is read off the Labrador and laid onto his own bones.
import * as T from'three';import{Dog}from'dog';import{BN,CL,REF,W,M}from'motion';
const{min,max,abs,PI,hypot,cos,sin,exp}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},fr=x=>x-Math.floor(x),V=T.Vector3,Qt=T.Quaternion,Y=new V(0,1,0),R=Math.random;
const LIFT=.02,NB=BN.length,NQ=NB*4,NP=21,I={};BN.forEach((n,i)=>I[n]=i);
const pose=()=>new Float32Array(W);
// the gaits carry small one-frame bumps in the body: iron them out (body only, the paws keep their timing)
for(const[c,sg]of[['Walk',.9],['Trot',.9],['Gallop',1.35]]){const[st,n]=CL[c],N=n-1,src=M.slice(st,st+n*W),r=4,g=[];let k=0;for(let j=-r;j<=r;j++){const x=Math.exp(-.5*(j/sg)**2);g.push(x);k+=x}
 for(let i=0;i<n;i++)for(let b=0;b<11;b++){const a=[0,0,0,0],o=(i%N)*W+b*4;for(let j=-r;j<=r;j++){const p=((i+j)%N+N)%N*W+b*4;let d=0;for(let q=0;q<4;q++)d+=src[o+q]*src[p+q];const s=(d<0?-1:1)*g[j+r];for(let q=0;q<4;q++)a[q]+=src[p+q]*s}const l=Math.hypot(...a)||1;for(let q=0;q<4;q++)M[st+i*W+b*4+q]=Math.round(a[q]/l*32767)}}
// one frame of a clip at time u (in frames), smooth between keys
function read(o,name,u,loop){const[st,n]=CL[name],N=n-1;if(loop)u=fr(u/N)*N;else u=clamp(u,0,N);const i=min(N-1,Math.floor(u)),t=u-i,k=j=>st+(loop?((j%N)+N)%N:clamp(j,0,N))*W,a=k(i-1),b=k(i),c=k(i+1),d=k(i+2);
 let s=1;for(let e=0;e<W;e++){if(e<NQ&&e%4==0){s=0}const B=M[b+e],C=M[c+e];if(e<NQ){if(e%4==0){let ab=0,bc=0,bd=0;for(let q=0;q<4;q++){ab+=M[a+e+q]*M[b+e+q];bc+=M[b+e+q]*M[c+e+q];bd+=M[b+e+q]*M[d+e+q]}read.s=[ab<0?-1:1,bc<0?-1:1,bd<0?-1:1]}const[x,y,z]=read.s;o[e]=cr(M[a+e]*x,B,C*y,M[d+e]*z,t)/32767}else if(e<NQ+NP)o[e]=cr(M[a+e],B,C,M[d+e],t)/16000;else o[e]=mix(B,C,t)/32767}
 for(let b=0;b<NQ;b+=4){const l=hypot(o[b],o[b+1],o[b+2],o[b+3])||1;for(let q=0;q<4;q++)o[b+q]/=l}return o}
const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
function lay(o,p,w){if(w<=0)return o;if(w>=1){o.set(p);return o}for(let b=0;b<NQ;b+=4){let d=0;for(let q=0;q<4;q++)d+=o[b+q]*p[b+q];const s=d<0?-1:1;let l=0;for(let q=0;q<4;q++){const v=o[b+q]*(1-w)+p[b+q]*s*w;o[b+q]=v;l+=v*v}l=Math.sqrt(l)||1;for(let q=0;q<4;q++)o[b+q]/=l}for(let e=NQ;e<W;e++)o[e]+=(p[e]-o[e])*w;return o}
const smax=(a,b,e)=>.5*(a+b+Math.sqrt((a-b)*(a-b)+e*e));
export const SPD={walk:.60,trot:1.65,run:3.05};
const LG=[['thigh.L','shin.L','foot.L','hindpaw.L'],['upperarm.L','forearm.L','hand.L','frontpaw.L'],['thigh.R','shin.R','foot.R','hindpaw.R'],['upperarm.R','forearm.R','hand.R','frontpaw.R']];
const san=T.PropertyBinding.sanitizeNodeName;
export class Golden extends Dog{
 constructor(g){super(g);const n=this.n,ix=this.ix,A=this.P.map(()=>new V()),B=this.Q.map(()=>[0,0,0,0]);let c=0;
  for(let i=0;i<900;i++){super.step(1/60);if(i>150&&i%3==0){c++;this.P.forEach((p,b)=>A[b].add(p));this.Q.forEach((q,b)=>{const a=B[b],s=a[0]*q.x+a[1]*q.y+a[2]*q.z+a[3]*q.w<0?-1:1;a[0]+=q.x*s;a[1]+=q.y*s;a[2]+=q.z*s;a[3]+=q.w*s})}}
  this.gQ=B.map(a=>new Qt(...a).normalize());this.gP=A.map(p=>p.multiplyScalar(1/c));
  this.gl=this.gP.map((p,b)=>this.par[b]<0?p.clone():p.clone().sub(this.gP[this.par[b]]).applyQuaternion(this.gQ[this.par[b]].clone().invert()));
  // his tail hangs the way theirs does at rest (ours was modelled held high)
  {const T4=['tail2','tail3','tail4','tail_04'].map(x=>ix[x]??ix[san(x)]),dir=[-.95,-.85,-.62,-.38],K=this.mesh.skeleton,g=this.mesh.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ti=K.bones.indexOf(this.B[T4[3]]),v=new V(),tip=new V();let far=0;
   for(let i=0;i<p.count;i++)for(let q=0;q<4;q++)if(si.getComponent(i,q)==ti&&sw.getComponent(i,q)>.8){v.fromBufferAttribute(p,i).applyMatrix4(this.mesh.bindMatrix).applyMatrix4(K.boneInverses[ti]);const l=v.length();if(l>far){far=l;tip.copy(v)}}
   this.tail=T4.map((b,k)=>{const n=T4[k+1],v=n!=null?this.gP[n].clone().sub(this.gP[b]).applyQuaternion(this.gQ[b].clone().invert()):tip.clone();return{b,len:v.length(),v:v.normalize(),k}});
   this.tail.forEach((t,k)=>{const q=this.gQ[t.b],w=t.v.clone().applyQuaternion(q),want=new V(0,sin(dir[k]),-cos(dir[k]));t.e0=Math.atan2(w.y,-w.z);const full=new Qt().setFromUnitVectors(w,want);q.premultiply(new Qt().slerp(full,.9))});this.tb=new Int8Array(n).fill(-1);this.tail.forEach((t,k)=>this.tb[t.b]=k)}
  const L=this.leg,H=new V().addVectors(this.gP[L[0][0]],this.gP[L[2][0]]).multiplyScalar(.5);this.H0=H;this.hipO=[0,2].map(i=>this.gP[L[i][0]].clone().sub(H));
  this.S=(H.y-(this.gP[L[0][3]].y+this.gP[L[2][3]].y)/2)/(REF[0][1]-(REF[3][1]+REF[5][1])/2);
  // where each paw stands at rest: ours, squared up
  this.pw0=[0,1,2,3].map(i=>{const a=this.gP[L[i][3]],b=this.gP[L[(i+2)%4][3]];return new V((a.x-b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)});this.rf=[0,1,2,3].map(i=>{const a=REF[3+i],b=REF[3+(i+2)%4];return new V((a[0]-b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)});
  // which body bone follows which: [ours, theirs, theirs, share]
  const m=(a,p,q,t=0)=>[ix[san(a)],I[p],I[q||p],t];
  this.map=[m('root','pelvis'),m('spine_07','pelvis'),m('spine_08','pelvis','spine01',.35),m('hips','pelvis','spine01',.7),m('spine1','spine01','spine02',.2),m('spine2','spine01','spine02',.75),m('spine_04','spine02','spine03',.6),m('chest','spine03'),m('clavicle.L','spine03','scapula.L',.55),m('clavicle.R','spine03','scapula.R',.55),m('neck1','neck01','neck02',.5),m('head','head'),m('tail2','tail01'),m('tail3','tail03'),m('tail4','tail05'),m('tail_04','tail07')];
  L.forEach((l,i)=>LG[i].forEach((s,k)=>{this.map.push([l[k],I[s],I[s],0]);if(k==3)this.map.push([l[4],I[s],I[s],0])}));
  this.mp=new Array(n).fill(null);this.map.forEach(x=>this.mp[x[0]]=x);this.isLeg=new Int8Array(n).fill(-1);L.forEach((l,i)=>this.isLeg[l[0]]=i);
  // line the gaits up so the paws travel least from one to the next
  const a=pose(),b=pose(),off=(x,y,o0)=>{let best=1e9,r=0;for(let k=0;k<60;k++){let e=0;for(let q=0;q<24;q++){read(a,x,fr(q/24+o0)*(CL[x][1]-1),1);read(b,y,fr(q/24+k/60)*(CL[y][1]-1),1);for(let i=0;i<4;i++){const j=NQ+9+i*3;e+=(a[j+2]/CL[x][2]-b[j+2]/CL[y][2])**2*8+(a[j+1]-b[j+1])**2*4}}if(e<best){best=e;r=k/60}}return r};
  this.oW=0;this.oT=off('Walk','Trot',0);this.oG=off('Trot','Gallop',this.oT);
  this.turnP=[1,2].map(f=>{const o=pose(),c=pose();read(o,'Turn',f);read(c,'Turn',0);return this.rel(o,c)});this.lookP9=[1,2,3,4].map(f=>{const o=pose(),c=pose();read(o,'Look',f);read(c,'Look',0);return this.rel(o,c)});
  this.flat={value:0};this.DROP=[.020,.018];this.TUCK=[.05,.012];this.SITP={fwd:.18,out:-.012,pit:.25,kn:.45,ab:-.12,kx:.1};this.LIEP={fwd:.10,kx:.05,paw:.03,out:-.03,ab:-.14};this.HIP=.15;this.GO={lie:.085,sit:.11};this.PL=[0,.12,.36,-.05];this.GW={nap:[126,50,0,.66,-.14],near:[38,30,50,.9,-.1],far:[90,30,76,1.05,-.1]};this.CHIN=[.14,.95,.95,.12];this.CH=[.1,.42,.2,0,.2];this.SPR={value:.05};this.KN={sit:[.22,.5],lie:[.3,.6]};this.ready=1;this.reset(0,0,0)}
 // soft parts meet the ground flat and spread a little, instead of going through it. Call once, after the coat is on.
 ground(){const U=this.flat,add=m=>{const f=m.onBeforeCompile,k=m.customProgramCacheKey?.bind(m);m.onBeforeCompile=(q,r)=>{f&&f.call(m,q,r);q.uniforms.flatG=U;q.uniforms.flatS=this.SPR;if(!q.vertexShader.includes('#include <skinning_vertex>'))console.warn('no skinning hook');q.vertexShader='uniform float flatG,flatS;\n'+q.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\nif(flatG>.001){float r=.020,y=transformed.y,o=y;if(y<r)o=r*exp((y-r)/r);float s=(o-y)*flatG;transformed.y+=s;vec2 n=objectNormal.xz;transformed.xz+=n*min(s,.05)*flatS;}')};m.customProgramCacheKey=()=>(k?k():'')+'flat2';m.needsUpdate=true};
  const seen=new Set();this.obj.traverse(o=>{if(o.isSkinnedMesh&&o!==this.mouth&&(o===this.fur||!o.material.vertexColors)&&!seen.has(o.material)){seen.add(o.material);add(o.material)}})}
 rel(o,c){return BN.map((_,b)=>{const q=new Qt().fromArray(o,b*4).multiply(new Qt().fromArray(c,b*4).invert());if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);return q})}
 reset(x,z,yaw){this.tr=[];this.F=pose();this.A=pose();this.B_=pose();this.gw=[1,0,0,0];this.idT=0;this.lock=[0,1,2,3].map(()=>({x:0,z:0,ox:0,oz:0,on:0,step:0,cd:0,y:0}));this.tn=0;this.tnv=0;this.ad=null;this.adT=2;this.tw=null;this.th=null;this.gv=null;this.sit=0;this.lie=0;this.want_='stand';this.freeze=0;this.mj=null;super.reset(x,z,yaw)}
 // ---- what he is doing: clips that melt into one another
 put(c,o={}){if((c=='Roll'||c=='Nap')&&this.show)o.mir=sin(this.yaw)>0;this.tr.push({c,u:0,r:1,loop:0,T:.35,a:0,...o});return this.tr[this.tr.length-1]}
 get state(){const t=this.tr[this.tr.length-1];return t&&!t.gone?t.s||'busy':'stand'}
 get up(){return!this.tr.length||this.tr.every(t=>t.gone)}
 act_(n){let s=this.state;const rs=()=>.92+R()*.2,t_=this.tr[this.tr.length-1];
  // asked for what he is already doing, he carries on; asked to go back to it just as he is getting up, he settles again
  if(n==s&&n!='stand'){this.want_=n;if(t_.at||t_.wk){t_.at=t_.wk=t_.done=0;if(n=='nap'){t_.goals=[[84,1e9,44]];this.plan=[]}else this.plan=[{c:'Lie_Idle',u:R()*60,loop:1,T:1.3,s:'lie',go:.105}]}return}
  if(n=='stand'&&s=='rising'){this.want_=n;this.plan=[0];if(t_.done)this.nextT();return}
  this.plan=[];const P=(...a)=>this.plan.push(...a);
  const down={sit:()=>(this.tailS=R()<.5?-.9:.9,0)||P({c:'Sit',u:4,to:78,r:1.0*rs(),T:.3,s:'sitting'},{c:'Sit_Idle',u:R()*30,loop:1,T:.5,s:'sit'}),
   lie:()=>(s=='sit'||(this.tailS=R()<.5?-.9:.9),this.side=R()<.3?0:R()<.5?-1:1,0)||s=='sit'?P({c:'Lie_Down',u:6,to:88,r:.98*rs(),T:.35,s:'lying'},{c:'Lie_Idle',u:R()*60,loop:1,T:.6,s:'lie'}):R()<.5?P({c:'Play_Bow',u:4,to:27,r:1.0,T:.42,s:'lying'},{c:'Lie_Idle',u:R()*60,loop:1,T:.85,s:'lie'}):P({c:'Sit',u:4,to:50,r:1.2*rs(),T:.3,s:'lying'},{c:'Lie_Down',u:14,to:88,r:1.1*rs(),T:.45,s:'lying'},{c:'Lie_Idle',u:R()*60,loop:1,T:.6,s:'lie'}),
   roll:()=>{// down on one side, a heave, over his back and all the way onto the other. Some crossings hang in the middle a while
    const NEAR=()=>46.4+R()*1.8,FAR=()=>73+R()*2,bt=(a,b)=>a+(b-a)*R(),g=[],n=3+(R()*2|0);let far=0;
    const hang=()=>{const k=1+(R()*2|0);let a=far?1:-1;g.push([59.5-a*bt(3.4,5),bt(.02,.15),0,bt(1.15,1.4)]);for(let i=0;i<k;i++){a=-a;g.push([59.5-a*bt(4.2,6.2),bt(.02,.2),0,bt(1.05,1.4)])}};
    let h=1+(R()*(n-1)|0);for(let i=0;i<n;i++){if(i==h)hang();const hung=i==h;far=1-far;g.push([far?FAR():NEAR(),i==n-1?bt(.25,.6):R()<.3?bt(.6,1.1):bt(.12,.4),0,i?hung?bt(1.0,1.3):bt(1.4,1.9):bt(2.5,2.8)])}
    g.push(far?[116,.2,45]:[30,.2,44]);this.tailS=R()<.5?-.9:.9;this.side=0;if(s!='lie')P({c:'Play_Bow',u:4,to:26,r:1.05,T:.42,s:'lying',mir:this.show&&sin(this.yaw)>0});P({c:'Roll',u:26,goals:g,T:s=='lie'?.95:.6,s:'roll',r:0},{c:'Lie_Idle',u:R()*60,loop:1,T:1.3,s:'lie',go:.105})},
   nap:()=>{if(s!='sit')P({c:'Sit',u:4,to:62,r:1.2*rs(),T:.3,s:'sitting',mir:this.show&&sin(this.yaw)>0});P({c:'Nap',u:3,goals:[[84,1e9,44+R()*8]],T:.6,s:'nap',r:0})},
   bow:()=>P({c:'Play_Bow',u:2,to:112,r:1,T:.25,s:'bow'},0)};
  const top=this.tr[this.tr.length-1],from=(c,u)=>top&&top.c==c?min(u,max(6,top.u)):u;const rise=()=>{if(s!='rising')P(...this.getUp(s))};
  if(n!='sit'&&this.ad)this.ad.off=1;
  if(s=='nap'){if(n=='nap')return;const t=this.tr[this.tr.length-1];const g=this.GW.nap;t.goals=[[g[0],.02,g[1]]];t.wk=1;t.done=0;this.plan=n=='sit'?[{c:'Lie_Down',u:46,to:8,r:-1.2,T:.66,s:'sitting',go:.105},{c:'Sit_Idle',u:0,loop:1,T:.5,s:'sit'}]:this.getUp('nap');this.want_=n;return}
  if(n=='stand'&&s=='roll'){const t=this.tr[this.tr.length-1];const far=t.u>66,g=this.GW[far?'far':'near'];t.goals=[[g[0],.02,g[1]]];t.at=g[2];t.done=0;this.plan=this.getUp(far?'far':'near');this.want_=n;return}
  if(n=='stand')rise();else if(n==s)return;else if(n=='sit'&&s=='lie')P({c:'Lie_Down',u:46,to:8,r:-1.25*rs(),T:.35,s:'sitting'},{c:'Sit_Idle',u:0,loop:1,T:.5,s:'sit'});else{if(n=='bow'&&(s=='sit'||s=='lie')||n=='roll'&&s=='sit'||n=='nap'&&s=='lie')rise();down[n]()}
  this.want_=n;if(t_)t_.done=1;this.nextT()}
 // getting to his feet, all one movement: the chest comes up off the grass, his weight goes forward over the front paws, and the hips
 // follow while the chest is still on its way. The paws stay where they are and he comes up over them; only from a sit do the front ones step out
 getUp(s){const sit=s=='sit'||s=='sitting',roll=this.GW[s],y=this.F[NQ+1],D=(sit?1.05:1.3)*(.94+R()*.14)*(this.vt>.03?.88:1),t={c:'Rise',sit,m:R()<.5,D,T:roll?roll[3]:.38,s:'rising',u:roll?roll[4]:0,go:roll?.105:0};if(roll&&s!='nap')t.rl={t:0,p:[0,0,0,0],at:[],st:null};
  // caught halfway down, he turns round from there
  if(/ing$/.test(s))while(t.u<.8&&this.riseY(t)<y-.03)t.u+=.02;return[t,0]}
 riseW(sit,u){return sit?[0,sm((u-.08)/.56),sm((u-.38)/.62)]:[sm(u/.46),sm((u-.24)/.46),sm((u-.46)/.54)]}
 riseY(t){const[,b,c]=this.riseW(t.sit,t.u);return mix(mix(.27,.59,b),.8,c)}
 riseAt(o,t,up){const K=this.RK||(this.RK=[['Lie_Down',46],['Lie_Down',30],['Sit',18],['Sit',40]].flatMap(([c,u])=>{const a=pose(),b=pose();read(a,c,u);read(b,c,u);flip(b);return[a,b]})),m=t.m?1:0,C=this.C_||(this.C_=pose()),
   body=(x,u)=>{const[a,b,c]=this.riseW(t.sit,clamp(u,0,1));x.set(K[(t.sit?6:0)+m]);lay(x,K[2+m],a);lay(x,K[4+m],b);return lay(x,up,c)},u=t.u;
  body(o,u);for(const[k,L]of[[.05,['head','neck02']],[.025,['neck01']],[-.05,['tail01','tail03']],[-.08,['tail05','tail07']]]){body(C,u+k);for(const b of L){const j=I[b]*4;for(let q=0;q<4;q++)o[j+q]=C[j+q]}}
  // his head goes down and forward to help the hips up
  {const a=sin(PI*clamp((u-.2)/.72,0,1))**2;if(a>.001)for(const[n,w]of[['neck01',.10],['neck02',.10],['head',-.05]]){const j=I[n]*4;_q.fromArray(o,j).premultiply(_q3.setFromAxisAngle(_v.set(1,0,0),a*w)).toArray(o,j)}}
  const e=this.riseR(t,u)/this.S;for(let i=0;i<4;i++){const j=NQ+9+i*3,A=K[(t.sit?6:0)+m];let x=1,on=1,h=0;
   if(i%2){if(t.sit){const a=(i==1)==!!t.m?.10:.36,q=clamp((u-a)/.30,0,1);x=sm(q);h=.16*sin(PI*q)**2;on=q>0&&q<1?0:1}else x=e/(.16)}
   for(let q=0;q<3;q++)o[j+q]=mix(A[j+q],up[j+q],min(1,x));if(i%2&&t.sit)o[j+2]+=(x*this.GO.sit/this.S-e);o[j+1]+=h;o[NQ+NP+i]=on}
  return o}
 // how far forward he has come
 riseR(t,u){return this.GO[t.sit?'sit':'lie']*sm((u-.14)/.72)}
 nextT(){if(!this.plan||!this.plan.length)return;const p=this.plan.shift();if(p===0){this.tr.forEach(t=>t.gone=1);const l=this.tr[this.tr.length-1];if(l)l.out=.35;return}this.put(p.c,p)}
 // how fast a clip may play here so that his body turns gently (degrees a second)
 pace(c,u){const T=this.pc||(this.pc={});if(!T[c]){const n=CL[c][1],a=pose(),b=pose(),w=[];for(let i=0;i<n;i++){read(a,c,max(0,i-1.5));read(b,c,min(n-1,i+1.5));let m=0;for(const j of[0,I.spine03]){let d=0;for(let q=0;q<4;q++)d+=a[j*4+q]*b[j*4+q];m=max(m,2*Math.acos(min(1,abs(d)))*57.3/3)}w.push(m)}T[c]=w.map((_,i)=>{let s=0,k=0;for(let j=-5;j<=5;j++){const g=exp(-j*j/12);s+=g*(w[clamp(i+j,0,n-1)]);k+=g}return(this.TURN??300)/max(.5,s/k)})}const L=T[c],i=clamp(u,0,L.length-1),f=Math.floor(i);return max(9,mix(L[f],L[min(L.length-1,f+1)],i-f))}
 tracks(dt,o){for(const t of this.tr){
   // coming off his side he rolls up onto his chest where he is, instead of being drawn back
   if(t.go&&!t.gone){const d=t.go*(sm(t.a+dt/t.T)-sm(t.a));this.x+=sin(this.yaw)*d;this.z+=cos(this.yaw)*d}
   if(t.c=='Rise'){if(t.rl)t.rl.t+=dt;const a=this.riseR(t,t.u);t.u=min(1,t.u+dt/t.D);const d=t.gone?0:this.riseR(t,t.u)-a;this.x+=sin(this.yaw)*d;this.z+=cos(this.yaw)*d;t.a=min(1,t.a+dt/t.T);if(t.u>=1&&!t.done){t.done=1;this.nextT()}continue}if(t.goals){const g=t.goals[0];if(g&&g[3]){// his weight carries him: slow to get going, quickest just past the top, then he lands and rocks to rest
    if(t.lg!==g){t.lg=g;t.l0=t.u;t.lt=0;t.v0=t.uv||0}t.lt+=dt;const q=t.lt,x=min(1,q/g[3]),y=x**1.18,e=y*y*y*(y*(6*y-15)+10),D=g[0]-t.l0,z=max(0,q-g[3]*.86),u=t.l0+D*e+t.v0*q*exp(-q*7)*(1-x)+(abs(D)>14?Math.sign(D)*.9:0)*sin(z*7.5)*exp(-z*3.4)*sm(z*5);
    t.uv=(u-t.u)/max(dt,1e-4);t.u=u;if(q>g[3]+g[1]){t.goals.shift();t.hold=0}}
   else if(g){t.uv=t.uv||0;const cap=min(g[2],this.pace(t.c,t.u)),to=clamp((g[0]-t.u)*(g[0]>58&&g[0]<68?7.5:5),-cap,cap);t.uv+=(to-t.uv)*(1-exp(-9*dt));t.u+=t.uv*dt;if(t.at&&!t.gone&&!t.done&&(t.at-t.u)*(g[0]-t.at)<=0){t.done=1;this.nextT()}t.hold=abs(g[0]-t.u)<1.1?(t.hold||0)+dt:0;if(t.hold>g[1]){t.goals.shift();t.hold=0;if(!t.goals.length&&!t.gone&&!t.done){t.done=1;this.nextT()}}}else t.u+=(t.uv*=exp(-9*dt))*dt;t.a=min(1,t.a+dt/t.T);continue}{t.age=(t.age||0)+dt;let e=1;if(!t.loop){e=mix(.45,1,sm(t.age/.30))*(1+.08*sin(this.t*2.6+t.to));const nx=this.plan&&this.plan[0];if(nx&&nx.loop||t.done)e*=mix(.42,1,sm((abs(t.to-t.u)+(t.done?-8:0))/15))}t.u+=dt*30*t.r*max(.3,e)}t.a=min(1,t.a+dt/t.T);
   if(!t.loop&&!t.gone&&!t.done&&(t.r>0?t.u>=t.to:t.u<=t.to)){t.done=1;this.nextT()}if(!t.loop)t.u=t.r>0?min(t.u,t.to+10):max(t.u,max(0,t.to-6))}
  // everything under a track that has fully arrived is gone
  for(let i=this.tr.length-1;i>0;i--)if(this.tr[i].a>=1&&!this.tr[i].gone){this.tr.splice(0,i);break}
  let g=0;const l=this.tr[this.tr.length-1];if(l&&l.gone){l.out-=dt;g=1-sm(1-l.out/.35);if(l.out<=0){this.tr=[];g=0}}else g=1;
  this.rw=0;this.nw=0;if(!this.tr.length)return 0;const t0=this.tr[0];const X=this.A;let w0=0,rw=0,nw=0;this.tr.forEach((t,i)=>{const isR=t.c=='Roll'||t.c=='Nap'?1:0,isN=t.c=='Nap'?1:0;if(t.c=='Rise')this.riseAt(this.B_,t,o);else read(this.B_,t.c,t.u,t.loop);if(!t.loop&&!t.goals&&t.c!='Rise')this.overlap(t);if(t.mir)flip(this.B_);const w=sm(t.a);if(!i){X.set(this.B_);w0=w;rw=isR;nw=isN}else{lay(X,this.B_,w);rw=mix(rw,isR,w);nw=mix(nw,isN,w);w0=w0+(1-w0)*w}});w0*=g;this.rw=rw*w0;this.nw=nw*w0;lay(o,X,w0*(this.tr[this.tr.length-1].amp||1));return w0}
 // his head decides, the body follows, the tail arrives last
 overlap(t){const C=this.C_||(this.C_=pose()),n=CL[t.c][1]-1,s=t.r<0?-1:1;for(const[k,L]of[[3.2,['head','neck02']],[1.8,['neck01']],[-4,['tail01','tail03']],[-6,['tail05','tail07']]]){read(C,t.c,clamp(t.u+s*k,0,n),0);for(const b of L){const j=I[b]*4;for(let q=0;q<4;q++)this.B_[j+q]=C[j+q]}}}
 // weight: he rocks forward over his front feet when he brakes and back when he pushes off, sinks a little deeper than he means to
 // when he settles, his head trails and nods after it, and he shifts from one side to the other when nothing is going on
 give(H,dt){const G=this.gv||(this.gv={s:[0,0],n:[0,0],r:[0,0],y:[H.y,0],rt:3,to:0}),sp=(p,to,w,z)=>{p[1]+=((to-p[0])*w*w-2*z*w*p[1])*dt;p[0]+=p[1]*dt;return p[0]},rw=this.rw||0,D=this.DQ,q=new Qt(),X=new V(1,0,0),Z=new V(0,0,1),still=(1-min(1,this.m*1.4))*(1-rw);
  const a=clamp(this.acc,-5,5)*(1-rw),s=sp(G.s,-a*.0052,8.5,.42);
  if(still<.02){G.y[0]=H.y;G.y[1]=0}else sp(G.y,H.y,19,.50);const dy=clamp(G.y[0]-H.y,-.011,.045)*still,vy=clamp(G.y[1],-.8,.8)*still;
  const n=clamp(sp(G.n,-a*.013+vy*.20,11.5,.40),-.2,.2)*(1-rw);
  if((G.rt-=dt)<0){G.rt=3.5+R()*7;G.to=(R()-.5)*2}const r=sp(G.r,G.to*still,2.4,.85);
  H.z+=s;H.y+=dy-abs(s)*.22-abs(r)*.002;H.x+=r*.015*(1-.45*(this.lowW||0));
  const add=(b,ax,v)=>D[I[b]].premultiply(q.setFromAxisAngle(ax,v));
  // breath: slow at rest, quick after a run, and it takes him a while to get it back
  this.puff=clamp((this.puff||0)+(this.v>1.9?dt/5:-dt/16),0,1);this.brp=(this.brp||0)+dt*mix(1.9,11.5,sm(this.puff));{const b=sin(this.brp)*(1-this.m*.8)*(1-rw*.5),k=mix(.0085,.0125,this.puff);add('spine02',X,-b*k);add('spine03',X,-b*k*1.2);add('neck01',X,b*k*.5);add('head',X,b*k*.7);H.y+=b*.0012}
  if(abs(s)>1e-5)for(const[b,w]of[['pelvis',1.1],['spine01',1.5],['spine02',1.9],['spine03',2.1],['scapula.L',1.4],['scapula.R',1.4],['neck01',1.0]])add(b,X,s*w);
  if(abs(n)>1e-5)for(const[b,w]of[['neck01',.45],['neck02',.8],['head',1]])add(b,X,n*w);
  if(abs(r)>1e-4)for(const[b,w]of[['pelvis',.034],['spine01',.022],['spine02',.006],['spine03',-.012],['neck02',-.012],['head',.02]])add(b,Z,-r*w)}
 step(dt){if(!this.ready)return super.step(dt);this.t+=dt;const k=r=>1-exp(-r*dt);
  if(this.vt>.03&&!this.up&&this.plan&&this.want_!='stand'&&this.state!='bow')this.act_('stand');
  const busy=!this.up,want=this.vt>.03&&!busy;
  const tv=want?this.vt*(1+.045*sin(this.t*.83)+.03*sin(this.t*2.17+1)):0,amax=this.zest?(tv>this.v?6:7):tv>this.v?(this.v<.9?2.0:3.0):(this.v>2?4.6:2.6);this.acc+=(clamp((tv-this.v)*6,-amax,amax)-this.acc)*k(11);this.v=max(0,this.v+this.acc*dt);if(!want&&this.v<.04){this.v=0;this.acc=0}
  this.mv=want||this.v>.05;this.omf+=((this.mv?this.omt:0)-this.omf)*k(10);this.om+=(this.omf-this.om)*k(9);
  this.yaw+=this.om*dt;this.x+=sin(this.yaw)*this.v*dt;this.z+=cos(this.yaw)*this.v*dt;
  // how much of each gait
  const S=this.S,v=this.v,ws=.98*S,ts=3.43*S,gs=4.14*S;const wT=sm((v-.95)/.3),wG=sm((v-1.9)/.45);const E=[0,(1-wT),wT*(1-wG),wT*wG];const go=min(sm(v/.24),max(.3,v/max(.01,abs(this.om)*1.5*CL.Walk[2]*S*(CL.Walk[1]-1)/30))); // turning on the spot he takes short quick steps
  for(let i=1;i<4;i++)this.gw[i]+=(E[i]*go-this.gw[i])*k(9);this.gw[0]=max(0,1-this.gw[1]-this.gw[2]-this.gw[3]);
  const g=this.gw,len=['Walk','Trot','Gallop'].map((n,i)=>CL[n][2]*S*(CL[n][1]-1)/30),str=g[1]*len[0]+g[2]*len[1]+g[3]*len[2]*1.08;const f=v>.02?min(1.9,v/max(.1,str)):0;this.p=fr(this.p+f*dt);this.G={f,du:[.5,.5,.5,.5]};
  const o=this.F;this.idT+=dt*30*(1-.9*min(1,this.fz||0));read(o,'Idle',this.idT,1);let acc=g[0],cs=0;const cf=[0,0,0,0];['Walk','Trot','Gallop'].forEach((n,i)=>{const w=g[i+1];if(w<.002)return;acc+=w;read(this.B_,n,fr(this.p+[this.oW,this.oT,this.oG][i])*(CL[n][1]-1),1);cs+=w;for(let q=0;q<4;q++)cf[q]+=this.B_[NQ+NP+q]*w;lay(o,this.B_,w/acc)});if(cs>.002)for(let q=0;q<4;q++)o[NQ+NP+q]=mix(1,cf[q]/cs,sm(v/.08));
  const w=this.tracks(dt,o);this.aw=w;
  this.rn=g[3];this.s=g[2]+g[3];this.m=1-g[0];this.bend=clamp(this.om*.3,-.6,.6);
  // body curve into a turn, lean, and where he looks
  {const to=clamp(this.om/1.5,-1,1)*(1-w);this.tnv+=((to-this.tn)*60-14*this.tnv)*dt;this.tn+=this.tnv*dt;this.roll+=(-clamp(this.om*this.v*.045,-.17,.17)-this.roll)*k(6);{const c=mix(27,11,w),z=mix(10,6.4,w);this.lookV=(this.lookV||0)+((clamp(this.lookT,-1,1)-this.look)*c-z*(this.lookV||0))*dt};this.look+=this.lookV*dt;this.lpV=(this.lpV||0)+((this.lookPT-this.lookP)*16-8*(this.lpV||0))*dt;this.lookP+=this.lpV*dt}
  const DQ=this.DQ||(this.DQ=BN.map(()=>new Qt()));for(let b=0;b<NB;b++)DQ[b].fromArray(o,b*4);
  const add=(P,x)=>{if(x>.001)for(let b=0;b<11;b++)DQ[b].premultiply(_q.identity().slerp(P[b],min(1.3,x)))};add(this.turnP[this.tn>0?0:1],abs(this.tn));
  const wan=.10*sin(this.t*.61)+.07*sin(this.t*1.07+1.3);const ly=clamp(this.look-this.tn*.38,-1,1)*.92+wan*(1-this.m)*(1-w*.4),lp=-this.lookP;add(this.lookP9[ly>0?0:1],abs(ly));add(this.lookP9[lp>0?2:3],abs(lp)*1.2);
  this.extra(dt);this.build2(o,dt);if(this.rw>.3){const m=this.M;if(this.bk>.3||this.nw>.5){m.out=0;m.left=max(m.left,.5)}m.happy=1}if(this.freeze){const m=this.M;m.out=0;m.left=max(m.left,.6);m.e*=1-min(1,dt*9)}this.mood(dt)}
 dq(x,o){return x[3]?o.copy(this.DQ[x[1]]).slerp(this.DQ[x[2]],x[3]):o.copy(this.DQ[x[1]])}
 build2(o,dt){const{P,Q,gQ,gP,gl,par,mp,ix,S,leg}=this,k=r=>1-exp(-r*dt),p=j=>_v.fromArray(o,NQ+j*3),lean=_ql.setFromAxisAngle(_v2.set(0,0,1),this.roll);
  const H=_H.copy(p(0)).sub(_v2.fromArray(REF[0])).multiplyScalar(S).add(this.H0);H.x+=Math.tan(-this.roll)*.40;
  // sitting or lying, his weight goes into the ground: the hips drop until his bottom is really on it
  {const rw=this.rw||0,low=max(sm((.66-H.y/this.H0.y)/.24)*(1-rw),0),pit=clamp(-new V(0,0,1).applyQuaternion(this.DQ[I.pelvis]).y*-1/.7,0,1),D=this.DROP;this.lowW=low;this.pitW=sm(pit);this.dn=sm((.93-H.y/this.H0.y)/.4)*(1-rw);const to=low*mix(D[1],D[0],this.pitW);this.sink=to;H.y-=to;H.z+=low*mix(this.TUCK[1],this.TUCK[0],this.pitW);this.flat.value=max(low,rw)}
  // sitting: rolled back onto his bottom, knees up and out, paws in front of them
  {const a=this.lowW*this.pitW,q=new Qt(),X=new V(1,0,0),Z=new V(0,0,1);this.sitA=a;{const l=this.lowW*(1-this.pitW);if(l>.001)for(const[s,c]of[['L',1],['R',-1]])this.DQ[I['thigh.'+s]].premultiply(q.setFromAxisAngle(Z,c*l*this.LIEP.ab))}if(a>.001){for(const[n,w]of[['pelvis',1],['spine01',.55],['spine02',.15]])this.DQ[I[n]].premultiply(q.setFromAxisAngle(X,-a*w*this.SITP.pit));for(const[s,c]of[['L',1],['R',-1]]){this.DQ[I['thigh.'+s]].premultiply(q.setFromAxisAngle(X,-a*this.SITP.kn)).premultiply(q.setFromAxisAngle(Z,c*a*this.SITP.ab))}}}
  // upright, the ribs come back under the neck: no puffed chest, one line from throat to brisket
  {const a=this.sitA,C=this.CH;if(a>.001){const q=new Qt(),X=new V(1,0,0);for(const[n,w]of[['spine02',C[0]],['spine03',C[1]],['neck01',C[2]],['neck02',C[3]],['scapula.L',C[4]],['scapula.R',C[4]]])if(w)this.DQ[I[n]].premultiply(q.setFromAxisAngle(X,a*w))}}
  // and lying down he lets one hip go, both back legs to the other side
  {const want=(this.state=='lie'||this.state=='lying')?(this.side>0?.2:this.side||0):0;this.tailS_=(this.tailS_??this.tailS??.8);this.tailS_+=((this.tailS??.8)-this.tailS_)*(1-Math.exp(-dt*((this.lowW||0)<.05?30:3)));this.hipV=(this.hipV||0)+((want-(this.hip||0))*9-6*(this.hipV||0))*dt;this.hip=(this.hip||0)+this.hipV*dt;const a=this.hip*this.lowW*(1-this.pitW);this.hipA=a;if(abs(a)>.001){const f=new V(0,0,1).applyQuaternion(this.DQ[I.pelvis]),q=new Qt(),T_=[['pelvis',1],['spine01',.62],['spine02',.22],['thigh.L',1],['thigh.R',1],['shin.L',.9],['shin.R',.9],['foot.L',.8],['foot.R',.8],['hindpaw.L',.75],['hindpaw.R',.75],['tail01',.6],['tail03',.3]];for(const[n,w]of T_)this.DQ[I[n]].premultiply(q.setFromAxisAngle(f,a*w*this.HIP))}}
  {const to=this.freeze?1:0;this.fzV=(this.fzV||0)+((to-(this.fz||0))*(to?90:140)-(to?17:22)*(this.fzV||0))*dt;this.fz=clamp((this.fz||0)+this.fzV*dt,0,1.05);const z=this.fz;if(z>.001){H.z+=.028*z;H.y-=.010*z;const q=new Qt(),X=new V(1,0,0);for(const[n,w]of[['spine02',.05],['spine03',.07],['neck01',.34],['neck02',.30],['head',.10],['tail01',-.35],['tail03',-.45],['tail05',-.40],['tail07',-.2]])this.DQ[I[n]].premultiply(q.setFromAxisAngle(X,(n[0]=='t'?-w:w)*z));const S_=(this.fzP||1)==1?'.L':'.R';this.DQ[I['hand'+S_]].premultiply(q.setFromAxisAngle(X,.75*z));this.DQ[I['frontpaw'+S_]].premultiply(q.setFromAxisAngle(X,1.0*z))}}
  this.doze(dt);this.small(dt);if(this.rw>.001)this.wriggle(dt);
  this.give(H,dt);this.H=H;
  for(let b=0;b<this.n;b++){const m=mp[b],pa=par[b];if(m){this.dq(m,_q3);if(this.isLeg[b]<0&&!this.legBone(b))_q3.premultiply(lean);Q[b].copy(_q3).multiply(gQ[b])}else Q[b].copy(Q[pa]).multiply(_q.copy(gQ[pa]).invert().multiply(gQ[b]));
   if(pa<0){P[b].copy(gP[b]).sub(this.H0).applyQuaternion(_q3).add(H)}else P[b].copy(gl[b]).applyQuaternion(Q[pa]).add(P[pa]);
   // the tail never goes through the ground, and when he rests it lies along it, curled a little to one side
   {const k=this.tb[b];if(k>=0){const t=this.tail[k],w=_v3.copy(t.v).applyQuaternion(Q[b]),fl=.034,f=clamp((fl-P[b].y)/t.len,-.92,.6),lo=max(this.lowW||0,this.rw||0);let y=smax(w.y,f,.10);y=mix(y,min(y,max(f,k?-.5:-.8)),lo)+(this.thump||0)*[.10,.28,.5,.7][k]+(this.jyA||0)*(1-lo)*[.42,.62,.66,.60][k];y=clamp(y,-.99,.99);const h=hypot(w.x,w.z)||1e-3,c=Math.sqrt(1-y*y),yw=lo*(this.tailS_||0)*[.05,.22,.36,.44][k]+(this.wagY||0)*[.10,.22,.34,.44][k]*sin((this.wagP||0)-.55*k),cx=cos(yw),sx=sin(yw),bk=min(1,(this.jyA||0)*1.3)*(1-lo),bx=w.x/h*(1-bk),bz=mix(w.z/h,-1,bk),bh=hypot(bx,bz)||1e-3,wx=bx/bh*c,wz=bz/bh*c,to=_v2.set(wx*cx+wz*sx,y,wz*cx-wx*sx);{const td=(t.d&&Number.isFinite(t.d.x+t.d.y+t.d.z))?t.d:(t.d=to.clone()),rw=this.rw||0;td.lerp(to,1-exp(-dt*mix(mix(17-2.6*k,13-2*k,sm((this.aw||0)*3)),11-1.8*k,min(1,rw*3))));{if(td.lengthSq()<1e-4)td.copy(to);to.copy(td).normalize();{to.y=clamp(smax(to.y,clamp((fl-P[b].y)/t.len,-.92,.6),.14),-.99,.99);const hh=hypot(to.x,to.z)||1e-3,cc=Math.sqrt(1-to.y*to.y)/hh;to.x*=cc;to.z*=cc}}}Q[b].premultiply(_q.setFromUnitVectors(w.normalize(),to))}}
   const i=this.isLeg[b];if(i==0||i==2){this.dq(mp[ix.root],_q3).premultiply(lean);P[b].copy(this.hipO[i/2]).applyQuaternion(_q3).add(H)}
   else if(i>0){const j=i==1?1:2;const c=ix.chest;_v3.copy(p(j)).sub(_v2.fromArray(REF[j])).multiplyScalar(S).applyQuaternion(_q3.copy(this.DQ[I.spine03]).premultiply(lean));P[b].add(_v3)}}
  this.settle(dt);this.ears(dt);this.feet(o,dt)}
 // little things done from a sit, with the front end only, so his bottom stays where it is
 extra(dt){const D=this.DQ,B=['spine01','spine02','spine03','neck01','neck02','head'],W1=[.35,.8,1,1,1,1],q=new Qt(),z=new Qt();
  if(!this.sr){this.sr=pose();read(this.sr,'SitRef',0);this.aF=pose();const u=pose();read(u,'Up',0);this.upQ=this.rel(u,this.sr)}
  const sit=this.state=='sit'&&this.tr.length&&this.tr[this.tr.length-1].a>.8;
  if(!sit&&this.ad)this.ad.off=1;
  // now and then: a glance to one side, or a happy look up
  if(sit&&!this.ad&&this.want_=='sit'){this.adT=(this.adT??1.6+R()*2)-dt;if(this.adT<0){this.adT=3.5+R()*5;this.ad=R()<.5?{c:'Side',u:0,a:0,hold:1.2+R()*2.2,m:R()<.5?1:-1}:{c:'Up',u:0,a:0,hold:1.6+R()*1.6}}}
  const e=this.ad;if(!e)return;const N=CL[e.c][1]-1;
  if(e.c=='Up'){e.hold-=dt;if(e.hold<0)e.off=1}else if(e.c=='Side'&&e.u>=56&&e.hold>0){e.u=min(57,e.u+dt*4);e.hold-=dt}else e.u+=dt*30*.85;
  if(e.u>N-7)e.off=1;e.av=(e.av||0)+(((e.off?0:1)-e.a)*(e.c=='Up'?38:70)-(e.c=='Up'?12.3:16.7)*(e.av||0))*dt;e.a=clamp(e.a+e.av*dt,0,1);if(e.off&&e.a<.004){this.ad=null;return}
  read(this.aF,e.c,min(e.u,N),0);const R1=e.c=='Up'?this.upQ:this.rel(this.aF,this.sr);
  B.forEach((n,i)=>{const x=q.copy(R1[I[n]]);if(e.m==-1){x.y=-x.y;x.z=-x.z}D[I[n]].premultiply(z.identity().slerp(x,e.a*W1[i]))});}
 // small things of the face and tail: a curious tilt, ears up, chin down on the grass, a slow happy wag, and a quick wide one when he is excited
 small(dt){const D=this.DQ,q=new Qt(),X=new V(1,0,0),Z=new V(0,0,1),sp=(n,to,w)=>{const a=this[n+'_']||(this[n+'_']=[0,0]);a[1]+=((to-a[0])*w*w-2*w*a[1])*dt;a[0]+=a[1]*dt;return a[0]},calm=1-min(1,(this.rw||0)*2),lie=this.state=='lie'&&this.up==false?1:0;
  const t=sp('tilt',(this.tilt||0)*calm*(this.v<.5?1:0),3.4),c=sp('chin',(this.chin||0)*lie*calm,1.7),w=sp('wag',(this.wag||0)*calm*(this.v<.3?1:0),2.2);this.perkA=sp('perk',(this.perk||0)*calm,5);
  if(abs(t)>.002){D[I.neck02].premultiply(q.setFromAxisAngle(new V(0,0,1).applyQuaternion(D[I.head]),t*.35));D[I.head].premultiply(q.setFromAxisAngle(new V(0,0,1).applyQuaternion(D[I.head]),t))}
  this.chinA=c;if(c>.002){const C=this.CHIN;[['spine03',C[0]],['neck01',C[1]],['neck02',C[2]],['head',C[3]],['scapula.L',C[0]*.5],['scapula.R',C[0]*.5]].forEach(([n,a])=>D[I[n]].premultiply(q.setFromAxisAngle(X,a*c)));const b=sin(this.t*1.5)*c;D[I.spine02].premultiply(q.setFromAxisAngle(X,.012*b));D[I.neck01].premultiply(q.setFromAxisAngle(X,-.012*b))}
  const jy=clamp(sp('joy',(this.joy||0)*calm,4),0,1);this.wagP=(this.wagP||0)+dt*2*PI*(mix(.9,1.35,clamp(this.wag||0,0,1))+1.35*jy);this.jyA=jy*w;this.wagY=w*(1+(.75+.5*(this.lowW||0))*jy)}
 // flopped on his side: slow breaths, a paw that twitches, a tail that thumps
 doze(dt){const w=this.nw||0;if(w<.01){this.dz=0;this.thump=0;return}const t=this.tr.find(t=>t.c=='Nap'),on=t&&t.u>70&&t.u<100?1:0;this.dz=(this.dz||0)+(on-(this.dz||0))*(1-exp(-2*dt));const d=this.dz*w,D=this.DQ,q=new Qt(),X=new V(1,0,0),loc=(n,a)=>D[I[n]].multiply(q.setFromAxisAngle(X,a*d)),br=sin(this.t*1.75);
  loc('spine02',.018*br);loc('spine03',-.012*br);loc('neck01',.02*br);loc('neck02',.015*br);
  this.twT=(this.twT??2.5)-dt;if(this.twT<0){this.twT=2.5+R()*5;this.tw={t:0,s:R()<.5?'.L':'.R',f:R()<.6}}if(this.tw){const k=this.tw;k.t+=dt;const x=k.t/.75;if(x>=1)this.tw=null;else{const y=sin(x*PI)*sin(x*PI*5)*.2;loc((k.f?'hand':'foot')+k.s,y);loc((k.f?'frontpaw':'hindpaw')+k.s,y*2)}}
  this.thT=(this.thT??1.6)-dt;if(this.thT<0){this.thT=3+R()*5;this.th={t:0,n:1+(R()*3|0)}}let h=0;if(this.th){this.th.t+=dt;const x=this.th.t/.42;if(x>=this.th.n)this.th=null;else h=sin(PI*(x%1))**2}this.thump=h*d}
 // on his back: hips and shoulders rub opposite ways, back legs hang open and kick a little, front paws fold and paddle
 wriggle(dt){const w=this.rw,D=this.DQ,up=_v.set(0,1,0).applyQuaternion(D[I.spine03]).y,b=w*sm((-up-.15)/.6);this.bk=b;const q=new Qt(),X=new V(1,0,0),Yq=new V(0,1,0);this.wt=(this.wt||0)+dt*(1+.35*sin(this.t*1.3));const t=this.wt*4.6,tu=abs(this.tr.find(t=>t.c=='Roll')?.uv||0),am=this.wam=(this.wam??1)+((1-.75*sm(tu/14))-(this.wam??1))*(1-exp(-dt*5));if(b<.001)return;
  const loc=(n,ax,a)=>D[I[n]].multiply(q.setFromAxisAngle(ax,a*b*am));const sway=sin(t)*.12;
  loc('pelvis',Yq,sway);loc('spine01',Yq,sway*.5);loc('spine03',Yq,-sway*.75);loc('neck01',Yq,-sway*.9);loc('neck02',Yq,-sway*1.1);loc('head',Yq,-sway*1.3);
  for(const[S_,ph]of[['.L',0],['.R',2.5]]){const k=sin(t*.9+ph),k2=sin(t*.9+ph-.8),k3=sin(t*.9+ph-1.5);for(const[n,a]of[['thigh',.13*k],['shin',.13*k+.12*k2],['foot',.13*k+.12*k2+.10*k3],['hindpaw',.13*k+.12*k2+.22*k3],['upperarm',.10*k2],['forearm',.10*k2+.13*k3],['hand',.10*k2+.13*k3+.16*k],['frontpaw',.10*k2+.13*k3+.24*k]])loc(n+S_,X,a)}}
 // press him onto the ground: whatever part is lowest carries him, and he travels as he turns over
 settle(dt){const w=this.rw||0,D=this.DQ;if(w<.001){this.ra=null;return}const{P,Q,ix}=this;
  // on his back the whole back lies down, not just the shoulders
  if(this.bk>.001){const c=_c.copy(P[ix.chest]),a=_v.copy(P[ix.root]).sub(c),h=hypot(a.x,a.z),g=clamp(Math.atan2(a.y,h)-.06,0,.9)*this.bk*.85;if(g>0){_q.setFromAxisAngle(_v2.set(a.z,0,-a.x).normalize(),g);for(let b=0;b<this.n;b++){P[b].sub(c).applyQuaternion(_q).add(c);Q[b].premultiply(_q)}}}
  const lo=this.low(0),to=-.022-lo;for(let b=0;b<this.n;b++)P[b].y+=to*w;this.H.y+=to*w;
  // his head rests too, it does not go through
  const nk=ix.neck1;for(let it=0;it<4;it++){const h=this.low(1);if(h>-.012)break;const c=_c.copy(P[nk]),a=_v.copy(P[ix.head]).sub(c),ax=_v2.set(a.z,0,-a.x).normalize().negate(),g=min(.35,(-.012-h)/.24)*w;_q.setFromAxisAngle(ax,g);for(let b=0;b<this.n;b++)if(this.under(b,nk)){P[b].sub(c).applyQuaternion(_q).add(c);Q[b].premultiply(_q)}}
  const u=_v.set(0,1,0).applyQuaternion(D[I.pelvis]).add(_v2.set(0,1,0).applyQuaternion(D[I.spine03])),a=Math.atan2(-u.x,u.y);if(this.ra!=null){let d=a-this.ra;d-=2*PI*Math.round(d/(2*PI));const m=-clamp(d,-.3,.3)*.13*.62*(w-(this.nw||0));this.x+=cos(this.yaw)*m;this.z-=sin(this.yaw)*m}this.ra=a}
 under(b,t){while(b>=0){if(b==t)return true;b=this.par[b]}return false}
 legBone(b){return this.group[b]>=0&&!/clavicle/.test(this.B[b].name)}
 ears(dt){const h=this.P[this.ix.head].y,a=this.ear;if(this.hy!=null&&typeof this.hy=='number'){a[1]+=((clamp((this.hy-h)/dt*.55,-.10,.34)-a[0])*225-12.6*a[1])*dt;a[0]+=a[1]*dt}this.hy=h;const{P,Q,ix,gl,par}=this,ea=a[0];
  for(const[n,z,y]of[['earL',ea,.1],['earR',-ea,.1],['earL_01',ea*.8,.06],['earR_01',-ea*.8,.06]]){}
  for(const s of['L','R']){const c=s=='L'?1:-1,a1=ix['ear'+s+'_01'],a2=ix['ear'+s],hq=_q3.copy(Q[ix.head]).multiply(_q.copy(this.gQ[ix.head]).invert());const gv=_v.set(0,-1,0).applyQuaternion(_q.copy(hq).invert()),ef=this.ef||(this.ef={L:[0,0],R:[0,0]}),eg=ef[s],want=(this.rw||0)*clamp(Math.atan2(c*gv.x,-gv.y),-.12,1.9);eg[1]+=((want-eg[0])*150-17*eg[1])*dt;eg[0]+=eg[1]*dt;for(const b of[a1,a2]){const e=_q.setFromEuler(_e.set(0,.1*this.rn,c*(ea*.8+(this.perkA||0)*.10+eg[0]*(b==a1?.75:1)),'YXZ'));Q[b].copy(hq).multiply(e).multiply(this.gQ[b]);if(b==a2)P[b].copy(gl[b]).applyQuaternion(Q[a1]).add(P[a1])}}}
 feet(o,dt){const{P,Q,S,leg,gl}=this,k=r=>1-exp(-r*dt);let over=0;const still=this.m<.25,rl=this.tr.find(t=>t.rl);
  for(let i=0;i<4;i++){const L=leg[i],K=this.lock[i],c=i==(this.fzP||1)&&this.fz>.12?0:o[NQ+NP+i],t=_v.fromArray(o,NQ+9+i*3).sub(this.rf[i]).multiplyScalar(S).add(this.pw0[i]);if(i%2==0&&this.sitA){t.x+=(i?-1:1)*this.sitA*this.SITP.out}if(i%2==0&&this.dn>.001)t.z+=this.dn*mix(this.LIEP.fwd,this.SITP.fwd,this.pitW);if(i%2==0&&this.lowW>.001)t.x+=(i?-1:1)*this.lowW*(1-this.pitW)*this.LIEP.out;if(i%2==0&&this.hipA){const a=this.hipA,un=a*(i?-1:1);t.x+=-a*this.LIEP.paw*(un>0?1:.6);t.z+=(un>0?.03:-.01)*sm(abs(a)*5)}const fz=(this.fz||0)*(i==(this.fzP||1)?1:0);if(fz>.001){t.y+=.115*fz;t.z-=.015*fz}const W0=this.toW(t,_v2);
   // how fast the leg itself is carrying the paw, so it can leave the ground and land without a jerk
   const go=!still&&this.up,wx=W0.x-(K.wx??W0.x),wz=W0.z-(K.wz??W0.z),fast=hypot(wx,wz)>.12?0:1/max(dt,1e-4),vx=wx*fast,vz=wz*fast;K.wx=W0.x;K.wz=W0.z;
   // a planted paw falls behind or to the side as he walks and turns: know by how much, and set it down half that far the other way
   const cY=cos(this.yaw),sY=sin(this.yaw),yx=this.om*t.z,yz=-this.om*t.x;K.T??=.35;K.rx??=0;K.rz??=0;
   if(go&&fast&&K.on){const bx=(vx*cY-vz*sY)-yx,bz=(vx*sY+vz*cY)-yz;K.ax=(K.ax||0)+bx*dt;K.az=(K.az||0)+bz*dt;K.at=(K.at||0)+dt}else if(!go){K.rx*=1-k(6);K.rz*=1-k(6);K.ax=K.az=K.at=0}
   const down=c>.5&&!(go&&K.on&&t.y>this.pw0[i].y+LIFT);
   // a paw that is down stays exactly where it landed; what is left over melts away in the air
   if(down&&K.on){if(K.sx||K.sz){K.x+=K.sx*dt;K.z+=K.sz*dt;const e=exp(-140*dt);K.sx*=e;K.sz*=e;if(hypot(K.sx,K.sz)<.02)K.sx=K.sz=0}K.ox=K.x-W0.x;K.oz=K.z-W0.z;const l=hypot(K.ox,K.oz),mx=this.state=='rising'?.06:still?(this.lowW>.05||i%2==0&&this.dn>.05?(i%2?.028:.008):.05):.10;if(l>mx){if(still&&!K.st&&(this.lowW>.05||i%2==0&&this.dn>.05?!(this.lock[(i+2)%4].st&&this.lock[(i+2)%4].st.t<.45):!this.lock.some(q=>q.st)))K.st={t:0,T:.22+l*.6,ox:K.ox,oz:K.oz};else if(!still||l>.24){const g=still?max(mx,l-min(l-mx,1.1*dt))/l:mix(l,mx,k(this.v>1?26:12))/l;K.ox*=g;K.oz*=g;K.x=W0.x+K.ox;K.z=W0.z+K.oz}}}
   else if(down){K.on=1;K.x=W0.x+K.ox;K.z=W0.z+K.oz;K.sx=go?vx+(K.vx||0):0;K.sz=go?vz+(K.vz||0):0;K.vx=K.vz=0}
   else if(go){if(K.on){K.vx=-vx;K.vz=-vz;if(K.at>.08){K.T=mix(K.T,min(.7,K.at),.6);K.rx=mix(K.rx,K.ax,.6);K.rz=mix(K.rz,K.az,.6)}K.ax=K.az=K.at=0}K.on=0;const w=20;let gx=(K.rx+yx*K.T)*.5,gz=(K.rz+yz*K.T)*.5;const gl_=hypot(gx,gz),gm=min(1,.10/(gl_||1));gx*=gm;gz*=gm;const Gx=gx*cY+gz*sY,Gz=-gx*sY+gz*cY;K.vx+=(-w*w*(K.ox-Gx)-2*w*K.vx)*dt;K.vz+=(-w*w*(K.oz-Gz)-2*w*K.vz)*dt;K.ox+=K.vx*dt;K.oz+=K.vz*dt}
   else{K.on=0;K.vx=K.vz=0;const e=k(this.m>.5?11:6);K.ox-=K.ox*e;K.oz-=K.oz*e}
   let lift=0;if(K.st){const q=K.st;q.t+=dt/q.T;const x=sm(q.t);K.ox=q.ox*(1-x);K.oz=q.oz*(1-x);lift=.03*4*x*(1-x);K.x=W0.x+K.ox;K.z=W0.z+K.oz;if(q.t>=1)K.st=null}
   const cy=cos(this.yaw),sy=sin(this.yaw);t.x+=K.ox*cy-K.oz*sy;t.z+=K.ox*sy+K.oz*cy;t.y=max(t.y,this.pw0[i].y-.004)+lift;
   // target is the ball of the paw; the solver wants the toe
   const e=_v3.copy(gl[L[4]]).applyQuaternion(Q[L[3]]).add(t);
   if(this.rw>.001){const ri=this.tr.some(t=>t.at),fw=sm(ri?this.rw*1.5-.5:this.rw*1.6),f=_v2.copy(P[L[4]]);f.y=max(f.y,this.pw0[i].y-.01);const uy=_v.set(0,1,0).applyQuaternion(this.DQ[i%2?I.spine03:I.pelvis]).y,on0=(1-sm((o[NQ+10+i*3]-.07)/.13))*(i%2?sm(ri?(uy-.3)/.4:(uy-.72)/.24):sm((uy-.15)/.4)),nn=(this.nw||0)/(this.rw||1),xy=abs(_v.set(1,0,0).applyQuaternion(this.DQ[i%2?I.spine03:I.pelvis]).y),on=mix(on0,(1-sm((o[NQ+10+i*3]-.07)/.13))*sm((.7-xy)/.4)*(uy>0?1:0),nn),F=this.pf||(this.pf=[0,0,0,0]);if(this.rwp<.001)F[i]=0;if(i%2==0&&this.tr.some(t=>t.c=='Nap')){const g=sm(this.nw*3.2),v=F[i];F[i]=max(v+((1-on)-v)*k(6),g);this.round(i,e,f,mix(sm(this.rw*1.6),1,nn)*F[i])}else{F[i]=i%2?F[i]+((1-on)-F[i])*k(ri?12:9):1;if(i%2)e.lerp(f,fw*F[i]);else this.round(i,e,f,fw*F[i])}}
   if(rl&&i%2)this.plant(i,L,e,rl,dt);
   if(i%2==0)this.knee(i,L,e,dt);
   over=max(over,this.ik(i,e))}
  this.loose(dt);this.apart(dt);this.muscle(dt);this.nape(dt);this.rwp=this.rw||0;this.over=over}
 // out of a roll the legs do the work, one after the other: the upper front paw swings over and is set down, then the other, and the chest
 // comes up over them. A paw that is down stays there
 plant(i,L,e,tr,dt){const{P,Q,gl,mp,gQ}=this,r=tr.rl,top=this.tr[this.tr.length-1],A=top===tr?1:1-sm(top.a),G=this.PL;
  if(!r.st){const f=P[this.leg[1][0]].y>=P[this.leg[3][0]].y?1:3;r.st=[];r.st[f]=G[0];r.st[4-f]=G[1]}
  const q=clamp((r.t-r.st[i])/G[2],0,1),x=q*q*q*(q*(q*6-15)+10),K=this.lock[i],cy=cos(this.yaw),sy=sin(this.yaw),f=new V().copy(P[L[4]]);f.y=max(f.y,this.pw0[i].y-.01);r.p[i]=x*A;
  if(q<=0){e.lerp(f,A);return}
  for(let k=0;k<5;k++){_q.fromArray(this.B_,mp[L[k]][1]*4).multiply(gQ[L[k]]);Q[L[k]].slerp(_q,x*A);if(k)P[L[k]].copy(gl[L[k]]).applyQuaternion(Q[L[k-1]]).add(P[L[k-1]])}
  if(!r.at[i]){r.fr=r.fr||[];r.fr[i]=this.toW(f,new V());const z=(tr.go||0)*(1-sm(tr.a))+this.riseR(tr,1)-this.riseR(tr,tr.u),s=(this.ra||0)*.04*(this.rw||0);r.at[i]=this.toW(new V().copy(this.pw0[i]).add(_v.set(s,0,z+G[3])),new V())}
  const w=r.at[i],dx=w.x-this.x,dz=w.z-this.z,b=new V(dx*cy-dz*sy,this.pw0[i].y,dx*sy+dz*cy).add(_v.copy(gl[L[4]]).applyQuaternion(Q[L[3]])),f0=r.fr[i],fx=f0.x-this.x,fz=f0.z-this.z,g=new V(fx*cy-fz*sy,f0.y,fx*sy+fz*cy).lerp(b,x);g.y+=.05*sin(PI*q)**2;e.lerp(g,A);
  if(q>=1&&A>.99){const W0=this.toW(_v.fromArray(this.F,NQ+9+i*3).sub(this.rf[i]).multiplyScalar(this.S).add(this.pw0[i]),_v2);K.on=1;K.st=null;K.sx=K.sz=0;K.x=w.x;K.z=w.z;K.ox=w.x-W0.x;K.oz=w.z-W0.z}}
 // on his back nothing holds his legs up: hips fall open, knees and hocks stay bent, wrists flop over, and each leg
 // stretches and folds in its own time with the paw trailing behind. x is outwards, y his own up, z towards his head
 loose(dt){const b=this.bk&&this.rw>.001?this.bk:0,w=this.lsw=(this.lsw||0)+(b-(this.lsw||0))*(1-exp(-dt*(b>(this.lsw||0)?5:4.5)));if(w<.004){this.ls=null;return}const{P,Q,leg,gl,gP,gQ,ix}=this,rl=this.tr.find(t=>t.rl)?.rl,mr=this.tr.some(t=>t.mir),S=this.ls||(this.ls=leg.map((l,i)=>({ph:[.2,2.1,3.6,5.0][mr?(i+2)%4:i],r:1,rt:0,v:[0,1,2,3].map(()=>({p:null,s:new V()}))}))),
  down=new V(0,-1,0),FOLD=[[[.80,-.46,.40],[.10,-.62,-.62],[.10,-.80,.50],[.05,-.25,.95]],[[.34,-.34,-.72],[.02,-.72,.62],[-.10,-.30,-.62],[-.06,.45,-.62]]],LONG=[[[.46,-.80,-.22],[.26,-.74,-.62],[.12,-.92,-.30],[.05,-.80,.30]],[[.30,-.66,-.40],[.10,-.96,.18],[.00,-.86,-.30],[.0,-.35,-.80]]];
  for(let i=0;i<4;i++){const L=leg[i],s=S[i],f=i%2,c=Math.sign(gP[L[0]].x)||1,bq=this.DQ[I[f?'spine03':'pelvis']],X=new V(1,0,0).applyQuaternion(bq);
   if((s.rt-=dt)<0){s.rt=.7+R()*1.1;s.to=.55+R()*.75;s.am=R()<.25?.25:.6+R()*.4}s.r+=(s.to-s.r)*(1-exp(-dt*2.5));s.a=(s.a??.5)+((s.am??.6)-(s.a??.5))*(1-exp(-dt*2.5));s.ph+=dt*(f?2.7:2.4)*s.r;const bx=X.y,lean=clamp(-bx*1.9,-1.15,1.15);
   for(let k=0;k<4;k++){const e=(f?.30:.38)+s.a*(f?.34:.46)*sin(s.ph-k*.62)+.04*sin(this.t*2.3+i),A=FOLD[f][k],B=LONG[f][k],t=new V(c*mix(A[0],B[0],e),mix(A[1],B[1],e),mix(A[2],B[2],e)).normalize();t.x+=lean*[.55,.62,.72,.80][k];t.normalize().applyQuaternion(bq);t.y-=[.08,.12,.28,.44][k];t.normalize();
    // each part follows the one above it a little later, and swings past
    const o=s.v[k];if(!o.p)o.p=new V().subVectors(P[L[k+1]],P[L[k]]).normalize();const K=[95,72,52,40][k],D=[14,11.5,9,7.4][k];o.s.addScaledVector(_v.subVectors(t,o.p),K*dt).multiplyScalar(1/(1+D*dt));o.p.addScaledVector(o.s,dt).normalize();
    const base=(d,x)=>{const y=d.clone().normalize(),x1=x.clone().addScaledVector(y,-x.dot(y)).normalize();return new T.Matrix4().makeBasis(x1,y,new V().crossVectors(x1,y))},rd=new V().subVectors(gP[L[k+1]],gP[L[k]]),m=base(o.p,X).multiply(base(rd,new V(1,0,0)).transpose()),q=new Qt().setFromRotationMatrix(m).multiply(gQ[L[k]]);
    Q[L[k]].slerp(q,sm(w)*(1-(rl?rl.p[i]:0)));P[L[k+1]].copy(gl[L[k+1]]).applyQuaternion(Q[L[k]]).add(P[L[k]])}
   Q[L[4]].copy(Q[L[3]]).multiply(_q.copy(gQ[L[3]]).invert().multiply(gQ[L[4]]))}}
 // and his head has weight: pressed into the grass it follows softly
 nape(dt){const{P,Q,ix,gl,par}=this,w=this.rw||0,b=ix.neck1,h=ix.head,J=this.nj||(this.nj=[new Qt(),new Qt(),0]),pb=par[b],ph=par[h],r0=Q[pb].clone().invert().multiply(Q[b]),r1=Q[ph].clone().invert().multiply(Q[h]);
  if(w<.001&&J[2]<.001){J[0].copy(r0);J[1].copy(r1);return}J[2]=w>.001?1:max(0,J[2]-dt*3);const kk=1-exp(-dt*mix(60,9,sm(w*2.2)));
  J[0].slerp(r0,kk);J[1].slerp(r1,kk);const c=P[b].clone(),z=Q[pb].clone().multiply(J[0]).multiply(Q[b].clone().invert());for(let i=0;i<this.n;i++)if(this.under(i,b)){P[i].sub(c).applyQuaternion(z).add(c);Q[i].premultiply(z)}
  const c2=P[h].clone(),y=Q[ph].clone().multiply(J[1]).multiply(Q[h].clone().invert());for(let i=0;i<this.n;i++)if(this.under(i,h)){P[i].sub(c2).applyQuaternion(y).add(c2);Q[i].premultiply(y)}}
 // legs never pass through each other, or paws through his face
 apart(dt){const w=this.rw||0,J=this.sepD||(this.sepD=[0,1,2,3].map(()=>new V()));if(w<.001)this.sepM=null;if(w<.001&&!J.some(v=>v.lengthSq()>1e-7))return;const{P,Q,leg,ix}=this,rl=this.tr.find(t=>t.rl)?.rl,want=[0,1,2,3].map(()=>new V());let tight=[9,9];
  // nearest points of two bones
  const near=(p1,q1,p2,q2,n)=>{const d1=_v.subVectors(q1,p1),d2=_v2.subVectors(q2,p2),r=_v3.subVectors(p1,p2),a=d1.dot(d1)||1e-9,e=d2.dot(d2)||1e-9,f=d2.dot(r),c=d1.dot(r),b=d1.dot(d2),m=a*e-b*b;let u=m>1e-9?clamp((b*f-c*e)/m,0,1):0,t=(b*u+f)/e;if(t<0){t=0;u=clamp(-c/a,0,1)}else if(t>1){t=1;u=clamp((b-c)/a,0,1)}return n.copy(r).addScaledVector(d1,u).addScaledVector(d2,-t).length()},n=new V();
  if(w>.001){const X_=[leg.map(l=>l.map(b=>P[b].clone()))][0],turn=(i,v)=>{const A=X_[i][0],u=new V().subVectors(X_[i][3],A),z=new Qt().setFromUnitVectors(u.clone().normalize(),u.add(v).normalize());for(let q=1;q<5;q++)X_[i][q].sub(A).applyQuaternion(z).add(A)},push=(i,at,v)=>{const A=X_[i][0],R0=A.distanceTo(X_[i][3]),r=max(.07,at.distanceTo(A));v.multiplyScalar(min(3,R0/r));if(v.length()>.12)v.setLength(.12);turn(i,v)};
   const h=P[ix.head],hq=_q.copy(Q[ix.head]).multiply(_q3.copy(this.gQ[ix.head]).invert()),nose=new V(0,-.02,.15).applyQuaternion(hq).add(h),mid=new V();
   for(let it=0;it<4;it++){for(const[a,b,bone,wd,mi]of[[0,2,'pelvis',.088,0],[1,3,'spine03',.080,1]]){let l=9;const bn=new V(),iq=this.DQ[I[bone]].clone().invert(),mem=this.sepM||(this.sepM=[null,null]);
     for(const[i,j]of[[1,2],[2,4]])for(const[g,e]of[[1,2],[2,4]]){const x=near(X_[a][i],X_[a][j],X_[b][g],X_[b][e],n);if(x<l){l=x;bn.copy(n);mid.copy(X_[a][i]).lerp(X_[a][j],.5)}}
     if(!it)tight[mi]=l;if(l<1e-4)bn.copy(mem[mi]||new V(1,0,0)).applyQuaternion(this.DQ[I[bone]]);bn.normalize();const nb=bn.clone().applyQuaternion(iq);
     // which leg is in front stays so until they are well clear of each other
     if(!mem[mi]||l>wd*1.7){if(!it)mem[mi]=nb.clone();continue}
     const own=nb.x*(Math.sign(this.gP[leg[a][0]].x-this.gP[leg[b][0]].x)||1)>.35;if(own&&nb.dot(mem[mi])<0)mem[mi]=nb.clone();const thru=nb.dot(mem[mi])<0;if(!thru&&!it)mem[mi].lerp(nb,min(1,dt*10)).normalize();const need=thru?wd+l:wd-l;
     if(need>.001){const v=thru?bn.negate():bn;push(a,mid,v.clone().multiplyScalar(need*.55));push(b,mid,v.clone().multiplyScalar(-need*.55))}}
    for(let i=0;i<4;i++)for(const[a,b]of[[1,2],[2,4]]){if(i%2){const l=near(X_[i][a],X_[i][b],h,nose,n);if(l<.088&&l>1e-4)push(i,mid.copy(X_[i][a]).lerp(X_[i][b],.5),n.clone().multiplyScalar((.088-l)/l))}if(a==2){const l=near(X_[i][a],X_[i][b],P[ix.spine1],P[ix.chest],n);if(l<.112&&l>1e-4)push(i,mid.copy(X_[i][a]).lerp(X_[i][b],.5),n.clone().multiplyScalar((.112-l)/l))}}}
   for(let i=0;i<4;i++)want[i].subVectors(X_[i][3],P[leg[i][3]])}
  for(let i=0;i<4;i++){want[i].multiplyScalar(sm(w*1.5));if(want[i].length()>.24)want[i].setLength(.24);J[i].lerp(want[i],1-exp(-dt*mix(34,15,sm((tight[i%2]-.035)/.05))));if(J[i].lengthSq()<1e-8)continue;const L=leg[i],A=P[L[0]],v=new V().subVectors(P[L[3]],A),z=new Qt().setFromUnitVectors(v.clone().normalize(),v.addScaledVector(J[i],1-(rl?rl.p[i]:0)).normalize());for(let q=0;q<5;q++){Q[L[q]].premultiply(z);if(q)P[L[q]].sub(A).applyQuaternion(z).add(A)}}}
 // muscles have a top speed: while he sits, lies, rolls or gets up no joint of a leg may whip round
 muscle(dt){const{P,Q,par,leg}=this,rl=this.tr.find(t=>t.rl)?.rl,J=this.mj||(this.mj=leg.map(()=>null)),on=(this.mt=this.aw>.01?.4:max(0,(this.mt||0)-dt))>0,w=this.rw||0,rate=(this.aw>.01?1:1+(.4-this.mt)*6)*mix(this.MR?.[0]??600,this.MR?.[1]??380,sm(w*2))*dt/57.3,kk=1-exp(-dt*mix(mix(140,46,sm(min(1,this.aw*5))),16,sm(w*2)));
  for(let i=0;i<4;i++){const L=leg[i],pa=par[L[0]],rel=[],off=[];for(let k=0;k<5;k++){const b=L[k],p=k?L[k-1]:pa;rel.push(Q[p].clone().invert().multiply(Q[b]));off.push(k?P[b].clone().sub(P[p]).applyQuaternion(_q.copy(Q[p]).invert()):null)}
   if(!on||!J[i]){J[i]=rel;continue}
   for(let k=0;k<5;k++){const a=2*Math.acos(min(1,abs(J[i][k].dot(rel[k])))),pl=rl?rl.p[i]:0,st=min(a*kk,rate*(1+.6*min(1,pl*3)));J[i][k].slerp(rel[k],a>1e-4?st/a:1);const b=L[k],p=k?L[k-1]:pa;Q[b].copy(Q[p]).multiply(J[i][k]);if(k)P[b].copy(off[k]).applyQuaternion(Q[p]).add(P[p])}}}
 round(i,e,f,w){const A=this.P[this.leg[i][0]],a=e.sub(A),b=_c.copy(f).sub(A),la=a.length(),lb=b.length(),l=mix(la,lb,w);a.divideScalar(la||1);b.divideScalar(lb||1);_q.setFromUnitVectors(a,b);_q3.identity().slerp(_q,w);a.applyQuaternion(_q3).multiplyScalar(max(l,this.minR||.15)).add(A)}
 // resting on his bottom the back paws tuck in close under the hips: keep the knees pointing forward and up, a little out, never folded under him
 knee(i,L,t,dt){const w0=max(this.lowW||0,this.rw||0),kp=this.kp||(this.kp=[]),mm=kp[i]||(kp[i]={v:new V(),m:0});mm.m=w0>.001?1:mm.m-dt*2.5;if(mm.m<=0){mm.m=0;mm.v.set(0,0,0);return}const{P,Q}=this;{const c=P[L[2]],v=new V().subVectors(P[L[4]],c).normalize(),z=new Qt().setFromUnitVectors(v,new V((i?-1:1)*.06,-.22,1).normalize()),z1=new Qt().slerp(z,(this.lowW||0)*(1-sm((this.nw||0)*3)));for(const b of[L[2],L[3],L[4]]){Q[b].premultiply(z1);if(b!=L[2])P[b].sub(c).applyQuaternion(z1).add(c)}}
  const A=P[L[0]],B=P[L[1]],C=P[L[2]],o=new V().subVectors(C,A).normalize(),dir=new V().copy(C).add(t).sub(P[L[4]]).sub(A).normalize(),q=new Qt().setFromUnitVectors(o,dir),
   pr=new V().subVectors(B,A),flat=(v,n)=>v.addScaledVector(n,-v.dot(n));flat(pr,o);const c=i?-1:1,rot=pr.clone().applyQuaternion(q).normalize(),nat=flat(new V().subVectors(B,A),dir).normalize(),K=this.KN,pit=this.pitW,
   own=flat(new V(c*mix(K.lie[0],K.sit[0],pit)+(this.hipA||0)*.5,mix(K.lie[1],K.sit[1],pit),1),dir).normalize();
  const want=rot.lerp(nat,sm(w0*2.5)).lerp(own,(this.lowW||0)*(1-sm((this.nw||0)*3)));flat(want,dir).normalize();if(mm.v.lengthSq()<.1)mm.v.copy(want);else mm.v.lerp(want,1-exp(-dt*13)).normalize();want.lerp(mm.v,sm(mm.m));flat(want,dir);if(want.length()<.05||pr.length()<.002)return;
  want.applyQuaternion(q.invert()).normalize();pr.normalize();const g=Math.atan2(_v.crossVectors(pr,want).dot(o),pr.dot(want)),z=new Qt().setFromAxisAngle(o,g);Q[L[0]].premultiply(z);Q[L[1]].premultiply(z);B.sub(A).applyQuaternion(z).add(A)}
 apply(){const{P,Q,par,B}=this;for(let b=0;b<this.n;b++){const p=par[b];if(p<0)this.lp[b].copy(P[b]);else this.lp[b].copy(P[b]).sub(P[p]).applyQuaternion(_q.copy(Q[p]).invert())}super.apply()}
}
const _c=new V(),_v=new V(),_v2=new V(),_v3=new V(),_H=new V(),_q=new Qt(),_q3=new Qt(),_ql=new Qt(),_e=new T.Euler();
// spots something, bolts over, freezes on it, then tears back and bows
// the same pose, other way round
const PAIR=BN.map((n,b)=>{const m=n.endsWith('.L')?n.slice(0,-1)+'R':n.endsWith('.R')?n.slice(0,-1)+'L':n;return BN.indexOf(m)}),_f=new Float32Array(NQ+NP+4);
function flip(o){for(let i=0;i<_f.length;i++)_f[i]=o[i];for(let b=0;b<NB;b++){const p=PAIR[b]*4,q=b*4;o[q]=_f[p];o[q+1]=-_f[p+1];o[q+2]=-_f[p+2];o[q+3]=_f[p+3]}
 for(let j=0;j<7;j++){const k=NQ+(j<3?[0,2,1][j]:3+(j-3+2)%4)*3,q=NQ+j*3;o[q]=-_f[k];o[q+1]=_f[k+1];o[q+2]=_f[k+2]}for(let i=0;i<4;i++)o[NQ+NP+i]=_f[NQ+NP+(i+2)%4]}
export class Spot{constructor(d,f){this.d=d;this.f=f;this.p=-1}
 go(x,z,home,flee){Object.assign(this,{x,z,home,flee,p:0,t:0,hold:1.3+R()*.7});const d=this.d,L=hypot(x-d.x,z-d.z)||1,k=max(.35,1-.95/L);this.ax=d.x+(x-d.x)*k;this.az=d.z+(z-d.z)*k}
 stop(){this.p=-1;this.f.burst=0;this.d.zest=0;this.d.freeze=0}
 get busy(){return this.p>=0}
 update(dt){const{d,f}=this;if(this.p<0)return false;this.t+=dt;const to=(p)=>{this.p=p;this.t=0};
  if(this.p==0){f.burst=1;d.zest=1;f.update(this.ax,this.az,dt);if(this.t>.4&&!f.go)to(1)}
  else if(this.p==1){d.vt=0;d.omt=0;if(!d.freeze){d.fzP=R()<.5?1:3;d.freeze=1}const a=Math.atan2(this.x-d.x,this.z-d.z)-d.yaw;d.lookT=clamp((a+PI*3)%(2*PI)-PI,-.9,.9);d.lookPT=.12;if(this.t>this.hold){d.freeze=0;this.flee&&this.flee();to(2)}}
  else if(this.p==2){f.burst=1;d.zest=1;f.update(this.home[0],this.home[1],dt);if(this.t>.6&&!f.go)to(3)}
  else if(this.p==3){d.vt=0;d.omt=0;d.lookT=d.lookPT=0;f.burst=0;d.zest=0;if(this.t>.15&&d.v<.05){d.act_('bow');to(4)}}
  else{d.vt=0;d.omt=0;if(d.up&&this.t>.5)this.stop()}return this.p>=0}}
