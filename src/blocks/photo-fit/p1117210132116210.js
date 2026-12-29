// Кадр Mapillary 1117210132116210 (11.03.2018): восточная сторона Мира напротив Горпарка.
// Камера для сверки: x=151,4, z=-30,1, высота 1,7 м, азимут 162°, горизонт y=398, фокус ≈760 px при ширине 1023.
// Места и размеры сняты с кадра на глаз, точность: пеленг ±1°, дальность ±15 м.
import {THREE} from '../../core/loader.js';
import {wallMat,brickwork,sheetMat,pane,boxGeo,polygonGeo} from '../mira-photo-materials.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {foot} from '../../buildings/common.js';
import {M} from '../../landmarks/common.js';

const root=new THREE.Group();root.name='photo-fit-1117210132116210';scene.add(root);
const mat=(c,o)=>M(c,Object.assign({roughness:.88,side:THREE.DoubleSide},o));
const white=wallMat('mira376-light-plaster','#dcdbd3'),grey=wallMat('mira376-muted-grey-roof','#777c80'),red=wallMat('mira376-pink-gable','#9a4b45'),brick=brickwork('mira111-small-brick','#98664c'),
 blue=sheetMat('mira111-blue-roof','#37669a'),dark=mat('#2a2f33',{roughness:.5}),glass=pane('mira111-windows',1,false),booth=mat('#8d9294');
const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
const box=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);return add(g,o)};
const poly=(g,p,m)=>add(g,new THREE.Mesh(polygonGeo(p,m),m));
const at=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;root.add(g);return g};
const block=(g,w,d,h)=>{const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),P=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]].map(([u,v])=>[g.position.x+u*c+v*s,g.position.z-u*s+v*c]);P.top=g.position.y+h;foot.push(P)};
// дом с двускатной крышей, конёк вдоль локального x; gm — цвет щипца на конце −x
const house=(g,w,d,h,rise,wall,roof,gm=wall)=>{box(g,w,h+.4,d,wall,0,h/2-.2,0);const x=w/2+.3,z=d/2+.35,t=h+rise;
 for(const k of[-z,z])poly(g,[[-x,h,k],[x,h,k],[x,t,0],[-x,t,0]],roof);
 poly(g,[[-w/2,h,-d/2],[-w/2,h,d/2],[-w/2,t-.1,0]],gm);poly(g,[[w/2,h,-d/2],[w/2,h,d/2],[w/2,t-.1,0]],wall);block(g,w,d,t)};

/* --- длинный белый дом с серой крышей и красно-розовым щипцом --- */
{const g=at(217,33.5,Math.atan2(5,14));g.name='mira376-white-house';house(g,14.8,6.6,2.8,2.3,white,grey,red);
 for(const x of[-4.5,-1,2.5,5.5])for(const z of[-3.34,3.34])box(g,1,1.2,.06,glass,x,1.5,z)}

/* --- малый кирпичный дом с синей крышей и щитом, перед ним тёмная ограда --- */
{const g=at(211,20,Math.atan2(.39,.92)+Math.PI/2);g.name='mira111-brick-house';// локальный x — вдоль улицы
 house(g,8,5.6,2.7,1.4,brick,blue);
 for(const x of[-2.4,0,2.4])for(const z of[-2.84,2.84]){box(g,1.1,1.25,.05,white,x,1.5,z);box(g,.94,1.09,.08,glass,x,1.5,z)}
 const t=canvasTex((c,W,Hh)=>{c.fillStyle='#e8e6df';c.fillRect(0,0,W,Hh);c.fillStyle='#b0362e';c.fillRect(8,10,W-16,16);c.fillRect(24,38,W-48,12)},128,64,true,false);
 const s=mat('#ffffff',{map:t,side:THREE.FrontSide});for(const k of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.9),s);q.position.set(0,3.5,k*3.2);q.rotation.y=k<0?Math.PI:0;g.add(q)}}
{const g=at(206.2,19,Math.atan2(.39,.92));box(g,.12,1.2,9,dark,0,.6,0)}

/* --- белая рама-портал с тёмным верхним щитом и будкой под ней --- */
{const g=at(183.1,4.6,Math.atan2(-.68,-.73));
 for(const x of[-1.6,.55,1.6])box(g,.22,2.9,.22,white,x,1.45,0);
 box(g,3.5,.18,.3,white,0,2.9,0);box(g,3.5,.2,.3,white,0,2.25,0);box(g,3.1,.46,.08,dark,0,2.58,0);
 box(g,1.9,2,1.2,booth,-.45,1,-.75);box(g,.5,.6,.04,white,-.8,1.35,-.13);
 block(g,3.5,1.6,3)}
