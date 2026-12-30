// a painter: everything is brush strokes, laid down from far to near
let W=3200;const H=2000,Q=new URLSearchParams(location.search),FREE=Q.has('seeds'); // ?seeds paints this window's own far tree and bushes and shows their seeds
const {sin,cos,PI,max,min,abs,hypot,exp,sqrt,floor,pow,atan2}=Math,TAU=PI*2;
let sd=(+Q.get('seed')||7)*7919+11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R(),ga=()=>(R()+R()+R()+R()-2)*.9;
const cl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hs=(x,y)=>{let n=(x*374761393+y*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const v2=(x,y)=>{const i=floor(x),j=floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return(hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b};
export const fb=(x,y,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*v2(x,y);t+=a;a*=.5;x=x*2.03+17.3;y=y*2.01+9.1}return s/t};
const C=h=>typeof h=='string'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255):h,cm=(a,b,t)=>{a=C(a);b=C(b);t=cl(t);return[0,1,2].map(i=>a[i]+(b[i]-a[i])*t)},ramp=(P,t)=>{t=cl(t)*(P.length-1);const i=min(P.length-2,floor(t));return cm(P[i],P[i+1],t-i)};
// small shifts in warmth and value, so no two strokes match
const jit=(c,v=.04,h=.03)=>{c=C(c);v*=.75;h*=.9;const a=(R()-.5)*2*v,b=(R()-.5)*2*h;return[c[0]+a+b,c[1]+a+b*.15,c[2]+a-b*1.1]};
// ---- strokes: 0 flat bristle, 1 dab, 2 blade, 3 soft cloud of colour, 4 petal/leaf
const D=[];const S=(t,x,y,l,w,an,c,c2,al=1,cu=0)=>{c=C(c);c2=C(c2||c);D.push(x,y,l/2,max(w,1.2)/2,an,cu,t,R()*100,c[0],c[1],c[2],al,c2[0],c2[1],c2[2],0,O.x,O.d,O.m==1?max(0,(O.by-y)/O.k):O.h,O.m)};let O={x:0,d:1e3,by:0,k:1,h:0,m:0};
const two=(t,x,y,l,w,an,c,al=1,cu=0,v=.035,h=.03)=>S(t,x,y,l,w,an,jit(c,v,h),jit(c,v,h),al,cu);
const SC={},IMG={};
function world(s){const F=s.F||2500,hy=s.hy*H,cy=s.h(0,0)+s.cam;s.pr=(x,y,d)=>[W/2+F*x/d,hy-F*(y-cy)/d,F/d];s.hyp=hy;s.gy=(x,d)=>s.pr(x,s.h(x,d),d);s.hz=(c,d)=>cm(c,s.air,s.airk*(1-exp(-pow(d/s.airl,1.1))));
 // sun and shade on the ground: broad cloud shadows, slopes, and the shade of each tree
 s.lt=(x,d)=>{const e=.4*max(1,d*.05),sx=(s.h(x+e,d)-s.h(x-e,d))/(2*e),sd=(s.h(x,d+e)-s.h(x,d-e))/(2*e);let l=.60+(fb(x*.05+s.sd,d*.09+3,3)-.5)*(s.band??1.3)+(fb(x*.35,d*.5+8,2)-.5)*.35-sx*s.sun*(s.slope||1.1)+sd*(s.back||0);for(const t of s.trees){const len=t.H*s.shl,ax=t.x-s.sun*len*.5,ad=t.d-(s.shd||.15)*len,q=hypot((x-ax)/(len*.62),(d-ad)/(t.H*.30+.2*len*(s.shd||.15)))+(fb(x*.9,d*.9,2)-.5)*.6;l-=.62*(1-sm(.75,1.1,q))}l=s.lx?s.lx(x,d,l):l;if(s.dog){const q=hypot((x-s.dog.x+s.sun*.22)/.62,(d-s.dog.d+.16)/.42)+(fb(x*4,d*4,2)-.5)*.3;l=mix(l,min(l,.10),.85*(1-sm(.55,1.15,q)))}return l}}
// ---- sky
export const SEG=[0,0];
function sky(s){const sk=s.sky,cy=s.clouds;const at=(x,y)=>{const u=cl(y/s.hyp)+.10*(fb(x*.0016,y*.0032,3)-.5);return ramp(sk,u)};
 for(let k=0;k<3;k++){const L=[420,240,130][k],n=[900,2200,3600][k];for(let i=0;i<n;i++){const x=rr(-100,W+100),y=rr(-80,s.hyp+120),a=(fb(x*.0011+5,y*.0018,2)-.5)*2.4+(s.skya||0);two(0,x,y,L*rr(.6,1.2),L*rr(.20,.36),a,at(x,y),[.9,.6,.38][k],ga()*.15,.012,.012)}}
 if(s.veil)for(let k=0;k<4;k++){const L=[300,200,120,66][k];for(let i=0;i<[1100,2600,5200,6000][k];i++){const x=rr(-100,W+100),y=rr(-60,s.hyp+40),q=s.veil(x,y);if(q[0]<.06+R()*.12)continue;const a=(fb(x*.0012+9,y*.0022,2)-.5)*2.2-.25;two(R()<.55?0:1,x,y,L*rr(.6,1.2),L*rr(.25,.45),a,q[1],cl(q[0])*[.55,.5,.45,.5][k],ga()*.2,.018,.018)}}
 SEG[0]=D.length/20;for(const c of cy||[])cumulus(c,s);{const k=sd;sd=4242;for(const c of s.more||[])cumulus(c,s);sd=k}SEG[1]=D.length/20}
// cumulus: puffs with a lit and a shaded side, painted in ever smaller dabs that follow each puff's curve
function cumulus(c,s){const P=[];const n=c.n||26;for(let i=0;i<n;i++){const u=(i+.5)/n*2-1+ga()*.1,top=pow(max(0,1-u*u),.55)*(c.pf?c.pf(u):.75+.35*sin(u*4+(c.ph||0))),v=pow(R(),.6)*top,r=c.h*(.16+.16*R())*(.55+.6*top);P.push([c.x+u*c.w/2,c.y-max(r*.45,v*c.h-r*.5),r,(1-v)+R()*.4])}
 P.sort((a,b)=>a[3]-b[3]);const L=c.l,dx=c.sx??s.sun,PAL=c.pal||s.cpal;
 for(let k=0;k<4;k++)for(const[px,py,r]of P){const sz=r*[1.2,.74,.50,.34][k],m=[9,20,26,16][k];for(let i=0;i<m;i++){const a=R()*TAU,q=sqrt(R())*[.72,.92,1.0,1.03][k],x=px+cos(a)*r*q*1.12,y=py+sin(a)*r*q;let l=.52+q*(cos(a)*dx*.34-sin(a)*.46)+(c.y-y)/c.h*.34-.10+(fb(x*.0042,y*.0055,3)-.5)*.34;const bt=sm(c.y+r*.2,c.y-r*.5,y);if(y>c.y+10)continue;if(k==3&&q<.6)continue;two(k<2?1:R()<.5?1:0,x,y,sz*rr(.7,1.3),sz*rr(.45,.75),a+PI/2+ga()*.5,cm(ramp(PAL,l),s.cair||PAL[1],(1-bt)*.6),[.55,.55,.5,.45][k]*(c.al||1)*mix(.35,1,bt),.18,.014,.012)}}}
// soft clumps for distant woods
function wood(w,s){const n=w.n||30;for(let i=0;i<n;i++){const x=mix(w.x0,w.x1,(i+R())/n),d=w.d+ga()*(w.dd||2),[px,py,k]=s.gy(x,d),h=w.H*rr(.55,1.2)*k,pal=w.pal||s.leaf;for(let p=0;p<3;p++)for(let j=0;j<[9,14,12][p];j++){const u=ga()*.9,v=R(),sz=max(4,h*[.50,.32,.18][p]*rr(.7,1.2)),l=[.08,.26,.48][p]+u*s.sun*.22+v*.16+(R()-.5)*.2;two(1,px+u*h*(w.r||.62)*sqrt(1-v*.75),py-h*(.04+v*.86),sz,sz*rr(.55,.85),rr(-.6,.6)-(w.up?1.2:0),s.hz(ramp(pal,l),d),[.9,.75,.7][p],0,.025,.02)}}}

const K={sz:1,...({acrylic:{sz:1},gouache:{sz:1.35},water:{sz:1.25},pastel:{sz:1.05}})[Q.get('m')||'acrylic']};let DT=0;const FINE=.62; // how fine the brush is in the grass
// the hand: neighbouring marks follow one another, they do not scatter
const hand=(x,y,q=1)=>(fb(x*.0026*q+7,y*.0034*q+2,2)-.5)*2;
function limb(x,y,x2,y2,w,w2,s,air){const l=hypot(x2-x,y2-y),a=atan2(y2-y,x2-x),n=max(1,Math.round(l/max(7,w*.9)));const at=t=>[mix(x,x2,t),mix(y,y2,t),mix(w,w2,t)];
 for(let i=0;i<=n;i++){const[px,py,ww]=at(i/n);two(1,px,py,max(ww*1.55,l/n*1.6),ww*.94,a+ga()*.04,air(cm(s.bark[0],s.bark[1],.42)),1,ga()*.08,.012,.012)}
 if(w<8)return;for(let i=0;i<n*8+4;i++){const[px,py,ww]=at(rr(-.05,1.05)),u=rr(-.44,.44),lit=.40+u*s.sun*1.25+(fb(px*.012,py*.006,2)-.5)*.8;two(1,px-sin(a)*u*ww*.86,py+cos(a)*u*ww*.86,ww*rr(.9,2.1),ww*rr(.13,.26),a+ga()*.10,air(ramp(s.bark,lit)),.72,ga()*.2,.02,.02)}}
function tree(t,s){O={x:t.x,d:t.d,by:0,k:1,h:0,m:0};const[bx,by,k]=s.gy(t.x,t.d),Hh=t.H*k,air=c=>s.hz(c,t.d),br=[],tips=[],pal=(t.pal||s.leaf).map(C);
 const grow=(x,y,a,l,w,dp,z)=>{const c=ga()*.42,m=x+cos(a+c*.5)*l*.52,o=y+sin(a+c*.5)*l*.52,a2=a-c*.6+ga()*.14,x2=m+cos(a2)*l*.52,y2=o+sin(a2)*l*.52,w2=w*.80;br.push([x,y,m,o,w,(w+w2)/2]);br.push([m,o,x2,y2,(w+w2)/2,w2]);if(dp>=5){tips.push([x2,y2,z,ga()*.24]);return}if(dp>1)tips.push([m,o,z,ga()*.24]);const n=dp==0?(t.stems||3):R()<.3?3:2;for(let i=0;i<n;i++){const sp=(i-(n-1)/2)*rr(.55,.95)*(dp==0?1.05:1)+ga()*.32;grow(x2-cos(a2)*w2*.3,y2-sin(a2)*w2*.3,a2+sp+(-PI/2-a2)*.16,l*(dp==0?rr(.78,1.02):rr(.62,.86)),w2*(n>2?rr(.50,.66):rr(.60,.76)),dp+1,z+ga()*.5)}};
 const tw=Hh*(t.tw||.085);if(t.grown){
  // limbs leave the trunk along its own direction and bend away slowly, each from its own height
  const arm=(x,y,a,a2,l,w,dp,z)=>{const N=dp<2?7:5,pt=[[x,y,a,w]],wb=ga()*.16,w1=w*(dp?.56:.74);for(let i=1;i<=N;i++){const v=i/N,q=mix(a,a2,v*v*(3-2*v))+wb*sin(v*5.2)+ga()*.035,p=pt[i-1],ww=mix(w,w1,pow(v,.8));pt.push([p[0]+cos(q)*l/N,p[1]+sin(q)*l/N,q,ww])}for(let i=0;i<N;i++){const p=pt[i],q=pt[i+1];br.push([p[0],p[1],q[0]+cos(q[2])*l/N*.12,q[1]+sin(q[2])*l/N*.12,p[3],q[3]])}
   const e=pt[N];if(dp>=4){tips.push([e[0],e[1],z,ga()*.24]);return}if(dp>1)tips.push([pt[N>>1][0],pt[N>>1][1],z,ga()*.24]);
   const go=(i,side,k,wk)=>{const p=pt[i];arm(p[0],p[1],p[2]+side*.16,p[2]+side*rr(.55,.98)+(-PI/2-p[2])*.22,l*k,p[3]*wk,dp+1,z+ga()*.5)};
   if(dp==0){go(N-2,-1,rr(1.0,1.1),.74);go(N-1,1,rr(1.05,1.18),.78);const p=e;arm(p[0],p[1],p[2],p[2]+rr(-.05,.22),l*.92,p[3]*.80,1,z);return}
   const sd0=R()<.5?-1:1;go(N,sd0,rr(.70,.86),.92);go(N,-sd0,rr(.62,.80),.80);go(max(2,N-2-(R()*2|0)),-sd0,rr(.50,.70),.62)};
  arm(bx,by-Hh*.01,-PI/2+(t.lean||0)*1.6,-PI/2-(t.lean||0)*.8,Hh*(t.tr||.25),tw,0,0)}
 else grow(bx,by-Hh*.01,-PI/2+(t.lean||0),Hh*(t.tr||.25),tw,0,0);
 for(let i=tips.length;i--;)if(tips[i][1]>by-Hh*(t.lo||.38))tips.splice(i,1);
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of tips){x0=min(x0,p[0]);x1=max(x1,p[0]);y0=min(y0,p[1]);y1=max(y1,p[1])}const cx=(x0+x1)/2,wd=(x1-x0)/2+1,ht=y1-y0+1,cr=Hh*(t.cl||.10),ls=max(6,Hh*(t.ls||.021))*K.sz,den=t.den||1;
 const lv=(p,n,sz,lo,q0,al)=>{O={x:t.x+(p[0]-bx)/k,d:t.d,by:0,k:1,h:(by-p[1])/k,m:2};for(let i=0;i<n;i++){const a=R()*TAU,q=pow(R(),.5)*q0,x=p[0]+cos(a)*q*cr*1.25,y=p[1]+sin(a)*q*cr*.85,l=lo+(p[3]||0)+((x-cx)/wd*s.sun*.24)+(y1-y)/ht*.24-.13+(cos(a)*s.sun*.10-sin(a)*.17)*q+(fb(x/cr*.8,y/cr*.8,2)-.5)*.6,z=sz*rr(.55,1.4);let c=ramp(pal,l);c=cm(c,fb(x/cr*.3+9,y/cr*.3,2)>.5?s.warm:s.cool,.14);two(1,x,y,z,z*rr(.5,.85),hand(x,y,2)*1.1+ga()*.5+.5,air(c),al,ga()*.3,.03,.03)}};
 tips.sort((a,b)=>a[2]-b[2]);for(const p of tips)lv(p,5*den,ls*3.3,.08,.7,.8);for(const p of tips)lv(p,8*den,ls*2.4,.19,.85,.95);
 O={x:t.x,d:t.d,by:0,k:1,h:0,m:0};for(const b of br)limb(b[0],b[1],b[2],b[3],b[4],b[5],s,air);
 // the foot of the trunk spreads and sinks into the grass
 for(let i=0;i<22;i++){const u=rr(-1,1),L=tw*rr(.9,1.5);two(1,bx+u*tw*.42,by-tw*(.55-.36*abs(u)),L,tw*rr(.16,.28),-PI/2-u*.42,air(ramp(s.bark,.36+u*s.sun*.30+R()*.16)),.85)}
 for(const p of tips)if(R()<.74)lv([p[0]+s.sun*cr*.12,p[1]-cr*.12,0,p[3]],7*den,ls*1.8,.37,.95,.95);for(const p of tips)if(R()<.45)lv([p[0]+s.sun*cr*.3,p[1]-cr*.34,0,p[3]],8*den,ls*1.1,.62,.8,.95);for(const p of tips)if(R()<.5)lv(p,3*den,ls*.7,.40,1.2,.9)}
// ---- flowers: a few loaded touches, never the same twice
const TINT={white:['#a9a6c4','#ddd8dc','#fffaf0'],pink:['#a65b86','#dd86a0','#f8c0c6'],coral:['#a53d38','#de6148','#f79a72'],gold:['#b8741c','#e8a92c','#fbdc6e'],lilac:['#5d4f94','#8f7dc2','#c6b5e4'],rose:['#8d3f77','#c2699f','#eba9c8']};
export const HEADS=[];
function touch(f,s){const[x,y,k]=s.gy(f.x,f.d),l=cl(s.lt(f.x,f.d)*.6+.42),r0=f.r*k*sqrt(K.sz),r=r0<26?r0:26+(r0-26)*.38,h=(f.h||.4)*(1-.26*(s.low?s.low(f.x,f.d):0))*k*rr(.6,1.2),lx=ga()*h*.30,X=x+lx,Y=y-h,T=TINT[f.t],c=v=>s.hz(ramp(T,cl(v)),f.d);if(X<-80||X>W+80)return;if(f.d<13&&r0>6&&f.k!='spike')HEADS.push([f.x+lx/k,-f.d,h/k,f.t]);O={x:f.x,d:f.d,by:y,k,h:0,m:1};
 if(r>7){const n=3;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1.15)/n,b=q=>[mix(x,X,q)+sin(q*2.4)*lx*.3,mix(y,Y,q)],p=b(t0),q=b(min(1,t1));two(1,(p[0]+q[0])/2,(p[1]+q[1])/2,hypot(q[0]-p[0],q[1]-p[1])*1.15,max(2.4,r*rr(.10,.20)),atan2(q[1]-p[1],q[0]-p[0]),cm(ramp(s.grass,.12+R()*.2),s.stem,.5),.85)}for(let i=0;i<(R()*4|0);i++){const v=rr(.15,.8),e=R()<.5?-1:1;two(1,mix(x,X,v)+e*r*.45,mix(y,Y,v),r*rr(.6,1.1),r*rr(.2,.36),e*-.6+ga()*.4,ramp(s.grass,l*.5+R()*.35),.85)}}
 if(f.k=='spike'){const H1=r*rr(4,7),n=8+R()*7|0,le=ga()*.25;for(let i=0;i<n;i++){const v=i/n;two(1,X+le*H1*v+ga()*r*.45*(1-v*.7),Y+r-H1*v,r*rr(.55,1)*(1-v*.45),r*rr(.34,.6)*(1-v*.4),rr(-.9,.9),c(l-.25+v*.3+R()*.4),.92)}return}
 if(r<9){for(let i=0;i<2+R()*2;i++)two(1,X+ga()*r*.7,Y+ga()*r*.4,r*rr(.9,1.6),r*rr(.6,.95),ga(),c(l+rr(-.3,.3)),.92);return}
 if(f.k=='daisy'){const n=5+R()*4|0,ph=R()*TAU,sq=rr(.40,.95),tl=ga()*.6,gap=R()*TAU;for(let i=0;i<n;i++){const a=ph+(i+ga()*.35)/n*TAU,ex=cos(a),ey=sin(a)*sq,A=atan2(ey,ex)+tl,L=r*hypot(ex,ey)*rr(.7,1.25);if(cos(a-gap)>.8&&R()<.5)continue;two(1,X+cos(A)*L*.6,Y+sin(A)*L*.6,max(r*.5,L*1.0),r*rr(.34,.58),A+ga()*.15,c(l+.12-ey*.22+ex*s.sun*.18+ga()*.12),.96)}two(1,X+ga()*r*.1,Y+r*.06,r*.56,r*.44,ga()*.5,s.hz('#c07a1e',f.d),.95);two(1,X+r*.05*s.sun,Y-r*.03,r*.38,r*.28,ga()*.5,s.hz('#f0b437',f.d),.9);return}
 const n=4+R()*4|0;for(let i=0;i<n;i++){const u=ga(),v=ga();two(1,X+u*r*.75,Y+v*r*.5,r*rr(.7,1.25),r*rr(.5,.8),hand(X,Y,8)*2+ga()*.8,c(l-.15-v*.3+u*s.sun*.2+(i/n)*.25),.95)}}
// ---- the field
function field(s){HEADS.length=0;const ev=[];for(let d=s.far;d>s.near;d*=1-.034)ev.push([d,0]);for(const t of s.trees)ev.push([t.d,1,t]);for(const w of s.woods||[])ev.push([w.d,2,w]);
 for(const a of s.flowers)for(let i=0;i<a.n;i++){const d=pow(R(),a.pw)*(a.d1-a.d0)+a.d0,hw=d*W/2/2500*1.08,x=rr(-hw,hw);if(fb(x*a.q+a.o,d*a.q*1.2+a.o*1.7,3)+(R()-.5)*.14+(a.b?a.b(x,d):0)<a.m)continue;const g=s.dog;if(d<g.d&&d>g.d*.55&&abs(x/d-g.x/g.d)<.13)continue;ev.push([d,3,{...a,x,d,r:a.r*rr(.6,1.35)}])}
 ev.push([s.dog.d,4]);ev.sort((a,b)=>b[0]-a[0]);
 // trees and woods with their own seed look the same on every screen shape; the rest of the field shares one random sequence
 for(const[d,ty,o]of ev){if((ty==1||ty==2)&&FREE)(window.__seeds=window.__seeds||[]).push(sd);if(ty==1){if(o.soft){const k=D.length;tree(o,s);D.length=k;const q=sd;sd=o.soft;tree({...o,grown:1},s);sd=q}else if(o.seed&&!FREE){const q=sd;sd=o.seed;tree(o,s);sd=q}else tree(o,s);continue}if(ty==2){O={x:0,d,by:0,k:1,h:0,m:0};if(o.seed&&!FREE){const q=sd;sd=o.seed;wood(o,s);sd=q}else wood(o,s);continue}if(ty==3){touch(o,s);continue}if(ty==4)continue;
  const k=2500/d,hw=W/2/k*1.06,L=max(24,min(170,.46*k))*K.sz*FINE,gap=L*.34/k,n=Math.ceil(hw*2/gap);
  const col=(x,q)=>{const l=s.lt(x,d)+q,u=fb(x*.30+31,d*.36+4,3);let c=ramp(s.grass,l);c=cm(c,s.warm,cl((u-.50)*3.4)*.5*cl(l+.2));c=cm(c,s.cool,cl((.46-u)*3.4)*.42);c=cm(c,s.earth,cl((fb(x*.7+3,d*.8+50,2)-.56)*4)*.45*cl(.8-l));return s.hz(c,d)};
  for(let i=0;i<n;i++){const x=-hw+(i+R())*gap,[px,py]=s.gy(x,d*rr(.98,1.02));if(py>H+200)continue;O={x,d,by:0,k:1,h:0,m:3};const sl=atan2(-(s.h(x+.5,d)-s.h(x-.5,d)),1);two(1,px,py,L*rr(.6,1.5),L*rr(.30,.62),sl+hand(px,py)*.9+ga()*.25,col(x,(R()-.5)*.16),.9,ga()*.25,.02,.02)}
  const nr=d<s.dog.d&&d>s.dog.d*.66,th=s.tuft*k;if(th<8)continue;const tn=Math.ceil(hw*2*k/max(8,th*.26*FINE));for(let i=0;i<tn;i++){const x=-hw+(i+R())*hw*2/tn,cn=fb(x*.62+3,d*.8+6,3);if(cn+(R()-.5)*.2<.46)continue;const[px,py]=s.gy(x,d);if(py>H+th*1.4)continue;O={x,d,by:py,k,h:0,m:1};const cut=0&&abs(x/d-s.dog.x/s.dog.d)<.12?.45:1,l=cut*th*rr(.4,1.15)*(.55+cn*.9),a=-PI/2+hand(px,py,1.6)*.75+ga()*.22,q=(cn-.52)*1.5+(R()-.5)*.30,c=col(x,q);const m=1+(R()*2.4|0);for(let j=0;j<m;j++)two(1,px+cos(a)*l*(.3+j*.38)+ga()*l*.06,py+sin(a)*l*(.3+j*.38),l*rr(.55,.85),max(4,l*rr(.11,.25)*(1-j*.2)*FINE),a+ga()*.16+j*.12,cm(c,s.grass[5],j*.07),.92,ga()*.3,.03,.03)}}}
// ---- the dog, by the same hand: big touches first, small ones only for his face
function dog(s){const g=s.dog,I=IMG[g.img],[x,y,k]=s.gy(g.x,g.d),z=k*(g.k||1)/1200,W0=I.width,H0=I.height,A=I.data,foot=H0*.812,px=(i,j)=>{i=cl(i|0,0,W0-1);j=cl(j|0,0,H0-1);const o=(j*W0+i)*4;return[A[o]/255,A[o+1]/255,A[o+2]/255,A[o+3]/255]},lu=p=>p[0]*.3+p[1]*.59+p[2]*.11;
 let x0=1e9,x1=0,y0=1e9,y1=0;for(let j=0;j<H0;j+=6)for(let i=0;i<W0;i+=6)if(px(i,j)[3]>.6){x0=min(x0,i);x1=max(x1,i);y0=min(y0,j);y1=max(y1,j)}
 const put=(i,j)=>[x+(i-W0/2)*z,y+(j-foot)*z],bw=x1-x0,bh=y1-y0,fx=x1-bw*.24,fy=y0+bh*.40,air=c=>s.hz(c,g.d*.6);
 for(let q=0;q<4;q++){const st=[42,25,14,7.5][q]*(q<3?mix(1,K.sz,.6):1);for(let j=y0-st;j<y1+st;j+=st)for(let i=x0-st;i<x1+st;i+=st){const a=i+(R()-.5)*st*1.1,b=j+(R()-.5)*st*1.1,p=px(a,b);if(p[3]<.6)continue;const v=lu(p),face=a>fx&&b<fy,e=st*.7,gx=lu(px(a+e,b))-lu(px(a-e,b)),gy=lu(px(a,b+e))-lu(px(a,b-e)),m=hypot(gx,gy),mark=v<.27||(p[0]>p[1]*1.75&&p[2]>p[1]*.75),near=[[1,0],[-1,0],[0,1],[0,-1]].some(o=>px(a+o[0]*st*.8,b+o[1]*st*.8)[3]<.5);
  if(near&&q<1)continue;if(q==1&&[[1,0],[-1,0],[0,1],[0,-1]].some(o=>px(a+o[0]*st*.45,b+o[1]*st*.45)[3]<.5))continue;if(q==3&&!(face&&(mark||m>.05)))continue;if(q==2&&!face&&!near&&R()<.35)continue;if(q==2&&near&&R()<.25)continue;if(q<2&&mark)continue;
  const bn=(b-y0)/bh,an=(a-x0)/bw;let t=(v-.66)*2.6+.40+(.45-bn)*.52+(an-.5)*s.sun*.20+(fb(a*.012,b*.012,2)-.5)*.42,c=mark?[p[0],p[1],p[2]]:ramp(s.coat,t);if(face&&!mark)c=cm(c,[p[0]*1.06,p[1]*1.02,p[2]*.98],.62);DT=face?(q>1?1:.7):.4;
  const wv=hand(a*2.2,b*2.2)*.8,dir=m>.05?atan2(gy,gx)+PI/2:(an<.16?-1.05:bn>.62?1.35:.32)+wv,[X,Y]=put(a,b),l=st*z*(q==3?1.8:near?1.9:2.5);two(1,X,Y,l*rr(.75,1.3),l*rr(.36,.58),dir,air(c),.95,ga()*.25,mark?.004:.022,mark?.003:.02)}}DT=0;
 for(let i=0;i<70;i++){const u=ga()*.42,l=k*rr(.05,.13),a=-PI/2+hand(x+u*k,y,2)+ga()*.3;two(1,x+u*k+cos(a)*l*.4,y+k*rr(.01,.07)+sin(a)*l*.4,l,l*rr(.16,.28),a,ramp(s.grass,cl(s.lt(g.x+u,g.d)+rr(-.1,.3))),.92,ga()*.3)}}

const NO=`float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}uniform sampler2D nt;float n(vec2 x){return textureLod(nt,x/64.,0.).r;}float fb(vec2 p){return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*8.7)*.08;}
// the surface under the paint, the same everywhere in the picture
float tooth(vec2 p){return n(p*.31)*.38+n(p*.62+9.)*.34+n(p*vec2(.12,.16)+4.)*.28;}`;

export{NO,sm,cl};
export function paint(s,w){W=w;D.length=0;world(s);O={x:0,d:1e3,by:0,k:1,h:0,m:0};for(let i=0;i<700;i++){const yy=rr(0,H);two(1,rr(0,W),yy,620,300,rr(-.6,.6),yy>H*.62?s.grass[1]:s.wash,1)}sky(s);field(s);return new Float32Array(D)}
export const VS=`precision highp float;precision highp int;uniform vec2 wh;uniform float ps;in vec3 position;in vec4 a,b,c,e,w;out vec2 q;flat out vec4 B,A,E;flat out vec2 Z;flat out float G0;`;
export const FS=`precision highp float;in vec2 q;flat in vec4 B,A,E;flat in vec2 Z;flat in float G0;layout(location=0)out vec4 o;layout(location=1)out vec4 g;uniform float ps,dry;${NO}void main(){float s=B.w;vec2 P=q*Z,sd=vec2(s*13.7,s*5.3);float w1=n(P/max(9.,Z.y*.85)+sd)-.5,w2=n(P/max(4.,Z.y*.30)+sd*1.7)-.5,u=q.x,v=q.y-B.y*Z.x/Z.y*(u*u-.35);u+=w1*.35;float tp=1.-.28*smoothstep(-.2,1.,u*(fract(s*3.1)>.5?1.:-1.));float r=pow(pow(abs(u),2.6)+pow(abs(v)/tp,2.3),.41)+w1*.55+w2*.30,aa=1.4/(Z.y*ps)+.03+.16*fract(s*7.7)*step(.6,fract(s*2.3)),al=1.-smoothstep(.86-aa,.88+aa,r);if(al<.004)discard;
if(dry>.01){float t=tooth(gl_FragCoord.xy/ps),pr=1.-smoothstep(.15,1.0,abs(r))*.8-.25*fract(s*4.3);al*=mix(1.,smoothstep(.28,.48,t+pr*.45),dry);}
vec3 c=mix(A.rgb,E.rgb,smoothstep(.2,.8,.5+w1*1.1+v*.30));c*=1.+w2*.05;float hh=.30+.40*fract(s*9.1)+.30*smoothstep(.45,.85,r)*smoothstep(1.,.8,r)+w2*.45;al*=A.a;o=vec4(clamp(c,0.,1.),1.)*al;g=vec4(hh,E.a,G0,1.)*al;}`;
if(Q.has('seeds'))addEventListener('load',()=>setTimeout(()=>{const e=document.createElement('pre');e.textContent='seeds '+(window.__seeds||[]).join(' ');e.style.cssText='position:fixed;z-index:9;left:50%;bottom:24px;transform:translateX(-50%);background:#fffaf0;color:#222;padding:10px 14px;border-radius:6px;font:600 14px monospace;user-select:all';document.body.append(e)},2500));
