// Butterflies. Now and then one lifts out of a flower, wanders the way they do, and settles on another.
// They come and go: for a while the meadow has them, then they drift off into the bushes and it is quiet for a while.
const {sin,cos,PI,max,min,abs,hypot,atan2,exp}=Math,R=Math.random,sm=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
// open wing, shaded wing, dark edge
export const DYE=[['#fff8ea','#d5cbd6','#8d8299'],['#f8dd78','#dba83c','#a06a2c'],['#a9c0ea','#7086c6','#444f86'],['#f09247','#b8512a','#4a2622'],['#fff8ea','#d5cbd6','#8d8299']];
export class Flutter{
 // o.heads(): places to sit [x, z, height above ground]; o.h(x,z): ground
 constructor(o){this.o=o;this.t=0;this.next=o.first??3;this.out=true;this.flip=50+R()*60;this.b=[0,1,2,3].map(i=>({i,on:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,ph:R()*6,open:0,al:0,s:1,st:'',n:0,dye:DYE[i%5],bank:0,tilt:.4}))}
 head(x,z,r0,r1){let best=null,k=0;for(const p of this.o.heads()){if(this.b.some(b=>b.on&&b.at==p))continue;if((this.o.trunks?this.o.trunks():[]).some(q=>hypot(p[0]-q[0],p[1]-q[1])<q[2]+.12))continue;const L=hypot(p[0]-x,p[1]-z);if(L>=r0&&L<=r1&&R()*++k<1)best=p}return best}
 rise(p,b=this.b.find(b=>!b.on)){/* none appear while they are away */if(!b||!p||!this.out)return null;Object.assign(b,{on:1,x:p[0],z:p[1],y:this.o.h(p[0],p[1])+p[2],vx:0,vy:0,vz:0,al:0,st:'up',yaw:R()*PI*2,n:5+R()*7,tn:0,lead:0,home:p,s:.85+R()*.35,dye:DYE[R()*5|0],up:.5});return b}
 // one that is already sitting there, waiting to be noticed
 perch(p,b=this.b.find(b=>!b.on)){b=this.rise(p,b);if(b){b.st='sit';b.n=60;b.al=0;b.at=p}return b}
 startle(b){if(b&&b.on&&b.st!='up'){b.st='up';b.n=5+R()*5;b.tn=0;b.up=.9;b.vy=.9}}
 update(dt,dog){this.t+=dt;const o=this.o,k=r=>1-exp(-r*dt);
  if((this.flip-=dt)<0){this.out=!this.out;this.flip=this.out?50+R()*70:40+R()*70;if(this.out){this.next=1+R()*3;for(const b of this.b)b.leave=null}}
  if(this.out&&(this.next-=dt)<0){this.next=(o.every??11)*(.55+R()*1.1);const c=o.around?o.around():[0,0,0,4],p=this.head(c[0],c[1],c[2],c[3]);if(p){this.rise(p);if(R()<.4){const q=this.head(p[0],p[1],.03,.7);q&&setTimeout(()=>this.rise(q),350+R()*700)}}}
  // he runs through the flowers and they come up around him
  if(this.out&&dog&&dog.v>1.1&&(this.cd=(this.cd||0)-dt)<0){this.cd=.4;if(R()<.22){const p=this.head(dog.x,dog.z,.15,.95);if(p&&this.rise(p))this.cd=5+R()*6}}
  for(const b of this.b){if(!b.on)continue;b.n-=dt;const g=o.h(b.x,b.z);
   // time to go: one by one they lift off and fly away towards the far bushes, fading as they get there
   if(!this.out&&!b.nose&&!b.hold&&!b.lead&&b.st!='away'){if(b.leave==null)b.leave=.5+R()*6;else if((b.leave-=dt)<0){const s=b.x<0?-1:1;Object.assign(b,{st:'away',ax:b.x+s*(2.5+R()*3),az:b.z-(3+R()*4),n:8,tn:99,up:.6,vy:max(b.vy,.5)})}}
   if(b.st=='sit'){const p=b.at;const e=b.nose?k(22):k(8);b.x+=(p[0]-b.x)*e;b.z+=(p[1]-b.z)*e;b.y+=(g+p[2]+.008-b.y)*e;b.al+=(1-b.al)*k(4);const w=.5+.5*sin(this.t*1.1+b.i*2);b.open+=((.12+.62*w*w)-b.open)*k(5);if(b.nose&&dog){const e=atan2(sin(dog.yaw+PI-b.yaw),cos(dog.yaw+PI-b.yaw));b.yaw+=e*k(2.5)}b.tilt+=(.30-b.tilt)*k(4);b.bank*=1-k(4);
    if(dog&&!b.hold&&hypot(dog.x-b.x,dog.z-b.z)<.85&&(dog.v>.3||(dog.rw||0)>.03&&(dog.nw||0)<.9))this.startle(b);else if(b.n<0){if(R()<.45)this.startle(b);else{b.st='rest';b.n=1.4}}continue}
   if(b.st=='rest'){b.open+=(.04-b.open)*k(3);b.al=max(0,b.al-dt/1.3);if(b.al<=0)b.on=0;continue}
   if(b.st=='away'){const L=hypot(b.ax-b.x,b.az-b.z);if(b.n<3||L<.8)b.al-=dt/1.6;if(b.al<=0){b.on=0;b.leave=null;continue}}else b.al+=(1-b.al)*k(3.5);
   // flight: a few beats, a short glide, a change of mind
   if((b.gl=(b.gl||0)-dt)<-.0){b.gl=b.glide?.45+R()*1.0:.14+R()*.26;b.glide=!b.glide}
   b.fr=(b.fr||8)+(((b.glide?1.5:8+b.vy*3)-(b.fr||8)))*k(9);b.ph+=dt*2*PI*b.fr;
   if(b.st=='up'&&b.n<0){const p=this.head(b.x,b.z,.25,2.2);if(p){b.st='land';b.at=p;b.n=9}else b.n=2}
   if((b.tn-=dt)<0){b.tn=(b.lead?.3:.5)+R()*(b.lead?.5:1.1);const a=R()*PI*2,L=b.lead?R()*.3:.35+R()*.8,w=b.lead?.1:.75;b.tx=b.home[0]+(b.x-b.home[0])*w+cos(a)*L;b.tz=b.home[1]+(b.z-b.home[1])*w+sin(a)*L;b.ty=.42+R()*.75}
   let tx=b.tx,tz=b.tz,ty=g+b.ty+(b.up=max(0,(b.up||0)-dt*.6))*.5,sp=b.lead?(b.fast?1.55:.95):.68;
   if(b.st=='away'){tx=b.ax;tz=b.az;ty=g+.55+(b.up||0)*.5;sp=.85}
   if(b.st=='land'){const p=b.at,L=hypot(p[0]-b.x,p[1]-b.z);tx=p[0]+sin(this.t*5+b.i)*.05*min(1,L*3);tz=p[1]+cos(this.t*4.3)*.05*min(1,L*3);ty=o.h(p[0],p[1])+p[2]+.01+min(.35,L*.55);sp=min(.95,.10+L*1.5);if(L<.035&&abs(b.y-ty)<.05||b.n<0&&L<.2){b.st='sit';b.n=4+R()*6;b.vx=b.vy=b.vz=0;continue}}
   const dx=tx-b.x,dy=ty-b.y,dz=tz-b.z,L=max(.02,hypot(dx,dz)),u=min(sp,L*2.6);
   b.vx+=(dx/L*u-b.vx)*k(2.6)+(R()-.5)*dt*1.4;b.vz+=(dz/L*u-b.vz)*k(2.6)+(R()-.5)*dt*1.4;b.vy+=(max(-.45,min(.8,dy*2.4))-b.vy)*k(4.5)+(b.glide?-.5:.35)*dt;
   if(dog&&!b.nose){const c=cos(dog.yaw),s=sin(dog.yaw);for(const q of[-.42,-.1,.22,.5]){const x=b.x-dog.x-s*q,z=b.z-dog.z-c*q,l=max(.02,hypot(x,z)),n=.40-l;if(n>0&&b.y<g+.85){b.vx+=x/l*n*14*dt;b.vz+=z/l*n*14*dt;b.vy+=n*7*dt}}}for(const q of(o.trunks?o.trunks():[])){const x=b.x-q[0],z=b.z-q[1],l=max(.02,hypot(x,z)),n=q[2]+.18-l;if(n>0){b.vx+=x/l*n*16*dt;b.vz+=z/l*n*16*dt}}b.x+=b.vx*dt;b.z+=b.vz*dt;if(dog&&!b.nose&&b.y<g+.80){const c=cos(dog.yaw),s=sin(dog.yaw);for(const q of[-.42,-.1,.22,.5]){const x=b.x-dog.x-s*q,z=b.z-dog.z-c*q,l=max(.01,hypot(x,z)),n=min(.27-l,.028);if(n>0){b.x+=x/l*n;b.z+=z/l*n}}}for(const q of(o.trunks?o.trunks():[])){const x=b.x-q[0],z=b.z-q[1],l=max(.01,hypot(x,z)),n=min(q[2]+.06-l,.045);if(n>0){b.x+=x/l*n;b.z+=z/l*n}}b.y+=b.vy*dt+(b.glide?0:cos(b.ph)*.42*dt);b.y=max(b.y,g+.06);
   const want=atan2(b.vx,b.vz),e=atan2(sin(want-b.yaw),cos(want-b.yaw));b.yaw+=e*k(4.5);b.bank+=(max(-.7,min(.7,e*.9))-b.bank)*k(6);b.tilt+=((.42+b.vy*.35)-b.tilt)*k(5);
   b.open+=((b.glide?.86:.50+.54*sin(b.ph))-b.open)*k(b.glide?14:60)}}
 // its parts in space: [root, tip along the wing, chord] for each wing; open 0 = folded above the back, 1 = flat
 parts(b,size=.064){const S=size*b.s,cy=cos(b.yaw),sy=sin(b.yaw),ct=cos(b.tilt),st=sin(b.tilt),f=[sy*ct,st,cy*ct],r0=[cy,0,-sy],u0=[-sy*st,ct,-cy*st],cb=cos(b.bank),sb=sin(b.bank),r=[0,1,2].map(i=>r0[i]*cb+u0[i]*sb),u=[0,1,2].map(i=>u0[i]*cb-r0[i]*sb),a=(1-b.open)*1.45,ca=cos(a),sa=sin(a),mk=(x,y,z)=>[0,1,2].map(i=>(r[i]*x+u[i]*y+f[i]*z)*S),o=[];
  for(const s of[1,-1]){o.push({k:'hind',s,at:mk(0,0,-.10),tip:mk(s*.74*ca,.74*sa,-.58),ch:mk(s*.30*ca,.30*sa,.42)});o.push({k:'fore',s,at:mk(0,0,.10),tip:mk(s*1.02*ca,1.02*sa,.50),ch:mk(-s*.26*ca,-.26*sa,.50)})}
  return{wings:o,body:[mk(0,0,.42),mk(0,-.02,-.46)]}}
}
