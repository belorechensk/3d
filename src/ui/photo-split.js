// Телефон в вертикали: снимок сверху, модель из той же точки снизу, в одном масштабе.
import {camera} from '../core/scene.js';

const narrow=matchMedia('(max-width:760px) and (orientation:portrait)');
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const button=(text,label,fn)=>{const b=el('button',null,text);b.type='button';b.setAttribute('aria-label',label);b.addEventListener('click',fn);return b};
const top=el('div'),img=el('img'),bar=el('div'),cap=el('span');top.id='splitPhoto';bar.id='splitBar';top.hidden=bar.hidden=true;
let now=null,handlers={};
bar.append(button('‹','Предыдущий снимок',()=>handlers.step(-1)),cap,button('›','Следующий снимок',()=>handlers.step(1)),button('×','Закрыть сравнение',()=>handlers.close()));
top.append(img);document.body?.append(top,bar);

// вертикальный угол снимка растягиваем на весь экран так, чтобы в нижней половине кадр был того же размера, что сверху
function frame(){
 if(!now)return;
 const w=innerWidth,h=innerHeight,imgH=Math.min(w/now.aspect,h/2);
 camera.fov=2*Math.atan(Math.tan(now.fov*Math.PI/360)*h/imgH)*180/Math.PI;
 camera.setViewOffset(w,h,0,-h/4,w,h);camera.updateProjectionMatrix();
}
function openSplit(shot,on){
 if(!narrow.matches)return false;
 now=shot;handlers=on;img.src=shot.src;img.alt=shot.title;cap.textContent=shot.title;
 top.hidden=bar.hidden=false;document.body.classList.add('split');frame();return true;
}
function closeSplit(){
 if(!now)return;
 now=null;top.hidden=bar.hidden=true;document.body.classList.remove('split');
 camera.clearViewOffset();camera.updateProjectionMatrix();
}
globalThis.addEventListener?.('resize',()=>{if(!now)return;if(narrow.matches)frame();else handlers.close()});

export {openSplit,closeSplit};
