// Панель: время, дата, кнопки, виды
import {late} from '../core/late.js';
import {$,mskNow,state} from '../weather/weather.js';
import {initFullscreen} from './fullscreen.js';

$('date').addEventListener('change',e=>{if(e.target.value){state.date=e.target.value;late.applyAll(true)}});
$('now').addEventListener('click',()=>{const n=mskNow();state.date=n.date;state.min=n.min;state.w='fc';late.applyAll(true)});
const coarse=matchMedia('(pointer:coarse)').matches;
function setUiHidden(hidden){const h=!!hidden;$('ui').classList.toggle('hide',h);document.body.classList.toggle('noui',h);const button=$('hideUi');button.setAttribute('aria-expanded',String(!h));button.setAttribute('aria-label',h?'Показать панель':'Скрыть панель');button.title=(h?'Показать':'Скрыть')+' панель (H)'}
function toggleUi(){setUiHidden(!$('ui').classList.contains('hide'))}
$('hideUi').addEventListener('click',toggleUi);
initFullscreen({button:$('fs'),hint:$('orientationHint'),mobile:coarse||/iPhone|iPad|Android/.test(navigator.userAgent),hidePanel:()=>setUiHidden(true)});
// ракурсы для ?v=N (ими пользуется инструмент снимков)
const VIEWS=[['Обзор центра',[-330,150,110],[-80,0,-110]],['Парк',[260,70,190],[150,0,40]],['Улица Ленина',[-42,3.2,100],[18,4,188]],['Сверху',[-150,1900,-94],[-150,0,-95]],['Горпарк вблизи',[118,38,140],[35,2,30]],['Колесо и «ромашка»',[47.5,1.7,82],[22,9,4]],['Площадь у администрации',[-60,26,-10],[-117,1,-77]],['Стела у автовокзала',[-317,0,-611],[-367,4,-616.5]],['Сквер Афганцев',[-160,26,-305],[-200,0,-352]],['Горпарк сверху',[82,250,108],[70,0,58]]];

export {coarse,toggleUi,setUiHidden,VIEWS};
