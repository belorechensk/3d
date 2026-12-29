// Мира, z 57–160 (от остановки у Горпарка до Гоголя): по снимкам Mapillary 192295156069705, 135171435299191,
// 460265498404296 (11.03.2018). Заездной карман остановки — в roads/streets.js
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {paverTex} from '../roads/street-plan.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,M} from '../landmarks/common.js';

{const root=new THREE.Group();root.name='mira-photo-3';scene.add(root);
 // s — метры вдоль Мира на юг от точки (200.7, 75.7), d — от оси на запад (к Горпарку), минус — восток
 const P=(s,d)=>[200.7+.4303*s-.9027*d,75.7+.9027*s+.4303*d];
 // группа в точке (s,d): локальные z — к дороге, x — вдоль улицы (на юг для западной стороны)
 const at=(s,d,side=1,dy=0)=>{const[x,z]=P(s,d),g=new THREE.Group();g.position.set(x,H(x,z)+dy,z);g.rotation.y=Math.atan2(.9027*side,-.4303*side);root.add(g);return g};
 const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
 const box=(G,w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;G.add(b);return b};
 const cyl=(G,r,h,m,x,y,z,r1=r)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r,h,10),m);c.position.set(x,y,z);c.castShadow=true;G.add(c);return c};
 const panel=(G,w,h,draw,x,y,z,o={})=>{const t=canvasTex(draw,Math.min(512,Math.round(w*128)),Math.min(512,Math.round(h*128)),true,false);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat('#ffffff',Object.assign({map:t,roughness:.6},o)));p.position.set(x,y,z);G.add(p);return p};
 const text=(s,bg,fg)=>(g,W,Hh)=>{g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let k=Hh*.66;g.font=`800 ${k}px "Golos Text",sans-serif`;k*=Math.min(1,W*.92/g.measureText(s).width);g.font=`800 ${k}px "Golos Text",sans-serif`;g.fillText(s,W/2,Hh/2)};
 const white=mat('#e6e8e6'),grey=mat('#8e9498',{metalness:.5,roughness:.5}),
  dark=mat('#2b2f33');

 /* площадка остановки: брусчатка перед павильоном, за газоном с деревьями и знаками */
 {const b=mkB();drapedPoly([P(-10,13),P(20,13),P(20,17.6),P(-10,17.6)],.2,1.5,3,b);const m=new THREE.Mesh(geoFrom(b.p,b.u),roadMat('#8f8a80',paverTex,1,.9,.6));m.receiveShadow=true;scene.add(m)}

 /* торговый павильон остановки — в photo-fit/p192295156069705.js */

 /* столбы и знаки за бордюром кармана */
 {const sign=(s,d,h,w,ph,draw)=>{const[x,z]=P(s,d),g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=Math.atan2(-.4303,-.9027);root.add(g);// лицом к едущим на юг
    cyl(g,.04,h,white,0,h/2,-.04);cyl(g,.045,.8,dark,0,.4,-.04);box(g,w+.04,ph+.04,.03,grey,0,h+ph/2-.1,-.02);panel(g,w,ph,draw,0,h+ph/2-.1,.001)};
  // 5.16 «Место остановки автобуса»
  sign(-5.6,8.5,3.3,.75,1.15,(g,W,Hh)=>{g.fillStyle='#1556a8';g.fillRect(0,0,W,Hh);g.fillStyle='#fff';g.fillRect(W*.1,Hh*.1,W*.8,Hh*.54);g.fillStyle='#111';g.fillRect(W*.2,Hh*.26,W*.6,Hh*.2);g.fillStyle='#fff';for(let i=0;i<4;i++)g.fillRect(W*(.24+i*.135),Hh*.29,W*.1,Hh*.08);g.fillStyle='#111';for(const x of[.32,.68]){g.beginPath();g.arc(W*x,Hh*.47,W*.07,0,7);g.fill()}});
  // 5.15.1 «Направления движения по полосам»: прямо и направо
  sign(-2,8,2.85,1,.72,(g,W,Hh)=>{g.fillStyle='#1556a8';g.fillRect(0,0,W,Hh);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=W*.07;
   g.beginPath();g.moveTo(W*.27,Hh*.9);g.lineTo(W*.27,Hh*.3);g.moveTo(W*.62,Hh*.9);g.lineTo(W*.62,Hh*.45);g.quadraticCurveTo(W*.62,Hh*.3,W*.76,Hh*.3);g.stroke();
   const tri=(a,b,c)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.fill()};tri([W*.27,Hh*.08],[W*.17,Hh*.34],[W*.37,Hh*.34]);tri([W*.92,Hh*.3],[W*.74,Hh*.15],[W*.74,Hh*.45])});
  cyl(at(-3.6,8.5),.13,9.5,grey,0,4.75,0,.08);
  const bin=at(.5,10.6);cyl(bin,.22,.7,dark,0,.35,0,.27)}

 /* электрошкафы у угла парка */
 {const G=at(44,19),g=mat('#a9aeb0',{metalness:.3,roughness:.6});box(G,2.2,2,1,g,0,1,0);box(G,1,1.5,.8,g,1.9,.75,0);box(G,.04,1.9,.02,dark,0,1,.52);foot.push([P(42.6,18.4),P(46.8,18.4),P(46.8,19.6),P(42.6,19.6)]);foot.at(-1).top=2}

 /* железобетонная опора с траверсой у перехода перед Гоголя */
 {const G=at(53,14),c=mat('#8f8c84',{roughness:.95});cyl(G,.17,9.5,c,0,4.75,0,.11);for(const[y,w]of[[9.35,1.5],[8.8,1.1]]){box(G,w,.08,.08,dark,0,y,0);for(const x of[-w/2+.08,w/2-.08])cyl(G,.04,.14,white,x,y+.11,0)}}

 /* низкое белое решётчатое ограждение у бордюра перед переходом (северо-западный угол) */
 for(let s=38;s<49.9;s+=2){const G=at(s+1,7.8);for(const x of[-1,1])box(G,.07,.9,.07,white,x,.45,0);for(const y of[.2,.8])box(G,2,.05,.04,white,0,y,0);
  for(let x=-.8;x<=.81;x+=.4)for(const r of[.55,-.55])box(G,.035,.7,.025,white,x,.5,0).rotation.z=r}

 /* восточная сторона: жёлтый глухой забор с тёмно-бирюзовым верхом и синий ящик на столбике у бордюра */
 {const y=mat('#c9b25e'),t=mat('#2f5f5c');for(let s=16;s<55.9;s+=2.5){const G=at(s+1.25,-12.5,-1);box(G,2.44,1.5,.12,y,0,.75,0);box(G,2.44,.35,.1,t,0,1.68,0);box(G,.1,1.9,.16,dark,-1.22,.95,0)}
  const b=mat('#2a6fb0',{roughness:.5}),G=at(25,-7.45,-1);cyl(G,.05,1.4,b,0,.7,0);box(G,.55,.45,.35,b,0,1.6,0)}

 /* старые деревья рядами с побелёнными стволами: запад — за тротуаром, восток — в газоне у бордюра */
 {const F=(globalThis.floraSpots??=[]),put=(s,d,h)=>{const[x,z]=P(s,d);F.push(['maple',+x.toFixed(1),+z.toFixed(1),h])};
  [-20,-14.5,-4.8,4,13,22,31,41].forEach((s,i)=>put(s,11.6,12+i%3));
  // s −13,5: в −11 стоит опора; южнее s 60 ось Мира отходит к востоку, поэтому дальше от неё
  [-20,-13.5,-2,7,16,30,39,70,80].forEach((s,i)=>put(s,s>60?-9:-7.5,12.5+(i*2)%3))}
}
