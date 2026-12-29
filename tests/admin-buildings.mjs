import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import * as CoreTHREE from '../vendor/three/build/three.module.js';
import {DB} from '../src/data/db.js';
import {PHOTO_REFS} from '../src/data/photo-refs.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {ll,parse}=await import('../src/core/geo.js');
const {H}=await import('../src/core/height.js');
const THREE={...CoreTHREE,MeshStandardNodeMaterial:CoreTHREE.MeshStandardMaterial};
const LM=new THREE.Group(),M=(c,o)=>new THREE.MeshStandardMaterial({color:c,...o}),glowM=[];
const GM=(c,e,k)=>{const m=M(c,{emissive:e,emissiveIntensity:0});m.userData.k=k;glowM.push(m);return m};
const canvasTex=(draw,w,h)=>{const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});draw(ctx,w,h);return new THREE.Texture({width:w,height:h})};
globalThis.__adminTest={THREE,LM,M,GM,glowM,canvasTex,flagTex:[new THREE.Texture()],AF:[-117.1,-77.2,7]};
const mocks=new Map([
 ['/core/loader.js','export const {THREE}=globalThis.__adminTest;'],
 ['/core/textures.js','export const {canvasTex}=globalThis.__adminTest; export const roofTex=new THREE.Texture();'.replace('new THREE.Texture()','new globalThis.__adminTest.THREE.Texture()')],
 ['/core/renderer.js','export {};'],
 ['/buildings/houses.js','export const snowRoof=(m,t)=>{m.map=t;m.vertexColors=true;return m};'],
 ['/landmarks/common.js','export const {LM,M,GM,glowM}=globalThis.__adminTest;'],
 ['/landmarks/street-furniture.js','export const {flagTex}=globalThis.__adminTest;'],
 ['/blocks/admin-square.js','export const {AF}=globalThis.__adminTest;'],
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const match=[...mocks].find(([suffix])=>r.url.endsWith(suffix));return match?{url:'data:text/javascript,'+encodeURIComponent(match[1]),shortCircuit:true}:r}});
const {townhall}=await import('../src/blocks/admin-buildings.js');
const shapes=DB.trim().split('\n').map(l=>{const [lv,cs]=l.split('|');const P=parse(cs);const n=P.length;return {lv:+lv,P,gx:P.reduce((s,p)=>s+p[0],0)/n,gz:P.reduce((s,p)=>s+p[1],0)/n}});
for(const [lat,lon] of [[44.7618475,39.8714268],[44.7613043,39.8720011]]){
 const [x,z]=ll(lat,lon);
 const d=p=>Math.hypot(p.gx-x,p.gz-z);
 const s=shapes.reduce((a,b)=>d(a)<d(b)?a:b);assert(d(s)<12&&s.lv===2);
 townhall({...s,top:Math.max(...s.P.map(p=>H(...p)))+s.lv*3.5+.9});
}
const models=['district-townhall','city-townhall'].map(n=>LM.getObjectByName(n));
const mapped=models.map(g=>{
 assert(g);const maps=new Set();let metric=0;
 g.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes;assert(a.position.array.every(Number.isFinite));if(o.material.map){maps.add(o.material.map);assert(a.uv&&a.uv.array.every(Number.isFinite));if(a.uv.array.some(v=>Math.abs(v)>2))metric++} });
 assert(metric>=2,'missing metric wall and roof UV');return maps;
});
assert([...mapped[0]].filter(m=>mapped[1].has(m)).length>=3,'shared visual maps');
const p=PHOTO_REFS.find(p=>p.id==='wm-3701208');
assert(p.objectOnly&&p.heading===null&&p.lat===44.7613043&&p.lon===39.8720011&&p.title.includes('города'));
console.log('PASS: both town halls, shared maps, finite geometric UV and corrected city object location');
