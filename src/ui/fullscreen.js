// Native fullscreen where supported; a viewport-only scene mode and a
// rotate-device hint otherwise (not pretending to hide iOS browser chrome).
export function initFullscreen({button,hint,doc=document,win=window,mobile=false,hidePanel=()=>{}}){
 let fallback=false,pending=false,requested=false,timer=null;
 const root=doc.documentElement,body=doc.body,orientation=win.screen?.orientation;
 const native=()=>!!(doc.fullscreenElement??doc.webkitFullscreenElement);
 const request=root.requestFullscreen??root.webkitRequestFullscreen;
 const exit=doc.exitFullscreen??doc.webkitExitFullscreen;
 const canNative=typeof request==='function'&&(doc.fullscreenEnabled!==false||doc.webkitFullscreenEnabled===true);
 const standalone=()=>!!(win.navigator?.standalone||win.matchMedia?.('(display-mode: standalone)').matches||win.matchMedia?.('(display-mode: fullscreen)').matches);
 const landscape=()=>win.matchMedia?.('(orientation: landscape)').matches??win.innerWidth>=win.innerHeight;
 function clearHint(){if(timer)win.clearTimeout(timer);timer=null;hint.hidden=true;hint.textContent=''}
 function showHint(text,delay=0){clearHint();hint.textContent=text;hint.hidden=false;if(delay)timer=win.setTimeout(clearHint,delay)}
 function refreshHint(){
  if(!requested||!mobile){clearHint();return}
  if(!landscape())showHint('Поверните телефон горизонтально. Если экран не поворачивается, отключите блокировку ориентации.');
  else if(fallback&&!standalone())showHint('Для экрана без панели браузера добавьте сайт на экран «Домой».',6000);
  else clearHint();
 }
 function update(){
  const on=native()||fallback;
  body.classList.toggle('immersive-scene',fallback);
  button.classList.toggle('fullscreen-on',on);
  button.setAttribute('aria-pressed',String(on));
  const label=on?(fallback?'Выйти из режима сцены':'Выйти из полного экрана'):'Полный экран';
  button.setAttribute('aria-label',label);button.title=label;
 }
 function unlock(){try{orientation?.unlock?.()}catch{}}
 async function enter(){
  requested=true;hidePanel();
  if(canNative){try{await request.call(root)}catch{}}
  fallback=!native();
  if(mobile&&(native()||standalone()))try{await orientation?.lock?.('landscape')}catch{}
  update();refreshHint();
 }
 async function leave(){
  requested=false;fallback=false;unlock();clearHint();
  if(native()&&typeof exit==='function')try{await exit.call(doc)}catch{}
  update();
 }
 async function toggle(){if(pending)return;pending=true;try{if(native()||fallback)await leave();else await enter()}finally{pending=false;update()}}
 function changed(){if(native())fallback=false;else if(!pending&&!fallback){requested=false;unlock();clearHint()}update()}
 button.addEventListener('click',toggle);
 doc.addEventListener('fullscreenchange',changed);doc.addEventListener('webkitfullscreenchange',changed);
 win.addEventListener('resize',refreshHint);win.addEventListener('orientationchange',refreshHint);
 orientation?.addEventListener?.('change',refreshHint);
 if(!canNative&&!mobile&&!standalone())button.hidden=true;
 update();return {toggle,refreshHint};
}
