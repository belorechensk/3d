// Окружение площади по снимкам Wikimedia Commons (Victor Belousov, 09.09.2010; Belrudom, 25.10.2017), только как референс:
// белый двухэтажный дом под синей крышей (DB 422; кадры 53425968, 53426006, 53426083), жёлтый дом под зелёной крышей
// (DB 463; 53426000, 53426178), ограды и ели перед ними.
// Арендаторские вывески и рекламный щит не переносим: за прошедшие годы они могли смениться. Размеры оценены по кадрам.
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {inPoly,parse} from '../core/geo.js';
import {H} from '../core/height.js';
import {geoFrom} from '../core/draping.js';
import {GM,LM,M} from '../landmarks/common.js';
import {bake} from '../park/figures.js';
import {plasterMap,blockMap,profile,boxMetric,quadMetric,material,glass} from './square-photo-materials.js';

const lines=DB.trim().split('\n');
const g=new THREE.Group();
const box=(w,h,d,m,x,y,z,ry=0)=>{const geo=new THREE.BoxGeometry(w,h,d);if(m.userData.metric)boxMetric(geo,...m.userData.metric);const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o};
const quad=(a,b,c,d,m)=>{const p=[a,b,c,a,c,d];g.add(new THREE.Mesh(geoFrom(p.flat(),m.userData.metric?quadMetric(a,b,c,d,...m.userData.metric):p.flatMap(v=>[(v[0]+v[2])/2,v[1]/2])),m))};
// стороны контура: at(s,o) — s метров от середины вдоль стены, o наружу
const sides=P=>P.map((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(inPoly(m[0]+n[0]*.3,m[1]+n[1]*.3,P))n=[-n[0],-n[1]];
  const ry=Math.atan2(n[0],n[1]),u=[Math.cos(ry),-Math.sin(ry)];return{a,b,L,n,ry,at:(s,o)=>[m[0]+u[0]*s+n[0]*o,m[1]+u[1]*s+n[1]*o]}});
const house=i=>{const P=parse(lines[i].split('|')[1]),ys=P.map(p=>H(...p));return{P,E:sides(P),low:Math.min(...ys)-.4,y0:Math.max(...ys)}};
const on=(e,y0)=>(w,h,d,m,s,y,o)=>{const p=e.at(s,o);return box(w,h,d,m,p[0],y0+y,p[1],e.ry)};
const walls=(B,h,m)=>B.E.forEach(e=>quad([e.a[0],B.low,e.a[1]],[e.b[0],B.low,e.b[1]],[e.b[0],B.y0+h,e.b[1]],[e.a[0],B.y0+h,e.a[1]],m));
// вальмовая крыша над четырёхугольным контуром
const hip=(B,h,rise,m)=>{const E=B.E,y=B.y0+h,c=B.P.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);
  const Q=B.P.map(p=>{const dx=p[0]-c[0],dz=p[1]-c[1],L=Math.hypot(dx,dz);return[p[0]+dx/L*.7,p[1]+dz/L*.7]});
  const k=E[0].L<E[1].L?0:1,v=(p,up=0)=>[p[0],y+up,p[1]],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const q=j=>Q[(k+j)%4],A=mid(q(0),q(1)),C=mid(q(2),q(3)),D=Math.hypot(C[0]-A[0],C[1]-A[1]),t=Math.min(.45,E[k].L/2/D);
  const r1=v([A[0]+(C[0]-A[0])*t,A[1]+(C[1]-A[1])*t],rise),r2=v([C[0]+(A[0]-C[0])*t,C[1]+(A[1]-C[1])*t],rise);
  quad(v(q(0)),v(q(1)),r1,r1,m);quad(v(q(2)),v(q(3)),r2,r2,m);quad(v(q(1)),v(q(2)),r2,r1,m);quad(v(q(3)),v(q(0)),r1,r2,m)};
const windows=(B,e,ys,frame,pane,{w=1.15,h=1.6,step=2.9}={})=>{const b=on(e,B.y0),n=Math.floor((e.L-1.2)/step);for(const y of ys)for(let i=0;i<n;i++){const s=(i-(n-1)/2)*step;
  b(w+.18,h+.18,.08,frame,s,y,.04);b(w,h,.06,Array.isArray(pane)?pane[(i+Math.round(y))%pane.length]:pane,s,y,.08);b(.07,h,.05,frame,s,y,.11);b(w,.07,.05,frame,s,y+h*.2,.11);b(w+.3,.09,.2,frame,s,y-h/2-.12,.1)}};
// кованая ограда: столбики, две перекладины и прутья по рельефу
const iron=M('#26282b',{metalness:.55,roughness:.5});
const fence=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const n=Math.round(L/2.2);for(let i=0;i<=n;i++){const p=at(i/n);box(.09,1.45,.09,iron,p[0],H(...p)+.7,p[1],ry)}
  for(let i=0;i<n;i++){const p=at((i+.5)/n),y=H(...p);for(const h of[.28,1.18])box(L/n,.05,.04,iron,p[0],y+h,p[1],ry)}
  const k=Math.round(L/.18);for(let i=0;i<k;i++){const p=at((i+.5)/k);box(.022,1.15,.022,iron,p[0],H(...p)+.75,p[1],ry)}};
const flora=(k,x,z,h)=>(globalThis.floraSpots??=[]).push([k,x,z,h]);
const pane=[0,1,2].map(i=>glass('square-houses',i));

/* ---------- Ленина 141, OSM 142781456: белый дом под синей крышей (облик 2010) ---------- */
{const B=house(422),wall=material('lenina141-plaster','#e4e5e0',plasterMap,[1.3,1.3],{side:THREE.DoubleSide}),white=M('#f2f3ef',{roughness:.7}),plinth=material('lenina141-plinth','#8a867e',blockMap,[1.5,.9]),blue=material('lenina141-blue-roof','#2c5cab',profile,[.88,1],{roughness:.57,metalness:.16,side:THREE.DoubleSide});
 const H0=7;walls(B,H0,wall);hip(B,H0,2.5,blue);
 B.E.forEach(e=>{const b=on(e,B.y0),m=(B.y0-B.low);b(e.L+.14,m+.55,.1,plinth,0,(.55-m)/2,.02);b(e.L+.5,.24,.4,white,0,H0-.1,.1);
  // торец к стеле глухой: на нём в 2010 году висел щит
  if(e.L>20)windows(B,e,[1.9,5],white,pane)});
 // ограда вдоль южного фасада и две ели у восточного угла
 fence([-381.3,-558.3],[-408.3,-541.3]);flora('spruce',-383.1,-555.5,11);flora('spruce',-388.2,-552.3,12)}

/* ---------- Ленина 135, OSM 142781454: жёлтый двухэтажный дом под зелёной крышей ---------- */
{const B=house(463),wall=material('lenina135-plaster','#e8dfa4',plasterMap,[1.3,1.3],{side:THREE.DoubleSide}),green=M('#4f7d5c',{roughness:.7}),white=M('#efece0',{roughness:.75}),brown=M('#5d4437',{roughness:.7}),roof=material('lenina135-green-roof','#5f8a74',profile,[.88,1],{roughness:.58,metalness:.18,side:THREE.DoubleSide});
 const H0=7.2;walls(B,H0,wall);hip(B,H0,2.3,roof);
 const front=B.E.filter(e=>e.L>20).sort((a,b)=>b.n[0]-a.n[0])[0];
 // Кадр 53426000 (2010): светлые рамы внизу, тёмные наверху, многослойный
 // карниз под скатной крышей; зелёная полоса у цоколя, а не посередине фасада.
 const pale=M('#d9ddce',{roughness:.7}),ac=M('#c5c7bc',{roughness:.7}),acGrille=M('#646a66',{roughness:.7});
 B.E.forEach(e=>{const b=on(e,B.y0),m=B.y0-B.low;b(e.L+.14,m+.5,.1,green,0,(.5-m)/2,.02);b(e.L+.18,.1,.15,white,0,.58,.07);
  b(e.L+.18,.14,.15,green,0,H0-.66,.04);b(e.L+.25,.14,.22,pale,0,H0-.49,.07);
  b(e.L+.38,.15,.34,white,0,H0-.31,.1);b(e.L+.44,.14,.40,green,0,H0-.13,.12);
  for(const s of[-e.L/2+.22,e.L/2-.22])b(.38,H0-.65,.12,green,s,(H0-.65)/2,.05);
  windows(B,e,[1.95],white,pane,{w:1.12,h:1.8,step:3.3});
  windows(B,e,[5.15],brown,pane,{w:1.18,h:1.8,step:3.3})});
 // Два кондиционера различимы на открытом кадре. Не переносим рекламные вывески 2010.
 {const b=on(front,B.y0);for(const s of[-front.L*.24,front.L*.14]){b(.56,.43,.23,ac,s,4.70,.27);b(.36,.29,.04,acGrille,s,4.70,.42);for(let i=-2;i<=2;i++)b(.29,.012,.015,ac,s,4.70+i*.047,.45)}}
 // крыльцо с навесом у правого края главного фасада; размеры оценочные
 {const b=on(front,B.y0),s=front.L/2-2.2;b(1.5,2.5,.14,brown,s,1.25,.15);b(2.6,.14,1.4,green,s,2.85,.7);b(2.4,.18,1,white,s,.05,.55)}
 // ограда от южного угла дома и тёмные деревья за ней
 fence([-406.6,-488.6],[-413.5,-477.5]);flora('spruce',-428,-519,9);flora('maple',-417,-519,7)}

// Дом станичного комитета (DB 454) — blocks/photo-fit/p64664547.js.

const model=bake(g);model.name='ploshchad-po-snimkam';
model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
LM.add(model);
