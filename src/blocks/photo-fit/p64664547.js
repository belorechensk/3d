// Дом станичного комитета (DB 454), облик 25.10.2017 (кадр commons-64664547): стены без крыши под зелёной сеткой,
// арочные бровки над проёмами, белые угловые лопатки, щит «Продажа», красный забор, остановка, кирпичная стена справа.
// Точки заданы пикселями кадра и переносятся на вертикальные плоскости лучом из подобранной камеры. Это не обмер.
import {THREE} from '../../core/loader.js';
import {DB} from '../../data/db.js';
import {ll,parse} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {geoFrom} from '../../core/draping.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

const P=parse(DB.trim().split('\n')[454].split('|')[1]),y0=Math.max(...P.map(p=>H(...p))),low=Math.min(...P.map(p=>H(...p)))-.4;
const g=new THREE.Group();
// камера кадра (кадр 1024×768)
const [cx,cz]=ll(44.76654597,39.86631466),cy=H(cx,cz)+1.7,hd=147.89*Math.PI/180,pt=4.78*Math.PI/180,f=384/Math.tan(50.09*Math.PI/360);
const Fw=[Math.sin(hd)*Math.cos(pt),Math.sin(pt),-Math.cos(hd)*Math.cos(pt)],Rt=[Math.cos(hd),0,Math.sin(hd)],Up=[-Math.sin(hd)*Math.sin(pt),Math.cos(pt),Math.cos(hd)*Math.sin(pt)];
// главный фасад: A — левый (на кадре) угол, u — вдоль вправо, n — наружу, к камере
const A=P[1],B=P[0],L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L];let n=[-u[1],u[0]];if((cx-A[0])*n[0]+(cz-A[1])*n[1]<0)n=[u[1],-u[0]];
const ry=Math.atan2(n[0],n[1]),D=(cx-A[0])*n[0]+(cz-A[1])*n[1];
const at=(s,o)=>[A[0]+u[0]*s+n[0]*o,A[1]+u[1]*s+n[1]*o];
// пиксель кадра → [s вдоль фасада, высота над y0] на плоскости в o метрах перед фасадом
const px=(x,y,o=0)=>{const d=[0,1,2].map(i=>Fw[i]*f+Rt[i]*(x-512)+Up[i]*(384-y)),t=(o-D)/(d[0]*n[0]+d[2]*n[1]),X=cx+d[0]*t,Z=cz+d[2]*t;return[(X-A[0])*u[0]+(Z-A[1])*u[1],cy+d[1]*t-y0]};
const add=(o,s,y,off,rz=0)=>{const p=at(s,off);o.position.set(p[0],y0+y,p[1]);o.rotation.order='YXZ';o.rotation.set(0,ry,rz);g.add(o);return o};
const box=(w,h,d,m,s,y,off,rz=0)=>add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),s,y,off,rz);
// прямоугольник по углам кадра
const rect=(x1,y1,x2,y2,m,o,d=.06,po=o)=>{const a=px(x1,y1,po),b=px(x2,y2,po);return box(Math.abs(b[0]-a[0]),Math.abs(a[1]-b[1]),d,m,(a[0]+b[0])/2,(a[1]+b[1])/2,o)};
// брус между двумя пикселями
const bar=(x1,y1,x2,y2,h,d,m,o)=>{const a=px(x1,y1,o),b=px(x2,y2,o);return box(Math.hypot(b[0]-a[0],b[1]-a[1]),h,d,m,(a[0]+b[0])/2,(a[1]+b[1])/2,o,Math.atan2(b[1]-a[1],b[0]-a[0]))};
let seed=4547;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const flat=(c,o={})=>M(c,{roughness:.92,...o});
const net=flat('#3f8a85'),netD=flat('#2f6d6b'),netL=flat('#57a19a'),white=flat('#d9d5c8'),whiteD=flat('#b9b5a8'),brick=flat('#7a4434',{side:THREE.DoubleSide}),dark=flat('#2a2624'),metal=flat('#3c6566',{metalness:.4,roughness:.6});

/* ---------- стены ---------- */
const H0=px(505,268)[1];
// кладка под сеткой: холст натянут на фасад, координаты рисунка — пиксели кадра
const tex=(draw,s0,s1,h)=>canvasTex((c,w,hh)=>{const k=(x,y)=>{const [s,v]=px(x,y);return[(s-s0)/(s1-s0)*w,(h-v)/(h+1.6)*hh]};draw(c,w,hh,k)},1024,512,true,false);
const facadeTex=tex((c,w,h,k)=>{const poly=(pts,fill)=>{c.fillStyle=fill;c.beginPath();pts.forEach((p,i)=>{const q=k(...p);i?c.lineTo(...q):c.moveTo(...q)});c.closePath();c.fill()};
  c.fillStyle='#46928c';c.fillRect(0,0,w,h);
  // швы кирпича, просвечивающие сквозь сетку (сильнее в верхней части)
  for(let y=264;y<580;y+=6){const top=y<352;for(let x=130;x<880;x+=13){const q=k(x+(y%12?6:0),y),v=R();c.fillStyle=v<(top?.45:.18)?`rgba(18,44,44,${(top?.5:.24)*R()+.08})`:v>.9?'rgba(200,225,215,.22)':'rgba(0,0,0,0)';c.fillRect(q[0],q[1],14,4)}}
  // светлая штукатурка: у левого проёма, между вторым и третьим окном, у правых окон
  poly([[196,356],[218,354],[218,410],[206,412]],'rgba(214,222,206,.8)');poly([[273,362],[285,372],[281,452],[273,452]],'rgba(150,200,190,.6)');
  poly([[362,360],[376,358],[376,452],[345,452]],'rgba(222,218,202,.9)');poly([[522,362],[543,356],[541,452],[500,452]],'#d5d0c0');
  poly([[596,360],[606,372],[590,452],[584,452]],'rgba(214,222,206,.55)');poly([[780,352],[794,358],[786,380],[780,404]],'rgba(226,224,210,.85)');
  // ступенчатые следы кладки между окнами
  c.strokeStyle='rgba(22,70,70,.75)';c.lineWidth=4;for(let i=0;i<6;i++){const a=k(470,376+i*12),b=k(499,376+i*12);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
  // складки и натяжения сетки
  for(const [a,b,al] of [[[160,285],[215,452],.28],[[285,350],[262,452],.35],[[335,352],[300,452],.3],[[372,356],[345,452],.35],[[432,362],[446,452],.3],[[497,366],[505,452],.3],[[612,358],[590,452],.45],[[640,300],[668,452],.18],[[708,352],[700,452],.3],[[790,356],[815,452],.4],[[862,275],[812,452],.45],[[330,280],[560,296],.15],[[600,284],[850,276],.18]]){
   const p=k(...a),q=k(...b);c.lineWidth=7;c.strokeStyle=`rgba(12,60,60,${al})`;c.beginPath();c.moveTo(...p);c.quadraticCurveTo((p[0]+q[0])/2+12,(p[1]+q[1])/2,...q);c.stroke();c.lineWidth=3;c.strokeStyle=`rgba(170,225,215,${al*.8})`;c.beginPath();c.moveTo(p[0]+8,p[1]);c.quadraticCurveTo((p[0]+q[0])/2+20,(p[1]+q[1])/2,q[0]+8,q[1]);c.stroke()}
  for(let i=0;i<2600;i++){c.fillStyle=R()<.5?'rgba(0,40,40,.13)':'rgba(190,235,225,.1)';c.fillRect(R()*w,R()*h,2+R()*9,2)}
 },0,L,H0);
const faceM=M('#ffffff',{map:facadeTex,roughness:.95,side:THREE.DoubleSide});
// передняя стена толщиной 0,45 м с настоящими проёмами
const HOLES=[[220,352,273,453],[376,354,431,453],[543,352,598,453],[713,352,779,453]];
{const S=new THREE.Shape();S.moveTo(0,low-y0);S.lineTo(L,low-y0);S.lineTo(L,H0);S.lineTo(0,H0);S.closePath();
 for(const [x1,y1,x2,y2] of HOLES){const a=px(x1,y1),b=px(x2,y2),h=new THREE.Path();h.moveTo(a[0],b[1]);h.lineTo(a[0],a[1]);h.lineTo(b[0],a[1]);h.lineTo(b[0],b[1]);h.closePath();S.holes.push(h)}
 const ge=new THREE.ExtrudeGeometry(S,{depth:.45,bevelEnabled:false}),p=ge.attributes.position,uv=ge.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/L,(p.getY(i)+1.6)/(H0+1.6));
 add(new THREE.Mesh(ge,faceM),0,0,-.45)}
// боковые и задняя стены — кадром не показаны, условный кирпич
P.forEach((a,i)=>{if(i===0)return;const b=P[(i+1)%P.length],q=[[a[0],low,a[1]],[b[0],low,b[1]],[b[0],y0+H0-.35,b[1]],[a[0],low,a[1]],[b[0],y0+H0-.35,b[1]],[a[0],y0+H0-.35,a[1]]];g.add(new THREE.Mesh(geoFrom(q.flat(),q.flatMap(v=>[(v[0]+v[2])/2,v[1]/2])),brick))});

/* ---------- проёмы ---------- */
// 1: пустой, за ним белая внутренняя стена с проёмом
rect(214,345,278,455,white,-1.5,.12);rect(252,368,268,420,dark,-1.42,.04,-1.42);rect(222,352,232,455,whiteD,-.25,.3,0);rect(225,372,272,377,whiteD,-.3,.1,0);
// 2: заложен кирпичом под сеткой
rect(374,352,433,455,netD,-.3,.08,0);for(let y=362;y<450;y+=8)rect(378,y,430,y+1.6,net,-.25,.02,0);
// 3: белый косяк, открытая кирпичная кладка, справа клок сетки
rect(541,350,600,455,flat('#4e3a2e'),-.4,.08,0);rect(542,352,556,455,white,-.2,.16,0);rect(555,398,558,455,dark,-.15,.1,0);
for(let y=356;y<450;y+=6)for(let x=557+(y%12?0:5);x<584;x+=11)rect(x,y,x+9,y+4,flat(['#8a6a52','#77564a','#9a8468','#5d4438'][R()*4|0]),-.34,.04,0);
{const a=px(586,354,-.05),b=px(603,354,-.05),c2=px(580,452,-.05),d=px(600,452,-.05),v=([s,y])=>{const p=at(s,-.05);return[p[0],y0+y,p[1]]};
 const q=[a,c2,d,a,d,b].map(v);g.add(new THREE.Mesh(geoFrom(q.flat(),q.flatMap((_,i)=>[i%2,i%3])),flat('#3f8a85',{side:THREE.DoubleSide})))}
// 4: кирпичная закладка за сеткой, сверху видна кладка
rect(712,351,780,455,netD,-.3,.08,0);for(let y=355;y<372;y+=5)for(let x=716;x<776;x+=12)rect(x,y,x+10,y+3.5,flat('#4d5c50'),-.24,.03,0);
rect(714,373,778,455,net,-.22,.02,0);
// арочные бровки с «ушками» и замковым камнем, откосы
for(const [x1,y1,x2] of HOLES){const c2=(x1+x2)/2,w=(x2-x1)/2+6;
 const pts=[[c2-w,y1-4],[c2-w*.6,y1-13],[c2,y1-17],[c2+w*.6,y1-13],[c2+w,y1-4]];
 for(let i=0;i<4;i++){bar(...pts[i],...pts[i+1],.17,.2,net,.08);bar(pts[i][0],pts[i][1]-6,pts[i+1][0],pts[i+1][1]-6,.07,.26,netL,.1)}
 for(const k of[-1,1]){const x=c2+k*(w+3);rect(x-6,y1-8,x+6,y1+10,netD,.09,.18,0);rect(x-9,y1-11,x+9,y1-7,netL,.11,.22,0)}
 rect(c2-5,y1-26,c2+5,y1-9,netL,.12,.22,0)}

/* ---------- карниз и венчающая рейка ---------- */
const run=(y1,y2,m,d,x1=145,x2=866)=>{const a=px(x1,(y1+y2)/2),b=px(x2,(y1+y2)/2),t=px(505,y1)[1]-px(505,y2)[1];box(b[0]-a[0],t,d,m,(a[0]+b[0])/2,px(505,(y1+y2)/2)[1],d/2)};
run(270,276,netD,.34);run(277,282,netL,.26);run(283,287,net,.18);run(298,303,net,.2);run(304,307,netD,.14);run(321,324,netL,.08);
for(let x=152;x<860;x+=8.4)rect(x,287,x+4.6,297,netD,.08,.14,0);
for(let x=149;x<862;x+=16)rect(x,276,x+9,278.5,net,.29,.06,0);
// металлическая обвязка поверх стены: два прогона и стойки
bar(141,270,872,259,.05,.08,metal,.38);bar(145,266,868,255,.025,.05,metal,.2);
for(let x=152;x<870;x+=24){const y=270-(x-141)*11/731;rect(x,y-7,x+3,y+4,metal,.3,.05,0)}
// сухие побеги на верху стены
for(let i=0;i<60;i++){const x=185+R()*120+(i%5===0?R()*520:0),y=268-(x-141)*11/731;bar(x,y,x+(R()-.5)*9,y-4-R()*11,.012,.012,flat('#8a7a66'),.05)}

/* ---------- углы: белые лопатки, торчащие кирпичи, рваная сетка ---------- */
for(let y=330,i=0;y<455;y+=9.3,i++)rect(i%2?826:821,y,858-(i%3),y+8,i%4?white:whiteD,.07,.16,0);
for(let y=455;y<545;y+=9.3)rect(824,y,857,y+8,white,.07,.16,0);
for(let y=328,i=0;y<410;y+=9.3,i++)rect(148+(i%2)*3,y,161+(i%3),y+8,i%3?white:whiteD,.06,.14,0);
for(let y=300,i=0;y<452;y+=9,i++)rect(858,y,864+(i%3)*2,y+7,i%2?brick:whiteD,-.1,.3,0);
const drape=(pts,m,o)=>{const v=pts.map(([x,y])=>{const [s,h]=px(x,y,o),p=at(s,o);return[p[0],y0+h,p[1]]}),q=[];for(let i=1;i<v.length-1;i++)q.push(v[0],v[i],v[i+1]);g.add(new THREE.Mesh(geoFrom(q.flat(),q.flatMap((_,i)=>[i%2,i%3])),m))};
const sheer=flat('#4a958f',{side:THREE.DoubleSide,transparent:true,opacity:.82});
drape([[842,268],[870,262],[846,330],[824,452],[804,452],[818,330]],flat('#3f8a85',{side:THREE.DoubleSide}),.2);
drape([[868,265],[873,285],[862,310],[858,300]],sheer,.22);drape([[858,305],[884,335],[905,346],[862,344]],sheer,.18);

/* ---------- щит «Продажа» (номер телефона не переносится) ---------- */
{const a=px(437,319,.4),b=px(539,364,.4),sign=canvasTex((c,w,h)=>{c.fillStyle='#d81f2a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 60px "Golos Text",Arial,sans-serif';c.fillText('ПРОДАЖА',w/2,h*.3,w*.94);
  // строка телефона — белыми чёрточками вместо цифр
  let x=16;for(const k of[1,3,3,2,2]){for(let i=0;i<k;i++){c.fillRect(x,h*.62,13,h*.22);x+=17}x+=10}},256,116,true,false);
 add(new THREE.Mesh(new THREE.PlaneGeometry(b[0]-a[0],a[1]-b[1]),M('#ffffff',{map:sign,roughness:.6})),(a[0]+b[0])/2,(a[1]+b[1])/2,.4)}

/* ---------- кирпичная стена справа (общая линия фасада) под обрывками сетки ---------- */
{const bm=M('#ffffff',{roughness:.95,map:canvasTex((c,w,h)=>{c.fillStyle='#6c3d30';c.fillRect(0,0,w,h);for(let j=0;j<32;j++)for(let i=-1;i<16;i++){c.fillStyle=['#8a4534','#7a3a2c','#96533c','#63342a'][R()*4|0];c.fillRect(i*w/16+(j%2)*w/32+1,j*h/32+1,w/16-2,h/32-2)}},256,256,true,false)});
 const solid=(x1,y1,x2,y2,m,o,d)=>rect(x1,y1,x2,y2,m,o,d,0);
 solid(860,352,975,600,bm,-.45,.4);solid(975,352,1040,408,bm,-.45,.4);solid(975,455,1040,600,bm,-.45,.4);solid(975,408,1040,455,dark,-.75,.1);
 bar(860,343,1042,348,.22,.55,flat('#4a302a'),-.42);bar(860,358,1042,362,.1,.5,flat('#8b5140'),-.4);
 drape([[862,334],[905,346],[1040,350],[1040,378],[935,382],[895,360],[864,352]],flat('#35605a',{side:THREE.DoubleSide,transparent:true,opacity:.75}),-.18);
 drape([[925,380],[945,384],[912,452],[896,452]],flat('#3f7a70',{side:THREE.DoubleSide,transparent:true,opacity:.8}),-.18)}

/* ---------- забор из красного профлиста, бордюр, знак и остановка перед домом ---------- */
const OF=D-13.3; // линия забора, м перед фасадом
const ground=(s,o)=>H(...at(s,o))-y0;
{const red=flat('#a9203a',{roughness:.55,metalness:.25}),rib=flat('#8a1830',{roughness:.55,metalness:.25}),curb=flat('#c9c7bf');
 const run2=(x1,x2)=>{const s0=px(x1,500,OF)[0],s1=px(x2,500,OF)[0],N=Math.ceil((s1-s0)/1.15),w=(s1-s0)/N,top=px((x1+x2)/2,442,OF)[1];
  for(let i=0;i<N;i++){const s=s0+(i+.5)*w,gy=ground(s,OF)+.06,h=top-gy;box(w,h,.05,red,s,gy+h/2,OF);for(let k=0;k<5;k++)box(.06,h,.03,rib,s-w/2+(k+.5)*w/5,gy+h/2,OF+.04);box(w,.04,.08,rib,s,top,OF);box(w-.03,.2,.3,curb,s,ground(s,OF+.25)+.08,OF+.25)}};
 run2(-60,108);run2(352,1090);
 // знак «Парковка для инвалидов»
 const sign=canvasTex((c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#1c50b4';c.fillRect(6,6,w-12,116);c.fillStyle='#fff';c.font='900 100px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('P',w/2,68);
  c.strokeStyle='#151515';c.lineWidth=7;c.beginPath();c.arc(62,163,17,0,7);c.stroke();c.beginPath();c.moveTo(56,134);c.lineTo(60,160);c.lineTo(80,160);c.lineTo(90,180);c.stroke();c.fillStyle='#151515';c.beginPath();c.arc(55,133,6,0,7);c.fill()},128,192,true,false);
 const a=px(463,449,OF+.12),b=px(499,504,OF+.12);add(new THREE.Mesh(new THREE.PlaneGeometry(b[0]-a[0],a[1]-b[1]),M('#ffffff',{map:sign,roughness:.6})),(a[0]+b[0])/2,(a[1]+b[1])/2,OF+.12)}
{const grey=flat('#aeb1ae',{metalness:.35,roughness:.6}),greyD=flat('#83878a',{metalness:.35,roughness:.6}),roof=flat('#3c3e41',{metalness:.5,roughness:.45}),bench=flat('#4d1f22'),paper=flat('#dcdcd6');
 const s=x=>px(x,500,OF)[0],s0=s(110),s1=s(352),top=px(230,437,OF)[1],gy=Math.min(ground(s0,OF+1),ground(s1,OF+1)),w=s1-s0,mid=(s0+s1)/2,h=top-gy;
 box(w,h,.06,grey,mid,gy+h/2,OF+.05);for(const x of[148,252,336])box(.07,h,.05,greyD,s(x),gy+h/2,OF+.1);
 for(const x of[110,352])box(.06,h,.75,grey,s(x),gy+h/2,OF+.45);box(s(148)-s0,h,.05,greyD,(s0+s(148))/2,gy+h/2,OF+.82);
 for(const x of[112,331])box(.09,h,.09,paper,s(x),gy+h/2,OF+1.15);
 // выгнутая крыша
 for(let i=0;i<5;i++){const o=OF+.1+i*.3,drop=[.04,0,0,.05,.13][i];box(w+.3,.07,.34,roof,mid,top+.34-drop,o)}
 box(w+.3,.26,.05,roof,mid,top+.1,OF+1.4);box(w+.35,.05,.08,greyD,mid,top-.04,OF+1.42);
 for(const x of[110,352])box(.08,.36,1.35,roof,s(x),top+.15,OF+.72);
 box(s(250)-s(142),.09,.36,bench,(s(142)+s(250))/2,gy+.5,OF+.36);for(const x of[150,243])box(.07,.46,.3,roof,s(x),gy+.24,OF+.36);
 for(const [x,y,ww,hh] of[[266,451,18,13],[290,466,12,6],[210,458,9,5],[338,470,8,10]])rect(x,y,x+ww,y+hh,paper,OF+.13,.01,OF+.13)}

const model=bake(g);model.name='dom-stanichnogo-komiteta';
model.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true}});
LM.add(model);
