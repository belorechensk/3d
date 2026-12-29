// Горпарк
import {THREE} from '../core/loader.js';
import {GP} from '../data/park.js';
import {inPolyL,lerp,rnd,smooth} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB,offsetLine} from '../core/draping.js';
import {AREA,areaMats} from '../ground/areas.js';
import {ribbon,roadLines} from '../roads/roads.js';
import {rd2Twin} from '../roads/street-plan.js';
import {layPaths} from './paths.js';
import {foot} from '../buildings/common.js';
import {LM,M,blockFoot,circleP,curbB,flowerOn,gableHouse,nightHooks,pave,place} from '../landmarks/common.js';
import {carousel,chainSwing,ferris} from './rides.js';
import {benchAt,benchesAlong,fenceRing,globeAt,lampsAlong} from '../landmarks/street-furniture.js';
import {coach,horse} from './figures.js';

{// колесо обозрения (≈25 м), плоскость колеса на северо-восток
 const fw=ferris(12.5,14,18,1,['#d8312b','#f3c93a','#2f6fbf','#3f9a55','#e0628f','#f08a24']);place(fw,-2.25,-20.84,0,.49);blockFoot(-2.25,-20.84,7);
 fenceRing(-2.25,-20.84,8.5,1.2);
 // детское колёсико рядом с «ромашкой»
 const kw=ferris(3.8,4.8,8,.55,['#f3c93a','#d8312b','#2f6fbf','#3f9a55']);place(kw,45.9,55.5,0,.3);blockFoot(45.9,55.5,3.5);fenceRing(45.9,55.5,4.6,1);
 // «ромашка»
 place(chainSwing(),59.1,52.4);blockFoot(59.1,52.4,8.5);fenceRing(59.1,52.4,9.4,1.15);
 // малые карусели
 place(carousel(2.6,'#d8312b'),47.8,45.2);blockFoot(47.8,45.2,3);fenceRing(47.8,45.2,3.7,.9);
 place(carousel(2.3,'#e0628f'),39.8,43.6);blockFoot(39.8,43.6,2.8);fenceRing(39.8,43.6,3.4,.9);
 place(carousel(3.2,'#2f6fbf'),26.9,6.9);blockFoot(26.9,6.9,3.6);fenceRing(26.9,6.9,4.6,.9);
 // павильон с синей крышей
 const pv=gableHouse(15.5,7,3.4,1.9,'#ece8dd','#3f62c4');place(pv,13.2,49.4,0,.52);{const c=Math.cos(.52),s=Math.sin(.52);const P=[[-8,-4],[8,-4],[8,4],[-8,4]].map(([u,v])=>[13.2+u*c+v*s,49.4-u*s+v*c]);foot.push(P)}
 // самолёт на постаменте
 {const g=new THREE.Group();const pm=M('#5f84c2',{metalness:.45,roughness:.35});const ped=new THREE.Mesh(new THREE.BoxGeometry(1.6,2.6,3.2),M('#a7a49c',{roughness:.9}));ped.position.y=1.3;g.add(ped);
  const fu=new THREE.Mesh(new THREE.CylinderGeometry(.75,.6,13,14),pm);fu.rotation.x=Math.PI/2;fu.position.y=3.6;g.add(fu);
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.75,3,14),pm);nose.rotation.x=Math.PI/2;nose.position.set(0,3.6,8);g.add(nose);
  const cab=new THREE.Mesh(new THREE.SphereGeometry(.62,12,8,0,6.28,0,1.4),M('#9fc4e8',{metalness:.6,roughness:.1}));cab.scale.z=2.2;cab.position.set(0,4.15,4.6);g.add(cab);
  const ws=new THREE.Shape();ws.moveTo(0,2.6);ws.lineTo(7,-1.8);ws.lineTo(7,-3);ws.lineTo(0,-2.2);ws.lineTo(-7,-3);ws.lineTo(-7,-1.8);ws.closePath();
  const wg=new THREE.ExtrudeGeometry(ws,{depth:.22,bevelEnabled:false});wg.rotateX(Math.PI/2);const wing=new THREE.Mesh(wg,pm);wing.position.set(0,3.5,0);g.add(wing);
  const fs=new THREE.Shape();fs.moveTo(0,0);fs.lineTo(-3.2,0);fs.lineTo(-4.6,3.2);fs.lineTo(-3.4,3.2);fs.closePath();const fg=new THREE.ExtrudeGeometry(fs,{depth:.18,bevelEnabled:false});fg.rotateY(Math.PI/2);const fin=new THREE.Mesh(fg,pm);fin.position.set(-.09,4.1,-3.4);g.add(fin);
  const ts=new THREE.Shape();ts.moveTo(0,0);ts.lineTo(2.8,-1.6);ts.lineTo(2.8,-2.4);ts.lineTo(0,-1.8);ts.lineTo(-2.8,-2.4);ts.lineTo(-2.8,-1.6);ts.closePath();const tg2=new THREE.ExtrudeGeometry(ts,{depth:.14,bevelEnabled:false});tg2.rotateX(Math.PI/2);const tail=new THREE.Mesh(tg2,pm);tail.position.set(0,3.75,-4.4);g.add(tail);
  place(g,105.5,36.3,0,Math.PI);blockFoot(105.5,36.3,6)}
  
 {let sd=4113;const r2=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V(0,1,0);
  // гравий: неровный контур, свой материал, бордюр
  const GR=[[55,130.8],[65,124],[76,117],[82,127],[88,137.5],[83.5,142.8],[76,146],[69.5,148.5],[62.5,144.3],[58,138.5],[54,132.8]];
  const gP=[];GR.forEach((a,i)=>{const b=GR[(i+1)%GR.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(L/1.6);for(let k=0;k<m;k++){const j=k?(r2()-.5)*.45:0;gP.push([lerp(a[0],b[0],k/m)-(b[1]-a[1])/L*j,lerp(a[1],b[1],k/m)+(b[0]-a[0])/L*j])}});
  const gTex=canvasTex((g,w,h)=>{g.fillStyle='#a9a39a';g.fillRect(0,0,w,h);
   for(let i=0;i<60;i++){g.fillStyle=r2()<.5?'rgba(120,108,92,.16)':'rgba(215,208,196,.18)';g.beginPath();g.ellipse(r2()*w,r2()*h,14+r2()*40,10+r2()*30,r2()*3,0,7);g.fill()}
   const c=['#c9c4bb','#8d877e','#b4ab9c','#76716a','#ded9d0','#998d7c'];for(let i=0;i<5200;i++){g.fillStyle=c[(r2()*c.length)|0];g.beginPath();g.ellipse(r2()*w,r2()*h,1.5+r2()*3,1.2+r2()*2.2,r2()*3,0,7);g.fill()}});
  const gB=mkB();drapedPoly(gP,.095,3,5,gB);const gm=new THREE.Mesh(geoFrom(gB.p,gB.u),new THREE.MeshStandardMaterial({map:gTex,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));gm.receiveShadow=true;scene.add(gm);
  ribbon([...gP,gP[0]],.24,.17,curbB,1);foot.push(GR);
  const red=M('#b8302a',{roughness:.65}),blue=M('#2a62ad',{roughness:.6}),wood=M('#d2ad72',{roughness:.85}),deckM=M('#9a7348',{roughness:.9}),gold=M('#d6ac45',{metalness:.6,roughness:.35}),rope=M('#d9d0bd',{roughness:1}),dark=M('#23272c'),white=M('#f4f2ec');
  const g=new THREE.Group();
  const add=(geo,m,x=0,y=0,z=0,par=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);par.add(o);return o};
  const box=(w,h,d,m,x,y,z,par)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,par);
  // набор стержней одним инстансом
  const rods=(list,m,par=g,seg=6)=>{const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,seg),m,list.length),o=new THREE.Object3D();list.forEach(([a,b,r],i)=>{const A=V(...a),d=V(...b).sub(A),L=d.length();o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());o.scale.set(r,L,r);o.updateMatrix();im.setMatrixAt(i,o.matrix)});par.add(im);return im};
  const woodR=[],blueR=[],ropeR=[],seamR=[],steelR=[];
  // корпус: обшивка с вырезным верхом на высоте 2 м, нос острый (+z), корма высокая
  const ks=[[-9.5,4.5],[-6.2,4.45],[-5.2,3.5],[-3.6,3.15],[1.4,3.15],[3.2,3.55],[5,4.3],[9.5,4.9]];
  const top=z=>{for(let i=1;i<ks.length;i++)if(z<=ks[i][0]){const a=ks[i-1],b=ks[i];return lerp(a[1],b[1],smooth(0,1,(z-a[0])/(b[0]-a[0])))}return ks[ks.length-1][1]};
  const hw=z=>z<=3?lerp(3.05,3.3,(z+9.5)/12.5):3.3*(1-Math.pow((z-3)/6.5,1.7));
  const zs=[-9.5,-8,-6.2,-5.2,-4.4,-3.6,-1,1.4,3,4,5,6,7,8,8.8,9.5];
  for(const s of[-1,1])for(let i=0;i<zs.length-1;i++){const z0=zs[i],z1=zs[i+1],a=[s*hw(z0),z0],b=[s*hw(z1),z1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
   const sh=new THREE.Shape();sh.moveTo(0,2);sh.lineTo(L+.03,2);for(let k=4;k>=0;k--)sh.lineTo(L*k/4+(k===4?.03:0),top(lerp(z0,z1,k/4)));sh.closePath();
   const pg=new THREE.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false});pg.translate(0,0,-.07);const p=add(pg,red,a[0],0,a[1]);p.rotation.y=Math.atan2(-dz,dx);
   const o=1+.085/Math.max(1,hw((z0+z1)/2));for(const y of[2.04,2.58,3.12])seamR.push([[a[0]*o,y,a[1]],[b[0]*o,y,b[1]],.016]);if(i%2===0)seamR.push([[a[0]*o,2,a[1]],[a[0]*o,top(z0),a[1]],.014]);
   blueR.push([[a[0],top(z0)+.06,a[1]],[b[0],top(z1)+.06,b[1]],.075])}
  // корма (транец) и окна в нём
  box(6.2,2.5,.14,red,0,3.25,-9.5);blueR.push([[-3.1,4.56,-9.5],[3.1,4.56,-9.5],.075]);
  for(const x of[-1.7,0,1.7]){box(.9,.75,.06,gold,x,3.5,-9.59);box(.7,.55,.06,dark,x,3.5,-9.63)}
  // палуба и помост на корме
  {const sh=new THREE.Shape();const P=[...zs.map(z=>[hw(z),z]),...zs.slice().reverse().slice(1).map(z=>[-hw(z),z])];P.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));const dg=new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false});dg.rotateX(-Math.PI/2);add(dg,deckM,0,2,0);
   for(let z=-9;z<8;z+=.6)box(hw(z)*2-.2,.012,.03,dark,0,2.165,z)}
  box(5.9,.14,3.3,deckM,0,3.25,-7.8);for(const x of[-2.7,-.9,.9,2.7])woodR.push([[x,2.1,-6.2],[x,3.25,-6.2],.07]);
  for(let x=-2.8;x<=2.81;x+=.56)if(Math.abs(x)>.6)blueR.push([[x,3.3,-6.18],[x,4.25,-6.18],.035]);
  for(const s of[-1,1])blueR.push([[s*.7,4.27,-6.18],[s*3,4.27,-6.18],.055]);
  for(let i=0;i<5;i++)box(1.1,.08,.3,wood,0,2.33+i*.22,-4.95-i*.3);
  // штурвал
  {const w=new THREE.Group();w.position.set(0,4.2,-7.2);g.add(w);add(new THREE.TorusGeometry(.48,.055,8,28),wood,0,0,0,w);const sp=[];for(let i=0;i<8;i++){const a=i/8*6.2832;sp.push([[0,0,0],[Math.cos(a)*.66,Math.sin(a)*.66,0],.03])}rods(sp,wood,w);add(new THREE.SphereGeometry(.1,8,6),gold,0,0,0,w);box(.18,.9,.18,deckM,0,3.75,-7.3)}
  // нос: высокий форштевень с золотым узором и бушприт
  {const sh=new THREE.Shape();sh.moveTo(8.7,2);sh.lineTo(9.55,2);sh.quadraticCurveTo(10,4.6,11,6.6);sh.quadraticCurveTo(9.7,5.6,8.7,4.8);sh.closePath();
   const pg=new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false});pg.translate(0,0,-.1);pg.rotateY(-Math.PI/2);add(pg,red);
   for(const s of[-1,1]){const x=s*.13;const C=(pts)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([z,y])=>V(x,y,z))),24,.055,6),gold);
    C([[9.25,3.7],[9.55,4.6],[10,5.45],[10.5,6]]);C([[9.55,4.6],[9.1,4.75],[9.05,5.1],[9.35,5.15]]);C([[10,5.45],[9.55,5.55],[9.6,5.85]]);C([[9.55,4.6],[9.65,4.3],[9.45,4.15]])}
   woodR.push([[0,4.4,9],[0,5.6,12.2],.09])}
  // якоря и иллюминаторы на бортах носовой части и по корме
  const onHull=(s,z,y)=>{const o=new THREE.Group(),dx=s*(hw(z+.3)-hw(z-.3)),ry=Math.atan2(s*.6,-dx);o.position.set(s*hw(z)+Math.sin(ry)*.11,y,z+Math.cos(ry)*.11);o.rotation.y=ry;g.add(o);return o};
  for(const s of[-1,1]){const a=onHull(s,5.3,2.95);a.rotation.z=.45;box(.14,1.2,.07,blue,0,0,0,a);box(.62,.12,.07,blue,0,.36,0,a);add(new THREE.TorusGeometry(.15,.05,6,16),blue,0,.73,0,a);
   add(new THREE.TorusGeometry(.5,.07,6,20,Math.PI),blue,0,-.14,0,a).rotation.z=Math.PI;for(const k of[-1,1]){const c=add(new THREE.ConeGeometry(.15,.3,3),blue,k*.5,-.1,0,a);c.rotation.z=-k*.35;c.scale.z=.35}
   for(const[z,y]of[[5.4,3.95],[-7.9,3.6],[-6.8,3.6]]){const p=onHull(s,z,y);add(new THREE.TorusGeometry(.3,.07,8,24),gold,0,0,.02,p);add(new THREE.CircleGeometry(.27,20),dark,0,0,.01,p)}}
  // столбы под корпусом и синий пояс внизу (посередине бортов проходы)
  for(const s of[-1,1])for(let z=-9.4;z<=8.6;z+=.9)woodR.push([[s*(hw(z)-.08),-.15,z],[s*(hw(z)-.08),2.1,z],.085]);
  for(const x of[-2,0,2])woodR.push([[x,-.15,-9.4],[x,2.1,-9.4],.085]);
  for(const z of[-6,-2,2,6])for(const x of[-1.2,1.2])woodR.push([[x,-.15,z],[x,2.1,z],.085]);
  for(const s of[-1,1])for(const[z0,z1]of[[-9.45,-6.2],[-6.2,-2.6],[.6,3],[3,5.2],[5.2,7.4],[7.4,9.3]]){const a=V(s*hw(z0),0,z0),d=V(s*hw(z1),0,z1).sub(a);const b=box(.09,.75,d.length(),blue,a.x+d.x/2,.55,a.z+d.z/2);b.rotation.y=Math.atan2(d.x,d.z)}
  box(6.1,.75,.09,blue,0,.55,-9.5);
  // мачты, реи, веревочные сетки, ванты и флаг
  for(const[mz,mh,w]of[[4.6,10.2,5],[-.8,12,6],[-6.6,9.4,4.2]]){blueR.push([[0,2,mz],[0,mh,mz],.13]);const y1=mh-1,y2=mh-3.7,y3=Math.max(4.9,mh-6);
   for(const[y,k]of[[y1,.72],[y2,1],[y3,.8]])blueR.push([[-w*k/2,y,mz+.15],[w*k/2,y,mz+.15],.075]);
   box(.75,.1,.75,blue,0,y1+.35,mz);
   const n=7,pt=(i,f)=>[lerp(-.36,.36+0,i/n)*w*lerp(1,1.3,f)/1,lerp(y1,y2,f)-(i===0||i===n?0:0),mz+.2+Math.sin(f*Math.PI)*.45];
   for(let i=0;i<=n;i++)for(let k=0;k<6;k++)ropeR.push([pt(i,k/6),pt(i,(k+1)/6),.022]);
   for(let k=1;k<6;k++)for(let i=0;i<n;i++){const a=pt(i,k/6),b=pt(i+1,k/6),m=[(a[0]+b[0])/2,a[1]-.17,a[2]];ropeR.push([a,m,.022],[m,b,.022])}
   for(const s of[-1,1])for(const dz of[-1.2,.9])ropeR.push([[0,mh-.3,mz],[s*hw(mz+dz),top(mz+dz),mz+dz],.02])}
  ropeR.push([[0,10.1,4.6],[0,5.6,12.2],.02],[[0,11.7,-.8],[0,9.9,4.6],.02],[[0,11.7,-.8],[0,9.1,-6.6],.02],[[0,9.1,-6.6],[0,4.6,-9.5],.02]);
  {const f=new THREE.BufferGeometry().setFromPoints([V(0,12.05,-.8),V(0,11.15,-.8),V(0,11.6,-2.5)]);f.computeVertexNormals();add(f,M('#c9302a',{side:THREE.DoubleSide}))}
  // горка с правого борта
  {const prof=[[3.3,2.18],[4,2.12],[6.1,.62],[7.2,.45]];for(let i=0;i<3;i++){const a=prof[i],b=prof[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);const p=box(L+.06,.07,.85,M('#e9b52a',{roughness:.35,metalness:.2}),(a[0]+b[0])/2,(a[1]+b[1])/2,-1);p.rotation.z=an;
    for(const s of[-1,1])steelR.push([[a[0],a[1]+.28,-1+s*.46],[b[0],b[1]+.28,-1+s*.46],.06])}
   for(const s of[-1,1]){woodR.push([[5,-.1,-1+s*.4],[5,1.35,-1+s*.4],.07]);blueR.push([[3.35,2.1,-1+s*.5],[3.35,3.4,-1+s*.5],.07])}}
  // лестница с перилами с левого борта
  for(let i=0;i<9;i++)box(.34,.09,1.3,wood,-6.1+i*.33,.2+i*.235,-1);
  for(const s of[-1,1]){const z=-1+s*.68;woodR.push([[-6.3,0,z],[-3.3,2.1,z],.09]);blueR.push([[-6.3,1.05,z],[-3.3,3.15,z],.055]);for(const k of[0,.33,.66,1]){const x=lerp(-6.3,-3.3,k),y=2.1*k;blueR.push([[x,y-.1,z],[x,y+1.05,z],.045])}}
  // канатная сетка с правого борта в носовой части
  {const n=6,m=6,p=(i,j)=>{const z=.9+i*.45,f=j/m;return[hw(z)+f*1.9,2.15*(1-f)+.12,z]};for(let i=0;i<=n;i++)ropeR.push([p(i,0),p(i,m),.03]);for(let j=1;j<=m;j++)for(let i=0;i<n;i++)ropeR.push([p(i,j),p(i+1,j),.03]);woodR.push([p(0,m),p(n,m),.09])}
  rods(woodR,wood);rods(blueR,blue);rods(ropeR,rope,g,4);rods(steelR,gold);rods(seamR,M('#7d1f1b',{roughness:.8}),g,4);
  place(g,71.3,132.2,0,-.108);
  foot.push([[68,122],[74.8,122.4],[73.6,139],[70,143],[67,138]]);
   
  {const at=[[81.3,136.8,-1.9],[84.6,135.2,-2.5],[82.6,140.6,-1.2],[60.8,136.2,1.5]];
   class Helix extends THREE.Curve{getPoint(t,o=V(0,0,0)){return o.set(Math.cos(t*31.4)*.15,.06+t*.42,Math.sin(t*31.4)*.15)}}
   const blk=M('#2b3542',{roughness:.45}),org=M('#ee8a1e',{roughness:.5}),sc=M('#d8392f',{roughness:.5}),st=M('#4a5056',{metalness:.7,roughness:.35});
   const parts=[];const P=(geo,m,x,y,z,rx=0,rz=0,sx=1,sy=1,sz=1)=>parts.push([geo,m,new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)),V(sx,sy,sz))]);
   const S=new THREE.SphereGeometry(1,16,12);
   P(new THREE.TubeGeometry(new Helix(),120,.028,6),st,0,0,0);P(new THREE.CylinderGeometry(.24,.28,.08,14),st,0,.05,0);P(new THREE.CylinderGeometry(.2,.2,.07,14),st,0,.51,0);
   P(S,blk,0,.93,0,0,0,.33,.43,.29);P(S,white,0,.89,.09,0,0,.24,.34,.23);P(S,blk,0,1.45,.02,0,0,.23,.23,.22);
   for(const s of[-1,1]){P(S,white,s*.08,1.48,.19,0,0,.07,.08,.05);P(S,dark,s*.08,1.48,.235,0,0,.032,.038,.025);P(S,blk,s*.34,.93,0,0,s*.45,.06,.3,.15);P(S,org,s*.14,.55,.2,0,0,.11,.05,.18)}
   P(new THREE.ConeGeometry(.08,.22,8),org,0,1.39,.29,Math.PI/2,0);P(new THREE.CylinderGeometry(.025,.025,.74,6),sc,0,1.14,.24,0,Math.PI/2);P(new THREE.TorusGeometry(.19,.045,6,16),sc,0,1.25,.01,Math.PI/2,0);P(new THREE.BoxGeometry(.34,.07,.34),sc,0,.8,-.34);
   const o=new THREE.Object3D(),T=new THREE.Matrix4();
   for(const[geo,m,mx]of parts){const im=new THREE.InstancedMesh(geo,m,at.length);at.forEach(([x,z,a],i)=>{o.position.set(x,H(x,z)+.08,z);o.rotation.set(0,a,0);o.scale.setScalar(1.05);o.updateMatrix();im.setMatrixAt(i,T.multiplyMatrices(o.matrix,mx))});im.castShadow=im.receiveShadow=true;LM.add(im)}
   at.forEach(([x,z])=>blockFoot(x,z,.6,6))}
 }
 {const d=new THREE.Mesh(new THREE.SphereGeometry(5,28,12,0,6.2832,0,Math.PI/2),M('#3d6fd0',{roughness:.5}));const g=new THREE.Group();g.add(d);place(g,90.7,125.8);blockFoot(90.7,125.8,5)}
 // киоски у фонтана
 for(const[x,z,a]of[[107.8,56.5,.4],[112.7,64.3,.9],[74.1,91.5,-.55]]){const g=gableHouse(2.6,2.4,2.5,1.1,'#f1ece0','#c23b30');place(g,x,z,0,a);blockFoot(x,z,1.8,6)}
  
 const CX=24.2,CZ=27.7;pave(circleP(CX,CZ,11.4),false);
 {const poly=(P,off,mat)=>{const B=mkB();drapedPoly(P,off,3,2,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),mat);me.receiveShadow=true;scene.add(me)};
  const soil=M('#54463a',{roughness:1,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),rim=M('#d9d4c6',{roughness:.8});
  const fl=M('#c23b6a',{roughness:.9}),fl2=M('#f3c93a',{roughness:.9}),ev=M('#38512f',{roughness:.95});
  nightHooks.push(()=>{fl.color.set(flowerOn?'#c23b6a':'#6b5444');fl2.color.set(flowerOn?'#f3c93a':'#6f5b45')});
  const edge=P=>ribbon([...P,P[0]],.18,.19,curbB,1);
  const core=circleP(CX,CZ,5.3,8);poly(core,.13,soil);edge(core);
  [-72,-140,-6,66,138].forEach((deg,i)=>{const a=deg*Math.PI/180,u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]];const at=(r,w)=>[CX+u[0]*r+v[0]*w,CZ+u[1]*r+v[1]*w];const P=[at(5,-1.6),at(8.9,-2.4),at(8.9,2.4),at(5,1.6)];poly(P,.14,soil);edge(P);poly([at(5.7,-1),at(8.2,-1.6),at(8.2,1.6),at(5.7,1)],.17,i%2?fl:fl2)});
  const balls=new THREE.InstancedMesh(new THREE.SphereGeometry(.42,10,8),ev,16),o=new THREE.Object3D();for(let i=0;i<16;i++){const a=i/16*6.2832+.2,x=CX+Math.cos(a)*4.3,z=CZ+Math.sin(a)*4.3;o.position.set(x,H(x,z)+.42,z);o.updateMatrix();balls.setMatrixAt(i,o.matrix)}balls.castShadow=true;balls.computeBoundingSphere();scene.add(balls);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.6,.55,4,40),fl);place(ring,CX,CZ,.17);ring.rotation.x=-Math.PI/2;ring.scale.z=.3;
  const vase=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.75,0],[.75,.18],[.3,.35],[.24,.9],[.5,1.1],[.95,1.55],[1.05,1.62],[.85,1.62],[0,1.5]].map(p=>new THREE.Vector2(...p)),24),rim);place(vase,CX,CZ,.12);
  blockFoot(CX,CZ,9.2,12)}
 { 
  const hd=(dx,dz)=>Math.atan2(dx,dz);
  pave([[-60,19],[-53,19.5],[-47,28],[-49,33],[-55,33.5],[-60,26]],false);
  place(coach(),-55.7,23.9,.07,hd(.555,.832));
  place(horse(),-52.2,29.3,.07,hd(.45,.89));
  place(horse(),-50.2,29.4,.07,hd(.62,.78));
  globeAt(-52.9,25.4,3.6);
  blockFoot(-55.7,23.9,2.6);blockFoot(-52.2,29.3,1.4,6);blockFoot(-50.2,29.4,1.4,6)}
 {// вход с перехода через ул. Ленина: две вазы (условно)
  const st=M('#cfc8b8',{roughness:.8});for(const[x,z]of[[-67.2,35.2],[-63.2,41.2]]){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.5,0],[.5,.55],[.28,.65],[.24,.95],[.62,1.3],[.5,1.34],[0,1.25]].map(p=>new THREE.Vector2(...p)),20),st));place(g,x,z);blockFoot(x,z,.8,6)}}
 for(let i=0;i<8;i++){const a=i/8*6.2832+.2;globeAt(CX+Math.cos(a)*11.4,CZ+Math.sin(a)*11.4)}
 for(let i=0;i<8;i++){const a=i/8*6.2832+.6;benchAt(CX+Math.cos(a)*10.6,CZ+Math.sin(a)*10.6,Math.atan2(Math.cos(a),Math.sin(a))+Math.PI,false)}
 // мощение вокруг аттракционов и фонтана
 pave([[30,36],[46,32],[64,40],[70,58],[62,70],[48,76],[38,62]],false);
 pave(circleP(92.7,71,18,40),false);
 for(let i=0;i<12;i++){const a=i/12*6.2832;globeAt(92.7+Math.cos(a)*17,71+Math.sin(a)*17,3.6)}
 for(let i=0;i<10;i++){const a=i/10*6.2832+.31;benchAt(92.7+Math.cos(a)*15.3,71+Math.sin(a)*15.3,Math.atan2(Math.cos(a),Math.sin(a))+Math.PI,false)}
  
 const gpPaths=[];const gpMain=new Set([3,26,39]);// gp26: центральная аллея от ул. Ленина к фонтану после реконструкции 2026 г.
 GP.e.forEach(([w,a],i)=>{if(rd2Twin.has(i))return;const P=[];for(let i=0;i<a.length;i+=2)P.push([a[i],a[i+1]]);if(gpMain.has(i))w=9;gpPaths.push([P,w,gpMain.has(i)])});
 GP.c.slice(0,2).forEach(([x,z,r])=>{const P=circleP(x,z,r,56);P.push(P[0]);gpPaths.push([P,3.5])});
 gpPaths.forEach(([P,w])=>roadLines.push({k:'f',n:'',P,w}));// поверхность и бордюры — ниже, с подрезкой на стыках
 {// rd2: газон на месте убранной аллеи-двойника (тот же материал и те же UV, что у газона парка)
  const L=[[-84,4.4],[-61,37.8],[-20,96],[3.8,130],[40.8,183],[62.8,215.2]],B=mkB();drapedPoly([...offsetLine(L,6),[63,208],[12,125],[-44,39],[-62,11]],.052,4,AREA.park[3],B);// дальний край — по контуру газона парка из OSM
  if(areaMats.park){const me=new THREE.Mesh(geoFrom(B.p,B.u),areaMats.park);me.receiveShadow=true;scene.add(me)}}
 { 
  const at=canvasTex((g,W,Hh)=>{g.fillStyle='#8f877a';g.fillRect(0,0,W,Hh);
   for(let y=0;y<Hh;y+=8)for(let x=(y/8%2)*8-8;x<W;x+=16){const v=((x*7+y*13)%23)-11;g.fillStyle=`rgb(${170+v},${161+v},${145+v})`;g.fillRect(x,y,15,7)}
   g.fillStyle='rgba(196,162,86,.85)';g.fillRect(6,0,16,Hh);g.fillRect(W-22,0,16,Hh);
   g.strokeStyle='rgba(137,80,64,.8)';g.lineWidth=18;g.strokeRect(68,48,W-136,Hh-112);g.fillStyle='rgba(137,80,64,.65)';g.fillRect(112,104,W-224,48)},256,256);
  const am=new THREE.MeshStandardMaterial({map:at,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
   
  const nt=sq=>canvasTex((g,W,Hh)=>{g.fillStyle='#b9b7b1';g.fillRect(0,0,W,Hh);for(let y=0;y<Hh;y+=8)for(let x=(y/8%2)*8-8;x<W;x+=16){const v=((x*7+y*13)%19)-9;g.fillStyle=`rgb(${190+v},${188+v},${182+v})`;g.fillRect(x,y,15,7)}
   if(sq){g.fillStyle='#55585b';for(const x of[.27,.55])g.fillRect(W*x,Hh*.2,W*.18,Hh*.6);g.fillRect(0,0,W*.035,Hh);g.fillRect(W*.965,0,W*.035,Hh)}},256,128);
  const nm=map=>new THREE.MeshStandardMaterial({map,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),mm=nm(nt(true));
  const amB=mkB(),mmB=mkB();layPaths(amB,mmB);
  for(const[B,m]of[[amB,am],[mmB,mm]]){const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)}
  // круг у фонтана: та же светлая плитка, тёмные кольца, посередине плоскостной фонтан с форсунками
  const[fx,fz]=GP.c[2],lay=(P,off,m)=>{const B=mkB();drapedPoly(P,off,2,3,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)};
  lay(circleP(fx,fz,17.3,72),.143,nm(nt(false)));
  const dk=M('#4c4f53',{roughness:.85,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),ringAt=(r,w)=>{const C=circleP(fx,fz,r,96);C.push(C[0]);const B=mkB();ribbon(C,w,.15,B,w);const me=new THREE.Mesh(geoFrom(B.p,B.u),dk);me.receiveShadow=true;scene.add(me)};
  lay(circleP(fx,fz,6.5,48),.149,M('#77797c',{roughness:.35,metalness:.15,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));ringAt(6.6,.3);ringAt(10.5,.8);ringAt(16.9,.6);
  for(let k=0;k<13;k++){const a=k*.5236,d=k<12?4.4:0,x=fx+Math.cos(a)*d,z=fz+Math.sin(a)*d,n=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.02,12),dk);n.position.set(x,H(x,z)+.16,z);scene.add(n)}}
 { 
  const hm=M('#365a2c',{roughness:.95});const bx=new THREE.BoxGeometry(1,1,1);const pos=[];
  GP.hd.forEach(P=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];pos.push([(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1]),Math.hypot(b[0]-a[0],b[1]-a[1])])}});
  const im=new THREE.InstancedMesh(bx,hm,pos.length);const o=new THREE.Object3D();const c=new THREE.Color();
  pos.forEach(([x,z,ang,L],i)=>{const h=.95+rnd()*.2;o.position.set(x,H(x,z)+h/2,z);o.rotation.set(0,ang,0);o.scale.set(1.05,h,L+.1);o.updateMatrix();im.setMatrixAt(i,o.matrix);c.setHSL(.27+rnd()*.03,.38,.2+rnd()*.05);im.setColorAt(i,c);foot.push(circleP(x,z,.9,6))});
  im.castShadow=true;im.receiveShadow=true;scene.add(im)}
 // фонари и скамейки вдоль дорожек парка
 const park=GP.h;roadLines.filter(r=>r.k==='f'&&r.P.some(p=>inPolyL(p[0],p[1],park))).forEach(r=>{const P=r.P.filter(p=>inPolyL(p[0],p[1],park));if(P.length<2)return;lampsAlong(P,19,r.w/2+.7);benchesAlong(P,15,r.w/2+.8,false,.45)});
}
