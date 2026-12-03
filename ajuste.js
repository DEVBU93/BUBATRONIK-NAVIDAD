/* BUBATRONIK Postales · Nombre sin fondo + ancho, filtros y ajuste automático */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const c=$('c');
  if(!c||!$('name')||!$('photoStyle')) return;
  const redraw=()=>{ if(typeof draw==='function') draw(); };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  /* Filtros nuevos */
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
  const LIST=[['original','Original'],['warm','🔥 Cálida'],['winter','❄️ Invierno'],['vintage','📻 Vintage'],['bwgold','🥇 B/N dorado'],['pop','🎉 Pop'],['sunset','🌅 Atardecer'],['night','🌙 Noche'],['wolf','🐺 Lobuno'],['fade','🎞️ Desvaido'],['noir','🎬 Noir']];
  const sel=$('photoStyle');
  LIST.forEach(o=>{
    if(!Array.from(sel.options).some(x=>x.value===o[0])){
      const op=document.createElement('option');
      op.value=o[0];
      op.textContent=o[1];
      sel.appendChild(op);
    }
  });

  /* Nombre: sin fondo y con ancho */
  const DEF_W=205;
  const _npGet=window.npGet;
  if(typeof _npGet==='function'){
    window.npGet=function(){
      const p=_npGet();
      if(p.nw==null) p.nw=DEF_W;
      return p;
    };
  }
  window.drawName=function(){
    const p=window.npGet();
    const txt=$('name').value;
    if(!txt) return;
    const g=c.getContext('2d');
    g.save();
    g.fillStyle=$('ncol').value;
    g.font='italic 600 '+Math.round(32*p.ns)+'px Georgia,serif';
    g.fillText(txt,254+p.nx,932+p.ny,p.nw);
    g.restore();
  };

  const nameDet=$('nx')?$('nx').closest('details'):null;
  let nwEl=null;
  if(nameDet&&$('ncol')){
    const lab=document.createElement('label');
    lab.setAttribute('for','nw');
    lab.textContent='Ancho del nombre';
    nwEl=document.createElement('input');
    nwEl.type='range';
    nwEl.id='nw';
    nwEl.min='100';
    nwEl.max='520';
    nwEl.step='5';
    nwEl.value=String(DEF_W);
    nwEl.style.width='100%';
    const before=$('ncol').previousElementSibling;
    nameDet.insertBefore(lab,before||$('ncol'));
    nameDet.insertBefore(nwEl,before||$('ncol'));
    nwEl.addEventListener('input',()=>{ window.npGet().nw=+nwEl.value; redraw(); });
    const _npLoad=window.npLoad;
    if(typeof _npLoad==='function'){
      window.npLoad=function(){
        _npLoad();
        nwEl.value=window.npGet().nw;
      };
    }
    if($('nreset')){
      $('nreset').addEventListener('click',()=>{
        window.npGet().nw=DEF_W;
        nwEl.value=DEF_W;
        redraw();
      });
    }
  }

  /* Ajuste automático */
  const note=document.createElement('small');
  note.style.cssText='display:block;margin-top:6px;color:#bff9ff';

  function autoName(){
    const txt=$('name').value;
    if(!txt||typeof npGet!=='function') return false;
    const p=window.npGet();
    const g=c.getContext('2d');
    g.save();
    g.font='italic 600 32px Georgia,serif';
    const w=g.measureText(txt).width;
    g.restore();
    const ns=clamp(Math.round((p.nw/w)*20)/20,0.6,1.4);
    p.ns=ns;
    p.nx=0;
    p.ny=0;
    $('ns').value=ns;
    $('nx').value=0;
    $('ny').value=0;
    if(typeof npRead==='function') npRead();
    return true;
  }

  async function autoPhoto(){
    if(typeof photo==='undefined'||!photo) return 0;
    $('zoom').value=1;
    $('ox').value=0;
    $('oy').value=0;
    let luma=128;
    try{
      const t=document.createElement('canvas');
      t.width=48;
      t.height=48;
      const k=t.getContext('2d',{willReadFrequently:true});
      k.drawImage(photo.el,0,0,48,48);
      const d=k.getImageData(0,0,48,48).data;
      let sum=0;
      for(let i=0;i<d.length;i+=4) sum+=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
      luma=sum/(d.length/4);
    }catch(e){}
    $('bright').value=clamp(Math.round((128-luma)*0.5),-30,30);
    $('contrast').value=6;
    let face=0;
    if('FaceDetector' in window&&photoRot%4===0){
      try{
        const fd=new FaceDetector({fastMode:true,maxDetectedFaces:1});
        const f=await fd.detect(photo.el);
        if(f&&f[0]){
          const bb=f[0].boundingBox;
          const s0=Math.max(2*E.rx/photo.w,2*E.ry/photo.h);
          const z=clamp((0.5*2*E.ry)/(bb.height*s0),1,3);
          const s=s0*z;
          $('zoom').value=Math.round(z*20)/20;
          $('ox').value=clamp(Math.round(-((bb.x+bb.width/2)-photo.w/2)*s),-300,300);
          $('oy').value=clamp(Math.round(-((bb.y+bb.height/2)-photo.h/2)*s),-300,300);
          face=1;
        }
      }catch(e){}
    }
    return face?2:1;
  }

  /* Tarjeta bajo la postal */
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
  h.textContent='🎨 Filtros y ajuste de la foto';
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
  auto.textContent='✨ Ajustar automático';
  const rst=document.createElement('button');
  rst.type='button';
  rst.className='sec';
  rst.textContent='↩️ Restablecer';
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
    const ph=await autoPhoto();
    const nm=autoName();
    redraw();
    const parts=[];
    if(ph===2) parts.push('foto centrada en la cara');
    else if(ph===1) parts.push('foto con brillo y contraste ajustados');
    else parts.push('sube o haz una foto para ajustarla');
    if(nm) parts.push('nombre encajado');
    else parts.push('escribe un nombre para encajarlo');
    note.textContent='✅ '+parts.join(' · ');
  });
  rst.addEventListener('click',()=>{
    if($('resetPhoto')) $('resetPhoto').click();
    if($('nreset')) $('nreset').click();
    sync();
    note.textContent='';
  });

  /* Colocación: bajo la postal en PC; en el paso 2 en móvil */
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
