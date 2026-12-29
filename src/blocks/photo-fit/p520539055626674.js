// Здания по снимку Mapillary 520539055626674 (26.01.2021): вид через Мира на киоск ключей и торговые ряды.
// Камера подгонки: GPS снимка, азимут 285° (в источнике 274,7°), наклон −0,4°, вертикальный угол 41°, высота 1,7 м.
// Места вдоль улицы заданы столбцами пикселей кадра. Подробно: docs/photo-fit/520539055626674.md
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {M,blockFoot,glowM} from '../../landmarks/common.js';
import {facadePanel,wallMat,sheetMat,boxGeo,planeGeo,glassRect} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='photo-fit-520539055626674';scene.add(root);
 // ось Мира, как в mira-photo-7.js; off > 0 — к западу
 const AX=[[-124,-658],[-101,-608],[-79,-560],[-65,-529]];
 const road=(z,off)=>{let i=0;while(i<AX.length-2&&z>AX[i+1][1])i++;const a=AX[i],b=AX[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];
  return[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])-u[1]*off,z+u[0]*off]};
 const CAM=[-53.2,-549.7],HEAD=285*Math.PI/180,F=770;
 // точка на прямой a–b, видимая в столбце sx снимка
 const hit=(sx,a,b)=>{const t=HEAD+Math.atan((sx-512)/F),d=[Math.sin(t),-Math.cos(t)],e=[b[0]-a[0],b[1]-a[1]];
  const k=((a[0]-CAM[0])*d[1]-(a[1]-CAM[1])*d[0])/(e[1]*d[0]-e[0]*d[1])*-1;return[a[0]+e[0]*-k,a[1]+e[1]*-k]};

 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const mats={},C=c=>mats[c]??=(c==='#6e1c22'?facadePanel('mira-key-kiosk-red-panel',c):['#d6b86e','#d9d8d1','#c9c6ba'].includes(c)?wallMat('mira2021-row-wall-'+c.slice(1),c):c==='#6e2c2a'?sheetMat('mira2021-rear-red-sheet',c):M(c,{roughness:.8,side:THREE.DoubleSide}));
 const fascias={},fasciaMat=c=>fascias[c]??=sheetMat('mira2021-fascia-'+c.slice(1),c,c==='#3a465c');
 const bx=(g,w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,C(c)),C(c));o.position.set(x,y,z);return add(g,o)};
 const txt=(c,t,x,y,px,col,mw,st=800)=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`${st} ${px}px "Golos Text",Arial,sans-serif`;c.fillText(t,x,y,mw)};
 const panel=(g,w,h,x,y,z,draw,res=80)=>{const t=canvasTex(draw,Math.min(1024,Math.round(w*res)),Math.max(32,Math.round(h*res)),true,false);
  const m=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.65});m.userData.k=.25;glowM.push(m);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.receiveShadow=true;g.add(q);return q};
 // дом по линии фасада a (левый край на снимке) → b; z группы — к камере
 const house=(a,b,D,h,wall)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=Math.min(H(...a),H(...b),H(x,z))+.18;
  const g=new THREE.Group();g.position.set(x,y,z);const ry=g.rotation.y=Math.atan2(a[1]-b[1],b[0]-a[0]);root.add(g);
  if(wall){bx(g,L,h+.6,D,wall,0,(h-.6)/2,-D/2-.02);for(let s=-L/2+1.5;s<L/2;s+=3)blockFoot(x+Math.cos(ry)*s-Math.sin(ry)*D/2,z-Math.sin(ry)*s-Math.cos(ry)*D/2,Math.min(D/2,2.5),h+.5)}
  const loc=p=>(p[0]-x)*Math.cos(ry)-(p[1]-z)*Math.sin(ry);
  return{g,L,a,b,X:sx=>loc(hit(sx,a,b))}};
 // фасад высотой h: столбцы — пиксели кадра, высоты — метры
 const facade=(o,h,draw)=>panel(o.g,o.L,h,0,h/2,.012,(c,w,hh)=>{
  const X=sx=>(o.X(sx)/o.L+.5)*w,Y=m=>(1-m/h)*hh;
  const R=(s0,s1,m0,m1,col)=>{c.fillStyle=col;c.fillRect(X(s0),Y(m1),X(s1)-X(s0),Y(m0)-Y(m1))};
  R.glass=(s0,s1,m0,m1,k)=>glassRect(c,X(s0),Y(m1),X(s1),Y(m0),k);
  draw(c,R,X,Y)},110);
 const glass=(R,s0,s1,m0,m1,n=2,frame='#e6e5df')=>{R(s0,s1,m0,m1,frame);const k=(s1-s0)/n;for(let i=0;i<n;i++){R.glass(s0+i*k+.8,s0+(i+1)*k-.8,m0+.07,m1-.07,i)}};
 // наклонный фриз-кровля: от y0 (вынесен вперёд) до y1 (у стены)
 const fascia=({g,L},y0,y1,col)=>{const q=new THREE.Mesh(planeGeo(L+.1,Math.hypot(y1-y0,.55),fasciaMat(col)),fasciaMat(col));q.position.set(0,(y0+y1)/2,.3);q.rotation.x=-Math.atan2(.55,y1-y0);add(g,q);
  bx(g,L+.1,.1,.6,col,0,y0,.3);bx(g,L+.1,.08,.5,col,0,y1,-.2)};
 const WHITE='#d9d8d1',BLUE='#1f55ad';

 /* ---------- киоск «Изготовление ключей» ---------- */
 {const o=house(hit(175,road(-549,12.2),road(-555,12.2)),hit(256,road(-549,12.2),road(-555,12.2)),2.3,2.7,'#6e1c22');
  facade(o,2.7,(c,R)=>{R(175,256,0,2.7,'#6e1c22');R(175,256,1.25,2.2,'#1d2024');glass(R,213,237,1.3,1.95,1,'#e8e8e4');R(177,210,1.35,2.05,'#34363a');R(175,256,1.18,1.25,'#3a1216');R(175,256,0,.12,'#3a2a2a')});
  bx(o.g,o.L+.3,.16,2.8,'#2c2224',0,2.76,-1.05);
  panel(o.g,o.L*.98,.5,0,2.55,.2,(c,w,h)=>{c.fillStyle='#b4281e';c.fillRect(0,0,w,h);txt(c,'ИЗГОТОВЛЕНИЕ КЛЮЧЕЙ',w/2,h/2,h*.68,'#ffd23a',w*.94)},100)}

 /* ---------- жёлтый одноэтажный дом за киоском ---------- */
 {const l=[road(-544,17),road(-561,17)],o=house(hit(197,...l),hit(296,...l),6,3.6,'#d6b86e');
  bx(o.g,o.L+.2,.16,6.3,'#e9e4d2',0,3.68,-3);
  facade(o,3.6,(c,R)=>{R(197,296,0,3.6,'#d6b86e');R(197,296,0,.35,'#8d8578')});
  const x0=o.X(257),x1=o.X(288);panel(o.g,x1-x0,.95,(x0+x1)/2,1.95,.04,(c,w,h)=>{c.fillStyle='#eef0ec';c.fillRect(0,0,w,h);c.fillStyle='#2a3038';
   for(const[y,n]of[[.14,3],[.44,3],[.72,1]])for(let i=0;i<n;i++)c.fillRect(w*(.06+i*.9/n),h*y,w*(.8/n),h*(n>1?.18:.14))})}

 /* ---------- ряд с синей кровлей: «Мотоблоки», проход на рынок ---------- */
 {const o=house(hit(295,road(-550,14),road(-560,14)),hit(603,road(-568,14),road(-580,14)),2,3.4,WHITE);
  // задняя часть начинается дальше от торца, чтобы за киоском был виден жёлтый дом
  {const x0=o.X(390),x1=o.X(603);bx(o.g,x1-x0,3.4,3,WHITE,(x0+x1)/2,1.7,-3.5)}
  facade(o,2.4,(c,R)=>{R(295,603,0,2.4,WHITE);R(295,603,0,.2,'#8a867d');
   R(352,363,0,2.05,'#2b4f8f');glass(R,366,385,.75,1.95,3);R(386,395,.1,2.1,'#8c2328');R(388,393,1.3,1.6,'#d8d4cc');
   glass(R,401,429,0,2.05,4,'#b9bab4');R(429,463,.75,2.05,'#3a2226');for(const m of[1.55,1.25])R(433,458,m,m+.12,'#9a8a86');
   glass(R,489,519,0,2.1,3);R(486,522,2.14,2.34,'#4f8f86');R(522,545,0,2.4,'#e2e1da');
   R(545,603,0,2.3,'#1c1e20');R(545,603,1.95,2.15,'#55524e');R(548,568,.75,.85,'#8a6a48');for(const s of[550,558,566])R(s,s+1.5,0,.75,'#5a4634');
   for(const[s,col]of[[550,'#a8763a'],[556,'#8c3a2c'],[561,'#b9a14c'],[574,'#4a5a6a'],[590,'#6a3030']])R(s,s+5,.85,1.15,col)});
  fascia(o,2.32,3.45,BLUE);
  // мотоблоки у стены
  for(const s of[409,421,432]){const x=o.X(s);bx(o.g,.55,.32,.5,'#9c2a26',x,.42,.55);bx(o.g,.12,.36,.4,'#17191b',x-.22,.18,.55);bx(o.g,.12,.36,.4,'#17191b',x+.22,.18,.55);bx(o.g,.06,.5,.06,'#24282b',x,.75,.45)}
  // козырёк над проходом
  {const x0=o.X(543),x1=o.X(603),q=bx(o.g,x1-x0,.06,1.3,'#4c4a47',(x0+x1)/2,2.14,.6);q.rotation.x=.18}
  // щит «Мотоблоки» с рисунками техники
  {const x0=o.X(380),x1=o.X(456);panel(o.g,x1-x0,.95,(x0+x1)/2,2.87,.68,(c,w,h)=>{c.fillStyle='#e6e4dc';c.fillRect(0,0,w,h);txt(c,'МОТОБЛОКИ',w*.29,h*.22,h*.34,'#22252a',w*.54,900);
    for(const[x,y,r,col]of[[.12,.68,.16,'#8c8f92'],[.3,.7,.2,'#5a5e62'],[.52,.58,.22,'#7a6a5a'],[.72,.45,.2,'#4a4e52'],[.88,.68,.17,'#8a3a30']]){c.fillStyle=col;c.fillRect(w*x-h*r,h*y-h*r*.6,h*r*2,h*r*1.2);c.fillStyle='#222426';for(const s of[-1,1]){c.beginPath();c.arc(w*x+s*h*r*.7,h*y+h*r*.7,h*r*.4,0,7);c.fill()}}},100).rotation.x=-.45}
  // тёмно-красная двускатная кровля за фризом и вытяжки
  {const x0=o.X(385),x1=o.X(560),w=x1-x0;for(const s of[-1,1]){const q=bx(o.g,w,.06,2.4,'#6e2c2a',(x0+x1)/2,3.65,-2.4+s*1.1);q.rotation.x=s*.2}
   for(const sx of[421,471]){const x=o.X(sx);bx(o.g,.45,1.1,.45,'#8d9092',x,4.3,-2.4);bx(o.g,.62,.22,.62,'#6c7072',x,4.95,-2.4)}}}

 /* ---------- соседний ряд с тёмной кровлей ---------- */
 // ближняя часть и высоты — по более крупному кадру 220925209467322 того же дня (его камера: x −75,3, z −557,8,
 // азимут 325°), дальний конец — по столбцам 520539055626674. Фриз 3,05–4,45 м, тёмно-синий, с горизонтальными рёбрами
 {const a=hit(603,road(-568,14),road(-580,14)),b=hit(802,road(-590,14),road(-600,14)),o=house(a,b,6,4.4,'#c9c6ba');
  facade(o,3.1,(c,R,X,Y)=>{R(603,802,0,3.1,'#c9c6ba');R(603,802,0,.2,'#85817a');
   // доля длины ряда, видимая в столбце sx кадра 220925209467322
   const S=sx=>{const t=325*Math.PI/180+Math.atan((sx-512)/770),d=[Math.sin(t),-Math.cos(t)],e=[b[0]-a[0],b[1]-a[1]];
    return((a[0]+75.3)*d[1]-(a[1]+557.8)*d[0])/(e[1]*d[0]-e[0]*d[1])},x0=X(603),W=X(802)-x0;
   const Q=(s0,s1,m0,m1,col)=>{c.fillStyle=col;const u=x0+S(s0)*W;c.fillRect(u,Y(m1),x0+S(s1)*W-u,Y(m0)-Y(m1))};
   Q.glass=(s0,s1,m0,m1,k)=>glassRect(c,x0+S(s0)*W,Y(m1),x0+S(s1)*W,Y(m0),k);
   const win=(s0,s1,m0,m1,n,rows=2)=>{Q(s0,s1,m0,m1,'#e6e5df');const k=(s1-s0)/n;for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const h=(m1-m0)/rows;Q.glass(s0+i*k+1,s0+(i+1)*k-1,m0+j*h+.07,m0+(j+1)*h-.07,i+j)}};
   win(1,68,0,2.5,4,1);Q(75,80,1.55,1.9,'#a8343a');Q(83,113,.85,2.45,'#8f8c82');Q(85,111,.95,2.35,'#5f5b53');
   win(134,160,.9,2.3,2);Q(178,194,0,2.35,'#d6d5cf');Q(181,191,.08,2.27,'#2c3034');
   win(200,232,.3,2.35,3);win(239,255,.35,2.25,2);Q(273,290,0,2.3,'#232628');
   for(const s of[128,166,196,236,263])Q(s,s+2.5,1.95,2.2,'#2a2826');
   // дальний конец (за синим корпусом на том кадре)
   glass(R,755,766,.75,2.1,2);R(777,789,0,2.3,'#2a2826')});
  fascia(o,3.05,4.45,'#3a465c');
  // Горизонтальные рёбра в метрической карте (не отдельные планки на всю длину).
 }

 /* ---------- щит «Набор индейки» на правом конце «Продуктов» ---------- */
 {const o=house(road(-541.1,13.7),road(-551.7,14.5),0,0),x0=o.X(146),x1=o.X(178);
  panel(o.g,x1-x0,1.3,(x0+x1)/2,3.35,.02,(c,w,h)=>{c.fillStyle='#eeece4';c.fillRect(0,0,w,h);txt(c,'НАБОР ИНДЕЙКИ',w/2,h*.14,h*.14,'#8c2328',w*.94);
   c.fillStyle='#8a5a34';c.beginPath();c.ellipse(w*.36,h*.56,w*.27,h*.2,-.3,0,7);c.fill();c.fillStyle='#a8232a';c.fillRect(w*.77,h*.4,w*.09,h*.46);c.beginPath();c.moveTo(w*.69,h*.42);c.lineTo(w*.815,h*.24);c.lineTo(w*.94,h*.42);c.fill();c.fillRect(w*.08,h*.86,w*.78,h*.06)},100)}
}
