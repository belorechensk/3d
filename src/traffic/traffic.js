// Движение по полосам и светофоры
import {THREE} from '../core/loader.js';
import {lerp,mobile} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {inDetail} from '../ground/terrain.js';
import {roadLines} from '../roads/roads.js';
import {ONEWAY,isOneWay} from '../roads/street-plan.js';
import {NET} from '../roads/streets.js';
import {MIRA} from '../data/lane-plan.js';
import {nightHooks} from '../landmarks/common.js';
import {dm,tcol} from '../vegetation/maples.js';
import {CARSPEC,buildCar,carMats,creaseGeo,wheelChrome} from './car-models.js';
import {crnd,parked} from './parked.js';

const movers=[],lanes=[];
{const N=NET.nodes;const DN=N.filter(n=>n.adj.some(e=>e.r.k!=='s'));const snapN=p=>DN.reduce((b,n)=>Math.hypot(n.x-p[0],n.z-p[1])<Math.hypot(b.x-p[0],b.z-p[1])?n:b,DN[0]);
 const leg=(a,b)=>{const D=new Map([[a,0]]),prev=new Map(),Q=new Set([a]);while(Q.size){let u=null;for(const n of Q)if(!u||D.get(n)<D.get(u))u=n;Q.delete(u);if(u===b)break;for(const e of u.adj){if(!e.ok||e.r.k==='s')continue;const d=D.get(u)+Math.hypot(e.to.x-u.x,e.to.z-u.z);if(!D.has(e.to)||d<D.get(e.to)){D.set(e.to,d);prev.set(e.to,[u,e.r]);Q.add(e.to)}}}
  if(!D.has(b))return null;const o=[];for(let n=b;n!==a;n=prev.get(n)[0])o.unshift([n.x,n.z,prev.get(n)[1]]);return o};
 const L1=[-375,-456],LG=[63,239],LS=[521,872],GW_=[-194,421],GM=[229,133],MN=[-37,-460],MS=[548,700],IS=[102,664],IG=[-114,357],IN=[-547,-316],CA=[-130,-40],CB=[-657,337],KE=[-702,-284];
 [[L1,LG,LS],[LS,LG,GM,MS],[[-281,-286],[-370,-458]],[GW_,GM],[GM,GW_],[MN,MS],[MS,MN],[IS,IG,IN],[GW_,IG,IS],[CA,CB],[CB,CA],[L1,KE],[KE,L1]].forEach(way=>{
  const pts=[];let prevN=snapN(way[0]);for(let i=1;i<way.length;i++){const n=snapN(way[i]),l=leg(prevN,n);if(!l)return;if(!pts.length&&l.length)pts.push([prevN.x,prevN.z,l[0][2]]);pts.push(...l);prevN=n}
  if(pts.length<2)return;
  const D=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],m=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5));for(let t=0;t<m;t++)D.push([lerp(a[0],b[0],t/m),lerp(a[1],b[1],t/m),b[2]])}D.push(pts[pts.length-1]);
  const oneAll=D.filter(p=>isOneWay(p[2])).length/D.length>.5;
  for(const side of oneAll?[1,-1]:[1]){// одностороннее: две попутные полосы
   let off=D.map((p,i)=>{if(p[2].bus)return side>0?3:0;const a=D[Math.max(0,i-1)],b=D[Math.min(D.length-1,i+1)],plan=p[2].plan||(p[2].n==='улица Мира'&&MIRA.k(p[0],p[1])?MIRA:null);
    return plan?plan.drive(p[0],p[1],(b[0]-a[0])*plan.dir[0]+(b[1]-a[1])*plan.dir[1]>0):Math.min(1.8,p[2].w/4)*(isOneWay(p[2])?side:1)});for(let k=0;k<12;k++)off=off.map((v,i)=>(off[Math.max(0,i-1)]+v+off[Math.min(off.length-1,i+1)])/3);
   let P=D.map((p,i)=>{const a=D[Math.max(0,i-2)],b=D[Math.min(D.length-1,i+2)],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1;return[p[0]-tz/l*off[i],p[1]+tx/l*off[i]]});
   for(let k=0;k<6;k++)P=P.map((p,i)=>i&&i<P.length-1?[(P[i-1][0]+p[0]+P[i+1][0])/3,(P[i-1][1]+p[1]+P[i+1][1])/3]:p);
   const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const len=cum[cum.length-1];if(len<60)continue;
   const lane={P,cum,len,stops:[],yields:[],route:way};lanes.push(lane);
   NET.juncs.forEach(j=>{if(j.sig)return;let best=-1,bd=6;P.forEach((p,i)=>{const q=Math.hypot(p[0]-j.x,p[1]-j.z);if(q<bd){bd=q;best=i}});if(best>=0)lane.yields.push({s:cum[best],j})});
   NET.stops.forEach(st=>{const{j,a,d}=st;const c=[j.x+a.ux*d,j.z+a.uz*d];let best=-1,bd=4.5;for(let i=1;i<P.length;i++){const dx=P[i][0]-P[i-1][0],dz=P[i][1]-P[i-1][1],l=Math.hypot(dx,dz)||1;if((dx*st.hx+dz*st.hz)/l<.85)continue;const q=Math.hypot(P[i][0]-c[0],P[i][1]-c[1]);if(q<bd){bd=q;best=i}}if(best>=0)lane.stops.push({s:cum[best],st})});
   }});
 // едущих машин мало: начало и конец маршрута, номер полосы, доля пути
 [[L1,LS,0,.15],[L1,LS,1,.45],[LS,MS,0,.3],[GW_,GM,0,.2],[GM,GW_,0,.6],[MN,MS,0,.35],[IS,IN,0,.5]].forEach(([a,b,side,f])=>{const L=lanes.filter(l=>l.route[0]===a&&l.route[l.route.length-1]===b)[side];if(!L)return;const v=8+crnd()*4;movers.push({L,s:f*L.len,v,vmax:v,wait:0,x:1e9,z:1e9,dx:0,dz:1})});
 // плотный поток: по каждой полосе машины через ~45 м (на телефоне через ~110 м), не ближе 25 м к уже стоящим; ?cars=1 — прежние 7 машин
 const GAPC=+(new URLSearchParams(location.search).get('carsGap'))||(mobile?110:45);
 if(!/[?&]cars=1\b/.test(location.search))for(const L of lanes)for(let s=12+crnd()*GAPC;s<L.len-12;s+=GAPC*(.75+crnd()*.5)){
  if(movers.some(m=>m.L===L&&Math.abs(m.s-s)<25))continue;const v=7.5+crnd()*5;movers.push({L,s,v,vmax:v,wait:0,x:1e9,z:1e9,dx:0,dz:1})}}
/* фазы, цикл 40 с: 0..16 зелёный главной оси, 16..19 жёлтый, 20..36 зелёный поперечной, 36..39 жёлтый; перед зелёным 1 с красный+жёлтый */
const CYC=40;let sigT=0;const sigPhase=(ji,g)=>(sigT+ji*13+(g?20:0))%CYC,sigState=(ji,g)=>{if(PEDX.has(ji))return pxState(ji,g);const t=sigPhase(ji,g);return t<16?'g':t<19?'y':t<39?'r':'ry'};
/* перекрёсток с отдельной пешеходной фазой (Гоголя — Мира после реконструкции весной 2025): цикл 48 с,
   0..16 главная ось, 20..36 поперечная, 40..47 все машины стоят, идут только пешеходы */
const PEDX=new Set(),pxT=ji=>(sigT+ji*13)%48;
function pxState(ji,g){const t=pxT(ji);return g?(t<19?'r':t<20?'ry':t<36?'g':t<39?'y':'r'):(t<16?'g':t<19?'y':t>=47?'ry':'r')}
function lanePos(L,s){let lo=1,hi=L.cum.length-1;while(lo<hi){const m=(lo+hi)>>1;if(L.cum[m]<s)lo=m+1;else hi=m}const a=L.P[lo-1],b=L.P[lo],t=Math.max(0,Math.min(1,(s-L.cum[lo-1])/((L.cum[lo]-L.cum[lo-1])||1)));return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]}
const sigUpdate=buildSignals();
/* разреженная выборка: общий rnd() расходуется как раньше (по числу на каждую исходную машину), отбор — своим генератором */
let fseed=2107;const fcr=()=>{fseed=fseed*16807%2147483647;return fseed/2147483647};
const carSpots=globalThis.carSpots||[];
{const near=(x,z,P)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<4.5)return true}return false};
 const want=/[?&]cars=1\b/.test(location.search)?Math.max(8,22-carSpots.length):mobile?70:320,SP=/[?&]cars=1\b/.test(location.search)?38:mobile?20:11,cand=parked.map(p=>({p,k:Math.hypot(p[0],p[1])+fcr()*420})).sort((a,b)=>a.k-b.k),keep=[];
 for(const{p}of cand){if(keep.length>=want)break;if(!inDetail(p[0],p[1])||movers.some(m=>near(p[0],p[1],m.L.P))||keep.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<SP)||carSpots.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<9))continue;keep.push(p)}
 // на телефоне — каждая третья машина на стоянках: машины самые тяжёлые объекты сцены (~7 тыс. треугольников каждая)
 parked.splice(0,parked.length,...keep,...(mobile?carSpots.filter((q,i)=>i%3===0):carSpots))}
const NCAR=parked.length+movers.length;
const lightM=new THREE.MeshStandardMaterial({color:0x9ba8b0,roughness:.1,metalness:.6,emissive:0xfff2d6,emissiveIntensity:0});const tailM=new THREE.MeshStandardMaterial({color:0x8e0f0c,roughness:.2,emissive:0xff2a1a,emissiveIntensity:0});
const fleet=[],carMeshes=[];
/* кеш карты теней выключен: на чистой машине с ним кадров заметно меньше, чем без него. Включить для сравнения: ?pfs=1 */
const pfCache=new URLSearchParams(location.search).get('pfs')==='1';
{const models=CARSPEC.map(buildCar);
 for(let i=0;i<NCAR;i++){const m=fcr()<.34?1:0,c=CARSPEC[m].colors;fleet.push({m,moving:i>=parked.length,ph:fcr()*6,color:c[(fcr()*c.length)|0]})}
 models.forEach((M,m)=>{const all=fleet.filter(c=>c.m===m);if(!all.length)return;const sets=[[all,null],[all.filter(c=>!c.moving),false],[all.filter(c=>c.moving),true]];
  const mk=(geo,mat,n,shadow)=>{const a=new THREE.InstancedMesh(geo,mat,n);a.frustumCulled=false;a.castShadow=shadow;a.receiveShadow=true;scene.add(a);carMeshes.push(a);return a};
  for(const[k,pos]of Object.entries(M.G)){if(!pos.length)continue;const geo=creaseGeo(pos,k==='plate'?M.puv:null);
   const lamp=k==='head'||k==='tail';
   for(const[list,moving]of sets.slice(1)){if(!list.length)continue;const a=mk(geo,lamp&&moving?(k==='head'?lightM:tailM):carMats[k],list.length,(!pfCache||!moving)&&(k==='paint'||k==='glass'));list.forEach((c,j)=>{(c.parts||(c.parts=[])).push([a,j]);if(k==='paint')a.setColorAt(j,tcol.set(c.color))})}}
  for(const[k,pos]of Object.entries(M.W)){if(!pos.length)continue;const g=creaseGeo(pos);for(const[list,moving]of sets.slice(1)){if(!list.length)continue;const a=mk(g,k==='chrome'?wheelChrome:carMats[k]||carMats.black,list.length*4,(!pfCache||!moving)&&k==='tire');list.forEach((c,j)=>(c.wheels||(c.wheels=[])).push([a,j*4]))}}})}
const wheelM=new THREE.Matrix4(),wheelL=new THREE.Matrix4(),wheelQ=new THREE.Quaternion(),wheelE=new THREE.Euler(),one=new THREE.Vector3(1,1,1),wheelP=new THREE.Vector3();
function setCar(i,x,z,ang){const c=fleet[i],S=CARSPEC[c.m];if(c.x!==undefined){const d=Math.hypot(x-c.x,z-c.z);if(d<3)c.ph=(c.ph+d/S.r)%(Math.PI*2)}c.x=x;c.z=z;
 /* колёса на асфальте, наклон по высоте под передней и задней осями */
 const sx=Math.sin(ang),sz=Math.cos(ang),yf=H(x+sx*S.za,z+sz*S.za),yr=H(x+sx*S.zb,z+sz*S.zb),k=(yf-yr)/(S.za-S.zb);
 dm.position.set(x,yr-S.zb*k+.1,z);dm.rotation.set(-Math.atan(k),ang,0,'YXZ');dm.scale.set(1,1,1);dm.updateMatrix();dm.rotation.order='XYZ';
 for(const[a,j]of c.parts)a.setMatrixAt(j,dm.matrix);
 let w=0;for(const az of[S.za,S.zb])for(const sd of[1,-1]){wheelQ.setFromEuler(wheelE.set(c.ph,sd<0?Math.PI:0,0,'XYZ'));wheelL.compose(wheelP.set(sd*S.track,S.r,az),wheelQ,one);wheelM.multiplyMatrices(dm.matrix,wheelL);for(const[a,j]of c.wheels)a.setMatrixAt(j+w,wheelM);w++}}
function carsCommit(){for(const a of carMeshes)a.instanceMatrix.needsUpdate=true}
parked.forEach((p,i)=>setCar(i,p[0],p[1],p[2]));
const pfBlob=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.filter='blur(7px)';g.fillStyle='#fff';g.beginPath();g.roundRect(14,16,36,96,14);g.fill();
 const m=new THREE.MeshBasicMaterial({color:0x000000,map:new THREE.CanvasTexture(c),alphaMap:null,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-24});
 const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(geo,m,Math.max(1,movers.length));im.count=movers.length;im.frustumCulled=false;im.renderOrder=1;im.visible=pfCache;scene.add(im);carMeshes.push(im);return{im,m,off:new THREE.Vector2()}})();
function pfBlobSet(j,m){const S=CARSPEC[fleet[parked.length+j].m],ang=Math.atan2(m.dx,m.dz),yf=H(m.x+m.dx*S.za,m.z+m.dz*S.za),yr=H(m.x+m.dx*S.zb,m.z+m.dz*S.zb),k=(yf-yr)/(S.za-S.zb);
 dm.position.set(m.x+pfBlob.off.x,yr-S.zb*k+.14,m.z+pfBlob.off.y);dm.rotation.set(-Math.atan(k),ang,0,'YXZ');dm.scale.set(S.w*3.1,1,(S.zf-S.zr)*1.3);dm.updateMatrix();dm.rotation.order='XYZ';dm.scale.set(1,1,1);pfBlob.im.setMatrixAt(j,dm.matrix)}
movers.forEach(m=>{const p=lanePos(m.L,m.s),q=lanePos(m.L,Math.min(m.L.len,m.s+2));const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;m.x=p[0];m.z=p[1];m.dx=(q[0]-p[0])/l;m.dz=(q[1]-p[1])/l});
function stepCar(m,dt){const L=m.L;let v=m.vmax;const front=m.s+2.4;
 for(const q of L.stops){const ds=q.s-front;if(ds<-.6||ds>40)continue;const st=sigState(q.st.ji,q.st.group);if(st==='g')continue;if(st==='y'&&ds<m.v*m.v/8)continue;v=Math.min(v,ds<=.25?0:Math.sqrt(5*(ds-.2)))}
 // нерегулируемый перекрёсток проезжают по очереди (попутные — колонной)
 let cross=false;for(const q of L.yields){const ds=q.s-m.s;if(ds<-6||ds>15)continue;const o=q.j.owner;
  if(!o||o===m||o.dx*m.dx+o.dz*m.dz>.7||Math.hypot(o.x-q.j.x,o.z-q.j.z)>16||(o.x-q.j.x)*o.dx+(o.z-q.j.z)*o.dz>5||m.wait>9)q.j.owner=m;
  else if(ds>5){v=Math.min(v,Math.sqrt(5*Math.max(0,ds-7)));cross=true}}
 for(const o of movers){if(o===m)continue;const rx=o.x-m.x,rz=o.z-m.z;if(Math.abs(rx)>18||Math.abs(rz)>18)continue;const f=rx*m.dx+rz*m.dz,l=Math.abs(rz*m.dx-rx*m.dz),same=o.dx*m.dx+o.dz*m.dz;
  if(f<=0||f>16||l>1.9||same<-.5)continue;if(same<.5){if(f>8||m.wait>6)continue;cross=true}else if(f<.5&&movers.indexOf(o)>movers.indexOf(m))continue;const gap=f-7;v=Math.min(v,gap<=0?0:Math.sqrt(5*gap))}
 m.v=v<m.v?v:Math.min(v,m.v+2.5*dt);m.wait=m.v<.3&&cross?m.wait+dt:(m.v>2?0:m.wait);
 let s=m.s+m.v*dt;if(s>L.len){// в начале участка ждём, только пока там машина, едущая туда же (встречные не в счёт — иначе взаимный затор)
  const p0=L.P[0],p1=L.P[1],l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])||1;if(movers.some(o=>o!==m&&Math.hypot(o.x-p0[0],o.z-p0[1])<8&&(o.dx*(p1[0]-p0[0])+o.dz*(p1[1]-p0[1]))/l>.5&&Math.abs((o.z-p0[1])*(p1[0]-p0[0])-(o.x-p0[0])*(p1[1]-p0[1]))/l<1.9))s=L.len;else s=0}m.s=s}
function moveCars(dt){sigT+=dt;sigUpdate();movers.forEach((m,j)=>{stepCar(m,dt);const p=lanePos(m.L,m.s),a=lanePos(m.L,Math.max(0,m.s-1.6)),b=lanePos(m.L,Math.min(m.L.len,m.s+1.6));const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;m.x=p[0];m.z=p[1];m.dx=(b[0]-a[0])/l;m.dz=(b[1]-a[1])/l;
 setCar(parked.length+j,m.x,m.z,Math.atan2(m.dx,m.dz));pfBlobSet(j,m)});carsCommit()}




function tlSignals(sj){
 const TL_SIGNS=true;// знаки на стойках светофора
 const bat=new Map(),o=new THREE.Object3D(),v=new THREE.Vector3(),yUp=new THREE.Vector3(0,1,0);
 const put=(geo,mat,x,y,z,ry=0,sx=1,sy=1,sz=1)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();const k=geo.uuid+mat.uuid;let e=bat.get(k);if(!e)bat.set(k,e={geo,mat,m:[]});e.m.push(o.matrix.clone());return e.m.length-1};
 const std=(color,rough,metal=0,x={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:rough,metalness:metal},x));
 const galv=std(0x8d939a,.45,.65),black=std(0x141619,.5,.15),inner=std(0x0b0c0d,.8,0,{side:THREE.DoubleSide}),conc=std(0x9a978f,.95),grey=std(0xb9bcb8,.55,.3),dgrey=std(0x5d6166,.6,.3);
 const tube=new THREE.CylinderGeometry(1,1,1,10),box=new THREE.BoxGeometry(1,1,1);
 const rod=(a,b,r,mat=galv)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);v.subVectors(B,A);const L=v.length();o.position.addVectors(A,B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(yUp,v.normalize());o.scale.set(r,L,r);o.updateMatrix();const k=tube.uuid+mat.uuid;let e=bat.get(k);if(!e)bat.set(k,e={geo:tube,mat,m:[]});e.m.push(o.matrix.clone())};
 // корпус секции с фаской, задняя стенка на z=0, передняя на z=D
 const shell=(w,D)=>{const h=w/2-.022,r=.035,sh=new THREE.Shape();sh.moveTo(-h+r,-h);sh.lineTo(h-r,-h);sh.quadraticCurveTo(h,-h,h,-h+r);sh.lineTo(h,h-r);sh.quadraticCurveTo(h,h,h-r,h);sh.lineTo(-h+r,h);sh.quadraticCurveTo(-h,h,-h,h-r);sh.lineTo(-h,-h+r);sh.quadraticCurveTo(-h,-h,-h+r,-h);
  const g=new THREE.ExtrudeGeometry(sh,{depth:D-.044,bevelThickness:.022,bevelSize:.02,bevelSegments:1,curveSegments:3});g.translate(0,0,.022);return g};
 // козырёк: открытая снизу труба, нижние края короче верха
 const hood=(r,L)=>{const g=new THREE.CylinderGeometry(r,r*1.04,1,20,1,true,Math.PI-1.95,3.9);g.rotateX(Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const front=p.getZ(i)>0,k=Math.max(0,Math.min(1,(p.getY(i)/r+.4)/1.4));p.setZ(i,front?L*(.3+.7*k):0)}g.computeVertexNormals();return g};
 const lensG=new THREE.RingGeometry(0,1,24,3);{const p=lensG.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.22*(1-p.getX(i)**2-p.getY(i)**2));lensG.computeVertexNormals()}
 const bezelG=new THREE.TorusGeometry(1,.11,6,24);
 const veh={w:.36,D:.2,r:.135,shell:shell(.36,.2),hood:hood(.158,.26)},ped={w:.3,D:.17,r:.115,shell:shell(.3,.17),hood:hood(.134,.17)};
 const tex=(draw,s=128)=>canvasTex(draw,s,s,true,false);
 const dots=(g,s)=>{const c=document.createElement('canvas');c.width=c.height=s;const d=c.getContext('2d');d.fillStyle='#8a8a8a';d.fillRect(0,0,s,s);d.fillStyle='#fff';for(let y=4;y<s;y+=8)for(let x=(y>>3&1)*4+2;x<s;x+=8){d.beginPath();d.arc(x,y,3.2,0,7);d.fill()}g.globalCompositeOperation='multiply';g.drawImage(c,0,0);g.globalCompositeOperation='source-over'};
 const fig=walk=>tex((g,s)=>{g.fillStyle='#000';g.fillRect(0,0,s,s);g.fillStyle=g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';const line=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
  g.beginPath();g.arc(walk?70:64,23,11,0,7);g.fill();
  if(walk){line(19,[66,45],[60,72]);line(11,[60,72],[77,89],[81,112]);line(11,[60,72],[52,92],[34,108]);line(9,[68,45],[85,60],[98,63]);line(9,[63,46],[46,56],[41,73])}
  else{line(26,[64,49],[64,70]);line(11,[56,72],[55,112]);line(11,[72,72],[73,112]);line(9,[47,45],[43,76]);line(9,[81,45],[85,76])}dots(g,s)});
 const lit=(map)=>new THREE.MeshBasicMaterial({color:0xffffff,map});
 const mLed=lit(tex((g,s)=>{g.fillStyle='#fff';g.fillRect(0,0,s,s);dots(g,s)})),mStand=lit(fig(false)),mWalk=lit(fig(true));
 nightHooks.push(n=>{for(const m of[mLed,mStand,mWalk])m.color.setScalar(1-.22*n)});// ночью светят мягче
 const lens=[];
 // головка: (x,y,z) — ось крепления (задняя стенка), y — середина головки; (fx,fz) — куда смотрят линзы
 const head=(T,x,y,z,fx,fz,cols,ji,g,isPed)=>{const ry=Math.atan2(fx,fz),n=cols.length,at=(f,dy)=>[x+fx*f,y+dy,z+fz*f];
  cols.forEach((c,i)=>{const dy=((n-1)/2-i)*T.w;put(T.shell,black,...at(0,dy),ry);put(bezelG,black,...at(T.D+.002,dy),ry,T.r+.008,T.r+.008,.12);put(T.hood,inner,...at(T.D,dy),ry);
   const mat=!isPed?mLed:c==='g'?mWalk:mStand,idx=put(lensG,mat,...at(T.D+.004,dy),ry,T.r,T.r,T.r*.6);lens.push({mat,idx,c,ji,g,ped:isPed})});
  for(const s of[1,-1])put(box,black,...at(T.D/2,s*(n*T.w/2+.02)),ry,T.w*.45,.045,T.D*.55)};
 // знаки
 const plate=(w,h,map)=>({g:new THREE.PlaneGeometry(w,h),m:std(0xffffff,.45,0,{map,transparent:false,alphaTest:.5})});
 const s519=plate(.76,.76,tex((g,s)=>{g.fillStyle='#d4ee1e';g.fillRect(0,0,s,s);g.fillStyle='#1457a8';g.fillRect(17,17,222,222);g.fillStyle='#fff';g.beginPath();g.moveTo(128,38);g.lineTo(226,212);g.lineTo(30,212);g.fill();
   g.fillStyle=g.strokeStyle='#111';g.lineCap=g.lineJoin='round';const line=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};g.beginPath();g.arc(136,94,12,0,7);g.fill();line(16,[132,116],[124,145]);line(11,[124,145],[145,166],[150,190]);line(11,[124,145],[112,170],[96,188]);line(8,[132,118],[150,136],[164,138]);line(8,[128,118],[110,130],[106,146]);
   for(let i=0;i<5;i++){g.beginPath();g.moveTo(58+i*30,196);g.lineTo(72+i*30,196);g.lineTo(64+i*30,210);g.lineTo(48+i*30,210);g.fill()}},256));
 const sStop=plate(.7,.35,canvasTex((g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#111';g.font='700 74px "PT Sans Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('СТОП',w/2,h/2+4)},256,128,true,false));
 const s21=plate(.86,.86,tex((g,s)=>{g.clearRect(0,0,s,s);const q=(r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(128,128-r);g.lineTo(128+r,128);g.lineTo(128,128+r);g.lineTo(128-r,128);g.fill()};q(127,'#222');q(122,'#fff');q(88,'#222');q(84,'#f6bd12')},256));
 const sign=(S,x,y,z,fx,fz)=>{const ry=Math.atan2(fx,fz);put(S.g,S.m,x+fx*.105,y,z+fz*.105,ry);put(S.g,dgrey,x+fx*.095,y,z+fz*.095,ry+Math.PI);put(box,dgrey,x+fx*.058,y,z+fz*.058,ry,.14,.06,.05)};
 // ближайшее место вне асфальта вбок от проезжей части; вдоль подхода допустимы только сдвиги es (стойка не должна оказаться позади стоп-линии)
 const clear=(j,a,d,side,es=[0,-.5,-1,-1.5,-2,-2.5,-3])=>{let best=null,bc=1e9;for(const e of es)for(let l=0;l<=12;l+=.25){const cost=Math.abs(e)+l;if(cost>=bc)continue;const lat=a.hw+.75+l,x=j.x+a.ux*(d+e)-a.uz*side*lat,z=j.z+a.uz*(d+e)+a.ux*side*lat;if(!NET.onAsph(x,z,.45)){bc=cost;best=[x,z,lat,d+e]}}
  const r=best||[j.x+a.ux*d-a.uz*side*(a.hw+.75),j.z+a.uz*d+a.ux*side*(a.hw+.75),a.hw+.75,d];if(!best)r[4]=true;return r};
 const post=(x,z,h,r)=>{const y=H(x,z);put(tube,conc,x,y+.04,z,0,.24,.2,.24);put(tube,dgrey,x,y+.24,z,0,r+.04,.22,r+.04);rod([x,y+.1,z],[x,y+h,z],r);put(tube,dgrey,x,y+h+.025,z,0,r+.015,.05,r+.015);return y};
 // стойки у стоп-линий (справа от подъезжающих; на односторонней — с обеих сторон)
 const poles=new Map(),cab=new Set();
 // Гоголя — Мира: отдельная пешеходная фаза и дополнительная секция направо на Мира со стороны Первомайской (горит вместе с Гоголя)
 const GMj=sj.findIndex(j=>Math.hypot(j.x-229,j.z-133)<9);if(GMj>=0)PEDX.add(GMj);
 const mArrow=lit(tex((g,s)=>{g.fillStyle='#000';g.fillRect(0,0,s,s);g.fillStyle='#fff';g.beginPath();[[22,54],[70,54],[70,30],[108,64],[70,98],[70,74],[22,74]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();dots(g,s)}));
 const gArm=j=>{const a=j.arms.find(a=>a.n==='улица Гоголя');return a?(Math.abs(a.ux*j.arms[0].ux+a.uz*j.arms[0].uz)>.7?0:1):0};
 const rightSec=(q,x,y,z,fx,fz)=>{const rx=fz,rz=-fx,T=veh,dy=-T.w,cx=x+rx*(T.w+.04),cz=z+rz*(T.w+.04),ry=Math.atan2(fx,fz),at=f=>[cx+fx*f,y+dy,cz+fz*f];
  put(T.shell,black,...at(0),ry);put(bezelG,black,...at(T.D+.002),ry,T.r+.008,T.r+.008,.12);put(T.hood,inner,...at(T.D),ry);
  const idx=put(lensG,mArrow,...at(T.D+.004),ry,T.r,T.r,T.r*.6);lens.push({mat:mArrow,idx,c:'a',ji:q.ji,g:gArm(q.j),ped:false});
  put(box,black,x+rx*(T.w/2+.02),y+dy,z+rz*(T.w/2+.02),ry,.06,.05,T.D*.5)};
 NET.stops.forEach(q=>{q.ji=sj.indexOf(q.j);const{j,a,d}=q,dd=d-(j.mid?1:.55),fx=a.ux,fz=a.uz,main=a.r.k==='S';
  for(let s of q.one?[1,-1]:[1]){let[x,z,lat]=clear(j,a,dd,-s),left=false;
   // справа нет тротуара и газона (широкое горло перекрёстка): стойка слева, головка на консоли над своей полосой
   if(s>0&&lat>a.hw+3){s=-1;[x,z,lat]=clear(j,a,dd,1);left=true}
   const sd=-s,arm=left||(s>0&&main),h=arm?6.35:TL_SIGNS&&main?4.75:4.1,y=post(x,z,h,arm?.11:.075);poles.set(q.ji+'/'+j.arms.indexOf(a)+'/'+sd,[x,z,y]);
   head(veh,x+fx*.12,y+3.45,z+fz*.12,fx,fz,['r','y','g'],q.ji,q.group,false);if(q.ji===GMj&&a.n==='улица Мира'&&a.ux<0&&a.uz<0)rightSec(q,x+fx*.12,y+3.45,z+fz*.12,fx,fz);for(const dy of[3.05,3.85])rod([x,y+dy,z],[x+fx*.13,y+dy,z+fz*.13],.025,black);
   if(TL_SIGNS){sign(s519,x,y+2.38,z,fx,fz);if(!left)sign(sStop,x,y+1.78,z,fx,fz);if(main)sign(s21,x,y+4.5,z,fx,fz)}
   if(arm){// консоль с дублирующей головкой над проезжей частью
    const ix=a.uz*sd,iz=-a.ux*sd,L=lat+(left?1:-1)*a.hw*.45,ex=x+ix*L,ez=z+iz*L;rod([x,y+6.22,z],[ex+ix*.15,y+6.22,ez+iz*.15],.07);rod([x,y+5.35,z],[x+ix*1.5,y+6.18,z+iz*1.5],.035);
    head(veh,ex+fx*.02,y+5.6,ez+fz*.02,fx,fz,['r','y','g'],q.ji,q.group,false);rod([ex,y+6.2,ez],[ex,y+6.12,ez],.05,black)}}});
 // пешеходные секции по обе стороны каждого перехода: лицом через дорогу; на стойке транспортного, где она есть
 sj.forEach((j,ji)=>{(j.mid?[j.arms[0]]:j.arms).forEach(a=>{const ai=j.arms.indexOf(a),g=j.mid?0:(Math.abs(a.ux*j.arms[0].ux+a.uz*j.arms[0].uz)>.7?0:1),zd=NET.zd(j,a);if(a.noZeb)return;
  for(const sd of[1,-1]){const fx=a.uz*sd,fz=-a.ux*sd;let p=poles.get(ji+'/'+ai+'/'+sd),x,y,z;
   if(p){[x,z,y]=p;x-=a.ux*.28;z-=a.uz*.28;for(const dy of[2.15,2.85])rod([x+a.ux*.28,y+dy,z+a.uz*.28],[x,y+dy,z],.025,black)}else{const r=clear(j,a,zd+2,sd,[0,-.5,.5,-1,1]);[x,z]=r;
    if(r[4]){// сплошной асфальт: низкий островок под стойкой
     x=r[0];z=r[1];put(tube,conc,x,H(x,z)+.09,z,0,.6,.14,.6)}
    y=post(x,z,2.95,.06)}
   head(ped,x+fx*(p?-.04:.07),y+2.5,z+fz*(p?-.04:.07),fx,fz,['r','g'],ji,g,true)}})});
 // шкаф управления: один на перекрёсток, на газоне за стойкой
 NET.stops.forEach(q=>{if(cab.has(q.ji))return;cab.add(q.ji);const{j,a,d}=q,[x,z]=clear(j,a,d+1.8,-1,[0,.5,1,1.5,2,3,4]),y=H(x,z),ry=Math.atan2(a.ux,a.uz);
  put(box,conc,x,y+.1,z,ry,.5,.3,.86);put(box,grey,x,y+.85,z,ry,.4,1.2,.74);put(box,dgrey,x,y+1.48,z,ry,.48,.06,.82);
  for(const s of[1,-1]){const nx=Math.cos(ry)*s,nz=-Math.sin(ry)*s;put(box,dgrey,x+nx*.203,y+.85,z+nz*.203,ry,.01,1.08,.012);put(box,black,x+nx*.205,y+.95,z+nz*.205+0,ry,.012,.12,.03)}});
 const meshes=new Map();
 for(const{geo,mat,m}of bat.values()){const im=new THREE.InstancedMesh(geo,mat,m.length);m.forEach((q,i)=>im.setMatrixAt(i,q));im.castShadow=geo===tube||geo===box||geo===veh.shell||geo===ped.shell;im.receiveShadow=!mat.isMeshBasicMaterial;im.computeBoundingSphere();scene.add(im);if(geo===lensG){meshes.set(mat,im);im.userData.pfDyn=1}}
 const col=new THREE.Color(),ON={r:[2.4,.04,.02],y:[2,.9,0],g:[0,1.7,.6],a:[0,1.7,.6]},OFF={r:[.07,.008,.006],y:[.075,.045,.002],g:[.002,.05,.028],a:[.002,.05,.028]};
 const paint=(l,on)=>{const c=(on?ON:OFF)[l.c],im=meshes.get(l.mat);im.setColorAt(l.idx,col.setRGB(c[0],c[1],c[2]));im.instanceColor.needsUpdate=true};
 lens.forEach(l=>paint(l,false));
 return{lens,paint,galv}}
function buildSignals(){const sj=NET.juncs.filter(j=>j.sig);
 const{lens,paint,galv}=tlSignals(sj),pm={material:galv};
 // знаки на концах односторонних участков: на въезде 5.5, с противоположного конца 3.1
 const t55=canvasTex((g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#1557b0';g.fillRect(8,8,112,112);g.fillStyle='#fff';g.beginPath();[[64,16],[94,58],[76,58],[76,112],[52,112],[52,58],[34,58]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()},128,128,true,false);
 const t31=canvasTex((g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(64,64,63,0,7);g.fill();g.fillStyle='#c8161d';g.beginPath();g.arc(64,64,57,0,7);g.fill();g.fillStyle='#fff';g.fillRect(24,53,80,22)},128,128,true,false);
 const plate=new THREE.PlaneGeometry(.9,.9),disk=new THREE.CircleGeometry(.45,24),post=new THREE.CylinderGeometry(.05,.05,2.6,6),m55=new THREE.MeshStandardMaterial({map:t55,roughness:.5}),m31=new THREE.MeshStandardMaterial({map:t31,roughness:.5}),mb=new THREE.MeshStandardMaterial({color:0x8a8f94,roughness:.6});
 const sign=(entry,x,z,fx,fz)=>{const g=new THREE.Group();const p=new THREE.Mesh(post,pm.material);p.position.y=1.3;const geo=entry?plate:disk;const f=new THREE.Mesh(geo,entry?m55:m31);f.position.set(0,2.75,.07);const b=new THREE.Mesh(geo,mb);b.position.set(0,2.75,.06);b.rotation.y=Math.PI;g.add(p,f,b);g.position.set(x,H(x,z),z);g.rotation.y=Math.atan2(fx,fz);scene.add(g)};
 Object.keys(ONEWAY).forEach(n=>{const one=roadLines.filter(r=>r.n===n&&isOneWay(r));const close=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<2,last=r=>r.P[r.P.length-1];
  const put=(p,q,hw,entry)=>{let ux=q[0]-p[0],uz=q[1]-p[1];const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;// (ux,uz) — по ходу движения
   const d=entry?14:-14,x=p[0]+ux*d,z=p[1]+uz*d;for(const sd of[1,-1])sign(entry,x-uz*sd*(hw+.9),z+ux*sd*(hw+.9),entry?-ux:ux,entry?-uz:uz)};
  one.filter(r=>!one.some(o=>close(last(o),r.P[0]))).forEach(r=>put(r.P[0],r.P[1],r.w/2,true));
  one.filter(r=>!one.some(o=>close(o.P[0],last(r)))).forEach(r=>{const a=r.P[r.P.length-2],b=last(r);put(b,[2*b[0]-a[0],2*b[1]-a[1]],r.w/2,false)})});
 let tk=-1;
 return()=>{const tick=Math.floor(sigT*2);if(tick===tk)return;tk=tick;lens.forEach(l=>{const st=sigState(l.ji,l.g);let on;
   if(l.c==='a')on=st==='g';
   else if(l.ped&&PEDX.has(l.ji)){const t=pxT(l.ji),go=t>=40&&t<47;on=l.c==='g'?go&&(t<45||tick%2===0):!go}
   else if(l.ped){const t=sigPhase(l.ji,l.g),go=t>=20&&t<36;on=l.c==='g'?go&&(t<32||tick%2===0):!go}// пешеход идёт через эту улицу, пока горит поперечная
   else on=l.c==='r'?st==='r'||st==='ry':l.c==='y'?st==='y'||st==='ry':st==='g';
   paint(l,on)})}}
window.__traffic={movers,lanes,sigState,step:moveCars,NET,parked};
moveCars(0);

export {movers,lightM,tailM,pfBlob,pfBlobSet,pfCache,moveCars,carMeshes,fleet};
