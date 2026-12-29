import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {H}=await import('../src/core/height.js'),{ll,inPolyL}=await import('../src/core/geo.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const geoFrom=(pos,uv)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g};
const figs=read('src/park/figures.js'),bake=new Function('THREE',figs.slice(figs.indexOf('function bake('),figs.indexOf('// сужающийся',figs.indexOf('function bake(')))+'\nreturn bake')(THREE);
const LM=new THREE.Group(),M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,...o}),GM=(c,e)=>M(c,{emissive:e,emissiveIntensity:0});
const canvasTex=(draw,w,h)=>{const gr={addColorStop(){}};const c=new Proxy({createLinearGradient:()=>gr},{get:(o,k)=>k in o?o[k]:()=>{}});draw(c,w,h);return new THREE.Texture({width:w,height:h})};
const s=read('src/blocks/krasnaya-smolevichi.js');
const src=s.slice(s.indexOf('{let ws=65065')+1,s.indexOf('  {const g=new THREE.Group(),white=M('));
// Execute the production school block up to landscaping, with actual THREE and terrain.
new Function('THREE','ll','H','inPolyL','M','GM','LM','canvasTex','geoFrom','bake','glowM','foot','globeAt','pave','ribbon','curbB',src+'}')(THREE,ll,H,inPolyL,M,GM,LM,canvasTex,geoFrom,bake,[],[],()=>{},()=>{},()=>{},{});
const g=LM.getObjectByName('music-school-krasnaya-65');assert(g);
let textured=0,bump=0,metric=0,vertices=0;
g.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes;assert(a.position.array.every(Number.isFinite)&&a.uv.array.every(Number.isFinite));vertices+=a.position.count;
 if(o.material.map)textured++;
 if(o.material.bumpMap){bump++;assert(o.material.bumpMap!==o.material.map);if(a.uv.array.some(v=>Math.abs(v)>2))metric++}
});
assert(textured>=7&&bump>=2&&metric>=2);
const bb=new THREE.Box3().setFromObject(g);assert(bb.min.x>-435&&bb.max.x<-385&&bb.min.z>-493&&bb.max.z<-439);
console.log(JSON.stringify({textured,bump,metric,vertices,meshes:g.children.length,bounds:[bb.min.toArray(),bb.max.toArray()]}));
const {PHOTO_CALIBRATIONS}=await import('../src/data/photo-calibrations.js');
const {photoAlignment}=await import('../src/data/photo-alignments.js');
const r=JSON.parse(read('docs/sources/music-school-alignment-2026-12-29.json'))[0],c=PHOTO_CALIBRATIONS[r.id],a=photoAlignment(r.id);
assert.deepEqual(c.camera,r.camera);assert.equal(c.fov,r.fov);assert.equal(a.percent,Math.round(100*r.fitted.within/r.fitted.checks));assert.equal(a.checkRms,r.fitted.checkRms);assert.equal(a.checks,8);assert(r.fitted.checkRms<r.initial.checkRms);
