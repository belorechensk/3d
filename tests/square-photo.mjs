// Geometry smoke test for the square block and tracked reference IDs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.location={search:''};
const LM=new THREE.Group(), M=(c,o)=>new THREE.MeshStandardMaterial({color:c,...o});
const canvasTex=(draw,w,h)=>{const g={addColorStop(){}};const c=new Proxy({createLinearGradient:()=>g,createRadialGradient:()=>g},{get:(o,k)=>k in o?o[k]:()=>{}});draw(c,w,h);return new THREE.Texture({width:w,height:h})};
globalThis.__squareTest={THREE,LM,M,canvasTex,GM:(c,e,k)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:k})};
const figures=readFileSync(new URL('../src/park/figures.js',import.meta.url),'utf8');
const bakeSource=figures.slice(figures.indexOf('function bake('),figures.indexOf('// сужающийся',figures.indexOf('function bake(')));
const mocks=new Map([
 ['/core/loader.js','export const {THREE}=globalThis.__squareTest;'],
 ['/core/renderer.js','export {};'],
 ['/core/textures.js','export const {canvasTex}=globalThis.__squareTest;'],
 ['/landmarks/common.js','export const {LM,M,GM}=globalThis.__squareTest;'],
 ['/park/figures.js','const {THREE}=globalThis.__squareTest;'+bakeSource+'\nexport {bake};']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const match=[...mocks].find(([s])=>r.url.endsWith(s));return match?{url:'data:text/javascript,'+encodeURIComponent(match[1]),shortCircuit:true}:r}});
await import('../src/blocks/square-photo.js');
const model=LM.getObjectByName('ploshchad-po-snimkam');
assert(model);
let vertices=0,colors=new Set();
model.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes;
 for(const k of ['position','normal','uv'])assert(a[k]&&a[k].array.every(Number.isFinite));
 vertices+=a.position.count;colors.add(o.material.color.getHexString())});
assert(vertices>10000&&vertices<200000);
for(const c of ['d9ddce','646a66','c5c7bc','efece0','5d4437'])assert(colors.has(c),'missing material '+c);
const box=new THREE.Box3().setFromObject(model);
assert(box.min.x>-530&&box.max.x<-375&&box.min.z>-665&&box.max.z<-470);
const {photoProgress}=await import('../src/data/photo-progress.js');
const {PHOTO_REFS}=await import('../src/data/photo-refs.js');
assert.equal(photoProgress('53426000').percent,100);
assert.equal(photoProgress('53426063').pr,14);
assert.equal(photoProgress('53426076').pr,12);
const mapillary=PHOTO_REFS.filter(p=>p.provider==='Mapillary');
assert.equal(mapillary.length,32);
for(const p of mapillary){const q=photoProgress(p.id);assert([67,100].includes(q.percent));assert(q.percent===67?q.pr===13:[32,35,38,41,42,44].includes(q.pr))}
assert.equal(mapillary.filter(p=>photoProgress(p.id).stage===3).length,32);
assert.equal(photoProgress('wm-3701216').stage,3);
console.log('PASS: square geometry, facade materials, 32 Mapillary references, correct merged PRs');
