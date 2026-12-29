import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};globalThis.window={};
const LM=new THREE.Group(),scene=new THREE.Group(),M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,...o});
const figs=readFileSync(new URL('../src/park/figures.js',import.meta.url),'utf8'),bake=new Function('THREE',figs.slice(figs.indexOf('function bake('),figs.indexOf('// сужающийся',figs.indexOf('function bake(')))+'\nreturn bake')(THREE);
const canvasTex=(draw,w,h,srgb=true,rep=true)=>{const g={addColorStop(){}};const c=new Proxy({createLinearGradient:()=>g,createRadialGradient:()=>g},{get:(o,k)=>k in o?o[k]:()=>{}});draw(c,w,h);const t=new THREE.Texture({width:w,height:h});if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const geoFrom=(p,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u?.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
const node=new Proxy(function(){},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:node,apply:()=>node});
const T3={...THREE,MeshStandardNodeMaterial:class extends THREE.MeshStandardMaterial{}};
globalThis.__market={THREE:T3,LM,scene,M,canvasTex,bake,geoFrom,node};
const mocks=new Map([
 ['/core/loader.js','export const {THREE}=globalThis.__market;export const lmsg={};'],
 ['/core/scene.js','const n=globalThis.__market.node;export const {scene}=globalThis.__market;export const float=n,mix=n,normalWorld=n,texture=n,tsmooth=n,uSnow=n,uWet=n,uv=n,vec3=n,vertexColor=n;'],
 ['/core/textures.js',"const T=globalThis.__market.THREE;export const {canvasTex}=globalThis.__market;export const KINDS=['panel','office','shop','house','garage'];export const FT={},FL={};KINDS.forEach(k=>{FT[k]=new T.Texture();FL[k]=null});export const flatTex=null,roofTex=null;"],
 ['/ground/areas.js','export function area2(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s}'],
 ['/core/draping.js','export const {geoFrom}=globalThis.__market;'],
 ['/landmarks/common.js','export const {LM,M}=globalThis.__market;export const blockFoot=()=>{};'],
 ['/park/figures.js','export const {bake}=globalThis.__market;']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx),m=[...mocks].find(([suffix])=>r.url.endsWith(suffix));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const meshes=root=>{const out=[];root.traverse(o=>{if(o.isMesh){assert(o.geometry.attributes.position.array.every(Number.isFinite));assert(o.geometry.attributes.uv?.array.every(Number.isFinite)??true);out.push(o)}});return out};
await import('../src/blocks/photo-fit/pwm3547907.js');
const g=LM.getObjectByName('photo-fit-wm-3547907'),ms=meshes(g),by=n=>ms.find(o=>o.material.name===n);
for(const n of ['siding','sheet','silver-sheet','tile-roof','stone','pavers']){const m=by('samson-photo-'+n);assert(m?.material.map,n);const uv=m.geometry.attributes.uv.array;assert(Math.max(...uv)-Math.min(...uv)>3,n+' metric non-stretched UV')}
assert.equal(ms.filter(o=>o.material.name.startsWith('samson-photo-glass-')).length,3);
console.log('Samson:',ms.length,'batches;',ms.reduce((n,m)=>n+m.geometry.attributes.position.count,0),'verts');
await import('../src/buildings/houses.js');
const roof=scene.getObjectByName('market-photo-profile-roofs'),front=scene.getObjectByName('market-photo-green-fronts');
assert(roof&&front);assert.equal(roof.geometry.attributes.position.count,7*12,'7 existing roofs, 4 sloping triangles each');
assert.equal(front.geometry.attributes.position.count,2*6,'2 existing long sides, 2 triangles each');
const f=front.geometry.attributes.uv.array;assert(Math.max(...f)>4,'glazed front repeats by metres');
const u=roof.geometry.attributes.uv.array;assert(Math.max(...u)>10,'profile aligned to the ridge');
console.log('Market: 7 roofs and 2 inferred courtyard-facing fronts; two shared batches.');
