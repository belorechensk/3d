// Node 22.15+ / 24: node tests/bus-station.mjs
// Hotel geometry smoke test, not a browser/WebGL render test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.location={search:''};
const text=[];
const LM=new THREE.Group();
globalThis.__stationTest={
  THREE, LM, text,
  canvasTex(draw,w,h){
    const ctx=new Proxy({fillText:s=>text.push(s),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
    draw(ctx,w,h);return new THREE.Texture();
  },
  M:(c,o)=>new THREE.MeshStandardMaterial({color:c,...o})
};
// Same material-wise mesh merging implementation as the production block.
const figures=readFileSync(new URL('../src/park/figures.js',import.meta.url),'utf8');
const bakeSource=figures.slice(figures.indexOf('function bake('),figures.indexOf('// сужающийся',figures.indexOf('function bake(')));
const mocks=new Map([
  ['/core/loader.js','export const {THREE}=globalThis.__stationTest;'],
  ['/core/renderer.js','export {};'],
  ['/core/textures.js','export const {canvasTex}=globalThis.__stationTest;'],
  ['/landmarks/common.js','export const {LM,M}=globalThis.__stationTest;'],
  ['/park/figures.js','const {THREE}=globalThis.__stationTest;'+bakeSource+'\nexport {bake};']
]);
registerHooks({resolve(spec,ctx,next){
  const resolved=next(spec,ctx);
  const match=[...mocks].find(([suffix])=>resolved.url.endsWith(suffix));
  if(match)return {url:'data:text/javascript,'+encodeURIComponent(match[1]),shortCircuit:true};
  return resolved;
}});
await import('../src/blocks/hotel-belorechensk.js');
const model=LM.getObjectByName('hotel-belorechensk-80');
assert(model,'hotel not attached');
const meshCount=model.children.length;assert(meshCount>5&&meshCount<=12);
let vertices=0;
model.traverse(o=>{
 if(!o.isMesh)return;
 const a=o.geometry.attributes;
 for(const k of ['position','normal','uv'])assert(a[k]&&a[k].array.every(Number.isFinite));
 assert.equal(a.position.count,a.normal.count);assert.equal(a.position.count,a.uv.count);vertices+=a.position.count;
});
assert(model.children.filter(o=>o.material.map).length===3,'brick, balcony, glass maps required');
assert(model.children.filter(o=>o.material.bumpMap).length===2,'brick/ concrete relief required');
assert(model.children.some(o=>o.material.map&&o.geometry.attributes.uv.array.some(v=>v>2)),'metric repeats missing');
assert(vertices>7000&&vertices<60000);
const bbox=new THREE.Box3().setFromObject(model);
assert(bbox.min.x>-229&&bbox.max.x<-192&&bbox.min.z>-574&&bbox.max.z<-526);
assert(bbox.max.y-bbox.min.y>32&&bbox.max.y-bbox.min.y<37);
console.log(JSON.stringify({meshCount,vertices,bounds:[bbox.min.toArray(),bbox.max.toArray()]},null,2));
