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

await import('../src/blocks/kassandra-ulybka-photo-details.js');
const {DB}=await import('../src/data/db.js'),{parse,inPolyL}=await import('../src/core/geo.js'),{H}=await import('../src/core/height.js');
const {at}=await import('../src/data/ulybka-grounds.js');
for(const name of ['kassandra-tower-photo','kassandra-annex-photo','ulybka-photo-architecture','ulybka-neighbor-photo-467']){
 const group=LM.getObjectByName(name);assert(group);let vertices=0,batches=0,roof,sign;
 group.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes;assert(a.position.array.every(Number.isFinite)&&a.uv.array.every(Number.isFinite));vertices+=a.position.count;batches++;if(o.material.alphaTest>.4)sign=o;if(o.material.map?.wrapS===THREE.RepeatWrapping&&o.material.side===THREE.DoubleSide&&name==='ulybka-photo-architecture'&&(!roof||a.position.count>roof.geometry.attributes.position.count))roof=o;});
 assert(vertices<9000&&batches<=16);
 if(name==='kassandra-annex-photo')assert(sign&&sign.geometry.attributes.position.count===12);
 if(name==='ulybka-photo-architecture'){
  assert(roof);const p=roof.geometry.attributes.position;
  const g=Math.max(...[at(-8.75,-3.45),at(-8.75,3.45),at(8.75,-3.45),at(8.75,3.45)].map(q=>H(...q)));
  let peak=0,eave=Infinity,near=0;
  for(let i=0;i<p.count;i++){const x=p.getX(i)-52,z=p.getZ(i)-557.2,s=x*.525+z*.851,d=-x*.851+z*.525,y=p.getY(i)-g;if(Math.abs(s)<9&&Math.abs(d)<.15)peak=Math.max(peak,y);if(Math.abs(d)>3.4&&Math.abs(d)<3.65&&y>5.9)eave=Math.min(eave,y);if(Math.abs(s)<9&&Math.abs(d)<3.66&&y>5.9)near++;}
  assert(peak>7.2&&eave<6.15&&near>80,'arched shell with curved profile, no box roof');
 }
 console.log(name,vertices,'vertices',batches,'batches');
}
