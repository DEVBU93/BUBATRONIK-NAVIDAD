/* BUBATRONIK Postales · Distribución responsive + botones uniformes */
(function(){
  'use strict';
  const s=document.createElement('style');
  s.textContent=`
    html,body{max-width:100%;overflow-x:hidden}
    .stage canvas{height:auto}

    @media(min-width:901px){
      main{max-width:1560px;margin:0 auto;flex-wrap:nowrap;align-items:flex-start;gap:20px}
      .panel{flex:0 0 clamp(320px,30vw,440px);max-width:none;min-width:0;position:sticky;top:10px;max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px);overflow-y:auto;overscroll-behavior:contain}
      .stage{flex:1 1 0;max-width:none;min-width:0;display:flex;justify-content:center;align-items:flex-start;position:sticky;top:10px}
      .stage canvas{max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px)}
    }

    @media(max-width:900px){
      main{flex-direction:column;flex-wrap:nowrap;align-items:stretch;padding-left:max(8px,env(safe-area-inset-left));padding-right:max(8px,env(safe-area-inset-right))}
      .stage{order:-1;position:sticky;top:0;z-index:30;flex:0 0 auto;width:100%;max-width:100%;display:flex;justify-content:center}
      .stage canvas{max-height:38vh;max-height:38dvh}
      .panel{flex:1 1 auto;width:100%;max-width:100%;min-width:0;padding-bottom:max(12px,env(safe-area-inset-bottom))}
    }

    @media(max-width:900px) and (orientation:landscape) and (max-height:520px){
      main{flex-direction:row;align-items:flex-start;gap:10px}
      .stage{order:0;flex:1 1 55%;top:6px}
      .stage canvas{max-height:calc(100vh - 12px);max-height:calc(100dvh - 12px)}
      .panel{flex:1 1 45%;position:sticky;top:6px;max-height:calc(100vh - 12px);max-height:calc(100dvh - 12px);overflow-y:auto}
    }

    .bub-step .bub-row,.bub-step .actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    .bub-step .bub-row>*,.bub-step .actions>*{display:flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;width:100%;min-width:0;min-height:48px;margin:0;padding:8px 6px;line-height:1.15;white-space:normal}
    .bub-step .bub-row>button:last-child{grid-column:1/-1}
    @media(max-width:340px){.bub-step .bub-row,.bub-step .actions{grid-template-columns:repeat(2,minmax(0,1fr))}}

    @media print{.panel,.stage{position:static;max-height:none;overflow:visible}}
  `;
  document.head.appendChild(s);
})();
