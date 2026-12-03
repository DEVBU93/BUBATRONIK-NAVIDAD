/* BUBATRONIK Postales · Selector limpio, buscador, Sorpresa y ajustes plegables */
(function(){
  'use strict';

  const style=document.createElement('style');
  style.textContent=`
    .bub-details{margin:10px 0;padding:10px;border:1px solid #2f4a63;border-radius:10px;background:rgba(16,26,38,.45)}
    .bub-details>summary{cursor:pointer;color:#ffd77a;font-weight:700;font-size:.95rem;list-style:none}
    .bub-details[open]>summary{margin-bottom:6px}
    .bub-details>summary::-webkit-details-marker{display:none}
    .bub-details>summary::before{content:'▸ ';color:#c8962e}
    .bub-details[open]>summary::before{content:'▾ '}
    .bub-tpl-tools{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0 8px}
    .bub-tpl-count{font-size:.78rem;color:#ffe9b8;opacity:.9;background:#2f4a63;border-radius:999px;padding:5px 9px}
    .bub-tpl-search{flex:1 1 130px;min-width:110px;padding:8px;border:0;border-radius:8px;background:#0e1822;color:#fff6e0;border:1px solid #2f4a63}
    .bub-tpl-search:focus{outline:2px solid #ffd77a;outline-offset:1px}
    .bub-surprise{background:linear-gradient(90deg,#c8962e,#ff9d2e);color:#101a26;font-weight:800;border:0;border-radius:8px;padding:9px 12px;cursor:pointer}
    .bub-surprise:active{transform:scale(.96)}
    .bub-surprise.flash{animation:bubFlash .45s ease}
    @keyframes bubFlash{0%{box-shadow:0 0 0 rgba(255,215,122,.9)}50%{box-shadow:0 0 22px rgba(255,215,122,.9)}100%{box-shadow:0 0 0 rgba(255,215,122,0)}}
    .bub-no-results{grid-column:1/-1;padding:12px;text-align:center;border:1px dashed #2f4a63;border-radius:8px;color:#ffe9b8;font-size:.86rem}
  `;
  document.head.appendChild(style);

  function ready(fn){
    if(document.readyState!=='loading') fn();
    else document.addEventListener('DOMContentLoaded',fn);
  }

  function findLabel(regex){
    return Array.from(document.querySelectorAll('label')).find(l=>regex.test(l.textContent||''));
  }

  function makeDetails(title,open){
    const d=document.createElement('details');
    d.className='bub-details';
    if(open) d.open=true;
    const s=document.createElement('summary');
    s.textContent=title;
    d.appendChild(s);
    return d;
  }

  ready(function(){
    const grid=document.getElementById('tplGrid');
    const tplLabel=findLabel(/0\.\s*Elige plantilla/i);
    const surprise=document.getElementById('surprise');
    if(!grid||!tplLabel) return;

    /* 1. Plantillas: visible pero ordenada */
    const tplDetails=makeDetails('🖼️ Plantillas',true);
    tplLabel.parentNode.insertBefore(tplDetails,tplLabel);
    tplDetails.appendChild(tplLabel);

    const tools=document.createElement('div');
    tools.className='bub-tpl-tools';

    const count=document.createElement('span');
    count.className='bub-tpl-count';
    count.textContent='Cargando plantillas…';

    const search=document.createElement('input');
    search.type='search';
    search.className='bub-tpl-search';
    search.placeholder='🔍 Buscar nº de plantilla…';
    search.setAttribute('aria-label','Buscar plantilla por número');
    search.inputMode='numeric';

    tools.appendChild(count);
    tools.appendChild(search);
    if(surprise){
      surprise.classList.add('bub-surprise');
      tools.appendChild(surprise);
    }

    tplDetails.appendChild(tools);
    tplDetails.appendChild(grid);

    /* 2. Estilos animados */
    const fxLabel=findLabel(/✨\s*Estilos animados/i);
    if(fxLabel){
      const fxDetails=makeDetails('✨ Estilos animados',false);
      fxLabel.parentNode.insertBefore(fxDetails,fxLabel);
      fxDetails.appendChild(fxLabel);
      let node=fxLabel.nextElementSibling;
      while(node&&!(node.tagName==='LABEL'&&node.classList.contains('motion'))){
        const next=node.nextElementSibling;
        fxDetails.appendChild(node);
        node=next;
      }
    }

    /* 3. Opciones de escena */
    const motionLabels=Array.from(document.querySelectorAll('label.motion'));
    if(motionLabels.length){
      const sceneDetails=makeDetails('⚙️ Opciones de escena',false);
      motionLabels[0].parentNode.insertBefore(sceneDetails,motionLabels[0]);
      motionLabels.forEach(l=>sceneDetails.appendChild(l));
    }

    /* 4. Ajuste de foto */
    const photoBox=Array.from(document.querySelectorAll('div.photo-box')).find(d=>/🎨\s*Ajustes de foto/i.test(d.textContent||''));
    if(photoBox){
      const photoDetails=makeDetails('🎨 Ajuste de foto',false);
      photoBox.parentNode.insertBefore(photoDetails,photoBox);
      Array.from(photoBox.childNodes).forEach(n=>photoDetails.appendChild(n));
      photoBox.remove();
    }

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
        const n=tplNumber(card);
        const ok=!q||n===q;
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
      count.textContent=cards.length?shown+' de '+cards.length+' plantillas':'Cargando plantillas…';
    }

    search.addEventListener('input',update);
    new MutationObserver(update).observe(grid,{childList:true,subtree:false});

    if(surprise){
      surprise.addEventListener('click',()=>{
        surprise.classList.remove('flash');
        void surprise.offsetWidth;
        surprise.classList.add('flash');
        search.value='';
        update();
      });
    }

    update();
  });
})();