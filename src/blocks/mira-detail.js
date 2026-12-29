// Улица Мира: восточная сторона напротив торгового ряда, где по снимкам стоят дома, а в сцене было пустое поле.
// Снимки Mapillary 11.03.2018: 3918553958222848 и 460539881901692 («Бытовая техника»), 471863344046864 (кирпичный
// и светлый дома, асфальт перед ними), 741571093275177 (рыжий дом за деревьями), 1411788422531368 (здание за перекрёстком).
// Места и размеры оценены по кадрам, точность ±10 м. Всё статичное — одна сетка с цветами в вершинах и одна вывеска.
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asfGrain} from '../roads/asphalt.js';
import {roadMat} from '../roads/streets.js';
import {foot,tri} from '../buildings/common.js';

// ось Мира на участке (как в mira-photo-5 и -7)
const AX=[[-65,-529],[-51,-493],[-37,-460],[-9,-392],[48,-266]];
const road=z=>{let i=0;while(i<AX.length-2&&z>AX[i+1][1])i++;const a=AX[i],b=AX[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];
 return{x:a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),u,e:[u[1],-u[0]]}};// u — на юг, e — на восток

const B={p:[],n:[],c:[]},col=new THREE.Color();
const quad=(a,b,c,d,k)=>{col.set(k);tri(B,a,b,c,col);tri(B,a,c,d,col)};

/* дом: середина уличного фасада в (z, d м к востоку от оси); локальные s — вдоль улицы на юг, t — вглубь от фасада */
function place(z,d){const r=road(z),ox=r.x+r.e[0]*d,oz=z+r.e[1]*d;
 const W=(s,t)=>[ox+r.u[0]*s+r.e[0]*t,oz+r.u[1]*s+r.e[1]*t];
 const P3=(s,y,t)=>{const[x,q]=W(s,t);return[x,y,q]};
 const box=(s0,s1,t0,t1,y0,y1,k)=>{const a=P3(s0,y0,t0),b=P3(s1,y0,t0),c=P3(s1,y0,t1),e=P3(s0,y0,t1),A=P3(s0,y1,t0),Bb=P3(s1,y1,t0),C=P3(s1,y1,t1),E=P3(s0,y1,t1);
  quad(A,E,C,Bb,k);quad(a,A,Bb,b,k);quad(b,Bb,C,c,k);quad(c,C,E,e,k);quad(e,E,A,a,k)};
 return{W,P3,box,g:H(ox,oz),face:Math.atan2(-r.e[0],-r.e[1]),north:Math.atan2(-r.u[0],-r.u[1])}}

// стены, цоколь и окна на уличном и двух торцевых фасадах; крыша: вальмовая (rise) или плоская с парапетом
function house(z,d,w,depth,h,{wall,roof,plinth='#6e675f',frame='#e4e2da',rise=0,floors=1,door=true}){
 const o=place(z,d),{box,g,P3}=o,s=w/2;
 box(-s,s,0,depth,g-.6,g+h,wall);box(-s-.05,s+.05,-.05,depth+.05,g-.6,g+.45,plinth);
 const n=Math.max(2,Math.floor(w/2.8)),glass='#2b3a44';
 for(let f=0;f<floors;f++){const y=g+1+f*3.1;
  for(let i=0;i<n;i++){const c=-s+(i+.5)*w/n;
   if(door&&!f&&i===n-1){box(c-.6,c+.6,-.07,0,g,g+2.4,'#4a362c');continue}
   box(c-.68,c+.68,-.07,0,y-.08,y+1.48,frame);box(c-.58,c+.58,-.1,0,y,y+1.4,glass);box(c-.035,c+.035,-.12,0,y,y+1.4,frame)}
  for(const[e,k]of[[-s,-1],[s,1]])for(const t of[depth*.28,depth*.72]){
   box(Math.min(e,e+k*.07),Math.max(e,e+k*.07),t-.68,t+.68,y-.08,y+1.48,frame);box(Math.min(e,e+k*.1),Math.max(e,e+k*.1),t-.58,t+.58,y,y+1.4,glass)}}
 const t=g+h;
 if(rise){const e=.45,m=depth/2,i=Math.min(s,depth/2)*.8,a=P3(-s-e,t,-e),b=P3(s+e,t,-e),c=P3(s+e,t,depth+e),q=P3(-s-e,t,depth+e),r0=P3(-s+i,t+rise,m),r1=P3(s-i,t+rise,m);
  box(-s-.2,s+.2,-.2,depth+.2,t-.18,t,frame);quad(a,b,r1,r0,roof);quad(c,q,r0,r1,roof);col.set(roof);tri(B,b,c,r1,col);tri(B,q,a,r0,col)}
 else{box(-s-.15,s+.15,-.15,depth+.15,t,t+.35,roof)}
 const P=[o.W(-s,0),o.W(s,0),o.W(s,depth),o.W(-s,depth)];P.top=t+(rise||.35);foot.push(P);return o}

// «Бытовая техника» — blocks/photo-fit/p460539881901692.js

// кирпичный и светлый дома (471863) — blocks/photo-fit/p471863344046864.js
// рыжий одноэтажный дом за деревьями (741571)
house(-327,29,14,8,3.2,{wall:'#b4693f',roof:'#7a4a3a',rise:1.7});
// трёхэтажное здание за северным перекрёстком, слева на 1411788
house(-514,31,16,11,8.6,{wall:'#a9b4ae',roof:'#5d6d68',floors:3,door:false});

/* асфальт вместо поля: от проезжей части до фасадов (471863, 460539) */
{const T=mkB(),P=(z,d)=>{const r=road(z);return[r.x+r.e[0]*d,z+r.e[1]*d]};
 for(const[z0,z1,d1]of[[-436,-402,30],[-402,-364,40.5],[-364,-346,19.5]])for(let z=z0;z<z1;){const q=Math.min(z1,z+7.6);drapedPoly([P(z,6.7),P(z,d1),P(q,d1),P(q,6.7)],.232,2,9,T);z=q}
 const m=new THREE.Mesh(geoFrom(T.p,T.u),roadMat('#76726c',asfGrain,1,.93,.8));m.receiveShadow=true;m.name='mira-detail-ground';scene.add(m)}

{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;m.name='mira-detail';scene.add(m)}

/* машины на стоянке перед домами (471863, 460539): ставит общий блок машин, перёд в +z */
{const C=(globalThis.carSpots??=[]);
 for(const[z,d]of[[-428,13],[-423,13.2],[-405,15],[-400,15.3],[-395,14.8],[-376,13.5],[-367,13.8],[-362,13.4]]){const r=road(z);C.push([r.x+r.e[0]*d,z+r.e[1]*d,Math.atan2(r.e[0],r.e[1])])}}
