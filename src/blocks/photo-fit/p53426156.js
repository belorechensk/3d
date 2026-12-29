// Снимки Wikimedia Commons 09.09.2010 (Victor Belousov, CC BY 3.0), только как референс: 53426156 — два двухэтажных
// дома с фронтонами к площади (DB 447 и 444); 53426063 и 53426080 — низкая застройка перед гостиницей (DB 425).
// Вывески и рекламу не переносим. Размеры оценены по кадру. См. docs/photo-fit/53426156.md.
import {THREE} from '../../core/loader.js';
import {DB} from '../../data/db.js';
import {inPoly,parse} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {geoFrom} from '../../core/draping.js';
import {GM,LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';
import {sidingMap,blockMap,profile,boxMetric,quadMetric,material,glass} from '../square-photo-materials.js';

const lines=DB.trim().split('\n'),g=new THREE.Group();
const poly=i=>parse(lines[i].split('|')[1]);
const sides=P=>P.map((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(inPoly(m[0]+n[0]*.3,m[1]+n[1]*.3,P))n=[-n[0],-n[1]];
  const ry=Math.atan2(n[0],n[1]),u=[Math.cos(ry),-Math.sin(ry)];return{L,m,n,ry,at:(s,o)=>[m[0]+u[0]*s+n[0]*o,m[1]+u[1]*s+n[1]*o]}});
const box=(e,w,h,d,mat,s,y,o)=>{const p=e.at(s,o),geo=new THREE.BoxGeometry(w,h,d);if(mat.userData.metric)boxMetric(geo,...mat.userData.metric);const b=new THREE.Mesh(geo,mat);b.position.set(p[0],y,p[1]);b.rotation.y=e.ry;g.add(b)};
const face=(pts,mat)=>{const ids=pts.length===3?[0,1,2]:[0,1,2,0,2,3];g.add(new THREE.Mesh(geoFrom(ids.flatMap(i=>pts[i]),mat.userData.metric?(pts.length===3?quadMetric(pts[0],pts[1],pts[2],pts[2],...mat.userData.metric).slice(0,6):quadMetric(...pts,...mat.userData.metric)):ids.flatMap(i=>[(pts[i][0]+pts[i][2])/3,pts[i][1]/3])),mat))};
const v=(e,s,y,o=0)=>{const p=e.at(s,o);return[p[0],y,p[1]]};
const panes=[0,1,2].map(i=>glass('square-gables',i)),pane=panes[0];let paneIndex=0;
const white=M('#eeede6',{roughness:.75});
const win=(e,s,y,w,h,off=0)=>{box(e,w+.18,h+.18,.08,white,s,y,.04+off);box(e,w,h,.06,panes[paneIndex++%3],s,y,.08+off);box(e,.07,h,.05,white,s,y,.11+off);box(e,w,.07,.05,white,s,y+h*.2,.11+off)};

// двухэтажный дом под двускатной крышей, фронтон к площади (на восток)
function house(i,{wall,roof,trim,arch}){
 const P=poly(i),E=sides(P),ys=P.map(p=>H(...p)),low=Math.min(...ys)-.4,y0=Math.max(...ys),eave=y0+6.1,ridge=eave+2.9;
 const ends=E.filter(e=>e.L<12.5).sort((a,b)=>b.n[0]-a.n[0]),front=ends[0],rear=ends[1];
 const doorMat=M('#485359',{roughness:.55}),baseStone=material('db444-light-block-base','#ecebe4',blockMap,[1.5,.9],{side:THREE.DoubleSide});
 for(const e of E){
  box(e,e.L+.02,eave-low,.22,wall,0,(eave+low)/2,-.1);
  box(e,e.L+.1,.5,.1,trim,0,y0+.2,.04);
  for(const s of[-e.L/2+.1,e.L/2-.1])box(e,.22,eave-y0,.1,trim,s,(eave+y0)/2,.05);
  if(e===front)continue;
  const n=Math.floor((e.L-1)/3.2);for(const y of[1.75,4.6])for(let k=0;k<n;k++)win(e,(k-(n-1)/2)*3.2,y0+y,1.1,1.45);
 }
 const half=front.L/2,flip=(front.at(1,0)[0]-front.m[0])*(rear.at(1,0)[0]-rear.m[0])+(front.at(1,0)[1]-front.m[1])*(rear.at(1,0)[1]-rear.m[1])>0?1:-1;
 for(const e of[front,rear])face([v(e,-half,eave,.02),v(e,half,eave,.02),v(e,0,ridge,.02)],wall);
 for(const k of[-1,1]){
  face([v(front,k*(half+.45),eave-.2,.4),v(rear,k*flip*(half+.45),eave-.2,.4),v(rear,0,ridge+.08,.4),v(front,0,ridge+.08,.4)],roof);
  const L=Math.hypot(half+.45,ridge-eave+.28),p=front.at(k*(half+.45)/2,.42),o=new THREE.Mesh(new THREE.BoxGeometry(L,.16,.1),white);
  o.position.set(p[0],(eave-.2+ridge+.08)/2,p[1]);o.rotation.order='YXZ';o.rotation.set(0,front.ry,-k*Math.atan2(ridge-eave+.28,half+.45));g.add(o);
 }
 // Только фронтон, видимый на снимке 53426156. Остальные стороны сохранены.
 if(arch){
  // Три широких окна верхнего этажа, вертикальные зелёные полосы продолжаются до крыши.
  for(const k of[-1,0,1])win(front,k*front.L*.30,y0+4.42,1.82,1.68);
  for(const s of[-half+.20,-half*.33,half*.33,half-.20]){
   const top=eave+(ridge-eave)*(1-Math.abs(s)/half);
   box(front,.31,top-y0,.10,trim,s,(top+y0)/2,.075);
  }
  // Стеклянный вход и соседняя витрина, без исторической рекламы.
  box(front,1.6,2.40,.11,white,-half*.19,y0+1.20,.13);
  box(front,1.38,2.18,.08,panes[1],-half*.19,y0+1.2,.20);
  box(front,.065,2.18,.04,white,-half*.19,y0+1.2,.25);
  for(const s of[-half*.69,half*.43])win(front,s,y0+1.8,1.55,1.82);
  box(front,front.L+.12,.15,.35,trim,0,y0+3.08,.19);
  const archShape=(w,h)=>{const sh=new THREE.Shape(),r=w/2;sh.moveTo(-r,0);sh.lineTo(r,0);sh.lineTo(r,h-r);sh.absarc(0,h-r,r,0,Math.PI,false);sh.lineTo(-r,0);return new THREE.ShapeGeometry(sh,18)};
  for(const[w,h,m,o,y]of[[1.52,1.82,white,.09,eave+.32],[1.29,1.61,pane,.105,eave+.43]]){
   const p=front.at(0,o),o1=new THREE.Mesh(archShape(w,h),m);o1.position.set(p[0],y,p[1]);o1.rotation.y=front.ry;g.add(o1)}
  box(front,1.51,.09,.14,white,0,eave+.29,.14);box(front,1.24,.075,.04,white,0,eave+1.34,.14);
 }else{
  // Светло-серый низ и два узких окна на красном втором этаже.
  box(front,front.L-.025,3.02,.075,baseStone,0,y0+1.51,.045);
  for(const k of[-.17,.17])win(front,k*front.L,y0+4.42,.88,1.47);
  win(front,-half*.63,y0+1.75,.92,1.40,.075);
  win(front,-half*.15,y0+1.75,.86,1.42,.075);
  const s=half*.49;box(front,1.8,2.44,.11,white,s,y0+1.22,.13);box(front,1.54,2.20,.085,doorMat,s,y0+1.22,.20);
  box(front,.075,2.2,.05,white,s,y0+1.22,.25);box(front,1.54,.075,.05,white,s,y0+1.8,.25);
  box(front,front.L+.05,.12,.16,white,0,y0+3.08,.08);
  // Треугольный чердачный проём: светлая окантовка и центральный переплёт.
  face([v(front,-.92,eave+.50,.07),v(front,.92,eave+.50,.07),v(front,0,eave+1.53,.07)],white);
  face([v(front,-.76,eave+.59,.085),v(front,.76,eave+.59,.085),v(front,0,eave+1.40,.085)],pane);
  box(front,.055,.79,.025,white,0,eave+.99,.10);
  // Малый полукруглый козырёк над правым входом, оценочный вынос.
  const canopy=material('db444-curved-canopy','#625a53',profile,[.88,1],{side:THREE.DoubleSide,roughness:.68});
  const at=(k,o)=>v(front,s+1.16*Math.cos(k),y0+2.52+.54*Math.sin(k),o);
  for(let j=0;j<12;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12;face([at(a,.08),at(a,.90),at(b,.90),at(b,.08)],canopy)}
  box(front,2.36,.075,.10,white,s,y0+2.50,.91);
 }
}
const siding=(name,c)=>material(name,c,sidingMap,[1,.44],{side:THREE.DoubleSide});
const roof=(name,c)=>material(name,c,profile,[.88,1],{side:THREE.DoubleSide,roughness:.6,metalness:.15});
// DB 447: светлый сайдинг, зелёные крыша и пояса
house(447,{wall:siding('db447-cream-siding','#e3ddb4'),roof:roof('db447-green-roof','#4d7a5e'),trim:M('#709b85',{roughness:.7}),arch:true});
// DB 444: красные стены, серо-зелёная крыша
house(444,{wall:siding('db444-red-siding','#963f34'),roof:roof('db444-green-roof','#56786a'),trim:white,arch:false});

// DB 425: синий козырёк-пояс над одноэтажными магазинами перед гостиницей
{const P=poly(425),y=Math.max(...P.map(p=>H(...p)))+3.45,blue=M('#2f66b3',{roughness:.6,metalness:.2});
 for(const e of sides(P))box(e,e.L+.5,.7,.3,blue,0,y,.14)}

const model=bake(g);model.name='doma-u-ploshchadi-2010';
model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
LM.add(model);
