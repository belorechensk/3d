// Node 22.15+ / 24: node tests/bus-station.mjs
// Geometry smoke test, not a browser/WebGL render test.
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
await import('../src/blocks/bus-station.js');
const model=LM.getObjectByName('avtovokzal-canopy');
assert(model,'canopy model not attached');
const meshCount=model.children.length;
assert(meshCount>0&&meshCount<=10,'material-wise batching failed');
let vertices=0;
model.traverse(o=>{if(!o.isMesh)return;
  const a=o.geometry.attributes;assert(a.position&&a.normal&&a.uv);
  for(const k of ['position','normal','uv'])assert(a[k].array.every(Number.isFinite),k+' non-finite');
  assert.equal(a.position.count,a.normal.count);assert.equal(a.position.count,a.uv.count);
  vertices+=a.position.count;
});
assert(vertices>4000,'roof gables missing');
assert(model.children.some(o=>o.material.color.getHexString()==='3f8a55'),'green cross-gable roof missing');
assert(model.children.filter(o=>o.material.map).length>=8,'material textures missing');
assert(model.children.some(o=>o.material.bumpMap&&o.material.color.getHexString()==='3f8a55'),'roof relief missing');
assert(model.children.some(o=>o.material.map&&o.geometry.attributes.uv.array.some(v=>Math.abs(v)>2)),'metric UV lost');
const joined=text.join('');
assert(joined.includes('БЕЛОРЕЧЕНСК'),'station sign missing');
assert(joined.includes('АВИАБИЛЕТЫ'),'air tickets sign missing');
assert(joined.includes('РОСПЕЧАТЬ'),'press kiosk sign missing');
assert(model.children.some(o=>o.material.color.getHexString()==='6aa89b'),'teal SE wing missing');
const bbox=new THREE.Box3().setFromObject(model);
assert(bbox.min.x>-410&&bbox.max.x<-330&&bbox.min.z>-710&&bbox.max.z<-640,'canopy outside station');
console.log(JSON.stringify({meshCount,vertices,bounds:[bbox.min.toArray(),bbox.max.toArray()],label:text.join('')},null,2));
