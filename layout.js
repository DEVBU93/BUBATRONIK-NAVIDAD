/* BUBATRONIK Postales · Distribución en pantallas anchas: postal grande y fija junto al panel */
(function(){
  'use strict';
  const s=document.createElement('style');
  s.textContent=`
    @media(min-width:901px){
      main{max-width:1560px;margin:0 auto;flex-wrap:nowrap;align-items:flex-start;gap:20px}
      .panel{flex:0 0 clamp(320px,30vw,440px);max-width:none;min-width:0}
      .stage{flex:1 1 0;max-width:none;min-width:0;display:flex;justify-content:center}
      .stage canvas{max-height:calc(100vh - 28px)}
    }
  `;
  document.head.appendChild(s);
})();
