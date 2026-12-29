import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const o=JSON.parse(read('registry.json'))['объекты'].find(o=>o.id==='b-431');
assert(o['название'].includes('Юриал')&&o['откуда_известно'].includes('1042633'));
assert(JSON.parse(read('refs.json'))['b-431'].some(x=>x['источник'].includes('CC BY-SA 3.0')));
const {photoProgress}=await import('../src/data/photo-progress.js');assert.equal(photoProgress('wm-1042633').stage,3);
const src=read('src/blocks/photo-fit/p53426006.js');
assert(src.includes('три высоких арочных витража')&&src.toLowerCase().includes('центральная башенка'));
assert(read('docs/sources/yurial-1042633.md').includes('Дата съёмки неизвестна'));
console.log('PASS: Yurial tower, arched glazing, attribution and photo progress');
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
globalThis.__yu={THREE,LM:new THREE.Group()};
const mocks=new Map([
 ['/core/loader.js','export const THREE=globalThis.__yu.THREE;'],
 ['/core/textures.js','const T=globalThis.__yu.THREE;export const canvasTex=(f,w,h)=>new T.Texture({width:w,height:h});'],
 ['/core/height.js','export const H=()=>0;'],
 ['/core/draping.js','const T=globalThis.__yu.THREE;export function geoFrom(p,u){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.computeVertexNormals();return g}'],
 ['/landmarks/common.js','const T=globalThis.__yu.THREE;export const LM=globalThis.__yu.LM,M=(c,o={})=>new T.MeshStandardMaterial({color:c,...o});'],
 ['/park/figures.js','export const bake=g=>g;']
]);
registerHooks({resolve(spec,c,next){const r=next(spec,c);const m=[...mocks].find(([s])=>r.url.endsWith(s));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
await import('../src/blocks/photo-fit/p53426006.js');
const g=globalThis.__yu.LM.children.find(c=>c.name==='dom-arki-po-snimku');
assert(g);
const b=new THREE.Box3().setFromObject(g);
assert(b.max.y>14&&b.max.y<16&&[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite),'tower height and finite bounds');
let tris=0;g.traverse(o=>{if(o.isMesh)tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3});
assert(tris<12000,'compact geometry for detailed landmark');
const materials=new Set();g.traverse(o=>{if(o.isMesh)materials.add(o.material)});
assert([...materials].filter(m=>m.map).length>=5,'brick, stone, roof, glazing and signage textures');
assert([...materials].filter(m=>m.bumpMap).length===3,'masonry, stone and roof relief');
for(const m of materials)if(m.map)assert(m.map.image.width<=512&&m.map.image.height<=512,'mobile texture budget');
console.log('PASS: rendered geometry bounds, tower height and compact model',tris);
