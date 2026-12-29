// Улица Мира, z ≈ 199…354: по снимкам Mapillary 179779363919031, 2293602020774757, 457389182019936, 1016142442251267 (11.03.2018).
// Места и размеры сняты с кадров на глаз (±3–5 м); цвета на снимках искажены дождём и голубым уклоном.
import {THREE} from '../core/loader.js';
import {wallMat,pane,boxGeo,polygonGeo} from './mira-photo-materials.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asfGrain} from '../roads/asphalt.js';
import {grassTex} from '../core/surfaces.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,M} from '../landmarks/common.js';
import {trees} from '../vegetation/tree-places.js';

const G0=new THREE.Group();G0.name='mira-photo-2';scene.add(G0);
const AX=[[229.2,133],[275.8,218.9],[315.7,288.6],[355.4,360]];// ось Мира
// s — метры вдоль оси от перекрёстка с Гоголя на юго-восток, u — вправо от оси (юго-запад)
const frame=s=>{let i=0,a,b,L;for(;;i++){a=AX[i];b=AX[i+1];L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L||i===AX.length-2)break;s-=L}
 const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return{x:a[0]+dx*s,z:a[1]+dz*s,dx,dz}};
const W=(s,u)=>{const f=frame(s);return[f.x-f.dz*u,f.z+f.dx*u]};
const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
const white=mat('#dddcd6'),black=mat('#1d1e20'),pole=mat('#8f8d86'),wood=mat('#5b5048'),steel=mat('#7b8085',{metalness:.5,roughness:.5}),
 brick=mat('#8c4a3c'),dbrick=mat('#6e3a30'),orange=mat('#b0633c'),cream=mat('#d8d2bf'),grey=mat('#8b8e90'),dgrey=mat('#54585c'),dark=mat('#2b3034',{roughness:.4,metalness:.4}),
 panel=mat('#c6c9c8',{roughness:.6}),rgrey=mat('#6c6f72',{roughness:.55,metalness:.35}),rblue=mat('#2369a8',{roughness:.5,metalness:.35}),rdark=mat('#3d3a3a',{roughness:.6,metalness:.2}),
 blue=mat('#3b77b0'),green=mat('#35482f'),glass=GM('#2c3b48','#ffcf8a',.2);glass.roughness=.15;glass.metalness=.45;
let G=G0;
const add=m=>{m.castShadow=m.receiveShadow=true;G.add(m);return m};
const box=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(boxGeo(w,h,d,m),m);b.position.set(x,y,z);return add(b)};
const cyl=(r0,r1,h,m,x,y,z,n=8)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,n),m);c.position.set(x,y,z);return add(c)};
// группа в точке (s,u); местная +z смотрит по нормали (nx,nz)
const at=(s,u,nx,nz,off=.1)=>{const[x,z]=W(s,u),g=new THREE.Group();g.position.set(x,H(x,z)+off,z);g.rotation.y=Math.atan2(nx,nz);G0.add(g);G=g;return g};
const facing=(s,u,off)=>{const f=frame(s),k=Math.sign(u);return at(s,u,k*f.dz,-k*f.dx,off)};// лицом к дороге
const oncoming=(s,u,back)=>{const f=frame(s),k=back?1:-1;return at(s,u,k*f.dx,k*f.dz)};// лицом против хода (на СЗ); back — к встречным
const rod=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),5),m);
 c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return add(c)};
const P3=(s,u,h)=>{const[x,z]=W(s,u);return[x,H(x,z)+h,z]};
const sign=(w,h,px,py,draw,x,y,z)=>{const t=canvasTex(draw,px,py,true,false);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat('#ffffff',{map:t,roughness:.6}));p.position.set(x,y,z);return add(p)};
const words=(bg,fg,text)=>(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`800 ${h*.6}px "Golos Text",sans-serif`;g.fillText(text,w/2,h/2,w*.94)};

/* --- мощение перед фасадами, заезды и газоны (правая сторона) --- */
const strip=(s0,s1,u0,u1)=>{const n=Math.max(1,Math.ceil((s1-s0)/6)),P=[];for(let i=0;i<=n;i++)P.push(W(s0+(s1-s0)*i/n,u0));for(let i=n;i>=0;i--)P.push(W(s0+(s1-s0)*i/n,u1));return P};
const flat=(P,m,off,uv)=>{const b=mkB();drapedPoly(P,off,3,uv,b);const me=new THREE.Mesh(geoFrom(b.p,b.u),m);me.receiveShadow=true;G0.add(me)};
const asph=roadMat('#77736d',asfGrain,1,.93,.8),lawn=roadMat('#6d7649',grassTex,1,1,.3),curbM=mat('#a9a69e');
flat(strip(84,108,10.15,23),asph,.13,9);flat(strip(108,131,10.15,21.3),asph,.13,9);flat(strip(131,232,10.15,26),asph,.13,9);
flat(strip(168,196,6.6,10.3),asph,.235,9);// заезд на площадку: асфальт до самой дороги
const curb=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(L/2.5);G=G0;for(let i=0;i<n;i++){const a=[p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n],b=[p[0]+(q[0]-p[0])*(i+1)/n,p[1]+(q[1]-p[1])*(i+1)/n];
 rod([a[0],H(...a)+.23,a[1]],[b[0],H(...b)+.23,b[1]],.11,curbM)}};
const island=(s0,s1,u0,u1)=>{const P=[W(s0,u0),W(s1,u0),W(s1,u1),W(s0,u1)];flat(P,lawn,.215,3);P.forEach((p,i)=>curb(p,P[(i+1)%4]))};
island(86,98,10.4,14.5);island(111,128,10.4,14.5);island(136,148,10.4,17);island(212,222,10.6,16);island(227,243,10.6,15);

/* --- дома --- */
const quad=(p,m)=>add(new THREE.Mesh(polygonGeo(p,m),m));
const two=new Map(),both=m=>{let c=two.get(m);if(!c){c=m.clone();c.side=THREE.DoubleSide;two.set(m,c)}return c};
const win=(x,y,w,h,z=0,gl=glass)=>{box(w+.16,h+.16,.08,white,x,y,z+.04);box(w,h,.06,gl,x,y,z+.07);box(.06,h,.05,white,x,y,z+.1)};
const hip=(w,d,h,rise,in_,m)=>{const x=w/2+.35,a=[-x,h,.35],b=[x,h,.35],c=[x,h,-d-.35],e=[-x,h,-d-.35],r0=[-x+in_,h+rise,-d/2],r1=[x-in_,h+rise,-d/2],k=both(m);
 quad([a,b,r1,r0],k);quad([b,c,r1],k);quad([c,e,r0,r1],k);quad([e,a,r0],k)};
// дом: середина фасада в (s,u), ширина вдоль улицы w, глубина d от фасада
const house=(s,u,w,d,h,wall)=>{facing(s,u,.15);box(w,h+1.4,d,wall,0,(h-1.4)/2,-d/2);
 const k=Math.sign(u),P=[W(s-w/2,u),W(s+w/2,u),W(s+w/2,u+k*d),W(s-w/2,u+k*d)];P.top=G.position.y+h;foot.push(P)};

// тёмный торговый фасад, кирпичный и серый дома, вазоны — в photo-fit/p2293602020774757.js
// белый и кирпичный с синей крышей дома за забором — в photo-fit/p457389182019936.js

/* --- заборы --- */
const fence=(s0,s1,u,h,m,post)=>{const n=Math.max(1,Math.round((s1-s0)/3));for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,p=W(a,u),q=W(b,u),L=Math.hypot(q[0]-p[0],q[1]-p[1]);
 facing((a+b)/2,u);box(L,h,.08,m,0,h/2,0);if(post){box(.42,h+.35,.42,post,L/2,(h+.35)/2,0);box(L,.35,.2,post,0,.17,0);if(i===n-1)box(.42,h+.35,.42,post,-L/2,(h+.35)/2,0)}}};
fence(106,130,19.5,1.8,grey,brick);// перед «Мира, 61» (DB 198): кирпичные столбы и серые секции (179)
facing(114,21.3);sign(2.6,1.7,256,160,words('#2c6da8','#dfeaf2',''),0,2.6,.12);facing(122,21.3);sign(2.4,.8,256,80,words('#e8e9e6','#2b4a78',''),0,2.8,.12);
fence(182,204,24,1.9,grey);// серый профлист (457)
fence(204,222,23,1.9,mat('#4a6486'),brick);// синие ворота и кирпичные столбы (457)

/* --- опоры, провода, фонари --- */
const concrete=(s,u,h,lamp)=>{const f=frame(s);G=G0;rod(P3(s,u,-.2),P3(s,u,h),.17,pole);
 if(!lamp)return;const top=P3(s,u,h),tip=P3(s,u-4*.3,h+1.5),end=P3(s,u-6*.3,h+1.55);rod(top,tip,.06,steel);rod(tip,end,.06,steel);
 const b=new THREE.Mesh(new THREE.BoxGeometry(.7,.16,.3),dgrey);b.position.set(...end);b.rotation.y=Math.atan2(f.dz,-f.dx);add(b)};
concrete(99,12.3,9);G=G0;rod(P3(110,14.6,0),P3(99.2,12.4,8.2),.14,wood);
concrete(141,11.4,9.6,true);concrete(181,12.6,9.6,true);G=G0;rod(P3(183,18,0),P3(181,12.7,8),.14,wood);
concrete(191,10.9,8.4,true);concrete(228,11,9.6,true);concrete(243,16,8.5);
{G=G0;const L=[[99,12.3,8.9],[141,11.4,9.4],[181,12.6,9.4],[228,11,9.4],[243,16,8.3]];for(let i=0;i<L.length-1;i++)for(const d of[-.35,.35])rod(P3(L[i][0],L[i][1]+d,L[i][2]),P3(L[i+1][0],L[i+1][1]+d,L[i+1][2]),.012,black)}

/* --- знаки, тумбы, щиты --- */
const post=(h)=>{cyl(.05,.05,h,white,0,h/2,0);cyl(.053,.053,.8,black,0,.4,0)};
const priority=s=>{oncoming(s,7.6);post(3);for(const[a,m,z]of[[.78,white,.05],[.52,mat('#e6b422'),.085]]){const d=box(a,a,.03,m,0,3.35,z);d.rotation.z=Math.PI/4}};
priority(89);priority(147);priority(235);
// такси (на столбе у остановки, 1016)
oncoming(227.7,11);sign(.75,1.05,96,128,(g,w,h)=>{g.fillStyle='#1d55a8';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(12,18,72,86);g.fillStyle='#111';g.fillRect(26,56,44,24);g.fillRect(34,40,28,18);g.fillRect(42,32,12,8);g.fillRect(28,80,10,8);g.fillRect(58,80,10,8);g.fillStyle='#fff';g.fillRect(39,45,18,10)},0,3.6,.22);
oncoming(103,-7.3,true);post(2.7);{const c=cyl(.34,.34,.05,steel,0,2.9,0,20);c.rotation.x=Math.PI/2}
oncoming(184,-7.7,true);post(3);box(.55,.4,.04,steel,0,2.9,0);
oncoming(107,11);post(3);
// жёлтый выносной щит и синяя колонка на первом газоне (179)
oncoming(90.5,10.9);{const b=sign(1.1,1.35,160,200,(g,w,h)=>{g.fillStyle='#e8d038';g.fillRect(0,0,w,h);g.fillStyle='#2e6b33';g.textAlign='center';g.font='800 34px "Golos Text",sans-serif';g.fillText('СЕМЕНА',w/2,38,w-10);for(let i=0;i<6;i++){g.fillStyle=i===4?'#b0402c':'#2e6b33';g.fillRect(14+(i%2)*6,56+i*22,w-28-(i%3)*10,7)}},0,.85,.12);b.rotation.x=-.14;box(1.1,1.5,.05,black,0,.72,-.12).rotation.x=.2}
oncoming(97.5,11);cyl(.08,.08,1.2,blue,0,.6,0);box(.55,.6,.35,blue,0,1.45,0);
for(const s of[179,181,183,189]){oncoming(s,8);cyl(.07,.07,.85,white,0,.45,0);cyl(.075,.075,.18,black,0,.88,0)}

/* --- хвойные --- */
const fir=(s,u,h,r)=>{facing(s,u);cyl(.1,.12,.5,wood,0,.25,0);cyl(0,r,h*.65,green,0,.3+h*.32,0,10);cyl(0,r*.72,h*.55,green,0,.3+h*.66,0,10)};
fir(152,7.4,1.6,.55);fir(157,7.45,2.1,.65);fir(162,7.4,1.7,.6);fir(166,7.5,1.9,.75);// туи у дороги (2293, 457)
fir(198,21.5,3,1);fir(209,20,2.6,.9);fir(266,-21,7,1.6);

/* --- деревья (голые зимой — общие клёны сцены; побелка у них тоже общая) --- */
const mine=[];
const tree=(s,u,sc,i)=>{const[x,z]=W(s,u);trees.push([x,z,sc,(i*2.4)%6.283,i%4]);mine.push([x,z])};
// левая сторона: сплошной ряд в газоне у дороги
[80,89,97,108,116,125,133,142,151,160,168,176,193,201,210,219,230,246].forEach((s,i)=>tree(s,-7.5-(i%3)*.15,[1.55,1.75,1.4,1.65,1.8][i%5],i));
[96,128,155,205].forEach((s,i)=>tree(s,-12.5,1.3+(i%2)*.25,i+1));
// правая сторона
[[93,13,1.25],[115,11.6,1.9],[119,13.2,2],[124,11.5,1.75],[141,14.5,1.6],[184,20,1.4],[219,12.6,1.75],[233,11.8,1.6],[237,12.6,1.7]].forEach(([s,u,sc],i)=>tree(s,u,sc,i+2));

/* --- левая сторона: дома за тротуаром, щиты --- */
// двухэтажный дом с жёлто-зелёным щитом (179)
{const w=wallMat('mira179-east-house-wall','#d8d2bf'),r=wallMat('mira179-east-house-muted-roof','#6c6f72'),gl=pane('mira179-east-house-glass',1,false);house(122,-24,19,10,6.4,w);G.name='mira179-east-house';for(let x=-7.5;x<=7.5;x+=3){win(x,1.8,1.3,1.6,0,gl);win(x,4.8,1.3,1.6,0,gl)}hip(19,10,6.4,2.8,3,r)};
sign(3.6,1.2,256,96,(g,w,h)=>{g.fillStyle='#d6c93a';g.fillRect(0,0,w,h);g.fillStyle='#2f6b30';g.fillRect(12,22,w-24,18);g.fillRect(12,58,w*.6,14)},5,3.3,.15);
// красные кирпичные дома с крыльцом (457) — в photo-fit/p457389182019936.js
// одноэтажный белый дом с крыльцом и красным забором (1016)
{const w=wallMat('mira1016-white-wall','#d8d2bf'),r=wallMat('mira1016-muted-grey-roof','#6c6f72'),gl=pane('mira1016-existing-glass',2,false);house(251,-20,10,8,2.6,w);G.name='mira1016-white-house';for(const x of[-3,0,3])win(x,1.45,1.1,1.3,0,gl);hip(10,8,2.6,1.6,2.5,r);box(3,.15,1.6,r,2.5,2.35,.8);for(const x of[1.2,3.8])box(.12,2.3,.12,white,x,1.15,1.5)};// место уточнено по 1016 (photo-fit)
fence(228,236,-14,1.3,brick);fence(236,253,-14,1.2,mat('#9fb0bc'));
// рекламный щит на двух стойках в газоне (1016)
facing(237,-7.6);for(const x of[-1.1,1.1])cyl(.05,.05,1.5,steel,x,.75,0);sign(2.6,.7,256,72,(g,w,h)=>{g.fillStyle='#eef0ea';g.fillRect(0,0,w,h);g.fillStyle='#4c9a3c';g.fillRect(0,0,w,20);g.fillRect(16,36,w*.55,14)},0,1.45,.04);

// общие фонари (lights/street-lamps.js) здесь уступают снятым опорам и стволам: справа их заменяют опоры выше
(globalThis.noLamp??=[]).push((x,z)=>{if(z<199||z>354)return false;if(mine.some(t=>Math.hypot(t[0]-x,t[1]-z)<3.5))return true;
 for(let i=0;i<AX.length-1;i++){const a=AX[i],b=AX[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz,t=((x-a[0])*dx+(z-a[1])*dz)/l2;if(t>=0&&t<=1){const u=((z-a[1])*dx-(x-a[0])*dz)/Math.sqrt(l2);return u>0&&u<14}}return false});
