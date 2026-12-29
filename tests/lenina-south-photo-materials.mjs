import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const LM=new THREE.Group(),M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,...o}),GM=(c,e)=>M(c,{emissive:e,emissiveIntensity:0});
const canvasTex=(draw,w,h,srgb=true,rep=true)=>{const g={addColorStop(){}};const c=new Proxy({createLinearGradient:()=>g,createRadialGradient:()=>g},{get:(o,k)=>k in o?o[k]:()=>{}});draw(c,w,h);const t=new THREE.Texture({width:w,height:h});if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const figs=readFileSync(new URL('../src/park/figures.js',import.meta.url),'utf8'),bake=new Function('THREE',figs.slice(figs.indexOf('function bake('),figs.indexOf('// сужающийся',figs.indexOf('function bake(')))+'\nreturn bake')(THREE);
globalThis.__kPost={THREE,LM,M,GM,canvasTex,bake};
const mocks=new Map([['/core/loader.js','export const {THREE}=globalThis.__kPost;'],['/core/textures.js','export const {canvasTex}=globalThis.__kPost;'],['/landmarks/common.js','export const {LM,M,GM}=globalThis.__kPost;'],['/park/figures.js','export const {bake}=globalThis.__kPost;']]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx),m=[...mocks].find(([suffix])=>r.url.endsWith(suffix));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
await import('../src/blocks/lenina-south-photo-details.js');
const {DB}=await import('../src/data/db.js'),{parse,inPolyL}=await import('../src/core/geo.js');
for(const [id,name] of [[464,'lenina-panel-photo-464'],[465,'lenina-panel-photo-465'],[472,'vecherniy-market-photo-materials']]){
 const group=LM.getObjectByName(name),P=parse(DB.trim().split('\n')[id].split('|')[1]);assert(group);
 let vertices=0,batches=0,wall;
 group.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes;assert(a.position.array.every(Number.isFinite)&&a.uv.array.every(Number.isFinite));vertices+=a.position.count;batches++;if(o.material.emissiveMap)wall=o});
 assert(vertices<8000&&batches<=17);
 if(id!==472){assert(wall&&wall.material.map!==wall.material.emissiveMap);const p=wall.geometry.attributes.position;assert.equal(p.count,6);for(let i=0;i<p.count;i++)assert(!inPolyL(p.getX(i),p.getZ(i),P),'visible facade outside footprint');}
 console.log(name,vertices,'vertices',batches,'batches');
}
