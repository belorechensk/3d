// Нарезка больших сеток на квадраты: ни один треугольник не теряется и не дублируется, атрибуты сохраняются
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.__tl={THREE,terrain:{},scene:new THREE.Scene()};
registerHooks({resolve(spec,c,next){const r=next(spec,c);
 const mock=r.url.endsWith('/core/loader.js')?'export const THREE=globalThis.__tl.THREE;':r.url.endsWith('/core/scene.js')?'export const scene=globalThis.__tl.scene;':r.url.endsWith('/ground/terrain.js')?'export const terrain=globalThis.__tl.terrain;':null;
 return mock?{url:'data:text/javascript,'+encodeURIComponent(mock),shortCircuit:true}:r}});
globalThis.location={search:''};
const {splitGeometry,tileScene}=await import('../src/perf/tiles.js');
const g=new THREE.PlaneGeometry(1200,1200,60,60).rotateX(-Math.PI/2);
const parts=splitGeometry(g,300);
assert(parts.length>=16,'квадратов не меньше 16');
const tris=q=>q.index.count/3;assert.equal(parts.reduce((s,q)=>s+tris(q),0),tris(g));
for(const q of parts){assert.deepEqual(Object.keys(q.attributes).sort(),Object.keys(g.attributes).sort());const b=q.boundingBox;assert(b.max.x-b.min.x<=300+20+1e-6)}
// в сцене: большая сетка становится «пультом» с квадратами-детьми, сама не рисуется
const {scene}=globalThis.__tl,big=new THREE.Mesh(g,new THREE.MeshBasicMaterial()),small=new THREE.Mesh(new THREE.PlaneGeometry(50,50,30,30),big.material);
scene.add(big,small);const info=tileScene();
assert.equal(info.meshes,1);assert.equal(big.children.length,parts.length);assert(!big.layers.test(new THREE.Layers()));assert.equal(small.children.length,0);
big.visible=false;let shown=0;scene.traverseVisible(o=>{if(o.name.endsWith('#tile'))shown++});assert.equal(shown,0,'visible=false у исходной сетки прячет все квадраты');
console.log('PASS: large meshes split into tiles without losing triangles; parent still controls visibility');
