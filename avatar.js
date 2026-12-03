/* BUBATRONIK Postales · Avatares con hueco transparente (v2)
   Lo blanco DENTRO del óvalo se vuelve transparente y la foto se coloca detrás de la plantilla
   (gorro, alas, hocico, pelaje quedan por encima).
   modo "conectado": solo la zona blanca que sale del centro del óvalo.
   modo "todo": también ojos y boca blancos aunque no estén unidos a la zona central.
   Se activa por plantilla o carpeta en avatares.json. Si algo falla, la web sigue como antes. */
(function(){
  'use strict';
  try{
    if(typeof tpl==='undefined'||typeof E==='undefined'||typeof baseDraw!=='function') return;
  }catch(e){ return; }

  const W=1536,H=1024;
  const DEF={modo:'conectado',umbral:185,croma:50,minArea:40,luces:true};
  let CFG={carpetas:{},plantillas:{'navidad/plantilla1.jpg':{},'plantilla1.jpg':{}}};
  let mask=null,maskSrc='',maskKey='',lastBuild=0,autoOff=false;
  const reduced=()=>{
    const r=document.getElementById('reduceMotion');
    return (r&&r.checked)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  function opts(src){
    if(!src) return null;
    let o=CFG.plantillas&&CFG.plantillas[src];
    if(!o&&CFG.carpetas){
      const c=CFG.carpetas;
      if(Array.isArray(c)){
        for(let i=0;i<c.length;i++){ if(src.indexOf(c[i])===0){ o={}; break; } }
      }else{
        const ks=Object.keys(c);
        for(let i=0;i<ks.length;i++){ if(src.indexOf(ks[i])===0){ o=c[ks[i]]||{}; break; } }
      }
    }
    if(!o) return null;
    return Object.assign({},DEF,o===true?{}:o);
  }

  /* Función pura: devuelve {hole,inside,w,h} o null */
  function holeMask(d,w,h,x0,y0,cx,cy,rx,ry,o){
    const n=w*h;
    const inside=new Uint8Array(n),white=new Uint8Array(n),hole=new Uint8Array(n);
    let areaIn=0;
    for(let y=0;y<h;y++){
      for(let x=0;x<w;x++){
        const nx=(x+x0-cx)/rx,ny=(y+y0-cy)/ry;
        if(nx*nx+ny*ny>1) continue;
        const p=y*w+x,i=p*4;
        inside[p]=1; areaIn++;
        const r=d[i],g=d[i+1],b=d[i+2];
        const mn=Math.min(r,g,b),mx=Math.max(r,g,b);
        if(mn>=o.umbral&&mx-mn<=o.croma) white[p]=1;
      }
    }
    if(!areaIn) return null;
    const q=new Int32Array(n);
    let total=0;

    function flood(qs0,qe0){
      let qs=qs0,qe=qe0;
      while(qs<qe){
        const p=q[qs++],x=p%w,y=(p-x)/w;
        if(x>0){const m=p-1; if(white[m]&&!hole[m]){hole[m]=1;q[qe++]=m;}}
        if(x<w-1){const m=p+1; if(white[m]&&!hole[m]){hole[m]=1;q[qe++]=m;}}
        if(y>0){const m=p-w; if(white[m]&&!hole[m]){hole[m]=1;q[qe++]=m;}}
        if(y<h-1){const m=p+w; if(white[m]&&!hole[m]){hole[m]=1;q[qe++]=m;}}
      }
      return qe;
    }

    if(o.modo==='todo'){
      for(let p0=0;p0<n;p0++){
        if(!white[p0]||hole[p0]) continue;
        hole[p0]=1; q[0]=p0;
        const cnt=flood(0,1);
        if(cnt>=o.minArea) total+=cnt;
        else for(let k=0;k<cnt;k++) hole[q[k]]=0;
      }
    }else{
      let qe=0;
      for(let y=0;y<h;y++){
        for(let x=0;x<w;x++){
          const nx=(x+x0-cx)/(rx*0.4),ny=(y+y0-cy)/(ry*0.4);
          if(nx*nx+ny*ny>1) continue;
          const p=y*w+x;
          if(white[p]&&!hole[p]){ hole[p]=1; q[qe++]=p; }
        }
      }
      if(!qe) return null;
      total=flood(0,qe);
    }
    if(!total) return null;
    const ratio=total/areaIn;
    if(ratio<(o.modo==='todo'?0.01:0.08)||ratio>0.97) return null;

    for(let it=0;it<2;it++){
      const add=[];
      for(let y=1;y<h-1;y++){
        for(let x=1;x<w-1;x++){
          const p=y*w+x;
          if(hole[p]||!inside[p]) continue;
          if(hole[p-1]||hole[p+1]||hole[p-w]||hole[p+w]) add.push(p);
        }
      }
      for(let k=0;k<add.length;k++) hole[add[k]]=1;
    }
    return {hole,inside,w,h};
  }

  function buildMask(o){
    mask=null;
    try{
      const off=document.createElement('canvas');
      off.width=W; off.height=H;
      const k=off.getContext('2d',{willReadFrequently:true});
      k.drawImage(tpl,0,0,W,H);
      const cx=E.cx,cy=E.cy,rx=E.rx+4,ry=E.ry+4;
      const x0=Math.max(0,Math.floor(cx-rx-2)),x1=Math.min(W,Math.ceil(cx+rx+2));
      const y0=Math.max(0,Math.floor(cy-ry-2)),y1=Math.min(H,Math.ceil(cy+ry+2));
      const w=x1-x0,h=y1-y0;
      if(w<=0||h<=0) return;
      const img=k.getImageData(x0,y0,w,h);
      const hm=holeMask(img.data,w,h,x0,y0,cx,cy,rx,ry,o);
      if(!hm) return;
      const out=k.createImageData(w,h),s=img.data,t=out.data;
      for(let p=0;p<w*h;p++){
        if(!hm.inside[p]||hm.hole[p]) continue;
        const i=p*4;
        t[i]=s[i]; t[i+1]=s[i+1]; t[i+2]=s[i+2]; t[i+3]=255;
      }
      const oc=document.createElement('canvas');
      oc.width=W; oc.height=H;
      oc.getContext('2d').putImageData(out,x0,y0);
      mask=oc;
    }catch(e){ mask=null; }
  }

  function tplReady(){
    return tpl.complete&&tpl.naturalWidth&&typeof currentTpl==='string'&&currentTpl&&tpl.src.indexOf(currentTpl)>-1;
  }

  function disableGenericAdornos(){
    if(autoOff) return;
    autoOff=true;
    setTimeout(()=>{
      const a=document.getElementById('adornos');
      if(a&&a.checked){ a.checked=false; a.dispatchEvent(new Event('change',{bubbles:true})); }
    },0);
  }

  const prev=window.baseDraw;
  window.baseDraw=function(){
    const r=prev.apply(this,arguments);
    try{
      const o=opts(currentTpl);
      if(!o||!photo||!tplReady()) return r;
      const key=[Math.round(E.cx),Math.round(E.cy),Math.round(E.rx),Math.round(E.ry)].join('|');
      const now=performance.now();
      if(maskSrc!==currentTpl||(maskKey!==key&&now-lastBuild>150)){
        maskSrc=currentTpl; maskKey=key; lastBuild=now;
        buildMask(o);
      }
      if(mask){
        disableGenericAdornos();
        x.save();
        x.beginPath();
        x.ellipse(E.cx,E.cy,E.rx+2,E.ry+2,0,0,Math.PI*2);
        x.clip();
        x.drawImage(mask,0,0);
        x.restore();
        if(o.luces&&!reduced()&&typeof frameLights==='function'){
          frameLights(now/1000,18);
        }
      }
    }catch(e){}
    return r;
  };

  tpl.addEventListener('load',()=>{ mask=null; maskSrc=''; maskKey=''; autoOff=false; });

  fetch('avatares.json',{cache:'no-cache'})
    .then(r=>r.ok?r.json():null)
    .catch(()=>null)
    .then(j=>{
      if(j&&typeof j==='object'){
        CFG={carpetas:j.carpetas||{},plantillas:j.plantillas||{}};
        mask=null; maskSrc='';
        try{ draw(); }catch(e){}
      }
    });

  window.__bubHoleMask=holeMask;
})();
