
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
