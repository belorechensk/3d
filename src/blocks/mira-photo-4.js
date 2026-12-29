// Улица Мира у Горпарка, z от 2 до -201: по снимкам Mapillary 2018 г. 763246707716795, 742589079767048,
// 886602295236420, 1117210132116210, 925140554944624. Расстояния сняты с кадров на глаз, точность ±несколько метров.
import {THREE} from '../core/loader.js';
import {wallMat,pane,boxGeo,metricGeometry} from './mira-photo-materials.js';
import {GP} from '../data/park.js';
import {DB} from '../data/db.js';
import {parse} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom,mkB} from '../core/draping.js';
import {ribbon,roadLines} from '../roads/roads.js';
import {markM,walkStrips} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {M} from '../landmarks/common.js';

const AXIS=roadLines.filter(r=>r.n==='улица Мира'&&r.k==='S').flatMap(r=>r.P.slice(1).map((b,i)=>[r.P[i],b]));
// точка на расстоянии d от оси Мира на широте z; d>0 — сторона парка
function at(z,d){const[a,b]=AXIS.find(([a,b])=>z>=Math.min(a[1],b[1])&&z<=Math.max(a[1],b[1]))||AXIS[0];
 const t=(z-a[1])/(b[1]-a[1]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-uz*d,z+ux*d]}
const G=new THREE.Group();G.name='mira-photo-4';scene.add(G);
const add=(geo,m,x,y,z,ry=0,p=G)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o};

/* --- деревья: сплошные ряды вдоль бордюра и в полосе парка, побелка (кадры 742, 886, 763, 1117) --- */
{const dSeg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)};
 const ways=[...GP.e.map(([w,a])=>[Array.from({length:a.length/2},(_,i)=>[a[2*i],a[2*i+1]]),Math.max(w,5)]),...walkStrips.map(s=>[s.P,s.w]),...roadLines.map(r=>[r.P,r.w])];
 const blocked=(x,z)=>ways.some(([P,w])=>P.some((b,i)=>i&&dSeg(x,z,P[i-1],b)<w/2+.55));
 let s=41;const R=()=>(s=s*16807%2147483647)/2147483647;const spots=(globalThis.floraSpots??=[]);
 // d от оси, шаг, диапазон z, высота
 for(const[d,step,z0,z1,h]of[[7.5,6.8,-199,-1,10.5],[12.6,7.6,-197,-3,11.5],[17.5,9,-160,-6,10.5],[-7.5,9.5,-199,-124,10],[-7.6,13,-70,-1,10.5]])
  for(let z=z0+R()*2;z<z1;z+=step*.91*(.85+R()*.3)){const[x,q]=at(z,d+(d===7.5||d<0?(R()-.5)*.4:(R()-.5)*2));
   if(!blocked(x,q))spots.push(['maple',+x.toFixed(1),+q.toFixed(1),+(h*(.85+R()*.3)).toFixed(1)])}}

/* --- пунктир крайней полосы со стороны парка (кадры 886, 1117, 925) --- */
{const B=mkB();for(let z=-100;z<-6;z+=4)ribbon([at(z,3.4),at(z+1.8,3.4)],.14,.111,B,1);
 const m=new THREE.Mesh(geoFrom(B.p,B.u),markM);m.receiveShadow=true;G.add(m)}

/* --- знаки --- */
const post=M('#8d949a',{metalness:.6,roughness:.45}),back=M('#8a8f94',{metalness:.5,roughness:.5});
// лицом навстречу движению на юго-восток, то есть на северо-запад
const face=Math.atan2(-.42,-.91);
function plate(g,w,h,y,draw,cw=128,ch=128){const t=canvasTex(draw,cw,ch,true,false),pg=new THREE.PlaneGeometry(w,h);
 add(pg,M('#ffffff',{map:t,alphaTest:.5,roughness:.6}),0,y,.05,0,g);add(pg,M('#8a8f94',{map:t,alphaTest:.5,color:'#555a5e'}),0,y,.04,Math.PI,g)}
function sign(z,d,h){const[x,q]=at(z,d),g=new THREE.Group();g.position.set(x,H(x,q),q);g.rotation.y=face;G.add(g);add(new THREE.CylinderGeometry(.045,.045,h,8),post,0,h/2,0,0,g);return g}
const tri=(c,x,y,r)=>{c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.95,y+r*.65);c.lineTo(x-r*.95,y+r*.65);c.closePath()};
// «Аварийно-опасный участок», 100 м (кадр 886)
plate(sign(-79,7.2,3.3),.9,1.35,3,(c,w,h)=>{c.fillStyle='#d5e22c';c.fillRect(0,0,w,h);c.fillStyle='#333';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText('Аварийно-опасный',w/2,18);c.fillText('участок',w/2,37);
 c.fillStyle='#fff';c.strokeStyle='#c8201c';c.lineWidth=10;tri(c,w/2,90,48);c.fill();c.stroke();c.fillStyle='#111';c.fillRect(w/2-6,66,12,32);c.fillRect(w/2-6,103,12,11);
 c.fillStyle='#fff';c.fillRect(12,130,w-24,52);c.strokeStyle='#111';c.lineWidth=3;c.strokeRect(12,130,w-24,52);c.fillStyle='#111';c.font='bold 30px sans-serif';c.fillText('↑100м↑',w/2,167)},128,192);
// треугольный знак над ограничением 20 (что в треугольнике, на кадре не читается) и «главная дорога» (кадр 886)
{const g=sign(-50,7.2,3.2);plate(g,.8,.8,3.2,(c,w,h)=>{c.fillStyle='#fff';c.strokeStyle='#c8201c';c.lineWidth=11;tri(c,w/2,h*.56,w*.48);c.fill();c.stroke()});
 plate(g,.7,.7,2.4,(c,w,h)=>{c.fillStyle='#fff';c.strokeStyle='#c8201c';c.lineWidth=13;c.beginPath();c.arc(w/2,h/2,w/2-8,0,7);c.fill();c.stroke();c.fillStyle='#111';c.font='bold 56px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('20',w/2,h/2+3)})}
plate(sign(-46,7.2,3),.7,.7,2.9,(c,w,h)=>{const q=(r,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(w/2,h/2-r);c.lineTo(w/2+r,h/2);c.lineTo(w/2,h/2+r);c.lineTo(w/2-r,h/2);c.fill()};q(63,'#222');q(60,'#fff');q(42,'#f2c21a')});
// синий «пешеходный переход» (кадр 1117)
plate(sign(-13,7.2,3.2),.7,.7,3,(c,w,h)=>{c.fillStyle='#1557b0';c.fillRect(0,0,w,h);c.fillStyle='#fff';tri(c,w/2,h*.56,w*.46);c.fill();c.strokeStyle='#111';c.lineWidth=7;c.beginPath();c.arc(68,44,7,0,7);c.stroke();c.beginPath();c.moveTo(68,52);c.lineTo(60,74);c.lineTo(47,88);c.moveTo(60,74);c.lineTo(78,88);c.moveTo(52,66);c.lineTo(66,56);c.lineTo(80,70);c.stroke()});
// небольшой синий квадратный знак на северо-восточной стороне (кадр 763; содержимое не читается)
plate(sign(-183,-7.4,2.6),.6,.6,2.5,(c,w,h)=>{c.fillStyle='#1557b0';c.fillRect(0,0,w,h);c.fillStyle='#dfe6ee';c.fillRect(30,30,68,68)});

/* --- чёрно-белый бордюр у края проезжей части (кадр 763) --- */
{const blk=M('#22252a',{roughness:.8}),wht=M('#e8e7e1',{roughness:.8});
 for(let i=0;i<7;i++){const[x,z]=at(-197+i*.91,6.62),[x2,z2]=at(-197+(i+1)*.91,6.62);add(new THREE.BoxGeometry(.24,.24,.99),i%2?blk:wht,(x+x2)/2,H(x,z)+.14,(z+z2)/2,Math.atan2(x2-x,z2-z))}}

/* --- бетонные столбы с проводами --- */
{const con=M('#a9a69e',{roughness:.9}),wire=new THREE.LineBasicMaterial({color:0x222326});
 const run=(list,d,h)=>{let prev=null;for(const z of list){const[x,q]=at(z,d),y=H(x,q);add(new THREE.CylinderGeometry(.11,.17,h,8),con,x,y+h/2,q);add(new THREE.BoxGeometry(1.2,.1,.1),con,x,y+h-.15,q,face);
   const tops=[-.5,.5].map(k=>new THREE.Vector3(x-.91*k,y+h-.08,q+.42*k));
   if(prev)tops.forEach((t,i)=>{const m=prev[i].clone().lerp(t,.5);m.y-=.35;G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([prev[i],m,t]),wire))});prev=tops}};
 run([-88,-44,1],-12,11);// вдоль северо-восточной стороны (кадры 742, 886, 1117)
 run([-169,-146],22,8.5);// у домов напротив севера парка (кадр 763)
 const[x,q]=at(1,-11.3);add(new THREE.BoxGeometry(.3,.16,.6),M('#3a3d40'),x,H(x,q)+7.6,q,Math.atan2(-.91,.42))}

/* --- дома за пределами центра: контуры OSM (DB), этажность и цвета — по кадрам, где дом виден --- */
{const src=DB.trim().split('\n'),P=i=>parse(src[i].split('|')[1]);
 const roofGeo=(a,b,rise)=>{const s=new THREE.Shape();s.moveTo(-b/2-.35,0);s.lineTo(b/2+.35,0);s.lineTo(0,rise);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:a+.5,bevelEnabled:false});g.translate(0,0,-(a+.5)/2);return g};
 const glass=M('#39505c',{metalness:.6,roughness:.15}),trim=M('#d8d6cc',{roughness:.8});
 function house(Q,h,wall,roof,win=glass,name=''){const cx=Q.reduce((s,p)=>s+p[0],0)/4,cz=Q.reduce((s,p)=>s+p[1],0)/4,ex=Q[1][0]-Q[0][0],ez=Q[1][1]-Q[0][1],fx=Q[2][0]-Q[1][0],fz=Q[2][1]-Q[1][1];
  let a=Math.hypot(ex,ez),b=Math.hypot(fx,fz),ry=Math.atan2(ex,ez);if(b>a){[a,b]=[b,a];ry=Math.atan2(fx,fz)}
  const y0=Math.min(...Q.map(p=>H(...p))),g=new THREE.Group();g.position.set(cx,y0,cz);g.rotation.y=ry;g.name=name;G.add(g);// a — длина по z, b — по x
  const wm=typeof wall==='string'?M(wall,{roughness:.9}):wall;add(boxGeo(b,h+.3,a,wm),wm,0,h/2-.15,0,0,g);
  if(roof){const rm=typeof roof==='string'?M(roof,{roughness:.7,metalness:.2}):roof;add(metricGeometry(roofGeo(a,b,Math.min(2.4,b*.28)),rm),rm,0,h,0,0,g)}
  const n=Math.max(2,Math.floor(a/3.2)),fl=Math.max(1,Math.round(h/3.2));
  for(let f=0;f<fl;f++)for(let i=0;i<n;i++)for(const sd of[-1,1])add(new THREE.BoxGeometry(.06,1.35,1.2),win,sd*(b/2+.02),1.65+f*3.1,-a/2+(i+.5)*a/n,0,g);
  foot.push(Q);return{g,a,b}}
 // 763: дома DB 216, 220 и торговый ряд — в photo-fit/p763246707716795.js
 // 763: жёлтый дом на северо-восточной стороне
 house(P(231),6,wallMat('mira231-muted-yellow-wall','#cfae55'),wallMat('mira231-muted-roof','#6d6660'),pane('mira231-existing-windows',1,false),'mira231');
 // 886: кремовое здание DB 257 построено в photo-fit/p886602295236420.js
 // остальные дома за деревьями: этажность и цвета на кадрах не видны
 house(P(195),2.2,wallMat('mira195-light-wall','#d9d6cc'),wallMat('mira195-muted-red-roof','#7b4a40'),pane('mira195-existing-windows',2,false),'mira195');
 for(const[i,w,r,h=3.2]of[[222,'#d6d2c6','#7b4a40'],[224,'#c7b9a0','#5f6468'],[230,'#cdbfae','#74574a'],[232,'#d3cdbf','#666a70']])house(P(i),h,w,r);
 // 742: остеклённое здание DB 225/228 и дом DB 212 — в photo-fit/p742589079767048.js
}

/* --- ограды: зелёная перед кремовым зданием (886), металлическая у домов (763) --- */
function fence(z0,z1,d,col,h){const m=M(col,{metalness:.4,roughness:.55});
 for(let z=z0;z<z1;z+=2.2){const a=at(z,d),b=at(Math.min(z1,z+2.2),d),L=Math.hypot(b[0]-a[0],b[1]-a[1]),g=new THREE.Group();g.position.set(a[0],H(...a),a[1]);g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);G.add(g);
  add(new THREE.BoxGeometry(.08,h,.08),m,0,h/2,0,0,g);for(const y of[.35,h-.1])add(new THREE.BoxGeometry(.04,.06,L),m,0,y,L/2,0,g);
  for(let k=.2;k<L;k+=.2)add(new THREE.BoxGeometry(.025,h-.25,.025),m,0,h/2+.05,k,0,g)}}
fence(-52,-30,-23,'#2f7a4a',1.5);
fence(-164,-147,27,'#4b4e52',1.4);
