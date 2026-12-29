// Кадр Mapillary 179779363919031 (11.03.2018): Мира, 61 (DB 198).
// Камера для сверки: x=263, z=199,4, высота 1,7 м, азимут 159,5°, горизонт y=372, фокус ≈760 px при ширине 1023.
// Высоты и места деталей сняты с кадра на глаз, точность около 1 м.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {M} from '../../landmarks/common.js';

// оси здания: z — от фасада к дороге, x — вдоль фасада на север (к камере кадра)
const g=new THREE.Group();g.name='photo-fit-179779363919031';scene.add(g);
g.position.set(267.05,H(267.05,246.3)+.18,246.3);g.rotation.y=Math.atan2(.824,-.566);
const mat=(c,o)=>M(c,Object.assign({roughness:.85,side:THREE.DoubleSide},o));
const brick=mat('#8e4f3e'),roof=mat('#6d8985',{roughness:.55,metalness:.3}),dark=mat('#4b4a48',{roughness:.7}),white=mat('#e4e4de'),
 grey=mat('#8b9092'),post=mat('#9a4c38'),glass=mat('#2c3b48',{roughness:.2,metalness:.4});
const add=o=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return add(o)};
const poly=(p,m)=>{const v=[];for(let i=1;i<p.length-1;i++)v.push(...p[0],...p[i],...p[i+1]);const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(v,3));e.computeVertexNormals();return add(new THREE.Mesh(e,m))};
const h=8.6,W=5,T=7.8;
box(2*h,W+1.4,31,brick,0,(W-1.4)/2,-15.5);
// пологая вальмовая крыша
{const x=h+.4,a=[-x,W,.4],b=[x,W,.4],c=[x,W,-31.4],d=[-x,W,-31.4],A=[-x+6,T,-4.6],B=[x-6,T,-4.6],C=[x-6,T,-26.4],D=[-x+6,T,-26.4];
 poly([a,b,B,A],roof);poly([b,c,C,B],roof);poly([c,d,D,C],roof);poly([d,a,A,D],roof);poly([A,B,C,D],roof)}
// поперечный щипец на северной стороне и тёмный кирпичный объём на скате
{const x=h+.45,z0=-13.5,z1=-7.5,zm=-10.5,top=9.5,in_=h-6;
 poly([[h+.02,W,z0],[h+.02,W,z1],[h+.02,top-.15,zm]],roof);
 poly([[x,W,z1+.3],[x,top,zm],[in_,top,zm],[in_,W,z1+.3]],roof);poly([[x,W,z0-.3],[x,top,zm],[in_,top,zm],[in_,W,z0-.3]],roof)}
box(2.6,3.8,2.8,dark,h-2.4,8,-6.4);box(2.8,.15,3,dark,h-2.4,9.95,-6.4);
// окна: фасад и северная стена
const win=(w,hh,x,y,z,side)=>{if(side){box(.08,hh+.16,w+.16,white,x+.02,y,z);box(.1,hh,w,glass,x+.04,y,z);box(.12,hh,.06,white,x+.05,y,z)}
 else{box(w+.16,hh+.16,.08,white,x,y,z+.02);box(w,hh,.1,glass,x,y,z+.04);box(.06,hh,.12,white,x,y,z+.05)}};
for(const x of[-5.5,-1.8,1.8,5.5])win(1.5,1.4,x,1.8,0);
for(const z of[-3.5,-7,-15,-19])win(1.5,1.4,h,3.6,z,true);
// вывески: надписи на кадре не читаются, кроме короткой «АВТО»
const sign=(w,hh,draw,x,y,z,ry)=>{const t=canvasTex(draw,256,Math.round(256*hh/w),true,false),p=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),M('#ffffff',{map:t,roughness:.6}));p.position.set(x,y,z);p.rotation.y=ry;g.add(p)};
sign(1.6,.65,(c,w,hh)=>{c.fillStyle='#e8e9e4';c.fillRect(0,0,w,hh);c.fillStyle='#28558c';c.font=`800 ${hh*.7}px "Golos Text",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('АВТО',w/2,hh/2,w*.9)},h+.12,4.45,-1.4,Math.PI/2);
sign(2.3,2.4,(c,w,hh)=>{c.fillStyle='#2f6e9e';c.fillRect(0,0,w,hh);c.fillStyle='#d6e6ee';c.fillRect(14,hh*.2,w*.7,hh*.16);c.fillRect(40,hh*.46,w*.55,hh*.1);c.fillStyle='#e8e9e4';c.fillRect(0,hh*.66,w,hh*.34);c.fillStyle='#2f6e9e';c.fillRect(20,hh*.76,w*.8,hh*.1)},h+.12,3.9,-9.4,Math.PI/2);
sign(5.2,.9,(c,w,hh)=>{c.fillStyle='#dfe0da';c.fillRect(0,0,w,hh);c.fillStyle='#3a4046';for(let i=0;i<5;i++)c.fillRect(10+i*50,hh*.3,34,hh*.4)},1.5,3.8,.08,0);
// ограда вдоль северной стороны: кирпичные столбы, серые секции, скамья
const fx=h+2.4;
for(let i=0;i<=6;i++)box(.45,2.75,.45,post,fx,1.15,-i*2.6);
for(let i=0;i<6;i++){const z=-i*2.6-1.3;box(.08,2.05,2.15,grey,fx,1.3,z);box(.25,.5,2.15,post,fx,.05,z)}
box(.4,.08,1.6,grey,fx+.6,.45,-9.4);box(.06,.45,1.6,grey,fx+.4,.75,-9.4);for(const z of[-8.7,-10.1])box(.35,.45,.08,dark,fx+.6,.22,z);
