/* BUBATRONIK Postales - Ajuste automatico (ovalo, nombre, foto), filtros y modos de arrastre */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const c=$('c');
  if(!c||!$('name')||!$('photoStyle')) return;
  const redraw=()=>{ if(typeof draw==='function') draw(); };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function setVal(id,v){
    const el=$(id);
    if(!el) return;
    el.value=v;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function widen(id,min,max){
    const el=$(id);
    if(!el) return;
    el.min=min;
    el.max=max;
  }
  widen('nx',-400,900);
  widen('ny',-250,250);
  widen('ns',0.4,2.2);
  widen('ex',-600,600);
  widen('ey',-450,450);
  widen('ew',0.4,2.2);
  widen('eh',0.4,2.2);

  const EXTRA={
    sunset:{f:'saturate(1.3) contrast(1.08) sepia(.15)',t:'rgba(255,110,60,.18)'},
    night:{f:'brightness(.92) saturate(.9) contrast(1.1)',t:'rgba(40,60,140,.28)'},
    wolf:{f:'grayscale(.85) contrast(1.15)',t:'rgba(110,150,200,.16)'},
    fade:{f:'contrast(.88) saturate(.8) brightness(1.08)',t:'rgba(255,240,210,.14)'},
    noir:{f:'grayscale(1) contrast(1.35) brightness(.95)',t:null}
  };
  if(typeof STYLES!=='undefined'){
    Object.keys(EXTRA).forEach(k=>{ if(!STYLES[k]) STYLES[k]=EXTRA[k]; });
  }
  const LIST=[['original','Original'],['warm','\uD83D\uDD25 C\u00E1lida'],['winter','\u2744\uFE0F Invierno'],['vintage','\uD83D\uDCFB Vintage'],['bwgold','\uD83E\uDD47 B/N dorado'],['pop','\uD83C\uDF89 Pop'],['sunset','\uD83C\uDF05 Atardecer'],['night','\uD83C\uDF19 Noche'],['wolf','\uD83D\uDC3A Lobuno'],['fade','\uD83C\uDF9E\uFE0F Desvaido'],['noir','\uD83C\uDFAC Noir']];
  const sel=$('photoStyle');
  LIST.forEach(o=>{
    if(!Array.from(sel.options).some(x=>x.value===o[0])){
      const op=document.createElement('option');
      op.value=o[0];
      op.textContent=o[1];
      sel.appendChild(op);
    }
  });

  const DEF_W=205;
  const _npGet=window.npGet;
  window.npGet=function(){
    const p=_npGet();
    if(p.nw==null) p.nw=DEF_W;
    if(p.nr==null) p.nr=0;
    return p;
  };
  window.drawName=function(){
    const p=window.npGet();
    const txt=$('name').value;
    if(!txt) return;
    const g=c.getContext('2d');
    g.save();
    g.fillStyle=$('ncol').value;
    g.font='italic 600 '+Math.round(32*p.ns)+'px Georgia,serif';
    g.translate(254+p.nx,932+p.ny);
    g.rotate((p.nr||0)*Math.PI/180);
    g.fillText(txt,0,0,p.nw);
    g.restore();
  };

  const nameDet=$('nx')?$('nx').closest('details'):null;
  let nwEl=null,nrEl=null;
  function addRange(id,label,min,max,step,val,onInput){
    const lab=document.createElement('label');
    lab.setAttribute('for',id);
    lab.textContent=label;
    const el=document.createElement('input');
    el.type='range';
    el.id=id;
    el.min=min;
    el.max=max;
    el.step=step;
    el.value=val;
    el.style.width='100%';
    const before=$('ncol').previousElementSibling;
    nameDet.insertBefore(lab,before||$('ncol'));
    nameDet.insertBefore(el,before||$('ncol'));
    el.addEventListener('input',()=>{ onInput(+el.value); redraw(); });
    return el;
  }
  if(nameDet&&$('ncol')){
    nwEl=addRange('nw','Ancho del nombre',100,700,5,DEF_W,v=>{ window.npGet().nw=v; });
    nrEl=addRange('nr','Giro del nombre (grados)',-20,20,0.5,0,v=>{ window.npGet().nr=v; });
    const _npLoad=window.npLoad;
    if(typeof _npLoad==='function'){
      window.npLoad=function(){
        _npLoad();
        const p=window.npGet();
        nwEl.value=p.nw;
        nrEl.value=p.nr;
      };
    }
    if($('nreset')){
      $('nreset').addEventListener('click',()=>{
        const p=window.npGet();
        p.nw=DEF_W;
        p.nr=0;
        nwEl.value=DEF_W;
        nrEl.value=0;
        redraw();
      });
    }
  }
  if(typeof window.selectTemplate==='function'){
    const _sel=window.selectTemplate;
    window.selectTemplate=function(){
      const r=_sel.apply(this,arguments);
      try{
        window.npGet().nr=0;
        if(nrEl) nrEl.value=0;
      }catch(e){}
      return r;
    };
  }

  function findOval(d){
    const W=1536,w=768,h=512;
    const R=new Uint8Array(w*h),G=new Uint8Array(w*h),B=new Uint8Array(w*h);
    for(let y=0;y<h;y++){
      for(let x=0;x<w;x++){
        const i=((y*2)*W+(x*2))*4;
        R[y*w+x]=d[i];
        G[y*w+x]=d[i+1];
        B[y*w+x]=d[i+2];
      }
    }
    const cx0=E0.cx,cy0=E0.cy;
    const stack=new Int32Array(w*h);
    let best=null;
    [28,40,54].forEach(tol=>{
      const t2=tol*tol;
      const cov=new Uint8Array(w*h);
      for(let sy=Math.round(cy0/2-140);sy<=cy0/2+140;sy+=14){
        for(let sx=Math.round(cx0/2-190);sx<=cx0/2+190;sx+=14){
          if(sx<1||sy<1||sx>=w-1||sy>=h-1) continue;
          const s=sy*w+sx;
          if(cov[s]) continue;
          const r0=R[s],g0=G[s],b0=B[s];
          let sp=0,n=0,minx=sx,maxx=sx,miny=sy,maxy=sy,border=false,big=false;
          stack[sp++]=s;
          cov[s]=1;
          while(sp){
            const p=stack[--sp];
            const px=p%w,py=(p-px)/w;
            n++;
            if(px<minx) minx=px;
            if(px>maxx) maxx=px;
            if(py<miny) miny=py;
            if(py>maxy) maxy=py;
            if(px===0||py===0||px===w-1||py===h-1) border=true;
            if(n>90000){ big=true; break; }
            const nb=[p-1,p+1,p-w,p+w];
            for(let k=0;k<4;k++){
              const q=nb[k];
              if(q<0||q>=w*h||cov[q]) continue;
              if((k===0&&px===0)||(k===1&&px===w-1)) continue;
              const dr=R[q]-r0,dg=G[q]-g0,db=B[q]-b0;
              if(dr*dr+dg*dg+db*db<=t2){ cov[q]=1; stack[sp++]=q; }
            }
          }
          if(big||border||n<20000) continue;
          const bw=maxx-minx+1,bh=maxy-miny+1;
          const fit=n/(Math.PI*(bw/2)*(bh/2));
          const asp=bw/bh;
          const ccx=(minx+maxx+1),ccy=(miny+maxy+1);
          const dist=Math.hypot(ccx-cx0,ccy-cy0);
          if(fit<0.5||fit>1.08||asp<0.55||asp>1.9||dist>300) continue;
          const score=Math.abs(1-fit)+dist/600;
          if(!best||score<best.score) best={score:score,cx:ccx,cy:ccy,rx:bw+1,ry:bh+1};
        }
      }
    });
    return best;
  }

  function findTilt(d){
    const W=1536;
    let pts=[];
    for(let y=720;y<1010;y+=3){
      for(let x=180;x<1400;x+=3){
        const i=(y*W+x)*4;
        const r=d[i],g=d[i+1],b=d[i+2];
        if(r>185&&g>160&&b>105&&r-b>35&&r-b<125&&r-g<45) pts.push([x,y]);
      }
    }
    if(pts.length<1500) return 0;
    let slope=0;
    for(let it=0;it<3;it++){
      let sx=0,sy=0,sxx=0,sxy=0;
      const n=pts.length;
      pts.forEach(p=>{ sx+=p[0]; sy+=p[1]; sxx+=p[0]*p[0]; sxy+=p[0]*p[1]; });
      const den=n*sxx-sx*sx;
      if(!den) return 0;
      slope=(n*sxy-sx*sy)/den;
      const a=(sy-slope*sx)/n;
      let ss=0;
      pts.forEach(p=>{ const r=p[1]-(a+slope*p[0]); ss+=r*r; });
      const sd=Math.sqrt(ss/n);
      const f=pts.filter(p=>Math.abs(p[1]-(a+slope*p[0]))<=Math.max(8,2*sd));
      if(f.length<1000) break;
      pts=f;
    }
    const ang=Math.atan(slope)*180/Math.PI;
    if(Math.abs(ang)>14||Math.abs(ang)<1.5) return 0;
    return Math.round(ang*2)/2;
  }
  window.__bubAjuste={findOval:findOval,findTilt:findTilt};

  function tplPixels(){
    if(typeof tpl==='undefined'||!tpl.complete||!tpl.naturalWidth) return null;
    try{
      const off=document.createElement('canvas');
      off.width=1536;
      off.height=1024;
      const k=off.getContext('2d',{willReadFrequently:true});
      k.drawImage(tpl,0,0,1536,1024);
      return k.getImageData(0,0,1536,1024).data;
    }catch(e){ return null; }
  }

  function autoOval(d){
    if(!d) return 'none';
    const p=epGet();
    if(p.x||p.y||p.w!==1||p.h!==1) return 'manual';
    const o=findOval(d);
    if(!o) return 'fail';
    EP[tplFest]={
      x:Math.round(o.cx-E0.cx),
      y:Math.round(o.cy-E0.cy),
      w:+clamp(o.rx/E0.rx,0.4,2.2).toFixed(2),
      h:+clamp(o.ry/E0.ry,0.4,2.2).toFixed(2)
    };
    epLoad();
    return 'ok';
  }

  function autoName(d){
    const txt=$('name').value;
    if(!txt) return false;
    const p=window.npGet();
    const g=c.getContext('2d');
    g.save();
    g.font='italic 600 32px Georgia,serif';
    const w=g.measureText(txt).width;
    g.restore();
    p.ns=clamp(Math.round((p.nw/w)*20)/20,0.45,1.4);
    p.nx=0;
    p.ny=0;
    p.nr=d?findTilt(d):0;
    $('ns').value=p.ns;
    $('nx').value=0;
    $('ny').value=0;
    if(nrEl) nrEl.value=p.nr;
    if(typeof npRead==='function') npRead();
    return true;
  }

  async function autoPhoto(){
    if(typeof photo==='undefined'||!photo) return 0;
    setVal('zoom',1);
    setVal('ox',0);
    setVal('oy',0);
    let luma=128,skinX=0,skinY=0,skinN=0;
    try{
      const t=document.createElement('canvas');
      t.width=64;
      t.height=64;
      const k=t.getContext('2d',{willReadFrequently:true});
      k.drawImage(photo.el,0,0,64,64);
      const d=k.getImageData(0,0,64,64).data;
      let sum=0;
      for(let i=0;i<d.length;i+=4){
        const r=d[i],g=d[i+1],b=d[i+2];
        const yy=0.299*r+0.587*g+0.114*b;
        sum+=yy;
        const cb=128-0.168736*r-0.331264*g+0.5*b;
        const cr=128+0.5*r-0.418688*g-0.081312*b;
        const px=(i/4)%64,py=Math.floor(i/4/64);
        if(yy>60&&cb>77&&cb<127&&cr>133&&cr<173&&py<42){ skinX+=px; skinY+=py; skinN++; }
      }
      luma=sum/(d.length/4);
    }catch(e){}
    setVal('bright',clamp(Math.round((128-luma)*0.5),-30,30));
    setVal('contrast',6);
    const s0=Math.max(2*E.rx/photo.w,2*E.ry/photo.h);
    const maxY=Math.max(0,(photo.h*s0-2*E.ry)/2);
    let res=1;
    if('FaceDetector' in window&&photoRot%4===0){
      try{
        const fd=new FaceDetector({fastMode:true,maxDetectedFaces:1});
        const f=await fd.detect(photo.el);
        if(f&&f[0]){
          const bb=f[0].boundingBox;
          const z=clamp((0.5*2*E.ry)/(bb.height*s0),1,3);
          const s=s0*z;
          setVal('zoom',Math.round(z*20)/20);
          setVal('ox',clamp(Math.round(-((bb.x+bb.width/2)-photo.w/2)*s),-300,300));
          setVal('oy',clamp(Math.round(-((bb.y+bb.height/2)-photo.h/2)*s),-300,300));
          return 3;
        }
      }catch(e){}
    }
    if(photoRot%4===0&&skinN>=0.03*64*42){
      const fx=(skinX/skinN)/64*photo.w,fy=(skinY/skinN)/64*photo.h;
      setVal('zoom',1.15);
      const s=s0*1.15;
      setVal('ox',clamp(Math.round(-(fx-photo.w/2)*s),-300,300));
      setVal('oy',clamp(Math.round(-(fy-photo.h/2)*s),-300,300));
      res=2;
    }else if(photo.h>photo.w&&photoRot%4===0){
      setVal('oy',Math.round(maxY*0.5));
    }
    return res;
  }

  const encBox=document.querySelector('.enc-box:not(.enc-calib)');
  let myMode='foto';
  if(encBox){
    const rowEl=encBox.querySelector('.enc-row');
    [['nombre','\uD83D\uDD24 Mover nombre'],['forma','\u2194\uFE0F Forma marco']].forEach(m=>{
      const b=document.createElement('button');
      b.type='button';
      b.className='chip';
      b.dataset.m=m[0];
      b.textContent=m[1];
      if(rowEl) rowEl.appendChild(b);
    });
    encBox.addEventListener('click',e=>{
      const b=e.target.closest('button[data-m]');
      if(b) myMode=b.dataset.m;
    });
    const sm=encBox.querySelector('small');
    if(sm) sm.textContent='Arrastra para colocar \u00B7 pellizca o rueda para el tama\u00F1o. \u00ABForma marco\u00BB: horizontal = ancho, vertical = alto.';
  }
  const mine=()=>myMode==='nombre'||myMode==='forma';
  const ptr=new Map();
  let base=null;
  function snap(){
    const pts=Array.from(ptr.values());
    const p=window.npGet();
    base={
      n:pts.length,x:pts[0].x,y:pts[0].y,
      d:pts.length>1?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y):0,
      nx:p.nx,ny:p.ny,ns:p.ns,nw:p.nw,ew:+$('ew').value,eh:+$('eh').value
    };
  }
  c.addEventListener('pointerdown',e=>{
    if(!mine()) return;
    e.stopImmediatePropagation();
    ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    try{ c.setPointerCapture(e.pointerId); }catch(_){}
    snap();
  },true);
  c.addEventListener('pointermove',e=>{
    if(!mine()||!ptr.has(e.pointerId)) return;
    e.stopImmediatePropagation();
    ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const pts=Array.from(ptr.values());
    if(!base||base.n!==pts.length){ snap(); return; }
    const k=c.width/c.getBoundingClientRect().width;
    const dx=(pts[0].x-base.x)*k,dy=(pts[0].y-base.y)*k;
    const f=pts.length>1&&base.d>0?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)/base.d:1;
    if(myMode==='nombre'){
      if(pts.length===1){
        setVal('nx',Math.round(base.nx+dx));
        setVal('ny',Math.round(base.ny+dy));
      }else{
        setVal('ns',clamp(+(base.ns*f).toFixed(2),0.4,2.2));
        setVal('nw',Math.round(clamp(base.nw*f,100,700)));
      }
    }else if(pts.length===1){
      setVal('ew',clamp(+(base.ew+dx/(2*E0.rx)).toFixed(2),0.4,2.2));
      setVal('eh',clamp(+(base.eh+dy/(2*E0.ry)).toFixed(2),0.4,2.2));
    }else{
      setVal('ew',clamp(+(base.ew*f).toFixed(2),0.4,2.2));
      setVal('eh',clamp(+(base.eh*f).toFixed(2),0.4,2.2));
    }
  },true);
  const endPtr=e=>{
    if(!ptr.has(e.pointerId)) return;
    e.stopImmediatePropagation();
    ptr.delete(e.pointerId);
    if(ptr.size) snap(); else base=null;
  };
  c.addEventListener('pointerup',endPtr,true);
  c.addEventListener('pointercancel',endPtr,true);
  c.addEventListener('wheel',e=>{
    if(!mine()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const dir=e.deltaY<0?1:-1;
    if(myMode==='nombre'){
      const p=window.npGet();
      setVal('ns',clamp(+(p.ns+dir*0.05).toFixed(2),0.4,2.2));
      setVal('nw',Math.round(clamp(p.nw*(1+dir*0.05),100,700)));
    }else{
      if(!e.altKey) setVal('ew',clamp(+(+$('ew').value+dir*0.02).toFixed(2),0.4,2.2));
      if(!e.shiftKey) setVal('eh',clamp(+(+$('eh').value+dir*0.02).toFixed(2),0.4,2.2));
    }
  },{capture:true,passive:false});

  const note=document.createElement('small');
  note.style.cssText='display:block;margin-top:6px;color:#bff9ff';
  const style=document.createElement('style');
  style.textContent=`
    .bub-under{margin-top:10px;padding:10px 12px;border:1px solid #2f4a63;border-radius:12px;background:rgba(16,26,38,.55);width:100%;box-sizing:border-box}
    .bub-under h3{margin:0 0 8px;font-size:.98rem;color:#ffd77a}
    .bub-under .chips{margin-bottom:8px}
    .bub-under .row button{min-height:44px}
    .bub-auto{background:linear-gradient(90deg,#c8962e,#ff9d2e);flex:1 1 220px;font-size:1rem}
    @media(min-width:901px){
      .stage{flex-direction:column;align-items:center}
      .stage canvas{max-height:calc(100vh - 210px);max-height:calc(100dvh - 210px)}
    }
  `;
  document.head.appendChild(style);

  const card=document.createElement('div');
  card.className='bub-under';
  const h=document.createElement('h3');
  h.textContent='\uD83C\uDFA8 Filtros y ajuste de la foto';
  card.appendChild(h);
  const chips=document.createElement('div');
  chips.className='chips';
  const chipBtns={};
  LIST.forEach(o=>{
    const b=document.createElement('button');
    b.type='button';
    b.className='chip';
    b.textContent=o[1];
    b.addEventListener('click',()=>{
      sel.value=o[0];
      sel.dispatchEvent(new Event('change'));
      sync();
    });
    chips.appendChild(b);
    chipBtns[o[0]]=b;
  });
  card.appendChild(chips);
  const row=document.createElement('div');
  row.className='row';
  const auto=document.createElement('button');
  auto.type='button';
  auto.className='bub-auto';
  auto.textContent='\u2728 Ajustar autom\u00E1tico';
  const rst=document.createElement('button');
  rst.type='button';
  rst.className='sec';
  rst.textContent='\u21A9\uFE0F Restablecer';
  row.appendChild(auto);
  row.appendChild(rst);
  card.appendChild(row);
  card.appendChild(note);

  function sync(){
    Object.keys(chipBtns).forEach(k=>chipBtns[k].classList.toggle('on',sel.value===k));
  }
  sel.addEventListener('change',sync);
  sync();

  auto.addEventListener('click',async()=>{
    const d=tplPixels();
    const ov=autoOval(d);
    const ph=await autoPhoto();
    const nm=autoName(d);
    redraw();
    const parts=[];
    if(ov==='ok') parts.push('marco detectado');
    else if(ov==='manual') parts.push('marco respetado (ya lo hab\u00EDas ajustado)');
    else parts.push('marco sin cambios (usa \u00ABForma marco\u00BB para afinarlo)');
    if(ph===3) parts.push('foto centrada en la cara');
    else if(ph===2) parts.push('foto centrada por tono de piel');
    else if(ph===1) parts.push('foto con brillo y contraste ajustados');
    else parts.push('sube o haz una foto para ajustarla');
    parts.push(nm?'nombre encajado':'escribe un nombre para encajarlo');
    note.textContent='\u2705 '+parts.join(' \u00B7 ');
  });
  rst.addEventListener('click',()=>{
    if($('resetPhoto')) $('resetPhoto').click();
    if($('nreset')) $('nreset').click();
    sync();
    note.textContent='';
  });

  const stage=document.querySelector('.stage');
  const steps=document.querySelectorAll('.bub-step');
  const mq=window.matchMedia('(max-width:900px)');
  function place(){
    if(mq.matches&&steps[1]) steps[1].appendChild(card);
    else if(stage) stage.appendChild(card);
  }
  place();
  if(mq.addEventListener) mq.addEventListener('change',place);
  else if(mq.addListener) mq.addListener(place);
})();
