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
