/* BUBATRONIK Postales · Número de postal sin fondo y movible (como el nombre) */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const c=$('c');
  try{
    if(!c||!$('num')||typeof x==='undefined'||typeof baseDraw!=='function'||typeof patch!=='function'||typeof NUM_R==='undefined') return;
  }catch(e){ return; }

  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const P0={x:0,y:0,s:1,r:0};
  const NPS={};
  let sinFondo=true;
  const key=()=>(typeof tplFest==='string'?tplFest:'navidad');
  const np=()=>NPS[key()]||(NPS[key()]=Object.assign({},P0));
  const redraw=()=>{ try{ draw(); }catch(e){} };

  /* 1) Quitar el parche de fondo del número */
  const origPatch=window.patch;
  window.patch=function(R){
    if(sinFondo&&R===NUM_R) return;
    return origPatch.apply(this,arguments);
  };

  /* 2) Dibujar el número en su posición, tamaño y giro */
  const proto=CanvasRenderingContext2D.prototype;
  const wrapped=window.baseDraw;
  window.baseDraw=function(){
    x.fillText=function(t,px,py,mw){
      if(px===1070&&py===112){
        if(!t) return;
        const p=np();
        x.save();
        x.translate(1070+p.x,112+p.y);
        x.rotate(p.r*Math.PI/180);
        x.font='italic 700 '+Math.round(54*p.s)+'px Georgia,serif';
        x.lineJoin='round';
        x.lineWidth=Math.max(3,6*p.s);
        x.strokeStyle='rgba(255,246,224,.55)';
        x.strokeText(t,0,0);
        proto.fillText.call(x,t,0,0);
        x.restore();
        return;
      }
      return proto.fillText.apply(x,arguments);
    };
    try{ return wrapped.apply(this,arguments); }
    finally{ delete x.fillText; }
  };

  /* 3) Controles junto al número de postal */
  const style=document.createElement('style');
  style.textContent='.num-box{margin-top:8px;padding:8px;border:1px dashed #2f4a63;border-radius:10px}.num-box label{margin:8px 0 2px}';
  document.head.appendChild(style);

  const box=document.createElement('div');
  box.className='num-box';
  box.innerHTML='<label class="motion" style="margin:0"><input id="numSin" type="checkbox" checked> 🧽 Quitar el fondo del número</label>'
    +'<label for="numX">Mover a la derecha</label><input id="numX" type="range" min="-1100" max="420" value="0" style="width:100%">'
    +'<label for="numY">Mover abajo</label><input id="numY" type="range" min="-100" max="900" value="0" style="width:100%">'
    +'<label for="numS">Tamaño</label><input id="numS" type="range" min="0.4" max="3" step="0.05" value="1" style="width:100%">'
    +'<label for="numR">Giro (grados)</label><input id="numR" type="range" min="-30" max="30" step="0.5" value="0" style="width:100%">'
    +'<div class="row"><button id="numReset" type="button" class="sec">Restablecer número</button></div>'
    +'<small>También puedes usar «🔢 Mover número» y arrastrar sobre la postal.</small>';
  $('num').after(box);

  function load(){
    const p=np();
    $('numX').value=p.x; $('numY').value=p.y; $('numS').value=p.s; $('numR').value=p.r;
  }
  function setP(k,v){
    np()[k]=v;
    const id={x:'numX',y:'numY',s:'numS',r:'numR'}[k];
    if($(id)) $(id).value=v;
    redraw();
  }
  $('numSin').addEventListener('change',e=>{ sinFondo=e.target.checked; redraw(); });
  [['numX','x'],['numY','y'],['numS','s'],['numR','r']].forEach(a=>{
    $(a[0]).addEventListener('input',()=>{ np()[a[1]]=+$(a[0]).value; redraw(); });
  });
  $('numReset').addEventListener('click',()=>{ NPS[key()]=Object.assign({},P0); load(); redraw(); });
  if(typeof window.selectTemplate==='function'){
    const sel=window.selectTemplate;
    window.selectTemplate=function(){
      const r=sel.apply(this,arguments);
      try{ load(); }catch(e){}
      return r;
    };
  }

  /* 4) Arrastrar el número sobre la postal */
  const encBox=document.querySelector('.enc-box:not(.enc-calib)');
  let mode='';
  if(encBox){
    const rowEl=encBox.querySelector('.enc-row');
    const b=document.createElement('button');
    b.type='button';
    b.className='chip';
    b.dataset.m='numero';
    b.textContent='🔢 Mover número';
    if(rowEl) rowEl.appendChild(b);
    encBox.addEventListener('click',e=>{
      const bt=e.target.closest('button[data-m]');
      if(bt) mode=bt.dataset.m;
    });
  }
  const mine=()=>mode==='numero';
  const ptr=new Map();
  let base=null;
  function snap(){
    const pts=Array.from(ptr.values()),p=np();
    base={n:pts.length,x:pts[0].x,y:pts[0].y,d:pts.length>1?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y):0,px:p.x,py:p.y,ps:p.s};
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
    if(pts.length===1){
      np().x=clamp(Math.round(base.px+(pts[0].x-base.x)*k),-1100,420);
      np().y=clamp(Math.round(base.py+(pts[0].y-base.y)*k),-100,900);
      $('numX').value=np().x; $('numY').value=np().y;
    }else if(base.d>0){
      const f=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)/base.d;
      np().s=clamp(+(base.ps*f).toFixed(2),0.4,3);
      $('numS').value=np().s;
    }
    redraw();
  },true);
  const endPtr=e=>{
    if(!mine()||!ptr.has(e.pointerId)) return;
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
    setP('s',clamp(+(np().s+(e.deltaY<0?0.05:-0.05)).toFixed(2),0.4,3));
  },{capture:true,passive:false});

  load();
  redraw();
})();
