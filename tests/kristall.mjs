// Node 22.15+ / 24: node tests/elna-market.mjs
// Geometry smoke test with production DB, projected coords, H, draping and
// real three.js. Only renderer/canvas/scene setup is mocked.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.location={search:''};
const text=[],LM=new THREE.Group();
globalThis.__elnaTest={
  THREE,LM,
  canvasTex(draw,w,h){
    const ctx=new Proxy({fillText:s=>text.push(s),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
    draw(ctx,w,h);return new THREE.Texture({width:w,height:h});
  },
  M:(c,o)=>new THREE.MeshStandardMaterial({color:c,...o})
};
const figures=readFileSync(new URL('../src/park/figures.js',import.meta.url),'utf8');
const bakeStart=figures.indexOf('function bake('),bakeEnd=figures.indexOf('// сужающийся',bakeStart);
const mocks=new Map([
  ['/core/loader.js','export const {THREE}=globalThis.__elnaTest;'],
  ['/core/renderer.js','export {};'],
  ['/core/textures.js','export const {canvasTex}=globalThis.__elnaTest;'],
  ['/landmarks/common.js','export const {LM,M}=globalThis.__elnaTest;'],
  ['/park/figures.js','const {THREE}=globalThis.__elnaTest;'+figures.slice(bakeStart,bakeEnd)+'\nexport {bake};']
]);
registerHooks({resolve(spec,ctx,next){
  const r=next(spec,ctx);
  const mock=[...mocks].find(([suffix])=>r.url.endsWith(suffix));
  return mock?{url:'data:text/javascript,'+encodeURIComponent(mock[1]),shortCircuit:true}:r;
}});
const {DB}=await import('../src/data/db.js');
const {parse}=await import('../src/core/geo.js');
const {H}=await import('../src/core/height.js');
const {kristall}=await import('../src/blocks/kristall.js');
const P=parse(DB.trim().split('\n')[448].split('|')[1]),top=Math.max(...P.map(p=>H(...p)))+15.8;
const box=()=>new THREE.Box3().setFromObject(LM.getObjectByName('kristall-92'));
let model=kristall({P,top}),bounds=box(),vertices=0;
assert.equal(model.name,'kristall-92');
assert(model.children.length>=8&&model.children.length<=15,'material batching failed');
model.traverse(o=>{
  if(!o.isMesh)return;
  const a=o.geometry.attributes;
  for(const k of ['position','normal','uv']){assert(a[k]);assert(a[k].array.every(Number.isFinite),k+' nonfinite')}
  assert.equal(a.position.count,a.normal.count);assert.equal(a.position.count,a.uv.count);
  vertices+=a.position.count;
});
assert(vertices>3000&&vertices<50000,'unexpected model complexity');
assert.equal(text.join(''),'КРИСТАЛЛ');
assert(model.children.filter(m=>m.material.map).length>=5,'procedural glass/roof/panel/trim/sign materials');
assert(model.children.some(m=>m.material.bumpMap),'roof relief');
assert(model.children.filter(m=>m.material.map).every(m=>m.material.map.image.width<=1024&&m.material.map.image.height<=512));
assert(bounds.min.x>-308&&bounds.max.x<-269&&bounds.min.z>-623&&bounds.max.z<-583,'out of DB 427 area');
assert(Math.abs(bounds.max.y-top)<.1,'fronton height drift');
LM.remove(model);
const second=kristall({P:[...P].reverse(),top}),b2=box();
assert(bounds.min.distanceTo(b2.min)<.05&&bounds.max.distanceTo(b2.max)<.05,'geometry depends on polygon winding');
console.log(JSON.stringify({meshCount:second.children.length,vertices,bounds:[bounds.min.toArray(),bounds.max.toArray()],label:text[0]},null,2));
