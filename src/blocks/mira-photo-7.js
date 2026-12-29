// Улица Мира, z ≈ -500…-850 (торговый комплекс «Белореченский», угол Первомайской, АЗС, северный перекрёсток):
// по снимкам Mapillary 469336637622458, 520539055626674, 220925209467322 и 1411788422531368, 2840480039503649,
// 153825520029544, 295672988839899, 2958883181026990, 745235259504138 (11.03.2018).
// Места и размеры сняты с кадров на глаз (±5 м). Южнее z -500 — mira-photo-5.js.
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {paverTex} from '../roads/street-plan.js';
import {asfGrain} from '../roads/asphalt.js';
import {roadMat} from '../roads/streets.js';
import {GM,M,blockFoot,glowM} from '../landmarks/common.js';
import {trees} from '../vegetation/tree-places.js';

{const root=new THREE.Group();scene.add(root);
 // ось Мира на участке (как в DR); off > 0 — к западу
 const AX=[[-219,-870],[-190,-804],[-156,-729],[-124,-658],[-101,-608],[-79,-560],[-65,-529],[-51,-493]];
 const road=(z,off=0)=>{let i=0;while(i<AX.length-2&&z>AX[i+1][1])i++;const a=AX[i],b=AX[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],r=[-u[1],u[0]];
  return{x:a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+r[0]*off,z:z+r[1]*off,u,r}};
 const P=(z,off)=>{const p=road(z,off);return[p.x,p.z]};
 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const bx=(g,w,h,d,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;return add(g,o)};
 const cyl=(g,r,h,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.15,h,8),m);o.position.set(x,y,z);return add(g,o)};
 const txt=(c,t,x,y,px,col,mw,st=800)=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`${st} ${px}px "Golos Text",Arial,sans-serif`;c.fillText(t,x,y,mw)};
 const sign=(g,w,h,x,y,z,draw,ry=0,o={})=>{const mk=()=>canvasTex(draw,Math.min(1024,Math.round(w*80)),Math.max(32,Math.round(h*80)),true,false);
  const t=mk(),m=M('#ffffff',Object.assign({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.6},o));m.userData.k=.3;glowM.push(m);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;q.receiveShadow=true;g.add(q);return q};
 const board=(bg,fg,lines,k=.66)=>(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);lines.forEach((t,i)=>txt(c,t,w/2,h*(i+.55)/lines.length,h/lines.length*k,fg,w*.92))};
 const steel=M('#8d939a',{roughness:.4,metalness:.6}),conc=M('#9c988f',{roughness:.95}),wood=M('#5e4a38',{roughness:.95}),white=M('#e8e8e4',{roughness:.6}),
  dark=M('#24282b',{roughness:.7}),roof=M('#5b5e62',{roughness:.9}),blue=M('#1f4f9e',{roughness:.55,metalness:.25}),red=M('#a82a26',{roughness:.6});
 const mat={};const C=c=>mat[c]??=M(c,{roughness:.85});

 // здание лицом к Мира: фасад на расстоянии |off| от оси между z0 и z1. Возвращает группу: x — вправо по фасаду, z — к улице
 const house=(z0,z1,off,D,h,{wall='#cfcabb',top='#2a5a9c',shop=true,signs=[],win=0}={})=>{
  const a=P(z0,off),b=P(z1,off),L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=road((z0+z1)/2).r,s=off>0?-1:1,n=[r[0]*s,r[1]*s];
  const cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,y=Math.min(H(...a),H(...b),H(cx,cz))+.18;
  const g=new THREE.Group();g.position.set(cx,y,cz);g.rotation.y=Math.atan2((b[1]-a[1])*s,-(b[0]-a[0])*s);root.add(g);
  bx(g,L,h+.6,D,C(wall),0,(h-.6)/2,-D/2-.02);bx(g,L+.2,.12,D+.3,roof,0,h+.06,-D/2);
  const fh=shop?.85:.3,fm=C(top);bx(g,L+.1,fh,.45,fm,0,h-fh/2+.05,.12);
  const W=Math.min(2048,Math.round(L*56)),Ht=256;
  const t=canvasTex((c,w,hh)=>{c.fillStyle=wall;c.fillRect(0,0,w,hh);const m=w/L,my=hh/(h-fh);
   if(shop){const k=Math.max(1,Math.round(L/1.9)),st=w/k;for(let i=0;i<k;i++){const x=i*st,door=i%4===1,top_=hh-2.45*my;
      c.fillStyle='#e9e8e2';c.fillRect(x+st*.08,top_,st*.84,hh-top_-(door?0:.45*my));c.fillStyle=['#33444d','#2a363d','#40525b'][i%3];c.fillRect(x+st*.13,top_+5,st*.74,hh-top_-(door?8:.45*my+10));
      c.fillStyle='rgba(190,215,225,.2)';c.fillRect(x+st*.13,top_+5,st*.74,(hh-top_)*.22);c.fillStyle='#e9e8e2';c.fillRect(x+st*.49,top_,3,hh-top_-(door?0:.45*my));
      if(i%3===0){c.fillStyle=['#c9362c','#2f6fb3','#e0b53c','#3c8a52'][i%4];c.fillRect(x+st*.2,top_+(hh-top_)*.3,st*.6,(hh-top_)*.3)}}}
   else for(let f=0;f<Math.max(1,win);f++)for(let x=1.1;x<L-1;x+=2.6){c.fillStyle='#e9e8e2';c.fillRect(x*m,hh-(f*3+2.3)*my,1.2*m,1.35*my);c.fillStyle='#34434c';c.fillRect(x*m+3,hh-(f*3+2.3)*my+3,1.2*m-6,1.35*my-6)}
   c.fillStyle='#77736c';c.fillRect(0,hh-.15*my,w,.15*my)},W,Ht,true,false);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(L,h-fh),M('#ffffff',{map:t,roughness:.6}));q.position.set(0,(h-fh)/2,.01);q.receiveShadow=true;g.add(q);
  for(const[x,w,sh,yy,draw,zz]of signs)sign(g,w,sh,x,yy,zz??.37,draw);
  for(let x=-L/2+2;x<L/2-1;x+=4){const c=[cx+Math.cos(g.rotation.y)*x-n[0]*D/2,cz-Math.sin(g.rotation.y)*x-n[1]*D/2];blockFoot(c[0],c[1],Math.min(D/2,3),8)}
  return{g,L,y}};

 /* ---------- западная сторона ---------- */
 // ряд «Мясная лавка» — «Giros King» — «Мяс-Пром» и торговый комплекс «Белореченский» — blocks/photo-fit/p469336637622458.js (26.01.2021)
 // киоск «Изготовление ключей», жёлтый дом, ряды с синей и тёмной кровлей — blocks/photo-fit/p520539055626674.js (26.01.2021)
 // синий корпус и ряд щитов за ним (z −596…−648) — blocks/photo-fit/p220925209467322.js (26.01.2021)
 // белая ограда перед домом с зелёной крышей (сам дом — blocks/photo-fit/p295672988839899.js)
 const fence=(pts,h,m,step=.18)=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/step),ry=Math.atan2(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=(H(...a)+H(...b))/2+.18;
   for(const k of[.25,h-.1])bx(root,.05,.06,L,m,x,y+k,z,ry);for(let j=0;j<=n;j++){const px=a[0]+(b[0]-a[0])*j/n,pz=a[1]+(b[1]-a[1])*j/n;bx(root,j%12?.035:.09,h,j%12?.035:.09,m,px,H(px,pz)+.18+h/2,pz)}}};
 fence([P(-649,14),P(-663,14)],1.9,white);

 // АЗС «Химпромсервис», здание за навесом и стела — blocks/photo-fit/p295672988839899.js

 /* ---------- восточная сторона ---------- */
 // бирюзовый корпус с башенкой — blocks/photo-fit/p220925209467322.js (26.01.2021)
 // дальний белый корпус с витражом — blocks/photo-fit/p2840480039503649.js (прежнего серого трёхэтажного на этом снимке нет)
 // светлая бирюзовая стена и коричневый дом — blocks/photo-fit/p220925209467322.js (26.01.2021)
 // кремовый дом с тёмным парапетом — blocks/photo-fit/p295672988839899.js
 // рекламные щиты: белый у АЗС и розовый у перекрёстка
 const billboard=(z,off,draw)=>{const p=road(z,off),g=new THREE.Group();g.position.set(p.x,H(p.x,p.z),p.z);g.rotation.y=Math.atan2(-p.u[0],-p.u[1]);root.add(g);
  for(const x of[-1.8,1.8])cyl(g,.1,3,steel,x,1.5,0);bx(g,6.2,3.2,.18,dark,0,4.5,0);sign(g,6,3,0,4.5,.11,draw);sign(g,6,3,0,4.5,-.11,draw,Math.PI);blockFoot(p.x,p.z,.6,6)};
 billboard(-672,-13.4,(c,w,h)=>{c.fillStyle='#eef0ee';c.fillRect(0,0,w,h);txt(c,'ВОДОГРЕЙ',w*.7,h*.2,h*.13,'#1d4f9e',w*.5);c.fillStyle='#b9bcc0';c.fillRect(w*.42,h*.3,w*.16,h*.4);c.fillStyle='#c98a6a';for(const x of[.14,.27]){c.beginPath();c.arc(w*x,h*.4,h*.1,0,7);c.fill();c.fillRect(w*x-h*.1,h*.5,h*.2,h*.22)}txt(c,'+7 988 603-09-09',w*.66,h*.84,h*.12,'#1b1b1b',w*.6)});
 // розового щита на z −523 на снимке 26.01.2021 (469336637622458) уже нет

 /* ---------- угол Первомайской (469336637622458): асфальт, переход, островок, знаки, ограждение ---------- */
 const O=[-29,-551],U=[-.9,.436],N=[-.436,-.9];const Q=(t,o)=>[O[0]+U[0]*t+N[0]*o,O[1]+U[1]*t+N[1]*o];
 const lay=(pts,y,m,maxE=2.5)=>{const B=mkB();drapedPoly(pts,y,maxE,3,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)};
 const asf=roadMat('#4a4c4f',asfGrain,1,.92,1),paint=roadMat('#d9d9d4',paverTex,1,.8,.2),pav=roadMat('#8f8d88',paverTex,1,.92,.6),yard=roadMat('#605f5d',asfGrain,1,.94,.8);
 lay([Q(-8,-6),Q(33,-6),Q(33,6),Q(-8,6)],.2,asf);
 for(let o=-5;o<=5;o+=1.4)lay([Q(12,o),Q(15.5,o),Q(15.5,o+.7),Q(12,o+.7)],.225,paint,1);
 lay([Q(-8,6),Q(31,6),Q(31,9),Q(-8,9)],.24,pav);
 fence([Q(-6,6.5),Q(9,6.5)],1.05,steel,.25);
 const ring=(c,r,n=18)=>Array.from({length:n},(_,i)=>[c[0]+Math.cos(i/n*6.2832)*r,c[1]+Math.sin(i/n*6.2832)*r]);
 const isle=Q(27,-12);lay(ring(isle,6.4),.23,asf,1.5);lay(ring(isle,5.6),.3,C('#5d6b3c'),1.5);
 {const R=ring(isle,5.7,30);R.forEach((a,i)=>{const b=R[(i+1)%30];bx(root,.18,.28,Math.hypot(b[0]-a[0],b[1]-a[1])+.03,conc,(a[0]+b[0])/2,H(...a)+.24,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1]))})}
 for(const[dx,dz]of[[2.5,1],[-1,-3],[-3,2]]){const s=add(root,new THREE.Mesh(new THREE.IcosahedronGeometry(.75,1),C('#3f4a2c')));s.position.set(isle[0]+dx,H(isle[0]+dx,isle[1]+dz)+.75,isle[1]+dz);s.scale.y=.75}
 // знаки: лицом к едущим по Первомайской на запад
 const face=Math.atan2(-U[0],-U[1]);
 const post=(x,z,h,ry=face)=>{const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;root.add(g);cyl(g,.05,h,steel,0,h/2,0);return g};
 const round=(g,y,col,draw,x=0)=>sign(g,.7,.7,x,y,.07,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle=col;c.beginPath();c.arc(w/2,h/2,w/2-1,0,7);c.fill();draw(c,w,h)},0,{alphaTest:.5,side:THREE.DoubleSide});
 const noEntry=(c,w,h)=>{c.fillStyle='#fff';c.fillRect(w*.18,h*.42,w*.64,h*.16)};
 const arrow=(c,w,h)=>txt(c,'➘',w/2,h*.52,h*.8,'#fff',w*.8);
 const yieldS=(g,y)=>sign(g,.85,.75,0,y,.07,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#c8232a';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w/2,h);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(w*.17,h*.1);c.lineTo(w*.83,h*.1);c.lineTo(w/2,h*.76);c.fill()},0,{alphaTest:.5,side:THREE.DoubleSide});
 const cross=(c,w,h)=>{c.fillStyle='#d7e03a';c.fillRect(0,0,w,h);c.fillStyle='#1c5fb8';c.fillRect(w*.09,h*.09,w*.82,h*.82);c.fillStyle='#fff';c.beginPath();c.moveTo(w/2,h*.14);c.lineTo(w*.86,h*.82);c.lineTo(w*.14,h*.82);c.fill();txt(c,'🚶',w/2,h*.6,h*.36,'#111',w*.4)};
 {const g=post(...Q(11,6.2),4.6);yieldS(g,4.5);sign(g,.9,.9,0,3.5,.08,cross);sign(g,.9,.35,0,2.8,.08,board('#ffffff','#111111',['СТОП'],.85));
  bx(g,.34,.95,.24,dark,-.75,3.6,0);for(const[i,c]of[[0,'#ff2b20'],[1,'#3a3320'],[2,'#1e3a24']]){const l=new THREE.Mesh(new THREE.CircleGeometry(.11,14),GM(c,c,i?0:1.5));l.position.set(-.75,3.9-i*.3,.13);g.add(l)}
  sign(g,2.2,.9,1.3,2.45,0,board('#f4f2ec','#111111',['СТАДИОН «ХИМИК» →','АВТОСТАНЦИЯ →'],.55))}
 {const g=post(isle[0]+4,isle[1]+2,3.4);round(g,3.3,'#d3252b',noEntry,-.4);round(g,3.3,'#1c5fb8',arrow,.45)}
 {const g=post(isle[0]+4.4,isle[1]+.5,1.2);sign(g,.5,1.9,0,1.55,.06,(c,w,h)=>{c.fillStyle='#f2f0ea';c.fillRect(0,0,w,h);c.strokeStyle='#c8232a';c.lineWidth=w*.3;for(let y=0;y<h+w;y+=w*.8){c.beginPath();c.moveTo(0,y);c.lineTo(w,y-w*.6);c.stroke()}},0,{side:THREE.DoubleSide})}
 {const g=post(...Q(34,-6.6),3);yieldS(g,3.1)}

 /* ---------- переходы через Мира и знаки на них (520539055626674, 745235259504138) ---------- */
 const zebra=z=>{for(let o=-6;o<=5.4;o+=1.3)lay([P(z-2,o),P(z+2,o),P(z+2,o+.65),P(z-2,o+.65)],.16,paint,1)};
 zebra(-546);zebra(-832);
 for(const[z,off,n]of[[-543,7.3,1],[-549,-7.3,0],[-835,7.6,1],[-829,-7.6,0]]){const p=road(z,off),g=post(p.x,p.z,3,Math.atan2(p.u[0],p.u[1])+(n?0:Math.PI));sign(g,.75,.75,0,3.2,.06,cross,0,{side:THREE.DoubleSide})}
 // знаки на островке АЗС: «остановка запрещена», «объезд», белый щит со стрелкой
 {const p=road(-686,8.2),g=post(p.x,p.z,3.6,Math.atan2(-p.u[0],-p.u[1]));round(g,3.6,'#c8232a',(c,w,h)=>{c.fillStyle='#1c5fb8';c.beginPath();c.arc(w/2,h/2,w*.38,0,7);c.fill();c.strokeStyle='#c8232a';c.lineWidth=w*.09;c.beginPath();c.moveTo(w*.2,h*.2);c.lineTo(w*.8,h*.8);c.moveTo(w*.8,h*.2);c.lineTo(w*.2,h*.8);c.stroke()});
  const q=road(-689,7.6),k=post(q.x,q.z,.4,g.rotation.y);sign(k,.8,1.4,0,1,.06,(c,w,h)=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,w,h);txt(c,'❯',w/2,h/2,h*.6,'#1c3f9e',w)},0,{side:THREE.DoubleSide})}
 // светофорные Г-образные опоры северного перекрёстка
 for(const s of[1,-1]){const p=road(-818,8.4*s),g=new THREE.Group();g.position.set(p.x,H(p.x,p.z),p.z);g.rotation.y=Math.atan2(p.r[0]*-s,p.r[1]*-s);root.add(g);// +z — к оси
  cyl(g,.13,7,steel,0,3.5,0);bx(g,.1,.1,4.2,steel,0,5.6,2.1);bx(g,.07,.07,4.2,steel,0,4.6,2.1);
  for(const d of[2,3.6]){const h=add(g,new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.14,18),dark));h.position.set(0,5.1,d);h.rotation.z=Math.PI/2}}

 /* ---------- покрытия у фасадов, карманы, бордюры ---------- */
 const strip=(z0,z1,o0,o1,y,m)=>{const n=Math.ceil(Math.abs(z1-z0)/8);for(let i=0;i<n;i++){const a=z0+(z1-z0)*i/n,b=z0+(z1-z0)*(i+1)/n;lay([P(a,o0),P(b,o0),P(b,o1),P(a,o1)],y,m)}};
 const curb=(z0,z1,off,striped)=>{const n=Math.ceil(Math.abs(z1-z0)/2);for(let i=0;i<n;i++){const a=P(z0+(z1-z0)*i/n,off),b=P(z0+(z1-z0)*(i+1)/n,off);bx(root,.18,.3,Math.hypot(b[0]-a[0],b[1]-a[1])+.03,striped?(i%2?white:blue):conc,(a[0]+b[0])/2,H(...a)+.2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1]))}};
 strip(-509,-541,6.6,14.6,.232,pav);strip(-551,-562,6.6,15.2,.232,pav);strip(-541,-551,6.6,15.2,.234,pav);
 curb(-509,-542,6.7);curb(-550,-562,6.7);
 strip(-562,-648,6.5,15.2,.228,yard);strip(-648,-664,6.5,15,.226,pav);
 strip(-664,-694,6.5,32,.23,yard);
 strip(-590,-668,-6.5,-14,.226,pav);curb(-606,-640,-6.7);
 // островки с сине-белыми бордюрами у АЗС
 for(const[z0,z1,o0,o1]of[[-668,-689,7.6,12],[-649,-662,7.4,11]]){strip(z0,z1,o0,o1,.34,C('#5d6b3c'));curb(z0,z1,o0,true);curb(z0,z1,o1,true)
  for(const z of[z0,z1]){const a=P(z,o0),b=P(z,o1);bx(root,.18,.3,Math.hypot(b[0]-a[0],b[1]-a[1]),blue,(a[0]+b[0])/2,H(...a)+.2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1]))}}
 {const p=road(-656,9.6),g=post(p.x,p.z,1);bx(g,.4,.6,.4,blue,0,1,0)}
 // северные карманы и стоянка у магазина на перекрёстке
 strip(-700,-762,8.6,16,.215,yard);curb(-700,-762,16.2);curb(-712,-750,8.6);
 strip(-772,-828,8.5,34,.21,yard);
 // белая бетонная ограда вдоль кармана (2958883181026990)
 for(let z=-700;z>-762;z-=3.2){const a=P(z,21),b=P(z-3.2,21),ry=Math.atan2(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,zz=(a[1]+b[1])/2,y=H(x,zz);bx(root,.14,2.2,3.15,C('#cfcdc4'),x,y+1.1,zz,ry);bx(root,.24,2.35,.22,conc,a[0],H(...a)+1.17,a[1],ry);if(Math.round(z)%2===0)blockFoot(x,zz,1.4,6)}
 // синий забор за восточными деревьями
 for(let z=-702;z>-796;z-=4){const a=P(z,-17),b=P(z-4,-17),x=(a[0]+b[0])/2,zz=(a[1]+b[1])/2;bx(root,.1,1.8,4.05,C('#3d6a94'),x,H(x,zz)+.9,zz,Math.atan2(b[0]-a[0],b[1]-a[1]))}
 // магазин у северного перекрёстка (контур DB 457) — blocks/photo-fit/p745235259504138.js

 /* ---------- столбы и провода ---------- */
 const wpole=(z,off,brace)=>{const p=road(z,off),y=H(p.x,p.z),g=new THREE.Group();g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(p.u[0],p.u[1]);root.add(g);cyl(g,.13,9,wood,0,4.5,0);bx(g,1.4,.1,.1,wood,0,8.75,0);
  if(brace){const s=cyl(g,.11,8.6,wood,.0,4.1,1.3);s.rotation.x=-.3}return[p.x,y+8.8,p.z]};
 const wire=(a,b,sag=.4)=>{const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t))}root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x1d1f21})))};
 const w=[[-510,11],[-564,10.5],[-605,10],[-646,10.2],[-682,8.8],[-730,-10],[-770,-10]].map(([z,o])=>wpole(z,o,z===-682));
 for(let i=1;i<w.length;i++){wire(w[i-1],w[i]);wire([w[i-1][0],w[i-1][1]-.45,w[i-1][2]],[w[i][0],w[i][1]-.45,w[i][2]])}
 const e=[[-537,-9],[-603,-9],[-660,-9.5]].map(([z,o])=>wpole(z,o));wire(e[0],e[1]);wire(e[1],e[2]);wire(e[2],w[4]);wire(e[0],w[1]);

 /* ---------- деревья ---------- */
 const tree=(z,off,sc)=>{const p=road(z,off);trees.push([p.x,p.z,sc,Math.abs(z*.73+off)%6.28,Math.abs(Math.round(z+off))%4])};
 // аллеи северной части: восточная сплошная, западная — между проезжей частью и карманом
 for(let z=-696,i=0;z>-800;z-=6.5,i++){tree(z,-10.6-(i%2)*1.1,1.3+(i%3)*.12);if(i%2)tree(z-2,-14.5,1.15)}
 for(const[z,o,s]of[[-716,9.8,1.5],[-721,10.6,1.4],[-729,9.6,1.55],[-737,10.4,1.35],[-744,9.8,1.45],[-752,10.2,1.3],[-806,-11,1.4],[-823,-10,1.6],[-839,-12,1.35],[-846,-10,1.3],[-504,-12,1.5],[-515,-18,.7],[-655,-22,1.2],[-590,-22,1.2]])tree(z,o,s);

 /* ---------- припаркованные машины ---------- */
 const cs=(globalThis.carSpots??=[]);
 const slant=(z,off)=>{const p=road(z,off),a=.6*Math.sign(off),s=Math.sign(off),d=[s*p.u[0]*Math.cos(a)+Math.abs(Math.sin(a))*p.r[0]*s,s*p.u[1]*Math.cos(a)+Math.abs(Math.sin(a))*p.r[1]*s];cs.push([p.x,p.z,Math.atan2(d[0],d[1])])};
 for(const z of[-569,-573,-586,-590,-604,-618,-622,-626,-630,-637])slant(z,9.6);
 for(const z of[-610,-614,-633])slant(z,-9.6);
 for(const[z,o]of[[-708,12],[-731,12],[-757,12],[-794,13],[-797,13],[-800,13],[-809,13],[-812,13],[-815,22],[-803,22]]){const p=road(z,o);cs.push([p.x,p.z,Math.atan2(p.r[0],p.r[1])])}

 // штатные фонари не ставим внутрь построек и на Первомайской
 (globalThis.noLamp??=[]).push((x,z)=>{if(z>-500||z<-800)return false;const p=road(z),off=(x-p.x)*p.r[0]+(z-p.z)*p.r[1];return off<-6&&z>-556&&z<-522});
}
