// Улица Мира у перекрёстка с 40 лет ВЛКСМ (z ≈ 354–476): по снимкам Mapillary 188030356499524, 1164402297316050,
// 468801694232046, 174073164610674 (11.03.2018). Расстояния оценены по кадрам, точность несколько метров.
import {THREE} from '../core/loader.js';
import {wallMat,pane as facadePane,skinBatches} from './mira-photo-materials.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {tileTex} from '../core/surfaces.js';
import {asfGrain} from '../roads/asphalt.js';
import {roadMat} from '../roads/streets.js';
import {foot,tri} from '../buildings/common.js';

// s — метры вдоль Мира на юго-восток от (355,360); o — от оси: плюс — западная сторона, минус — восточная
const W=(s,o)=>[355+.507*s-.862*o,360+.862*s+.507*o],RY=Math.atan2(-.862,.507);
const Y=(s,o)=>H(...W(s,o));
const B={p:[],n:[],c:[]},col=new THREE.Color();
const quad=(a,b,c,d,k)=>{col.set(k);tri(B,a,b,c,col);tri(B,a,c,d,col)};
const pt=(s,y,o)=>{const[x,z]=W(s,o);return[x,y,z]};
// коробка: s0..s1 вдоль улицы, o0..o1 поперёк, y0..y1 — высоты (абсолютные)
const box=(s0,s1,o0,o1,y0,y1,k)=>{const a=pt(s0,y0,o0),b=pt(s1,y0,o0),c=pt(s1,y0,o1),d=pt(s0,y0,o1),A=pt(s0,y1,o0),Bb=pt(s1,y1,o0),C=pt(s1,y1,o1),D=pt(s0,y1,o1);
 quad(A,D,C,Bb,k);quad(a,A,Bb,b,k);quad(b,Bb,C,c,k);quad(c,C,D,d,k);quad(d,D,A,a,k)};
// то же от земли: h0..h1 — над рельефом в середине
const at=(s0,s1,o0,o1,h0,h1,k)=>{const y=Y((s0+s1)/2,(o0+o1)/2);box(s0,s1,o0,o1,y+h0,y+h1,k)};
const post=(s,o,h,r,k,h0=-.1)=>at(s-r,s+r,o-r,o+r,h0,h,k);
// брус между двумя точками [s,y,o]
const beam=(a,b,r,k)=>{const P=pt(...a),Q=pt(...b),d=new THREE.Vector3(Q[0]-P[0],Q[1]-P[1],Q[2]-P[2]).normalize(),u=new THREE.Vector3(0,1,0).cross(d);if(u.lengthSq()<1e-4)u.set(1,0,0);u.normalize().multiplyScalar(r);const v=d.clone().cross(u).normalize().multiplyScalar(r);
 const q=(c,i,j)=>[c[0]+u.x*i+v.x*j,c[1]+u.y*i+v.y*j,c[2]+u.z*i+v.z*j],R=[[-1,-1],[1,-1],[1,1],[-1,1]];
 R.forEach((m,i)=>{const n=R[(i+1)%4];quad(q(P,...m),q(P,...n),q(Q,...n),q(Q,...m),k)})};
const ground=(s0,s1,o0,o1,off,color,tex)=>{const Bg=mkB();drapedPoly([W(s0,o0),W(s1,o0),W(s1,o1),W(s0,o1)],off,1.5,2,Bg);const m=new THREE.Mesh(geoFrom(Bg.p,Bg.u),roadMat(color,tex,1,.95,.6));m.receiveShadow=true;scene.add(m)};
const block=(s0,s1,o0,o1,top)=>{const P=[W(s0,o0),W(s1,o0),W(s1,o1),W(s0,o1)];P.top=top;foot.push(P)};
// табличка на плоскости; turn=0 — лицом к западу, Math.PI/2 — навстречу едущим на юг
const plate=(s,o,h,w,ht,turn,draw)=>{const t=canvasTex(draw,128,192,true,false),mat=new THREE.MeshStandardMaterial({map:t,roughness:.55,alphaTest:.5});const[x,z]=W(s,o);
 for(const d of[0,Math.PI]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,ht),mat),a=RY+turn+d;m.position.set(x+Math.sin(a)*.03,H(x,z)+h,z+Math.cos(a)*.03);m.rotation.y=a;m.castShadow=true;scene.add(m)}};

// дом: стены, цоколь, двускатная (или мансардная) крыша конька вдоль улицы
function house(s0,s1,o0,o1,h,wall,roof,{plinth='#6b625a',mansard=false,rh=2}={}){const g=Math.max(Y(s0,o0),Y(s1,o0),Y(s1,o1),Y(s0,o1)),low=Math.min(Y(s0,o0),Y(s1,o0),Y(s1,o1),Y(s0,o1))-.4,t=g+h;
 box(s0,s1,o0,o1,low,t,wall);box(s0-.06,s1+.06,o0-.06,o1+.06,low,g+.5,plinth);
 const m=(o0+o1)/2,e=.45;
 const slope=(a0,b0,y0,a1,b1,y1)=>{quad(pt(s0-b0,y0,a0),pt(s1+b0,y0,a0),pt(s1+b1,y1,a1),pt(s0-b1,y1,a1),roof)};
 if(mansard){const mo=1.3,y1=t+2.3,y2=y1+1;slope(o0-e,e,t,o0+mo,-.2,y1);slope(o1+e,e,t,o1-mo,-.2,y1);slope(o0+mo,-.2,y1,m,-1.2,y2);slope(o1-mo,-.2,y1,m,-1.2,y2);
  for(const[s,d]of[[s0,-.2],[s1,.2]]){quad(pt(s-d,t,o0-e),pt(s-d,t,o1+e),pt(s+d,y1,o1-mo),pt(s+d,y1,o0+mo),roof);col.set(roof);tri(B,pt(s+d,y1,o0+mo),pt(s+d,y1,o1-mo),pt(s+d*6,y2,m),col)}}
 else{slope(o0-e,e,t,m,e,t+rh);slope(o1+e,e,t,m,e,t+rh);for(const s of[s0,s1]){col.set(wall);tri(B,pt(s,t,o0),pt(s,t,o1),pt(s,t+rh,m),col)}}
 block(s0,s1,o0,o1,t+rh);return g}
// окна на стене, смотрящей на улицу (o — плоскость стены, side — в какую сторону наружу)
const windows=(list,o,side,g,h0,h1,w,frame='#d8d6cf',glass='#1d2a33')=>{for(const s of list){box(s-w/2-.09,s+w/2+.09,o,o+side*.07,g+h0-.09,g+h1+.09,frame);box(s-w/2,s+w/2,o,o+side*.1,g+h0,g+h1,glass);box(s-.035,s+.035,o,o+side*.12,g+h0,g+h1,frame)}};

/* ---------- западная сторона, s 0–55 (снимок 188) ---------- */
// дом с пилястрами, дом с зелёной мансардой, их ограда и ворота — в photo-fit/p188030356499524.js
// ограда: кирпичные столбы и зелёные листы; тёмные ворота с туями
const fence=(s0,s1,o,h,panel,pillar,step=3)=>{const n=Math.max(1,Math.round((s1-s0)/step)),d=(s1-s0)/n;for(let i=0;i<=n;i++){const s=s0+i*d;if(pillar){at(s-.22,s+.22,o-.22,o+.22,-.2,h+.2,pillar);at(s-.28,s+.28,o-.28,o+.28,h+.2,h+.3,'#6a4034')}
  if(i<n){const y=(Y(s,o)+Y(s+d,o))/2;box(s,s+d,o-.04,o+.04,y-.2,y+h,panel);if(pillar)box(s,s+d,o-.09,o+.09,y-.2,y+.45,pillar)}}block(s0,s1,o-.12,o+.12,Y(s0,o)+h)};
// островок с бордюром, стрижеными стволами и указателями
ground(-2,13,10.4,13,.16,'#4a4238');
for(const o of[10.35,13.05])for(let s=-2;s<13;s+=1)at(s,s+1,o-.09,o+.09,-.1,.26,'#8e8c86');for(const s of[-2,13])at(s-.09,s+.09,10.35,13.05,-.1,.26,'#8e8c86');
for(const[s,o]of[[5,11.7],[9,12]]){at(s-.26,s+.26,o-.26,o+.26,0,3.6,'#3c352f');at(s-.27,s+.27,o-.27,o+.27,0,1.1,'#d9d6cc');for(const[ds,dy,dz]of[[-.7,1.3,-.3],[.5,1.6,.4],[.1,1.8,-.6],[.7,1,-.4],[-.4,1.5,.6]]){const y=Y(s,o)+3.5;beam([s,y,o],[s+ds,y+dy,o+dz],.035,'#4a4038')}}
plate(3,10.7,.85,.75,1.45,Math.PI/2,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#2b3f8f';g.beginPath();g.moveTo(0,h);g.lineTo(0,w/2);g.arc(w/2,w/2,w/2,Math.PI,0);g.lineTo(w,h);g.fill();g.fillStyle='#fff';g.font='700 30px Arial';g.textAlign='center';g.fillText('АВТО',w/2,48);g.fillRect(18,66,92,10);g.fillRect(18,86,92,10);g.fillRect(24,136,56,20);g.beginPath();g.moveTo(74,118);g.lineTo(114,146);g.lineTo(74,174);g.fill()});
plate(6,10.6,.5,.45,.9,Math.PI/2,(g,w,h)=>{g.fillStyle='#e9e6dc';g.fillRect(0,0,w,h);g.fillStyle='#c02a20';g.font='800 58px Arial';g.textAlign='center';['С','Т','О'].forEach((c,i)=>g.fillText(c,w/2,58+i*60))});

/* ---------- опоры и провода ---------- */
// высокий оцинкованный фонарь с дугой над дорогой
{const s=10,o=7.6,y=Y(s,o);beam([s,y,o],[s,y+8.3,o],.11,'#9aa2a8');beam([s,y+8.3,o],[s,y+9.1,o-.7],.07,'#9aa2a8');beam([s,y+9.1,o-.7],[s,y+9.3,o-2],.06,'#9aa2a8');box(s-.17,s+.17,o-2.6,o-1.9,y+9.2,y+9.38,'#3b3f44')}
const WOOD='#4e453b';
const pole=(s,o,h)=>{const y=Y(s,o);beam([s,y-.2,o],[s,y+h,o],.13,WOOD);at(s-.16,s+.16,o-.16,o+.16,0,1.4,'#a9a59a');box(s-.04,s+.04,o-.75,o+.75,y+h-.35,y+h-.27,'#35302a');return[s,y+h-.25,o]};
const wires=(a,b)=>{for(const d of[-.65,0,.65]){let p=[a[0],a[1],a[2]+d];for(let i=1;i<=6;i++){const t=i/6,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-2.4*t*(1-t),a[2]+(b[2]-a[2])*t+d];beam(p,q,.012,'#1c1c1e');p=q}}};
const WP=[pole(4,13.4,9.6),pole(40,13.4,9.2),pole(74,13.4,9.2),pole(121.3,12.6,9.6)];
beam([1.5,Y(1.5,13.4),13.4],[4,Y(4,13.4)+7,13.4],.1,WOOD);// подкос
for(let i=1;i<WP.length;i++)wires(WP[i-1],WP[i]);
{const s=121.3,o=12.6,y=Y(s,o);beam([s,y,o+2.2],[s,y+7.5,o],.12,WOOD);at(120.6,121.2,13,13.6,0,1.6,'#8b8880');// подкос и бетонная тумба
 beam([s,y+9.4,o],[s,y+10.4,o-.8],.06,'#8f969c');beam([s,y+10.4,o-.8],[s,y+10.6,o-2.4],.05,'#8f969c');box(s-.16,s+.16,o-3,o-2.3,y+10.5,y+10.67,'#3b3f44')}
pole(82,-12,9);
for(const[s,o]of[[14,-7.3],[70,-7.8]]){post(s,o,3.2,.05,'#d8dad6');post(s,o,.7,.056,'#222428')}

/* ---------- остановки ---------- */
// павильон: белые квадратные стойки, чёрный фриз, стеклянная задняя стенка; d — куда от проезжей части
const glass=new THREE.MeshStandardMaterial({color:'#33444c',roughness:.15,metalness:.4,transparent:true,opacity:.55,side:THREE.DoubleSide});
const pane=(a,b,h0,h1,y)=>{const Bg=[pt(a[0],y+h0,a[1]),pt(b[0],y+h0,b[1]),pt(b[0],y+h1,b[1]),pt(a[0],y+h1,a[1])],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>Bg[i]),3));g.computeVertexNormals();scene.add(new THREE.Mesh(g,glass))};
// у перекрёстка настоящая ось Мира на ~2 м западнее прямой s/o: всё западное у бордюра сдвинуто
const WEST=1.9;
const busSign=(g,w,h)=>{g.fillStyle='#1557b0';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(14,30,100,132);g.fillStyle='#111';g.fillRect(28,66,72,52);g.fillStyle='#fff';g.fillRect(36,76,24,20);g.fillRect(68,76,24,20);g.fillStyle='#111';g.fillRect(34,118,16,16);g.fillRect(78,118,16,16)};
function stop(s,d,signS,k=0,ht=2.75){const F=10.45*d+k,R=12.2*d+k,y=Y(s,11.3*d+k),white='#e2e6e6';
 const t=y+ht-2.75;// верх павильона поднимается вместе с ht
 ground(s-5,s+5,6.75*d+k,12.5*d+k,.222,'#8f8d88',tileTex);
 for(const a of[s-2.5,s+2.5])for(const o of[F,R])box(a-.12,a+.12,o-.12,o+.12,y,t+2.75,white);
 for(const o of[F,R])box(s-2.62,s+2.62,o-.13,o+.13,t+2.45,t+2.72,white);for(const a of[s-2.5,s+2.5])box(a-.13,a+.13,Math.min(F,R),Math.max(F,R),t+2.45,t+2.72,white);
 box(s-2.7,s+2.7,Math.min(F,R)-.2,Math.max(F,R)+.2,t+2.72,t+3.05,'#17191c');
 pane([s-2.4,R],[s+2.4,R],.35,2.35,y);for(const a of[s-2.5,s+2.5])pane([a,R],[a,R-d*1.2],.35,2.35,y);
 for(const a of[s-.8,s+.8])box(a-.04,a+.04,R-.04,R+.04,y,y+2.45,'#6d747a');
 box(s-2,s+2,R-d*.75-.22,R-d*.75+.22,y+.45,y+.52,'#5d4230');for(const a of[s-1.8,s+1.8])box(a-.05,a+.05,R-d*.75-.18,R-d*.75+.18,y,y+.45,'#24262a');
 plate(s-1.6,R-d*.08,1.55,.55,.75,0,(g,w,h)=>{g.fillStyle='#d9c92e';g.fillRect(0,0,w,h);g.fillStyle='#333';for(let i=0;i<6;i++)g.fillRect(14,30+i*24,100-i%2*30,8)});
 post(signS,7.3*d+k,2.9,.045,'#d8dad6');post(signS,7.3*d+k,.8,.05,'#1c1d20');plate(signS,7.3*d+k,3.25,.7,1.05,Math.PI/2,busSign);
 for(const a of[s-2.5,s+2.5])block(a-.12,a+.12,F-.12,F+.12,y+2.75);block(s-2.5,s+2.5,R-.08,R+.08,y+2.5)}
stop(142,1,137,WEST,3.4);// западная, за перекрёстком (снимки 174 и 468)
stop(58,-1,61.5);// восточная, встречная (снимок 188, вдали слева)
// рекламный щит у западной остановки
for(const s of[136.1,137.5])post(s,11.4+WEST,2.5,.05,'#8b9298');
plate(136.8,11.4+WEST,1.65,1.5,1.7,0,(g,w,h)=>{g.fillStyle='#14181c';g.fillRect(0,0,w,h);g.fillStyle='#2b6cb0';g.fillRect(0,0,w,28);g.fillStyle='#9ccc3c';g.beginPath();g.arc(20,46,9,0,7);g.fill();g.fillStyle='#e8e8e8';for(const y of[44,66,80,128])g.fillRect(36,y,76,6);g.font='800 34px Arial';g.textAlign='center';g.fillText('ГАГАРИНА',w/2,170,w-8)});
// синяя колонка у юго-западного угла
post(122,15.5,1.1,.09,'#2a62a8');
// бордюры с чёрно-белой покраской: у западной остановки и на восточной стороне перед перекрёстком
for(const[s0,s1,o]of[[123,156,6.68+WEST],[68,86,-6.68]])for(let s=s0,i=0;s<s1;s+=1,i++)at(s,s+1,o-.1,o+.1,-.05,.27,i%2?'#1d1e20':'#e4e3dd');

/* ---------- Мира за перекрёстком с 40 лет ВЛКСМ (снимки 468 и 174) ---------- */
// проезжая часть обрывалась сразу за переходом (s 130): продолжение, разметка, тротуар остановки
{const Bg=mkB();drapedPoly([W(129,-4.4),W(235,-4.4),W(235,8.62),W(129,8.62)],.1,4,4,Bg);const m=new THREE.Mesh(geoFrom(Bg.p,Bg.u),roadMat('#4a4c4f',asfGrain,1,.92,1));m.receiveShadow=true;scene.add(m)}
for(let s=133;s<232;s+=8)at(s,s+3,2.03,2.17,.09,.115,'#dddbd3');
ground(123,137,8.6,12.5,.222,'#8f8d88',tileTex);
// опиленные стволы по обеим сторонам
for(const[s,o]of[[136,-7.2],[143,-7.6],[149,-7],[157,-7.5],[164,-7.1],[172,-7.8],[181,-7.2],[190,-7.6],[154,10.4],[161,10.9],[168,10.2],[177,11],[186,10.5],[196,10.8]]){const y=Y(s,o),h=3.6+(s%5)*.25;beam([s,y-.1,o],[s,y+h,o],.2,'#3f3933');at(s-.22,s+.22,o-.22,o+.22,0,1.1,'#d9d6cc');
 for(const[ds,dy,dz]of[[-.8,1.4,-.3],[.6,1.7,.4],[.1,2,-.5],[-.3,1.1,.7]])beam([s,y+h-.3,o],[s+ds,y+h+dy,o+dz],.05,'#4a4038')}
// деревянная опора с фонарём за остановкой
{const s=150.6,o=11,y=Y(s,o);beam([s,y-.2,o],[s,y+8.4,o],.12,'#4e453b');beam([s,y+8.4,o],[s,y+9,o-1.6],.05,'#8f969c');box(s-.16,s+.16,o-2.1,o-1.5,y+8.9,y+9.07,'#3b3f44')}

/* ---------- север перекрёстка, западная сторона (снимок 116) ---------- */
fence(56,88,24.5,2,'#2c5c44',null,2.5);
// дом с зелёной крышей — в photo-fit/p1164402297316050.js
ground(46,66,6.7,8.25,.115,'#6b5c47');// раскисшая обочина

/* ---------- юго-западный угол (снимок 468) ---------- */
fence(123,130,20,2,'#27503e',null,2.5);
for(const s of[124,126.2])at(s,s+1.3,19.9,19.94,1.1,1.55,'#dfe6ee');

/* ---------- восточная сторона ---------- */
// светлый дом за деревьями (контур из OSM), синие ворота
{const g=house(29,39,-27,-18.5,4,'#d8d2c0','#5d6064',{rh:2});windows([31,34,37],-18.5,1,g,1,2.4,1)}
at(23,27,-18.6,-18.4,0,2,'#3f7fae');

{const G=new THREE.Group();G.name='mira-photo-1';scene.add(G);
 const ms={plain:new THREE.MeshStandardMaterial({roughness:.8}),wall:wallMat('mira188-east-light-wall','#fff'),roof:wallMat('mira188-east-muted-roof','#fff'),glass:facadePane('mira188-east-window-glass',1,false)};
 for(const m of skinBatches(B,k=>k==='#d8d2c0'?'wall':k==='#5d6064'?'roof':k==='#1d2a33'?'glass':'plain',ms,'mira1'))G.add(m)}

/* ---------- деревья и машины ---------- */
{const F=(globalThis.floraSpots??=[]),tree=(kind,s,o,h)=>{const[x,z]=W(s,o);F.push([kind,+x.toFixed(1),+z.toFixed(1),h])};
 // восточная сторона: плотный ряд крупных деревьев в газоне и за тротуаром
 for(const[s,h]of[[-4,10],[4,11],[19,11],[27,10],[35,11],[44,10]])tree('maple',s,-7.6,h);
 for(const[s,o,h]of[[0,-11.5,9],[9,-12,11],[23,-11.3,9],[40,-11.6,10],[49,-12.5,9],[68,-13,11]])tree('maple',s,o,h);
 // западная: деревья за островком, ряд крупных стволов перед перекрёстком, молодой сад до забора
 for(const[s,o,h]of[[24,11.2,10],[31,11,11],[39,11.4,10],[47,11,9],[54,11.2,9],[70,11.3,13],[76,12,13],[83,11.7,12],[87,12.6,11]])tree('maple',s,o,h);
 for(const[s,o]of[[60,16],[64,20],[68,15],[72,19],[74,22.5],[78,16],[80,21],[84,17],[86,22],[66,13.8],[89,19]])tree('maple',s,o,5);
 tree('spruce',128,16.5,9);
 const C=(globalThis.carSpots??=[]),head=Math.atan2(-.862,.507);
 for(const s of[16,20.5]){const[x,z]=W(s,-14.2);C.push([x,z,head])}}
