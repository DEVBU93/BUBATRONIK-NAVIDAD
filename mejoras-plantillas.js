/* BUBATRONIK Postales · Buscador por número, contador y Sorpresa */
(function(){
  'use strict';

  const style=document.createElement('style');
  style.textContent=`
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

  ready(function(){
    const grid=document.getElementById('tplGrid');
    const label=Array.from(document.querySelectorAll('label')).find(l=>/0\.\s*Elige plantilla/i.test(l.textContent||''));
    const surprise=document.getElementById('surprise');
    if(!grid||!label) return;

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
    label.after(tools);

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