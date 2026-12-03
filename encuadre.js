/* BUBATRONIK Postales · Encuadre fácil: arrastrar, zoom, óvalo por plantilla, autoencuadre */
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
