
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
