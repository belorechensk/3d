// Школа №9
import {THREE} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {RAD} from '../core/sun.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asphaltTex} from '../roads/asphalt.js';
import {grassTex,tileTex} from '../core/surfaces.js';
import {roadMat} from '../roads/streets.js';
import {GM,LM,M} from '../landmarks/common.js';

/* ================= школа №9 им. Е. Я. Савицкого, ул. Ленина, 119 (контур DB 78) ================= */


const schTrees=[];
{const schO=[-175.7,23.4],schC=Math.cos(35*RAD),schS=Math.sin(35*RAD);
 const schW=(u,d)=>[schO[0]+u*schC+d*schS,schO[1]-u*schS+d*schC]; // местные координаты здания: u вдоль Чапаева, d вглубь двора
 const ys=[[0,0],[60.6,0],[60.6,43],[36.4,43],[0,20.4]].map(([u,d])=>H(...schW(u,d)));const gLo=Math.min(...ys),gy=Math.max(...ys);
 const G=new THREE.Group();G.position.set(schO[0],gy,schO[1]);G.rotation.y=35*RAD;LM.add(G);
 const low=gLo-gy-.5; // низ стен относительно пола
 const add=(geo,mat,x=0,y=0,z=0,ry=0,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=cast;m.receiveShadow=true;G.add(m);return m};
 const bins=new Map(),o=new THREE.Object3D();o.rotation.order='YXZ';
 const put=(geo,mat,x,y,z,ry=0,sx=1,sy=1,sz=1,rz=0)=>{let a=bins.get(geo);if(!a)bins.set(geo,a=new Map());let l=a.get(mat);if(!l)a.set(mat,l=[]);o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();l.push(o.matrix.clone())};
 const boxG=new THREE.BoxGeometry(1,1,1),cylG=new THREE.CylinderGeometry(.5,.5,1,8);
 // штукатурка/кирпич, цоколь из камня, фальцевая кровля
 const brick=canvasTex(g=>{let k=5;const r=()=>(k=(k*48271)%2147483647)/2147483647;g.fillStyle='#fff';g.fillRect(0,0,256,256);for(let j=0;j<32;j++)for(let i=-1;i<9;i++){const v=232+r()*23|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(i*32+(j%2)*16+1,j*8+1,30,6)}},256,256,true,true);
 const stoneT=canvasTex(g=>{let k=11;const r=()=>(k=(k*48271)%2147483647)/2147483647;g.fillStyle='#a29e94';g.fillRect(0,0,256,128);for(let i=0;i<150;i++){const v=95+r()*60|0;g.fillStyle=`rgb(${v+4},${v+2},${v-6})`;const x=r()*256,y=r()*128,w=10+r()*18;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y-4+r()*8);g.lineTo(x+w*.8,y+9+r()*9);g.lineTo(x-r()*7,y+8+r()*7);g.fill()}},256,128,true,true);
 const seam=canvasTex(g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#b9b9b9';g.fillRect(0,0,5,64);g.fillStyle='#e4e4e4';g.fillRect(0,30,64,2)},64,64,true,true);
 const wallM=M('#eebc9a',{roughness:.9}),trimM=M('#bd7865',{roughness:.85}),creamM=M('#ecd2bb',{roughness:.85}),plinM=M('#5a4b47',{roughness:.9}),stoneM=M('#ffffff',{map:stoneT,roughness:.95}),
  frameM=M('#f4f3ee',{roughness:.5}),roofM=M('#554649',{map:seam,roughness:.55,metalness:.3,side:THREE.DoubleSide}),ridgeM=M('#3b3234',{roughness:.5,metalness:.4}),darkM=M('#2b2829',{roughness:.5,metalness:.5}),
  doorM=M('#5b3424',{roughness:.6}),stepM=M('#8f8a83',{roughness:.9}),whiteM=M('#e8e6df',{roughness:.6}),blueM=M('#2450a6',{roughness:.45,metalness:.3});
 const glassM=M('#33414e',{roughness:.12,metalness:.6}),warmG=GM('#4a4a48',0xffc680,.95)/* nt2 */,lampM=GM('#fff3d6',0xffdca0,1.2);
 // стены: метровая развёртка кирпича
 const vol=(u0,u1,d0,d1,h)=>{const w=u1-u0,dp=d1-d0,hh=h-low,geo=new THREE.BoxGeometry(w,hh,dp);const uv=geo.attributes.uv,p=geo.attributes.position,n=geo.attributes.normal;
  for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i))/2.4,p.getY(i)/2.4);add(geo,wallM,u0+w/2,low+hh/2,d0+dp/2)};
 wallM.map=brick;const H1=5.9,H2=8.5,HA=4.3;
 vol(0,11.6,0,20.45,H2);vol(11.6,22,0,13.25,H2);vol(22,43.3,0,13.25,H1);vol(43.3,60.6,0,43,H1);vol(36.35,43.3,30.4,43,HA);
 /* кровли: axis — вдоль чего конёк; a0/a1 — вальма на конце (иначе фронтон) */
 const roof=(u0,u1,d0,d1,y,rise,axis,a0,a1,ov=[.2,.2,.2,.2])=>{u0-=ov[0];u1+=ov[1];d0-=ov[2];d1+=ov[3];
  const X=axis==='u',L0=X?u0:d0,L1=X?u1:d1,W0=X?d0:u0,W1=X?d1:u1,Wm=(W0+W1)/2,hw=(W1-W0)/2;const V=(l,w,h)=>X?[l,h,w]:[w,h,l];
  const r0=L0+(a0?hw:0),r1=L1-(a1?hw:0);const p=[],uv=[],wp=[];const tri=(P,arr,U)=>{for(const q of P){arr.push(...q);if(U)uv.push((X?q[0]:q[2])/.6,q[1]/.6)}};
  const A=V(L0,W0,y),B=V(L1,W0,y),C=V(L1,W1,y),D=V(L0,W1,y),R0=V(r0,Wm,y+rise),R1=V(r1,Wm,y+rise);
  tri([A,B,R1,A,R1,R0],p,1);tri([C,D,R0,C,R0,R1],p,1);
  if(a0)tri([D,A,R0],p,1);else{const i=.2;tri([V(L0+i,W0+i,y),V(L0+i,Wm,y+rise-.05),V(L0+i,W1-i,y)],wp);for(const[s,e]of[[A,R0],[D,R0]])bar(s,e,.16,trimM)}
  if(a1)tri([B,C,R1],p,1);else{const i=.2;tri([V(L1-i,W0+i,y),V(L1-i,Wm,y+rise-.05),V(L1-i,W1-i,y)],wp);for(const[s,e]of[[B,R1],[C,R1]])bar(s,e,.16,trimM)}
  add(geoFrom(p,uv),roofM);if(wp.length){const m=wallM.clone();m.map=null;m.side=THREE.DoubleSide;add(geoFrom(wp),m)}
  bar(R0,R1,.14,ridgeM);if(a0){bar(A,R0,.1,ridgeM);bar(D,R0,.1,ridgeM)}if(a1){bar(B,R1,.1,ridgeM);bar(C,R1,.1,ridgeM)}};
 function bar(a,b,t,mat){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();const m=add(new THREE.BoxGeometry(t,t,L),mat,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d.normalize())}
 roof(0,11.6,0,20.45,H2,2.6,'d',true,false,[.2,.3,.2,.35]);
 roof(5.8,22,0,13.25,H2+.02,2.7,'u',false,false,[0,.25,.2,.45]);
 roof(21.8,52,0,13.25,H1,2.5,'u',false,false,[0,0,.2,.45]);
 roof(43.3,60.6,0,43,H1+.02,3.2,'d',true,true,[.45,.2,.2,.2]);
 roof(36.35,43.3,30.4,43,HA,1.1,'d',true,true,[.3,0,.3,.3]);
 // слуховые окна и трубы
 for(const[u,d,y]of[[17,9.6,H2+1.1],[33,9.8,H1+.95]]){put(boxG,wallM,u,y+.45,d,0,1.3,.9,1.1);put(boxG,glassM,u,y+.45,d+.57,0,.7,.55,.04);put(boxG,ridgeM,u,y+.98,d,0,1.6,.16,1.45)}
 for(const[u,d,y]of[[9,6,H2+2],[52,30,H1+2.6],[52,12,H1+2.6],[30,5,H1+1.9]]){put(boxG,trimM,u,y+.6,d,0,.55,1.3,.55);put(boxG,ridgeM,u,y+1.32,d,0,.75,.14,.75)}
 /* --- фасады: s — вдоль стены слева направо, если смотреть снаружи; off — наружу --- */
 const face=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,nx=-dz,nz=dx;const F={L,a,ry:Math.atan2(nx,nz),at:(s,off)=>[a[0]+dx*s+nx*off,a[1]+dz*s+nz*off]};
  F.box=(mat,s,y,off,w,h,dp,rz=0,geo=boxG)=>{const[x,z]=F.at(s,off);put(geo,mat,x,y,z,F.ry,w,h,dp,rz)};return F};
 const fN=face([60.6,0],[0,0]),fE=face([60.6,43],[60.6,0]),fS=face([36.35,43],[60.6,43]),fAw=face([36.35,30.4],[36.35,43]),fAn=face([43.3,30.4],[36.35,30.4]),
  fEy=face([43.3,13.25],[43.3,30.4]),fNy=face([11.6,13.25],[43.3,13.25]),fWi=face([11.6,20.45],[11.6,13.25]),fWe=face([0,20.45],[11.6,20.45]),fW=face([0,0],[0,20.45]);
 // арочное окно исторического этажа
 const archShape=(w,h,r)=>{const s=new THREE.Shape(),R=(w*w/4+r*r)/(2*r),a=Math.asin(w/2/R);s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.absarc(0,h+r-R,R,Math.PI/2-a,Math.PI/2+a,false);s.lineTo(-w/2,0);return s};
 const archG=new THREE.ShapeGeometry(archShape(1.7,2.35,.34),8);
 const hoodG=(()=>{const w=1.7,r=.34,R=(w*w/4+r*r)/(2*r),a=Math.asin((w/2+.14)/(R+.14)),s=new THREE.Shape();s.absarc(0,0,R+.36,Math.PI/2-a,Math.PI/2+a,false);s.absarc(0,0,R+.08,Math.PI/2+a,Math.PI/2-a,true);const g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false,curveSegments:8});g.translate(0,r-R+2.35,-.08);return g})();
 let wn=2;const pick=()=>(Math.sin(++wn*12.9898)*43758.5453%1+1)%1<.19/* nt2 */?warmG:glassM;
 const awin=(F,s,y0=1.55)=>{const[x,z]=F.at(s,.035);put(archG,pick(),x,y0,z,F.ry);const[x2,z2]=F.at(s,.08);put(hoodG,trimM,x2,y0,z2,F.ry);
  for(const k of[-1,1]){F.box(frameM,s+k*.85,y0+1.18,.07,.11,2.36,.1);F.box(frameM,s+k*.28,y0+1.34,.06,.07,2.68,.05);F.box(trimM,s+k*1.06,y0+2.3,.09,.3,.22,.18);F.box(trimM,s+k*.55,y0-.42,.07,.34,.3,.12)}
  F.box(frameM,s,y0+1.85,.062,1.7,.09,.06);F.box(frameM,s,y0+2.68,.07,.9,.09,.08);F.box(frameM,s,y0+.02,.07,1.8,.1,.12);F.box(trimM,s,y0-.13,.12,2.1,.14,.24);F.box(trimM,s,y0-.42,.06,1.7,.12,.1);F.box(trimM,s,y0+2.92,.14,.22,.34,.14)};
 // прямоугольное окно
 const rwin=(F,s,y0,w,h,hood=true)=>{F.box(pick(),s,y0+h/2,.025,w,h,.04);for(const k of[-1,0,1])F.box(frameM,s+k*w/2,y0+h/2,.05,k?.1:.07,h+.08,.08);
  for(const y of[y0,y0+h*.68,y0+h])F.box(frameM,s,y,.055,w+.08,.08,.08);F.box(trimM,s,y0-.1,.1,w+.3,.12,.2);if(hood){F.box(trimM,s,y0+h+.19,.09,w+.34,.18,.16);F.box(trimM,s,y0+h+.33,.11,w+.46,.08,.2);F.box(trimM,s,y0-.34,.05,w*.8,.22,.08)}};
 // пилястра, карниз с зубцами, парапет с тумбами
 const pil=(F,s,h,w=.55)=>{F.box(trimM,s,(h-.5+.9)/2,.07,w,h-1.4,.14);F.box(creamM,s,h-.95,.16,w+.16,.16,.1);F.box(creamM,s,1.02,.16,w+.16,.2,.1)};
 const crown=(F,s0,s1,h)=>{const L=s1-s0,c=(s0+s1)/2;F.box(trimM,c,h-.72,.07,L,.14,.14);F.box(trimM,c,h-.2,.12,L+.16,.2,.26);F.box(creamM,c,h-.04,.16,L+.3,.09,.34);
  for(let s=s0+.3;s<s1-.2;s+=.46)F.box(trimM,s,h-.42,.09,.2,.26,.18);F.box(wallM,c,h+.22,.06,L,.42,.2);F.box(trimM,c,h+.47,.06,L+.06,.08,.3);
  const n=Math.max(1,Math.round(L/4.2));for(let i=0;i<=n;i++){const s=s0+.25+i*(L-.5)/n;F.box(trimM,s,h+.45,.07,.42,.9,.3);F.box(creamM,s,h+.95,.07,.56,.12,.42)}};
 const plinth=(F,s0,s1,stone)=>{const h=1.0-low;const c=(s0+s1)/2,L=s1-s0;if(stone){const g=new THREE.BoxGeometry(L,h,.14),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/2.4,uv.getY(i)*h/1.2);const[x,z]=F.at(c,.05);add(g,stoneM,x,low+h/2,z,F.ry)}else F.box(plinM,c,low+h/2,.05,L+.1,h,.14);F.box(creamM,c,1.04,.09,L+.12,.09,.18)};
 const pipe=(F,s,h)=>{F.box(darkM,s,h/2,.24,.13,h-.3,.13);F.box(darkM,s,h-.2,.22,.28,.24,.24)};
 // улица Чапаева: справа (s>38.6) двухэтажная часть, левее — высокий одноэтажный фасад
 {const F=fN;plinth(F,0,60.6);crown(F,0,38.6,H1);crown(F,38.6,60.6,H2);
  for(const s of[2.7,6.6,11.5,15.4,19.8,23.7,28.6,32.5,36.4])awin(F,s);
  for(const s of[.35,9.05,17.6,26.2,34.45])pil(F,s,H1);pil(F,38.3,H1,.4);
  for(const s of[41.1,44.5,47.9,51.3,54.7,58.3]){rwin(F,s,1.55,1.35,2.45);rwin(F,s,5.0,1.35,2.2)}
  for(const s of[38.95,46.2,53,60.25])pil(F,s,H2);F.box(trimM,49.6,4.5,.08,22,.18,.16);
  for(const s of[8.6,26.6,38.6])pipe(F,s,s>38?H2:H1);
  // фигурный щипец над двухэтажной частью
  const sh=new THREE.Shape();sh.moveTo(-2.6,0);sh.lineTo(2.6,0);sh.lineTo(2.6,.45);sh.lineTo(1.4,.55);sh.lineTo(0,1.55);sh.lineTo(-1.4,.55);sh.lineTo(-2.6,.45);const[x,z]=F.at(49.6,-.02);add(new THREE.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:false}),wallM,x,H2+.5,z,F.ry);
  for(const k of[-1,1])F.box(trimM,49.6+k*.72,H2+1.6,.12,1.85,.12,.34,-k*.62);F.box(creamM,49.6,H2+1.0,.21,.6,.6,.04,Math.PI/4)}
 // улица Ленина
 {const F=fE;plinth(F,0,43);crown(F,0,43,H1);for(const s of[2.8,7.2,12.3,16.7,21.8,26.2,31.3,35.7,40.4])awin(F,s);for(const s of[.35,9.75,19.25,28.75,38.1,42.65])pil(F,s,H1);for(const s of[10.3,29.3])pipe(F,s,H1)}
 // южный торец восточного крыла и двухэтажный западный торец
 {const F=fS;plinth(F,0,24.25);crown(F,0,24.25,H1);for(const s of[4,9.4,15.4,20.6])awin(F,s);for(const s of[.35,12.4,23.9])pil(F,s,H1);pipe(F,23.2,H1)}
 {const F=fW;plinth(F,0,20.45);crown(F,0,20.45,H2);for(const s of[2.6,6.4,10.2,14,17.8]){rwin(F,s,1.55,1.3,2.35);rwin(F,s,5.0,1.3,2.2)}for(const s of[.35,8.3,12.1,20.1])pil(F,s,H2);F.box(trimM,10.2,4.5,.08,20.4,.18,.16)}
 // дворовые фасады: каменный цоколь, белые рамы, розовый пояс
 const yard=(F,s0,s1,h)=>{F.box(trimM,(s0+s1)/2,h-.16,.08,s1-s0,.3,.16);if(h>6)F.box(trimM,(s0+s1)/2,4.3,.07,s1-s0,.18,.14)};
 {const F=fNy;yard(F,0,10.4,H2);yard(F,10.4,31.7,H1);plinth(F,0,12.8,true);plinth(F,17.0,31.7,true);
  for(const s of[1.8,5.2,8.6]){rwin(F,s,1.5,1.6,2.1);rwin(F,s,5.1,1.6,2.1)}pil(F,.3,H2,.4);pil(F,10.2,H2,.4);
  for(const s of[19.6,23,26.4,29.6])rwin(F,s,1.55,1.5,2.0);pipe(F,10.9,H1);pipe(F,31.1,H1);F.box(whiteM,18.6,3.9,.2,.9,.6,.32);
  // пожарная лестница на крышу
  for(const k of[-.25,.25])F.box(darkM,7+k,5.6,.3,.05,6.4,.05);for(let y=2.6;y<8.8;y+=.33)F.box(darkM,7,y,.3,.5,.035,.035)}
 {const F=fWi;yard(F,0,7.2,H2);plinth(F,0,7.2,true);for(const s of[2,5.2])rwin(F,s,5.1,1.2,2.1);rwin(F,2,1.5,1.2,2.1);
  // боковой вход под синим козырьком
  F.box(doorM,5.3,1.6,.14,1.3,2.5,.1);F.box(stepM,5.2,.14,.8,2.6,.28,1.5);F.box(blueM,5.2,3.2,.85,2.9,.14,1.8);for(const k of[-1.3,1.3])F.box(whiteM,5.2+k,1.6,1.6,.09,3.1,.09,0,cylG)}
 {const F=fWe;yard(F,0,11.6,H2);plinth(F,0,11.6,true);for(const s of[2.6,5.8,9]){rwin(F,s,1.5,1.0,2.1);rwin(F,s,5.1,1.0,2.1)}for(const s of[.3,11.3])pil(F,s,H2+.4,.55)}
 {const F=fEy;yard(F,0,17.15,H1);plinth(F,0,17.15,true);for(const s of[3,7.2,11.4,15])awin(F,s);pipe(F,.6,H1)}
 {yard(fAw,0,12.6,HA);plinth(fAw,0,12.6,true);rwin(fAw,4,1.5,1.8,1.7,false);fAw.box(doorM,9.5,1.25,.12,1.1,2.3,.1);yard(fAn,0,6.95,HA);plinth(fAn,0,6.95,true);rwin(fAn,3.4,1.5,2.2,1.7,false)}
 /* главный вход со двора: крыльцо, двустворчатая дверь, тёмный арочный козырёк */
 {const F=fNy,s=14.9;F.box(creamM,s,1.9,.05,3.6,3.8,.1);
  F.box(doorM,s,1.82,.13,1.9,2.75,.1);F.box(darkM,s,1.82,.19,.04,2.75,.02);for(const k of[-1,1]){F.box(glassM,s+k*.47,2.3,.19,.55,1.2,.02);F.box(whiteM,s+k*.12,1.7,.21,.05,.5,.05)}F.box(warmG,s,3.45,.13,1.9,.42,.05);
  F.box(stepM,s,(low+.45)/2,1.05,3.8,.45-low,2.0);for(let i=0;i<2;i++)F.box(stepM,s,(low+.3-i*.15)/2,2.2+i*.32,3.8,.3-i*.15-low,.32);
  for(const k of[-1,1]){F.box(darkM,s+k*1.8,1.95,1.85,.1,3.0,.1,0,cylG);F.box(darkM,s+k*1.82,1.35,1.0,.06,.06,1.9);for(const d of[.35,1.0,1.65])F.box(darkM,s+k*1.82,.9,d,.05,.9,.05)}
  const cg=new THREE.CylinderGeometry(2.05,2.05,2.2,24,1,true,-Math.PI/2,Math.PI);cg.rotateX(-Math.PI/2);cg.scale(1,.42,1);const cm=M('#3a3032',{roughness:.45,metalness:.5,side:THREE.DoubleSide});
  const[x,z]=F.at(s,1.15);add(cg,cm,x,3.55,z,F.ry);const tg=new THREE.TorusGeometry(2.05,.06,6,24,Math.PI);tg.scale(1,.42,1);const[x2,z2]=F.at(s,2.25);add(tg,whiteM,x2,3.55,z2,F.ry);F.box(lampM,s,4.0,1.4,.45,.1,.45);
  // вывеска, памятная доска Наурузову К. А.
  const plate=(F,s,y,off,w,h,bg,lines,fs)=>{const t=canvasTex(g=>{const W=Math.round(w*256),Hh=Math.round(h*256);g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.strokeStyle='#d9c27a';g.lineWidth=8;g.strokeRect(10,10,W-20,Hh-20);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';lines.forEach((l,i)=>{g.font=`700 ${fs[i]}px "Golos Text",Arial,sans-serif`;g.fillText(l,W/2,Hh*(i+1)/(lines.length+1),W-40)})},Math.round(w*256),Math.round(h*256),true,false);
   const[x,z]=F.at(s,off);add(new THREE.PlaneGeometry(w,h),M('#ffffff',{map:t,roughness:.4}),x,y,z,F.ry,false)};
  plate(F,s+3.0,2.35,.2,1.5,1.0,'#7a1f24',['МБОУ СОШ № 9','имени Е. Я. Савицкого','г. Белореченска'],[46,30,30]);
  plate(F,s-2.6,1.9,.2,.85,.55,'#17181a',['НАУРУЗОВ','Казбек Амырович'],[34,22]);
  plate(F,s,4.62,1.2+1.12,2.7,.42,'#1f3f7d',['ШКОЛА № 9'],[62]);
  plate(fN,48.3,4.5,.2,6.2,.6,'#7a1f24',['СРЕДНЯЯ ШКОЛА № 9 им. Е. Я. САВИЦКОГО'],[64]);
  plate(fN,1.5,3.6,.2,.95,.42,'#1f4f9e',['ул. Ленина, 119'],[30]);
  // флагштоки с флагами России и Кубани
  const flag=(s,cols,hh)=>{F.box(whiteM,s,3.6,5,.08,7.2,.08,0,cylG);let y=7.1;cols.forEach((c,i)=>{F.box(M(c,{roughness:.8}),s+.68,y-hh[i]/2,5,1.3,hh[i],.03);y-=hh[i]})};
  F.box(stepM,20.6,.08,5,2.6,.22,.9);flag(19.9,['#f2f2f2','#2250a8','#c92a2a'],[.28,.28,.28]);flag(21.6,['#7d2a8c','#2250a8','#2f8a45'],[.22,.44,.22])}
 for(const[geo,a]of bins)for(const[mat,l]of a){const im=new THREE.InstancedMesh(geo,mat,l.length);l.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=geo!==archG;im.receiveShadow=true;G.add(im)}

  
 const flat=(P,off,mat,uvS)=>{const b=mkB();drapedPoly(P,off,3,uvS,b);const me=new THREE.Mesh(geoFrom(b.p,b.u),mat);me.receiveShadow=true;scene.add(me)};
 const conc=roadMat('#a7a298',asphaltTex,1,.95,.5),concD=roadMat('#8d8a84',asphaltTex,1,.95,.5),lawnM=roadMat('#647a44',grassTex,1,1,.3),tileM=roadMat('#9b958a',tileTex,1,.9,.6),asfM=roadMat('#5c5e61',asphaltTex,1,.92,1);
 flat([[-169,44],[-164,40],[-154.4,33.5],[-158.6,27.6],[-132.7,9.4],[-122.8,23.4],[-128.5,27.4],[-121.3,37.7],[-122.2,45],[-125.4,62],[-150,73.6],[-170.3,84.6],[-188.5,62]],.11,conc,7);
 flat([[-163,45],[-148,35],[-135,54],[-150,64]],.135,concD,9);
 flat([[-182.3,34],[-176.5,28],[-170,37],[-169,43.6],[-188,61],[-195.5,46.5]],.1,lawnM,5);
 flat([[-184,24.5],[-176.6,23.6],[-166.5,42],[-170.5,44.5]],.145,tileM,2); // дорожка от калитки с Чапаева во двор
 flat([[-122.6,45],[-106,38],[-104.5,43],[-123.3,51]],.12,tileM,2);        // подъезд от Ленина к воротам
 const R=(u0,u1,d0,d1)=>[schW(u0,d0),schW(u1,d0),schW(u1,d1),schW(u0,d1)];
 flat(R(-1,60.8,-3,0),.13,tileM,2);
 flat([schW(60.6,0),schW(62.4,0),schW(62.4,43),schW(60.6,43)],.12,tileM,2);
 // клёны у фасада с белёными стволами и в садике у южного торца
 const wt=[];
 // sc2: клёны — ряд в газоне перед фасадом по Чапаева, ряд между тротуаром и стоянкой на Ленина, крупные на углу, два у южной границы
 for(const[u,d,sc]of[[1.5,-7.5,1.05],[9,-8.2,1.2],[14.5,-6.8,1.1],[19.5,-8.4,1.25],[24.3,-7.6,1.3],[27.6,-9,1.15],[30.2,-6.6,1.25],[33,-8.6,1.2],[40.6,-8,1.3],[44.2,-7,1.15],
   [63.5,4.2,1.1],[63.5,8.4,1],[63.5,12.7,1.15],[63.5,16.9,1.05],[63.5,21.2,1.2],[63.5,24.9,1.1],[63.5,29.2,1.2],[63.5,33.6,1.1],[63.5,38,1.15],[63.5,42,1],
   [62,-5.5,1.4],[60,-9.5,1.15]]){const[x,z]=schW(u,d);schTrees.push([x,z,sc,u*3+d,Math.abs(u*2+d|0)%4]);wt.push([x,z])}
 for(const[x,z]of[[-141,74],[-135.5,72]]){schTrees.push([x,z,.9,x,1]);wt.push([x,z])}
 for(const[x,z,v]of[[-109,47,1],[-100,40,2],[-114,57,3],[-189,52,0],[-182,60,2]]){schTrees.push([x,z,.8,x,v]);wt.push([x,z])}
 // побелку стволов (и этих клёнов тоже) делает общий блок flora
  
 for(const[x,z]of[[-134,54],[-156,69],[-169,79.5]]){const y=H(x,z);const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,6,8),darkM);p.position.set(x,y+3,z);p.castShadow=true;LM.add(p);const l=new THREE.Mesh(new THREE.BoxGeometry(.55,.16,.3),lampM);l.position.set(x,y+6,z);LM.add(l)}

 /* --- забор: тёмные вертикальные прутья на тонких столбах, откатные ворота и калитки; секции инстансами --- */
 {const merge=list=>{const p=[],n=[];for(const[w,h,d,x,y]of list){const g=new THREE.BoxGeometry(w,h,d).toNonIndexed();g.translate(x,y,0);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g};
  const bars=(n,y0,y1)=>{const l=[];for(let i=0;i<n;i++)l.push([.028,y1-y0,.028,-.5+(i+.5)/n,(y0+y1)/2]);return l};
  const secG=merge([...bars(17,.14,1.95),[1,.05,.045,0,.32],[1,.05,.045,0,1.72]]),gateG=merge([...bars(30,.2,2.05),[1,.09,.07,0,.24],[1,.06,.06,0,1.1],[1,.09,.07,0,2.05],[.018,1.9,.07,-.491,1.14],[.018,1.9,.07,.491,1.14]]),wickG=merge([...bars(8,.2,2.0),[1,.07,.06,0,.22],[1,.07,.06,0,2.0],[.07,1.85,.06,-.465,1.11],[.07,1.85,.06,.465,1.11]]);
  const fm=M('#2e2a2a',{roughness:.45,metalness:.6});const S={sec:[],gate:[],wick:[]},posts=[];const q=new THREE.Object3D();q.rotation.order='YXZ';
  const piece=(kind,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ya=H(...a),yb=H(...b);q.position.set((a[0]+b[0])/2,(ya+yb)/2,(a[1]+b[1])/2);q.rotation.set(0,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),Math.atan2(yb-ya,L));q.scale.set(L,1,1);q.updateMatrix();S[kind].push(q.matrix.clone())};
  const post=(p,big)=>posts.push([p,big]);
  const run=(P,kind='sec')=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=kind==='sec'?Math.max(1,Math.round(L/2.5)):1;for(let k=0;k<n;k++){const p=[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)],r=[lerp(a[0],b[0],(k+1)/n),lerp(a[1],b[1],(k+1)/n)];piece(kind,p,r);post(p,kind!=='sec');post(r,kind!=='sec')}}};
  // участок с воротами: секции, калитка, откатные ворота, секции
  const gated=(a,b,s0,wk=1.1,gw=4.6)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),at=s=>[lerp(a[0],b[0],s/L),lerp(a[1],b[1],s/L)];run([a,at(s0)]);run([at(s0),at(s0+wk)],'wick');run([at(s0+wk),at(s0+wk+gw)],'gate');if(L-(s0+wk+gw)>.3)run([at(s0+wk+gw),b])};
  gated([-185.9,27.6],[-175.9,23.7],2.6);                       // со стороны Чапаева, между синим домом и школой
  run([[-182.4,32.9],[-196.6,45.8],[-171,86],[-150,74.6],[-124.8,63.7]]); // запад и юг, вдоль границы участка
  gated([-121.5,38.1],[-124.8,63.7],3.2,1.2,5);                 // со стороны Ленина, у южного торца
  for(const k in S){if(!S[k].length)continue;const g={sec:secG,gate:gateG,wick:wickG}[k];const im=new THREE.InstancedMesh(g,fm,S[k].length);S[k].forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=im.receiveShadow=true;scene.add(im)}
  const uniq=[];for(const[p,big]of posts){const e=uniq.find(u=>Math.hypot(u[0][0]-p[0],u[0][1]-p[1])<.2);if(e)e[1]||=big;else uniq.push([p,big])}
  const pm=new THREE.InstancedMesh(boxG,fm,uniq.length),cm=new THREE.InstancedMesh(boxG,fm,uniq.length);q.rotation.set(0,0,0);uniq.forEach(([p,big],i)=>{const y=H(...p),t=big?.16:.09,h=big?2.3:2.1;q.position.set(p[0],y+h/2,p[1]);q.scale.set(t,h,t);q.updateMatrix();pm.setMatrixAt(i,q.matrix);q.position.y=y+h+.03;q.scale.set(t+.05,.06,t+.05);q.updateMatrix();cm.setMatrixAt(i,q.matrix)});pm.castShadow=true;scene.add(pm,cm)}
}

export {schTrees};
