// Улица Мира: пробелы между соседними участками — по снимкам Mapillary 11.03.2018: 925140554944624 (переход у парка, z 2…57),
// 761100454596544 (магазин и гравийная стоянка, z 160…200), 324188122467662 (киоск и машины, z −270…−200).
// Места и размеры сняты с кадров на глаз (±3–5 м); вывески, не читающиеся на снимке, даны цветными плашками.
import {THREE} from '../core/loader.js';
import {wallMat,brickwork,pane,boxGeo,metricGeometry} from './mira-photo-materials.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {paverTex} from '../roads/street-plan.js';
import {asfGrain} from '../roads/asphalt.js';
import {roadMat} from '../roads/streets.js';
import {roadLines} from '../roads/roads.js';
import {foot} from '../buildings/common.js';
import {GM,M} from '../landmarks/common.js';

const root=new THREE.Group();root.name='mira-photo-6';scene.add(root);
const SEG=roadLines.filter(r=>r.n==='улица Мира'&&r.k==='S').flatMap(r=>r.P.slice(1).map((b,i)=>r.P[i][1]<b[1]?[r.P[i],b]:[b,r.P[i]]));
// направление улицы (на юг) у широты z и точка на расстоянии d от оси; d>0 — западная сторона
const dir=z=>{const[a,b]=SEG.find(([a,b])=>z>=a[1]&&z<=b[1])||SEG.reduce((m,s)=>Math.abs(s[0][1]-z)<Math.abs(m[0][1]-z)?s:m),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return{a,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l}};
const W=(z,d)=>{const{a,ux,uz}=dir(z);return[a[0]+ux/uz*(z-a[1])-uz*d,z+ux*d]};

const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
const white=mat('#e4e3dc'),dark=mat('#2b2f33'),steel=mat('#858b90',{metalness:.5,roughness:.5}),conc=mat('#98958c'),mint=mat('#5fae8e',{roughness:.6}),earth=mat('#4a3f33'),
 cream=mat('#cfccbb'),wall=mat('#d6d1bf'),brick=mat('#8c5040'),dbrick=mat('#6e3a32'),roofG=mat('#70757a',{roughness:.6,metalness:.25}),green=mat('#2f6a4c',{roughness:.6}),
 blue=mat('#1f66b0',{roughness:.5,metalness:.25}),teal=mat('#4f968c',{roughness:.6}),orange=mat('#c4622c',{roughness:.6}),fenceG=mat('#4d6a5c',{roughness:.7}),
 glass=GM('#2c3b46','#ffcf8a',.2);glass.roughness=.18;glass.metalness=.4;
const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
const box=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);return add(g,o)};
const cyl=(g,r,h,m,x,y,z,r1=r)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r,h,8),m);o.position.set(x,y,z);return add(g,o)};
const pic=(g,w,h,x,y,z,draw,ry=0,o={})=>{const t=canvasTex(draw,Math.min(512,Math.round(w*128)),Math.min(512,Math.round(h*128)),true,false);
 const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat('#ffffff',Object.assign({map:t,roughness:.6},o)));q.position.set(x,y,z);q.rotation.y=ry;q.receiveShadow=true;g.add(q);return q};
const group=(x,z,ry,off=0)=>{const g=new THREE.Group();g.position.set(x,H(x,z)+off,z);g.rotation.y=ry;root.add(g);return g};
// лицом к дороге (для западной стороны side=1, для восточной −1) и навстречу едущим на юг
const facing=(z,d,off=0)=>{const{ux,uz}=dir(z),k=Math.sign(d);return group(...W(z,d),Math.atan2(k*uz,-k*ux),off)};
const oncoming=(z,d)=>{const{ux,uz}=dir(z);return group(...W(z,d),Math.atan2(-ux,-uz))};
const flat=(P,m,y,uv=3)=>{const b=mkB();drapedPoly(P,y,2,uv,b);const me=new THREE.Mesh(geoFrom(b.p,b.u),m);me.receiveShadow=true;root.add(me)};
const strip=(z0,z1,d0,d1)=>{const n=Math.max(1,Math.ceil((z1-z0)/6)),P=[];for(let i=0;i<=n;i++)P.push(W(z0+(z1-z0)*i/n,d0));for(let i=n;i>=0;i--)P.push(W(z0+(z1-z0)*i/n,d1));return P};
const paving=roadMat('#8b8a86',paverTex,1,.9,.6),asph=roadMat('#77736d',asfGrain,1,.93,.8),gravel=roadMat('#948a7a',asfGrain,1,.98,.3);
const trees=(globalThis.floraSpots??=[]),tree=(z,d,h)=>{const[x,q]=W(z,d);trees.push(['maple',+x.toFixed(1),+q.toFixed(1),h])};
const cars=(globalThis.carSpots??=[]);
const wire=(a,b,sag=.35)=>{const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t))}
 root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x202224})))};
const hip=(g,w,d,h,rise,m)=>{const s=new THREE.Shape();s.moveTo(-d/2-.3,0);s.lineTo(d/2+.3,0);s.lineTo(0,rise);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:w+.5,bevelEnabled:false});e.translate(0,0,-(w+.5)/2);
 const o=new THREE.Mesh(e,m);o.position.set(0,h,-d/2);o.rotation.y=Math.PI/2;return add(g,o)};
const block=(P,h)=>{P.top=H(...P[0])+h;foot.push(P)};
const cross=(c,w,h)=>{c.fillStyle='#1557b0';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.moveTo(w/2,h*.08);c.lineTo(w*.95,h*.88);c.lineTo(w*.05,h*.88);c.fill();
 c.strokeStyle=c.fillStyle='#111';c.lineWidth=w*.055;c.beginPath();c.arc(w*.53,h*.35,w*.055,0,7);c.fill();c.beginPath();c.moveTo(w*.52,h*.42);c.lineTo(w*.47,h*.6);c.lineTo(w*.37,h*.76);c.moveTo(w*.47,h*.6);c.lineTo(w*.62,h*.76);c.moveTo(w*.39,h*.55);c.lineTo(w*.52,h*.46);c.lineTo(w*.63,h*.56);c.stroke()};

/* ========== 1. Переход у Горпарка (925140554944624) ========== */
// знак в жёлто-зелёной рамке с серой табличкой под ним и обычный синий за вазонами
{const g=oncoming(20,7.1);cyl(g,.045,3.1,white,0,1.55,0);cyl(g,.049,.8,dark,0,.4,0);
 box(g,.96,.96,.04,mat('#c9e22a'),0,3.4,.02);pic(g,.7,.7,0,3.4,.045,cross);box(g,.62,.3,.04,steel,0,2.7,.02)}
{const g=oncoming(30.5,8.2);cyl(g,.045,3,steel,0,1.5,0);box(g,.72,.72,.03,steel,0,3.1,.02);pic(g,.68,.68,0,3.1,.04,cross)}
// зелёные вазоны вдоль бордюра
for(const z of[26.2,28.1,30,31.9]){const g=facing(z,7.3,.1);box(g,1.5,.75,.65,mint,0,.4,0);box(g,1.56,.09,.71,mint,0,.8,0);box(g,1.34,.04,.5,earth,0,.85,0)}
// фигурка школьницы в жилете с красным кругом (рядом с вазонами)
{const g=oncoming(25,7.6);pic(g,.75,1.45,0,.75,0,(c,w,h)=>{c.clearRect(0,0,w,h);const r=(x,y,a,b,k)=>{c.fillStyle=k;c.fillRect(w*x,h*y,w*a,h*b)},o=(x,y,q,k)=>{c.fillStyle=k;c.beginPath();c.arc(w*x,h*y,w*q,0,7);c.fill()};
 r(.34,.68,.11,.3,'#2b3350');r(.52,.68,.11,.3,'#2b3350');r(.26,.33,.45,.36,'#c8dc3a');r(.26,.52,.45,.04,'#e8e8e8');o(.48,.22,.17,'#d9a98a');o(.48,.17,.17,'#3c2a22');r(.66,.36,.2,.06,'#c8dc3a');r(.82,.18,.04,.22,'#ddd');o(.82,.14,.17,'#c9252b')},0,{alphaTest:.5,side:THREE.DoubleSide})}
// широкая мощёная площадка за тротуаром со стороны парка
flat(strip(6,52,10.6,17.5),paving,.222,2);
// высокие побелённые деревья: вдоль площадки и на восточной стороне
for(const[z,d,h]of[[8,16,13],[13,12,14],[18.5,17,12],[27,11,12.5],[34,16.5,13],[38,7.4,12],[46.5,7.4,13],[45,15.5,11.5],[53,12,12]])tree(z,d,h);
for(const[z,d,h]of[[5,-8.3,12],[15,-8,13],[33,-8.4,12.5],[43,-8,11.5],[11,-15,11]])tree(z,d,h);
// восточная сторона: серо-зелёный забор, дом с серой крышей и тонкая стойка знака
for(const[z0,z1]of[[7,20],[27,44]])for(let z=z0;z<z1-.1;z+=2.6){const g=facing(z+1.3,-13);box(g,2.55,1.5,.08,fenceG,0,.75,0);box(g,.12,1.7,.12,dark,-1.3,.85,0)}
// кадр 925: белый одноэтажный дом, тёмная вальмовая крыша, справа край красного кирпича
{const g=facing(39,-19);g.name='mira925-white-house';const w=wallMat('mira925-light-plaster','#cfccbb'),br=brickwork('mira925-brick-edge','#8c5040'),win=pane('mira925-window-glass',1,false);box(g,8,2.6,6,w,0,1.1,-3);for(const x of[-2.4,0,2.4]){box(g,1,1.05,.08,white,x,1.45,.02);box(g,.82,.87,.08,win,x,1.45,.05)}
 const k=+Math.sign(g.rotation.y)||1;box(g,1.2,2.2,6.1,br,k*4.4,.9,-3);
 const A=[-4.4,0,.4],B=[4.4,0,.4],C=[4.4,0,-6.4],D=[-4.4,0,-6.4],E=[-2.2,1.9,-3],F=[2.2,1.9,-3],v=[A,B,F,A,F,E,B,C,F,C,D,E,C,E,F,D,A,E].flat();
 const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(v,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));e.computeVertexNormals();
 const rmat=wallMat('mira925-muted-hip-roof','#565c62');const r=new THREE.Mesh(metricGeometry(e,rmat),rmat);r.position.y=2.4;add(g,r);
 block([W(35,-19),W(43,-19),W(43,-25),W(35,-25)],4.3)}
{const g=oncoming(31,-7.6);cyl(g,.045,3.1,steel,0,1.55,0);box(g,.6,.75,.04,steel,0,3,0)}

/* ========== 2. Коммерческое здание и гравийная стоянка (761100454596544) ========== */
// s — метры вдоль Мира на юг от перекрёстка с Гоголя (как в mira-photo-2), u — от оси на запад
{const UX=.477,UZ=.879,Q=(s,u)=>[229.2+UX*s-UZ*u,133+UZ*s+UX*u],RW=Math.atan2(UZ,-UX),RN=Math.atan2(-UX,-UZ);
 const at=(s,u,ry=RW,off=0)=>group(...Q(s,u),ry,off),rect=(s0,s1,u0,u1)=>[Q(s0,u0),Q(s1,u0),Q(s1,u1),Q(s0,u1)];
 flat(rect(33,66,6.55,19.5),gravel,.232);flat(rect(66,84,6.55,19.2),asph,.234,9);
 // магазин, кирпичный дом и забор перенесены в photo-fit/p761100454596544.js
 // белые столбики с шарами
 for(const[s,u]of[[53.5,8.4],[57.5,9]]){const g=at(s,u);cyl(g,.05,1,white,0,.5,0);const b=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),white);b.position.y=1.12;add(g,b)}
 // опора с траверсой у стоянки и провода к соседним опорам и домам
 {const g=at(65,13,RN);cyl(g,.16,8.8,conc,0,4.4,0,.11);for(const[y,w]of[[8.7,1.4],[8.1,1]]){box(g,w,.08,.08,dark,0,y,0);for(const x of[-w/2+.07,w/2-.07])cyl(g,.04,.13,white,x,y+.1,0)}
  const P3=(s,u,y)=>{const[x,z]=Q(s,u);return[x,H(x,z)+y,z]};
  for(const k of[-.4,.4]){wire(P3(65,13+k,8.8),P3(99,12.3+k,8.9));wire(P3(65,13+k,8.8),[210.9+k,H(210.9,129.5)+9.45,129.5],.9)}
  wire(P3(65,13,8.1),P3(70,19,7.6),.1);wire(P3(65,13,8.1),P3(57.5,24,6.3),.2)}
 // синий знак полос у тротуара
 {const g=at(67,8.6,RN);cyl(g,.04,2.6,steel,0,1.3,0);box(g,.74,.74,.03,white,0,2.95,0);pic(g,.7,.7,0,2.95,.025,(c,w,h)=>{c.fillStyle='#1556a8';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#fff';c.lineWidth=w*.08;
   c.beginPath();c.moveTo(w*.68,h*.9);c.lineTo(w*.68,h*.2);c.moveTo(w*.32,h*.9);c.lineTo(w*.32,h*.6);c.lineTo(w*.56,h*.36);c.stroke();
   c.beginPath();c.moveTo(w*.68,h*.07);c.lineTo(w*.56,h*.28);c.lineTo(w*.8,h*.28);c.fill()})}
 // машины на стоянке носом от дороги (модели ставит блок машин)
 const nose=Math.atan2(-UZ,UX);for(const[s,u]of[[37,12.8],[42,12.2],[46.5,11.6]]){const[x,z]=Q(s,u);cars.push([x,z,nose])}
 // восточная сторона: белый легковой и фургон у обочины, выносной щит, крупные деревья
 for(const[s,u]of[[68,-9],[78,-9.3]]){const[x,z]=Q(s,u);cars.push([x,z,nose+.35])}
 {const g=at(49,-8.4,RN);for(const x of[-.35,.35])cyl(g,.035,1,dark,x,.5,0);box(g,.85,1.15,.06,white,0,1.45,0);pic(g,.75,1.05,0,1.45,.04,(c,w,h)=>{c.fillStyle='#f0efe9';c.fillRect(0,0,w,h);c.fillStyle='#b32b28';c.fillRect(w*.1,h*.08,w*.8,h*.2);c.fillStyle='#333';for(let i=0;i<5;i++)c.fillRect(w*.14,h*(.38+i*.11),w*(.72-(i%2)*.24),h*.05)})}
 for(const[s,u,h]of[[32,-11.5,11],[41,-10.5,13],[50,-12.5,12],[58,-11,12.5],[66,-13,10.5],[74,-12,11]]){const[x,z]=Q(s,u);trees.push(['maple',+x.toFixed(1),+z.toFixed(1),h])}
 // общие фонари у стоянки и фасада не ставим: на кадре их нет
 (globalThis.noLamp??=[]).push((x,z)=>{const s=(x-229.2)*UX+(z-133)*UZ,u=(z-133)*UX-(x-229.2)*UZ;return s>30&&s<84&&u>0&&u<22})}

/* ========== 3. Южнее торгового ряда (324188122467662) ========== */
flat(strip(-268,-216,6.55,14.5),asph,.232,9);
// оранжевый киоск: сразу за углом торгового ряда, серо-зелёный фриз с рыжей вывеской (324188122467662)
{const g=facing(-273.1,11,.1);box(g,2.8,2.4,3,orange,0,1.15,-1.5);box(g,3.1,.75,3.3,mat('#94ab92'),0,2.72,-1.5);box(g,3.2,.1,3.4,mat('#3f4a55'),0,3.14,-1.5);
 box(g,2.5,1.7,.08,glass,0,1.45,.02);for(const x of[-1.27,-.42,.42,1.27])box(g,.08,2.35,.06,steel,x,1.18,.08);for(const h of[.58,1.85])box(g,2.55,.07,.06,orange,0,h,.09);
 pic(g,1.0,.6,-.95,2.72,.18,(c,w,h)=>{c.fillStyle='#d9702a';c.fillRect(0,0,w,h);c.fillStyle='#f4ead0';for(let i=0;i<4;i++)c.fillRect(w*(.1+i*.22),h*.3,w*.14,h*.4)});
 pic(g,1.55,1.15,.4,1.35,.12,(c,w,h)=>{c.fillStyle='#d9642a';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle=['#f4e6b0','#e8b83c','#b32b28','#f4f2ea'][i%4];c.beginPath();c.arc(w*(.1+((i*37)%80)/100),h*(.2+((i*53)%65)/100),w*.045,0,7);c.fill()}c.fillStyle='#f4f2ea';c.fillRect(w*.15,h*.06,w*.6,h*.12)});
 block([W(-274.4,11),W(-271.8,11),W(-271.8,14),W(-274.4,14)],3.2)}
// кремовое здание с бирюзовым верхом за киоском (z −254: южнее стоит дом из контуров OSM)
{const g=facing(-254,15.5,.1);box(g,7,4.2,5,cream,0,1.8,-2.5);box(g,7.2,1,5.2,teal,0,4.4,-2.5);
 for(const x of[-2,1]){box(g,1.3,1.4,.08,white,x,2,.02);box(g,1.1,1.2,.08,glass,x,2,.05)}
 block([W(-257.5,15.5),W(-250.5,15.5),W(-250.5,20.5),W(-257.5,20.5)],5)}
// тёмный павильон с синей крышей
{const g=facing(-229,11.5,.1);box(g,11,2.8,3.6,mat('#4a5054'),0,1.35,-1.8);box(g,11.8,.5,4.8,blue,0,3.05,-1.5);
 for(let x=-4.4;x<=4.5;x+=2.2){box(g,1.8,1.8,.08,glass,x,1.35,.02);box(g,.09,2.8,.12,steel,x+1.1,1.4,.6)}
 block([W(-234.5,11.5),W(-223.5,11.5),W(-223.5,15),W(-234.5,15)],3.3)}
// машины: белый седан поперёк у киоска, дальше две наискось; на восточной стороне — две носом на север
{const put=(z,d,a)=>{const{ux,uz}=dir(z),[x,q]=W(z,d),c=Math.cos(a),s=Math.sin(a);cars.push([x,q,Math.atan2(ux*c-uz*s,uz*c+ux*s)])};// a — от хода на юг в сторону запада
 put(-257,8.7,1.45);put(-238,8.4,.6);put(-222,8.4,.6);put(-261,-8.6,Math.PI);put(-270,-8.9,Math.PI)}
// деревья: большое за седаном, ряд дальше к парку, восточная сторона
for(const[z,d,h]of[[-246,8.2,15],[-234,7.4,11],[-219,7.4,10.5],[-209,7.4,11]])tree(z,d,h);
for(const[z,d,h]of[[-263,-12,13],[-251,-11.5,14],[-239,-12.5,12],[-227,-11.5,12.5],[-214,-12,11],[-257,-17,11]])tree(z,d,h);
(globalThis.noLamp??=[]).push((x,z)=>z>-265&&z<-205&&x>W(z,3)[0]-22&&x<W(z,3)[0]);
