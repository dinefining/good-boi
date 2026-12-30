const{sin,exp,abs,max,min}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},G=(x,y)=>exp(-x*x-y*y);
const bank=(x,d)=>sm(.2,1.0,x/(d+.01)*2.2)*sm(10,3.5,d);
addEventListener('unhandledrejection',e=>console.log('STK '+e.reason.stack.replace(/\n/g,' | ')));const stage=(x,d)=>sm(.34,.20,x/d)*sm(-.52,-.34,x/d)*sm(2.2,2.9,d)*sm(8,5.5,d);export const cozy=W=>{const f=Math.max(.52,Math.min(1.15,W/3200)),S={sd:3,sun:1,shl:1.3,shd:.2,near:.42,far:95,cam:1.3,hy:.47,air:'#cfd8cf',airk:.85,airl:95,wash:'#d8b98c',tuft:.315,band:1.25,slope:.8,
 warm:'#eebd55',cool:'#5b8a72',earth:'#6b4a3c',stem:'#33382a',grass:['#2b352b','#48552f','#76833a','#a9aa49','#d9cb67','#f4e6a4'],leaf:['#22352e','#38532f','#5c7434','#8a9a45','#c2bb5a','#eee09a'],bark:['#3b2c2c','#6b4d3e','#a37d5b','#d8b487'],coat:['#8f5b3c','#bd7a43','#dd9f57','#f0c47e','#fce6b8'],
 sky:['#6fa3cf','#8db9d9','#b3d0de','#dbe2dc','#f6ead3'],cpal:['#a9a9cb','#d3cadc','#f3e4d8','#fffaf0'],skya:.05,
 low:bank,h:(x,d)=>.27*bank(x,d)+1.5*sm(2,16,x)*sm(12,34,d)+.35*sin(x*.13+.7)*sm(6,22,d)+.10*sin(x*.8+d*.4),
 lx:(x,d,l)=>max(.13+.2*max(0,l),l+.06+.30*sm(7,17,d)-.15*bank(x,d)-.13*sm(3.5,2.0,d)-.16*sm(-.25,-.6,x/d)*sm(9,3,d)-.20*G((x/d+.03)/.17,(d-5.6)/1.7)),
 clouds:[{x:2080,y:800,w:1500,h:640,n:34,ph:1.4,sx:1},{x:1150,y:830,w:900,h:230,n:18,ph:.4,al:.9},{x:2950,y:850,w:800,h:240,n:16,ph:2,al:.9}],
 more:[{x:4150,y:790,w:900,h:330,n:20,ph:2.6,al:.95}],
 trees:[{x:-4.5,d:9.6,H:5.7,stems:3,tw:.092,tr:.27,cl:.105,ls:.0185,den:1.6,lean:.05,soft:31337},{x:9.2,d:27,H:5.6,tw:.085,cl:.12,ls:.027,den:1.1,soft:777},{x:-1.6,d:46,H:4.6,tw:.08,cl:.13,ls:.034,seed:60662135}],
 woods:[{x0:-60,x1:60,d:90,dd:6,H:5.2,n:70,seed:1302390814},{x0:2,x1:16,d:60,dd:3,H:4,n:14,seed:1939094435}],
 flowers:[{t:'white',k:'daisy',n:500,d0:1.35,d1:8,pw:1.1,r:.044,h:.42,q:.8,o:4,m:.60,b:(x,d)=>.24*bank(x,d)},{t:'white',n:1100,d0:5,d1:26,pw:1.4,r:.034,h:.28,q:.32,o:34,m:.56},{t:'gold',n:1500,d0:1.5,d1:26,pw:1.5,r:.028,h:.32,q:.5,o:24,m:.55,b:(x,d)=>.13*bank(x,d)},{t:'coral',n:900,d0:1.6,d1:22,pw:1.4,r:.032,h:.36,q:.42,o:44,m:.57},{t:'pink',n:620,d0:1.4,d1:16,pw:1.2,r:.036,h:.42,q:.55,o:64,m:.58,b:(x,d)=>.17*bank(x,d)},{t:'lilac',k:'spike',n:640,d0:1.4,d1:12,pw:1.1,r:.024,h:.50,q:.6,o:14,m:.60,b:(x,d)=>.17*bank(x,d)},{t:'rose',k:'spike',n:460,d0:1.4,d1:11,pw:1.1,r:.024,h:.52,q:.7,o:74,m:.62,b:(x,d)=>.20*bank(x,d)}],
 dog:{img:'dA',x:-.32,d:4.5}};for(const a of S.flowers){const o=a.b;a.b=(x,d)=>(o?o(x,d)*1.0:0)-.13*stage(x,d)}S.trees[0].x*=f;S.trees[1].x*=f;
 // on a tall phone only the big tree and the far one, further away, stand the same distance from each edge, their leaves apart. Shorter phones get a higher horizon, to leave him room above the words
 if(W<1300){const[a,b]=S.trees,at=(t,px)=>{t.x=(px-W/2)*t.d/2500};S.trees.length=2;const s=cl((W-900)/275),up=(.02+.07*s)*2000;S.hy-=up/2000;for(const c of[...S.clouds,...S.more])c.y-=up;a.H*=.63+.05*s;b.d=50;at(a,W*.12);at(b,W*.905)}
 for(const c of[...S.clouds,...S.more])c.x=W/2+(c.x-1600)*f;return S};
