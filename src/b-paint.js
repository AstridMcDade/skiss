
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
