// Циферблат времени суток: 24 часа, полдень сверху, полночь снизу. Стрелку можно крутить.
import {late} from '../core/late.js';
import {state} from '../weather/weather.js';

const box=document.getElementById('clock');
const at=(min,r)=>{const a=(min/1440)*2*Math.PI+Math.PI;return[+(100+r*Math.sin(a)).toFixed(2),+(100-r*Math.cos(a)).toFixed(2)]};
let marks='';
for(let h=0;h<24;h++){const[x1,y1]=at(h*60,h%3?84:80),[x2,y2]=at(h*60,90);marks+=`<line class="tick" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
 if(h%3===0){const[x,y]=at(h*60,66);marks+=`<text x="${x}" y="${y}">${h}</text>`}}
box.innerHTML=`<svg viewBox="0 0 200 200"><circle class="face" cx="100" cy="100" r="96"/><path class="sunarc" d=""/>${marks}<line class="hand" x1="100" y1="100" x2="100" y2="28"/><circle class="grip" cx="100" cy="28" r="11"/><circle class="hub" cx="100" cy="100" r="5"/></svg>`;
const hand=box.querySelector('.hand'),grip=box.querySelector('.grip'),arc=box.querySelector('.sunarc');

function drawClock(min,[rise,set]){
 const[x,y]=at(min,74);hand.setAttribute('x2',x);hand.setAttribute('y2',y);grip.setAttribute('cx',x);grip.setAttribute('cy',y);
 if(rise!=null&&set!=null){const a=at(rise,93),b=at(set,93);arc.setAttribute('d',`M${a} A93 93 0 ${set-rise>720?1:0} 1 ${b}`)}else arc.setAttribute('d','');
 const m=Math.round(min)%1440;box.setAttribute('aria-valuenow',m);box.setAttribute('aria-valuetext',Math.floor(m/60)+':'+String(m%60).padStart(2,'0'));
}
const setMin=m=>{state.min=((m%1440)+1440)%1440;late.applyAll()};
function fromPointer(e){const r=box.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
 const turn=(Math.atan2(dx,-dy)/(2*Math.PI)+1.5)%1;setMin(Math.round(turn*288)*5)} // шаг 5 минут
box.addEventListener('pointerdown',e=>{box.setPointerCapture(e.pointerId);fromPointer(e);e.preventDefault()});
box.addEventListener('pointermove',e=>{if(box.hasPointerCapture(e.pointerId))fromPointer(e)});
box.addEventListener('keydown',e=>{const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5,PageUp:60,PageDown:-60}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();setMin(state.min+d)});

export {drawClock};
