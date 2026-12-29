// Загрузка с честным прогрессом: сначала скачиваем модули, потом выполняем по одному и даём экрану перерисоваться.
// Список и порядок берутся из main.js (строки вида import './…';) — новые модули добавляются туда, как раньше.
const bar=document.getElementById('lbar'),pct=document.getElementById('lpct'),msg=document.getElementById('lmsg');
const KEY='bel-load-v1',main=new URL('./main.js',import.meta.url);
let shown=2;
function set(v,sec=.25){if(v<=shown)return;shown=v;bar.style.transitionDuration=sec+'s';bar.style.transform='scaleX('+v/100+')';pct.textContent=Math.floor(v)+'%'}
const painted=()=>document.hidden?null:new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));
let last={};try{last=JSON.parse(localStorage.getItem(KEY))||{}}catch{}

async function preload(urls){
 if(!document.createElement('link').relList?.supports?.('modulepreload'))return;
 let done=0;
 await Promise.race([new Promise(r=>setTimeout(r,30000)),Promise.all(urls.map(href=>new Promise(r=>{
  const l=document.createElement('link');l.rel='modulepreload';l.href=href;
  l.onload=l.onerror=()=>{set(2+48*++done/urls.length);r()};document.head.append(l)})))]);
}

async function boot(){
 const res=await fetch(main);if(!res.ok)throw new Error('main.js '+res.status);
 const names=[...(await res.text()).matchAll(/^import '(\.\/[^']+)';/gm)].map(m=>m[1]);
 const urls=names.map(n=>new URL(n,main).href);
 await preload(urls);
 // вес модуля — сколько он выполнялся в прошлый раз на этом устройстве; в первый раз все равны
 const HEAVY={'./roads/streets.js':1700,'./app.js':800,'./park/gorpark.js':500}; // оценка для первого захода
 const w=names.map(n=>Math.max(4,last.t?.[n]??HEAVY[n]??12)),total=w.reduce((a,b)=>a+b,0),t={};
 let done=0,mark=performance.now();
 // когда main.js дойдёт до шейдеров, поток надолго занят: полоса доезжает сама (анимация идёт мимо него)
 new MutationObserver(()=>{if(msg.textContent.startsWith('Собираю шейдеры')){set(99,(last.gpu||6000)/1000);pct.textContent='';
  const from=performance.now(),load=document.getElementById('load');
  new MutationObserver((_,o)=>{if(load.style.display==='none'){o.disconnect();save({gpu:Math.round(performance.now()-from)})}}).observe(load,{attributes:true})}}).observe(msg,{childList:true});
 for(let i=0;i<names.length;i++){
  // перед тяжёлым куском и не реже раза в 80 мс отдаём кадр, чтобы полоса двигалась
  if(w[i]>120||performance.now()-mark>80){
   // тяжёлый модуль занимает поток: задаём полосе путь на всё его время заранее
   set(50+40*(done+(w[i]>120?w[i]:0))/total,Math.max(.15,w[i]/1000));await painted();mark=performance.now()}
  const from=performance.now();await import(urls[i]);t[names[i]]=Math.round(performance.now()-from);
  done+=w[i];
 }
 save({t});set(90);
 await import('../comments.js'); // как и раньше, после сцены
}
function save(part){Object.assign(last,part);try{localStorage.setItem(KEY,JSON.stringify(last))}catch{}}

boot().catch(async e=>{
 console.error(e);
 const {showErr}=await import('./core/loader.js');showErr(e);
});
