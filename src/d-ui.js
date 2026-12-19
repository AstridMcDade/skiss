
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
