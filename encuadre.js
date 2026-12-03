/* BUBATRONIK Postales · Encuadre fácil, óvalo por plantilla, adornos sobre la foto y confeti */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const c=$('c');
  if(!c) return;

  const style=document.createElement('style');
  style.textContent=`
    #c{touch-action:none;cursor:grab}
    #c.enc-drag{cursor:grabbing}
    .enc-box{margin-top:10px;padding:8px;border:1px dashed #2f4a63;border-radius:10px}
    .enc-box .enc-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
    .enc-box small{display:block;margin-top:6px;opacity:.8}
    .enc-calib textarea{width:100%;box-sizing:border-box;min-height:90px;background:#0e1822;color:#fff6e0;border:1px solid #2f4a63;border-radius:8px;font-size:.78rem;padding:6px;margin-top:6px}
    .enc-conf{position:fixed;z-index:9999;pointer-events:none;font-size:20px;animation:encConf .9s ease-out forwards}
    @keyframes encConf{from{transform:translate(0,0) scale(.6);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1.2) rotate(40deg);opacity:0}}
  `;
  document.head.appendChild(style);

  let mode='foto';
  let OV={};
  const norm=o=>({x:+o.x||0,y:+o.y||0,w:+o.w||1,h:+o.h||1});
  const defOval=()=>({x:0,y:0,w:1,h:1});
  function setVal(id,v){
    const el=$(id);
    if(!el) return;
    el.value=v;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  }

  /* Óvalo propio por plantilla */
  fetch('ovalos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{
    OV=j||{};
    try{
      if(currentTpl&&OV[currentTpl]){
        EP[tplFest]=norm(OV[currentTpl]);
        epLoad();
        draw();
      }
    }catch(e){}
  }).catch(()=>{});

  if(typeof selectTemplate==='function'){
    const orig=selectTemplate;
    window.selectTemplate=function(src,btn){
      try{ EP[curFest]=OV[src]?norm(OV[src]):defOval(); }catch(e){}
      return orig.apply(this,arguments);
    };
  }

  /* Autoencuadre al subir o hacer una foto */
  function autoFit(el,w,h){
    setVal('zoom',1);
    setVal('ox',0);
    setVal('oy',0);
    if(!('FaceDetector' in window)) return;
    try{
      new FaceDetector({fastMode:true,maxDetectedFaces:1}).detect(el).then(faces=>{
        if(!faces||!faces.length) return;
        const b=faces[0].boundingBox;
        const s0=Math.max(2*E.rx/w,2*E.ry/h);
        const z=Math.min(2.2,Math.max(1,(E.ry*0.95)/(b.height*s0)));
        const s=s0*z;
        const mx=Math.max(0,(w*s-2*E.rx)/2);
        const my=Math.max(0,(h*s-2*E.ry)/2);
        const cl=(v,m)=>Math.max(-m,Math.min(m,v));
        const ox=cl(-(b.x+b.width/2-w/2)*s,mx);
        const oy=cl(-(b.y+b.height/2-h/2)*s-0.08*E.ry,my);
        setVal('zoom',z.toFixed(2));
        setVal('ox',Math.round(ox));
        setVal('oy',Math.round(oy));
      }).catch(()=>{});
    }catch(e){}
  }
  if(typeof setPhoto==='function'){
    const op=setPhoto;
    window.setPhoto=function(el,w,h){
      const r=op.apply(this,arguments);
      autoFit(el,w,h);
      return r;
    };
  }

  /* Selector: mover foto o mover marco */
  const s2=$('cam')?$('cam').closest('.bub-step'):null;
  if(s2){
    const box=document.createElement('div');
    box.className='enc-box';
    box.innerHTML='<div class="enc-row"><span>👆 Arrastrar sobre la postal:</span><button type="button" class="chip on" data-m="foto">🖼️ Mover foto</button><button type="button" class="chip" data-m="marco">⭕ Mover marco</button></div><small>Arrastra para encuadrar · pellizca o usa la rueda del ratón para el zoom.</small>';
    s2.appendChild(box);
    box.addEventListener('click',e=>{
      const b=e.target.closest('button[data-m]');
      if(!b) return;
      mode=b.dataset.m;
      box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    });
  }

  /* Arrastrar y pellizcar sobre la postal */
  const ptr=new Map();
  let base=null;
  function snapshot(){
    const pts=Array.from(ptr.values());
    base={
      n:pts.length,x:pts[0].x,y:pts[0].y,
      d:pts.length>1?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y):0,
      ox:+$('ox').value,oy:+$('oy').value,zoom:+$('zoom').value,
      ex:+$('ex').value,ey:+$('ey').value,ew:+$('ew').value,eh:+$('eh').value
    };
  }
  c.addEventListener('pointerdown',e=>{
    ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    try{ c.setPointerCapture(e.pointerId); }catch(_){}
    c.classList.add('enc-drag');
    snapshot();
  });
  c.addEventListener('pointermove',e=>{
    if(!ptr.has(e.pointerId)) return;
    ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const pts=Array.from(ptr.values());
    if(!base||base.n!==pts.length){ snapshot(); return; }
    const k=c.width/c.getBoundingClientRect().width;
    const dx=(pts[0].x-base.x)*k;
    const dy=(pts[0].y-base.y)*k;
    const f=pts.length>1&&base.d>0?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)/base.d:1;
    if(mode==='foto'){
      if(pts.length===1){ setVal('ox',Math.round(base.ox+dx)); setVal('oy',Math.round(base.oy+dy)); }
      else setVal('zoom',(Math.round(base.zoom*f*20)/20).toFixed(2));
    }else{
      if(pts.length===1){ setVal('ex',Math.round(base.ex+dx)); setVal('ey',Math.round(base.ey+dy)); }
      else{ setVal('ew',(base.ew*f).toFixed(2)); setVal('eh',(base.eh*f).toFixed(2)); }
    }
  });
  const end=e=>{
    ptr.delete(e.pointerId);
    if(!ptr.size){ c.classList.remove('enc-drag'); base=null; }
    else snapshot();
  };
  c.addEventListener('pointerup',end);
  c.addEventListener('pointercancel',end);
  c.addEventListener('wheel',e=>{
    e.preventDefault();
    const dir=e.deltaY<0?1:-1;
    if(mode==='foto') setVal('zoom',(+$('zoom').value+dir*0.05).toFixed(2));
    else{
      setVal('ew',(+$('ew').value+dir*0.02).toFixed(2));
      setVal('eh',(+$('eh').value+dir*0.02).toFixed(2));
    }
  },{passive:false});

  /* Adornos de la plantilla por encima de la foto */
  let keep=null;
  let adornos=true;

  function buildKeep(){
    keep=null;
    try{
      const W=1536,H=1024;
      const off=document.createElement('canvas');
      off.width=W; off.height=H;
      const k=off.getContext('2d',{willReadFrequently:true});
      k.drawImage(tpl,0,0,W,H);
      const cx=E.cx,cy=E.cy,rx=E.rx,ry=E.ry;
      const x0=Math.max(0,Math.floor(cx-rx-8)),x1=Math.min(W,Math.ceil(cx+rx+8));
      const y0=Math.max(0,Math.floor(cy-ry-8)),y1=Math.min(H,Math.ceil(cy+ry+8));
      const w=x1-x0,h=y1-y0;
      const img=k.getImageData(x0,y0,w,h);
      const d=img.data;
      const hist=new Map();
      let total=0;
      for(let y=y0;y<y1;y+=2){
        for(let x=x0;x<x1;x+=2){
          const nx=(x-cx)/(rx*0.96),ny=(y-cy)/(ry*0.96);
          if(nx*nx+ny*ny>1) continue;
          const i=((y-y0)*w+(x-x0))*4;
          const key=((d[i]>>4)<<8)|((d[i+1]>>4)<<4)|(d[i+2]>>4);
          const e=hist.get(key)||{n:0,r:0,g:0,b:0};
          e.n++; e.r+=d[i]; e.g+=d[i+1]; e.b+=d[i+2];
          hist.set(key,e);
          total++;
        }
      }
      if(!total) return;
      const top=Array.from(hist.values()).sort((a,b)=>b.n-a.n).slice(0,3).map(e=>[e.r/e.n,e.g/e.n,e.b/e.n,e.n]);
      const cover=top.reduce((s,t)=>s+t[3],0)/total;
      if(cover<0.5) return;
      const out=k.createImageData(w,h);
      const o=out.data;
      let kept=0,area=0;
      for(let y=y0;y<y1;y++){
        for(let x=x0;x<x1;x++){
          const nx=(x-cx)/(rx+4),ny=(y-cy)/(ry+4);
          if(nx*nx+ny*ny>1) continue;
          const i=((y-y0)*w+(x-x0))*4;
          let dm=1e9;
          for(let t=0;t<top.length;t++){
            const dr=d[i]-top[t][0],dg=d[i+1]-top[t][1],db=d[i+2]-top[t][2];
            const dd=Math.sqrt(dr*dr+dg*dg+db*db);
            if(dd<dm) dm=dd;
          }
          const a=Math.max(0,Math.min(1,(dm-40)/22));
          o[i]=d[i]; o[i+1]=d[i+1]; o[i+2]=d[i+2]; o[i+3]=Math.round(a*255);
          area++;
          if(a>0.5) kept++;
        }
      }
      if(!area||kept/area>0.45) return;
      const oc=document.createElement('canvas');
      oc.width=W; oc.height=H;
      oc.getContext('2d').putImageData(out,x0,y0);
      keep=oc;
    }catch(e){ keep=null; }
  }

  tpl.addEventListener('load',buildKeep);
  if(tpl.complete&&tpl.naturalWidth) buildKeep();

  if(typeof baseDraw==='function'){
    const ob=baseDraw;
    window.baseDraw=function(){
      const r=ob.apply(this,arguments);
      try{
        if(adornos&&keep&&photo){
          x.save();
          x.beginPath();
          x.ellipse(E.cx,E.cy,E.rx+2,E.ry+2,0,0,Math.PI*2);
          x.clip();
          x.drawImage(keep,0,0);
          x.restore();
        }
      }catch(e){}
      return r;
    };
  }

  const firstMotion=document.querySelector('.bub-details label.motion');
  if(firstMotion){
    const lab=document.createElement('label');
    lab.className='motion';
    lab.innerHTML='<input id="adornos" type="checkbox" checked> 🎩 Adornos de la plantilla sobre la foto';
    firstMotion.before(lab);
    $('adornos').addEventListener('change',e=>{
      adornos=e.target.checked;
      try{ draw(); }catch(_){}
    });
  }

  /* Mini confeti de emojis */
  function reduced(){
    const r=$('reduceMotion');
    return (r&&r.checked)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function burst(el){
    if(reduced()) return;
    const r=el.getBoundingClientRect();
    const em=['🎉','✨','🐺','🎄','⭐','📻'];
    for(let i=0;i<14;i++){
      const s=document.createElement('span');
      s.className='enc-conf';
      s.textContent=em[i%em.length];
      s.style.left=(r.left+r.width/2)+'px';
      s.style.top=(r.top+r.height/2)+'px';
      s.style.setProperty('--dx',((Math.random()-0.5)*240)+'px');
      s.style.setProperty('--dy',(-(60+Math.random()*140))+'px');
      document.body.appendChild(s);
      setTimeout(()=>s.remove(),950);
    }
  }
  ['surprise','dl','gif','share','pr'].forEach(id=>{
    const b=$(id);
    if(b) b.addEventListener('click',()=>burst(b));
  });

  /* Modo calibrar: abre la web con ?calibrar=1 */
  if(/[?&]calibrar/.test(location.search)){
    const det=document.querySelector('.bub-details');
    if(det){
      const w=document.createElement('div');
      w.className='enc-calib enc-box';
      w.innerHTML='<div class="bub-sub">📐 Calibrar óvalo (solo creador)</div><small id="encSrc">Ajusta el marco y pulsa Guardar.</small><div class="enc-row"><button type="button" id="encSave">➕ Guardar óvalo de esta plantilla</button><button type="button" id="encCopy" class="sec">📋 Copiar todo</button></div><textarea id="encOut" readonly placeholder="Aquí saldrá el contenido para ovalos.json"></textarea>';
      det.appendChild(w);
      det.open=true;
      let acc=null;
      $('encSave').onclick=()=>{
        try{
          if(!acc){ acc=Object.assign({},OV); delete acc._ayuda; }
          const p=epGet();
          acc[currentTpl]={x:p.x,y:p.y,w:p.w,h:p.h};
          $('encOut').value=JSON.stringify(acc,null,1);
          $('encSrc').textContent='Guardado: '+currentTpl;
        }catch(e){}
      };
      $('encCopy').onclick=()=>{
        const t=$('encOut').value;
        if(navigator.clipboard&&t) navigator.clipboard.writeText(t);
      };
    }
  }
})();
