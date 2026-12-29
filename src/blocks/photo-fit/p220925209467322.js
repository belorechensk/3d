// Здания по снимку Mapillary 220925209467322 (26.01.2021): дальний синий торговый корпус на западной стороне Мира
// и бирюзовый корпус с башенкой на восточной. Камера подгонки: x −75,3, z −557,8, высота 1,7 м, азимут 325°
// (в источнике 316°), наклон +0,9°, вертикальный угол 41°. Подробно: docs/photo-fit/220925209467322.md
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {M,blockFoot,glowM} from '../../landmarks/common.js';
import {facadePanel,wallMat,sheetMat,boxGeo,glassRect} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='photo-fit-220925209467322';scene.add(root);
 // ось Мира, как в mira-photo-7.js; off > 0 — к западу
 const AX=[[-156,-729],[-124,-658],[-101,-608],[-79,-560]];
 const road=(z,off)=>{let i=0;while(i<AX.length-2&&z>AX[i+1][1])i++;const a=AX[i],b=AX[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];
  return[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])-u[1]*off,z+u[0]*off]};
 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const mats={},C=c=>mats[c]??=(['#2458a8','#2f8480','#4f9e93','#93bcae'].includes(c)?facadePanel('mira2021-cladding-'+c.slice(1),c):['#b9b6ac','#c4c5c1','#4a4034'].includes(c)?wallMat('mira2021-wall-'+c.slice(1),c):M(c,{roughness:.8,side:THREE.DoubleSide}));
 const bx=(g,w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,C(c)),C(c));o.position.set(x,y,z);return add(g,o)};
 const txt=(c,t,x,y,px,col,mw,st=800)=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`${st} ${px}px "Golos Text",Arial,sans-serif`;c.fillText(t,x,y,mw)};
 // щит w×h метров; draw получает холст и функцию R(x0,x1,h0,h1,цвет) в метрах от левого нижнего угла
 const panel=(g,w,h,x,y,z,draw,res=70)=>{const t=canvasTex((c,cw,ch)=>{const R=(x0,x1,h0,h1,col)=>{c.fillStyle=col;c.fillRect(x0/w*cw,(1-h1/h)*ch,(x1-x0)/w*cw,(h1-h0)/h*ch)};R.glass=(x0,x1,h0,h1,k)=>glassRect(c,x0/w*cw,(1-h1/h)*ch,x1/w*cw,(1-h0/h)*ch,k);draw(c,R,m=>m/w*cw,m=>(1-m/h)*ch)},Math.min(2048,Math.round(w*res)),Math.max(32,Math.round(h*res)),true,false);
  const m=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.65,side:THREE.DoubleSide});m.userData.k=.2;glowM.push(m);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.receiveShadow=true;g.add(q);return q};
 // дом фасадом к Мира между z0 (южнее) и z1: x группы — вправо по фасаду, z — к улице
 const house=(z0,z1,off,D,h,wall)=>{const a=road(z0,off),b=road(z1,off),L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=Math.min(H(...a),H(...b),H(x,z))+.18;
  const s=off>0?1:-1,n=[s*(a[1]-b[1])/L,s*(b[0]-a[0])/L],ry=Math.atan2(n[0],n[1]);
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;root.add(g);
  bx(g,L,h+.6,D,wall,0,(h-.6)/2,-D/2-.02);
  for(let k=-L/2+1.5;k<L/2;k+=3)blockFoot(x+Math.cos(ry)*k-n[0]*D/2,z-Math.sin(ry)*k-n[1]*D/2,Math.min(D/2,2.5),h+.5);
  return{g,L}};
 // стеклянные витрины от x0 до x1
 const shops=(R,x0,x1,top=2.6)=>{const n=Math.max(1,Math.round((x1-x0)/1.6)),s=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+i*s;R(x+.08,x+s-.08,.1,top,'#d3d4d0');R.glass(x+.16,x+s-.16,.18,top-.08,i);R(x+s/2-.025,x+s/2+.025,.18,top-.08,'#d3d4d0')}};
 const BLUE='#2458a8';

 /* ---------- синий корпус: высокая синяя стена с юга, синий пояс к улице, круглая красная вывеска ---------- */
 {const o=house(-596,-609,14,8.6,3.5,'#b9b6ac'),{g,L}=o;
  bx(g,L+.3,1.6,8.9,BLUE,0,4.3,-4.25);
  // задняя, самая высокая часть южной стены
  bx(g,.35,.65,5,BLUE,-L/2,5.4,-6.2);
  panel(g,L,3.5,0,1.75,.015,(c,R)=>{R(0,L,0,3.5,'#b9b6ac');shops(R,.3,L-.3,2.65);R(3.4,6,2.55,3.3,'#8f2a2a');R(3.6,5.8,2.85,3,'#e8d8d0');
   R(8.6,9.8,1.2,2.4,'#7a2d3a');R(8.9,9.5,1.5,2.1,'#d9b9a0');R(0,L,0,.15,'#77736c')});
  // южный торец: навес, кондиционер, дверь
  const e=new THREE.Group();e.position.set(-L/2-.16,0,-4.3);e.rotation.y=-Math.PI/2;g.add(e);
  panel(e,8.6,3.5,0,1.75,.012,(c,R)=>{R(0,8.6,0,3.5,'#b9b6ac');shops(R,4.9,8.2,2.5);R(1,2.1,0,2.3,'#4a4e52');R(5.6,5.75,0,3.5,BLUE);R(0,8.6,0,.15,'#77736c')});
  bx(e,3.2,.14,1,'#27497f',1.9,2.85,.5);bx(e,.95,.62,.34,'#d8dad8',1.6,3.35,.18);
  // блок на крыше
  bx(g,1.3,.6,1,'#9ea1a3',-L/2+4.6,5.4,-1.4);
  // круглая вывеска без читаемых слов
  const lx=-L/2+9.4,q=panel(g,1.75,1.55,lx,4.35,.24,(c,R,X,Y)=>{c.clearRect(0,0,999,999);const W=X(1.75),Ht=Y(0);
   for(const[r,col]of[[.5,'#e9e4de'],[.44,'#b3262a']]){c.fillStyle=col;c.beginPath();c.ellipse(W/2,Ht/2,W*r,Ht*r,0,0,7);c.fill()}
   c.fillStyle='#f2ece6';c.fillRect(W*.24,Ht*.34,W*.52,Ht*.17);c.fillRect(W*.34,Ht*.62,W*.32,Ht*.07)},90);q.material.alphaTest=.5}

 /* ---------- продолжение ряда: красный и розовые щиты, дальше серый верх с красным поясом ---------- */
 {const o=house(-609,-648,14,10,4.85,'#c4c5c1'),{g,L}=o,k=L/39;
  bx(g,L+.1,.1,10.3,'#5b5e62',0,4.9,-5);
  panel(g,L,4.85,0,2.425,.015,(c,R,X,Y)=>{R(0,L,0,4.85,'#c4c5c1');shops(R,.2,L-.2,2.8);
   // щиты: красный с эмблемой, розовые
   R(0,7*k,3.4,4.85,'#b9222c');R(.5,2.6*k,3.9,4.45,'#f1e6e2');R(.8,2.3*k,3.65,3.8,'#f1e6e2');
   c.fillStyle='#ece8e2';c.beginPath();c.ellipse(X(3.8*k),Y(4.15),X(.55),Y(0)-Y(.55),0,0,7);c.fill();R(3.55*k,4.05*k,3.8,4.45,'#a8403c');R(4.9*k,6.5*k,4,4.4,'#efd9d4');
   let x=7*k;for(const[w,col]of[[4.6,'#c02a62'],[5.2,'#b52e78'],[4.4,'#c4356a'],[2,'#a8285c']]){R(x,x+w*k,3.4,4.75,col);R(x+.05,x+.14,3.4,4.75,'#e4d8dc');
    for(let i=.6;i<w-.6;i+=.55)R(x+i*k,x+(i+.3)*k,3.9+(i*7%3)*.08,4.3,'#ecd5df');x+=w*k}
   // дальний конец
   R(x,L,3.35,4.1,'#b32b2c');R(x,L,4.1,4.85,'#c9cbc8');R(x+5*k,x+6.6*k,3.45,4.35,'#2f63b0');
   R(0,L,3.25,3.4,'#3a3d40');R(0,L,0,.15,'#77736c')},52);
  // светильники на кронштейнах
  for(let x=-L/2+1.5;x<L/2;x+=2.8){bx(g,.05,.05,.8,'#24282b',x,5.15,.35);bx(g,.05,.3,.05,'#24282b',x,5,-.02);bx(g,.24,.12,.22,'#d9dad6',x,5.1,.75)}}

 /* ---------- бирюзовый корпус с восьмигранной башенкой ---------- */
 const TEAL='#2f8480',PALE='#93bcae';
 {const{g,L}=house(-580,-606,-13,6,3.1,'#4f9e93');
  bx(g,L+.2,.5,6.3,TEAL,0,3.3,-3);
  panel(g,L,3.05,0,1.525,.015,(c,R)=>{R(0,L,0,3.05,'#4f9e93');shops(R,.5,L-.5,2.45);R(0,L,0,.15,'#5c6663')})}
 {const p=road(-600,-15),y=H(...p)+.18,g=new THREE.Group();g.position.set(p[0],y,p[1]);g.rotation.y=Math.atan2(-75.3-p[0],-557.8-p[1]);root.add(g);
  const oct=(rt,rb,h,c,y)=>{const geo=new THREE.CylinderGeometry(rt,rb,h,8,1,false,Math.PI/8),m=c==='#3f7f62'?sheetMat('mira2021-turret-green-roof',c):M(c,{roughness:.75,flatShading:true});if(m.userData.metric){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2*Math.PI*rb/.88,uv.getY(i)*Math.hypot(rb-rt,h))}const o=new THREE.Mesh(geo,m);o.position.y=y;return add(g,o)};
  oct(1.65,1.65,2.1,'#1d6a6a',4.3);oct(2.12,2.12,.26,'#e4e6e2',5.45);oct(.04,2.02,1.55,'#3f7f62',6.35);
  panel(g,1.1,1.25,0,4.35,1.54,(c,R)=>{R(0,1.1,0,1.25,'#1f6f74');R(.08,1.02,.08,1.17,'#22737c')})}

 /* ---------- светло-бирюзовая стена за башенкой ---------- */
 {const{g,L}=house(-606,-628,-13,7,3.7,PALE);
  bx(g,L+.15,.14,7.2,'#5f8f86',0,3.75,-3.5);
  panel(g,L,3.7,0,1.85,.015,(c,R,X,Y)=>{R(0,L,0,3.7,PALE);for(const x of[2.5,9]){R(x,x+1.3,0,2.3,'#c2ab8c');R(x+.6,x+.66,0,2.3,'#8a765c')}
   shops(R,13,L-1,2.4);R(L-4.2,L-1.6,2.55,3.2,'#e8ebe6');R(L-3.8,L-2,2.75,2.95,'#3f6d8a');R(0,L,0,.2,'#6c746f')})}

 /* ---------- тёмно-коричневый одноэтажный дом дальше ---------- */
 {const{g,L}=house(-629,-647,-13,7,2.95,'#4a4034');
  bx(g,L+.2,.2,7.3,'#2e2a26',0,3,-3.5);
  panel(g,L,2.9,0,1.45,.015,(c,R)=>{R(0,L,0,2.9,'#4a4034');shops(R,1,7,2.25);R(8,9.2,0,2.2,'#2a2624');for(const x of[10.5,12.8,15])R(x,x+1.5,.9,2.1,'#cfcdc4');R(0,L,0,.15,'#5c5852')})}
}
