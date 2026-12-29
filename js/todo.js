// The To Do list, the first-visit introduction, the corner labels and the phone note.
// Everything is saved in this browser only (localStorage), shared by every tab, and kept until you delete it.
const html=document.documentElement,$=s=>document.querySelector(s),Q=new URLSearchParams(location.search);
const LIST='goodboi.todo.v1',UI='goodboi.ui.v1',NEWTAB='goodboi.newtab';
const ROOT='https://dinefining.github.io/good-boi/',DOWNLOAD='https://github.com/dinefining/good-boi/releases/latest/download/Good-Boi-app.zip';
// Store pages for the new-tab extension. Fill these in once each store has approved it.
const STORE={chrome:'',firefox:'',edge:''};
const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ua=navigator.userAgent,isMac=/Macintosh|Mac OS X/.test(ua),mod=isMac?'⌘':'Ctrl';
const browser=/Edg\//.test(ua)?'edge':/Firefox\//.test(ua)?'firefox':/Chrome\//.test(ua)?'chrome':/Safari\//.test(ua)?'safari':'other';
const phone=matchMedia('(pointer:coarse) and (max-width:820px), (max-width:560px)').matches;
if(Q.has('newtab'))write(NEWTAB,1);
const isNewTab=Q.has('newtab')||read(NEWTAB,0)==1;
if(phone)html.classList.add('phone');
if(isNewTab)html.classList.add('newtab');
const ui=Object.assign({open:false,intro:false},read(UI,{}));
const saveUI=()=>write(UI,ui);

// ---------- corner labels ----------
const tip=$('#tip');
const label=el=>el.getAttribute('aria-label')||'';
for(const el of document.querySelectorAll('#hud>*')){
 const on=()=>{tip.textContent=label(el);tip.classList.add('on')},off=()=>tip.classList.remove('on');
 el.addEventListener('mouseenter',on);el.addEventListener('focus',on);el.addEventListener('mouseleave',off);el.addEventListener('blur',off);
 el.addEventListener('click',()=>setTimeout(()=>{if(tip.classList.contains('on'))tip.textContent=label(el)},0))}
$('#getmac').href=DOWNLOAD;
$('#newtabbtn').onclick=()=>{showIntro(true)};

// ---------- phone ----------
// on a phone the corner icons sit on the same line as Copy link
if(phone)$('#phonerow').append($('#hud'));
$('#copyme').onclick=async()=>{const b=$('#copyme'),t=b.querySelector('span');
 try{await navigator.clipboard.writeText(ROOT)}catch{const a=document.createElement('textarea');a.value=ROOT;document.body.append(a);a.select();try{document.execCommand('copy')}catch{}a.remove()}
 t.textContent='Copied';setTimeout(()=>t.textContent='Copy link',1600)};

// ---------- introduction ----------
const intro=$('#intro');
function showIntro(setup){if(phone)return;intro.hidden=false;html.classList.add('intro');$('#setup').hidden=!setup;if(setup)fillSetup()}
function hideIntro(){intro.hidden=true;html.classList.remove('intro');ui.intro=true;saveUI();apply()}
$('#later').onclick=hideIntro;
$('#setnewtab').onclick=()=>{const url=STORE[browser];if(url){window.open(url,'_blank','noopener');return}fillSetup();$('#setup').hidden=false};
if(!isMac){$('#desk').innerHTML='Good Boi on your desktop is Mac only for now.'}else $('#desk a').href=DOWNLOAD;
function fillSetup(){const s=$('#setup .how');
 const T={safari:'In Safari, open <b>Settings › General</b>. Set <b>New tabs open with</b> to <b>Homepage</b>, then paste this page as the <b>Homepage</b>.',
  chrome:'The Chrome extension is on its way. Until then you can open him when Chrome starts: <b>Settings › On startup › Open a specific page</b>, and paste this page.',
  edge:'The Edge extension is on its way. Until then you can open him when Edge starts: <b>Settings › Start, home and new tabs › Open these pages</b>, and paste this page.',
  firefox:'The Firefox extension is on its way. Until then you can make him your homepage: <b>Settings › Home › Homepage and new windows › Custom URLs</b>, and paste this page.',
  other:'Set this page as your browser’s homepage or new tab page in its settings.'};
 s.innerHTML=T[browser]}
$('#copylink').onclick=async()=>{try{await navigator.clipboard.writeText(ROOT);$('#copylink').textContent='Copied';setTimeout(()=>$('#copylink').textContent='Copy link',1600)}catch{}};
// clicking the meadow also closes the introduction, so it never gets in the dog's way
addEventListener('pointerdown',e=>{if(!intro.hidden&&!e.target.closest('#intro,#hud,#tip'))hideIntro()},true);

// ---------- the list ----------
const box=$('#todo'),list=$('#items'),head=$('#todohead');
let items=load(),undo=[],redo=[],all=false,typed=0;
function load(){const v=read(LIST,null);return Array.isArray(v)&&v.length?v.map(o=>({t:String(o.t??''),d:!!o.d,l:o.l?1:0})):[{t:'',d:false,l:0}]}
const snap=()=>JSON.stringify(items);
function remember(){undo.push(snap());if(undo.length>200)undo.shift();redo=[]}
let saveT=0;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>write(LIST,items),120)};
addEventListener('storage',e=>{
 if(e.key==LIST){const at=cur();items=load();render();if(at)place(Math.min(at.i,items.length-1),at.c)}
 if(e.key==UI){Object.assign(ui,read(UI,{}));apply()}
 if(e.key==NEWTAB&&read(NEWTAB,0)==1)html.classList.add('newtab')});

function render(){list.textContent='';items.forEach((it,i)=>list.append(row(it,i)));empty()}
function row(it){const r=document.createElement('div');r.className='it'+(it.l?' sub':'')+(it.d?' done':'');
 const b=document.createElement('button');b.className='box';b.tabIndex=-1;b.setAttribute('aria-label',it.d?'Mark not done':'Mark done');
 b.onmousedown=e=>e.preventDefault();b.onclick=()=>toggle(idx(r));
 const t=document.createElement('div');t.className='tx';t.contentEditable='true';t.spellcheck=false;t.setAttribute('role','textbox');t.textContent=it.t;
 t.oninput=()=>edit(r,t);t.onkeydown=e=>key(e,r,t);t.onpaste=e=>{e.preventDefault();paste(r,t,e.clipboardData.getData('text/plain'))};
 t.onfocus=()=>box.classList.add('typing');t.onblur=()=>setTimeout(()=>{if(!box.contains(document.activeElement))box.classList.remove('typing')},0);
 r.append(b,t);return r}
function empty(){box.classList.toggle('empty',items.length==1&&!items[0].t)}
const idx=r=>[...list.children].indexOf(r),txOf=i=>list.children[i]?.querySelector('.tx');
function caret(t){const s=getSelection();if(!s.rangeCount||!t.contains(s.anchorNode))return t.textContent.length;const g=s.getRangeAt(0).cloneRange();g.selectNodeContents(t);g.setEnd(s.anchorNode,s.anchorOffset);return g.toString().length}
function place(i,n){const t=txOf(i);if(!t)return;t.focus();const s=getSelection(),g=document.createRange(),tn=t.firstChild;if(tn&&tn.nodeType==3)g.setStart(tn,Math.max(0,Math.min(n??tn.length,tn.length)));else g.setStart(t,0);g.collapse(true);s.removeAllRanges();s.addRange(g)}
function cur(){const a=document.activeElement;if(!a?.classList?.contains('tx'))return null;return{i:idx(a.parentNode),c:caret(a)}}
function clean(t){if(t.childNodes.length>1||t.firstChild&&t.firstChild.nodeType!=3){const s=t.textContent,c=caret(t);t.textContent=s;place(idx(t.parentNode),c)}}

function edit(r,t){if(all)unselect();clean(t);const i=idx(r);const now=performance.now();if(now-typed>900)remember();typed=now;items[i].t=t.textContent.replace(/\n/g,' ');save();empty()}
function key(e,r,t){
 e.stopPropagation(); // keep page shortcuts (like T for the light) out of the way while typing
 const i=idx(r),it=items[i],c=caret(t),k=e.key,cmd=e.metaKey||e.ctrlKey;
 if(cmd&&k.toLowerCase()=='a'){e.preventDefault();selectAll();return}
 if(cmd&&k.toLowerCase()=='z'){e.preventDefault();e.shiftKey?step(redo,undo):step(undo,redo);return}
 if(cmd&&k.toLowerCase()=='y'){e.preventDefault();step(redo,undo);return}
 if(all){
  if(k=='Backspace'||k=='Delete'){e.preventDefault();remember();items=[{t:'',d:false,l:0}];all=false;box.classList.remove('all');render();save();place(0,0);return}
  if(cmd&&k.toLowerCase()=='c'){e.preventDefault();copyAll();return}
  if(!['Shift','Meta','Control','Alt'].includes(k))unselect()}
 if(k=='Enter'&&cmd){e.preventDefault();toggle(i);return}
 if(k=='Enter'){e.preventDefault();
  if(!it.t&&it.l){remember();it.l=0;rerow(i,0);save();return}   // Enter on an empty sub-task steps back out
  if(!it.t&&i==items.length-1&&items.length>1)return;
  remember();const tail=it.t.slice(c);it.t=it.t.slice(0,c);t.textContent=it.t;items.splice(i+1,0,{t:tail,d:false,l:it.l});list.children[i].after(row(items[i+1]));place(i+1,0);save();empty();return}
 if(k=='Tab'){e.preventDefault();
  if(e.shiftKey){if(it.l){remember();it.l=0;rerow(i,c);save()}return}
  if(i>0&&!it.l){remember();it.l=1;if(items[i-1].d&&!it.d){} rerow(i,c);save()}return}
 if(k=='Backspace'&&c==0&&!getSelection().toString()){
  if(it.l){e.preventDefault();remember();it.l=0;rerow(i,0);save();return}
  if(i>0){e.preventDefault();remember();const p=items[i-1],at=p.t.length;p.t+=it.t;items.splice(i,1);r.remove();txOf(i-1).textContent=p.t;place(i-1,at);save();empty();return}}
 if(k=='Delete'&&c==t.textContent.length&&i<items.length-1){e.preventDefault();remember();it.t+=items[i+1].t;items.splice(i+1,1);list.children[i+1].remove();t.textContent=it.t;place(i,c);save();return}
 if(k=='ArrowUp'&&i>0&&atTop(t)){e.preventDefault();place(i-1,c)}
 if(k=='ArrowDown'&&i<items.length-1&&atBottom(t)){e.preventDefault();place(i+1,c)}
 if(k=='Escape'){e.preventDefault();t.blur();setOpen(false)}}
function rerow(i,at){const n=row(items[i]);list.children[i].replaceWith(n);place(i,at)}
const rect=t=>{const s=getSelection();if(!s.rangeCount)return null;const a=s.getRangeAt(0).getClientRects()[0];return a?[a,t.getBoundingClientRect()]:null};
const atTop=t=>{const q=rect(t);return!q||q[0].top-q[1].top<q[0].height*.8};
const atBottom=t=>{const q=rect(t);return!q||q[1].bottom-q[0].bottom<q[0].height*.8};
function toggle(i){const it=items[i];if(!it)return;remember();it.d=!it.d;
 if(!it.l)for(let j=i+1;j<items.length&&items[j].l;j++)items[j].d=it.d; // a task takes its sub-tasks with it
 const a=cur();render();save();if(a)place(a.i,a.c)}
function paste(r,t,txt){if(all){remember();items=[{t:'',d:false,l:0}];all=false;box.classList.remove('all');render();r=list.children[0];t=txOf(0)}
 const i=idx(r),it=items[i],c=caret(t);remember();
 const parts=txt.replace(/\r/g,'').split('\n').filter((s,n,a)=>s.trim()||n==0||n==a.length-1);
 const strip=s=>{const m=s.match(/^(\s*)(?:[-*•]\s*)?(?:\[\s?([xX]?)\]\s*)?(.*)$/);return{t:m[3],d:!!m[2],l:m[1].length>=2?1:0}};
 const tail=it.t.slice(c);it.t=it.t.slice(0,c)+strip(parts[0]).t;
 const more=parts.slice(1).map(strip);let last=i,at=it.t.length;
 if(more.length){more.forEach(m=>{if(m.l&&!it.l&&false)m.l=0});more[more.length-1].t+=tail;at=more[more.length-1].t.length-tail.length;items.splice(i+1,0,...more);last=i+more.length}else it.t+=tail;
 render();place(last,at);save()}
function selectAll(){all=true;box.classList.add('all')}
function unselect(){all=false;box.classList.remove('all')}
function copyAll(){const s=items.map(o=>(o.l?'  ':'')+'- ['+(o.d?'x':' ')+'] '+o.t).join('\n');navigator.clipboard?.writeText(s).catch(()=>{})}
function step(from,to){if(!from.length)return;to.push(snap());items=JSON.parse(from.pop());const a=cur();render();save();place(a?Math.min(a.i,items.length-1):items.length-1)}
list.addEventListener('mousedown',e=>{if(e.target===list){e.preventDefault();place(items.length-1)}});
box.addEventListener('mousedown',()=>{if(all)unselect()});
box.addEventListener('keydown',e=>e.stopPropagation());

// ---------- open and close ----------
function apply(){const show=!phone&&(ui.intro||isNewTab)&&intro.hidden;html.classList.toggle('todo',show);html.classList.toggle('open',show&&ui.open);head.setAttribute('aria-expanded',ui.open);box.hidden=!(show&&ui.open)}
function setOpen(v){ui.open=v;saveUI();apply();if(v)setTimeout(()=>{if(!box.contains(document.activeElement))place(items.length-1)},20)}
head.onclick=()=>setOpen(!ui.open);
$('#hint').textContent=`Tab to indent · ${mod} Enter to tick · Esc to close`;
// the extension opens new tabs with ?newtab: no introduction there, and the list is ready
if(isNewTab&&!ui.intro){ui.intro=true;saveUI()}
render();
if(!phone&&!html.classList.contains('app')&&!html.classList.contains('mac')){if(Q.has('setup'))showIntro(true);else if(!ui.intro)showIntro(false)}
apply();
