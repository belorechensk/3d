import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};globalThis.window={};
const {H}=await import('../src/core/height.js');
const {roadSrc}=await import('../src/core/center.js');
const scene=new THREE.Group(),M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,...o}),GM=(c,e,k)=>M(c,{emissive:e,emissiveIntensity:0});
const common=readFileSync(new URL('../src/buildings/common.js',import.meta.url),'utf8'),tri=new Function(common.slice(common.indexOf('function tri('),common.indexOf('\nfunction walls('))+'\nreturn tri')();
const canvasTex=(draw,w,h,srgb=true,rep=true)=>{const g={addColorStop(){}};const c=new Proxy({createLinearGradient:()=>g,createRadialGradient:()=>g,measureText:s=>({width:String(s).length*10})},{get:(o,k)=>k in o?o[k]:()=>{}});draw(c,w,h);const t=new THREE.Texture({width:w,height:h});if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const geoFrom=(p,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u?.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
const mkB=()=>({p:[],u:[]}),drapedPoly=(P,off,maxE,uvScale,out)=>{for(const ix of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]))for(const j of ix){const p=P[j];out.p.push(p[0],H(...p)+off,p[1]);out.u.push(p[0]/uvScale,p[1]/uvScale)}};
globalThis.__mid={THREE,scene,M,GM,tri,canvasTex,geoFrom,mkB,drapedPoly,foot:[],glowM:[],trees:[],paverTex:new THREE.Texture(),roadMat:(c,t)=>t?M(c,{map:t}):M(c),onBuilding:()=>false,roadLines:roadSrc.map(r=>({...r,w:12})),walkStrips:[],markM:M('#eee'),asfGrain:new THREE.Texture(),ribbon(){},tileTex:new THREE.Texture(),grassTex:new THREE.Texture()};
const mocks=new Map([['/core/loader.js','export const {THREE}=globalThis.__mid;'],['/core/scene.js','export const {scene}=globalThis.__mid;'],['/core/textures.js','export const {canvasTex}=globalThis.__mid;'],['/core/draping.js','export const {geoFrom,mkB,drapedPoly}=globalThis.__mid;'],['/landmarks/common.js','export const {M,GM,glowM}=globalThis.__mid;'],['/buildings/common.js','export const {foot,tri}=globalThis.__mid;'],['/roads/street-plan.js','export const {paverTex}=globalThis.__mid;'],['/roads/streets.js','export const {roadMat,walkStrips,markM}=globalThis.__mid;'],['/roads/roads.js','export const {roadLines,ribbon}=globalThis.__mid;'],['/roads/asphalt.js','export const {asfGrain}=globalThis.__mid;'],['/core/surfaces.js','export const {tileTex,grassTex}=globalThis.__mid;'],['/vegetation/tree-places.js','export const {trees}=globalThis.__mid;'],['/core/occupancy.js','export const {onBuilding}=globalThis.__mid;']]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx),m=[...mocks].find(([suffix])=>r.url.endsWith(suffix));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const meshes=root=>{const out=[];root.traverse(o=>{if(o.isMesh){assert(o.geometry.attributes.position.array.every(Number.isFinite));assert(o.geometry.attributes.uv?.array.every(Number.isFinite)??true);out.push(o)}});return out};
const ids=['1016142442251267','188030356499524','1164402297316050'];
for(const id of ids)await import('../src/blocks/photo-fit/p'+id+'.js');
await import('../src/blocks/mira-photo-1.js');await import('../src/blocks/mira-photo-2.js');
const names=['photo-fit-1016142442251267','p188030356499524','photo-fit-1164402297316050','mira-photo-1','mira1016-white-house','mira179-east-house'];
for(const name of names){
 const root=scene.getObjectByName(name);assert(root,name);
 const ms=meshes(root);assert(ms.some(o=>o.material.map&&o.material.name),name+' textured');console.log(name,ms.length,ms.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count),0),'vertices')
}
const all=meshes(scene),by=n=>all.filter(o=>o.material.name===n);
for(const name of ['mira128-red-brick','mira128-parapet-brick','mira188-brickwork','mira188-green-mansard','mira116-light-wall','mira116-muted-green-roof','mira188-east-light-wall','mira188-east-muted-roof','mira1016-white-wall','mira179-east-house-wall']){
 const ms=by(name);assert(ms.length&&ms.every(o=>o.material.map),name+' map');
 assert(ms.some(o=>{const uv=o.geometry.attributes.uv?.array;return uv&&Math.max(...uv)-Math.min(...uv)>1.1}),name+' metric UV');
}
for(const name of ['mira188-window-glass','mira116-previous-windows','mira188-east-window-glass']){
 const m=by(name)[0];assert(m&&m.geometry.attributes.uv.array.every(v=>v>=-1e-5&&v<=1+1e-5));assert(!m.material.vertexColors);
}
const s=scene.getObjectByName('photo-fit-1164402297316050'),plain=s.getObjectByName('mira116-plain');assert(plain,'far existing houses stay unchanged in original plain material');
const p=plain.geometry.attributes.position;assert(Array.from({length:p.count},(_,i)=>(p.getX(i)-355)*.507+(p.getZ(i)-360)*.862).some(v=>v>140));
console.log('Material batches, no expansion across the southern boundary');
