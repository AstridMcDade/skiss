/* Skiss — built from the parts in src/. Edit those, then run: sh src/build.sh */
(()=>{
'use strict';
/* ===== Settings you may want to change ===== */
const VERSION='0.6.4';           // also change VERSION in sw.js when you release an update
const FEEDBACK_EMAIL='';         // put your email address here so testers can email feedback, e.g. 'you@example.com'

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mk=(w,h)=>{const c=document.createElement('canvas');if(w){c.width=w;c.height=h}return c};
const cv=$('cv'),stage=$('stage'),ctx=cv.getContext('2d'),bp=$('bp'),bctx=bp.getContext('2d');
let scr=mk(),sctx=scr.getContext('2d');const work=mk(),wctx=work.getContext('2d');
const LOWMEM=(navigator.deviceMemory||8)<=4||Math.min(screen.width,screen.height)<700;
let RES=LOWMEM?1.5:2;const RES0=RES,MAXL=LOWMEM?8:16;let OX=0,OY=0;   // OX/OY: device-pixel offset used only while drawing a sharp close-up
const DOCS={landscape:[1600,1200],portrait:[1200,1600],square:[1400,1400]},PAPERS=['plain','grid','dots','lines'];
const PAPER='#ffffff',INK='#1c1c1e',RULE='#e3e0d9',ACC='#2f54d4';
const inFrame=(()=>{try{return window.self!==window.top}catch(e){return true}})();
const colour=c=>c==='ink'?INK:c;
const rgbOf=c=>{c=colour(c)||INK;if(c[0]==='#'){const h=c.length===4?c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c.slice(1,7),n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]}const m=c.match(/[\d.]+/g)||[0,0,0];return m.slice(0,3).map(Number)};
const hex=([r,g,b])=>'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');

const ICON={
 pick:'<path d="M17.2 3.4a2.3 2.3 0 013.3 3.3l-2.2 2.2-3.3-3.3z"/><path d="M15.4 7.1L6.3 16.2 5 19l2.8-1.3 9.1-9.1"/><path d="M13.2 4.9l5.9 5.9"/>',
 rotl:'<path d="M4.5 9.5A8 8 0 1112 20"/><path d="M4 4.5v5h5"/>',
 rotr:'<path d="M19.5 9.5A8 8 0 1012 20"/><path d="M20 4.5v5h-5"/>',
 brush:'<path d="M18.5 3.5l2 2-9.2 9.2-2.6.6.6-2.6z"/><path d="M8.7 14.7c-2.4 0-3.7 1.6-3.7 3.4 0 1.3-.9 2.2-2 2.4 1.2.9 2.7 1.3 4.2 1.1 2.6-.3 4.2-2.2 3.9-4.6"/>',
 eraser:'<path d="M7 20h13"/><path d="M4.6 14.6l9.2-9.2a2 2 0 012.8 0l2.9 2.9a2 2 0 010 2.8L12 18.6a2 2 0 01-1.4.6H8.2a2 2 0 01-1.4-.6l-2.2-2.2a2 2 0 010-2.8z"/><path d="M9 10l5.5 5.5"/>',
 fill:'<path d="M5 11.5l7-7 7 7-7 7z"/><path d="M5 11.5h14"/><path d="M20.5 15.5s1.5 2 1.5 3.2a1.5 1.5 0 01-3 0c0-1.2 1.5-3.2 1.5-3.2z"/>',
 lasso:'<path d="M12 4.5c-4.4 0-8 2.1-8 4.8s3.6 4.8 8 4.8 8-2.1 8-4.8-3.6-4.8-8-4.8z" stroke-dasharray="2.6 2.2"/><path d="M7.5 13.6c-.9 1.4-.4 3.1 1.4 3.5s2.2 1.9 1.3 3.4"/>',
 text:'<path d="M5 7V4.5h14V7"/><path d="M12 4.5v15"/><path d="M9 19.5h6"/>',
 hand:'<path d="M8 12.5V6a1.5 1.5 0 013 0v5"/><path d="M11 10.5V4.5a1.5 1.5 0 013 0v6"/><path d="M14 10.5V6a1.5 1.5 0 013 0v7c0 4.4-2.7 8-7 8-3 0-4.6-1.7-5.7-4.1L3 14.2a1.5 1.5 0 012.6-1.5L8 15"/>',
 insert:'<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 8v8M8 12h8"/>',
 layers:'<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12l8.5 4.5 8.5-4.5"/><path d="M3.5 16l8.5 4.5 8.5-4.5"/>',
 cut:'<circle cx="6" cy="6.5" r="2.7"/><circle cx="6" cy="17.5" r="2.7"/><path d="M20 4.5L8.1 15.6M14.6 13.4L20 19.5M8.1 8.4l3.5 3.2"/>',
 export:'<path d="M12 15V3.5"/><path d="M7.5 8L12 3.5 16.5 8"/><path d="M5 12.5v7h14v-7"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
 redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>',
 mirror:'<path d="M12 3v18" stroke-dasharray="2 2.5"/><path d="M9 7l-5 5 5 5z"/><path d="M15 7l5 5-5 5z"/>',
 smart:'<circle cx="8" cy="8" r="4.5"/><rect x="11.5" y="11.5" width="9" height="9" rx="1"/>',
 ref:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
 page:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 more:'<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
 eye:'<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
 eyeoff:'<path d="M3 3l18 18"/><path d="M10.6 5.6c.5-.1.9-.1 1.4-.1 6 0 9.5 6.5 9.5 6.5a17 17 0 01-2.6 3.4M6.6 6.6C4 8.3 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.2-1"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>',
 unlock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 017.7-1.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
 merge:'<path d="M5 6h14M5 10h14"/><path d="M12 13v7M8.5 16.5L12 20l3.5-3.5"/>',
 trash:'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
 sticker:'<path d="M14.5 3.5H6A2.5 2.5 0 003.5 6v12A2.5 2.5 0 006 20.5h8.5l6-6V6A2.5 2.5 0 0018 3.5z"/><path d="M14.5 20.5v-4a2 2 0 012-2h4"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5"/><path d="M12 17h.01"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 feedback:'<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>',
 backup:'<path d="M4 7h16v13H4z"/><path d="M8 3h8v4H8z"/><path d="M12 10v6M9 13l3 3 3-3"/>',
 rename:'<path d="M4 20h4l10.5-10.5-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]||''}</svg>`;

/* Brushes. Each keeps its own size and opacity. */
const BRUSHES={
 pencil:{n:'Pencil',size:3,op:90,press:1,taper:1,grain:'fine'},
 ink:{n:'Ink pen',size:6,op:100,press:1,taper:1},
 soft:{n:'Soft brush',size:40,op:50,press:1,blur:.2},
 marker:{n:'Marker',size:20,op:45},
 charcoal:{n:'Charcoal',size:16,op:85,press:1,taper:1,grain:'coarse'},
 crayon:{n:'Crayon',size:12,op:95,press:1,grain:'crayon'},
 spray:{n:'Airbrush',size:60,op:70,press:1,kind:'spray'},
 fur:{n:'Fur',size:26,op:95,press:1,kind:'fur'},
 grass:{n:'Grass',size:44,op:95,press:1,kind:'grass'}};
const bOf=k=>BRUSHES[k]||(k==='brush'?BRUSHES.soft:{});
const TOOLS=[['brush','Brush','B'],['eraser','Rubber','E'],['fill','Fill','F'],['pick','Eyedropper','K'],['lasso','Lasso','L'],['text','Text','T'],['hand','Move','H']];
const COLS=[['ink','Ink black'],['#ffffff','White'],['#8c8a85','Warm grey'],['#f3d9c2','Skin 1'],['#e2b48d','Skin 2'],['#c48a5e','Skin 3'],['#8a5a3c','Skin 4'],['#4b2e20','Skin 5'],
 ['#6b4a2f','Umber'],['#c8452b','Vermilion'],['#d9708f','Rose'],['#d99a2b','Ochre'],['#e8cf4a','Lemon'],['#7fa36b','Sage'],['#2f6b4a','Forest'],['#2a8c8c','Teal'],['#2f54d4','Ultramarine'],['#6b4fc8','Violet']];
const BLENDS=[['normal','Normal','source-over'],['multiply','Multiply','multiply'],['screen','Screen','screen'],['overlay','Overlay','overlay'],['darken','Darken','darken'],['lighten','Lighten','lighten'],['colour-burn','Colour burn','color-burn'],['colour-dodge','Colour dodge','color-dodge']];
const GCO=Object.fromEntries(BLENDS.map(b=>[b[0],b[2]]));

/* ---------- state ---------- */
const st={tool:'brush',brush:'pencil',c:'ink',set:{eraser:{size:30,op:100},fill:{size:0,op:100},text:{size:48,op:100},lasso:{size:0,op:100},hand:{size:0,op:100},pick:{size:0,op:100}},bset:{},
  smart:false,mirror:false,refOp:35,font:'sans',trDet:5,press:'normal',fillAll:true,lpOpen:!LOWMEM,emode:'brush',bgTol:8};
for(const k in BRUSHES)st.bset[k]={size:BRUSHES[k].size,op:BRUSHES[k].op};
const cut={mode:'outline',src:'drawing',thrD:200,thrP:128,smooth:2,speck:2,holes:true,w:20,n:3,layout:'stacked',overlap:5,frame:8,reg:true,show:-1,border:false,bw:2,bc:'#9a9a9a',mirror:false,ord:[]};
let D=null,L=[],act=null,undo=[],redo=[],cur=null,snapped=false,holdT=0,DW=1600,DH=1200,IW=3200,IH=2400,SW=0,SH=0,dpr=1,hover=null,lastBox=null,saveT=0,refImg=null,refC=null;
const view={s:1,x:0,y:0,r:0};let autoFit=true;
const ptrs=new Map();let pid=null,lastT=0,fPrev=1,pan=null,pinch=null,penSeen=false,space=false,blockTouch=false,tap=null;
let sel=null,lasso=null,selDrag=null,textEd=null,textDown=null,textDrag=null,skipObj=null,photoOpen=false,photoAdjust=false,photoDrag=null,photoPinch=null,flt=null,fltDrag=null;
let cutMode=false,cutOut=null,cutT=0,comp=null;
const assetImgs=new Map(),fillCache=new WeakMap(),frCache=new WeakMap(),p2d=new Map();
const getSet=()=>st.tool==='brush'?st.bset[st.brush]:st.set[st.tool];

/* ---------- small helpers ---------- */
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
(()=>{const p=lsGet('skiss.prefs6',null);if(!p)return;
  for(const k of ['tool','brush','c','smart','mirror','refOp','font','trDet','press','fillAll','lpOpen','emode'])if(p[k]!==undefined)st[k]=p[k];if(p.bgTol2!==undefined)st.bgTol=p.bgTol2;
  if(p.set)for(const k in st.set)Object.assign(st.set[k],p.set[k]||{});if(p.bset)for(const k in st.bset)Object.assign(st.bset[k],p.bset[k]||{});
  if(p.cut)Object.assign(cut,p.cut);cut.show=-1;if(!TOOLS.some(t=>t[0]===st.tool))st.tool='brush';if(!BRUSHES[st.brush])st.brush='pencil'})();
const savePrefs=()=>lsSet('skiss.prefs6',{tool:st.tool,brush:st.brush,c:st.c,set:st.set,bset:st.bset,smart:st.smart,mirror:st.mirror,refOp:st.refOp,font:st.font,trDet:st.trDet,press:st.press,fillAll:st.fillAll,lpOpen:st.lpOpen,emode:st.emode,bgTol2:st.bgTol,cut});
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const when=t=>{try{return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(t)}catch(e){return new Date(t).toLocaleString()}};
const r1=v=>Math.round(v*10)/10;
const errs=lsGet('skiss.errors',[]);
function logErr(m){errs.push(new Date().toISOString().slice(0,16)+' '+String(m).slice(0,240));while(errs.length>15)errs.shift();lsSet('skiss.errors',errs)}
addEventListener('error',e=>logErr(e.message+' @'+(e.lineno||'')));addEventListener('unhandledrejection',e=>logErr('promise: '+(e.reason&&e.reason.message||e.reason)));
function mulberry32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- storage: IndexedDB, with an in-memory fallback ---------- */
const DB={db:null,ok:false,mem:{}};
function dbOpen(){return new Promise(res=>{try{const r=indexedDB.open('skiss',2);
  r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('drawings'))db.createObjectStore('drawings',{keyPath:'id'});if(!db.objectStoreNames.contains('stickers'))db.createObjectStore('stickers',{keyPath:'id'})};
  r.onsuccess=()=>{DB.db=r.result;DB.ok=true;res()};r.onerror=()=>res();r.onblocked=()=>res()}catch(e){res()}})}
const rq=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const store=(s,m)=>DB.db.transaction(s,m).objectStore(s);
const memS=s=>DB.mem[s]||(DB.mem[s]=new Map());
async function dbAll(s='drawings'){return DB.ok?rq(store(s,'readonly').getAll()):[...memS(s).values()]}
async function dbPut(d,s='drawings'){if(DB.ok)return rq(store(s,'readwrite').put(d));memS(s).set(d.id,d)}
async function dbDel(id,s='drawings'){if(DB.ok)return rq(store(s,'readwrite').delete(id));memS(s).delete(id)}

/* ---------- geometry and shape recognition ---------- */
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segD(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;let t=l?((p.x-a.x)*dx+(p.y-a.y)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
function plen(p){let s=0;for(let i=1;i<p.length;i++)s+=dist(p[i-1],p[i]);return s}
function bbox(p){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of p){x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x);y1=Math.max(y1,q.y)}return{x:x0,y:y0,w:x1-x0,h:y1-y0}}
function resample(p,n){const T=plen(p),step=T/(n-1),out=[p[0]];let acc=0,prev=p[0];
  for(let i=1;i<p.length;i++){const q=p[i];let d=dist(prev,q);
    while(d>0&&acc+d>=step&&out.length<n){const t=(step-acc)/d,nq={x:prev.x+t*(q.x-prev.x),y:prev.y+t*(q.y-prev.y)};out.push(nq);prev=nq;d=dist(prev,q);acc=0}
    acc+=d;prev=q}
  while(out.length<n)out.push(p[p.length-1]);return out}
function rdp(p,eps){if(p.length<3)return p.slice();let m=0,ix=0;for(let i=1;i<p.length-1;i++){const d=segD(p[i],p[0],p[p.length-1]);if(d>m){m=d;ix=i}}
  if(m<eps)return[p[0],p[p.length-1]];const a=rdp(p.slice(0,ix+1),eps),b=rdp(p.slice(ix),eps);return a.slice(0,-1).concat(b)}
function angAt(a,v,b){const x1=a.x-v.x,y1=a.y-v.y,x2=b.x-v.x,y2=b.y-v.y;const c=(x1*x2+y1*y2)/(Math.hypot(x1,y1)*Math.hypot(x2,y2)||1);return Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI}
function corners(P,diag){let far=0,m=0;P.forEach((q,i)=>{const d=dist(q,P[0]);if(d>m){m=d;far=i}});
  const eps=diag*.06;const v=rdp(P.slice(0,far+1),eps).slice(0,-1).concat(rdp(P.slice(far).concat([P[0]]),eps).slice(0,-1));
  for(let k=0;k<20&&v.length>2;k++){let worst=-1,wa=0;
    for(let i=0;i<v.length;i++){const a=v[(i-1+v.length)%v.length],b=v[(i+1)%v.length];const s=Math.min(dist(a,v[i]),dist(b,v[i]))<diag*.1?360:angAt(a,v[i],b);if(s>wa){wa=s;worst=i}}
    if(wa>145)v.splice(worst,1);else break}
  return v}
function polyErr(P,v,diag){let e=0;for(const q of P){let m=1e9;for(let i=0;i<v.length;i++)m=Math.min(m,segD(q,v[i],v[(i+1)%v.length]));e+=m}return e/P.length/diag}
function recognise(raw){
  if(raw.length<5)return null;
  const T=plen(raw),b=bbox(raw),diag=Math.hypot(b.w,b.h);if(diag<16)return null;
  const s=raw[0],e=raw[raw.length-1],gap=dist(s,e);
  if(gap/T>.92&&gap>16){let z={...e};let ang=Math.atan2(z.y-s.y,z.x-s.x);const snap=Math.round(ang/(Math.PI/4))*(Math.PI/4);
    if(Math.abs(ang-snap)<.09){ang=snap;z={x:s.x+Math.cos(ang)*gap,y:s.y+Math.sin(ang)*gap}}return{t:'line',p:[{...s},z],name:'line'}}
  if(!(gap<Math.max(diag*.22,22)&&T>diag*1.7))return null;
  const P=resample(raw,72),cx=b.x+b.w/2,cy=b.y+b.h/2,rx=Math.max(b.w/2,1),ry=Math.max(b.h/2,1);
  let eE=0,rE=0;for(const q of P){const dx=(q.x-cx)/rx,dy=(q.y-cy)/ry,r=Math.hypot(dx,dy)||1;eE+=Math.abs(r-1)*Math.hypot(q.x-cx,q.y-cy)/r;
    rE+=Math.min(Math.abs(q.x-b.x),Math.abs(q.x-b.x-b.w),Math.abs(q.y-b.y),Math.abs(q.y-b.y-b.h))}
  eE/=P.length*diag;rE/=P.length*diag;
  const v=corners(P,diag),cands=[{err:eE,k:'ell'},{err:rE,k:'rect'}];
  if(v.length===3)cands.push({err:polyErr(P,v,diag)*1.1,k:'tri'});
  if(v.length===4)cands.push({err:polyErr(P,v,diag)*1.3,k:'quad'});
  cands.sort((a,z)=>a.err-z.err);const best=cands[0];if(best.err>.05)return null;
  const sq=Math.abs(b.w-b.h)/Math.max(b.w,b.h)<.13,m=(b.w+b.h)/2;
  if(best.k==='ell')return sq?{t:'ell',cx,cy,rx:m/2,ry:m/2,name:'circle'}:{t:'ell',cx,cy,rx,ry,name:'oval'};
  if(best.k==='rect')return sq?{t:'rect',x:cx-m/2,y:cy-m/2,w:m,h:m,name:'square'}:{t:'rect',x:b.x,y:b.y,w:b.w,h:b.h,name:'rectangle'};
  return{t:'poly',p:v.map(q=>({x:q.x,y:q.y})),name:best.k==='tri'?'triangle':'shape'}}
const M={I:()=>[1,0,0,1,0,0],mul:(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]],
  T:(x,y)=>[1,0,0,1,x,y],S:(x,y)=>[x,0,0,y,0,0],R:t=>[Math.cos(t),Math.sin(t),-Math.sin(t),Math.cos(t),0,0],ap:(m,p)=>({x:m[0]*p.x+m[2]*p.y+m[4],y:m[1]*p.x+m[3]*p.y+m[5]})};
const about=(c,X,m)=>M.mul(M.T(c.x,c.y),M.mul(X,M.mul(M.T(-c.x,-c.y),m)));
const P2=poly=>poly.map(a=>({x:a[0],y:a[1]}));
function inPoly(p,P){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)r=!r}return r}

/* ---------- paper grain for textured brushes ---------- */
const GRAINS={},PATS=new Map();
function grain(kind){if(GRAINS[kind])return GRAINS[kind];const S=256,c=mk(S,S),x=c.getContext('2d'),id=x.createImageData(S,S),d=id.data,R=mulberry32(kind.length*7919+13);
  const noise=sc=>{const N=S/sc,v=new Float32Array(N*N);for(let i=0;i<v.length;i++)v[i]=R();
    return(xx,yy)=>{const X=xx/sc,Y=yy/sc,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0,x1=(x0+1)%N,y1=(y0+1)%N;return(v[y0*N+x0]*(1-fx)+v[y0*N+x1]*fx)*(1-fy)+(v[y1*N+x0]*(1-fx)+v[y1*N+x1]*fx)*fy}};
  const n1=noise(2),n2=noise(8),n3=noise(32),n4=noise(4);
  for(let y=0;y<S;y++)for(let xx=0;xx<S;xx++){const t=.5*n1(xx,y)+.3*n2(xx,y)+.2*n3(xx,y);let a;
    if(kind==='fine')a=.6+.4*Math.min(1,Math.max(0,(t-.25)*1.7));
    else if(kind==='coarse')a=Math.min(1,Math.max(0,(t-.4)*3.4));
    else{const s2=.6*n4(xx*.25%S,y)+.4*t;a=Math.min(1,Math.max(0,(s2-.34)*5))}
    d[(y*S+xx)*4+3]=a*255}
  x.putImageData(id,0,0);return GRAINS[kind]=c}
function grainPat(c2d,kind,col){const key=kind+col;let p=PATS.get(key);
  if(!p){const g=grain(kind);p=mk(256,256);const x=p.getContext('2d');x.fillStyle=col;x.fillRect(0,0,256,256);x.globalCompositeOperation='destination-in';x.drawImage(g,0,0);PATS.set(key,p)}
  const pat=c2d.createPattern(p,'repeat');try{pat.setTransform(new DOMMatrix([.5,0,0,.5,0,0]))}catch(e){}return pat}

/* ---------- strokes, in page units ---------- */
function trace(c,o){c.beginPath();
  if(o.t==='line'){c.moveTo(o.p[0].x,o.p[0].y);c.lineTo(o.p[1].x,o.p[1].y)}
  else if(o.t==='ell')c.ellipse(o.cx,o.cy,o.rx,o.ry,0,0,Math.PI*2);
  else if(o.t==='rect')c.rect(o.x,o.y,o.w,o.h);
  else if(o.t==='poly'){c.moveTo(o.p[0].x,o.p[0].y);o.p.slice(1).forEach(q=>c.lineTo(q.x,q.y));c.closePath()}}
function walk(p,step,cb){if(p.length===1){cb(p[0][0],p[0][1],p[0][2],0);return}let carry=0;
  for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<1e-6)continue;const ang=Math.atan2(dy,dx);let t=carry;
    while(t<len){const u=t/len;cb(a[0]+dx*u,a[1]+dy*u,a[2]+(b[2]-a[2])*u,ang);t+=step}carry=t-len}}
function sprayOn(c,o,col){const R=mulberry32(o.seed||7),r0=o.sw/2;c.fillStyle=col;
  walk(o.p,Math.max(1.5,r0*.25),(x,y,f)=>{const r=r0*Math.max(.3,f),n=Math.round(4+r*.45);c.beginPath();
    for(let i=0;i<n;i++){const a=R()*6.2832,d=r*Math.sqrt(R()),s=.45+R()*1.1,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;c.moveTo(px+s,py);c.arc(px,py,s,0,6.2832)}c.fill()})}
function strandsOn(c,o,col,kind){const R=mulberry32(o.seed||9),r0=o.sw/2,fur=kind==='fur';c.strokeStyle=col;c.lineCap='round';
  walk(o.p,Math.max(1.2,r0*(fur?.16:.12)),(x,y,f,ang)=>{const r=r0*Math.max(.35,f);
    for(let i=0;i<(fur?2:1);i++){const off=(R()-.5)*r*(fur?1:.7),bx=x-Math.sin(ang)*off,by=y+Math.cos(ang)*off,
      a=fur?ang+(R()-.5)*.7:-Math.PI/2+(R()-.5)*.9,len=r*(fur?.6+R()*.9:.9+R()*1.7),ex=bx+Math.cos(a)*len,ey=by+Math.sin(a)*len,w=Math.max(.7,r*(fur?.07:.09)),
      bend=(R()-.5)*len*.35,mx=(bx+ex)/2-Math.sin(a)*bend,my=(by+ey)/2+Math.cos(a)*bend;
      c.lineWidth=w*.55;c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(mx,my,ex,ey);c.stroke();
      c.lineWidth=w;c.beginPath();c.moveTo(bx,by);c.lineTo((bx+mx)/2,(by+my)/2);c.stroke()}})}
function strokeOn(c,o,done,tint){const B=bOf(o.k),col=tint||(o.k==='eraser'?'#000000':colour(o.c));c.lineCap='round';c.lineJoin='round';
  if(o.t!=='free'){c.strokeStyle=col;c.lineWidth=o.sw;trace(c,o);c.stroke();return}
  if(B.kind==='spray')return sprayOn(c,o,col);
  if(B.kind==='fur'||B.kind==='grass')return strandsOn(c,o,col,B.kind);
  const ss=B.grain&&!tint?grainPat(c,B.grain,col):col;c.strokeStyle=c.fillStyle=ss;
  const p=o.p,n=p.length,tp=B.taper;
  const wd=i=>{let f=p[i][2]*o.sw;if(tp&&n>4){const e=Math.min(i,done?n-1-i:99);if(e<6)f*=.3+.7*e/6}return Math.max(f,.6)};
  if(n===1){c.beginPath();c.arc(p[0][0],p[0][1],Math.max(p[0][2]*o.sw,1)/2,0,Math.PI*2);c.fill();return}
  let a=p[0];
  for(let i=1;i<n-1;i++){const m=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(p[i][0],p[i][1],m[0],m[1]);c.lineWidth=wd(i);c.stroke();a=m}
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(p[n-1][0],p[n-1][1]);c.lineWidth=wd(n-1);c.stroke()}
function objBox(o){let x0,y0,x1,y1;
  if(o.t==='free'||o.t==='line'){const P=o.t==='free'?o.p.map(a=>({x:a[0],y:a[1]})):o.p;const b=bbox(P);x0=b.x;y0=b.y;x1=b.x+b.w;y1=b.y+b.h}
  else if(o.t==='ell'){x0=o.cx-o.rx;x1=o.cx+o.rx;y0=o.cy-o.ry;y1=o.cy+o.ry}
  else if(o.t==='rect'){x0=o.x;y0=o.y;x1=o.x+o.w;y1=o.y+o.h}
  else{const b=bbox(o.p);x0=b.x;y0=b.y;x1=b.x+b.w;y1=b.y+b.h}
  if(o.mx!=null){const a=2*o.mx-x1,b=2*o.mx-x0;x0=Math.min(x0,a);x1=Math.max(x1,b)}
  const B=bOf(o.k),k=B.kind==='spray'?1.2:B.kind==='fur'?2.2:B.kind==='grass'?2.9:B.blur?1.7:.75,pd=o.sw*k+6;
  x0=Math.max(0,x0-pd);y0=Math.max(0,y0-pd);x1=Math.min(DW,x1+pd);y1=Math.min(DH,y1+pd);
  if(x1<=x0||y1<=y0)return null;
  const X=Math.max(0,Math.floor(x0*RES)-OX),Y=Math.max(0,Math.floor(y0*RES)-OY),X1=Math.min(IW,Math.ceil(x1*RES)-OX),Y1=Math.min(IH,Math.ceil(y1*RES)-OY);
  if(X1<=X||Y1<=Y)return null;return{X,Y,W:X1-X,H:Y1-Y}}
function drawScr(o,done,tint){const b=objBox(o);if(!b)return null;sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(b.X,b.Y,b.W,b.H);
  sctx.setTransform(RES,0,0,RES,-OX,-OY);strokeOn(sctx,o,done,tint);
  if(o.mx!=null){sctx.setTransform(-RES,0,0,RES,2*o.mx*RES-OX,-OY);strokeOn(sctx,o,done,tint)}return b}
function paintStroke(tc,o,done){const b=drawScr(o,done);if(!b)return null;
  tc.save();tc.setTransform(1,0,0,1,0,0);tc.globalAlpha=o.op/100;
  if(o.k==='eraser')tc.globalCompositeOperation='destination-out';
  const B=bOf(o.k);if(B.blur&&'filter' in tc)tc.filter=`blur(${Math.max(1,o.sw*B.blur*RES).toFixed(1)}px)`;
  tc.drawImage(scr,b.X,b.Y,b.W,b.H,b.X,b.Y,b.W,b.H);tc.restore();return b}

/* ---------- everything a layer can hold ---------- */
function paintObj(tc,o,depth=0){
  switch(o.t){
    case 'text':if(o!==skipObj)drawText(tc,o);return;
    case 'move':applyMove(tc,o);return;
    case 'fill':legacyFill(tc,o);return;
    case 'fillr':paintFillR(tc,o);return;
    case 'img':paintImg(tc,o);return;
    case 'shape':paintShape(tc,o);return;
    case 'layer':paintNested(tc,o,depth);return}
  paintStroke(tc,o,true)}
const nestPool=[];
function paintNested(tc,o,depth){if(depth>4)return;let t=nestPool[depth];if(!t||t.width!==IW||t.height!==IH){t=nestPool[depth]=mk(IW,IH)}
  const x=t.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,IW,IH);for(const q of o.objs||[])paintObj(x,q,depth+1);
  tc.save();tc.setTransform(1,0,0,1,0,0);tc.globalAlpha=(o.op??100)/100;tc.globalCompositeOperation=GCO[o.blend]||'source-over';tc.drawImage(t,0,0);tc.restore()}

/* fills: the filled area is recorded when you tap, so undo and reopening give exactly the same result */
function floodMask(src,sx,sy,tol=110){const w=src.width,h=src.height;if(sx<0||sy<0||sx>=w||sy>=h)return null;
  const d=src.getContext('2d').getImageData(0,0,w,h).data,j0=(sy*w+sx)*4,r0=d[j0],g0=d[j0+1],b0=d[j0+2],a0=d[j0+3];
  const same=i=>{const j=i*4;return Math.abs(d[j]-r0)+Math.abs(d[j+1]-g0)+Math.abs(d[j+2]-b0)+2*Math.abs(d[j+3]-a0)<=tol};
  const m=new Uint8Array(w*h),stack=[sx,sy];let bx0=sx,bx1=sx,by0=sy,by1=sy;
  while(stack.length){const yy=stack.pop();let xx=stack.pop(),i=yy*w+xx;if(m[i])continue;
    while(xx>0&&!m[i-1]&&same(i-1)){xx--;i--}
    let up=false,dn=false;if(xx<bx0)bx0=xx;if(yy<by0)by0=yy;if(yy>by1)by1=yy;
    while(xx<w&&!m[i]&&same(i)){m[i]=1;
      if(yy>0){const u=i-w;if(!m[u]&&same(u)){if(!up){stack.push(xx,yy-1);up=true}}else up=false}
      if(yy<h-1){const q=i+w;if(!m[q]&&same(q)){if(!dn){stack.push(xx,yy+1);dn=true}}else dn=false}
      xx++;i++}
    if(xx-1>bx1)bx1=xx-1}
  const X=Math.max(0,bx0-2),Y=Math.max(0,by0-2),W=Math.min(w,bx1+3)-X,H=Math.min(h,by1+3)-Y,A=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)A[y*W+x]=m[(Y+y)*w+X+x];
  const g1=dil4(A,W,H),g2=dil4(g1,W,H),B=new Uint8Array(W*H);for(let i=0;i<W*H;i++)B[i]=g2[i]&&!A[i]?1:0;
  return{X,Y,W,H,A,B}}
function dil4(a,W,H){const b=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;b[i]=a[i]||(x>0&&a[i-1])||(x<W-1&&a[i+1])||(y>0&&a[i-W])||(y<H-1&&a[i+W])?1:0}return b}
function maskCanvas(M_,W,H,rgb){const c=mk(W,H),x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data;for(let i=0,j=0;i<W*H;i++,j+=4)if(M_[i]){d[j]=rgb[0];d[j+1]=rgb[1];d[j+2]=rgb[2];d[j+3]=255}x.putImageData(id,0,0);return c}
function rleEnc(m,W,H){const rows=[];for(let y=0;y<H;y++){const r=[];let x=0;while(x<W){if(m[y*W+x]){const s=x;while(x<W&&m[y*W+x])x++;r.push(s,x-s)}else x++}rows.push(r)}return rows}
function rleCanvas(rows,W,H,rgb){const c=mk(W,H),x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data;
  rows.forEach((r,y)=>{for(let i=0;i<r.length;i+=2){let j=(y*W+r[i])*4;for(let n=0;n<r[i+1];n++,j+=4){d[j]=rgb[0];d[j+1]=rgb[1];d[j+2]=rgb[2];d[j+3]=255}}});x.putImageData(id,0,0);return c}
function blitParts(tc,parts,op,sc){tc.save();tc.setTransform(1,0,0,1,0,0);tc.globalAlpha=op/100;tc.imageSmoothingQuality='high';
  for(const f of parts){tc.globalCompositeOperation='source-over';tc.drawImage(f.a,f.X*sc-OX,f.Y*sc-OY,f.W*sc,f.H*sc);tc.globalCompositeOperation='destination-over';tc.drawImage(f.b,f.X*sc-OX,f.Y*sc-OY,f.W*sc,f.H*sc)}tc.restore()}
function paintFillR(tc,o){let parts=frCache.get(o);if(!parts){const rgb=o.erase?[0,0,0]:rgbOf(o.c);parts=(o.parts||[]).map(p=>({X:p.X,Y:p.Y,W:p.W,H:p.H,a:rleCanvas(p.a,p.W,p.H,rgb),b:rleCanvas(p.b,p.W,p.H,rgb)}));frCache.set(o,parts)}
  if(o.erase){eraseParts(tc,parts,RES/(o.res||RES));return}
  blitParts(tc,parts,o.op,RES/(o.res||RES))}
/* rubber in "Tap colour" mode: the tapped area goes fully, its 2-pixel rim goes half way, which softens photo edges */
function eraseParts(tc,parts,sc){tc.save();tc.setTransform(1,0,0,1,0,0);tc.globalCompositeOperation='destination-out';tc.imageSmoothingQuality='high';
  for(const f of parts){tc.globalAlpha=1;tc.drawImage(f.a,f.X*sc-OX,f.Y*sc-OY,f.W*sc,f.H*sc);tc.globalAlpha=.5;tc.drawImage(f.b,f.X*sc-OX,f.Y*sc-OY,f.W*sc,f.H*sc)}tc.restore()}
function legacyFill(tc,o){let e=fillCache.get(o);if(!e){e=[];const rgb=rgbOf(o.c);
    for(const [x,y] of [[o.x,o.y]].concat(o.mx!=null&&Math.abs(o.mx-o.x)>1?[[2*o.mx-o.x,o.y]]:[])){const r=floodMask(tc.canvas,Math.round(x*RES),Math.round(y*RES));if(r)e.push({X:r.X,Y:r.Y,W:r.W,H:r.H,a:maskCanvas(r.A,r.W,r.H,rgb),b:maskCanvas(r.B,r.W,r.H,rgb)})}
    fillCache.set(o,e)}
  blitParts(tc,e,o.op,1)}

/* lasso moves */
function polyPath(c,poly){c.beginPath();poly.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath()}
function polyRect(poly,cw,ch){const b=bbox(P2(poly)),X=Math.max(0,Math.floor(b.x*RES)-2-OX),Y=Math.max(0,Math.floor(b.y*RES)-2-OY),X1=Math.min(cw,Math.ceil((b.x+b.w)*RES)+2-OX),Y1=Math.min(ch,Math.ceil((b.y+b.h)*RES)+2-OY);return X1>X&&Y1>Y?{X,Y,W:X1-X,H:Y1-Y}:null}
function liftFrom(src,poly){const r=polyRect(poly,src.width,src.height);if(!r)return null;const t=mk(r.W,r.H),c=t.getContext('2d');c.drawImage(src,r.X,r.Y,r.W,r.H,0,0,r.W,r.H);
  c.globalCompositeOperation='destination-in';c.setTransform(RES,0,0,RES,-r.X-OX,-r.Y-OY);polyPath(c,poly);c.fill();return{...r,img:t}}
function cutPoly(tc,poly){tc.save();tc.setTransform(RES,0,0,RES,-OX,-OY);tc.globalCompositeOperation='destination-out';polyPath(tc,poly);tc.fill();tc.restore()}
function applyMove(tc,o){const Lf=liftFrom(tc.canvas,o.poly);if(!Lf)return;if(o.mode!=='copy')cutPoly(tc,o.poly);if(o.mode==='del')return;
  tc.save();tc.setTransform(RES,0,0,RES,-OX,-OY);tc.transform(...o.m);tc.translate((Lf.X+OX)/RES,(Lf.Y+OY)/RES);tc.scale(1/RES,1/RES);tc.imageSmoothingQuality='high';tc.drawImage(Lf.img,0,0);tc.restore()}

/* text */
const FONTS={sans:['600','system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'],serif:['400','Georgia,"Times New Roman",serif'],hand:['400','"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive'],bold:['800','system-ui,-apple-system,"Segoe UI",Roboto,sans-serif']};
const fontOf=(f,size)=>{const F=FONTS[f]||FONTS.sans;return `${F[0]} ${size}px ${F[1]}`};
function drawText(tc,o,raw){tc.save();if(!raw)tc.setTransform(RES,0,0,RES,-OX,-OY);tc.globalAlpha*=o.op/100;tc.fillStyle=colour(o.c);tc.font=fontOf(o.font,o.size);tc.textBaseline='top';
  String(o.s).split('\n').forEach((l,i)=>tc.fillText(l,o.x,o.y+i*o.size*1.2));tc.restore()}
function textBox(o){sctx.save();sctx.font=fontOf(o.font,o.size);const ls=String(o.s).split('\n'),w=Math.max(o.size*.5,...ls.map(l=>sctx.measureText(l).width));sctx.restore();return{x:o.x,y:o.y,w,h:ls.length*o.size*1.2}}

/* images, stickers and shapes */
const polyD=pts=>'M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
const starD=(n,ro,ri)=>polyD(Array.from({length:n*2},(_,i)=>{const r=i%2?ri:ro,a=-Math.PI/2+i*Math.PI/n;return[50+Math.cos(a)*r,52+Math.sin(a)*r]}));
const ngonD=(n,r)=>polyD(Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[50+Math.cos(a)*r,50+Math.sin(a)*r]}));
const SHAPES=[['circle','Circle','M2 50a48 48 0 1 0 96 0a48 48 0 1 0-96 0Z'],['square','Rounded square','M18 4h64a14 14 0 0 1 14 14v64a14 14 0 0 1-14 14H18A14 14 0 0 1 4 82V18A14 14 0 0 1 18 4Z'],
 ['heart','Heart','M50 90C20 68 4 50 4 31 4 17 15 7 28 7c9 0 17 5 22 13C55 12 63 7 72 7c13 0 24 10 24 24 0 19-16 37-46 59Z'],['star','Star',starD(5,48,20)],['hex','Hexagon',ngonD(6,48)],
 ['tri','Triangle','M50 6L96 90H4Z'],['shield','Shield','M50 4l40 14v28c0 24-17 42-40 50C27 88 10 70 10 46V18Z'],
 ['badge','Scalloped badge',polyD(Array.from({length:192},(_,i)=>{const a=i/192*2*Math.PI,r=43+5*Math.cos(16*a);return[50+Math.cos(a)*r,50+Math.sin(a)*r]}))],
 ['bubble','Speech bubble','M14 8h72a10 10 0 0 1 10 10v44a10 10 0 0 1-10 10H44L24 92l4-20H14A10 10 0 0 1 4 62V18A10 10 0 0 1 14 8Z'],
 ['cloud','Cloud','M28 80C15 80 6 71 6 59c0-11 8-19 18-20 2-14 13-23 27-23 12 0 22 7 26 18 11 0 21 9 21 22 0 14-11 24-24 24Z'],
 ['arrow','Arrow','M4 38h56V16l36 34-36 34V62H4Z'],['banner','Banner','M2 30h96l-10 20 10 20H2l10-20Z']];
const path2=d=>{let p=p2d.get(d);if(!p){p=new Path2D(d);p2d.set(d,p)}return p};
function placeT(tc,o,raw){if(!raw)tc.setTransform(RES,0,0,RES,-OX,-OY);tc.translate(o.x+o.w/2,o.y+o.h/2);tc.rotate(o.r||0);tc.scale(o.flip?-1:1,1)}
function paintImg(tc,o,raw){const im=assetImgs.get(o.a);if(!im)return;tc.save();placeT(tc,o,raw);tc.globalAlpha*=(o.op??100)/100;tc.imageSmoothingQuality='high';tc.drawImage(im,-o.w/2,-o.h/2,o.w,o.h);tc.restore()}
function paintShape(tc,o,raw){tc.save();placeT(tc,o,raw);tc.scale(o.w/100,o.h/100);tc.translate(-50,-50);tc.globalAlpha*=(o.op??100)/100;tc.fillStyle=colour(o.c);tc.fill(path2(o.d));tc.restore()}

/* ---------- background removal for pictures (no AI: colour matching from the edges or from a tap) ---------- */
const BGT=[6,10,16,24,34,44,54,64,74,84,94,104];
const bgT=k=>BGT[Math.max(1,Math.min(12,k|0))-1];   // strength 1..12 -> colour distance; 1-3 separate near-black from dark backgrounds
function bgData(c){return c.getContext('2d').getImageData(0,0,c.width,c.height)}
function bgPalette(d,w,h){const px=[];const add=i=>{const j=i*4;if(d[j+3]>=16)px.push([d[j],d[j+1],d[j+2]])};
  const step=Math.max(1,Math.floor((w+h)/400));for(let x=0;x<w;x+=step){add(x);add((h-1)*w+x)}for(let y=0;y<h;y+=step){add(y*w);add(y*w+w-1)}
  if(!px.length)return[];let C=[px[0],px[Math.floor(px.length/3)],px[Math.floor(px.length*2/3)]].map(a=>a.slice());
  for(let it=0;it<8;it++){const S=C.map(()=>[0,0,0,0]);for(const p of px){let b=0,bd=1e9;C.forEach((c,k)=>{const q=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;if(q<bd){bd=q;b=k}});const s=S[b];s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++}
    C=S.map((s,k)=>s[3]?[s[0]/s[3],s[1]/s[3],s[2]/s[3]]:C[k])}
  const n=C.map(()=>0);for(const p of px){let b=0,bd=1e9;C.forEach((c,k)=>{const q=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;if(q<bd){bd=q;b=k}});n[b]++}
  return C.filter((c,k)=>n[k]>=px.length*.08)}
function bgDistFn(d,pal){return i=>{const j=i*4;if(d[j+3]<16)return 0;let m=1e9;for(const c of pal){const q=(d[j]-c[0])**2+(d[j+1]-c[1])**2+(d[j+2]-c[2])**2;if(q<m)m=q}return Math.sqrt(m)}}
/* grow from seeds over pixels close to the background colours, then feather a 2-pixel rim */
function bgGrow(c,seeds,dist,T){const w=c.width,h=c.height,id=bgData(c),d=id.data,N=w*h,M=new Uint8Array(N),Q=new Int32Array(N);let qh=0,qt=0;
  for(const i of seeds)if(!M[i]&&dist(i)<=T){M[i]=1;Q[qt++]=i}
  while(qh<qt){const i=Q[qh++],x=i%w;
    if(x>0&&!M[i-1]&&dist(i-1)<=T){M[i-1]=1;Q[qt++]=i-1}if(x<w-1&&!M[i+1]&&dist(i+1)<=T){M[i+1]=1;Q[qt++]=i+1}
    if(i>=w&&!M[i-w]&&dist(i-w)<=T){M[i-w]=1;Q[qt++]=i-w}if(i<N-w&&!M[i+w]&&dist(i+w)<=T){M[i+w]=1;Q[qt++]=i+w}}
  if(!qt)return 0;let rim=new Uint8Array(N);
  for(let i=0;i<N;i++)if(!M[i]){const x=i%w;if((x>0&&M[i-1])||(x<w-1&&M[i+1])||(i>=w&&M[i-w])||(i<N-w&&M[i+w]))rim[i]=1}
  for(let i=0;i<N;i++){if(M[i]){d[i*4+3]=0;continue}if(rim[i]){const k=Math.max(0,Math.min(1,(dist(i)-T)/(T*.9+8)));d[i*4+3]=Math.round(d[i*4+3]*(.35+.65*k))}}
  c.getContext('2d').putImageData(id,0,0);return qt}
function bgAuto(c,k){const w=c.width,h=c.height,d=bgData(c).data,pal=bgPalette(d,w,h);if(!pal.length)return 0;
  const seeds=[];for(let x=0;x<w;x++){seeds.push(x,(h-1)*w+x)}for(let y=0;y<h;y++){seeds.push(y*w,y*w+w-1)}
  return bgGrow(c,seeds,bgDistFn(d,pal),bgT(k))}
function bgTap(c,x,y,k){const w=c.width,h=c.height;x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return 0;
  const d=bgData(c).data,j=(y*w+x)*4;if(d[j+3]<16)return 0;return bgGrow(c,[y*w+x],bgDistFn(d,[[d[j],d[j+1],d[j+2]]]),bgT(k))}
function bgCopy(src,w,h){const c=mk(w,h),x=c.getContext('2d');x.drawImage(src,0,0,w,h);return c}

/* ---------- layers ---------- */
let lseq=0;const newLid=()=>'L'+Date.now().toString(36)+(lseq++).toString(36);
function mkLayer(m){const l={id:m.id||newLid(),name:m.name||'Layer',visible:m.visible!==false,locked:!!m.locked,opacity:m.opacity??100,blend:GCO[m.blend]?m.blend:'normal',objs:m.objs||[],cv:mk(IW,IH),built:null};l.cx=l.cv.getContext('2d');return l}
const AL=()=>L.find(l=>l.id===act)||L[L.length-1];
const metaOf=l=>({id:l.id,name:l.name,visible:l.visible,locked:l.locked,opacity:l.opacity,blend:l.blend,objs:l.objs});
function buildLayer(l){l.cx.setTransform(1,0,0,1,0,0);l.cx.clearRect(0,0,IW,IH);for(const o of l.objs)paintObj(l.cx,o);l.built=l.objs}
function ensureBuilt(){for(const l of L)if(l.built!==l.objs)buildLayer(l)}
function setDoc(page){[DW,DH]=DOCS[page]||DOCS.landscape;IW=Math.round(DW*RES);IH=Math.round(DH*RES);
  for(const c of [scr,work]){c.width=IW;c.height=IH}comp=null;nestPool.length=0;for(const l of L){l.cv.width=IW;l.cv.height=IH;l.built=null}}
const snapshot=()=>({layers:L.map(metaOf),act});
function pushUndo(){undo.push(snapshot());if(undo.length>120)undo.shift();redo=[]}
function restore(s){const old=new Map(L.map(l=>[l.id,l]));L=s.layers.map(m=>{const e=old.get(m.id);if(e){Object.assign(e,m);return e}return mkLayer(m)});act=s.act;if(!L.some(l=>l.id===act))act=L[L.length-1].id;ensureBuilt()}
function after(){sync();draw();dirty();layersSoon()}
function commitObjs(l,next,added){pushUndo();l.objs=next;if(added){paintObj(l.cx,added);l.built=next}else buildLayer(l);after()}
function commitMeta(fn){pushUndo();fn();ensureBuilt();after()}
function doUndo(){if(flt){if(flt.bg&&flt.bg.hist.length){bgUndo();return}bgEnd(false);flt=null;sync();draw();return}if(sel){cancelSel();return}if(textEd)commitText();if(!undo.length)return;redo.push(snapshot());restore(undo.pop());after();if(cutMode){cutOut=null;runCut()}}
function doRedo(){if(sel||textEd||flt)return;if(!redo.length)return;undo.push(snapshot());restore(redo.pop());after();if(cutMode){cutOut=null;runCut()}}
function editable(){const l=AL();if(!l.visible){toast('This layer is hidden — show it to draw on it');return null}if(l.locked){toast('This layer is locked');return null}return l}
function compositeAll(){if(!comp||comp.width!==IW||comp.height!==IH)comp=mk(IW,IH);const c=comp.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,IW,IH);
  for(const l of L)if(l.visible){c.globalAlpha=l.opacity/100;c.globalCompositeOperation=GCO[l.blend];c.drawImage(l.cv,0,0)}c.globalAlpha=1;c.globalCompositeOperation='source-over';return comp}
function exportCanvas(transparent){const e=mk(IW,IH),c=e.getContext('2d');if(!transparent){c.fillStyle=PAPER;c.fillRect(0,0,IW,IH)}
  for(const l of L)if(l.visible){c.globalAlpha=l.opacity/100;c.globalCompositeOperation=GCO[l.blend];c.drawImage(l.cv,0,0)}return e}
function thumbOf(){const w=360,h=Math.round(w*DH/DW),t=mk(w,h),c=t.getContext('2d');c.fillStyle=PAPER;c.fillRect(0,0,w,h);c.imageSmoothingQuality='high';
  for(const l of L)if(l.visible){c.globalAlpha=l.opacity/100;c.globalCompositeOperation=GCO[l.blend];c.drawImage(l.cv,0,0,w,h)}return t.toDataURL('image/jpeg',.8)}

/* ---------- screen ---------- */
let raf=0;function draw(){if(raf)return;raf=requestAnimationFrame(render)}
function paperOn(c,lw){const paper=D?D.paper:'plain';c.fillStyle=PAPER;c.fillRect(0,0,DW,DH);c.strokeStyle=c.fillStyle=RULE;c.lineWidth=lw;const g=32;
  if(paper==='grid'){c.beginPath();for(let x=g;x<DW;x+=g){c.moveTo(x,0);c.lineTo(x,DH)}for(let y=g;y<DH;y+=g){c.moveTo(0,y);c.lineTo(DW,y)}c.stroke()}
  if(paper==='dots'){c.beginPath();for(let x=g;x<DW;x+=g)for(let y=g;y<DH;y+=g){c.moveTo(x+lw*1.6,y);c.arc(x,y,lw*1.6,0,7)}c.fill()}
  if(paper==='lines'){c.beginPath();for(let y=g*2;y<DH;y+=g){c.moveTo(0,y);c.lineTo(DW,y)}c.stroke()}}
function render(){raf=0;if(!SW||!D)return;const s=view.s,det=detailFor();
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,SW,SH);
  ctx.save();ctx.translate(view.x,view.y);ctx.scale(s,s);if(view.r){ctx.translate(DW/2,DH/2);ctx.rotate(view.r);ctx.translate(-DW/2,-DH/2)}
  ctx.save();ctx.shadowColor='rgba(0,0,0,.22)';ctx.shadowBlur=24;ctx.shadowOffsetY=6;ctx.fillStyle=PAPER;ctx.fillRect(0,0,DW,DH);ctx.restore();
  paperOn(ctx,1/s);ctx.beginPath();ctx.rect(0,0,DW,DH);ctx.clip();
  if(det){ctx.imageSmoothingQuality='high';ctx.drawImage(det.c,det.rx,det.ry,det.rw,det.rh)}
  else{
  if(!cutMode||((cut.mode==='outline'||cut.mode==='colours')&&cut.src==='photo'))drawRef(ctx);
  ctx.imageSmoothingQuality='high';if(cutMode)ctx.globalAlpha=.22;
  for(const l of L){if(!l.visible)continue;const a=(cutMode?.22:1)*l.opacity/100;ctx.globalAlpha=a;ctx.globalCompositeOperation=GCO[l.blend];let src=l.cv;
    if(l.id===act){if(sel)src=sel.base;
      if(cur){wctx.setTransform(1,0,0,1,0,0);wctx.clearRect(0,0,IW,IH);wctx.drawImage(src,0,0);
        let b=objBox(cur);if(b&&lastBox){const X=Math.min(b.X,lastBox.X),Y=Math.min(b.Y,lastBox.Y);sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(X,Y,Math.max(b.X+b.W,lastBox.X+lastBox.W)-X,Math.max(b.Y+b.H,lastBox.Y+lastBox.H)-Y)}
        lastBox=paintStroke(wctx,cur,false)||lastBox;src=work}}
    ctx.drawImage(src,0,0,DW,DH);
    if(l.id===act){if(sel){ctx.save();ctx.transform(...sel.m);ctx.translate(sel.L.X/RES,sel.L.Y/RES);ctx.scale(1/RES,1/RES);ctx.drawImage(sel.L.img,0,0);ctx.restore();
        if(sel.texts){ctx.save();ctx.transform(...sel.m);sel.texts.forEach(t=>drawText(ctx,t,true));ctx.restore()}}
      if(textDrag)drawText(ctx,textDrag.o,true);
      if(flt){ctx.save();if(flt.o.t==='img')paintImg(ctx,flt.o,true);else paintShape(ctx,flt.o,true);ctx.restore()}}}
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.restore();overlays();if(!det)wantDetail()
  if(st.mirror&&!cutMode){ctx.save();ctx.strokeStyle=ACC;ctx.globalAlpha=.5;ctx.setLineDash([6,8]);ctx.lineWidth=1.2;ctx.beginPath();const a1=toScr({x:DW/2,y:0}),a2=toScr({x:DW/2,y:DH});ctx.moveTo(a1.x,a1.y);ctx.lineTo(a2.x,a2.y);ctx.stroke();ctx.restore()}
  const sz=getSet().size;
  if(hover&&sz&&!cutMode&&(sz*s>8||st.tool==='eraser')&&!pan&&!pinch&&!['text','lasso','hand','fill'].includes(st.tool)&&!(st.tool==='eraser'&&st.emode==='tap')&&!photoAdjust&&!flt){ctx.beginPath();ctx.arc(hover.x,hover.y,Math.max(2,sz*s/2),0,7);ctx.strokeStyle='rgba(28,28,30,.55)';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(hover.x,hover.y,Math.max(2,sz*s/2)+1,0,7);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.stroke()}}
function overlays(){const S=toScr;ctx.save();
  const dash=(pts,close)=>{ctx.beginPath();pts.forEach((q,i)=>{const p=S(q);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)});if(close)ctx.closePath();
    ctx.setLineDash([]);ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.stroke();ctx.setLineDash([6,5]);ctx.lineWidth=1.4;ctx.strokeStyle=ACC;ctx.stroke()};
  const handles=(t,r,b)=>{ctx.setLineDash([]);ctx.strokeStyle=ACC;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(t.x,t.y);ctx.lineTo(r.x,r.y);ctx.stroke();
    for(const q of [r,b]){ctx.beginPath();ctx.arc(q.x,q.y,9,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2;ctx.stroke()}};
  if(lasso&&lasso.length>1)dash(P2(lasso),false);
  if(sel){dash(sel.poly.map(a=>M.ap(sel.m,{x:a[0],y:a[1]})),true);const h=selHandles();handles(S(h.top),S(h.rot),S(h.br))}
  if(flt){const h=fltHandles(flt.o);dash(h.corners,true);handles(S(h.top),S(h.rot),S(h.br))}
  if(photoAdjust&&D&&D.ref){const R=D.ref,c={x:R.x+R.w/2,y:R.y+R.h/2},co=Math.cos(R.r),si=Math.sin(R.r),rot=q=>({x:c.x+(q.x-c.x)*co-(q.y-c.y)*si,y:c.y+(q.x-c.x)*si+(q.y-c.y)*co});
    dash([{x:R.x,y:R.y},{x:R.x+R.w,y:R.y},{x:R.x+R.w,y:R.y+R.h},{x:R.x,y:R.y+R.h}].map(rot),true)}
  if(cutMode&&cutOut){ctx.lineJoin='round';cutOut.forEach((o,i)=>{if(!o.inc||(cut.show>=0&&cut.show!==i))return;const col=previewCol(o.col);
    for(const pass of [[3.6,'rgba(255,255,255,.9)'],[1.5,col]]){ctx.lineWidth=pass[0];ctx.strokeStyle=pass[1];ctx.beginPath();
      for(const p of o.paths){p.pts.forEach((q,j)=>{const a=S(q);j?ctx.lineTo(a.x,a.y):ctx.moveTo(a.x,a.y)});if(p.closed)ctx.closePath()}ctx.stroke()}})}
  ctx.restore();if(textEd)positionText()}
function previewCol(c){const [r,g,b]=rgbOf(c),lum=.299*r+.587*g+.114*b;return lum>200?'#8c8a85':c}

/* ---------- view: zoom and pan ---------- */
const clampS=v=>Math.max(.1,Math.min(8,v));
function insets(){const ph=SW<=760,rp=st.lpOpen&&!ph&&!cutMode?272:0;
  if(cutMode){const h=$('cutp').offsetHeight||200;return ph?{l:10,r:10,t:h+14,b:60}:{l:28,r:28,t:h+26,b:28}}
  return ph?{l:10,r:10,t:104,b:130}:{l:68,r:28+rp,t:66,b:70}}
/* page <-> screen, with the page turned by view.r about its centre */
function toScr(q){const s=view.s,r=view.r||0,c=Math.cos(r),n=Math.sin(r),dx=q.x-DW/2,dy=q.y-DH/2;return{x:view.x+s*(DW/2+dx*c-dy*n),y:view.y+s*(DH/2+dx*n+dy*c)}}
function toDocS(p){const s=view.s,r=view.r||0,c=Math.cos(r),n=Math.sin(r),u=(p.x-view.x)/s-DW/2,v=(p.y-view.y)/s-DH/2;return{x:DW/2+u*c+v*n,y:DH/2-u*n+v*c}}
function placeView(q,p){const t=toScr(q);view.x+=p.x-t.x;view.y+=p.y-t.y}
function fit(){if(!SW)return;const m=insets(),aw=Math.max(100,SW-m.l-m.r),ah=Math.max(100,SH-m.t-m.b),r=view.r||0,c=Math.abs(Math.cos(r)),n=Math.abs(Math.sin(r));
  view.s=clampS(Math.min(aw/(DW*c+DH*n),ah/(DW*n+DH*c)));view.x=m.l+aw/2-view.s*DW/2;view.y=m.t+ah/2-view.s*DH/2;autoFit=true;syncZoom();draw()}
function keepOn(){const k=80,P=[[0,0],[DW,0],[DW,DH],[0,DH]].map(([x,y])=>toScr({x,y})),xs=P.map(p=>p.x),ys=P.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  if(x0>SW-k)view.x-=x0-(SW-k);if(x1<k)view.x+=k-x1;if(y0>SH-k)view.y-=y0-(SH-k);if(y1<k)view.y+=k-y1}
function zoomAt(f,sx,sy){const q=toDocS({x:sx,y:sy});view.s=clampS(view.s*f);placeView(q,{x:sx,y:sy});autoFit=false;keepOn();syncZoom();draw()}
const normA=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
function turnPage(deg){const p={x:SW/2,y:SH/2},q=toDocS(p);view.r=normA((view.r||0)+deg*Math.PI/180);if(Math.abs(view.r)<.02)view.r=0;placeView(q,p);autoFit=false;keepOn();syncZoom();draw()}
function straighten(){view.r=0;fit()}
function syncZoom(){$('zpct').textContent=Math.round(view.s*100)+'%';const d=Math.round((view.r||0)*180/Math.PI);$('zang').textContent=(d>0?'+':'')+d+'°';$('zang').classList.toggle('hide',!d)}
const ro=new ResizeObserver(()=>{const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;SW=r.width;SH=r.height;dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=Math.round(SW*dpr);cv.height=Math.round(SH*dpr);if(autoFit)fit();else{keepOn();draw()}});
ro.observe(stage);

/* ---------- sharp close-up: when zoomed in past the canvas resolution and nothing is moving,
   replay the visible part of the page at screen resolution. Lasso moves and old-style fills are pixel
   operations, so a layer holding them is shown from its normal canvas instead. */
let detC=null,detT=0,detBuilding=false;
const legacyOps=objs=>objs.some(o=>o.t==='fill'||(o.t==='layer'&&legacyOps(o.objs||[])));
function moveBox(objs,b){for(const o of objs){if(o.t==='move'){const q=bbox(P2(o.poly));b=b?{x0:Math.min(b.x0,q.x),y0:Math.min(b.y0,q.y),x1:Math.max(b.x1,q.x+q.w),y1:Math.max(b.y1,q.y+q.h)}:{x0:q.x,y0:q.y,x1:q.x+q.w,y1:q.y+q.h}}else if(o.t==='layer')b=moveBox(o.objs||[],b)}return b}
function detailKey(){return[Math.round(view.x*10),Math.round(view.y*10),Math.round(view.s*1e4),Math.round((view.r||0)*1e4),dpr,SW,SH,D.page,D.paper,D.ref?[D.ref.x,D.ref.y,D.ref.w,D.ref.h,D.ref.r,D.ref.op,D.ref.flip,D.ref.mode].join():''].join('|')}
function detailOK(){return!LOWMEM&&D&&!cutMode&&!cur&&!sel&&!flt&&!textDrag&&!textEd&&!photoAdjust&&!pinch&&!pan&&view.s*dpr>RES0*1.2}
function detailFor(){if(!detC||!detailOK())return null;if(detC.key!==detailKey()||detC.L.length!==L.length||detC.L.some((x,i)=>x.l!==L[i]||x.objs!==L[i].objs||x.v!==L[i].visible||x.o!==L[i].opacity||x.b!==L[i].blend))return null;return detC}
function wantDetail(){clearTimeout(detT);if(!detailOK())return;detT=setTimeout(()=>{if(!detailOK()||detailFor())return;try{buildDetail()}catch(e){logErr('closeup: '+e);detC=null}draw()},160)}
/* replay objs for the page area x0..x1, y0..y1 at R device pixels per page unit; returns {c,ox,oy} */
function renderRegion(objs,x0,y0,x1,y1,R){const ox=Math.floor(x0*R),oy=Math.floor(y0*R),W=Math.ceil(x1*R)-ox,H=Math.ceil(y1*R)-oy;
  const sv={RES,OX,OY,IW,IH,scr,sctx},c=mk(W,H),x=c.getContext('2d'),s2=mk(W,H);
  try{RES=R;OX=ox;OY=oy;IW=W;IH=H;scr=s2;sctx=s2.getContext('2d');nestPool.length=0;for(const o of objs)paintObj(x,o)}
  finally{RES=sv.RES;OX=sv.OX;OY=sv.OY;IW=sv.IW;IH=sv.IH;scr=sv.scr;sctx=sv.sctx;nestPool.length=0}
  return{c,ox,oy,R}}
function buildDetail(){const P=[[0,0],[SW,0],[SW,SH],[0,SH]].map(([x,y])=>toDocS({x,y}));
  const rx0=Math.max(0,Math.min(...P.map(p=>p.x))),ry0=Math.max(0,Math.min(...P.map(p=>p.y))),rx1=Math.min(DW,Math.max(...P.map(p=>p.x))),ry1=Math.min(DH,Math.max(...P.map(p=>p.y)));
  if(rx1<=rx0||ry1<=ry0){detC=null;return}
  let R2=Math.min(view.s*dpr,RES0*6);const area=(rx1-rx0)*(ry1-ry0);if(area*R2*R2>16e6)R2=Math.sqrt(16e6/area);if(R2<=RES0*1.05){detC=null;return}
  const ox=Math.floor(rx0*R2),oy=Math.floor(ry0*R2),W=Math.ceil(rx1*R2)-ox,H=Math.ceil(ry1*R2)-oy;
  const c=mk(W,H),cx=c.getContext('2d'),tmp=mk(W,H),tx=tmp.getContext('2d');
  cx.setTransform(R2,0,0,R2,-ox,-oy);paperOn(cx,1/view.s);drawRef(cx);
  for(const l of L){if(!l.visible)continue;tx.setTransform(1,0,0,1,0,0);tx.globalAlpha=1;tx.globalCompositeOperation='source-over';tx.clearRect(0,0,W,H);
    const mb=legacyOps(l.objs)?null:moveBox(l.objs);let done=false;
    if(!legacyOps(l.objs)&&!mb){const r=renderRegion(l.objs,ox/R2,oy/R2,(ox+W)/R2,(oy+H)/R2,R2);tx.drawImage(r.c,0,0);done=true}
    else if(mb){// lasso moves pick up pixels from where they started, so draw that area too
      const u={x0:Math.max(0,Math.min(rx0,mb.x0)),y0:Math.max(0,Math.min(ry0,mb.y0)),x1:Math.min(DW,Math.max(rx1,mb.x1)),y1:Math.min(DH,Math.max(ry1,mb.y1))},ua=(u.x1-u.x0)*(u.y1-u.y0);
      const R3=Math.min(R2,Math.sqrt(24e6/ua));if(R3>RES0*1.05){const r=renderRegion(l.objs,u.x0,u.y0,u.x1,u.y1,R3);
        tx.drawImage(r.c,ox/R2*R3-r.ox,oy/R2*R3-r.oy,W/R2*R3,H/R2*R3,0,0,W,H);done=true}}
    if(!done)tx.drawImage(l.cv,ox/R2*RES,oy/R2*RES,W/R2*RES,H/R2*RES,0,0,W,H);
    cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=l.opacity/100;cx.globalCompositeOperation=GCO[l.blend];cx.drawImage(tmp,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  detC={c,rx:ox/R2,ry:oy/R2,rw:W/R2,rh:H/R2,key:detailKey(),L:L.map(l=>({l,objs:l.objs,v:l.visible,o:l.opacity,b:l.blend}))}}
/* ---------- lasso selections (active layer) ---------- */
function textsIn(l,poly){const P=poly.map(a=>({x:a[0],y:a[1]}));return l.objs.filter(o=>o.t==='text'&&(()=>{const b=textBox(o);return[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]].every(([x,y])=>inPoly({x,y},P))})())}
function startSel(poly,mode='move',m=M.I()){const l=AL(),tx=textsIn(l,poly);let src=l.cv;
  if(tx.length){src=mk(IW,IH);const x=src.getContext('2d');for(const o of l.objs)if(!tx.includes(o))paintObj(x,o)}
  const Lf=liftFrom(src,poly);if(!Lf&&!tx.length)return;const base=mk(IW,IH),bc=base.getContext('2d');bc.drawImage(src,0,0);if(mode!=='copy')cutPoly(bc,poly);
  if(tx.length&&mode==='copy')for(const o of tx)drawText(bc,o);
  sel={poly,L:Lf||{X:0,Y:0,W:1,H:1,img:mk(1,1)},base,m,mode,box:bbox(P2(poly)),lid:l.id,texts:tx.length?tx:null};$('note').textContent='';sync();draw()}
const textSafe=m=>Math.abs(m[1])<1e-3&&Math.abs(m[2])<1e-3&&m[0]>0&&m[3]>0&&Math.abs(m[0]-m[3])<1e-3;
const movedText=(t,m)=>{const p=M.ap(m,{x:t.x,y:t.y});return{...t,x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10,size:Math.max(4,Math.round(t.size*m[0]*10)/10)}};
function selCentre(){const b=sel.box;return M.ap(sel.m,{x:b.x+b.w/2,y:b.y+b.h/2})}
function selHandles(){const b=sel.box,m=sel.m,br=M.ap(m,{x:b.x+b.w,y:b.y+b.h}),top=M.ap(m,{x:b.x+b.w/2,y:b.y}),c=selCentre(),ux=top.x-c.x,uy=top.y-c.y,ul=Math.hypot(ux,uy)||1;
  return{br,top,rot:{x:top.x+ux/ul*34/view.s,y:top.y+uy/ul*34/view.s}}}
function commitSel(){if(!sel)return;const s=sel;sel=null;selDrag=null;const id=s.m.every((v,i)=>Math.abs(v-[1,0,0,1,0,0][i])<1e-4);
  const l=L.find(x=>x.id===s.lid);if(id||!l){sync();draw();return}const o={t:'move',poly:s.poly,m:s.m.map(v=>Math.round(v*1e4)/1e4),mode:s.mode};
  if(s.texts&&textSafe(s.m)){const keep=s.mode==='copy'?l.objs:l.objs.filter(x=>!s.texts.includes(x));commitObjs(l,keep.concat([o],s.texts.map(t=>movedText(t,s.m))),o);return}
  if(s.texts)toast('Turned or flipped text becomes part of the picture. Undo to keep it as text.','Undo',doUndo);
  commitObjs(l,l.objs.concat([o]),o)}
function cancelSel(){sel=null;selDrag=null;sync();draw()}
function delSel(){if(!sel)return;const s=sel;sel=null;selDrag=null;const l=L.find(x=>x.id===s.lid);if(s.mode==='copy'||!l){sync();draw();return}const o={t:'move',poly:s.poly,m:M.I(),mode:'del'};commitObjs(l,l.objs.filter(x=>!(s.texts||[]).includes(x)).concat([o]),o);toast('Selection deleted','Undo',doUndo)}
function flipSel(){if(!sel)return;sel.m=about(selCentre(),M.S(-1,1),sel.m);draw()}
function dupSel(){if(!sel)return;const s=sel;commitSel();const poly=s.poly.map(a=>{const q=M.ap(s.m,{x:a[0],y:a[1]});return[r1(q.x),r1(q.y)]});startSel(poly,'copy',M.T(30,30));if(sel)toast('Copied — drag it into place')}
async function stickerFromSel(){if(!sel)return;let im=sel.L.img;if(sel.texts){const r=sel.texts.map(textBox).concat([{x:sel.L.X/RES,y:sel.L.Y/RES,w:sel.L.W/RES,h:sel.L.H/RES}]),X0=Math.min(...r.map(b=>b.x)),Y0=Math.min(...r.map(b=>b.y)),X1=Math.max(...r.map(b=>b.x+b.w)),Y1=Math.max(...r.map(b=>b.y+b.h));
    const t2=mk(Math.ceil((X1-X0)*RES)+2,Math.ceil((Y1-Y0)*RES)+2),x2=t2.getContext('2d');x2.drawImage(sel.L.img,sel.L.X-X0*RES,sel.L.Y-Y0*RES);x2.setTransform(RES,0,0,RES,-X0*RES,-Y0*RES);sel.texts.forEach(t=>drawText(x2,t,true));im=t2}
  const w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0){toast('Nothing to save in that selection');return}const t=mk(x1-x0+1,y1-y0+1);t.getContext('2d').drawImage(im,-x0,-y0);
  await dbPut({id:newId(),name:'Sticker '+when(Date.now()),src:t.toDataURL('image/png'),w:t.width/RES,h:t.height/RES,created:Date.now()},'stickers').catch(e=>logErr(e));
  toast('Saved to your stickers — find them under Insert')}

/* ---------- placing images, stickers and shapes ---------- */
function fltHandles(o){const c={x:o.x+o.w/2,y:o.y+o.h/2},co=Math.cos(o.r||0),si=Math.sin(o.r||0),R_=q=>({x:c.x+(q.x-c.x)*co-(q.y-c.y)*si,y:c.y+(q.x-c.x)*si+(q.y-c.y)*co});
  const corners=[{x:o.x,y:o.y},{x:o.x+o.w,y:o.y},{x:o.x+o.w,y:o.y+o.h},{x:o.x,y:o.y+o.h}].map(R_),top=R_({x:c.x,y:o.y}),ux=top.x-c.x,uy=top.y-c.y,ul=Math.hypot(ux,uy)||1;
  return{c,corners,br:corners[2],top,rot:{x:top.x+ux/ul*34/view.s,y:top.y+uy/ul*34/view.s}}}
function startFloat(o){commitText();commitSel();flt={o,label:$('fName').textContent};$('note').textContent='';sync();draw()}
function commitFloat(){if(!flt)return;bgEnd(true);const o=flt.o;flt=null;fltDrag=null;const l=editable();if(!l){sync();draw();return}
  for(const k of ['x','y','w','h'])o[k]=r1(o[k]);o.r=Math.round((o.r||0)*1e4)/1e4;commitObjs(l,l.objs.concat([o]),o)}
async function loadAsset(id,src){if(assetImgs.has(id))return assetImgs.get(id);const im=new Image();await new Promise(r=>{im.onload=r;im.onerror=r;im.src=src});if(im.naturalWidth)assetImgs.set(id,im);return im}
async function insertImageFile(f){if(!f||!/^image\//.test(f.type)||!D)return;
  try{const im=new Image(),u=URL.createObjectURL(f);await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=u});
    const k=Math.min(1,2000/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),c=mk(w,h);c.getContext('2d').drawImage(im,0,0,w,h);URL.revokeObjectURL(u);
    const png=/png|webp|gif|svg/.test(f.type),src=png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.9);await placeAsset(newId(),src,w,h,'Placing image')}
  catch(e){toast('That file couldn’t be opened as a picture');logErr('insert: '+e)}}
async function placeAsset(id,src,w,h,label,nat){D.assets=D.assets||{};D.assets[id]=src;await loadAsset(id,src);
  const sc=nat?Math.min(1,DW*.9/w,DH*.9/h):Math.min(DW*.6/w,DH*.6/h,4);$('fName').textContent=label;startFloat({t:'img',a:id,x:(DW-w*sc)/2,y:(DH-h*sc)/2,w:w*sc,h:h*sc,r:0,flip:false,op:100})}
function placeShape(sh){const c=st.c==='#ffffff'?'ink':st.c,z=Math.min(DW,DH)*.3;$('fName').textContent='Placing '+sh[1].toLowerCase();
  startFloat({t:'shape',d:sh[2],x:(DW-z)/2,y:(DH-z)/2,w:z,h:z,r:0,flip:false,c,op:100})}

/* ---------- remove background while placing a picture ---------- */
function bgBegin(){const o=flt.o,im=assetImgs.get(o.a);if(o.t!=='img'||!im)return false;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
  const c=bgCopy(im,w,h),tid='bg-'+newId();assetImgs.set(tid,c);flt.bg={on:true,c,tid,orig:o.a,hist:[],ops:[]};o.a=tid;return true}
function bgSave(op){const b=flt.bg;b.hist.push(bgCopy(b.c,b.c.width,b.c.height));b.ops.push(op)}
function bgPut(src){const b=flt.bg,x=b.c.getContext('2d');x.clearRect(0,0,b.c.width,b.c.height);x.drawImage(src,0,0)}
function bgRunAuto(rerun){const b=flt.bg;if(rerun)bgPut(b.hist[0]);else bgSave('auto');const n=bgAuto(b.c,st.bgTol);
  if(!n){if(!rerun){b.hist.pop();b.ops.pop()}toast('No plain background found round the edges. Tap the parts you want to remove.')}
  else if(!rerun)toast('Background removed. Tap any leftovers to remove them too.');sync();draw()}
function bgTapAt(p){const o=flt.o,b=flt.bg,a=-(o.r||0),dx=p.x-(o.x+o.w/2),dy=p.y-(o.y+o.h/2);let u=dx*Math.cos(a)-dy*Math.sin(a);const v=dx*Math.sin(a)+dy*Math.cos(a);if(o.flip)u=-u;
  bgSave('tap');const n=bgTap(b.c,(u/o.w+.5)*b.c.width,(v/o.h+.5)*b.c.height,st.bgTol);if(!n){b.hist.pop();b.ops.pop();toast('Nothing left to remove there')}sync();draw()}
function bgUndo(){const b=flt.bg;bgPut(b.hist.pop());b.ops.pop();sync();draw()}
function bgEnd(keep){const b=flt&&flt.bg;if(!b)return;assetImgs.delete(b.tid);
  if(keep&&b.hist.length){const c=bgTrim(b.c,flt.o),id=newId();D.assets=D.assets||{};D.assets[id]=c.toDataURL('image/png');assetImgs.set(id,c);flt.o.a=id}else flt.o.a=b.orig;flt.bg=null}
/* after removing a background, cut away the empty margins and grow the picture back to a normal placing size, keeping its centre */
function bgTrim(c,o){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return c;const cw=x1-x0+1,ch=y1-y0+1;if(cw>w*.92&&ch>h*.92)return c;
  const t=mk(cw,ch);t.getContext('2d').drawImage(c,x0,y0,cw,ch,0,0,cw,ch);
  const sx=o.w/w,sy=o.h/h;let u=((x0+x1+1)/2-w/2)*sx;const v=((y0+y1+1)/2-h/2)*sy;if(o.flip)u=-u;const r=o.r||0;
  const cx=o.x+o.w/2+u*Math.cos(r)-v*Math.sin(r),cy=o.y+o.h/2+u*Math.sin(r)+v*Math.cos(r);
  let nw=cw*sx,nh=ch*sy;const grow=Math.min(DW*.6/nw,DH*.6/nh);if(grow>1){nw*=grow;nh*=grow}
  o.w=nw;o.h=nh;o.x=cx-nw/2;o.y=cy-nh/2;return t}

/* ---------- text editing ---------- */
function hitText(p){const objs=AL().objs;for(let i=objs.length-1;i>=0;i--){const o=objs[i];if(o.t!=='text')continue;const b=textBox(o),pad=10/view.s;if(p.x>=b.x-pad&&p.x<=b.x+b.w+pad&&p.y>=b.y-pad&&p.y<=b.y+b.h+pad)return i}return -1}
function openText(p,idx){const l=editable();if(!l)return;if(idx==null)idx=hitText(p);const ts=st.set.text;
  const base=idx>=0?{...l.objs[idx]}:{t:'text',x:r1(p.x),y:r1(p.y-ts.size*.6),s:'',size:ts.size,font:st.font,c:st.c,op:ts.op};
  if(idx>=0){st.font=base.font;ts.size=base.size;ts.op=base.op;st.c=base.c;skipObj=l.objs[idx];buildLayer(l)}
  textEd={idx,o:base,orig:idx>=0?l.objs[idx]:null,lid:l.id};const ta=$('txt');ta.value=base.s;ta.classList.remove('hide');positionText();sync();
  try{ta.focus({preventScroll:true})}catch(e){ta.focus()}$('note').textContent=''}
function positionText(){if(!textEd)return;const o=textEd.o,ta=$('txt'),F=FONTS[o.font]||FONTS.sans,fs=o.size*view.s;
  ta.style.font=`${F[0]} ${fs}px/1.2 ${F[1]}`;const tp=toScr({x:o.x,y:o.y-fs*.1/view.s});ta.style.left=tp.x+'px';ta.style.top=tp.y+'px';ta.style.transformOrigin='0 0';ta.style.transform=view.r?`rotate(${view.r}rad)`:'';ta.style.color=colour(o.c);ta.style.opacity=o.op/100;
  const b=textBox({...o,s:ta.value||' '});ta.style.width=Math.max(60,b.w*view.s+fs*.6)+'px';ta.style.height=(b.h*view.s+4)+'px'}
function commitText(){if(!textEd)return;const e=textEd,ta=$('txt'),s=ta.value.replace(/\s+$/,''),l=L.find(x=>x.id===e.lid);textEd=null;ta.classList.add('hide');ta.blur();skipObj=null;
  if(!l){sync();draw();return}
  if(e.idx>=0){const g=e.orig;if(g&&s===g.s&&e.o.size===g.size&&e.o.font===g.font&&e.o.c===g.c&&e.o.op===g.op){buildLayer(l);sync();draw();return}
    const next=l.objs.slice();if(s)next[e.idx]={...e.o,s};else next.splice(e.idx,1);commitObjs(l,next);return}
  if(!s){sync();draw();return}const o={...e.o,s};commitObjs(l,l.objs.concat([o]),o)}
$('txt').oninput=()=>{if(textEd){textEd.o.s=$('txt').value;positionText()}};
$('txt').onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();commitText()}};

/* ---------- reference photo ---------- */
function cleanRef(r){if(!r||typeof r.src!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(r.src))return null;const n=(v,d)=>Number.isFinite(+v)?+v:d;
  return{src:r.src,x:n(r.x,0),y:n(r.y,0),w:Math.max(10,n(r.w,500)),h:Math.max(10,n(r.h,500)),r:n(r.r,0),flip:!!r.flip,op:Math.max(0,Math.min(90,n(r.op,35))),mode:['photo','gray','edges'].includes(r.mode)?r.mode:'photo'}}
function loadRef(){refImg=null;refC=null;if(!D||!D.ref){draw();return}const src=D.ref.src,im=new Image();im.onload=()=>{if(D&&D.ref&&D.ref.src===src){refImg=im;procRef();draw()}};im.src=src}
function procRef(){if(!refImg||!D||!D.ref)return;const mode=D.ref.mode;if(mode==='photo'){refC=refImg;return}
  const k=Math.min(1,1100/Math.max(refImg.width,refImg.height)),w=Math.max(3,Math.round(refImg.width*k)),h=Math.max(3,Math.round(refImg.height*k)),c=mk(w,h),x=c.getContext('2d');
  x.drawImage(refImg,0,0,w,h);const id=x.getImageData(0,0,w,h),d=id.data,g=new Float32Array(w*h);
  for(let i=0;i<w*h;i++)g[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];
  if(mode==='gray'){for(let i=0;i<w*h;i++){d[i*4]=d[i*4+1]=d[i*4+2]=g[i]}}
  else{d.fill(0);for(let y=1;y<h-1;y++)for(let xx=1;xx<w-1;xx++){const i=y*w+xx,
      gx=-g[i-w-1]-2*g[i-1]-g[i+w-1]+g[i-w+1]+2*g[i+1]+g[i+w+1],gy=-g[i-w-1]-2*g[i-w]-g[i-w+1]+g[i+w-1]+2*g[i+w]+g[i+w+1],
      a=Math.max(0,Math.min(255,(Math.hypot(gx,gy)-40)*1.4));if(a){const j=i*4;d[j]=28;d[j+1]=28;d[j+2]=30;d[j+3]=a}}}
  x.putImageData(id,0,0);refC=c}
function drawRef(c){const R=D&&D.ref;if(!R||!refC||R.op<=0)return;c.save();c.translate(R.x+R.w/2,R.y+R.h/2);c.rotate(R.r);c.scale(R.flip?-1:1,1);
  c.globalAlpha=Math.min(1,R.op/100*(R.mode==='edges'?1.6:1));c.drawImage(refC,-R.w/2,-R.h/2,R.w,R.h);c.restore()}
const docOf=t=>toDocS(t);
function startPhotoPinch(a,b){const A=docOf(a),B=docOf(b);return{d0:dist(A,B)||1,a0:Math.atan2(B.y-A.y,B.x-A.x),m0:{x:(A.x+B.x)/2,y:(A.y+B.y)/2},r0:{...D.ref}}}
function movePhotoPinch(a,b){const P=photoPinch,A=docOf(a),B=docOf(b),f=Math.max(.05,dist(A,B)/P.d0),da=Math.atan2(B.y-A.y,B.x-A.x)-P.a0,m={x:(A.x+B.x)/2,y:(A.y+B.y)/2},r0=P.r0,
  c0={x:r0.x+r0.w/2-P.m0.x,y:r0.y+r0.h/2-P.m0.y},co=Math.cos(da),si=Math.sin(da),cx=m.x+f*(c0.x*co-c0.y*si),cy=m.y+f*(c0.x*si+c0.y*co);
  Object.assign(D.ref,{w:r0.w*f,h:r0.h*f,x:cx-r0.w*f/2,y:cy-r0.h*f/2,r:r0.r+da});draw()}
function photoWheel(e,r,k){const R=D.ref,p=docOf({x:e.clientX-r.left,y:e.clientY-r.top});
  if(e.shiftKey)R.r+=(e.deltaY||e.deltaX)*k*.003;
  else{const f=Math.exp(-e.deltaY*k*.002),c={x:R.x+R.w/2,y:R.y+R.h/2},nc={x:p.x+(c.x-p.x)*f,y:p.y+(c.y-p.y)*f};R.w*=f;R.h*=f;R.x=nc.x-R.w/2;R.y=nc.y-R.h/2}
  draw();dirty()}
async function loadPhoto(f){if(!f||!/^image\//.test(f.type)||!D)return;
  try{const im=new Image(),u=URL.createObjectURL(f);await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=u});
    const k=Math.min(1,1800/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),c=mk(w,h);c.getContext('2d').drawImage(im,0,0,w,h);URL.revokeObjectURL(u);
    const sc=Math.min(DW/w,DH/h)*.94;D.ref={src:c.toDataURL('image/jpeg',.85),x:(DW-w*sc)/2,y:(DH-h*sc)/2,w:w*sc,h:h*sc,r:0,flip:false,op:st.refOp||35,mode:'photo'};
    loadRef();photoOpen=true;photoAdjust=true;sync();dirty();toast('Reference photo placed. Drag or pinch it into place, then tap Done.')}
  catch(e){toast('That file couldn’t be opened as a picture');logErr('photo: '+e)}}
function autoTrace(){const R=D&&D.ref;if(!R||!refImg){toast('Add a reference photo first');return}
  const k=Math.min(1,640/Math.max(refImg.width,refImg.height)),w=Math.max(8,Math.round(refImg.width*k)),h=Math.max(8,Math.round(refImg.height*k)),c=mk(w,h);
  const x=c.getContext('2d');x.drawImage(refImg,0,0,w,h);const d=x.getImageData(0,0,w,h).data,N=w*h,g=new Float32Array(N),b=new Float32Array(N),mag=new Float32Array(N),dir=new Uint8Array(N),E=new Uint8Array(N);
  for(let i=0;i<N;i++)g[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];
  for(let y=1;y<h-1;y++)for(let xx=1;xx<w-1;xx++){const i=y*w+xx;b[i]=(g[i-w-1]+2*g[i-w]+g[i-w+1]+2*g[i-1]+4*g[i]+2*g[i+1]+g[i+w-1]+2*g[i+w]+g[i+w+1])/16}
  const sample=[];
  for(let y=2;y<h-2;y++)for(let xx=2;xx<w-2;xx++){const i=y*w+xx,gx=-b[i-w-1]-2*b[i-1]-b[i+w-1]+b[i-w+1]+2*b[i+1]+b[i+w+1],gy=-b[i-w-1]-2*b[i-w]-b[i-w+1]+b[i+w-1]+2*b[i+w]+b[i+w+1],m=Math.hypot(gx,gy);
    mag[i]=m;const t=(Math.atan2(gy,gx)*180/Math.PI+180)%180;dir[i]=t<22.5||t>=157.5?0:t<67.5?1:t<112.5?2:3;if(m>4&&(i%7===0))sample.push(m)}
  const dl=Math.max(1,Math.min(9,+st.trDet||5)),minL=Math.round(40-dl*3.5);sample.sort((p,q)=>p-q);const T=Math.max(25,sample.length?sample[Math.floor(sample.length*(.97-dl*.025))]:25),OFF=[1,w+1,w,w-1];
  for(let y=2;y<h-2;y++)for(let xx=2;xx<w-2;xx++){const i=y*w+xx,m=mag[i],o=OFF[dir[i]];if(m>=T&&m>=mag[i+o]&&m>=mag[i-o])E[i]=1}
  const NB=[1,w+1,w,w-1,-1,-w-1,-w,-w+1];
  const walkE=s=>{const out=[];let p=s;for(;;){let n=-1;for(const o of NB){if(E[p+o]){n=p+o;break}}if(n<0)break;E[n]=0;out.push(n);p=n}return out};
  let chains=[];
  for(let i=0;i<N;i++){if(!E[i])continue;E[i]=0;const a=walkE(i),z=walkE(i),ch=a.reverse().concat([i],z);if(ch.length>=minL)chains.push(ch)}
  chains.sort((p,q)=>q.length-p.length);chains=chains.slice(0,300+dl*150);
  if(!chains.length){toast('No clear outlines found in this photo');return}
  const co=Math.cos(R.r),si=Math.sin(R.r),cx=R.x+R.w/2,cy=R.y+R.h/2,fx=R.flip?-1:1,sw=Math.max(1.5,Math.min(4,R.w/w));
  const toDoc=q=>{const lx=((q.x+.5)/w-.5)*R.w*fx,ly=((q.y+.5)/h-.5)*R.h;return[r1(cx+lx*co-ly*si),r1(cy+lx*si+ly*co),1]};
  const add=chains.map(ch=>({t:'free',k:'pencil',p:rdp(ch.map(i=>({x:i%w,y:(i/w)|0})),.9).map(toDoc),c:'ink',sw,op:100,mx:null}));
  photoOpen=false;photoAdjust=false;
  if(L.length<MAXL){pushUndo();const i=L.indexOf(AL()),nl=mkLayer({name:'Traced lines',objs:add});L.splice(i+1,0,nl);act=nl.id;ensureBuilt();after()}
  else{const l=editable();if(!l)return;commitObjs(l,l.objs.concat(add))}
  toast(`Traced ${add.length} lines onto a new layer`,'Undo',doUndo)}

/* ---------- drawings: open, save, gallery ---------- */
const phonePortrait=()=>innerWidth<700&&innerHeight>innerWidth;
function makeDoc(name,page,layers){const t=Date.now(),ls=layers||[{id:newLid(),name:'Layer 1',objs:[]}];return{v:6,id:newId(),name,page,paper:'plain',layers:ls,active:ls[ls.length-1].id,assets:{},thumb:'',created:t,updated:t}}
function migrate(d){if(!d.layers){const id=newLid();d.layers=[{id,name:'Layer 1',objs:Array.isArray(d.objs)?d.objs:[]}];d.active=id;delete d.objs}d.assets=d.assets||{};d.v=6;return d}
function usedAssets(objs,set){for(const o of objs){if(o.t==='img')set.add(o.a);if(o.t==='layer')usedAssets(o.objs||[],set)}return set}
async function saveNow(){clearTimeout(saveT);saveT=0;if(!D)return;D.layers=L.map(l=>{const m=metaOf(l);return m});D.active=act;D.updated=Date.now();D.thumb=thumbOf();
  try{await dbPut(D)}catch(e){logErr('save: '+e);toast('Couldn’t save — this device may be low on storage')}}
function dirty(){clearTimeout(saveT);saveT=setTimeout(saveNow,900)}
function show(id){for(const v of document.querySelectorAll('.view'))v.classList.toggle('on',v.id===id)}
async function openDrawing(d){migrate(d);D=d;cutMode=false;cutOut=null;stage.classList.remove('cutting');refImg=null;refC=null;sel=null;lasso=null;selDrag=null;textEd=null;textDown=null;textDrag=null;skipObj=null;flt=null;photoOpen=false;photoAdjust=false;
  $('txt').classList.add('hide');undo=[];redo=[];cur=null;
  const used=new Set();for(const l of d.layers)usedAssets(l.objs,used);for(const k of Object.keys(d.assets))if(!used.has(k))delete d.assets[k];
  await Promise.all(Object.entries(d.assets).map(([k,v])=>loadAsset(k,v)));
  setDoc(d.page);L=d.layers.map(m=>mkLayer(m));act=L.some(l=>l.id===d.active)?d.active:L[L.length-1].id;
  $('note').textContent=d.sample?'Sample drawing: open Layers, then try Cut files › Colours or Shadow box.':'';
  show('editor');$('dname').textContent=d.name;autoFit=true;const r=stage.getBoundingClientRect();if(r.width){SW=r.width;SH=r.height}
  ensureBuilt();fit();loadRef();sync();renderLayers()}
async function goHome(){if(cutMode)exitCut();if(D){commitText();commitSel();commitFloat();await saveNow();D=null;L=[]}pop.classList.add('hide');show('home');await renderGallery()}
async function renderGallery(){let list=[];try{list=await dbAll()}catch(e){logErr('load: '+e)}
  list.sort((a,b)=>b.updated-a.updated);
  const g=$('grid');g.innerHTML=`<button class="newc" id="newB">${ic('plus')}New drawing</button>`+
    list.map(d=>`<article class="card" data-id="${esc(d.id)}"><button class="open" aria-label="Open ${esc(d.name)}"><img alt=""></button><div class="meta"><div><b>${esc(d.name)}</b><span>${esc(when(d.updated))} · ${(d.layers||[1]).length} layer${(d.layers||[1]).length===1?'':'s'}</span></div><button class="ib more" aria-label="Options for ${esc(d.name)}">${ic('more')}</button></div></article>`).join('');
  g.querySelectorAll('.card').forEach(el=>{const d=list.find(x=>x.id===el.dataset.id),im=el.querySelector('img');
    if(d.thumb&&/^data:image\/(jpeg|png|webp);base64,/.test(d.thumb))im.src=d.thumb;else im.remove();
    el.querySelector('.open').onclick=()=>openDrawing(d);el.querySelector('.meta>div').onclick=()=>openDrawing(d);el.querySelector('.more').onclick=()=>cardMenu(d)});
  $('newB').onclick=newDrawing;
  $('foot').textContent=`Skiss ${VERSION} · ${list.length} drawing${list.length===1?'':'s'} on this device${DB.ok?'':' · storage unavailable here, drawings last until you close the page'}`}
function newDrawing(){const shape=(k,w,h,lbl)=>`<button data-v="${k}"><i style="width:${w}px;height:${h}px"></i>${lbl}</button>`;
  sheet('New drawing',`<div class="shapes">${shape('portrait',42,56,'Portrait')}${shape('landscape',56,42,'Landscape')}${shape('square',48,48,'Square')}</div><div class="row"><button class="btn" data-x>Cancel</button></div>`,b=>{
    b.querySelectorAll('.shapes button').forEach(x=>x.onclick=async()=>{closeSheet();const d=makeDoc('Untitled '+when(Date.now()),x.dataset.v);await dbPut(d).catch(e=>logErr(e));openDrawing(d)})})}
function cardMenu(d){sheet(d.name,`<div class="list"><button data-a="open">Open</button><button data-a="ren">Rename</button><button data-a="dup">Duplicate</button><button data-a="del" style="color:var(--danger)">Delete</button></div><div class="row"><button class="btn" data-x>Close</button></div>`,b=>{
  b.querySelector('[data-a=open]').onclick=()=>{closeSheet();openDrawing(d)};
  b.querySelector('[data-a=ren]').onclick=()=>renameSheet('Rename drawing',d.name,async v=>{d.name=v;await dbPut(d);renderGallery()});
  b.querySelector('[data-a=dup]').onclick=async()=>{closeSheet();const c=JSON.parse(JSON.stringify(d));Object.assign(c,{id:newId(),name:(d.name+' copy').slice(0,80),created:Date.now(),updated:Date.now()});delete c.sample;await dbPut(c);renderGallery();toast('Duplicated')};
  b.querySelector('[data-a=del]').onclick=()=>sheet('Delete this drawing?',`<p>“${esc(d.name)}” will be removed from this device permanently. This can’t be undone.</p><div class="row"><button class="btn" data-x>Keep it</button><button class="btn danger" id="delGo">Delete</button></div>`,()=>{
    $('delGo').onclick=async()=>{closeSheet();await dbDel(d.id);renderGallery();toast('Drawing deleted')}})})}
function renameSheet(title,val,done){sheet(title,`<label class="vh" for="rn">Name</label><input type="text" id="rn" maxlength="80"><div class="row"><button class="btn" data-x>Cancel</button><button class="btn go" id="rnGo">Save</button></div>`,()=>{
  const i=$('rn');i.value=val;setTimeout(()=>{i.focus();i.select()},50);
  const go=()=>{const v=i.value.trim();if(!v)return;closeSheet();done(v.slice(0,80))};$('rnGo').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()}})}

/* ---------- sheet and toast ---------- */
const shbg=$('shbg');
function sheet(title,html,bind){$('shT').textContent=title;$('shB').innerHTML=html;shbg.classList.add('on');$('shB').querySelectorAll('[data-x]').forEach(b=>b.onclick=closeSheet);if(bind)bind($('shB'))}
function closeSheet(){shbg.classList.remove('on');$('shB').innerHTML=''}
shbg.addEventListener('pointerdown',e=>{if(e.target===shbg)closeSheet()});
let tT=0,tFn=null;function toast(msg,act_,fn){$('tmsg').textContent=msg;const b=$('tact');b.hidden=!act_;b.textContent=act_||'';tFn=fn;$('toast').classList.add('on');clearTimeout(tT);tT=setTimeout(()=>$('toast').classList.remove('on'),act_?5000:2800)}
$('tact').onclick=()=>{if(tFn)tFn();$('toast').classList.remove('on')};

/* ---------- files out: share sheet, download, or preview ---------- */
const safeName=s=>(s||'drawing').replace(/[^\p{L}\p{N} ._-]+/gu,'').trim().slice(0,60)||'drawing';
async function giveFile(blob,name,type,previewUrl){const f=new File([blob],name,{type});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){if(e&&e.name==='AbortError')return}
  if(inFrame){if(previewUrl){$('shot').src=previewUrl;$('ov').classList.add('on')}else toast('Saving files isn’t possible in this preview — use the installed app');return}
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Saved to your downloads')}
function exportPNG(tr){const e=exportCanvas(tr);e.toBlob(b=>{if(b)giveFile(b,'Skiss - '+safeName(D.name)+(tr?' - transparent':'')+'.png','image/png',inFrame?e.toDataURL('image/png'):null);else toast('Couldn’t make the image')},'image/png')}
$('exportB').onclick=()=>{commitText();commitSel();commitFloat();sheet('Export',`<div class="list">
  <button id="exP">PNG image<small>White background, ${IW} × ${IH} pixels</small></button>
  <button id="exT">PNG with transparent background<small>For printing on coloured stock, stickers and mock-ups</small></button>
  <button id="exC">Cut files for a vinyl cutter<small>DXF or SVG outlines, colour layers, shadow box sheets and pen lines</small></button></div><div class="row"><button class="btn" data-x>Close</button></div>`,()=>{
  $('exP').onclick=()=>{closeSheet();exportPNG(false)};$('exT').onclick=()=>{closeSheet();exportPNG(true)};$('exC').onclick=()=>{closeSheet();enterCut()}})};
$('close').onclick=()=>$('ov').classList.remove('on');$('ov').onclick=e=>{if(e.target===$('ov'))$('ov').classList.remove('on')};

/* ---------- back up and restore ---------- */
$('backupB').onclick=()=>sheet('Back up',`<p>Save every drawing and your stickers into one file. Keep it somewhere safe, and restore it here or on another device.</p><div class="list"><button id="bkGo">Save a backup file</button><button id="rsGo">Restore from a backup file</button></div><div class="row"><button class="btn" data-x>Close</button></div>`,()=>{
  $('bkGo').onclick=async()=>{closeSheet();if(D)await saveNow();const all=await dbAll(),stk=await dbAll('stickers').catch(()=>[]);
    giveFile(new Blob([JSON.stringify({app:'skiss',version:VERSION,saved:new Date().toISOString(),drawings:all,stickers:stk})],{type:'application/json'}),'Skiss backup '+new Date().toISOString().slice(0,10)+'.json','application/json')};
  $('rsGo').onclick=()=>{closeSheet();$('rfile').click()}});
const okImg=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(s);
$('rfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const data=JSON.parse(await f.text());if(!data||data.app!=='skiss'||!Array.isArray(data.drawings))throw new Error('not a Skiss backup');let n=0;
    for(const d of data.drawings){if(!d||!(Array.isArray(d.objs)||Array.isArray(d.layers)))continue;
      const layers=Array.isArray(d.layers)?d.layers.filter(l=>l&&Array.isArray(l.objs)).slice(0,MAXL).map(l=>({id:String(l.id||newLid()).slice(0,40),name:String(l.name||'Layer').slice(0,60),visible:l.visible!==false,locked:!!l.locked,opacity:Math.max(0,Math.min(100,+l.opacity||100)),blend:GCO[l.blend]?l.blend:'normal',objs:l.objs})):null;
      const assets={};if(d.assets&&typeof d.assets==='object')for(const [k,v] of Object.entries(d.assets))if(okImg(v))assets[String(k).slice(0,40)]=v;
      await dbPut(migrate({id:newId(),name:String(d.name||'Restored drawing').slice(0,80),page:DOCS[d.page]?d.page:'landscape',paper:PAPERS.includes(d.paper)?d.paper:'plain',
        layers:layers&&layers.length?layers:undefined,objs:layers?undefined:d.objs,active:d.active,assets,ref:cleanRef(d.ref),thumb:okImg(d.thumb)?d.thumb:'',created:+d.created||Date.now(),updated:+d.updated||Date.now()}));n++}
    for(const s of Array.isArray(data.stickers)?data.stickers:[])if(s&&okImg(s.src))await dbPut({id:newId(),name:String(s.name||'Sticker').slice(0,60),src:s.src,w:+s.w||100,h:+s.h||100,created:+s.created||Date.now()},'stickers');
    renderGallery();toast(`Restored ${n} drawing${n===1?'':'s'}`)}catch(err){toast('That file isn’t a Skiss backup');logErr('restore: '+err)}};

/* ---------- feedback ---------- */
function feedbackText(msg,n){const sa=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  return `Skiss ${VERSION} feedback\n\n${msg||'(no message)'}\n\n— Device details —\n${navigator.userAgent}\nScreen ${screen.width}×${screen.height} at ${devicePixelRatio}x · window ${innerWidth}×${innerHeight}\nInstalled: ${sa?'yes':'no'} · Stylus used: ${penSeen?'yes':'no'} · Low-memory mode: ${LOWMEM?'yes':'no'} · Drawings: ${n}\nRecent errors:\n${errs.length?errs.join('\n'):'none'}`}
$('aboutB').onclick=async()=>{const n=(await dbAll().catch(()=>[])).length;
  sheet('Send feedback',`<p>Thanks for testing Skiss ${VERSION}. What worked, what didn’t, and what would you add? Device details are attached automatically.</p><label class="vh" for="fb">Your feedback</label><textarea id="fb" placeholder="For example: the Colours cut merged the red and orange areas"></textarea>
    <div class="row"><button class="btn" data-x>Cancel</button><button class="btn" id="fbCopy">Copy</button>${FEEDBACK_EMAIL?'<button class="btn go" id="fbMail">Email</button>':''}</div>
    <p class="small" style="margin-top:12px">${FEEDBACK_EMAIL?'':'Copy your feedback and send it to whoever invited you to test.'}</p>`,()=>{
    $('fbCopy').onclick=async()=>{try{await navigator.clipboard.writeText(feedbackText($('fb').value,n));toast('Copied — paste it into a message')}catch(e){toast('Couldn’t copy here')}};
    if(FEEDBACK_EMAIL)$('fbMail').onclick=()=>{location.href=`mailto:${encodeURIComponent(FEEDBACK_EMAIL)}?subject=${encodeURIComponent('Skiss '+VERSION+' feedback')}&body=${encodeURIComponent(feedbackText($('fb').value,n))}`}})};

/* ---------- install prompts ---------- */
let deferred=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function syncInstall(){const b=$('inst');if(standalone()||inFrame||lsGet('skiss.instHide',false)){b.classList.add('hide');return}
  b.classList.remove('hide');$('instB').classList.toggle('hide',!deferred);
  $('instT').textContent=deferred?'Install Skiss for full-screen drawing that works offline.':isIOS?'Install Skiss: in Safari, tap Share, then “Add to Home Screen”.':'Install Skiss: in Chrome, open the ⋮ menu and choose “Install app” or “Add to Home screen”.'}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;syncInstall()});
addEventListener('appinstalled',()=>{deferred=null;syncInstall();toast('Skiss is installed')});
$('instB').onclick=async()=>{if(!deferred)return;deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null;syncInstall()};
$('instX').onclick=()=>{lsSet('skiss.instHide',true);syncInstall()};

/* ---------- panels ---------- */
document.querySelectorAll('[data-ic]').forEach(el=>el.insertAdjacentHTML('afterbegin',ic(el.dataset.ic)));
$('tools').innerHTML=TOOLS.map(([k,n,key])=>(k==='lasso'?'<span class="div"></span>':'')+`<button class="tb" data-tool="${k}" title="${n} (${key})" aria-label="${n}">${ic(k)}</button>`).join('');
$('swatches').innerHTML=COLS.map(([c,n])=>`<button class="sw" data-c="${c}" title="${n}" aria-label="${n}" style="background:${c==='ink'?INK:c}"></button>`).join('')+
  `<label class="pick" id="pickL" title="Any colour"><span class="vh">Any colour</span><input type="color" id="pick" value="#2f54d4"></label>`;
$('lBlend').innerHTML=BLENDS.map(b=>`<option value="${b[0]}">${b[1]}</option>`).join('');
$('bgrid').innerHTML=Object.entries(BRUSHES).map(([k,b])=>`<button data-b="${k}"><canvas width="160" height="60"></canvas>${b.n}</button>`).join('');
function brushPreview(c2,k,w,h,size,op,col){const x=c2.getContext('2d'),d=Math.min(window.devicePixelRatio||1,2);if(c2.width!==w*d){c2.width=w*d;c2.height=h*d}x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
  if(k==='fill'){x.globalAlpha=op/100;x.fillStyle=colour(col);x.beginPath();x.roundRect?x.roundRect(6,6,w-12,h-12,5):x.rect(6,6,w-12,h-12);x.fill();x.globalAlpha=1;return}
  const B=bOf(k),pts=[];for(let i=0;i<=26;i++){const xx=8+i*(w-16)/26;pts.push([xx,h/2+Math.sin(i/26*Math.PI*2)*h*.2,B.press?.55+.6*Math.sin(i/26*Math.PI):1])}
  const o={t:'free',k,p:pts,c:col,sw:Math.min(size,h*.55),op,seed:42};x.globalAlpha=k==='eraser'?1:op/100;
  if(B.blur&&'filter' in x)x.filter=`blur(${Math.max(1,o.sw*B.blur).toFixed(1)}px)`;
  strokeOn(x,o,true,k==='eraser'?'#9c9ca4':null);x.filter='none';x.globalAlpha=1}
function preview(){const t=st.tool;if(t==='brush'||t==='eraser'||t==='fill'){const s=getSet();brushPreview(bp,t==='brush'?st.brush:t,84,30,s.size,s.op,st.c)}}
function sync(){if(!D)return;const t=st.tool,s=getSet();
  $('undo').disabled=!undo.length&&!(flt&&flt.bg&&flt.bg.hist.length);$('redo').disabled=!redo.length||!!flt;
  document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===t));
  const custom=!COLS.some(([c])=>c===st.c);
  document.querySelectorAll('.sw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===st.c));
  $('pickL').setAttribute('aria-pressed',custom);$('pickL').style.background=custom?st.c:'';
  $('size').max=t==='text'?200:120;$('size').value=s.size;$('sizeV').textContent=s.size;$('op').value=s.op;$('opV').textContent=s.op+'%';
  $('bname').textContent=t==='brush'?BRUSHES[st.brush].n:t==='eraser'?'Rubber':t==='fill'?'Fill':'';
  $('bpick').classList.toggle('hide',!['brush','eraser','fill'].includes(t));$('bpick').disabled=t!=='brush';
  const hints={hand:'Drag to move around · pinch to zoom',lasso:'Draw a loop around what you want to move',pick:'Tap the drawing to pick up a colour'};
  const topOther=!!sel||!!flt||photoOpen||cutMode;
  $('brush').classList.toggle('hide',topOther);$('sbar').classList.toggle('hide',!sel||cutMode);$('fbar').classList.toggle('hide',!flt||cutMode);$('pbar').classList.toggle('hide',!photoOpen||cutMode);
  $('hint').textContent=hints[t]||'';$('hint').classList.toggle('hide',!hints[t]);
  $('sizeL').classList.toggle('hide',['fill','hand','lasso','pick'].includes(t));$('opL').classList.toggle('hide',['hand','lasso','pick'].includes(t));
  $('fillAll').classList.toggle('hide',t!=='fill');const tapE=t==='eraser'&&st.emode==='tap';
  $('segErase').classList.toggle('hide',t!=='eraser');document.querySelectorAll('#segErase button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.emode));
  $('eTolL').classList.toggle('hide',!tapE);$('eTol').value=st.bgTol;$('eTolV').textContent=st.bgTol;if(tapE){$('sizeL').classList.add('hide');$('opL').classList.add('hide')}$('fillAll').setAttribute('aria-pressed',st.fillAll);
  $('segFont').classList.toggle('hide',t!=='text');document.querySelectorAll('#segFont button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.font));$('tDone').classList.toggle('hide',!textEd);
  $('smart').setAttribute('aria-pressed',st.smart);$('mirror').setAttribute('aria-pressed',st.mirror);
  document.querySelectorAll('#segPage button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===D.page));
  document.querySelectorAll('#segPaper button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===D.paper));
  document.querySelectorAll('#segPress button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.press));
  document.querySelectorAll('#bgrid button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===st.brush));
  const R0=D.ref;$('photoT').textContent='Reference';$('photo').setAttribute('aria-pressed',!!photoOpen);$('pAdj').setAttribute('aria-pressed',photoAdjust);$('trDet').value=st.trDet||5;$('trDetV').textContent=st.trDet||5;
  if(R0){$('refOp').value=R0.op;$('refV').textContent=Math.round(R0.op)+'%';document.querySelectorAll('#segRef button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===R0.mode))}
  if(flt){$('fOp').value=flt.o.op??100;$('fOpV').textContent=(flt.o.op??100)+'%';const bon=!!(flt.bg&&flt.bg.on);
    $('fBg').classList.toggle('hide',flt.o.t!=='img');$('fbar').classList.toggle('bgon',bon);$('fBg').setAttribute('aria-pressed',bon);$('fTolL').classList.toggle('hide',!bon);$('fTol').value=st.bgTol;$('fTolV').textContent=st.bgTol;
    $('fName').textContent=bon?'Tap leftovers to remove them':(flt.label||'Placing')}
  const lp=st.lpOpen&&!cutMode;$('layersP').classList.toggle('hide',!lp);stage.classList.toggle('lp',lp);$('layersB').setAttribute('aria-pressed',lp);
  for(const id of ['tools','swatches'])$(id).classList.toggle('hide',cutMode);
  $('cutp').classList.toggle('hide',!cutMode);$('cutB').setAttribute('aria-pressed',cutMode);if(cutMode)syncCut();
  cv.style.cursor=cutMode||t==='hand'||space?(pan?'grabbing':'grab'):photoAdjust||flt?'move':t==='fill'?'copy':t==='text'?'text':'crosshair';preview();syncLayerFoot()}

/* layers panel */
let lTimer=0;function layersSoon(){clearTimeout(lTimer);lTimer=setTimeout(renderLayers,120)}
function renderLayers(){if(!D)return;const box=$('llist');$('lCount').textContent=`${L.length}/${MAXL}`;$('lAdd').disabled=L.length>=MAXL;
  box.innerHTML=L.slice().reverse().map(l=>`<div class="lrow${l.id===act?' on':''}${l.visible?'':' hid'}" data-id="${esc(l.id)}" role="button" tabindex="0" aria-label="Layer ${esc(l.name)}"><canvas width="104" height="78"></canvas><div class="ln"><b>${esc(l.name)}</b><span>${l.opacity}%${l.blend!=='normal'?' · '+esc(BLENDS.find(b=>b[0]===l.blend)[1]):''}${l.locked?' · locked':''}</span></div>
    <button class="tb lv" title="${l.visible?'Hide':'Show'}" aria-label="${l.visible?'Hide':'Show'} layer">${ic(l.visible?'eye':'eyeoff')}</button><button class="tb lk" title="${l.locked?'Unlock':'Lock'}" aria-label="${l.locked?'Unlock':'Lock'} layer">${ic(l.locked?'lock':'unlock')}</button></div>`).join('');
  box.querySelectorAll('.lrow').forEach(row=>{const l=L.find(x=>x.id===row.dataset.id),c=row.querySelector('canvas'),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,104,78);
    const sc=Math.min(104/IW,78/IH);x.drawImage(l.cv,(104-IW*sc)/2,(78-IH*sc)/2,IW*sc,IH*sc);
    row.onclick=e=>{if(e.target.closest('.lv,.lk'))return;if(act!==l.id){commitText();commitSel();act=l.id;renderLayers();sync();dirty()}};
    row.querySelector('.lv').onclick=()=>commitMeta(()=>{l.visible=!l.visible});row.querySelector('.lk').onclick=()=>commitMeta(()=>{l.locked=!l.locked})});
  syncLayerFoot()}
function syncLayerFoot(){if(!D||!L.length)return;const l=AL(),i=L.indexOf(l);$('lOp').value=l.opacity;$('lOpV').textContent=l.opacity+'%';$('lBlend').value=l.blend;
  $('lUp').disabled=i>=L.length-1;$('lDown').disabled=i<=0;$('lMerge').disabled=i<=0;$('lDel').disabled=L.length<=1;$('lDup').disabled=L.length>=MAXL}

/* ---------- controls ---------- */
function setTool(t){if(t==='pick'&&st.tool!=='pick')st.prevTool=st.tool;if(textEd&&t!=='text')commitText();if(sel)commitSel();if(flt)commitFloat();st.tool=t;closePops();sync();savePrefs();draw()}
function setBrush(k){st.brush=k;setTool('brush')}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
const pickColour=c=>{st.c=c;if(['eraser','hand','lasso'].includes(st.tool)&&!textEd&&!flt)setTool('brush');if(textEd){textEd.o.c=c;positionText()}if(flt&&flt.o.t==='shape'){flt.o.c=c;draw()}sync();savePrefs()};
document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>pickColour(b.dataset.c));
$('pick').oninput=e=>pickColour(e.target.value);
$('size').oninput=e=>{getSet().size=+e.target.value;if(textEd&&st.tool==='text'){textEd.o.size=+e.target.value;positionText()}sync();savePrefs();draw()};
$('op').oninput=e=>{getSet().op=+e.target.value;if(textEd&&st.tool==='text'){textEd.o.op=+e.target.value;positionText()}sync();savePrefs()};
$('fillAll').onclick=()=>{st.fillAll=!st.fillAll;sync();savePrefs();toast(st.fillAll?'Fill stops at lines on every visible layer':'Fill uses this layer only')};
$('smart').onclick=()=>{st.smart=!st.smart;sync();savePrefs();toast(st.smart?'Smart shapes on — rough ovals, boxes and lines snap clean':'Smart shapes off')};
$('mirror').onclick=()=>{st.mirror=!st.mirror;sync();savePrefs();draw();if(st.mirror)toast('Mirror on — draw one side, the other appears')};
const pop=$('pagePop'),bpop=$('brushPop');
function closePops(){pop.classList.add('hide');bpop.classList.add('hide');$('pageB').setAttribute('aria-expanded',false);$('bpick').setAttribute('aria-expanded',false)}
function placePop(){const b=$('pageB').getBoundingClientRect(),hb=document.querySelector('.bar').getBoundingClientRect();pop.style.left=Math.max(10,Math.min(b.left-hb.left,innerWidth-320))+'px';pop.style.top=(b.bottom-hb.top+6)+'px'}
$('pageB').onclick=e=>{e.stopPropagation();const open=pop.classList.contains('hide');closePops();if(open){pop.classList.remove('hide');$('pageB').setAttribute('aria-expanded',true);placePop()}};
$('bpick').onclick=e=>{e.stopPropagation();const open=bpop.classList.contains('hide');closePops();if(!open)return;bpop.classList.remove('hide');$('bpick').setAttribute('aria-expanded',true);
  const r=$('bpick').getBoundingClientRect(),sr=stage.getBoundingClientRect();bpop.style.left=Math.max(8,Math.min(r.left-sr.left,sr.width-320))+'px';bpop.style.top=(r.bottom-sr.top+8)+'px';
  document.querySelectorAll('#bgrid button').forEach(b=>{const k=b.dataset.b,s=st.bset[k];brushPreview(b.querySelector('canvas'),k,80,30,Math.min(s.size,18),s.op,st.c)})};
document.querySelectorAll('#bgrid button').forEach(b=>b.onclick=()=>{setBrush(b.dataset.b)});
document.querySelectorAll('#segPress button').forEach(b=>b.onclick=()=>{st.press=b.dataset.v;sync();savePrefs()});
document.addEventListener('pointerdown',e=>{if(!pop.contains(e.target)&&!e.target.closest('#pageB')&&!bpop.contains(e.target)&&!e.target.closest('#bpick'))closePops();
  if(!$('help').contains(e.target)&&!e.target.closest('#helpB')){$('help').classList.add('hide');$('helpB').setAttribute('aria-expanded',false)}});
document.querySelectorAll('#segPage button').forEach(b=>b.onclick=()=>{if(!D||D.page===b.dataset.v)return;commitText();commitSel();commitFloat();D.page=b.dataset.v;setDoc(D.page);ensureBuilt();fit();sync();renderLayers();dirty()});
document.querySelectorAll('#segPaper button').forEach(b=>b.onclick=()=>{if(!D)return;D.paper=b.dataset.v;sync();draw();dirty()});
$('helpB').onclick=()=>{const open=$('help').classList.toggle('hide')===false;$('helpB').setAttribute('aria-expanded',open)};
$('backB').onclick=goHome;$('dname').onclick=()=>D&&renameSheet('Rename drawing',D.name,v=>{D.name=v;$('dname').textContent=v;saveNow()});
$('newTop').onclick=newDrawing;
$('undo').onclick=doUndo;$('redo').onclick=doRedo;
$('zin').onclick=()=>zoomAt(1.25,SW/2,SH/2);$('zout').onclick=()=>zoomAt(.8,SW/2,SH/2);$('zpct').onclick=fit;
$('rotL').onclick=()=>turnPage(-15);$('rotR').onclick=()=>turnPage(15);$('zang').onclick=straighten;

/* reference photo bar */
$('photo').onclick=()=>{if(!D)return;commitText();commitSel();commitFloat();if(!D.ref){$('file').click();return}photoOpen=!photoOpen;photoAdjust=photoOpen;sync();draw()};
$('pAdj').onclick=()=>{photoAdjust=!photoAdjust;sync();draw()};
$('refOp').oninput=e=>{if(!D||!D.ref)return;D.ref.op=+e.target.value;st.refOp=D.ref.op||st.refOp;sync();savePrefs();draw();dirty()};
document.querySelectorAll('#segRef button').forEach(b=>b.onclick=()=>{if(!D||!D.ref)return;D.ref.mode=b.dataset.v;procRef();sync();draw();dirty()});
$('pFlip').onclick=()=>{if(D&&D.ref){D.ref.flip=!D.ref.flip;draw();dirty()}};
$('pNew').onclick=()=>$('file').click();
$('pDel').onclick=()=>{if(!D||!D.ref)return;const prev=D.ref;D.ref=null;refImg=refC=null;photoOpen=photoAdjust=false;sync();draw();dirty();toast('Reference photo removed','Undo',()=>{if(D){D.ref=prev;loadRef();sync();dirty()}})};
$('pDone').onclick=()=>{photoOpen=false;photoAdjust=false;sync();draw()};
$('trDet').oninput=e=>{st.trDet=+e.target.value;sync();savePrefs()};
$('pTrace').onclick=()=>{if(!D||!D.ref)return;commitText();commitSel();toast('Tracing…');setTimeout(autoTrace,40)};
$('file').onchange=e=>{loadPhoto(e.target.files[0]);e.target.value=''};
stage.addEventListener('dragover',e=>e.preventDefault());stage.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)insertImageFile(f)});

/* selection and placing bars */
$('sFlip').onclick=flipSel;$('sDup').onclick=dupSel;$('sDel').onclick=delSel;$('sCancel').onclick=cancelSel;$('sDone').onclick=commitSel;$('sStk').onclick=stickerFromSel;
$('fFlip').onclick=()=>{if(flt){flt.o.flip=!flt.o.flip;draw()}};$('fDel').onclick=()=>{bgEnd(false);flt=null;fltDrag=null;sync();draw()};
$('fBg').onclick=()=>{if(!flt||flt.o.t!=='img')return;if(!flt.bg){if(bgBegin())bgRunAuto(false)}else flt.bg.on=!flt.bg.on;sync();draw()};
$('fTol').oninput=e=>{st.bgTol=+e.target.value;$('fTolV').textContent=st.bgTol};
$('fTol').onchange=()=>{savePrefs();if(flt&&flt.bg&&flt.bg.ops.length===1&&flt.bg.ops[0]==='auto')bgRunAuto(true)};
$('eTol').oninput=e=>{st.bgTol=+e.target.value;$('eTolV').textContent=st.bgTol;savePrefs()};
document.querySelectorAll('#segErase button').forEach(b=>b.onclick=()=>{st.emode=b.dataset.v;sync();savePrefs();draw();if(st.emode==='tap')toast('Tap an area of colour to remove it from this layer, such as a photo background')});$('fDone').onclick=commitFloat;
$('fOp').oninput=e=>{if(flt){flt.o.op=+e.target.value;$('fOpV').textContent=flt.o.op+'%';draw()}};
$('tDone').onclick=commitText;
document.querySelectorAll('#segFont button').forEach(b=>b.onclick=()=>{st.font=b.dataset.v;if(textEd){textEd.o.font=st.font;positionText()}sync();savePrefs()});
$('ifile').onchange=e=>{insertImageFile(e.target.files[0]);e.target.value=''};
$('insertB').onclick=async()=>{if(!D)return;commitText();commitSel();commitFloat();let stk=[];try{stk=(await dbAll('stickers')).sort((a,b)=>b.created-a.created)}catch(e){}
  sheet('Insert',`<div class="list" style="margin-bottom:14px"><button id="insImg">Image or photo<small>Placed on the current layer — move, resize and turn it before placing</small></button></div>
    <p class="sect">Shapes, in the current colour</p><div class="igrid" id="insShapes">${SHAPES.map((s,i)=>`<button data-i="${i}" title="${s[1]}" aria-label="${s[1]}"><svg viewBox="0 0 100 100"><path d="${s[2]}"/></svg></button>`).join('')}</div>
    <p class="sect">Your stickers</p>${stk.length?`<div class="igrid" id="insStk">${stk.map(s=>`<button data-id="${esc(s.id)}" title="${esc(s.name)}"><img alt="${esc(s.name)}"><span class="x" role="button" aria-label="Delete sticker">${ic('close')}</span></button>`).join('')}</div>`:'<p class="small">None yet. Lasso part of a drawing and tap the sticker button to save one.</p>'}
    <div class="row"><button class="btn" data-x>Close</button></div>`,b=>{
    $('insImg').onclick=()=>{closeSheet();$('ifile').click()};
    b.querySelectorAll('#insShapes button').forEach(x=>x.onclick=()=>{closeSheet();placeShape(SHAPES[+x.dataset.i])});
    b.querySelectorAll('#insStk button').forEach(x=>{const s=stk.find(q=>q.id===x.dataset.id);if(okImg(s.src))x.querySelector('img').src=s.src;
      x.querySelector('.x').onclick=async e=>{e.stopPropagation();await dbDel(s.id,'stickers');x.remove();toast('Sticker deleted','Undo',()=>dbPut(s,'stickers'))};
      x.onclick=()=>{closeSheet();placeAsset('st'+s.id,s.src,s.w,s.h,'Placing sticker',true)}})})};

/* layer controls */
$('layersB').onclick=()=>{st.lpOpen=!st.lpOpen;savePrefs();sync();renderLayers();if(autoFit)fit()};$('lClose').onclick=()=>{st.lpOpen=false;savePrefs();sync();if(autoFit)fit()};
$('lAdd').onclick=()=>{if(L.length>=MAXL){toast(`Up to ${MAXL} layers on this device`);return}commitText();commitSel();commitMeta(()=>{const i=L.indexOf(AL()),nl=mkLayer({name:'Layer '+(L.length+1)});L.splice(i+1,0,nl);act=nl.id})};
$('lDup').onclick=()=>{if(L.length>=MAXL)return;commitMeta(()=>{const l=AL(),i=L.indexOf(l),nl=mkLayer({...metaOf(l),id:null,name:(l.name+' copy').slice(0,60)});L.splice(i+1,0,nl);act=nl.id})};
$('lUp').onclick=()=>{const i=L.indexOf(AL());if(i<L.length-1)commitMeta(()=>{[L[i],L[i+1]]=[L[i+1],L[i]]})};
$('lDown').onclick=()=>{const i=L.indexOf(AL());if(i>0)commitMeta(()=>{[L[i],L[i-1]]=[L[i-1],L[i]]})};
$('lMerge').onclick=()=>{const l=AL(),i=L.indexOf(l);if(i<=0)return;const below=L[i-1];if(below.locked){toast('The layer below is locked');return}
  commitMeta(()=>{below.objs=below.objs.concat([{t:'layer',objs:l.objs,op:l.opacity,blend:l.blend}]);L.splice(i,1);act=below.id});toast('Merged down','Undo',doUndo)};
$('lClear').onclick=()=>{const l=AL();if(!l.objs.length)return;if(l.locked){toast('This layer is locked');return}commitMeta(()=>{l.objs=[]});toast('Layer cleared','Undo',doUndo)};
$('lDel').onclick=()=>{if(L.length<=1)return;const l=AL();commitMeta(()=>{const i=L.indexOf(l);L.splice(i,1);act=L[Math.max(0,i-1)].id});toast(`Deleted “${l.name}”`,'Undo',doUndo)};
$('lRen').onclick=()=>{const l=AL();renameSheet('Rename layer',l.name,v=>commitMeta(()=>{l.name=v}))};
let opDrag=false;$('lOp').oninput=e=>{const l=AL();if(!opDrag){pushUndo();opDrag=true}l.opacity=+e.target.value;$('lOpV').textContent=l.opacity+'%';draw()};
$('lOp').onchange=()=>{opDrag=false;after()};
$('lBlend').onchange=e=>{const l=AL();commitMeta(()=>{l.blend=e.target.value})};

/* ---------- pointer input ---------- */
const scrPt=ev=>{const r=cv.getBoundingClientRect();return{x:ev.clientX-r.left,y:ev.clientY-r.top}};
const docPt=ev=>toDocS(scrPt(ev));
const capP=id=>{try{cv.setPointerCapture(id)}catch(err){}};
const touches=()=>[...ptrs.values()].filter(p=>p.type==='touch');
const GAM={light:.6,normal:1,firm:1.6};
function force(ev,d,dt){const B=st.tool==='brush'?BRUSHES[st.brush]:{};if(!B.press)return 1;
  if(ev.pointerType==='pen'&&ev.pressure>0)return .2+Math.pow(ev.pressure,GAM[st.press]||1)*1.15;
  const target=Math.max(.45,Math.min(1.2,1.2-(d*view.s/dt)*.3));fPrev=fPrev*.75+target*.25;return fPrev}
function trySnap(){if(!cur||snapped||cur.t!=='free'||cur.p.length<5)return;const s=recognise(cur.p.map(a=>({x:a[0],y:a[1]})));if(!s)return;snapped={free:cur,name:s.name};delete s.name;cur=Object.assign(s,{k:cur.k,c:cur.c,sw:Math.max(2,cur.sw),op:cur.op,mx:cur.mx});draw()}
function cancelStroke(){cur=null;pid=null;snapped=false;lastBox=null;clearTimeout(holdT);draw()}
const toS=q=>toScr(q);
function pickAt(p){if(p.x<0||p.y<0||p.x>DW||p.y>DH)return;const c=compositeAll(),d=c.getContext('2d').getImageData(Math.min(IW-1,Math.round(p.x*RES)),Math.min(IH-1,Math.round(p.y*RES)),1,1).data,a=d[3]/255;
  if(a<.08){toast('Nothing drawn there. Tap on a colour.');return}const pr=rgbOf(PAPER),mix=i=>Math.round(d[i]*a+pr[i]*(1-a)),hx='#'+[0,1,2].map(i=>mix(i).toString(16).padStart(2,'0')).join('');
  const ink=rgbOf(colour('ink')),isInk=[0,1,2].every(i=>Math.abs(mix(i)-ink[i])<6);const back=st.tool==='pick'?(st.prevTool&&st.prevTool!=='pick'?st.prevTool:'brush'):null;
  pickColour(isInk?'ink':hx);if(back)setTool(back);toast('Colour picked: '+(isInk?'ink black':hx))}
function makeFill(p,erase){const l=editable();if(!l)return;if(p.x<0||p.y<0||p.x>DW||p.y>DH)return;
  if(erase&&l.cx.getImageData(Math.min(IW-1,Math.round(p.x*RES)),Math.min(IH-1,Math.round(p.y*RES)),1,1).data[3]<16){toast('Nothing to remove there on this layer');return}
  const src=erase?l.cv:st.fillAll?compositeAll():l.cv,pts=[p],tol=erase?Math.round(bgT(st.bgTol)*1.6):110;if(st.mirror){const x2=DW-p.x;if(Math.abs(x2-p.x)>1)pts.push({x:x2,y:p.y})}
  const parts=[];for(const q of pts){const r=floodMask(src,Math.round(q.x*RES),Math.round(q.y*RES),tol);if(r)parts.push({X:r.X,Y:r.Y,W:r.W,H:r.H,a:rleEnc(r.A,r.W,r.H),b:rleEnc(r.B,r.W,r.H)})}
  if(!parts.length)return;const o=erase?{t:'fillr',erase:true,res:RES,parts,c:'#000000',op:100}:{t:'fillr',res:RES,parts,c:st.c,op:getSet().op};commitObjs(l,l.objs.concat([o]),o)}
cv.addEventListener('pointerdown',ev=>{
  const sp=scrPt(ev);ptrs.set(ev.pointerId,{x:sp.x,y:sp.y,sx:sp.x,sy:sp.y,type:ev.pointerType});if(ev.pointerType==='pen')penSeen=true;closePops();
  if(ev.pointerType==='touch'){const n=touches().length;if(n===1)tap={t0:Date.now(),max:1,moved:false};else if(tap)tap.max=Math.max(tap.max,n)}
  if(ev.pointerType==='touch'&&touches().length>=2){if(cur&&ptrs.get(pid)?.type==='touch')cancelStroke();pan=null;blockTouch=true;lasso=null;selDrag=null;fltDrag=null;textDown=null;photoDrag=null;
    if(textDrag){textDrag=null;skipObj=null;buildLayer(AL())}if(pid!==null&&ptrs.get(pid)?.type!=='pen')pid=null;
    const [a,b]=touches();if(photoAdjust&&D&&D.ref){if(!photoPinch)photoPinch=startPhotoPinch(a,b)}else if(!pinch){const m0={x:(a.x+b.x)/2,y:(a.y+b.y)/2};pinch={d0:Math.hypot(a.x-b.x,a.y-b.y)||1,m0,v0:{...view},q0:toDocS(m0),a0:Math.atan2(b.y-a.y,b.x-a.x),rot:false}}sync();draw();return}
  if(ev.pointerType==='touch'&&blockTouch)return;
  if(photoAdjust&&D&&D.ref&&!space&&ev.button!==1&&!cutMode){if(pid!==null)return;pid=ev.pointerId;capP(pid);photoDrag={p0:docPt(ev),x0:D.ref.x,y0:D.ref.y};return}
  if(flt&&!space&&ev.button!==1){if(pid!==null)return;const p=docPt(ev),h=fltHandles(flt.o);let kind=null;
    if(dist(sp,toS(h.br))<26)kind='scale';else if(dist(sp,toS(h.rot))<26)kind='rotate';else if(inPoly(p,h.corners))kind='move';
    if(kind==='move'&&flt.bg&&flt.bg.on){bgTapAt(p);return}
    if(kind){pid=ev.pointerId;capP(pid);const o=flt.o;fltDrag={kind,p0:p,o0:{...o},c:h.c};return}
    commitFloat();return}
  if(cutMode||st.tool==='hand'||space||ev.button===1||(ev.pointerType==='touch'&&penSeen)){capP(ev.pointerId);pan={id:ev.pointerId,x:sp.x,y:sp.y,vx:view.x,vy:view.y};sync();ev.preventDefault();return}
  if(pid!==null||(ev.pointerType==='mouse'&&ev.button!==0))return;
  if(textEd){commitText();return}
  if(sel){const p2=docPt(ev),h=selHandles();let kind=null;
    if(dist(sp,toS(h.br))<26)kind='scale';else if(dist(sp,toS(h.rot))<26)kind='rotate';else if(inPoly(p2,sel.poly.map(a=>M.ap(sel.m,{x:a[0],y:a[1]}))))kind='move';
    if(kind){pid=ev.pointerId;capP(pid);selDrag={kind,p0:p2,m0:sel.m.slice(),c:selCentre()};return}
    commitSel();if(st.tool!=='lasso')return}
  $('note').textContent='';
  if(!['lasso','text'].includes(st.tool)&&!editable())return;
  if(st.tool==='lasso'){if(!editable())return;const p2=docPt(ev);pid=ev.pointerId;capP(pid);lasso=[[r1(p2.x),r1(p2.y)]];draw();return}
  if(st.tool==='text'){const p2=docPt(ev);pid=ev.pointerId;capP(pid);textDown={sp,p:p2,idx:hitText(p2)};return}
  const p=docPt(ev),s=getSet(),mx=st.mirror?DW/2:null;
  if(st.tool==='pick'||(ev.altKey&&['brush','fill','text'].includes(st.tool))){pickAt(p);return}
  if(st.tool==='fill'){makeFill(p);return}
  if(st.tool==='eraser'&&st.emode==='tap'){makeFill(p,true);return}
  pid=ev.pointerId;capP(pid);snapped=false;fPrev=1;lastT=ev.timeStamp;lastBox=null;
  const k=st.tool==='brush'?st.brush:'eraser',B=bOf(k),f0=ev.pointerType==='pen'&&B.press&&ev.pressure>0?.2+Math.pow(ev.pressure,GAM[st.press]||1)*1.15:1;
  cur={t:'free',k,p:[[r1(p.x),r1(p.y),f0]],c:st.c,sw:s.size,op:s.op,mx};if(B.kind)cur.seed=(Math.random()*1e9)|0;if(k==='eraser')cur.c='#000000';draw()});
cv.addEventListener('pointermove',ev=>{const sp=scrPt(ev),pr=ptrs.get(ev.pointerId);
  if(pr){pr.x=sp.x;pr.y=sp.y;if(tap&&pr.type==='touch'&&Math.hypot(sp.x-pr.sx,sp.y-pr.sy)>12)tap.moved=true}
  if(ev.pointerType!=='touch')hover=sp;
  if(photoPinch){const t=touches();if(t.length>=2)movePhotoPinch(t[0],t[1]);return}
  if(pinch){const t=touches();if(t.length<2)return;const [a,b]=t,d=Math.hypot(a.x-b.x,a.y-b.y),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},v=pinch.v0,ns=clampS(v.s*d/pinch.d0);
    const an=Math.atan2(b.y-a.y,b.x-a.x);let da=normA(an-pinch.a0);if(!pinch.rot&&Math.abs(da)>.2){pinch.rot=true;pinch.a0=an;da=0}
    let nr=pinch.rot?normA((v.r||0)+da):(v.r||0);if(pinch.rot&&Math.abs(nr)<.05)nr=0;
    view.s=ns;view.r=nr;view.x=v.x;view.y=v.y;placeView(pinch.q0,m);autoFit=false;keepOn();syncZoom();draw();return}
  if(pan&&ev.pointerId===pan.id){view.x=pan.vx+sp.x-pan.x;view.y=pan.vy+sp.y-pan.y;autoFit=false;keepOn();draw();return}
  if(photoDrag&&ev.pointerId===pid){const p=docPt(ev);D.ref.x=photoDrag.x0+p.x-photoDrag.p0.x;D.ref.y=photoDrag.y0+p.y-photoDrag.p0.y;draw();return}
  if(fltDrag&&ev.pointerId===pid&&flt){const p=docPt(ev),d=fltDrag,o=flt.o,o0=d.o0;
    if(d.kind==='move'){o.x=o0.x+p.x-d.p0.x;o.y=o0.y+p.y-d.p0.y}
    else if(d.kind==='scale'){const f=Math.max(.03,dist(p,d.c)/Math.max(1,dist(d.p0,d.c)));o.w=o0.w*f;o.h=o0.h*f;o.x=d.c.x-o.w/2;o.y=d.c.y-o.h/2}
    else o.r=(o0.r||0)+Math.atan2(p.y-d.c.y,p.x-d.c.x)-Math.atan2(d.p0.y-d.c.y,d.p0.x-d.c.x);draw();return}
  if(selDrag&&ev.pointerId===pid&&sel){const p=docPt(ev),d=selDrag;
    if(d.kind==='move')sel.m=M.mul(M.T(p.x-d.p0.x,p.y-d.p0.y),d.m0);
    else if(d.kind==='scale'){const f=Math.max(.05,dist(p,d.c)/Math.max(1,dist(d.p0,d.c)));sel.m=about(d.c,M.S(f,f),d.m0)}
    else{const a=Math.atan2(p.y-d.c.y,p.x-d.c.x)-Math.atan2(d.p0.y-d.c.y,d.p0.x-d.c.x);sel.m=about(d.c,M.R(a),d.m0)}draw();return}
  if(lasso&&ev.pointerId===pid){const p=docPt(ev),l=lasso[lasso.length-1];if(Math.hypot(p.x-l[0],p.y-l[1])*view.s>3)lasso.push([r1(p.x),r1(p.y)]);draw();return}
  if(textDown&&ev.pointerId===pid){if(!textDrag&&textDown.idx>=0&&dist(sp,textDown.sp)>8){const l=AL(),o=l.objs[textDown.idx];if(l.locked)return;skipObj=o;buildLayer(l);textDrag={o:{...o},x0:o.x,y0:o.y}}
    if(textDrag){const p=docPt(ev);textDrag.o.x=textDrag.x0+p.x-textDown.p.x;textDrag.o.y=textDrag.y0+p.y-textDown.p.y;draw()}return}
  if(ev.pointerId!==pid||!cur){draw();return}if(snapped)return;
  let evs=ev.getCoalescedEvents?ev.getCoalescedEvents():[];if(!evs.length)evs=[ev];let moved=false;
  for(const e of evs){const q=docPt(e),l=cur.p[cur.p.length-1],d=Math.hypot(q.x-l[0],q.y-l[1]);if(d*view.s<1.2)continue;
    const dt=Math.max(1,e.timeStamp-lastT);lastT=e.timeStamp;const f=force(e,d,dt);
    cur.p.push([r1(l[0]+(q.x-l[0])*.6),r1(l[1]+(q.y-l[1])*.6),Math.round(f*100)/100]);moved=true}
  if(moved&&st.smart&&st.tool==='brush'&&!bOf(cur.k).kind){clearTimeout(holdT);holdT=setTimeout(trySnap,550)}draw()});
function end(ev){const wasTouch=ptrs.get(ev.pointerId)?.type==='touch';ptrs.delete(ev.pointerId);
  if(pinch&&touches().length<2)pinch=null;
  if(photoPinch&&touches().length<2){photoPinch=null;dirty()}
  if(wasTouch&&!touches().length){blockTouch=false;
    if(tap&&!cutMode&&!tap.moved&&Date.now()-tap.t0<450&&tap.max>=2){tap.max===2?doUndo():doRedo();toast(tap.max===2?'Undo':'Redo')}tap=null}
  if(pan&&ev.pointerId===pan.id){pan=null;sync();return}
  if(photoDrag&&ev.pointerId===pid){photoDrag=null;pid=null;dirty();return}
  if(fltDrag&&ev.pointerId===pid){fltDrag=null;pid=null;draw();return}
  if(selDrag&&ev.pointerId===pid){selDrag=null;pid=null;draw();return}
  if(lasso&&ev.pointerId===pid){const poly=lasso;lasso=null;pid=null;const b=bbox(P2(poly));if(poly.length>=3&&b.w*b.h>150)startSel(poly);else draw();return}
  if(textDown&&ev.pointerId===pid){const td=textDown;textDown=null;pid=null;
    if(textDrag){const o=textDrag.o,l=AL();textDrag=null;skipObj=null;const next=l.objs.slice();next[td.idx]={...o,x:r1(o.x),y:r1(o.y)};commitObjs(l,next)}
    else openText(td.p,td.idx);return}
  if(ev.pointerId!==pid)return;pid=null;clearTimeout(holdT);if(!cur)return;let o=cur;cur=null;lastBox=null;
  if(!snapped&&o.t==='free'){const q=docPt(ev),l=o.p[o.p.length-1];if(Math.hypot(q.x-l[0],q.y-l[1])>1)o.p.push([r1(q.x),r1(q.y),l[2]]);
    if(st.smart&&st.tool==='brush'&&!bOf(o.k).kind&&o.p.length>4){const s=recognise(o.p.map(a=>({x:a[0],y:a[1]})));if(s){snapped={free:o,name:s.name};delete s.name;o=Object.assign(s,{k:o.k,c:o.c,sw:Math.max(2,o.sw),op:o.op,mx:o.mx})}}}
  const l=AL();commitObjs(l,l.objs.concat([o]),o);
  if(snapped){const sn=snapped,idx=l.objs.length-1;toast('Snapped into a '+sn.name,'Keep my line',()=>{if(l.objs[idx]===o){const next=l.objs.slice();next[idx]=sn.free;l.objs=next;buildLayer(l);draw();dirty()}})}
  snapped=false}
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
cv.addEventListener('pointerleave',()=>{hover=null;draw()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),k=e.deltaMode===1?16:1;if(photoAdjust&&D&&D.ref&&!(e.ctrlKey||e.metaKey)){photoWheel(e,r,k);return}
  if(e.ctrlKey||e.metaKey)zoomAt(Math.exp(-e.deltaY*k*.01),e.clientX-r.left,e.clientY-r.top);
  else{view.x-=(e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX)*k;view.y-=(e.shiftKey&&!e.deltaX?0:e.deltaY)*k;autoFit=false;keepOn();draw()}},{passive:false});
let gs=1;stage.addEventListener('gesturestart',e=>{e.preventDefault();gs=view.s});
stage.addEventListener('gesturechange',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoomAt(gs*e.scale/view.s,e.clientX-r.left,e.clientY-r.top)});

/* ---------- keys ---------- */
addEventListener('keydown',e=>{if(e.key==='Escape'){$('ov').classList.remove('on');closePops();$('help').classList.add('hide');closeSheet();if(sel)cancelSel();if(flt){flt=null;sync();draw()}if(cutMode)exitCut();return}
  if(!D||shbg.classList.contains('on')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  if(cutMode)return;
  if(e.key===' '){e.preventDefault();if(!space){space=true;sync()}return}
  if((sel||flt)&&e.key==='Enter'){sel?commitSel():commitFloat();return}if(sel&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();delSel();return}
  if(mod&&k==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo();return}
  if(mod&&k==='y'){e.preventDefault();doRedo();return}
  if(mod&&(k==='='||k==='+'||k==='-')){e.preventDefault();zoomAt(k==='-'?.8:1.25,SW/2,SH/2);return}
  if(mod&&k==='0'){e.preventDefault();fit();return}
  if(mod||e.altKey)return;
  if(k==='r'){turnPage(e.shiftKey?-15:15);return}
  const map={b:'brush',e:'eraser',f:'fill',l:'lasso',t:'text',h:'hand',k:'pick'};
  if(map[k]){setTool(map[k]);return}else if(k==='p'){setBrush('pencil');return}else if(k==='i'){setBrush('ink');return}
  else if(k==='s'){$('smart').onclick();return}else if(k==='x'){$('mirror').onclick();return}
  else if(k==='='||k==='+'){zoomAt(1.25,SW/2,SH/2);return}else if(k==='-'||k==='_'){zoomAt(.8,SW/2,SH/2);return}
  else if(k==='0'){fit();return}else if(k==='1'){zoomAt(1/view.s,SW/2,SH/2);return}
  else if((k==='['||k===']')&&getSet().size){const s=getSet();s.size=Math.max(1,Math.min(st.tool==='text'?200:120,s.size+(k===']'?1:-1)*Math.max(1,Math.round(s.size*.15))))}else return;
  sync();savePrefs();draw()});
addEventListener('keyup',e=>{if(e.key===' '){space=false;sync()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveNow()});
addEventListener('pagehide',()=>{saveNow()});

/* ---------- cut files: outlines, colour layers, shadow box sheets, pen lines ---------- */
function chaikin(P,closed,it,cap=1e9){for(let k=0;k<it;k++){const n=P.length,Q=[];if(n<3)return P;const Lp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  for(let i=0;i<(closed?n:n-1);i++){const a=P[i],b=P[(i+1)%n],t=Math.min(.25,cap/Math.max(1e-6,dist(a,b)));Q.push(Lp(a,b,t),Lp(a,b,1-t))}if(!closed){Q.unshift(P[0]);Q.push(P[n-1])}P=Q}return P}
function rdpClosed(P,eps){if(P.length<4)return P;let far=0,m=0;P.forEach((q,i)=>{const d=dist(q,P[0]);if(d>m){m=d;far=i}});
  return rdp(P.slice(0,far+1),eps).slice(0,-1).concat(rdp(P.slice(far).concat([P[0]]),eps).slice(0,-1))}
function areaOf(P){let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j].x+P[i].x)*(P[j].y-P[i].y);return Math.abs(a/2)}
function gridOf(){const k=Math.min(1,1400/Math.max(DW,DH));return{k,w:Math.ceil(DW*k)+2,h:Math.ceil(DH*k)+2}}
function gridDraw(G,fn,bg){const c=mk(G.w,G.h),x=c.getContext('2d',{willReadFrequently:true});if(bg){x.fillStyle=bg;x.fillRect(0,0,G.w,G.h)}x.setTransform(G.k,0,0,G.k,1,1);x.save();fn(x);x.restore();return x.getImageData(0,0,G.w,G.h).data}
const drawVisible=x=>{for(const l of L)if(l.visible){x.globalAlpha=l.opacity/100;x.globalCompositeOperation=GCO[l.blend];x.drawImage(l.cv,0,0,DW,DH)}};
const drawPhoto=x=>{const R=D.ref;x.beginPath();x.rect(0,0,DW,DH);x.clip();x.translate(R.x+R.w/2,R.y+R.h/2);x.rotate(R.r);x.scale(R.flip?-1:1,1);x.drawImage(refImg,-R.w/2,-R.h/2,R.w,R.h)};
function edge0(m,G){const {w,h}=G;for(let X=0;X<w;X++){m[X]=0;m[(h-1)*w+X]=0}for(let Y=0;Y<h;Y++){m[Y*w]=0;m[Y*w+w-1]=0};return m}
function traceMask(m,G){const {w,h,k}=G,RW=2*w+4,adj=new Map();edge0(m,G);
  const add=(a,b)=>{let A=adj.get(a);if(!A)adj.set(a,A=[]);A.push(b);let B=adj.get(b);if(!B)adj.set(b,B=[]);B.push(a)};
  for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const i=y*w+x,c=m[i]*8+m[i+1]*4+m[i+w+1]*2+m[i+w];if(c===0||c===15)continue;
    const T=(2*y)*RW+2*x+1,Rr=(2*y+1)*RW+2*x+2,B=(2*y+2)*RW+2*x+1,Lf=(2*y+1)*RW+2*x;
    switch(c){case 1:add(Lf,B);break;case 2:add(B,Rr);break;case 3:add(Lf,Rr);break;case 4:add(T,Rr);break;case 5:add(T,Rr);add(Lf,B);break;case 6:add(T,B);break;case 7:add(T,Lf);break;
      case 8:add(T,Lf);break;case 9:add(T,B);break;case 10:add(T,Lf);add(B,Rr);break;case 11:add(T,Rr);break;case 12:add(Lf,Rr);break;case 13:add(B,Rr);break;case 14:add(Lf,B);break}}
  const seen=new Set(),loops=[],eps=(.5+cut.smooth*.45)/k,minA=(cut.speck*3)**2,toP=key=>({x:((key%RW)/2+.5-1)/k,y:(Math.floor(key/RW)/2+.5-1)/k});
  for(const start of adj.keys()){if(seen.has(start))continue;const P=[];let prev=-1,c=start,guard=0;
    while(guard++<5e6){seen.add(c);P.push(toP(c));const n=adj.get(c),nx=n[0]!==prev?n[0]:n[1];if(nx===undefined||nx===start||seen.has(nx))break;prev=c;c=nx}
    if(P.length<4)continue;let Q=rdpClosed(P,eps);if(cut.smooth>0)Q=chaikin(Q,true,cut.smooth>=3?3:2,(1.5+cut.smooth*1.5)/k);const a=areaOf(Q);if(Q.length>=3&&a>=minA)loops.push({pts:Q,closed:true,a,b:bbox(Q)})}
  loops.sort((p,q)=>q.a-p.a);
  for(let i=0;i<loops.length;i++){const Lp=loops[i],p=Lp.pts[0];let depth=0;
    for(let j=0;j<i;j++){const O=loops[j].b;if(p.x<O.x||p.y<O.y||p.x>O.x+O.w||p.y>O.y+O.h)continue;if(inPoly(p,loops[j].pts))depth++}Lp.depth=depth}
  return loops}
function dilate(m,G,r){if(r<1)return m;const {w,h}=G;let a=m;r=Math.round(r);
  const t=new Uint8Array(w*h);for(let y=0;y<h;y++){let run=-1e9;for(let x=0;x<w;x++){if(a[y*w+x])run=x;t[y*w+x]=x-run<=r?1:0}run=1e9;for(let x=w-1;x>=0;x--){if(a[y*w+x])run=x;if(run-x<=r)t[y*w+x]=1}}
  const o=new Uint8Array(w*h);for(let x=0;x<w;x++){let run=-1e9;for(let y=0;y<h;y++){if(t[y*w+x])run=y;o[y*w+x]=y-run<=r?1:0}run=1e9;for(let y=h-1;y>=0;y--){if(t[y*w+x])run=y;if(run-y<=r)o[y*w+x]=1}}
  return o}
/* round grow by r grid pixels (chamfer distance), smoother than the square dilate for borders */
function growRound(m,G,r){const {w,h}=G,N=w*h,d=new Float32Array(N);for(let i=0;i<N;i++)d[i]=m[i]?0:1e9;const a=1,b=1.4142;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=d[i];if(x>0)v=Math.min(v,d[i-1]+a);if(y>0){v=Math.min(v,d[i-w]+a);if(x>0)v=Math.min(v,d[i-w-1]+b);if(x<w-1)v=Math.min(v,d[i-w+1]+b)}d[i]=v}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;let v=d[i];if(x<w-1)v=Math.min(v,d[i+1]+a);if(y<h-1){v=Math.min(v,d[i+w]+a);if(x<w-1)v=Math.min(v,d[i+w+1]+b);if(x>0)v=Math.min(v,d[i+w-1]+b)}d[i]=v}
  const o=new Uint8Array(N);for(let i=0;i<N;i++)o[i]=d[i]<=r?1:0;return o}
function openMask(m,G,r){const inv=new Uint8Array(m.length);for(let i=0;i<m.length;i++)inv[i]=m[i]?0:1;const e=dilate(inv,G,r);for(let i=0;i<e.length;i++)e[i]=e[i]?0:1;return dilate(e,G,r)}
function components(m,G,minPx){const {w,h}=G,lab=new Int32Array(w*h);let n=0;const st_=[];
  for(let i=0;i<w*h;i++){if(!m[i]||lab[i])continue;let size=0;st_.push(i);lab[i]=-1;
    while(st_.length){const j=st_.pop();size++;const x=j%w;for(const q of [j-1,j+1,j-w,j+w]){if(q<0||q>=w*h||(q===j-1&&x===0)||(q===j+1&&x===w-1))continue;if(m[q]&&!lab[q]){lab[q]=-1;st_.push(q)}}}
    if(size>=minPx)n++}return n}
function maskBox(m,G){const {w,h}=G;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return x1<0?null:{x0,y0,x1,y1}}
function avgCol(d,m){let r=0,g=0,b=0,n=0;for(let i=0;i<m.length;i++)if(m[i]&&d[i*4+3]>200){r+=d[i*4];g+=d[i*4+1];b+=d[i*4+2];n++}return n?hex([r/n,g/n,b/n]):INK}
/* colour vectoriser: finds the main colours with a weighted k-means on a colour histogram */
function quantise(d,G,n,photo){const N=G.w*G.h,bg=new Uint8Array(N),bins=new Float64Array(4096*4);
  for(let i=0;i<N;i++){const j=i*4,r=d[j],g=d[j+1],b=d[j+2],a=d[j+3];
    if(photo?(.299*r+.587*g+.114*b>235):a<128){bg[i]=1;continue}if(!photo&&a<200)continue;
    const k=((r>>4)<<8|(g>>4)<<4|(b>>4))*4;bins[k]++;bins[k+1]+=r;bins[k+2]+=g;bins[k+3]+=b}
  const B=[];for(let i=0;i<4096;i++){const c=bins[i*4];if(c)B.push({c,r:bins[i*4+1]/c,g:bins[i*4+2]/c,b:bins[i*4+3]/c})}
  if(!B.length)return null;B.sort((p,q)=>q.c-p.c);
  const d2=(p,q)=>(p.r-q.r)**2+(p.g-q.g)**2+(p.b-q.b)**2,C=[];
  for(const b of B){if(C.length>=n)break;if(C.every(c=>d2(c,b)>48*48))C.push({r:b.r,g:b.g,b:b.b})}
  for(let it=0;it<12;it++){const S=C.map(()=>({c:0,r:0,g:0,b:0}));for(const b of B){let bi=0,bd=1e9;C.forEach((c,i)=>{const dd=d2(c,b);if(dd<bd){bd=dd;bi=i}});const s=S[bi];s.c+=b.c;s.r+=b.r*b.c;s.g+=b.g*b.c;s.b+=b.b*b.c}
    S.forEach((s,i)=>{if(s.c)C[i]={r:s.r/s.c,g:s.g/s.c,b:s.b/s.c}})}
  const lab=new Int8Array(N).fill(-1),cnt=new Array(C.length).fill(0);
  for(let i=0;i<N;i++){if(bg[i])continue;const j=i*4;if(!photo&&d[j+3]<128)continue;const p={r:d[j],g:d[j+1],b:d[j+2]};let bi=0,bd=1e9;C.forEach((c,ci)=>{const dd=d2(c,p);if(dd<bd){bd=dd;bi=ci}});lab[i]=bi;cnt[bi]++}
  for(let pass=0;pass<2;pass++){const w=G.w,h=G.h,nl=lab.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,me=lab[i],cnt9=new Map();let same=0;
      for(const q of [i-w-1,i-w,i-w+1,i-1,i+1,i+w-1,i+w,i+w+1]){const v=lab[q];if(v===me)same++;cnt9.set(v,(cnt9.get(v)||0)+1)}
      if(same<3){let best=me,bc=-1;for(const [v,c] of cnt9)if(c>bc){bc=c;best=v}nl[i]=best}}lab.set(nl)}
  cnt.fill(0);for(let i=0;i<N;i++)if(lab[i]>=0)cnt[lab[i]]++;
  return C.map((c,i)=>{const m=new Uint8Array(N);for(let q=0;q<N;q++)m[q]=lab[q]===i?1:0;return{col:hex([c.r,c.g,c.b]),m,count:cnt[i]}}).filter(o=>o.count>N*.0004).sort((p,q)=>q.count-p.count)}
function centreLines(){const out=[],eps=.3+cut.smooth*.5;
  const add=(P,closed,o)=>{if(P.length<2)return;out.push({pts:P,closed});if(o.mx!=null)out.push({pts:P.map(p=>({x:2*o.mx-p.x,y:p.y})),closed})};
  const walkObjs=objs=>{for(const o of objs){if(o.k==='eraser'||(bOf(o.k).kind&&o.t==='free'))continue;
    if(o.t==='layer')walkObjs(o.objs||[]);
    else if(o.t==='free'){if(o.p.length<2)continue;let P=rdp(o.p.map(a=>({x:a[0],y:a[1]})),eps);if(cut.smooth>1)P=chaikin(P,false,2);add(P,false,o)}
    else if(o.t==='line')add(o.p.map(q=>({x:q.x,y:q.y})),false,o);
    else if(o.t==='rect')add([{x:o.x,y:o.y},{x:o.x+o.w,y:o.y},{x:o.x+o.w,y:o.y+o.h},{x:o.x,y:o.y+o.h}],true,o);
    else if(o.t==='ell'){const P=[];for(let i=0;i<72;i++){const a=i/72*Math.PI*2;P.push({x:o.cx+Math.cos(a)*o.rx,y:o.cy+Math.sin(a)*o.ry})}add(P,true,o)}
    else if(o.t==='poly')add(o.p.map(q=>({x:q.x,y:q.y})),true,o)}};
  for(const l of L)if(l.visible)walkObjs(l.objs);return out}
function buildCut(){const G=gridOf(),out=[],warn=[];const photo=(cut.mode==='outline'||cut.mode==='colours')&&cut.src==='photo'&&D.ref&&refImg;
  const trace=(m,name,col)=>({name,col,paths:traceMask(m,G),inc:true});
  if(cut.mode==='pen'){out.push({name:'Pen lines',col:INK,paths:centreLines(),inc:true});return{out,warn}}
  if(cut.mode==='outline'){const d=photo?gridDraw(G,drawPhoto,'#fff'):gridDraw(G,drawVisible),m=new Uint8Array(G.w*G.h);
    if(photo){for(let i=0;i<m.length;i++){const j=i*4;m[i]=(.299*d[j]+.587*d[j+1]+.114*d[j+2])<cut.thrP?1:0}}else{const t=255-cut.thrD;for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>t?1:0}
    const o=trace(m,'Cut',INK);if(!cut.holes)o.paths=o.paths.filter(p=>p.depth===0);out.push(o);return{out,warn}}
  let parts=[];
  if(cut.mode==='colours'){const d=photo?gridDraw(G,drawPhoto,'#fff'):gridDraw(G,drawVisible),q=quantise(d,G,cut.n,photo);if(!q)return{out,warn:['Nothing to cut yet.']};
    parts=q.map((c,i)=>({name:`Colour ${i+1}`,col:c.col,m:c.m}));
    if(cut.ord&&cut.ord.length){const rgbD=(a,b)=>{const p=rgbOf(a),q=rgbOf(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
      const rank=c=>{let bi=-1,bd=60;cut.ord.forEach((o,i)=>{const d=rgbD(o,c);if(d<bd){bd=d;bi=i}});return bi<0?999:bi};
      parts=parts.map((p,i)=>({p,i,r:rank(p.col)})).sort((a,b)=>a.r-b.r||a.i-b.i).map(o=>o.p)}
    parts.forEach((p,i)=>p.name=`Colour ${i+1}`);
    const u=new Uint8Array(G.w*G.h);parts.forEach(p=>{for(let i=0;i<u.length;i++)if(p.m[i])u[i]=1});const ub=maskBox(u,G);
    if(ub&&photo){const r=Math.max(1,Math.round((.4)/(cut.w*10/(ub.x1-ub.x0+1))));parts.forEach(p=>{p.m=openMask(p.m,G,r)});parts=parts.filter(p=>maskBox(p.m,G))}}
  else{const vis=L.filter(l=>l.visible);
    for(const l of vis){const d=gridDraw(G,x=>{x.globalAlpha=l.opacity/100;x.drawImage(l.cv,0,0,DW,DH)}),m=new Uint8Array(G.w*G.h);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>64?1:0;
      parts.push({name:l.name,col:avgCol(d,m),m,empty:!maskBox(m,G)})}
    parts=parts.filter(p=>!p.empty)}
  if(cut.mode==='shadow'){const mmPerPx=cut.w*10/(DW*G.k),f=Math.max(1,Math.round(cut.frame/mmPerPx));const tints=['#6c6a65','#2f54d4','#c8452b','#2f6b4a','#6b4fc8','#d99a2b','#2a8c8c','#8a5a3c'];
    parts.forEach((p,i)=>{const {w,h}=G;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(x<=f||y<=f||x>=w-1-f||y>=h-1-f)p.m[y*w+x]=1;
      const pieces=components(p.m,G,Math.max(4,(cut.speck*3*G.k)**2));if(pieces>1)warn.push(`${p.name}: ${pieces-1} piece${pieces>2?'s':''} not joined to the frame will fall out — join them with a bridge or merge them into the frame.`);
      const n=parts.length;out.push({...trace(p.m,`Sheet ${i+1}${i===0?' (back)':i===n-1?' (front)':''} · ${p.name}`,tints[i%tints.length])})});
    return{out,warn}}
  if(!parts.length)return{out,warn:['Nothing to cut yet. Show at least one layer with something on it.']};
  let all=new Uint8Array(G.w*G.h);parts.forEach(p=>{for(let i=0;i<all.length;i++)if(p.m[i])all[i]=1});let bx=maskBox(all,G);
  if(cut.border&&bx){const cw=bx.x1-bx.x0+1,W10=cut.w*10,bw=Math.min(cut.bw,W10/4),r=bw*cw/Math.max(1,W10-2*bw);
    const grown=growRound(all,G,r),ring=new Uint8Array(all.length);for(let i=0;i<ring.length;i++)ring[i]=grown[i]&&!all[i]?1:0;
    parts.unshift({name:'Border',col:cut.bc,m:ring});all=grown;bx=maskBox(all,G)}
  if(cut.layout==='stacked'){for(let i=0;i<parts.length;i++){const u=new Uint8Array(G.w*G.h);for(let j=i;j<parts.length;j++){const m=parts[j].m;for(let q=0;q<u.length;q++)if(m[q])u[q]=1}parts[i].mm=u}}
  else{const mmPerPx=bx?cut.w*10/(bx.x1-bx.x0+1):1,r=(cut.overlap/10)/mmPerPx;parts.forEach((p,i)=>{p.mm=i<parts.length-1?dilate(p.m,G,r):p.m})}
  parts.forEach(p=>out.push(trace(p.mm,p.name,p.col)));return{out,warn}}
function runCut(){if(!cutMode||!D)return;let r;try{r=buildCut()}catch(e){logErr('cut: '+e);r={out:[],warn:['Something went wrong making the cut lines.']}}
  const prev=cutOut||[];cutOut=r.out;cutOut.forEach((o,i)=>{if(prev[i]&&prev[i].name===o.name&&prev[i].col===o.col)o.inc=prev[i].inc});$('cWarn').textContent=r.warn.join(' ');if(cut.show>=cutOut.length)cut.show=-1;renderOuts();cutInfo();draw()}
function scheduleCut(){clearTimeout(cutT);cutT=setTimeout(runCut,150)}
function incOuts(){return(cutOut||[]).filter(o=>o.inc&&o.paths.length)}
function cutFrame(){if(cut.mode==='shadow')return{x:0,y:0,w:DW,h:DH};const pts=incOuts().flatMap(o=>o.paths.flatMap(p=>p.pts));return pts.length?bbox(pts):null}
function cutInfo(){const el=$('cInfo'),o=incOuts(),b=cutFrame();if(!o.length||!b){el.textContent=cut.mode==='pen'?'No pen lines yet.':'Nothing to cut yet. Draw solid shapes, or use the rubber to make holes.';return}
  const paths=o.reduce((a,x)=>a+x.paths.length,0),pts=o.reduce((a,x)=>a+x.paths.reduce((s,p)=>s+p.pts.length,0),0),hc=b.h/Math.max(b.w,1)*cut.w;
  el.textContent=`${o.length>1?o.length+' files · ':''}${paths} cut path${paths===1?'':'s'} · ${pts} points · ${cut.w} × ${hc.toFixed(1)} cm`}
function renderOuts(){const box=$('cOuts'),multi=cutOut&&cutOut.length>1;box.classList.toggle('hide',!multi);if(!multi){box.innerHTML='';return}
  const mv=cut.mode==='colours'&&cutOut.filter(o=>o.name!=='Border').length>1;
  box.innerHTML=(mv?'<span class="ordh">Bottom</span>':'')+cutOut.map((o,i)=>`<label class="chip" aria-pressed="${cut.show===i}" data-i="${i}"><input type="checkbox" ${o.inc?'checked':''} aria-label="Include ${esc(o.name)}"><i style="background:${esc(o.col)}"></i><span>${esc(o.name)}</span>${mv&&o.name!=='Border'?`<button class="mv" data-d="-1" title="Move down: lower layers run underneath the ones above" aria-label="Move ${esc(o.name)} down">↓</button><button class="mv" data-d="1" title="Move up" aria-label="Move ${esc(o.name)} up">↑</button>`:''}</label>`).join('')+(mv?'<span class="ordh">Top</span>':'')+
    `<button class="chip" id="cAll" aria-pressed="${cut.show<0}">Show all</button>`;
  box.querySelectorAll('.chip[data-i]').forEach(ch=>{const i=+ch.dataset.i;ch.querySelector('input').onchange=e=>{cutOut[i].inc=e.target.checked;cutInfo();draw()};
    ch.querySelectorAll('.mv').forEach(bt=>bt.onclick=e=>{e.preventDefault();e.stopPropagation();moveCol(i,+bt.dataset.d)});
    ch.onclick=e=>{if(e.target.tagName==='INPUT'||e.target.classList.contains('mv'))return;e.preventDefault();cut.show=cut.show===i?-1:i;renderOuts();draw()}});
  $('cAll').onclick=()=>{cut.show=-1;cutOut.forEach(o=>o.inc=true);renderOuts();cutInfo();draw()}}
function syncCut(){const m=cut.mode;document.querySelectorAll('#segCut button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===m));
  document.querySelectorAll('#cutp [data-m]').forEach(el=>el.classList.toggle('hide',!el.dataset.m.split(' ').includes(m)));
  if((m==='outline'||m==='colours')&&!(D&&D.ref))$('segSrc').classList.add('hide');
  document.querySelectorAll('#segSrc button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===cut.src));
  document.querySelectorAll('#segLay button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===cut.layout));$('ovL').classList.toggle('hide',!['colours','layers'].includes(m)||cut.layout!=='side');
  const thr=cut.src==='photo'?cut.thrP:cut.thrD;$('cThr').value=thr;$('cThrV').textContent=thr;$('cN').value=cut.n;$('cNV').textContent=cut.n;
  $('cOv').value=cut.overlap;$('cOvV').textContent=(cut.overlap/10).toFixed(1)+' mm';$('cFr').value=cut.frame;$('cFrV').textContent=cut.frame+' mm';
  $('cSm').value=cut.smooth;$('cSmV').textContent=cut.smooth;$('cSp').value=cut.speck;$('cSpV').textContent=cut.speck;$('cHoles').setAttribute('aria-pressed',cut.holes);$('cReg').setAttribute('aria-pressed',cut.reg);
  const bo=cut.border&&['colours','layers'].includes(m);$('cBord').setAttribute('aria-pressed',cut.border);$('cBwL').classList.toggle('hide',!bo);$('cBcL').classList.toggle('hide',!bo);
  if(document.activeElement!==$('cBw'))$('cBw').value=cut.bw;$('cBc').value=cut.bc;$('cMir').setAttribute('aria-pressed',cut.mirror);
  if(document.activeElement!==$('cW'))$('cW').value=cut.w;$('cW').previousSibling.textContent=m==='shadow'?'Sheet width ':'Width '}
function moveCol(i,d){const cols=cutOut.filter(o=>o.name!=='Border').map(o=>o.col),k=i-(cutOut[0]&&cutOut[0].name==='Border'?1:0),j=k+d;
  if(j<0||j>=cols.length)return;[cols[k],cols[j]]=[cols[j],cols[k]];cut.ord=cols;cut.show=-1;savePrefs();runCut();
  toast(d<0?'Moved down. Lower colours run underneath the ones above.':'Moved up')}
function enterCut(){if(!D)return;commitText();commitSel();commitFloat();photoOpen=false;photoAdjust=false;$('help').classList.add('hide');closePops();cutMode=true;cut.show=-1;if(cut.src==='photo'&&!D.ref)cut.src='drawing';
  stage.classList.add('cutting');sync();fit();requestAnimationFrame(fit);runCut()}
function exitCut(){cutMode=false;cutOut=null;stage.classList.remove('cutting');sync();fit();requestAnimationFrame(fit)}
const reCut=()=>{sync();savePrefs();scheduleCut()};
$('cutB').onclick=()=>cutMode?exitCut():enterCut();$('cClose').onclick=exitCut;
document.querySelectorAll('#segCut button').forEach(b=>b.onclick=()=>{cut.mode=b.dataset.v;cut.show=-1;cutOut=null;sync();savePrefs();requestAnimationFrame(fit);runCut()});
document.querySelectorAll('#segSrc button').forEach(b=>b.onclick=()=>{cut.src=b.dataset.v;reCut()});
document.querySelectorAll('#segLay button').forEach(b=>b.onclick=()=>{cut.layout=b.dataset.v;reCut()});
$('cThr').oninput=e=>{if(cut.src==='photo')cut.thrP=+e.target.value;else cut.thrD=+e.target.value;reCut()};
$('cN').oninput=e=>{cut.n=+e.target.value;reCut()};$('cOv').oninput=e=>{cut.overlap=+e.target.value;reCut()};$('cFr').oninput=e=>{cut.frame=+e.target.value;reCut()};
$('cSm').oninput=e=>{cut.smooth=+e.target.value;reCut()};$('cSp').oninput=e=>{cut.speck=+e.target.value;reCut()};
$('cHoles').onclick=()=>{cut.holes=!cut.holes;reCut()};
$('cBord').onclick=()=>{cut.border=!cut.border;reCut()};
$('cBw').oninput=e=>{const v=parseFloat(e.target.value);if(v>=0.5&&v<=15){cut.bw=Math.round(v*10)/10;savePrefs();scheduleCut()}};
$('cBc').oninput=e=>{cut.bc=e.target.value;savePrefs();scheduleCut()};
$('cMir').onclick=()=>{cut.mirror=!cut.mirror;sync();savePrefs();draw();toast(cut.mirror?'Files will be mirrored for iron-on when you download them':'Files will download the right way round')};$('cReg').onclick=()=>{cut.reg=!cut.reg;sync();savePrefs()};
$('cW').oninput=e=>{const v=parseFloat(e.target.value);if(v>0&&v<=300){cut.w=Math.round(v*10)/10;savePrefs();if(cut.mode==='shadow'||cut.layout==='side')scheduleCut();else cutInfo()}};

/* writers */
const fnum=v=>(Math.round(v*1000)/1000).toString();
function toMM(){const b=cutFrame();if(!b)return null;const mm=cut.w*10/Math.max(b.w,1e-6),reg=cut.reg&&(cut.mode==='colours'||cut.mode==='layers')&&incOuts().length>1,off=reg?12:0,W=b.w*mm+off*2,H=b.h*mm+off*2;
  const map=cut.mirror&&cut.mode!=='shadow'?p=>({x:W-((p.x-b.x)*mm+off),y:(p.y-b.y)*mm+off}):p=>({x:(p.x-b.x)*mm+off,y:(p.y-b.y)*mm+off});
  const marks=reg?[[2,2],[W-7,2],[2,H-7]].map(([x,y])=>({pts:[{x,y},{x:x+5,y},{x:x+5,y:y+5},{x,y:y+5}],closed:true})):[];
  return{W,H,files:incOuts().map(o=>({name:o.name,col:o.col,paths:o.paths.map(p=>({pts:p.pts.map(map),closed:p.closed})).concat(marks)}))}}
function dxfOf(paths,H){const Lx=['0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','4','9','$MEASUREMENT','70','1','0','ENDSEC','0','SECTION','2','ENTITIES'];
  for(const p of paths){Lx.push('0','POLYLINE','8','CUT','66','1','70',p.closed?'1':'0','10','0.0','20','0.0','30','0.0');
    for(const q of p.pts)Lx.push('0','VERTEX','8','CUT','10',fnum(q.x),'20',fnum(H-q.y),'30','0.0');Lx.push('0','SEQEND','8','CUT')}
  Lx.push('0','ENDSEC','0','EOF');return Lx.join('\r\n')+'\r\n'}
const dOf=paths=>paths.map(p=>'M'+p.pts.map(q=>fnum(q.x)+' '+fnum(q.y)).join(' L')+(p.closed?' Z':'')).join(' ');
function svgOf(files,W,H,pen){const g=files.map((f,i)=>`<g id="${esc(safeName(f.name).replace(/\s+/g,'-'))}"><path d="${dOf(f.paths)}" ${pen?`fill="none" stroke="${esc(f.col)}" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"`:`fill="${esc(f.col)}" fill-rule="evenodd"`}/></g>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${fnum(W)}mm" height="${fnum(H)}mm" viewBox="0 0 ${fnum(W)} ${fnum(H)}">\n${g}\n</svg>\n`}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zipOf(files){const enc=new TextEncoder(),parts=[],cen=[],now=new Date(),t=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),dd=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();let off=0;
  for(const f of files){const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,t,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);h.setUint16(28,0,true);
    parts.push(h,name,data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,t,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
    cen.push(c,name);off+=30+name.length+data.length}
  const size=cen.reduce((a,x)=>a+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,e],{type:'application/zip'})}
function cutExport(kind){const X=toMM();if(!X||!X.files.length){toast('Nothing to cut yet');return}const base='Skiss - '+safeName(D.name),pen=cut.mode==='pen';
  if(X.files.length===1){const f=X.files[0],name=base+(pen?' - pen lines':' - cut')+(cut.mirror&&cut.mode!=='shadow'?' - mirrored':'');
    if(kind==='svg')giveFile(new Blob([svgOf([{...f,col:pen?INK:'#000000'}],X.W,X.H,pen)],{type:'image/svg+xml'}),name+'.svg','image/svg+xml');
    else giveFile(new Blob([dxfOf(f.paths,X.H)],{type:'application/dxf'}),name+'.dxf','application/dxf');return}
  const n=X.files.length,label={colours:'colour layers',layers:'layers',shadow:'shadow box'}[cut.mode],zf=[];
  X.files.forEach((f,i)=>{const fn=`${String(i+1).padStart(2,'0')} ${safeName(f.name)}${cut.mode==='colours'?' '+f.col.slice(1):''}`;
    zf.push(kind==='svg'?{name:fn+'.svg',data:svgOf([f],X.W,X.H,false)}:{name:fn+'.dxf',data:dxfOf(f.paths,X.H)})});
  if(kind==='svg')zf.push({name:'All layers.svg',data:svgOf(X.files,X.W,X.H,false)});
  const order=X.files.map((f,i)=>`${i+1}. ${f.name}${cut.mode!=='shadow'?' — colour '+f.col:''}`).join('\r\n');
  zf.push({name:'Read me.txt',data:`Skiss ${VERSION} — ${D.name}\r\n${label}, ${n} files. Design ${fnum(cut.w)} cm wide; each file is ${fnum(X.W/10)} × ${fnum(X.H/10)} cm${X.W/10>cut.w+.01?' including registration marks':''}. All files share the same size and origin, so they line up.\r\n\r\nOrder, from the bottom (1) to the top (${n}):\r\n${order}\r\n\r\n`+
    (cut.mode==='shadow'?`Each sheet has a ${cut.frame} mm frame. Cut each sheet from card, then stack them with foam spacers between, sheet 1 at the back.\r\n`:
    `${cut.layout==='stacked'?'Stacked: each colour runs underneath the colours above it, so no gaps show. Apply from 1 upwards.':'Side by side: colours sit next to each other with a '+(cut.overlap/10).toFixed(1)+' mm overlap under the colour above.'}\r\n${X.files[0].paths.length&&cut.reg?'The small squares in the corners are registration marks: line them up on every layer, then peel them away.\r\n':''}`)+
    (cut.border&&cut.mode!=='shadow'?`The Border layer (${fnum(cut.bw)} mm) goes down first and shows round the outside of the design.\r\n`:'')+
    (cut.mirror&&cut.mode!=='shadow'?'These files are already mirrored for iron-on (heat-transfer) vinyl: cut them as they are, shiny side down. Do not flip them again.\r\n':'')+
    `\r\nDXF files open in the free Silhouette Studio (File > Open). SVG files need Silhouette Studio Designer Edition or higher, or Cricut Design Space.\r\n`});
  giveFile(zipOf(zf),`${base} - ${label}${cut.mirror?' - mirrored':''} (${kind.toUpperCase()}).zip`,'application/zip')}
$('cDxf').onclick=()=>cutExport('dxf');$('cSvg').onclick=()=>cutExport('svg');

/* ---------- sample drawing: a beetle study in three layers ---------- */
function sampleDoc(page){const [W,H]=DOCS[page],cx=W/2,cy=H*.55,s=Math.min(W,H)*.19,E='M0 50a50 50 0 1 0 100 0a50 50 0 1 0-100 0Z';
  const ln=(pts,c,sw,mir,k='ink')=>({t:'free',k,p:pts.map(q=>[r1(q[0]),r1(q[1]),1]),c,sw,op:100,mx:mir?cx:null});
  const curve=(a,b,c2,n=16)=>Array.from({length:n},(_,i)=>{const t=i/(n-1),u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c2[0],u*u*a[1]+2*u*t*b[1]+t*t*c2[1]]});
  const sh=(x,y,w,h,c)=>({t:'shape',d:E,x:r1(x),y:r1(y),w:r1(w),h:r1(h),r:0,flip:false,c,op:100});
  const spots=[[-.42,-.42,.27],[-.55,.22,.25],[-.3,.66,.2],[-.22,-.02,.12]].flatMap(([dx,dy,r])=>[-1,1].map(sg=>sh(cx+sg*s*dx*-1-s*r,cy+s*dy-s*r,s*r*2,s*r*2,'ink')));
  const colour=[sh(cx-s*.46,cy-s*1.36,s*.92,s*.68,'ink'),sh(cx-s*.92,cy-s*1.05,s*1.84,s*2.1,'#c8452b'),...spots];
  const legs=[[-.3,-.35,-.6],[.15,.1,.25],[.55,.55,.95]].map(([y0,y1,y2])=>ln(curve([cx-s*.8,cy+s*y0],[cx-s*1.35,cy+s*y1],[cx-s*1.5,cy+s*y2]),'ink',7,true));
  const lines=[...legs,{t:'ell',cx,cy,rx:s*.92,ry:s*1.05,c:'ink',sw:6,op:100,k:'ink'},{t:'line',p:[{x:cx,y:cy-s*1.05},{x:cx,y:cy+s*1.05}],c:'ink',sw:6,op:100,k:'ink'},
    ln(curve([cx-s*.18,cy-s*1.32],[cx-s*.25,cy-s*1.75],[cx-s*.6,cy-s*1.82]),'ink',5,true),ln([[cx-s*.2,cy-s*1.2]],'#ffffff',s*.14,true)];
  const guide=[{t:'ell',cx,cy,rx:s*1.6,ry:s*1.6,c:'#8c8a85',sw:2,op:100,k:'pencil'},{t:'line',p:[{x:cx,y:cy-s*2},{x:cx,y:cy+s*1.7}],c:'#8c8a85',sw:2,op:100,k:'pencil'}];
  const d=makeDoc('Beetle study (sample)',page,[{id:newLid(),name:'Colour',objs:colour},{id:newLid(),name:'Line art',objs:lines},{id:newLid(),name:'Construction',visible:false,opacity:60,objs:guide}]);
  d.active=d.layers[1].id;d.sample=true;return d}

/* ---------- offline support and updates ---------- */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!inFrame){
  const hadSW=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg=>{reg.addEventListener('updatefound',()=>{const w=reg.installing;if(!w)return;
    w.addEventListener('statechange',()=>{if(w.state==='activated'&&hadSW)toast('A new version of Skiss is ready','Reload',async()=>{await saveNow();location.reload()})})})}).catch(e=>logErr('sw: '+e))}

/* ---------- start ---------- */
(async()=>{$('ver').textContent=VERSION;await dbOpen();
  let list=[];try{list=await dbAll()}catch(e){}
  if(!list.some(d=>d.v===6&&d.sample)&&!lsGet('skiss.seeded6b',false)){const page=phonePortrait()?'portrait':'landscape',d=sampleDoc(page);
    setDoc(page);L=d.layers.map(m=>mkLayer(m));ensureBuilt();D=d;d.thumb=thumbOf();D=null;L=[];await dbPut(d).catch(e=>logErr(e));lsSet('skiss.seeded6b',true)}
  show('home');syncInstall();await renderGallery()})();
})();
