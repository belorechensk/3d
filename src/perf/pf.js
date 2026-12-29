// Оптимизация отрисовки (pf)
import {THREE,TSL} from '../core/loader.js';
import {H} from '../core/height.js';
import {mobile} from '../core/geo.js';
import {renderer} from '../core/renderer.js';
import {SM,camera,controls,ntLightDir,sc,scene,sun} from '../core/scene.js';
import {far,terrain} from '../ground/terrain.js';
import {LM,hooks,parkOn} from '../landmarks/common.js';
import {leafM,woodM} from '../vegetation/maples.js';
import {pfCache} from '../traffic/traffic.js';
import {pfSh} from '../core/post.js';
import {state} from '../weather/weather.js';
import {applyAll} from '../weather/daylight.js';

// без листвы (зима) упрощённые ветви видны, поэтому голое дерево упрощается только дальше: на телефоне в 1,6 раза, на ПК не упрощается
const TREE_D_PHONE=105,BARE=mobile?1.6:Infinity;
const pfQ=new URLSearchParams(location.search),pfDet=[],pfLod=[],pfMovers=[];let pfT=0;
sun.shadow.autoUpdate=!pfCache;
function pfShadow(dt){const dist=camera.position.distanceTo(controls.target),S=Math.max(140,Math.min(900,dist*1.25)),tg=controls.target;
 const snap=S*2/SM,tx=Math.round(tg.x/snap)*snap,tz=Math.round(tg.z/snap)*snap;
 pfSh.t+=dt;pfSh.cd-=dt;
 let need=pfSh.dirty||pfSh.n<4||Math.abs(S/pfSh.S-1)>.08||Math.hypot(tx-pfSh.x,tz-pfSh.z)>S*.08;
 // колесо обозрения крутится медленно: его тень обновляем раз в секунду, только летом и вблизи
 if(!need&&parkOn&&pfSh.t>1&&pfMovers.some(p=>p.distanceTo(camera.position)<420))need=true;
 if(!need&&!sun.shadow.autoUpdate)return;
 pfSh.dirty=false;pfSh.n++;pfSh.t=0;pfSh.S=S;pfSh.x=tx;pfSh.z=tz;
 sc.left=-S;sc.right=S;sc.top=S;sc.bottom=-S;sc.updateProjectionMatrix();
 sun.target.position.set(tx,tg.y,tz);sun.position.set(tx,tg.y,tz).addScaledVector(ntLightDir,2200);sun.shadow.needsUpdate=true}
const pfLodOn=pfQ.get('lod')!=='0',pfTr=[],pfFr=new THREE.Frustum(),pfFm=new THREE.Matrix4(),pfSp=new THREE.Sphere(new THREE.Vector3(),30);
/* клён вдали: каждый третий листок, увеличенный в 1,65 раза (один листок в геометрии — 12 вершин) */
function pfLeafLo(g){const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array,p=[],n=[],u=[];
 for(let l=0;l*36<P.length;l+=3){const a=l*36,c=[0,1,2].map(k=>(P[a+k]+P[a+6+k])/2);
  for(let v=l*12;v<l*12+12;v++){for(let k=0;k<3;k++){p.push(c[k]+(P[v*3+k]-c[k])*1.65);n.push(N[v*3+k])}u.push(U[v*2],U[v*2+1])}}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return q}
/* ствол клёна вдали: без веточек тоньше ~8 см */
function pfWoodLo(g){const p=g.attributes.position.array,n=g.attributes.normal.array,P2=[],N2=[],A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),t=new THREE.Triangle();
 for(let i=0;i*3<p.length;i+=3){A.fromArray(p,i*3);B.fromArray(p,i*3+3);C.fromArray(p,i*3+6);
  if(2*t.set(A,B,C).getArea()/Math.max(A.distanceTo(B),B.distanceTo(C),C.distanceTo(A),1e-6)<.08)continue;
  for(let j=i*3;j<i*3+9;j++){P2.push(p[j]);N2.push(n[j])}}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N2,3));return q}
/* клёны: исходные наборы остаются только данными (их красит и прячет placeTrees), рисуются два набора на каждую форму — ближний и дальний.
   Дерево переходит из одного в другой по своему расстоянию до камеры; деревья далеко за краем кадра (с запасом на длину тени) не рисуются */
function pfTreeBuild(){const by=new Map();scene.traverse(o=>{if(o.isInstancedMesh&&(o.material===woodM||o.material===leafM)){let l=by.get(o.geometry);if(!l)by.set(o.geometry,l=[]);l.push(o)}});
 for(const[g,src]of by){const m=src[0].material,leaf=m===leafM,n=src.reduce((a,o)=>a+o.count,0);
  const sets=[g,leaf?pfLeafLo(g):pfWoodLo(g)].map((geo,far)=>{const im=new THREE.InstancedMesh(geo,m,n);if(leaf)im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);
   im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.count=0;im.visible=false;im.name=far?'tree-far':'tree-near';scene.add(im);return im});
  for(const o of src)o.removeFromParent();
  pfTr.push({leaf,src,sets,st:new Int8Array(n),sig:''})}}
function pfTrees(){if(!pfTr.length)return;camera.updateMatrixWorld();pfFr.setFromProjectionMatrix(pfFm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  // запас за краем кадра — по длине тени: при низком солнце дерево за спиной всё ещё затеняет видимое
 const sy=Math.max(.1,ntLightDir.y);pfSp.radius=10+Math.min(100,12*Math.sqrt(Math.max(0,1-sy*sy))/sy);
 // на телефоне подробные ветви только вблизи: дальше хватает упрощённых, а треугольников втрое меньше (?treeD=метры — своя граница)
 const D=(+pfQ.get('treeD')||(mobile?TREE_D_PHONE:170))*Math.max(.7,Math.min(1.35,renderer.domElement.height/1575)),c=camera.position,leaves=pfTr.some(t=>t.leaf&&t.src[0].visible);
 for(const t of pfTr){let i=0,ver='',ch=false;
  for(const o of t.src){ver+=';'+o.visible+o.instanceMatrix.version+':'+(o.instanceColor?o.instanceColor.version:'');const e=o.instanceMatrix.array;
   for(let k=0;k<o.count;k++,i++){const x=e[k*16+12],y=e[k*16+13]+5,z=e[k*16+14];pfSp.center.set(x,y,z);let v=0;
    if(o.visible&&pfFr.intersectsSphere(pfSp)){const d=Math.hypot(x-c.x,y-c.y,z-c.z);v=d>D*(t.st[i]===2?.95:1)&&(t.leaf||leaves||d>D*BARE)?2:1}
    if(v!==t.st[i]){t.st[i]=v;ch=true}}}
  if(!ch&&ver===t.sig)continue;t.sig=ver;pfSh.dirty=true;
  const cnt=[0,0];i=0;for(const o of t.src)for(let k=0;k<o.count;k++,i++){const v=t.st[i];if(!v)continue;const im=t.sets[v-1],j=cnt[v-1]++;
   im.instanceMatrix.array.set(o.instanceMatrix.array.subarray(k*16,k*16+16),j*16);if(t.leaf&&o.instanceColor)im.instanceColor.array.set(o.instanceColor.array.subarray(k*3,k*3+3),j*3)}
  t.sets.forEach((im,f)=>{im.count=cnt[f];im.visible=cnt[f]>0;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true})}}
/* шар или тор из набора одинаковых деталей: вариант с меньшим числом граней и расстояние, с которого разница меньше пикселя */
function pfLow(g,scale){const T=THREE.base||THREE,p=g.parameters,tri=g.index?g.index.count/3:0;if(!p||tri<150)return null;let mk,err;
 if(g.type==='SphereGeometry'){mk=(w,h)=>new T.SphereGeometry(p.radius,w,h,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength);err=p.radius*(1-Math.cos(Math.PI/8))}
 else if(g.type==='TorusGeometry'){const n=Math.max(12,Math.round(p.tubularSegments/2));mk=(w,h)=>new T.TorusGeometry(p.radius,p.tube,w?n&&Math.max(4,Math.round(p.radialSegments/2)):p.radialSegments,h?n:p.tubularSegments,p.arc);err=(p.radius+p.tube)*(1-Math.cos(p.arc/2/n))}
 else return null;
 // геометрию могли растянуть или повернуть после создания — тогда по параметрам её не повторить
 const same=g.type==='SphereGeometry'?mk(p.widthSegments,p.heightSegments):mk(0,0);same.computeBoundingBox();g.computeBoundingBox();
 if(same.boundingBox.min.distanceTo(g.boundingBox.min)+same.boundingBox.max.distanceTo(g.boundingBox.max)>1e-3)return null;
 const lo=g.type==='SphereGeometry'?mk(8,Math.max(3,Math.round(5*p.thetaLength/Math.PI))):mk(1,1);
 return lo.index.count/3<tri*.7?{lo,D:err*scale/.0006}:null}
/* мелкая деталь из многих граней (сиденье, столбик, куст) вдали — просто коробка тех же размеров: с 150–200 м разницы не видно, а треугольников втрое меньше */
const pfBoxes=new Map();
function pfBoxLo(g,m,scale){const tri=(g.index?g.index.count:g.attributes.position.count)/3;if(tri<=14||tri>400||Array.isArray(m)||m.map||m.alphaMap||m.normalMap||m.colorNode||m.positionNode)return null;
 if(!g.boundingBox)g.computeBoundingBox();const sz=g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(scale);if(Math.max(sz.x,sz.y,sz.z)>1.6)return null;
 let lo=pfBoxes.get(g);if(!lo){const c=g.boundingBox.getCenter(new THREE.Vector3()),s=g.boundingBox.getSize(new THREE.Vector3());lo=new THREE.BoxGeometry(Math.max(s.x,.01),Math.max(s.y,.01),Math.max(s.z,.01));lo.translate(c.x,c.y,c.z);
  for(const k in g.attributes)if(!lo.attributes[k]){const a=g.attributes[k];lo.setAttribute(k,new THREE.BufferAttribute(new a.array.constructor(lo.attributes.position.count*a.itemSize).fill(a.count?a.array[0]:0),a.itemSize,a.normalized))}
  pfBoxes.set(g,lo)}
 return{lo,D:mobile?130:210}}
function pfDetail(){const k=Math.max(.7,Math.min(1.35,renderer.domElement.height/1575));let ch=false;
 for(const d of pfDet){const v=d.box.distanceToPoint(camera.position)<d.D*k*(d.m.visible?1.06:1);if(v!==d.m.visible){d.m.visible=v;if(d.cast)ch=true}}
 for(const l of pfLod){const far=l.box.distanceToPoint(camera.position)>l.D*k*(l.far?.94:1);if(far!==l.far){l.far=far;l.m.geometry=far?l.lo:l.hi;ch=true}}
 return ch}
function pfFrame(dt){pfTrees();pfT+=dt;if(pfT>.12||pfSh.n<2){pfT=0;if(pfDetail()&&pfSh.cd<=0){pfSh.dirty=true;pfSh.cd=.25}}pfShadow(dt)}

/* что меняется со временем: видимость и положение объектов, свойства материалов — прогоняем несколько времён года и суток */
function pfProbe(){const keep={date:state.date,min:state.min,w:state.w},y=keep.date.slice(0,4);
 const states=[[y+'-07-15',780,'clear'],[y+'-07-15',1200,'clear'],[y+'-07-15',1350,'clear'],[y+'-10-10',600,'rain'],[y+'-04-10',420,'fog'],[y+'-01-15',780,'snow'],[y+'-01-15',1380,'snow'],[y+'-12-27',960,'cloudy']];
 const vis=new Map(),mat=new Map(),objs=[],tex={};
 scene.traverse(o=>{if(o.isMesh)objs.push(o)});
 const sig=o=>{o.updateWorldMatrix(true,false);let v=1;for(let p=o;p;p=p.parent)if(!p.visible){v=0;break}
  return v+':'+o.matrixWorld.elements.map(x=>x.toFixed(3))+(o.instanceColor?':'+o.instanceColor.array.reduce((a,x,i)=>a+x*(i%97+1),0).toFixed(2):'')};
 const val=x=>x===null||x===undefined?'':typeof x!=='object'?String(x):x.isColor?x.r.toFixed(4)+'/'+x.g.toFixed(4)+'/'+x.b.toFixed(4):x.isTexture||x.isNode?x.uuid:x.isVector2||x.isVector3?x.toArray().join('/'):Array.isArray(x)?JSON.stringify(x):'';
 const msig=(m,noCol)=>{let r=m.type;for(const k in m){if(k==='uuid'||k==='id'||k==='name'||k==='version'||k==='userData'||k.startsWith('_'))continue;let x=m[k];if(noCol){if(k==='color'||k==='vertexColors')continue;if(k==='roughness'||k==='metalness')x=Math.round(x*8)}
   if(typeof x==='function'||(k==='emissiveNode'&&m.userData.pfNt2))continue;r+=';'+val(x)}
  return r+';'+m.opacity+';'+m.alphaTest+';'+m.userData.pfNt2+';'+(m.clearcoat||'')};
 const vary=new Set(),first=new Map(),local=new Map(),own=new Set();
 const plain=m=>m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!(m.map||m.alphaMap||m.emissiveMap||m.normalMap||m.roughnessMap||m.metalnessMap||m.aoMap||m.bumpMap||m.colorNode||m.roughnessNode||m.opacityNode||m.normalNode)&&(!m.emissiveNode||m.userData.pfNt2)&&!m.userData.lay;
 const snap=()=>{for(const o of objs){const s=sig(o),f=first.get(o);const l=(o.visible?1:0)+':'+o.matrix.elements.map(x=>x.toFixed(4));if(!local.has(o))local.set(o,l);else if(local.get(o)!==l)own.add(o);if(f===undefined)first.set(o,s);else if(f!==s)vary.add(o);
   const v=s[0];vis.set(o,(vis.get(o)||0)|+v);
   const m=o.material;if(m&&!Array.isArray(m)){let a=mat.get(m);if(!a)mat.set(m,a={last:-1,s:[],n:[],c:new Set()});if(a.last!==i){a.last=i;a.s.push(msig(m));if(plain(m)){a.n.push(msig(m,true));a.c.add(val(m.color))}}}}};
 let i=0;
 for(const[date,min,w]of states){Object.assign(state,{date,min,w});applyAll(true);for(let k=0;k<12;k++)hooks.forEach(f=>f(.5));snap();i++}
 const moved=new Set();{const before=new Map(objs.map(o=>[o,o.matrixWorld.clone()]));Object.assign(state,{date:y+'-07-15',min:780,w:'clear'});applyAll(true);for(let k=0;k<40;k++)hooks.forEach(f=>f(.5));
  for(const o of objs){o.updateWorldMatrix(true,false);if(!o.matrixWorld.equals(before.get(o))){vary.add(o);moved.add(o)}}}
 Object.assign(state,keep);applyAll(true);
 // качающиеся на месте (кабинки) тоже считаются подвижными; точки движения — для обновления теней
 for(const o of moved){const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);if(!pfMovers.some(q=>q.distanceTo(p)<60))pfMovers.push(p)}
 return{vary,own,vis,mat:new Map([...mat].map(([m,a])=>[m,a.s.join('|')])),vc:new Map([...mat].filter(([m,a])=>a.c.size===1).map(([m,a])=>[m,a.n.join('|')]))}}

function pfOptimize(){if(pfQ.get('pf')==='0')return;const t0=performance.now(),P=pfProbe();scene.updateMatrixWorld(true);if(pfLodOn)pfTreeBuild();
 const CELL=150,buckets=new Map(),ids=new Map(),drop=[],split=[];
 const idOf=s=>{let n=ids.get(s);if(n===undefined)ids.set(s,n=ids.size);return n};
 const M4=new THREE.Matrix4(),box=new THREE.Box3(),c=new THREE.Vector3(),size=new THREE.Vector3();
 // порог по размеру самой детали (не по ее повороту): мелочь, тонкие прутья, средняя мелочь
 const tier=(g,m)=>{if(!g.boundingBox)g.computeBoundingBox();g.boundingBox.getSize(size);const e=m.elements;
  const d=[size.x*Math.hypot(e[0],e[1],e[2]),size.y*Math.hypot(e[4],e[5],e[6]),size.z*Math.hypot(e[8],e[9],e[10])].sort((a,b)=>b-a);
  // всё, что стоит высоко (мачты, флагштоки), видно издалека на фоне неба — не убираем
  if(e[13]+g.boundingBox.max.y*Math.hypot(e[4],e[5],e[6])-H(e[12],e[14])>7)return 0;
  return d[0]<.32||(d[1]<.115&&d[2]<.115)?240:d[0]<.95?360:0};
 // сплошное поле мелких деталей (сиденья трибун) читается как поверхность — тоже не убираем
 const area=(g,m)=>{g.boundingBox.getSize(size);const e=m.elements,d=[size.x*Math.hypot(e[0],e[1],e[2]),size.y*Math.hypot(e[4],e[5],e[6]),size.z*Math.hypot(e[8],e[9],e[10])].sort((a,b)=>b-a);return d[0]*d[1]}
 const v=new THREE.Vector3(),nm=new THREE.Matrix3(),out=[],vcM=new Map();
 const kind=o=>{const m=o.material,g=o.geometry;
  const map=m.map||m.alphaMap||m.emissiveMap||m.normalMap||m.roughnessMap||m.metalnessMap||m.aoMap||m.colorNode||(m.emissiveNode&&!m.userData.pfNt2)||m.roughnessNode||m.opacityNode||m.normalNode;
  const vc=P.vc.get(m);const attrs=['position','normal'];if(map&&g.attributes.uv)attrs.push('uv');if(m.vertexColors&&g.attributes.color)attrs.push('color');
  if(m.colorNode||m.emissiveNode&&!m.userData.pfNt2||m.roughnessNode){for(const k in g.attributes)if(!attrs.includes(k))attrs.push(k)}
  if(vc&&!attrs.includes('color'))attrs.push('color');attrs.sort();
  const base=(vc?'v'+idOf(vc):'m'+idOf(P.mat.get(m)))+':'+attrs.map(k=>vc&&k==='color'?k:k+g.attributes[k].itemSize+g.attributes[k].array.constructor.name)+':'+ +o.castShadow+ +o.receiveShadow+':'+o.renderOrder;
  return{vc,attrs,base}},keyOf=o=>kind(o).base,g0=o=>o.geometry.attributes.position&&o.geometry.attributes.normal&&o.geometry.drawRange.count===Infinity;
 const list=[];scene.traverse(o=>{if(o.isMesh)list.push(o)});
 for(const o of list){const m=o.material,g=o.geometry;
  if(P.vary.has(o)||!P.vis.get(o)||o.userData.pfDyn||Array.isArray(m)||!o.frustumCulled||o.isSkinnedMesh||o===terrain||o===far||(m.transparent&&!(pfLodOn&&m.userData.pfNet))||m.blending!==THREE.NormalBlending||g.morphAttributes.position||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender)continue;
  if(!g.attributes.position||!g.attributes.normal||g.drawRange.count!==Infinity)continue;
  if(!g.boundingBox)g.computeBoundingBox();
  const tris=(g.index?g.index.count:g.attributes.position.count)/3,n=o.isInstancedMesh?o.count:1;
  if(!n)continue;
  if(o.isInstancedMesh&&(o.instanceColor||tris*n>8000)){split.push(o);continue}
  const items=[];for(let i=0;i<n;i++){const mw=new THREE.Matrix4().copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,M4);mw.multiply(M4)}
   box.copy(g.boundingBox).applyMatrix4(mw);box.getCenter(c);box.getSize(size);items.push({mw,x:c.x,z:c.z,big:Math.hypot(size.x,size.z)>170})}
  if(items.some(q=>q.big))continue;
  const{vc,attrs,base}=kind(o);
  for(const q of items){const D=tier(g,q.mw),C=D?150:230,key=base+':'+D+':'+Math.floor(q.x/C)+'|'+Math.floor(q.z/C);
   let b=buckets.get(key);if(!b)buckets.set(key,b={m,vc,base,attrs,D,cast:o.castShadow,recv:o.receiveShadow,order:o.renderOrder,parts:[]});b.parts.push({g,mw:q.mw,src:o})}
  drop.push(o)}
 const build=b=>{let nv=0,ni=0;for(const{g}of b.parts){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const geo=new THREE.BufferGeometry(),arr={},like=k=>k==='normal'?{itemSize:3,normalized:true,array:new Int16Array(0)}:b.vc&&k==='color'?{itemSize:3,normalized:true,array:new Uint16Array(0)}:b.parts[0].g.attributes[k];for(const k of b.attrs){const a=like(k);arr[k]=new a.array.constructor(nv*a.itemSize)}
  const idx=new(nv>65535?Uint32Array:Uint16Array)(ni);let vo=0,io=0;
  for(const{g,mw,src}of b.parts){const n=g.attributes.position.count;nm.getNormalMatrix(mw);
   for(const k of b.attrs){const a=g.attributes[k],A=arr[k];
    if(b.vc&&k==='color'){const m=src.material,own=m.vertexColors&&a;const u=x=>Math.round(Math.min(1,Math.max(0,x))*65535);for(let i=0;i<n;i++){A[(vo+i)*3]=u(m.color.r*(own?a.getX(i):1));A[(vo+i)*3+1]=u(m.color.g*(own?a.getY(i):1));A[(vo+i)*3+2]=u(m.color.b*(own?a.getZ(i):1))}continue}
    const s=a.itemSize;
    if(k==='position')for(let i=0;i<n;i++){v.fromBufferAttribute(a,i).applyMatrix4(mw);A[(vo+i)*3]=v.x;A[(vo+i)*3+1]=v.y;A[(vo+i)*3+2]=v.z}
    else if(k==='normal')for(let i=0;i<n;i++){v.fromBufferAttribute(a,i).applyMatrix3(nm).normalize();A[(vo+i)*3]=Math.round(v.x*32767);A[(vo+i)*3+1]=Math.round(v.y*32767);A[(vo+i)*3+2]=Math.round(v.z*32767)}
    else if(!a.isInterleavedBufferAttribute)A.set(a.array.subarray(0,n*s),vo*s);
    else for(let i=0;i<n;i++)for(let j=0;j<s;j++)A[(vo+i)*s+j]=a.getComponent(i,j)}
   const I=g.index,cnt=I?I.count:n,flip=mw.determinant()<0;
   for(let i=0;i<cnt;i+=3){const p=I?I.getX(i):i,q=I?I.getX(i+1):i+1,r=I?I.getX(i+2):i+2;idx[io++]=vo+p;idx[io++]=vo+(flip?r:q);idx[io++]=vo+(flip?q:r)}
   vo+=n}
  for(const k of b.attrs){const a=like(k);geo.setAttribute(k,new THREE.BufferAttribute(arr[k],a.itemSize,a.normalized))}
  geo.setIndex(new THREE.BufferAttribute(idx,1));
  // начало координат — в середину набора: по нему рендер сортирует ближние раньше дальних (иначе растёт перерисовка пикселей)
  geo.computeBoundingBox();const mid=geo.boundingBox.getCenter(new THREE.Vector3());geo.translate(-mid.x,-mid.y,-mid.z);geo.computeBoundingBox();geo.computeBoundingSphere();
  let mm=b.m;if(b.vc){mm=vcM.get(b.vc);if(!mm){mm=b.m.clone();mm.color.setRGB(1,1,1);mm.vertexColors=true;mm.userData=Object.assign({},b.m.userData);
     if(b.m.userData.pfNt2)mm.emissiveNode=TSL.materialColor.rgb.mul(TSL.vertexColor().rgb).mul(b.m.userData.pfFill);vcM.set(b.vc,mm)}}
  const me=new THREE.Mesh(geo,mm);me.castShadow=b.cast;me.receiveShadow=b.recv;me.renderOrder=b.order;me.name='pf';me.position.copy(mid);me.updateMatrix();me.matrixAutoUpdate=false;return me};
 // мелкие кучки не стоят отдельного вызова — отдаём их в постоянный набор того же квартала
 for(const[key,b]of buckets){if(!b.D)continue;let ni=0,ar=0;for(const{g,mw}of b.parts){ni+=g.index?g.index.count:g.attributes.position.count;ar+=area(g,mw)}if(ni>=1800&&ar<30)continue;
  const k0=b.base+':0:'+key.slice(key.lastIndexOf(':')+1);let t=buckets.get(k0);if(!t)buckets.set(k0,t=Object.assign({},b,{D:0,parts:[]}));t.parts.push(...b.parts);buckets.delete(key)}
 // кучки меньше 300 треугольников — по кварталам втрое крупнее: отсечение им почти ничего не даёт, а вызов отрисовки стоит
 if(pfLodOn)for(const[key,b]of[...buckets]){let ni=0;for(const{g}of b.parts)ni+=g.index?g.index.count:g.attributes.position.count;if(ni>=900)continue;
  const[cx,cz]=key.slice(key.lastIndexOf(':')+1).split('|'),k1=b.base+':'+b.D+':w'+Math.floor(cx/3)+'|'+Math.floor(cz/3);let t=buckets.get(k1);if(!t)buckets.set(k1,t=Object.assign({},b,{parts:[]}));t.parts.push(...b.parts);buckets.delete(key)}
 for(const b of buckets.values()){const me=build(b);out.push(me);if(b.D)pfDet.push({m:me,box:me.geometry.boundingBox.clone().translate(me.position),D:b.D,cast:b.cast})}
 // внутри подвижных групп (колесо, карусели) склеиваются неподвижные друг относительно друга детали
 {const groups=new Map();for(const o of list){const m=o.material;if(!P.vary.has(o)||P.own.has(o)||!o.visible||o.isInstancedMesh||o.children.length||o.userData.pfDyn||Array.isArray(m)||m.transparent||m.blending!==THREE.NormalBlending||!o.parent||o.parent===scene||o.parent===LM||!g0(o))continue;
   const key=o.parent.uuid+':'+keyOf(o);let b=groups.get(key);if(!b){const kk=kind(o);groups.set(key,b={m,vc:kk.vc,attrs:kk.attrs,cast:o.castShadow,recv:o.receiveShadow,order:o.renderOrder,parts:[],parent:o.parent})}o.updateMatrix();b.parts.push({g:o.geometry,mw:o.matrix,src:o})}
  for(const b of groups.values()){if(b.parts.length<2)continue;const me=build(b);me.matrixAutoUpdate=false;for(const{src}of b.parts)src.removeFromParent();b.parent.add(me)}}
 // склейка
 // большие наборы одинаковых деталей: остаются инстансами, но по кварталам
 for(const o of split){const g=o.geometry,cells=new Map();
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);const mw=new THREE.Matrix4().multiplyMatrices(o.matrixWorld,M4);const D=tier(g,mw),key=D+':'+Math.floor(mw.elements[12]/CELL/1.4)+'|'+Math.floor(mw.elements[14]/CELL/1.4);
   let l=cells.get(key);if(!l)cells.set(key,l={D,a:[]});l.a.push({mw,i})}
  const col=new THREE.Color();
  for(const c of cells.values())if(c.D&&c.a.reduce((t,q)=>t+area(g,q.mw),0)>30)c.D=0;
  for(const{D,a}of cells.values()){const im=new THREE.InstancedMesh(g,o.material,a.length),mid=new THREE.Vector3();a.forEach(({mw})=>{mid.x+=mw.elements[12]/a.length;mid.y+=mw.elements[13]/a.length;mid.z+=mw.elements[14]/a.length});a.forEach(({mw,i},j)=>{mw.elements[12]-=mid.x;mw.elements[13]-=mid.y;mw.elements[14]-=mid.z;im.setMatrixAt(j,mw);if(o.instanceColor){o.getColorAt(i,col);im.setColorAt(j,col)}});
   im.castShadow=o.castShadow;im.receiveShadow=o.receiveShadow;im.renderOrder=o.renderOrder;im.name=o.name||'pf';im.position.copy(mid);im.computeBoundingSphere();im.computeBoundingBox();out.push(im);
   if(D)pfDet.push({m:im,box:im.boundingBox.clone().translate(mid),D,cast:im.castShadow});
   if(pfLodOn){const sc=a.reduce((s,q)=>Math.max(s,q.mw.getMaxScaleOnAxis()),0),L=pfLow(g,sc)||pfBoxLo(g,o.material,sc);if(L)pfLod.push({m:im,hi:g,lo:L.lo,far:false,box:im.boundingBox.clone().translate(mid),D:Math.max(40,L.D)})}}
  drop.push(o)}
 // снять исходные (у кого есть дети — прячем только сам меш, перенося детей нельзя)
 for(const o of drop){if(o.children.length)o.layers.disableAll();else o.removeFromParent()}
 for(const o of out)scene.add(o);
 pfSh.dirty=true;
 globalThis.pfInfo={ms:Math.round(performance.now()-t0),src:drop.length,out:out.length,det:pfDet.length,split:split.length,trees:pfTr.length,lod:pfLod.length,movers:pfMovers.length}}

export {pfFrame,pfOptimize};
