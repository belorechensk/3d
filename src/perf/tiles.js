// Нарезка больших сплошных сеток (дороги, тротуары, бордюры, земля) на квадраты.
// Такая сетка рисуется целиком, даже когда в кадре её малая часть; квадраты вне кадра видеокарта не получает.
// Землю (terrain) не режем: по ней ищется точка под курсором. Вызывается после pfOptimize. ?tiles=0 — выключить. Исходный объект остаётся «пультом»:
// квадраты — его дети, поэтому его visible и материал по-прежнему действуют на всю сетку.
import {THREE} from '../core/loader.js';
import {scene} from '../core/scene.js';
import {terrain} from '../ground/terrain.js';

const MIN_SIDE=400,MIN_TRIS=3000;
// размер квадрата: не меньше 300 м и не больше шестой части сетки, чтобы вызовов отрисовки добавлялось немного
const cellFor=side=>Math.max(300,side/6);

function splitGeometry(g,cell){
 const pos=g.attributes.position,idx=g.index,n=idx?idx.count:pos.count,cells=new Map();
 for(let t=0;t<n;t+=3){let x=0,z=0;for(let k=0;k<3;k++){const v=idx?idx.getX(t+k):t+k;x+=pos.getX(v);z+=pos.getZ(v)}
  const key=Math.floor(x/3/cell)+'|'+Math.floor(z/3/cell);let l=cells.get(key);if(!l)cells.set(key,l=[]);l.push(t)}
 if(cells.size<2)return null;
 const names=Object.keys(g.attributes),out=[];
 for(const tris of cells.values()){const map=new Map(),order=[];const ix=[];
  for(const t of tris)for(let k=0;k<3;k++){const v=idx?idx.getX(t+k):t+k;let j=map.get(v);if(j===undefined){j=order.length;map.set(v,j);order.push(v)}ix.push(j)}
  const q=new THREE.BufferGeometry();
  for(const nm of names){const a=g.attributes[nm],s=a.itemSize,A=new a.array.constructor(order.length*s);
   for(let i=0;i<order.length;i++)for(let c=0;c<s;c++)A[i*s+c]=a.getComponent(order[i],c);
   q.setAttribute(nm,new THREE.BufferAttribute(A,s,a.normalized))}
  q.setIndex(new THREE.BufferAttribute(order.length>65535?new Uint32Array(ix):new Uint16Array(ix),1));
  q.computeBoundingBox();q.computeBoundingSphere();out.push(q)}
 return out}

function tileScene(){if(/[?&]tiles=0/.test(location.search))return null;const t0=performance.now();
 const list=[];
 for(const o of scene.children){if(o===terrain||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||Array.isArray(o.material)||o.geometry.groups?.length||o.morphTargetInfluences)continue;
  const g=o.geometry;if(!g.attributes.position||g.attributes.position.isInterleavedBufferAttribute)continue;
  if(Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute))continue;
  o.updateMatrixWorld();if(!o.matrixWorld.equals(new THREE.Matrix4()))continue;
  if(!g.boundingBox)g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3()),side=Math.max(s.x,s.z);
  const tris=(g.index?g.index.count:g.attributes.position.count)/3;
  if(side<MIN_SIDE||tris<MIN_TRIS||side>20000)continue;// небо и дальний фон не режем
  list.push({o,side,tris})}
 let made=0,src=0;
 for(const{o,side}of list){const parts=splitGeometry(o.geometry,cellFor(side));if(!parts)continue;
  for(const q of parts){const m=new THREE.Mesh(q,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;
   m.name=(o.name||'')+'#tile';m.userData.tileOf=o;m.matrixAutoUpdate=false;o.add(m);made++}
  // сам объект больше не рисуется, его квадраты — да
  o.layers.disableAll();const old=o.geometry;o.geometry=new THREE.BufferGeometry();old.dispose();src++}// исходные массивы больше не нужны: память не растёт
 return globalThis.tileInfo={ms:Math.round(performance.now()-t0),meshes:src,tiles:made}}

export {tileScene,splitGeometry};
