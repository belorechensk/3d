// Кадр Mapillary 886602295236420 (11.03.2018): восточная сторона Мира напротив Горпарка.
// Камера для сверки: x=129,2, z=-83,1, высота 1,6 м, азимут 160°, горизонт y=388, фокус ≈760 px при ширине 1023.
// Места и размеры сняты с кадра на глаз, точность: пеленг ±1°, дальность ±10 м.
import {THREE} from '../../core/loader.js';
import {wallMat,boxGeo} from '../mira-photo-materials.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {foot} from '../../buildings/common.js';
import {M} from '../../landmarks/common.js';

const root=new THREE.Group();root.name='photo-fit-886602295236420';scene.add(root);
const mat=(c,o)=>M(c,Object.assign({roughness:.88},o));
const cream=wallMat('mira257-cream-plaster','#d0bf90'),trim=mat('#a9a18a'),white=mat('#dcdcd4'),grey=mat('#8e9396'),dark=mat('#2c3236',{roughness:.4}),
 iron=mat('#3b3e3f',{metalness:.4,roughness:.55}),red=mat('#8e3a34'),yellow=mat('#c9a860'),blue=mat('#2f6fa6',{roughness:.55,metalness:.2});
const box=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const bar=(g,a,b,t,m,z)=>{const dx=b[0]-a[0],dy=b[1]-a[1];box(g,Math.hypot(dx,dy),t,t,m,(a[0]+b[0])/2,(a[1]+b[1])/2,z).rotation.z=Math.atan2(dy,dx)};
const at=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;root.add(g);return g};
// контур для расстановки деревьев: прямоугольник u0…u1 вдоль локального x, v0…v1 вдоль локального z
const block=(g,u0,u1,v0,v1,h)=>{const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),P=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>[g.position.x+u*c+v*s,g.position.z-u*s+v*c]);P.top=g.position.y+h;foot.push(P)};

/* --- кремовое здание (DB 257): ступенчатый парапет, дверь на площадке с наружной лестницей, пожарная лестница --- */
{const g=at(173,-53,Math.atan2(-.936,.351));g.name='mira257';// x — вдоль фасада на юг, z — к улице
 for(const[u0,u1,h]of[[0,3,3.7],[3,9.5,4.1],[9.5,15,4.5]]){const x=(u0+u1)/2,w=u1-u0;box(g,w,h+.2,13,cream,x,h/2-.1,-6.5);box(g,w+.04,.16,13.1,trim,x,h,-6.5)}
 box(g,15,.06,.03,trim,7.5,2.75,.02);
 box(g,1.25,1.55,.08,grey,6.8,1.9,.03);
 // площадка, марш слева и поручни
 box(g,3.6,.14,1.1,iron,7,1.05,.55);for(const x of[5.3,7,8.7])box(g,.08,1.05,.08,iron,x,.52,1.05);
 for(let i=0;i<6;i++)box(g,.42,.07,1,iron,5-i*.45,.96-i*.17,.55);
 for(const z of[.1,1.08]){bar(g,[5.25,2.05],[8.8,2.05],.05,iron,z);bar(g,[2.55,1.02],[5.25,2.05],.05,iron,z);bar(g,[2.55,.02],[5.25,1.05],.09,iron,z);
  for(let x=5.25;x<=8.8;x+=.59)box(g,.035,1,.035,iron,x,1.55,z);for(let i=0;i<6;i++)box(g,.035,1,.035,iron,5.05-i*.45,1.46-i*.17,z)}
 for(const x of[8.4,8.95])box(g,.05,3.6,.05,iron,x,2.75,.14);for(let y=1.2;y<4.5;y+=.3)box(g,.55,.035,.035,iron,8.67,y,.14);
 block(g,0,15,-13,1.2,4.5)}

/* --- белый киоск с двумя дверями, тёмным окном и красной табличкой --- */
{const g=at(153.5,-60.1,Math.atan2(-.725,-.688));
 box(g,2.2,2.3,1.6,white,0,1.15,-.8);box(g,2.3,.1,1.7,trim,0,2.33,-.8);
 for(const x of[-.95,.28,.98])box(g,x===.28?.34:.24,2.32,.1,white,x,1.16,.04);
 for(const x of[-.45,.68]){box(g,.6,1.5,.04,mat('#b9bcbc'),x,.75,.02);box(g,.68,.07,.06,trim,x,1.54,.03)}
 box(g,.58,.52,.04,dark,-.45,1.94,.02);box(g,.46,.5,.04,red,.68,1.95,.02);
 block(g,-1.15,1.15,-1.65,.1,2.4)}

/* --- белый козырёк-указатель на двух колоннах, перед ним низкая тёмная оградка --- */
{const g=at(169.1,-39.1,Math.atan2(-.672,-.741));
 const w=3.5,r=.5,y0=2.55,s=new THREE.Shape();s.moveTo(-w/2+r,y0);s.lineTo(w/2-r,y0+.04);s.quadraticCurveTo(w/2,y0+.1,w/2,y0+.55);s.quadraticCurveTo(w/2,y0+1,w/2-r,y0+1.02);
 s.lineTo(-w/2+r,y0+1.1);s.quadraticCurveTo(-w/2,y0+1.08,-w/2,y0+.55);s.quadraticCurveTo(-w/2,y0,-w/2+r,y0);
 const e=new THREE.ExtrudeGeometry(s,{depth:.6,bevelEnabled:false});e.translate(0,0,-.3);const o=new THREE.Mesh(e,white);o.castShadow=o.receiveShadow=true;g.add(o);
 // тёмные пятна на щите: надпись на кадре не читается
 const t=canvasTex((c,W,Hh)=>{c.clearRect(0,0,W,Hh);c.fillStyle='#3d4446';for(const[x,y,a,b]of[[.08,.6,.12,.14],[.26,.64,.2,.08],[.55,.58,.06,.1],[.74,.3,.16,.16],[.78,.62,.12,.1]])c.fillRect(x*W,y*Hh,a*W,b*Hh)},256,80,true,false);
 const q=new THREE.Mesh(new THREE.PlaneGeometry(w-.3,.95),M('#ffffff',{map:t,alphaTest:.5,roughness:.8}));q.position.set(0,y0+.54,.31);g.add(q);
 for(const x of[.28,.84])box(g,.3,2.6,.3,trim,x,1.3,0);
 for(let x=-1.8;x<=.9;x+=.22)box(g,.04,.7,.04,iron,x,.35,.8);box(g,2.75,.06,.05,iron,-.45,.68,.8);
 block(g,-1.8,1.8,-.4,.9,3.9)}

/* --- жёлтый киоск с синей крышей --- */
{const g=at(166.6,-33.8,Math.atan2(-.64,-.768));
 box(g,1.7,1.75,1.6,yellow,0,.87,-.8);box(g,2,.55,1.9,blue,0,2.02,-.8);box(g,.5,1.2,.05,mat('#6b4a36'),.3,.6,.02);box(g,.55,.6,.05,dark,-.4,1.1,.02);
 block(g,-1,1,-1.75,.15,2.3)}
