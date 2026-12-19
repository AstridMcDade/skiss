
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
