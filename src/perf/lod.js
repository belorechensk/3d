// Дальние машины и клёны упрощённой формой. Вызывается каждый кадр после pfFrame. ?dlod=0 — выключить (?lod=0 выключает и это, и деревья в pf.js).
// pf.js не меняется: исходные наборы снимаются со сцены и остаются данными (по ним по-прежнему пишут
// traffic.js и pf.js), а рисуются копии, разложенные по расстоянию до камеры.
import {THREE} from '../core/loader.js';
import {renderer} from '../core/renderer.js';
import {camera,ntLightDir,scene} from '../core/scene.js';
import {CARSPEC,carMats,wheelChrome} from '../traffic/car-models.js';
import {carMeshes,fleet,lightM,tailM} from '../traffic/traffic.js';
import {mobile} from '../core/geo.js';
// машины дальше этого не рисуются вовсе: в тумане их не видно, а при плотном потоке их сотни
const CAR_HIDE=mobile?280:600;

const on=!/[?&]d?lod=0/.test(location.search),frustum=new THREE.Frustum(),pm=new THREE.Matrix4(),sphere=new THREE.Sphere();
/* расстояние, на котором отрезок len метров занимает px пикселей */
const farther=(len,px)=>renderer.domElement.height*len/(2*Math.tan(camera.fov*Math.PI/360)*px);

/* ---------- машины: дальняя — силуэт, стёкла, крыша, колёса и огни (~150 треугольников вместо ~7000) ---------- */
function prism(out,w,pts){// выпуклый профиль [z,y] (по кругу), вытянутый поперёк на ±w
 const tri=(a,b,c)=>out.push(...a,...b,...c),P=(x,i)=>[x,pts[i][1],pts[i][0]];
 let s=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];s+=a[0]*b[1]-b[0]*a[1]}
 const q=s<0?pts:pts.slice().reverse();pts=q;
 for(let i=1;i+1<pts.length;i++){tri(P(w,0),P(w,i),P(w,i+1));tri(P(-w,0),P(-w,i+1),P(-w,i))}
 for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;tri(P(w,i),P(-w,i),P(-w,j));tri(P(w,i),P(-w,j),P(w,j))}}
function farParts(S){const G={paint:[],glass:[],black:[],chrome:[],head:[],tail:[],tire:[],wheel:[]},C=S.cab,T=S.top,w=S.w-.02;
 const yA=T.reduce((a,p)=>Math.max(a,p[1]),0)-.02,yR=C.roof-.05;
 prism(G.paint,w,[[S.zr,.5],[S.zr,T[0][1]],[S.zr+.7,yA],[S.zf-.7,yA-.02],[S.zf,T[T.length-1][1]],[S.zf,.5]]);
 prism(G.black,w-.03,[[S.zr+.05,.3],[S.zr+.05,.5],[S.zf-.05,.5],[S.zf-.05,.3]]);
 prism(G.glass,w-.12,[[C.D,yA-.02],[C.C,yR],[C.B,yR],[C.A,yA-.02]]);
 prism(G.paint,C.wr+.02,[[C.C-.02,yR-.01],[C.C+.1,C.roof+.02],[C.B-.1,C.roof+.02],[C.B+.04,yR-.01]]);
 for(const[z,d]of[[S.zf,1],[S.zr,-1]]){const Z=z+d*.03;prism(G.chrome,w+.02,[[Z-.05,.44],[Z-.05,.54],[Z+.05,.54],[Z+.05,.44]]);
  for(const x of[-.55,.55]){const q=(px,py)=>[x+px*d,py,z+d*.012],m=G[d>0?'head':'tail'],a=q(-.14,.62),b=q(.14,.62),c=q(.14,.76),e=q(-.14,.76);m.push(...a,...b,...c,...a,...c,...e)}}
 // колесо: восьмигранник шиной и диском, ось вдоль x
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=(i+1)/8*Math.PI*2,p=(x,t,r)=>[x,Math.cos(t)*r,Math.sin(t)*r],r=S.r;
  G.tire.push(...p(-.09,a,r),...p(.09,a,r),...p(.09,b,r),...p(-.09,a,r),...p(.09,b,r),...p(-.09,b,r),
   ...p(.09,a,r),...p(.09,a,r*.6),...p(.09,b,r*.6),...p(.09,a,r),...p(.09,b,r*.6),...p(.09,b,r));
  G.wheel.push(...p(.09,0,0),...p(.09,b,r*.6),...p(.09,a,r*.6))}
 // грани наружу
 for(const k of['tire','wheel']){const A=G[k];for(let i=0;i<A.length;i+=9){const ux=A[i+3]-A[i],uy=A[i+4]-A[i+1],uz=A[i+5]-A[i+2],vx=A[i+6]-A[i],vy=A[i+7]-A[i+1],vz=A[i+8]-A[i+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,
   cy=(A[i+1]+A[i+4]+A[i+7])/3,cz=(A[i+2]+A[i+5]+A[i+8])/3,flat=Math.abs(A[i]-A[i+3])<1e-6&&Math.abs(A[i]-A[i+6])<1e-6,out=flat?nx:ny*cy+nz*cz;
   if(out<0)for(let j=0;j<3;j++){const t=A[i+3+j];A[i+3+j]=A[i+6+j];A[i+6+j]=t}}}
 return G}
const geo=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g};

const cars={near:[],far:[],src:[],st:null,ver:''};
function carInit(){
 // у каждого набора: какая машина стоит в каждой ячейке
 const owner=new Map(carMeshes.map(a=>[a,[]]));
 fleet.forEach((c,i)=>{for(const[a,j]of c.parts)owner.get(a)[j]=i;for(const[a,j]of c.wheels)for(let w=0;w<4;w++)owner.get(a)[j+w]=i});
 cars.st=new Int8Array(fleet.length).fill(-1);
 const clone=(g,mat,n,cast,recv,colored)=>{const im=new THREE.InstancedMesh(g,mat,n);if(colored)im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);
  im.frustumCulled=false;im.castShadow=cast;im.receiveShadow=recv;im.count=0;im.visible=false;scene.add(im);return im};
 for(const a of carMeshes){const own=owner.get(a);if(!own.length)continue;// пятна-тени под машинами остаются как есть
  const near=clone(a.geometry,a.material,a.count,a.castShadow,a.receiveShadow,!!a.instanceColor);near.name='car';
  cars.near.push({src:a,im:near,own});a.removeFromParent()}
 CARSPEC.forEach((S,m)=>{const ids=fleet.map((c,i)=>i).filter(i=>fleet[i].m===m);if(!ids.length)return;const G=farParts(S);
  // ход и стоянка — разные лампы: у едущих они горят ночью
  for(const moving of[false,true]){const list=ids.filter(i=>fleet[i].moving===moving);if(!list.length)continue;
   const add=(a,mat,cast,colored,wheel)=>{if(!a.length)return;const im=clone(geo(a),mat,list.length*(wheel?4:1),cast,true,colored);im.name='car-far';cars.far.push({im,list,wheel,colored})};
   add(G.paint,carMats.paint,true,true);add(G.glass,carMats.glass,true);add(G.black,carMats.black,false);add(G.chrome,carMats.chrome,false);
   add(G.head,moving?lightM:carMats.head,false);add(G.tail,moving?tailM:carMats.tail,false);add(G.tire,carMats.tire,true,false,true);add(G.wheel,wheelChrome,false,false,true)}})}

function carFrame(){
 if(!cars.st)carInit();
 const D=mobile?Math.max(30,farther(4,70)):Math.max(55,farther(4,45)),c=camera.position,sy=Math.max(.1,ntLightDir.y),R=3+Math.min(40,2*Math.sqrt(Math.max(0,1-sy*sy))/sy);
 const e=cars.body.map(([a,j])=>a.instanceMatrix.array.subarray(j*16,j*16+16));let changed=false;
 for(let i=0;i<fleet.length;i++){const m=e[i];sphere.center.set(m[12],m[13]+.7,m[14]);sphere.radius=R;let v=0;
  if(frustum.intersectsSphere(sphere)){const d=Math.hypot(m[12]-c.x,m[13]-c.y,m[14]-c.z);v=d>CAR_HIDE?0:d>D*(cars.st[i]===2?.95:1)?2:1}
  if(v!==cars.st[i]){cars.st[i]=v;changed=true}}
 const ver=cars.near.map(n=>n.src.instanceMatrix.version).join();
 if(!changed&&ver===cars.ver)return;cars.ver=ver;
 for(const{src,im,own}of cars.near){let n=0;for(let j=0;j<own.length;j++){if(cars.st[own[j]]!==1)continue;im.instanceMatrix.array.set(src.instanceMatrix.array.subarray(j*16,j*16+16),n*16);
    if(src.instanceColor)im.instanceColor.array.set(src.instanceColor.array.subarray(j*3,j*3+3),n*3);n++}
  show(im,n)}
 for(const{im,list,wheel,colored}of cars.far){let n=0;for(const i of list){if(cars.st[i]!==2)continue;
    if(wheel){const[a,j]=fleet[i].wheels[0];im.instanceMatrix.array.set(a.instanceMatrix.array.subarray(j*16,j*16+64),n*16);n+=4}
    else{im.instanceMatrix.array.set(e[i],n*16);if(colored){const[a,j]=cars.body[i];im.instanceColor.array.set(a.instanceColor.array.subarray(j*3,j*3+3),n*3)}n++}}
  show(im,n)}}
const show=(im,n)=>{im.count=n;im.visible=n>0;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true};

/* ---------- клёны: за дальним набором pf — ещё один, совсем дальний (каждый второй его листок, крупнее; один ствол) ---------- */
function thin(g){const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array,p=[],n=[],u=[];
 for(let l=0;l*36<P.length;l+=2){const a=l*36,c=[0,1,2].map(k=>(P[a+k]+P[a+6+k])/2);
  for(let v=l*12;v<l*12+12;v++){for(let k=0;k<3;k++){p.push(c[k]+(P[v*3+k]-c[k])*1.38);n.push(N[v*3+k])}u.push(U[v*2],U[v*2+1])}}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return q}
function trunk(g){const P=g.attributes.position.array,N=g.attributes.normal.array,p=[],n=[],A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),t=new THREE.Triangle();
 for(let i=0;i+8<P.length;i+=9){A.fromArray(P,i);B.fromArray(P,i+3);C.fromArray(P,i+6);
  if(2*t.set(A,B,C).getArea()/Math.max(A.distanceTo(B),B.distanceTo(C),C.distanceTo(A),1e-6)<.16)continue;
  for(let j=i;j<i+9;j++){p.push(P[j]);n.push(N[j])}}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return q}
let trees=null;
function treeInit(){const found=[];scene.traverse(o=>{if(o.name==='tree-far')found.push(o)});
 trees=found.map(src=>{const leaf=!!src.geometry.attributes.uv,max=src.instanceMatrix.count;
  const[mid,far]=[src.geometry,leaf?thin(src.geometry):trunk(src.geometry)].map((g,i)=>{const im=new THREE.InstancedMesh(g,src.material,max);if(src.instanceColor)im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(max*3),3);
   im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.count=0;im.visible=false;im.name=i?'tree-vfar':'tree-far';scene.add(im);return im});
  src.removeFromParent();return{src,mid,far,st:new Uint8Array(max),sig:''}})}
function treeFrame(){
 if(!trees)treeInit();
 const D=Math.max(230,farther(1.4,6)),c=camera.position;
 for(const t of trees){const{src,mid,far,st}=t,e=src.instanceMatrix.array,n=src.visible?src.count:0;let changed=false;
  for(let i=0;i<n;i++){const v=Math.hypot(e[i*16+12]-c.x,e[i*16+13]+5-c.y,e[i*16+14]-c.z)>D*(st[i]===2?.95:1)?2:1;if(v!==st[i]){st[i]=v;changed=true}}
  const sig=n+':'+src.instanceMatrix.version+':'+(src.instanceColor?.version??'');if(!changed&&sig===t.sig)continue;t.sig=sig;
  const cnt=[0,0];for(let i=0;i<n;i++){const k=st[i]-1,im=k?far:mid,j=cnt[k]++;im.instanceMatrix.array.set(e.subarray(i*16,i*16+16),j*16);if(src.instanceColor)im.instanceColor.array.set(src.instanceColor.array.subarray(i*3,i*3+3),j*3)}
  show(mid,cnt[0]);show(far,cnt[1])}}

function lodFrame(){if(!on)return;
 camera.updateMatrixWorld();frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
 cars.body??=fleet.map(c=>c.parts.find(([a])=>a.material===carMats.paint));
 carFrame();treeFrame()}

export {lodFrame};
