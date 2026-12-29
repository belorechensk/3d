// Расстановка деревьев
import {lerp,rnd,setSeed} from '../core/geo.js';
import {offsetLine} from '../core/draping.js';
import {roadLines} from '../roads/roads.js';
import {kTree} from '../data/lenina-40-public-space.js';
import {approaches as k84Approaches} from '../data/krasnaya-84-grounds.js';
import {schTrees} from '../blocks/school-9.js';
import {distSeg,onBuilding} from '../core/occupancy.js';

// пока из деревьев только клёны вдоль ул. Ленина со стороны Горпарка, от площади администраций до ул. Гоголя
const trees=[];setSeed(4242);
{const P=[[-99,7],[-35,97],[-8,137],[11,164],[29,191],[52,224],[63,239]];const O=offsetLine(P,-5.65);// минус — СВ сторона: за тротуаром, перед изгородью
 const cross=(x,z)=>roadLines.some(r=>{if(r.n==='улица Ленина')return false;const gap=r.w/2+(r.k==='t'||r.k==='S'?3.2:r.k==='r'?2.4:.9);for(let i=0;i<r.P.length-1;i++)if(distSeg(x,z,r.P[i],r.P[i+1])<gap)return true;return false});
 let acc=3;for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;acc<len;acc+=6.4+rnd()*1.2){const x=lerp(a[0],b[0],acc/len),z=lerp(a[1],b[1],acc/len);const sc=.88+rnd()*.24,rot=rnd()*6.283,v=(rnd()*4)|0;if(!cross(x,z)&&!onBuilding(x,z))trees.push([x,z,sc,rot,v])}acc-=len}}
// ул. Ленина от площади администраций до Красной: по фото улицы (2021) деревья стоят сплошными рядами с обеих сторон,
// в газоне между бордюром и тротуаром, шаг ~8–9 м, стволы побелены, кроны до 4–5 этажа
{const L=[[-119.8,-24.6],[-130.4,-40.3],[-142.3,-59.3],[-182.5,-123.9],[-204.6,-159.6],[-215.9,-177.9],[-281.3,-285.9],[-307.1,-333],[-321.7,-362],[-363.2,-437.5]];
 const cross=(x,z)=>roadLines.some(r=>{if(r.n==='улица Ленина')return false;const gap=r.w/2+(r.k==='f'?.9:4);for(let i=0;i<r.P.length-1;i++)if(distSeg(x,z,r.P[i],r.P[i+1])<gap)return true;return false});
 const taken=(x,z)=>(globalThis.floraSpots||[]).some(s=>Math.hypot(s[1]-x,s[2]-z)<5)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5);
 for(const side of[7,-7]){const O=offsetLine(L,side);let acc=4;
  for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;acc<len;acc+=7.8+rnd()*1.6){const x=lerp(a[0],b[0],acc/len),z=lerp(a[1],b[1],acc/len);
   const sc=1.22+rnd()*.26,rot=rnd()*6.283,v=(rnd()*4)|0;
   // СВ сторона (side>0), замечания жителей: у универмага до проезда за ним ряд стоял на асфальте,
   // а вдоль площади администраций почти до школы №9 деревьев нет. ЮЗ: у остановки стволы попадали в заездной
   // карман, за которым уже есть свои клёны
   if(z<(side>0?-330:-362)||side>0&&z>-63)continue;
   if(!cross(x,z)&&!onBuilding(x,z)&&!taken(x,z))trees.push([x,z,sc,rot,v])}acc-=len}}}
// ул. Ленина от площади администраций до Гоголя, сторона домов (бассейн, «Эльна Плаза», Ленина, 117): по фото улицы (2021)
// ряд деревьев идёт за карманом парковки, перед тротуаром. Сторону Горпарка засаживает ряд выше
{const L=[[-119.8,-24.6],[-98.6,6.9],[-35.5,96.9],[-7.7,136.9],[10.9,164.3],[29.4,191.5],[52.4,224],[62.8,239.2]];
 const cross=(x,z)=>roadLines.some(r=>{if(r.n==='улица Ленина')return false;const gap=r.w/2+(r.k==='f'?.9:4);for(let i=0;i<r.P.length-1;i++)if(distSeg(x,z,r.P[i],r.P[i+1])<gap)return true;return false});
 const taken=(x,z)=>(globalThis.floraSpots||[]).some(s=>Math.hypot(s[1]-x,s[2]-z)<5)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5);
 const O=offsetLine(L,8.5);let acc=5;
 for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;acc<len;acc+=7.8+rnd()*1.6){const x=lerp(a[0],b[0],acc/len),z=lerp(a[1],b[1],acc/len);
  const sc=1.2+rnd()*.25,rot=rnd()*6.283,v=(rnd()*4)|0;if(!cross(x,z)&&!onBuilding(x,z)&&!taken(x,z))trees.push([x,z,sc,rot,v])}acc-=len}}
// ул. Щорса у детского сада (Ленина, 40): по фото улицы (2021) на южной стороне за широким газоном плотный ряд больших деревьев
{const L=[[-320,-263],[-370,-233],[-448,-186]];
 const taken=(x,z)=>(globalThis.floraSpots||[]).some(s=>Math.hypot(s[1]-x,s[2]-z)<5)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5);
 const O=offsetLine(L,-8);let acc=3;
 for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;acc<len;acc+=6.5+rnd()*2){const x=lerp(a[0],b[0],acc/len),z=lerp(a[1],b[1],acc/len);
  const sc=1.1+rnd()*.3,rot=rnd()*6.283,v=(rnd()*4)|0;if(!onBuilding(x,z)&&!taken(x,z))trees.push([x,z,sc,rot,v])}acc-=len}}
// Красная от Ленина на запад, южная сторона (у дома Красная, 84 и сквера): по фото улицы (2021) ряд деревьев в газоне у бордюра;
// на северной стороне у торговых зданий деревьев нет
{const L=[[-388,-450],[-440,-424],[-492,-398]];
 const cross=(x,z)=>roadLines.some(r=>{if(r.n==='Красная улица')return false;const gap=r.w/2+(r.k==='f'?.9:4);for(let i=0;i<r.P.length-1;i++)if(distSeg(x,z,r.P[i],r.P[i+1])<gap)return true;return false});
 const taken=(x,z)=>(globalThis.floraSpots||[]).some(s=>Math.hypot(s[1]-x,s[2]-z)<5)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5);
 const O=offsetLine(L,-7.5);let acc=4;
 for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;acc<len;acc+=8+rnd()*2){const x=lerp(a[0],b[0],acc/len),z=lerp(a[1],b[1],acc/len);
  const sc=1.15+rnd()*.3,rot=rnd()*6.283,v=(rnd()*4)|0;if(!cross(x,z)&&!onBuilding(x,z)&&!taken(x,z))trees.push([x,z,sc,rot,v])}acc-=len}}
// Интернациональная у домов 155–157 и 30: по фото улицы (2021) большие деревья с обеих сторон за газоном, вдоль бордюров — металлические ограждения
{const L=[[-342,15],[-331,33],[-316,57],[-305,74],[-234,179],[-220,200],[-211,214],[-167,279],[-151,301]];
 const cross=(x,z)=>roadLines.some(r=>{if(r.n==='Интернациональная улица')return false;const gap=r.w/2+(r.k==='f'?.9:4);for(let i=0;i<r.P.length-1;i++)if(distSeg(x,z,r.P[i],r.P[i+1])<gap)return true;return false});
 const taken=(x,z)=>(globalThis.floraSpots||[]).some(s=>Math.hypot(s[1]-x,s[2]-z)<5)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5);
 for(const side of[8.5,-8.5]){const O=offsetLine(L,side);let acc=3;
  for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;acc<len;acc+=7.5+rnd()*2.5){const x=lerp(a[0],b[0],acc/len),z=lerp(a[1],b[1],acc/len);
   const sc=1.15+rnd()*.3,rot=rnd()*6.283,v=(rnd()*4)|0;if(!cross(x,z)&&!onBuilding(x,z)&&!taken(x,z))trees.push([x,z,sc,rot,v])}acc-=len}}}
// ул. Мира вдоль Горпарка, от торгового ряда до Гоголя: по кадрам Mapillary 11.03.2018 (CC BY-SA 4.0;
// 763246707716795, 742589079767048, 886602295236420, 1117210132116210, 925140554944624, 192295156069705)
// старые большие деревья стоят рядом на газоне между бордюром и тротуаром с обеих сторон; восточнее, напротив
// парка, у переулка напротив Горпарка ряд прерывается
{const L=[[60,-239],[155,-22],[170,11],[201,76],[207,89]];
 const cross=(x,z)=>roadLines.some(r=>{if(r.n==='улица Мира')return false;const gap=r.w/2+(r.k==='f'?.9:4);for(let i=0;i<r.P.length-1;i++)if(distSeg(x,z,r.P[i],r.P[i+1])<gap)return true;return false});
 const taken=(x,z)=>(globalThis.floraSpots||[]).some(s=>Math.hypot(s[1]-x,s[2]-z)<5)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5);
 for(const side of[9,-9]){const O=offsetLine(L,side);let acc=3;
  for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;acc<len;acc+=7+rnd()*2.5){const x=lerp(a[0],b[0],acc/len),z=lerp(a[1],b[1],acc/len);
   const sc=1.4+rnd()*.35,rot=rnd()*6.283,v=(rnd()*4)|0;if(side<0&&z>4&&z<40)continue;if(!cross(x,z)&&!onBuilding(x,z)&&!taken(x,z))trees.push([x,z,sc,rot,v])}acc-=len}}}
// Большое лиственное дерево слева от «Кассандры» на фото Igor_S 1042528; координата оценочная.
{const [x,z]=kTree;if(!onBuilding(x,z)&&!roadLines.some(r=>r.P.slice(1).some((b,i)=>distSeg(x,z,r.P[i],b)<r.w/2+2))&&!trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5)&&!(globalThis.floraSpots||[]).some(s=>Math.hypot(s[1]-x,s[2]-z)<5))trees.push([x,z,1.1,.8,2])}
// Не ставим стволы на двух новых пешеходных подходах Красная 84.
for(let i=trees.length-1;i>=0;i--){const [x,z]=trees[i];if(k84Approaches.some(r=>r.P.slice(1).some((b,j)=>distSeg(x,z,r.P[j],b)<r.w/2+.45)))trees.splice(i,1)}
trees.push(...schTrees);// школа №9

export {trees};
