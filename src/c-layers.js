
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
