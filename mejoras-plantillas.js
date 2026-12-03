/* BUBATRONIK Postales · Panel en 4 pasos + Retoques + Retoque fácil + plantillas ocultas */
(function(){
  'use strict';

  const style=document.createElement('style');
  style.textContent=`
    .bub-step{margin:12px 0;padding:12px;border:1px solid #2f4a63;border-radius:12px;background:rgba(16,26,38,.45)}
    .bub-step-title{margin:0 0 10px;font-size:1.08rem;color:#ffd77a;display:flex;align-items:center;gap:8px}
    .bub-num{display:inline-flex;width:26px;height:26px;border-radius:50%;background:#c8962e;color:#101a26;align-items:center;justify-content:center;font-weight:800;font-size:.9rem}
    .bub-step button,.bub-step .btn{min-height:44px;font-size:.95rem}
    .bub-step input[type=text]{font-size:1.05rem;padding:12px}
    .bub-row{display:flex;flex-wrap:wrap;gap:6px}
    .bub-details{margin:12px 0;padding:10px;border:1px solid #2f4a63;border-radius:12px;background:rgba(16,26,38,.45);scroll-margin-top:42vh}
    .bub-details>summary{cursor:pointer;color:#ffd77a;font-weight:700;font-size:1.02rem;list-style:none;min-height:36px;display:flex;align-items:center}
    .bub-details>summary::-webkit-details-marker{display:none}
    .bub-details>summary::before{content:'\u25b8 ';color:#c8962e;margin-right:6px}
    .bub-details[open]>summary::before{content:'\u25be '}
    .bub-more{margin:6px 0 0}
    .bub-cur{display:block;margin:4px 0 6px;font-size:.92rem;color:#bff9ff}
    .bub-sub{margin:14px 0 6px;font-size:.92rem;font-weight:700;color:#ffe9b8;border-bottom:1px solid #2f4a63;padding-bottom:3px}
    .bub-tpl-tools{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 8px}
    .bub-tpl-count{font-size:.8rem;color:#ffe9b8;background:#2f4a63;border-radius:999px;padding:6px 10px}
    .bub-tpl-search{flex:1 1 130px;min-width:110px;padding:10px;border-radius:8px;background:#0e1822;color:#fff6e0;border:1px solid #2f4a63;font-size:.95rem}
    .bub-tpl-search:focus{outline:2px solid #ffd77a;outline-offset:1px}
    .bub-step>.bub-surprise{display:block;width:100%;font-size:1.1rem!important;font-weight:800;min-height:50px!important;margin:0 0 4px!important}
    .bub-surprise.flash{animation:bubFlash .45s ease}
    @keyframes bubFlash{0%{box-shadow:0 0 0 rgba(255,215,122,.9)}50%{box-shadow:0 0 22px rgba(255,215,122,.9)}100%{box-shadow:0 0 0 rgba(255,215,122,0)}}
    .bub-step .tpl-grid{max-height:250px}
    .bub-no-results{grid-column:1/-1;padding:12px;text-align:center;border:1px dashed #2f4a63;border-radius:8px;color:#ffe9b8;font-size:.86rem}
    .stage canvas{display:block;width:auto;max-width:100%;max-height:calc(100vh - 24px);margin:0 auto}
    @media(min-width:901px){.stage{position:sticky;top:10px;align-self:flex-start}}
    @media(max-width:900px){
      .stage{order:-1;position:sticky;top:0;z-index:30;background:#101a26;padding:6px 0;flex:0 0 100%;max-width:100%}
      .stage canvas{max-height:36vh}
    }
    @media(prefers-reduced-motion:reduce){.bub-surprise.flash{animation:none}}
    @media print{.stage{position:static}}
  `;
  document.head.appendChild(style);

  function ready(fn){
    if(document.readyState!=='loading') fn();
    else document.addEventListener('DOMContentLoaded',fn);
  }

  function step(n,title){
    const s=document.createElement('section');
    s.className='bub-step';
    const h=document.createElement('h3');
    h.className='bub-step-title';
    const b=document.createElement('span');
    b.className='bub-num';
    b.textContent=n;
    const t=document.createElement('span');
    t.textContent=title;
    h.appendChild(b);
    h.appendChild(t);
    s.appendChild(h);
    return s;
  }

  function sub(text){
    const d=document.createElement('div');
    d.className='bub-sub';
    d.textContent=text;
    return d;
  }

  ready(function(){
    const $=id=>document.getElementById(id);
    const grid=$('tplGrid'), tabs=$('festTabs');
    if(!grid||!tabs) return;
    const panel=tabs.parentNode;
    const surprise=$('surprise');

    /* Paso 1: Sorpresa a la vista y plantillas ocultas */
    const s1=step(1,'Elige tu plantilla');
    if(surprise){
      surprise.classList.add('bub-surprise');
      surprise.textContent='🎲 ¡Sorpresa! Elige por mí';
      s1.appendChild(surprise);
    }
    const cur=document.createElement('span');
    cur.className='bub-cur';
    s1.appendChild(cur);

    const more=document.createElement('details');
    more.className='bub-details bub-more';
    const moreSum=document.createElement('summary');
    moreSum.textContent='🖼️ Ver todas las plantillas';
    more.appendChild(moreSum);

    const tools=document.createElement('div');
    tools.className='bub-tpl-tools';
    const count=document.createElement('span');
    count.className='bub-tpl-count';
    count.textContent='Cargando plantillas…';
    const search=document.createElement('input');
    search.type='search';
    search.className='bub-tpl-search';
    search.placeholder='🔍 Buscar por número…';
    search.setAttribute('aria-label','Buscar plantilla por número');
    search.inputMode='numeric';
    tools.appendChild(count);
    tools.appendChild(search);
    more.appendChild(tools);
    more.appendChild(grid);
    s1.appendChild(more);

    /* Paso 2: foto */
    const s2=step(2,'Tu foto');
    if($('v')) s2.appendChild($('v'));
    const row=document.createElement('div');
    row.className='bub-row';
    ['cam','snap'].forEach(id=>{ if($(id)) row.appendChild($(id)); });
    const fileInput=$('file');
    if(fileInput&&fileInput.closest('label')) row.appendChild(fileInput.closest('label'));
    const retocar=document.createElement('button');
    retocar.type='button';
    retocar.className='sec';
    retocar.textContent='🎨 Retocar mi foto';
    row.appendChild(retocar);
    s2.appendChild(row);

    /* Paso 3: nombre */
    const s3=step(3,'¿Para quién es?');
    if($('name')) s3.appendChild($('name'));

    /* Paso 4: descarga */
    const s4=step(4,'Descarga y comparte');
    const actions=$('pr')?$('pr').closest('.actions'):null;
    if(actions) s4.appendChild(actions);

    /* Cajon unico: Retoques */
    const det=document.createElement('details');
    det.className='bub-details';
    const sum=document.createElement('summary');
    sum.textContent='🛠️ Retoques (opcional)';
    det.appendChild(sum);

    det.appendChild(sub('✨ Efectos animados'));
    ['fxBox','fxClear'].forEach(id=>{ if($(id)) det.appendChild($(id)); });
    const fxNote=panel.querySelector('.fx-note');
    if(fxNote) det.appendChild(fxNote);

    const motion=Array.from(panel.querySelectorAll('label.motion'));
    if(motion.length){
      det.appendChild(sub('⚙️ Movimiento y toques'));
      motion.forEach(l=>det.appendChild(l));
    }

    const photoBox=$('photoStyle')?$('photoStyle').closest('.photo-box'):null;
    if(photoBox){
      det.appendChild(sub('🎨 Foto'));
      det.appendChild(photoBox);
    }

    const nameDet=$('nx')?$('nx').closest('details'):null;
    const ovalDet=$('ex')?$('ex').closest('details'):null;
    if(nameDet||ovalDet) det.appendChild(sub('📝 Nombre y marco'));
    if(nameDet) det.appendChild(nameDet);
    if(ovalDet) det.appendChild(ovalDet);

    if($('num')){
      det.appendChild(sub('🔢 Número de postal'));
      det.appendChild($('num'));
    }

    tabs.after(s1);
    s1.after(s2);
    s2.after(s3);
    s3.after(s4);
    s4.after(det);

    retocar.addEventListener('click',()=>{
      det.open=true;
      det.scrollIntoView({behavior:'smooth',block:'start'});
    });

    /* Ocultar etiquetas antiguas sueltas */
    Array.from(panel.children).forEach(el=>{
      if(el.tagName==='LABEL') el.style.display='none';
    });

    /* Buscador y contador */
    function tplNumber(el){
      const tag=el.querySelector('span');
      const text=(tag?tag.textContent:'')||el.getAttribute('aria-label')||'';
      const m=text.match(/\d+/);
      return m?m[0]:'';
    }

    function update(){
      const cards=Array.from(grid.querySelectorAll('.tpl-thumb'));
      const q=search.value.trim();
      let shown=0;
      cards.forEach(card=>{
        const ok=!q||tplNumber(card)===q;
        card.style.display=ok?'':'none';
        if(ok) shown++;
      });
      let empty=grid.querySelector('.bub-no-results');
      if(!shown&&cards.length){
        if(!empty){
          empty=document.createElement('div');
          empty.className='bub-no-results';
          empty.textContent='No hay plantilla con ese número 🐺';
          grid.appendChild(empty);
        }
      }else if(empty){
        empty.remove();
      }
      count.textContent=cards.length?(q?shown+' de '+cards.length:cards.length+' plantillas'):'Cargando plantillas…';
      moreSum.textContent='🖼️ Ver todas las plantillas'+(cards.length?' ('+cards.length+')':'');
    }

    search.addEventListener('input',update);
    new MutationObserver(update).observe(grid,{childList:true,subtree:false});

    /* Plantilla elegida: línea resumen y cierre automático del cajón */
    let lastNum='';
    function sync(){
      const act=grid.querySelector('.tpl-thumb.active');
      const num=act?tplNumber(act):'';
      cur.textContent=num?'✅ Plantilla elegida: nº '+num:'';
      if(num&&num!==lastNum&&more.open) more.open=false;
      lastNum=num;
    }
    new MutationObserver(sync).observe(grid,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});

    if(surprise){
      surprise.addEventListener('click',()=>{
        surprise.classList.remove('flash');
        void surprise.offsetWidth;
        surprise.classList.add('flash');
        search.value='';
        update();
      });
    }

    /* Módulos extra: la lista está en modulos.json */
    const loadList=list=>list.reduce((p,src)=>p.then(()=>new Promise(res=>{
      const s=document.createElement('script');
      s.src=src;
      s.onload=s.onerror=res;
      document.body.appendChild(s);
    })),Promise.resolve());
    fetch('modulos.json',{cache:'no-cache'})
      .then(r=>r.ok?r.json():null)
      .catch(()=>null)
      .then(j=>loadList((j&&j.scripts)||['encuadre.js']));

    update();
    sync();
  });
})();