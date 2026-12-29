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
const foot=[];const s=read('src/blocks/krasnaya-smolevichi.js');
const src=s.slice(s.indexOf('{let ws=65065')+1,s.indexOf('  {const g=new THREE.Group(),white=M('));
// Execute the production school block up to landscaping, with actual THREE and terrain.
new Function('THREE','ll','H','inPolyL','M','GM','LM','canvasTex','geoFrom','bake','glowM','foot','globeAt','pave','ribbon','curbB',src+'}')(THREE,ll,H,inPolyL,M,GM,LM,canvasTex,geoFrom,bake,[],foot,()=>{},()=>{},()=>{},{});
const g=LM.getObjectByName('music-school-krasnaya-65');assert(g);
let textured=0,bump=0,metric=0,vertices=0;
g.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes;assert(a.position.array.every(Number.isFinite)&&a.uv.array.every(Number.isFinite));vertices+=a.position.count;
 if(o.material.map)textured++;
 if(o.material.bumpMap){bump++;assert(o.material.bumpMap!==o.material.map);if(a.uv.array.some(v=>Math.abs(v)>2))metric++}
});
assert(textured>=7&&bump>=2&&metric>=2);
const bb=new THREE.Box3().setFromObject(g);assert(bb.min.x>-435&&bb.max.x<-385&&bb.min.z>-493&&bb.max.z<-439);
console.log(JSON.stringify({textured,bump,metric,vertices,meshes:g.children.length,bounds:[bb.min.toArray(),bb.max.toArray()]}));
// Проверяем именно кровлю, а не перекрывающий её корпус: лучи вниз
// вдоль точного контура P и на внутренней сетке 0,25 м.
const roofs=g.children.filter(o=>o.material.bumpMap&&o.material.bumpScale===.045);
assert.equal(roofs.length,1);g.updateMatrixWorld(true);
const P=foot.find(p=>p.length===6),ray=new THREE.Raycaster();
let edgeChecks=0,interiorChecks=0;
const cover=(x,z)=>{ray.set(new THREE.Vector3(x,100,z),new THREE.Vector3(0,-1,0));assert(ray.intersectObjects(roofs,false).length>0,`roof gap at ${x}, ${z}`)};
for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];for(let k=0;k<=100;k++){
 const t=k/100;cover(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);edgeChecks++;
}}
for(let x=Math.min(...P.map(p=>p[0]));x<=Math.max(...P.map(p=>p[0]));x+=.25)
 for(let z=Math.min(...P.map(p=>p[1]));z<=Math.max(...P.map(p=>p[1]));z+=.25)if(inPolyL(x,z,P)){cover(x,z);interiorChecks++}
assert.equal(edgeChecks,606);assert(interiorChecks>2000);
console.log('Roof coverage:',edgeChecks,'edge points,',interiorChecks,'interior points');
const {PHOTO_CALIBRATIONS}=await import('../src/data/photo-calibrations.js');
const {photoAlignment}=await import('../src/data/photo-alignments.js');
const r=JSON.parse(read('docs/sources/music-school-alignment-2026-12-29.json'))[0],c=PHOTO_CALIBRATIONS[r.id],a=photoAlignment(r.id);
assert.deepEqual(c.camera,r.camera);assert.equal(c.fov,r.fov);assert.equal(a.percent,Math.round(100*r.fitted.within/r.fitted.checks));assert.equal(a.checkRms,r.fitted.checkRms);assert.equal(a.checks,8);assert(r.fitted.checkRms<r.initial.checkRms);
