// Подгонка под снимок Mapillary 761100454596544 (11.03.2018): магазин у стоянки, кирпичный дом и забор.
// Размеры сняты обратной проекцией кадра (камера x=241.4, z=160, 1,7 м, азимут 159,4°, наклон +6,3°, fov 46°), ±0,5 м.
import {THREE} from '../../core/loader.js';
import {wallMat,tiled,cassette,brickwork,sheetMat,pane,boxGeo,metricGeometry} from '../mira-photo-materials.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {foot} from '../../buildings/common.js';
import {GM,M} from '../../landmarks/common.js';

const root=new THREE.Group();root.name='photo-fit-761100454596544';scene.add(root);
// s — метры вдоль Мира на юг, u — от оси на запад (как в mira-photo-6)
const UX=.477,UZ=.879,Q=(s,u)=>[229.2+UX*s-UZ*u,133+UZ*s+UX*u],RW=Math.atan2(UZ,-UX),RN=Math.atan2(-UX,-UZ);
const at=(s,u,ry)=>{const g=new THREE.Group(),[x,z]=Q(s,u);g.position.set(x,H(x,z),z);g.rotation.y=ry;root.add(g);return g};
const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
const wall=wallMat('mira761-light-cladding','#b7c0b0'),seam=mat('#8f988b'),plinth=wallMat('mira761-plinth','#a7aaa2'),white=mat('#e4e5df'),dark=mat('#24282b'),conc=tiled('mira761-stair-tread','#9d9a91'),
 blue=cassette('mira761-blue-pylon','#1d4f8f',1.1),navy=cassette('mira761-navy-fascia','#173a5c',1.2),brick=brickwork('mira761-brick-fronton','#8d6047'),pillar=brickwork('mira761-brick-post','#8a4535'),panel=sheetMat('mira761-fence-panel','#4a2f28'),
 green=sheetMat('mira761-roof-skirts','#2f6a58'),trim=mat('#b9cdc2',{roughness:.6}),glass=pane('mira761-window-glass',1);
const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
const box=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);return add(g,o)};
// брус между точками [x,y] в плоскости z
const bar=(g,a,b,t,d,m,z)=>{const dx=b[0]-a[0],dy=b[1]-a[1];box(g,Math.hypot(dx,dy),t,d,m,(a[0]+b[0])/2,(a[1]+b[1])/2,z).rotation.z=Math.atan2(dy,dx)};
const win=(g,x,y,w,h,z,mul=1)=>{box(g,w+.14,h+.14,.08,white,x,y,z);box(g,w,h,.1,glass,x,y,z+.02);for(let i=1;i<=mul;i++)box(g,.05,h,.12,dark,x-w/2+w*i/(mul+1),y,z+.02)};
const block=(s0,s1,u0,u1,h)=>{const P=[Q(s0,u0),Q(s1,u0),Q(s1,u1),Q(s0,u1)];P.top=H(...P[0])+h;foot.push(P)};

/* ---------- магазин: фасад к улице u=19 (s 65…78), северный торец s=65 ---------- */
{const g=at(71.5,19,RW);g.name='mira761-shop';// локальный x растёт на север, z — к улице
 box(g,13,8.9,13,wall,0,3.65,-6.5);box(g,13.3,.35,13.2,blue,-.1,8.25,-6.55);
 // высокий синий щит фасада и синий угловой пилон
 box(g,13.1,1.6,.5,navy,0,8.2,-.1);box(g,1.8,8.9,.35,blue,5.75,4.05,.05);
 // торец: два ряда по четыре окна, швы панелей
 {const e=new THREE.Group();e.position.set(6.5,0,0);e.rotation.y=Math.PI/2;g.add(e);// x торца = −z здания
  for(const x of[2.65,4.9,8.55,10.7]){win(e,x,6.1,1.5,1.35,.02,1);win(e,x,3.2,1.5,1.3,.02,1)}
  for(const y of[1.6,4.65,7.5])box(e,13,.04,.02,seam,6.5,y,.005);for(let x=1.55;x<13;x+=2.2)box(e,.04,8.1,.02,seam,x,4.05,.004)}
 // фасад: серый низ, узкое окно слева, дверь в нише, высокая витрина
 box(g,13,1,.12,plinth,0,.4,.02);win(g,-4.15,5.65,1,2.3,.03,0);
 box(g,3,2.55,.08,seam,-.85,2.27,.02);for(const x of[-1.55,-.15]){box(g,1.15,2.35,.08,glass,x,2.17,.07);box(g,.06,2.35,.1,white,x+.6,2.17,.07)}
 win(g,2.9,2.95,2.4,2.85,.06,2);box(g,.75,.55,.14,white,3.9,.55,.08);
 // вывески одним холстом: эмблема, щиты, таблички на пилоне (надписи на кадре не читаются)
 {const W=13,Hh=8,px=40,t=canvasTex((c,cw,ch)=>{c.clearRect(0,0,cw,ch);const kx=cw/W,ky=ch/Hh,r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect((x-w/2+W/2)*kx,(9-y-h/2)*ky,w*kx,h*ky)},
   dot=(x,y,rr,k)=>{c.fillStyle=k;c.beginPath();c.ellipse((x+W/2)*kx,(9-y)*ky,rr*kx,rr*ky,0,0,7);c.fill()};
   dot(-2.2,8.35,.55,'#8fc43c');dot(-2.2,8.3,.25,'#173a5c');dot(-1.85,8.75,.22,'#d8d23a');for(let i=0;i<5;i++)r(-1.2+i*.55,8.25,.38,.7,'#b9cf4a');
   r(-1,5.95,4.8,3.1,'#e6ebdf');r(-1,7.15,4.2,.3,'#2f7a4a');r(-2.2,5.7,1.9,2,'#c9d36a');r(.35,5.6,1.7,2.2,'#d8c9b4');dot(.35,6.2,.55,'#9a3f33');r(.35,5.2,1.2,1,'#b0483a');r(-2.2,5.9,1.3,.35,'#35703f');r(-2.2,5.2,1.3,.3,'#a8403a');
   r(3.2,6.05,3.5,2.7,'#e8ede8');for(let i=0;i<7;i++)r(3.2-(i%2)*.3,7.15-i*.34,2.6-(i%2)*.5,.14,i%3?'#2e6a70':'#2f7a4a');
   r(5.95,6.9,2,.8,'#1c4a86');for(const d of[-.18,.18])r(5.95,6.9+d,1.5,.12,'#e8eef4');r(6,5.4,1.9,.75,'#eef1ee');r(5.9,5.4,1.1,.18,'#3b8a6a');
   r(4.7,2.7,.85,2.95,'#e8ebe6');for(let i=0;i<9;i++)r(4.7,3.9-i*.3,.4,.18,'#2b4a66');
   for(const x of[2.1,2.9,3.6])r(x,4.0,.4,.75,'#dfe4e0');
   r(-3.9,2.2,2.6,2.75,'#eceee8');dot(-3.9,2.6,.55,'#8fa6b8');r(-3.9,1.6,1.5,.9,'#a9bccb')},W*px,Hh*px,true,false);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(W,Hh),mat('#ffffff',{map:t,alphaTest:.5,roughness:.6}));q.position.set(0,5,.29);q.receiveShadow=true;g.add(q)}
 // крыльцо: площадка у двери, марш вдоль фасада вниз на север (к правому углу), боковой белый марш к югу
 box(g,3.1,1,1.5,plinth,-.95,.5,.85);
 for(let i=0;i<7;i++){const h=1-.14*i;box(g,.34,h,1.5,conc,.77+.34*i,h/2,.85)}
 for(const z of[.15,1.62]){bar(g,[.6,1.95],[3.05,.98],.08,.08,white,z);bar(g,[.6,1.02],[3.1,.08],.16,.1,white,z);for(const[x,y]of[[.6,1],[1.8,.55],[3,.1]])box(g,.08,.98,.08,white,x,y+.49,z)}
 for(let i=0;i<5;i++){const h=1-.2*i;box(g,.45,h,1.1,conc,-2.72-.45*i,h/2,.65)}
 bar(g,[-2.5,1.95],[-4.75,.95],.08,.08,white,1.22);bar(g,[-2.5,1],[-4.8,0],.18,.1,white,1.22);bar(g,[-3.9,.05],[-2.6,.95],.12,.1,white,1.22);
 for(const[x,y]of[[-2.5,1],[-3.6,.5],[-4.75,0]])box(g,.08,.98,.08,white,x,y+.49,1.22);
 box(g,3.1,.07,.07,white,-.95,1.95,1.6);
 // стойка на крыше торца
 box(g,.06,1.6,.06,dark,5.6,9.2,-11.5);box(g,.4,.05,.05,dark,5.6,9.85,-11.5);
 block(65,78,19,32,8.9)}

/* ---------- кирпичный дом фронтоном к улице (u=23,2), за ним дом из контуров OSM ---------- */
{const g=at(53,23.2,RW),D=3.9;g.name='mira761-brick-house';// x растёт на север
 const prism=(pts,m,d=D,z=-D)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));const o=new THREE.Mesh(metricGeometry(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m),m);o.position.z=z;return add(g,o)};
 prism([[-3.8,-.4],[5.7,-.4],[5.7,4],[.15,7.1],[.15,6.6],[-3.8,4.25]],brick);
 // скаты с выносом вперёд и светлой кромкой
 const roof=(a,b)=>{bar(g,a,b,.16,D+.5,green,-D/2+.2);bar(g,[a[0],a[1]-.1],[b[0],b[1]-.1],.09,.06,trim,.46)};
 roof([-4.15,4.11],[.15,6.68]);roof([.05,7.28],[6.05,3.93]);
 win(g,-.65,5.05,.55,1.25,.03,0);win(g,.85,5.28,.7,1.5,.03,1);win(g,-1.95,3.25,1.45,.72,.03,2);win(g,.9,3.25,1.2,.85,.03,2);
 box(g,.62,.42,.3,white,-.9,3.4,.2);box(g,.2,.34,.12,white,.5,5.95,.08);
 block(48,57.5,23.2,27.1,7.2)}

/* ---------- забор между магазином и домом: кирпичные столбы, тёмные секции с накладками ---------- */
for(let i=0;i<4;i++){const g=at(64.4,20.3+2.2*i,RN);box(g,2.2,1.45,.07,panel,0,.92,0);box(g,2.2,.3,.22,pillar,0,.12,0);box(g,.42,1.95,.42,pillar,-1.1,.95,0);box(g,.52,.1,.52,pillar,-1.1,1.97,0);
 if(i){box(g,1.5,.5,.09,pillar,0,1.25,0);box(g,1.2,.28,.11,conc,0,1.25,0)}if(i===3)box(g,.42,1.95,.42,pillar,1.1,.95,0)}
