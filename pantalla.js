/* BUBATRONIK Postales · Modo pantalla 16:9 (PNG e impresión apaisada) */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const c=$('c');
  const actions=$('pr')?$('pr').closest('.actions'):null;
  if(!c||!actions) return;

  function mk(label,id){
    const b=document.createElement('button');
    b.type='button';
    b.id=id;
    b.className='sec';
    b.textContent=label;
    return b;
  }
  const bS=mk('🖥️ Pantalla','scr');
  const bP=mk('🖥️ Imprimir pantalla','scrPr');
  actions.appendChild(bS);
  actions.appendChild(bP);

  function render(){
    const W=1920,H=1080;
    const s=document.createElement('canvas');
    s.width=W; s.height=H;
    const g=s.getContext('2d');
    const bg=g.createLinearGradient(0,0,W,H);
    bg.addColorStop(0,'#0b141f');
    bg.addColorStop(0.5,'#16283a');
    bg.addColorStop(1,'#0b141f');
    g.fillStyle=bg;
    g.fillRect(0,0,W,H);
    g.fillStyle='rgba(255,215,122,.07)';
    for(let y=12;y<H;y+=24){
      for(let x=12;x<W;x+=24){
        g.beginPath();
        g.arc(x,y,3,0,Math.PI*2);
        g.fill();
      }
    }
    const ph=H-120;
    const pw=ph*c.width/c.height;
    const px=(W-pw)/2,py=(H-ph)/2-10;
    g.save();
    g.shadowColor='rgba(255,215,122,.45)';
    g.shadowBlur=60;
    g.drawImage(c,px,py,pw,ph);
    g.restore();
    g.strokeStyle='#c8962e';
    g.lineWidth=4;
    g.strokeRect(px-2,py-2,pw+4,ph+4);
    g.fillStyle='#ffd77a';
    g.font='700 30px system-ui,sans-serif';
    g.textAlign='center';
    g.fillText('📻 BUBATRONIK RADIO 99.9 · LA MANADA SUENA',W/2,H-28);
    return s;
  }

  bS.addEventListener('click',()=>{
    const s=render();
    const a=document.createElement('a');
    const n=($('name')&&$('name').value)||'bubatronik';
    a.download='postal-pantalla-'+n+'.png';
    a.href=s.toDataURL('image/png');
    a.click();
  });

  bP.addEventListener('click',async()=>{
    const s=render();
    const sh=$('sheet');
    if(!sh) return;
    sh.innerHTML='';
    const im=new Image();
    im.src=s.toDataURL('image/jpeg',0.92);
    im.style.cssText='width:100%;display:block';
    sh.appendChild(im);
    try{ if(im.decode) await im.decode(); }catch(e){}
    const st=document.createElement('style');
    st.textContent='@page{size:A4 landscape;margin:8mm}@media print{#sheet img{width:100%!important;display:block!important;margin:0!important}}';
    document.head.appendChild(st);
    const done=()=>{
      st.remove();
      sh.innerHTML='';
      window.removeEventListener('afterprint',done);
    };
    window.addEventListener('afterprint',done);
    window.print();
  });
})();
