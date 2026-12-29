// Авторские карты отделки домов у площади: повторение в метрах, без пикселей фото.
import {canvasTex} from '../core/textures.js';
import {M,GM} from '../landmarks/common.js';
import {profile,panes,boxMetric,quadMetric} from './market-photo-materials.js';
const dust=(q,w,h,n=2200,seed=31)=>{
 let s=seed;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<n;i++){q.fillStyle=r()<.55?'rgba(30,25,15,.07)':'rgba(255,255,255,.13)';q.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
};
const plasterMap=canvasTex((q,w,h)=>{q.fillStyle='#eeece6';q.fillRect(0,0,w,h);dust(q,w,h)},128,128,true,true);
const sidingMap=canvasTex((q,w,h)=>{q.fillStyle='#eeeae0';q.fillRect(0,0,w,h);dust(q,w,h,1300);for(let y=0;y<h;y+=h/4){q.fillStyle='#b6b2aa';q.fillRect(0,y,w,3);q.fillStyle='#faf8f2';q.fillRect(0,y+3,w,4)}},128,128,true,true);
const blockMap=canvasTex((q,w,h)=>{q.fillStyle='#a4a39e';q.fillRect(0,0,w,h);for(let i=0;i<6;i++)for(let j=-1;j<6;j++){
 q.fillStyle=['#cdcbc3','#c1c0ba','#d1cfc8','#babab4'][(i*5+j+8)%4];q.fillRect((j+(i%2)*.5)*w/6+1,i*h/6+1,w/6-2,h/6-2)
 }dust(q,w,h)},128,128,true,true);
const tileMap=canvasTex((q,w,h)=>{q.fillStyle='#c7b9a9';q.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){q.fillStyle=['#d6c7b4','#c4b49f','#cbbca8','#d7c9b7'][(i*7+j*3)%4];q.fillRect(i*w/8+1,j*h/8+1,w/8-2,h/8-2)}dust(q,w,h,1200)},128,128,true,true);
const redTileMap=canvasTex((q,w,h)=>{
 q.fillStyle='#954c45';q.fillRect(0,0,w,h);
 // Профиль металлочерепицы и волнистый край ряда — не фотографическая текстура.
 for(let i=0;i<5;i++){const x=i*w/5,g=q.createLinearGradient(x,0,x+w/5,0);g.addColorStop(0,'rgba(0,0,0,.27)');g.addColorStop(.23,'rgba(255,255,255,.12)');g.addColorStop(.67,'rgba(255,255,255,.025)');g.addColorStop(1,'rgba(0,0,0,.27)');q.fillStyle=g;q.fillRect(x,0,w/5,h)}
 for(let j=0;j<=4;j++){const y=j*h/4;for(let i=0;i<5;i++){const x=i*w/5;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+w/10,y+h*.045,x+w/5,y);q.lineWidth=3;q.strokeStyle='#63302b';q.stroke();q.beginPath();q.moveTo(x,y+3);q.quadraticCurveTo(x+w/10,y+h*.045+3,x+w/5,y+3);q.lineWidth=1.5;q.strokeStyle='#b57870';q.stroke()}}dust(q,w,h,900);
},128,128,true,true);
const material=(name,color,map,scale,opts={})=>{const m=M(color,{map,roughness:.85,...opts});m.name=name;m.userData.metric=scale;return m};
const glass=(prefix,i,light='#ffd9a0')=>{const t=panes[i%panes.length],m=GM('#fff',light,.22);m.name=prefix+'-pane-'+i;m.map=t;m.emissiveMap=t;m.roughness=.28;m.metalness=.16;return m};
export {plasterMap,sidingMap,blockMap,tileMap,profile,redTileMap,boxMetric,quadMetric,material,glass};
