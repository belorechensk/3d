// Мира, торговый ряд вдоль стадиона (DB 208) и обстановка напротив — по снимкам Mapillary 11.03.2018
// (324188122467662, 380325829884736, 741571093275177, 471863344046864, 460539881901692, 3918553958222848)
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {paverTex} from '../roads/street-plan.js';
import {roadMat} from '../roads/streets.js';
import {GM,M,glowM} from '../landmarks/common.js';
import {onBuilding} from '../core/occupancy.js';
import {trees} from '../vegetation/tree-places.js';

{const root=new THREE.Group();scene.add(root);
 // ось улицы Мира на участке; off > 0 — к западу (к торговому ряду)
 const AX=[[-37,-460],[-9,-392],[48,-266]];
 const road=(z,off=0)=>{const[a,b]=z<AX[1][1]?[AX[0],AX[1]]:[AX[1],AX[2]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],r=[-u[1],u[0]];
  return{x:a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+r[0]*off,z:z+r[1]*off,u,r}};
 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const bx=(g,w,h,d,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;return add(g,o)};
 const cyl=(g,r,h,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.15,h,8),m);o.position.set(x,y,z);return add(g,o)};
 const txt=(c,t,x,y,px,col,mw,st=800)=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`${st} ${px}px "Golos Text",Arial,sans-serif`;c.fillText(t,x,y,mw)};
 // плоская вывеска; лицом по +z группы, повёрнутой на ry
 const sign=(g,w,h,x,y,z,draw,ry=0,o={})=>{const mk=()=>canvasTex(draw,Math.round(w*96),Math.round(h*96),true,false);
  const m=M('#ffffff',Object.assign({map:mk(),emissive:0xffffff,emissiveMap:mk(),emissiveIntensity:0,roughness:.6},o));m.userData.k=.4;glowM.push(m);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;q.receiveShadow=true;g.add(q);return q};
 const board=(bg,fg,lines,k=.66)=>(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);lines.forEach((t,i)=>txt(c,t,w/2,h*(i+.55)/lines.length,h/lines.length*k,fg,w*.92))};

 const fascia=M('#93a89c',{roughness:.55,metalness:.25}),fasciaD=M('#5f6e68',{roughness:.6,metalness:.2}),brown=M('#8a4434',{roughness:.65}),
  cream=M('#d8d2b8',{roughness:.85}),wallB=M('#c9c2ae',{roughness:.9}),roof=M('#5b5e62',{roughness:.9}),frame=M('#2c3236',{roughness:.45,metalness:.5}),
  steel=M('#8d939a',{roughness:.4,metalness:.6}),pole=M('#55595e',{roughness:.6,metalness:.4}),conc=M('#9c988f',{roughness:.95}),wood=M('#5e4a38',{roughness:.95}),
  white=M('#e8e8e4',{roughness:.6}),dark=M('#24282b',{roughness:.7});

 /* ---------- ряд павильонов: локальный x — от южного конца на север, z — наружу к улице ---------- */
 const A=[35.7,-272.7],B=[-16,-383.2],LEN=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/LEN,(B[1]-A[1])/LEN],n=[-u[1],u[0]];
 const W=(x,z)=>[A[0]+u[0]*x+n[0]*z,A[1]+u[1]*x+n[1]*z];
 const ys=[0,.25,.5,.75,1].map(t=>H(...W(t*LEN,0))),y0=Math.min(...ys)+.2;
 const row=new THREE.Group();row.position.set(A[0],0,A[1]);row.rotation.y=Math.atan2(n[0],n[1]);root.add(row);
 const gy=x=>H(...W(x,0))+.2;
 let seed=5081;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 // остекление: тёмные витрины в рамах, между ними кремовые простенки, местами плакаты
 const glazing=(x0,x1,{posters=0,piers=6,dim='#2b3940'}={})=>{const L=x1-x0,y=gy((x0+x1)/2),h=3.05;
  const draw=lit=>(c,w,hh)=>{seed=Math.round(x0*97)+11;c.fillStyle=lit?'#000':dim;c.fillRect(0,0,w,hh);const m=w/L,k=Math.max(1,Math.round(L/1.5)),st=w/k;
   for(let i=0;i<k;i++){const x=i*st,q=rnd();
    if(lit){if(q<.4){c.fillStyle='#b98e55';c.fillRect(x+6,hh*.08,st-12,hh*.8)}continue}
    c.fillStyle=['#33444d','#2a363d','#40525b','#25312f'][rnd()*4|0];c.fillRect(x+4,6,st-8,hh-12);c.fillStyle='rgba(190,215,225,.16)';c.fillRect(x+4,6,st-8,hh*.22);
    if(rnd()<posters){c.fillStyle=['#c9362c','#2f6fb3','#e0b53c','#3c8a52','#e9e6dc'][rnd()*5|0];c.fillRect(x+st*.18,hh*(.12+rnd()*.3),st*.64,hh*(.2+rnd()*.25))}
    c.fillStyle='#14181b';c.fillRect(x-3,0,7,hh);c.fillRect(x,hh*.24,st,5)}
   if(!lit){c.fillStyle='#6f6c66';c.fillRect(0,hh-.18*m,w,.18*m);for(let x=0;x<=w+1;x+=w/Math.max(1,Math.round(L/piers))){c.fillStyle='#d8d2b8';c.fillRect(x-.3*m,0,.6*m,hh)}}};
  const mk=lit=>canvasTex(draw(lit),Math.min(2048,Math.round(L*64)),192,true,false);
  const mat=M('#ffffff',{map:mk(false),emissive:0xffffff,emissiveMap:mk(true),emissiveIntensity:0,roughness:.3,metalness:.2});mat.userData.k=.5;glowM.push(mat);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(L,h),mat);q.position.set((x0+x1)/2,y+h/2,.03);q.receiveShadow=true;row.add(q)};
 // секция: цоколь под стеной, сама стена, фриз-козырёк и крыша
 const section=(x0,x1,top,fm,over=.35)=>{const L=x1-x0,cx=(x0+x1)/2,y=gy(cx),D=8.4;
  bx(row,L,top+1,D-.02,wallB,cx,y+(top-1)/2,-D/2-.01);
  bx(row,L,top-3.05,over,fm,cx,y+(3.05+top)/2,over/2);bx(row,L,.1,D+over,roof,cx,y+top+.04,(over-D)/2);
  for(let x=x0+1.2;x<x1-.3;x+=1.2)bx(row,.03,top-3.1,.02,fasciaD,x,y+(3.05+top)/2,over+.012)};
 const onF=(x,y,w,h,draw,z=.39)=>sign(row,w,h,x,gy(x)+y,z,draw);

 // 1. «Фейерверки», конец ряда x 0–16 — blocks/photo-fit/p324188122467662.js
 // 2. длинный стеклянный фасад x 16–52 — blocks/photo-fit/p380325829884736.js
 // 3. блок повыше с тёмной вывеской (буквы на снимке не читаются целиком)
 section(52,66,5.5,fascia,.5);glazing(52,66,{piers:7});
 bx(row,4.6,.8,.08,dark,59,gy(59)+4.6,.54);
 // 4. остановка: широкий козырёк на колоннах, ступени, «ОБОИ» (741571093275177)
 section(66,92,4.5,fascia);glazing(66,92,{posters:.2,piers:8,dim:'#2d4536'});
 {const y=gy(79);bx(row,26,.75,1.5,fascia,79,y+3.85,1.0);bx(row,26,.08,1.55,roof,79,y+4.26,1.02);
  }// колонны, ступени, лавки и «ОБОИ» — blocks/photo-fit/p741571093275177.js
 // 5. «ЗООМИР» (471863344046864)
 section(92,105,4.45,brown);glazing(92,105,{posters:.45,piers:4.3});
 onF(98.5,3.85,4.2,.72,board('#8a4434','#f4efe2',['ЗООМИР'],.8));
 // 6. «Аптека Радуга» на северном конце ряда и торец «АПТЕКА» — blocks/photo-fit/p471863344046864.js

 /* ---------- покрытие между проезжей частью и фасадами: на снимках газона здесь нет ---------- */
 {// полоса от края асфальта до линии фасадов a—b на участке z0..z1
  const apron=(a,b,z0,z1,N)=>{const inner=[],outer=[];for(let i=0;i<=N;i++){const z=z0+i*(z1-z0)/N,p=road(z,6.75),x=a[0]+(b[0]-a[0])*(p.z-a[1])/(b[1]-a[1]);outer.push([p.x,p.z]);inner.push([x+.02,p.z])}
   const T=mkB();for(let i=0;i<N;i++)drapedPoly([outer[i],outer[i+1],inner[i+1],inner[i]],.228,2,2,T);
   const me=new THREE.Mesh(geoFrom(T.p,T.u),roadMat('#8f8d88',paverTex,1,.92,.6));me.receiveShadow=true;scene.add(me);
   for(let i=0;i<N;i++){const p=outer[i],q=outer[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;bx(root,.14,.3,L+.05,conc,x,H(x,z)+.1,z,Math.atan2(q[0]-p[0],q[1]-p[1]))}};
  apron(A,B,-274,-383,18);
  apron([-18,-389],[-43,-451],-383,-440,10)}// перед «Эльдорадо» (460539881901692)

 /* ---------- у края проезжей части ---------- */
 // стойка: группа в точке (z, off), лицом (+z) навстречу едущим на юг
 const post=(z,off,face='n')=>{const p=road(z,off),g=new THREE.Group();g.position.set(p.x,H(p.x,p.z),p.z);g.rotation.y=face==='n'?Math.atan2(-p.u[0],-p.u[1]):Math.atan2(p.r[0],p.r[1]);root.add(g);return g};
 // фонарь с бегущей строкой и вертикальной вывеской (324188122467662)
 {const g=post(-278.9,6.65);cyl(g,.09,7.6,pole,0,3.8,0);bx(g,1.0,.08,.08,pole,-.45,7.55,0);bx(g,.55,.16,.3,dark,-1.05,7.5,0);
  bx(g,4.05,.66,.14,dark,2.05,5.42,0);sign(g,3.95,.6,2.05,5.42,.08,board('#101010','#ff3326',['ПОДПИСКОЙ'],.8));for(const h of[5.14,5.7])bx(g,4.2,.04,.04,steel,2.1,h,-.09);
  bx(g,.6,1.95,.1,white,-.4,2.48,.08);sign(g,.55,1.9,-.4,2.48,.14,(c,w,h)=>{c.fillStyle='#f2f2ee';c.fillRect(0,0,w,h);const s='ФЕЙЕРВЕРКИ';[...s].forEach((t,i)=>txt(c,t,w/2,(i+.55)*h*.083,h*.085,'#7a1a3a',w*.9,900));c.fillStyle='#b3171f';c.fillRect(w*.15,h*.905,w*.5,h*.03);c.beginPath();c.moveTo(w*.6,h*.87);c.lineTo(w*.93,h*.92);c.lineTo(w*.6,h*.97);c.fill()});
  bx(g,.68,.98,.08,white,.45,.74,.25);sign(g,.64,.94,.45,.74,.3,(c,w,h)=>{c.fillStyle='#f4f2ec';c.fillRect(0,0,w,h);txt(c,'ВСЕ',w*.25,h*.12,h*.15,'#b3171f',w*.4,900);txt(c,'для праздника!',w*.68,h*.13,h*.07,'#222',w*.55);c.fillStyle='#333';for(let i=0;i<4;i++)c.fillRect(w*.12,h*(.28+i*.1),w*.7,h*.035);c.fillStyle='#d9a62c';c.fillRect(w*.08,h*.68,w*.3,h*.16);c.fillStyle='#2f5fb0';c.fillRect(w*.55,h*.66,w*.34,h*.12);c.fillStyle='#b3171f';c.fillRect(w*.1,h*.86,w*.82,h*.1)});for(const s of[-.3,.3])bx(g,.05,.5,.05,steel,.45+s,.25,.25)}
 // знак остановки автобуса
 {const g=post(-354,6.95);cyl(g,.045,3.4,dark,0,1.7,0);for(const k of[1,-1])sign(g,.7,.95,0,3.75,k*.02,(c,w,h)=>{c.fillStyle='#1c5fb8';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(w*.1,h*.18,w*.8,h*.64);c.fillStyle='#161616';c.fillRect(w*.18,h*.36,w*.64,h*.22);c.fillStyle='#fff';for(let i=0;i<3;i++)c.fillRect(w*(.22+i*.2),h*.39,w*.14,h*.08);for(const x of[.3,.7]){c.fillStyle='#161616';c.beginPath();c.arc(w*x,h*.6,w*.065,0,7);c.fill()}},k>0?0:Math.PI)}
 // «P» с табличкой
 {const g=post(-301,6.95);cyl(g,.045,2.9,steel,0,1.45,0);sign(g,.7,.7,0,3.2,.02,board('#1c5fb8','#ffffff',['P'],.8));
  sign(g,.7,.4,0,2.6,.02,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#111';c.fillRect(w*.2,h*.35,w*.6,h*.28);c.fillRect(w*.32,h*.18,w*.34,h*.2);for(const x of[.3,.7]){c.beginPath();c.arc(w*x,h*.68,h*.12,0,7);c.fill()}})}
 // круглый знак над «пешеходным переходом» у северного конца ряда (460539881901692, 471863344046864)
 {const g=post(-369,6.95);cyl(g,.045,3.2,steel,0,1.6,0);
  sign(g,.7,.7,0,3.65,.02,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d3252b';c.beginPath();c.arc(w/2,h/2,w/2-1,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(w/2,h/2,w*.36,0,7);c.fill()},0,{alphaTest:.5,side:THREE.DoubleSide});
  sign(g,.7,.7,0,2.9,.02,(c,w,h)=>{c.fillStyle='#1c5fb8';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.moveTo(w/2,h*.08);c.lineTo(w*.94,h*.88);c.lineTo(w*.06,h*.88);c.fill();txt(c,'🚶',w/2,h*.6,h*.42,'#111',w*.5)})}

 /* ---------- восточная сторона ---------- */
 // деревянные опоры и провода (380325829884736, 471863344046864)
 const wpole=(z,off)=>{const p=road(z,off),y=H(p.x,p.z),g=new THREE.Group();g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(p.u[0],p.u[1]);root.add(g);cyl(g,.11,8.6,wood,0,4.3,0);bx(g,1.2,.1,.1,wood,0,8.35,0);return[p.x,y+8.4,p.z]};
 const wire=(a,b,sag=.45)=>{const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t))}root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x1d1f21})))};
 const w1=wpole(-268,11.6),e1=wpole(-305,-15),e2=wpole(-359,-15.5),e3=wpole(-395,-15.5);
 wire(w1,e1);wire(e1,e2);wire(e2,e3);
 // рекламный щит и серый павильон-навес за тротуаром (380325829884736)
 {const g=post(-292,-15.5,'r');for(const s of[-.9,.9])cyl(g,.06,1,steel,s,.5,0);bx(g,2.3,2.1,.1,white,0,1.95,0);
  sign(g,2.15,1.95,0,1.95,.06,(c,w,h)=>{c.fillStyle='#ecebe4';c.fillRect(0,0,w,h);c.fillStyle='#2f7a46';c.fillRect(w*.06,h*.06,w*.88,h*.2);c.fillStyle='#c9362c';c.fillRect(w*.06,h*.32,w*.55,h*.14);for(let i=0;i<6;i++){c.fillStyle=['#8a8f93','#d0a23c','#4a6f8a'][i%3];c.fillRect(w*(.06+(i%3)*.31),h*(.52+(i/3|0)*.22),w*.27,h*.18)}})}
 {const g=post(-285,-17,'r');bx(g,4.2,.35,2.6,conc,0,2.75,0);for(const x of[-1.9,1.9])bx(g,.3,2.6,.3,conc,x,1.3,1);bx(g,4,2.6,.2,M('#7f8588'),0,1.3,-1.1)}
 // знак перехода на восточной стороне (471863344046864)
 {const g=post(-366,-10.7);cyl(g,.045,2.7,steel,0,1.35,0);sign(g,.7,.7,0,2.95,.02,(c,w,h)=>{c.fillStyle='#1c5fb8';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.moveTo(w/2,h*.08);c.lineTo(w*.94,h*.88);c.lineTo(w*.06,h*.88);c.fill();txt(c,'🚶',w/2,h*.6,h*.42,'#111',w*.5)},Math.PI)}
 // крупные деревья вдоль восточного тротуара (741571093275177, 324188122467662)
 for(const[z,off,sc]of[[-281,-12,1.25],[-290,-12.6,1.35],[-311,-12,1.3],[-319,-13,1.45],[-327,-12.2,1.3],[-335,-12.8,1.5],[-342,-12,1.4],[-350,-13,1.2]]){const p=road(z,off);if(!onBuilding(p.x,p.z))trees.push([p.x,p.z,sc,(z*-.73)%6.28,Math.abs(z|0)%4])}

 /* ---------- припаркованные машины (модели ставит блок машин по globalThis.carSpots, перёд в +z) ---------- */
 const cs=(globalThis.carSpots??=[]);
 // западная сторона: косая парковка носом к фасадам, по ходу на юг
 const slant=(z)=>{const p=road(z,4.75),a=.49,d=[p.u[0]*Math.cos(a)+p.r[0]*Math.sin(a),p.u[1]*Math.cos(a)+p.r[1]*Math.sin(a)];cs.push([p.x,p.z,Math.atan2(d[0],d[1])])};
 for(const z of[-291,-294.8,-306,-309.8,-313.6,-321,-364,-368,-375.5,-379.5])slant(z);// ряд павильонов
 for(const z of[-396,-400,-404,-412,-416,-423,-427,-435])slant(z);// перед «Эльдорадо»
 // восточная сторона: у бордюра вдоль дороги (741…) и наискось у домов (471…)
 for(const z of[-334,-341]){const p=road(z,-5.4);cs.push([p.x,p.z,Math.atan2(-p.u[0],-p.u[1])])}
 for(const z of[-375,-379,-386,-409]){const p=road(z,-4.75),a=.49,d=[-p.u[0]*Math.cos(a)-p.r[0]*Math.sin(a),-p.u[1]*Math.cos(a)-p.r[1]*Math.sin(a)];cs.push([p.x,p.z,Math.atan2(d[0],d[1])])}
}
