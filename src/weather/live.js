// Текущая погода: почасовые данные Open-Meteo на сегодня. Уходят только координаты центра города.
// Если сервис не ответил, остаётся сохранённый прогноз и ручной выбор.
import {WH} from '../data/weather.js';
import {setEnvDirty} from '../core/post.js';
import {late} from '../core/late.js';

const URL_WX='https://api.open-meteo.com/v1/forecast?latitude=44.76&longitude=39.87'
 +'&hourly=temperature_2m,weather_code,cloud_cover,visibility,precipitation&timezone=Europe%2FMoscow&forecast_days=1';
const FIELDS={t:'temperature_2m',code:'weather_code',cc:'cloud_cover',vis:'visibility',pr:'precipitation'};

async function loadWeather(){
 try{
  const r=await fetch(URL_WX,{signal:AbortSignal.timeout(8000),referrerPolicy:'no-referrer'});
  if(!r.ok)return;
  const h=(await r.json()).hourly;
  const next={};
  for(const[k,src]of Object.entries(FIELDS)){
   const a=h?.[src];
   if(!Array.isArray(a)||a.length<24||!a.every(Number.isFinite))return; // неполный ответ не берём
   next[k]=a.slice(0,24);
  }
  const date=String(h.time[0]).slice(0,10);
  if(!/^\d{4}-\d\d-\d\d$/.test(date))return;
  Object.assign(WH,next,{date});
  setEnvDirty(true);late.applyAll();
 }catch(e){/* нет сети: работаем на сохранённом */}
}
loadWeather();
setInterval(()=>{if(!document.hidden)loadWeather()},30*60*1000);
