// Процедурные материалы торговых зданий на Мира. Источники Mapillary,
// цвета учитывают фильтр лобового стекла 2018; кадры 2021 приоритетны.
import {canvasTex} from '../core/textures.js';
import {THREE} from '../core/loader.js';
import {M,GM} from '../landmarks/common.js';
import {boxMetric,quadMetric,profile,panes} from './market-photo-materials.js';
import {plasterMap,blockMap} from './square-photo-materials.js';

// Нейтральный цвет для металлической облицовки и профилированного фриза.
const panelMap=canvasTex((q,w,h)=>{
 q.fillStyle='#efeee8';q.fillRect(0,0,w,h);
 for(let i=0;i<2;i++){q.fillStyle='#c3c4c0';q.fillRect(i*w/2,0,2,h);q.fillStyle='#fbfbf8';q.fillRect(i*w/2+2,0,2,h)}
 for(let j=0;j<2;j++){q.fillStyle='#d4d4cf';q.fillRect(0,j*h/2,w,1)}
},128,128,true,true);
const horizontalRib=canvasTex((q,w,h)=>{
 for(let j=0;j<4;j++){const y=j*h/4,g=q.createLinearGradient(0,y,0,y+h/4);g.addColorStop(0,'#aeb1b5');g.addColorStop(.12,'#f4f4f2');g.addColorStop(.32,'#dedfdf');g.addColorStop(.74,'#d7d7d7');g.addColorStop(1,'#aeb1b5');q.fillStyle=g;q.fillRect(0,y,w,h/4)}
},64,128,true,true);
const metric=(name,color,map,scale,opts={})=>{const m=M(color,{map,roughness:.82,side:THREE.DoubleSide,...opts});m.name=name;m.userData.metric=scale;return m};
const pane=(name,k=0,night=true)=>{const m=night?GM('#fff','#ffd9a0',.22):M('#fff',{roughness:.3});m.name=name;m.map=panes[k%3];if(night)m.emissiveMap=m.map;m.roughness=.28;m.metalness=.16;return m};
const facadePanel=(name,color)=>metric(name,color,panelMap,[2,2],{roughness:.68});
const wallMat=(name,color)=>metric(name,color,plasterMap,[1.4,1.4]);
const brickMat=(name,color)=>metric(name,color,blockMap,[1.5,.9]);
const sheetMat=(name,color,horizontal=false)=>metric(name,color,horizontal?horizontalRib:profile,horizontal?[1,.88]:[.88,1],{roughness:.66,metalness:.12});
const boxGeo=(w,h,d,m)=>{const g=new THREE.BoxGeometry(w,h,d);if(m.userData.metric)boxMetric(g,...m.userData.metric);return g};
const planeGeo=(w,h,m)=>{const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;if(m.userData.metric)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/m.userData.metric[0],uv.getY(i)*h/m.userData.metric[1]);return g};

// Добавляет лишь условное отражение неба на уже нарисованном стекле,
// не копирует содержимое витрин. Координаты уже переведены в пиксели холста.
function glassRect(c,x0,y0,x1,y1,k=0){
 const x=Math.min(x0,x1),y=Math.min(y0,y1),w=Math.abs(x1-x0),h=Math.abs(y1-y0);
 if(w<.4||h<.4)return;
 const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,k%2?'#75828a':'#849199');g.addColorStop(.25,'#52646c');g.addColorStop(.58,k%2?'#3e484c':'#45545b');g.addColorStop(1,'#303b41');c.fillStyle=g;c.fillRect(x,y,w,h);
 if(w>5&&h>7){c.fillStyle='rgba(225,229,231,.10)';c.fillRect(x+w*.10,y+h*.13,w*.10,h*.78);c.fillRect(x,y+h*.20,w,h*.065)}
}
export {metric,facadePanel,wallMat,brickMat,sheetMat,pane,boxGeo,planeGeo,glassRect,boxMetric,quadMetric};
