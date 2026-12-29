import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};globalThis.window={};
const LM=new THREE.Group(),scene=new THREE.Group(),M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,...o}),GM=(c,e,k)=>M(c,{emissive:e,emissiveIntensity:0});
const figs=readFileSync(new URL('../src/park/figures.js',import.meta.url),'utf8'),bake=new Function('THREE',figs.slice(figs.indexOf('function bake('),figs.indexOf('// сужающийся',figs.indexOf('function bake(')))+'\nreturn bake')(THREE);
const canvasTex=(draw,w,h,srgb=true,rep=true)=>{const g={addColorStop(){}};const c=new Proxy({createLinearGradient:()=>g,createRadialGradient:()=>g},{get:(o,k)=>k in o?o[k]:()=>{}});draw(c,w,h);const t=new THREE.Texture({width:w,height:h});if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const geoFrom=(p,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u?.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
globalThis.__mn={THREE,LM,scene,M,GM,bake,canvasTex,geoFrom,foot:[],glowM:[],blockFoot(){}};
const mocks=new Map([['/core/loader.js','export const {THREE}=globalThis.__mn;'],['/core/scene.js','export const {scene}=globalThis.__mn;'],['/core/textures.js','export const {canvasTex}=globalThis.__mn;'],['/core/draping.js','export const {geoFrom}=globalThis.__mn;'],['/landmarks/common.js','export const {LM,M,GM,glowM,blockFoot}=globalThis.__mn;'],['/park/figures.js','export const {bake}=globalThis.__mn;'],['/buildings/common.js','export const {foot}=globalThis.__mn;']]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx),m=[...mocks].find(([suffix])=>r.url.endsWith(suffix));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const meshes=root=>{const out=[];root.traverse(o=>{if(o.isMesh){assert(o.geometry.attributes.position.array.every(Number.isFinite));assert(o.geometry.attributes.uv?.array.every(Number.isFinite)??true);out.push(o)}});return out};
const ids=['745235259504138','2958883181026990','295672988839899','153825520029544','2840480039503649','469336637622458','520539055626674','220925209467322'];
for(const id of ids)await import('../src/blocks/photo-fit/p'+id+'.js');
for(const id of ids){const root=scene.getObjectByName('photo-fit-'+id);assert(root);const ms=meshes(root);assert(ms.some(m=>(Array.isArray(m.material)?m.material:[m.material]).some(t=>t.map&&t.name)),id+' visible material');console.log(id,ms.length,'meshes',ms.reduce((n,m)=>n+m.geometry.attributes.position.count,0),'vertices')}
const all=meshes(scene),metric=(n,min)=>{const o=all.find(m=>m.material.name===n);assert(o?.material.map,n);const a=o.geometry.attributes.uv.array;assert(Math.max(...a)-Math.min(...a)>min,n+' metric UV');return o};
metric('mira-green-hip-roof',4);metric('mira2021-slope-1f55ad',4);metric('mira2021-fascia-3a465c',5);metric('mira2021-turret-green-roof',5);
await import('../src/blocks/hotel-belorechensk.js');await import('../src/blocks/photo-fit/pwm3551335.js');
const hotel=LM.getObjectByName('hotel-belorechensk-80'),gear=LM.getObjectByName('hotel-roof-gear');
const h=meshes(hotel),g=meshes(gear);assert(g.length>=1);
const balcony=h.find(o=>o.material.bumpMap&&o.material.map.image?.width===256);assert(balcony);
const {DB}=await import('../src/data/db.js'),{parse,inPoly}=await import('../src/core/geo.js');
const P=parse(DB.trim().split('\n')[424].split('|')[1]),E=P.map((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(inPoly(m[0]+n[0]*.1,m[1]+n[1]*.1,P))n=n.map(x=>-x);return{n,m,L}});
const counts=[0,0,0,0],v=balcony.geometry.attributes.position;
for(let i=0;i<v.count;i++){const x=v.getX(i),z=v.getZ(i);const e=E.map(({m,n},i)=>[i,(x-m[0])*n[0]+(z-m[1])*n[1]]).sort((a,b)=>b[1]-a[1])[0];counts[e[0]]++}
assert(counts[0]>300&&counts[1]>250&&counts[2]===0&&counts[3]===0,'East and north balconies, west and south ordinary windows '+counts);
const calibrations=(await import('../src/data/photo-calibrations.js')).PHOTO_CALIBRATIONS,p=calibrations['wm-3551335'];assert(p.heading>260&&p.heading<275&&p.marker[1]>39.872);
console.log('Hotel balcony vertices east/north/west/south',counts,'roof equipment',g.reduce((n,m)=>n+m.geometry.attributes.position.count,0));
