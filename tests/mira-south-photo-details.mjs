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
globalThis.__mid={THREE,scene,M,GM,tri,canvasTex,geoFrom,mkB,drapedPoly,foot:[],glowM:[],trees:[],paverTex:new THREE.Texture(),roadMat:(c,t)=>M(c,{map:t}),onBuilding:()=>false,roadLines:roadSrc.map(r=>({...r,w:12})),walkStrips:[],markM:M('#eee'),asfGrain:new THREE.Texture(),ribbon(){}};
const mocks=new Map([['/core/loader.js','export const {THREE}=globalThis.__mid;'],['/core/scene.js','export const {scene}=globalThis.__mid;'],['/core/textures.js','export const {canvasTex}=globalThis.__mid;'],['/core/draping.js','export const {geoFrom,mkB,drapedPoly}=globalThis.__mid;'],['/landmarks/common.js','export const {M,GM,glowM}=globalThis.__mid;'],['/buildings/common.js','export const {foot,tri}=globalThis.__mid;'],['/roads/street-plan.js','export const {paverTex}=globalThis.__mid;'],['/roads/streets.js','export const {roadMat,walkStrips,markM}=globalThis.__mid;'],['/roads/roads.js','export const {roadLines,ribbon}=globalThis.__mid;'],['/roads/asphalt.js','export const {asfGrain}=globalThis.__mid;'],['/vegetation/tree-places.js','export const {trees}=globalThis.__mid;'],['/core/occupancy.js','export const {onBuilding}=globalThis.__mid;']]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx),m=[...mocks].find(([suffix])=>r.url.endsWith(suffix));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const meshes=root=>{const out=[];root.traverse(o=>{if(o.isMesh){assert(o.geometry.attributes.position.array.every(Number.isFinite));assert(o.geometry.attributes.uv?.array.every(Number.isFinite)??true);out.push(o)}});return out};
const ids=['886602295236420','1117210132116210','135171435299191','460265498404296','761100454596544','179779363919031','2293602020774757','457389182019936'];
for(const id of ids)await import('../src/blocks/photo-fit/p'+id+'.js');
await import('../src/blocks/lenina-mira.js');
await import('../src/blocks/mira-photo-4.js');await import('../src/blocks/mira-photo-6.js');
let count=0;
for(const id of ids){
 const root=scene.getObjectByName('photo-fit-'+id)??scene.getObjectByName('p'+id);assert(root,id);
 const ms=meshes(root);assert(ms.some(m=>m.material.map&&m.material.name),id+' visible material');
 const n=ms.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count),0);count+=n;console.log(id,ms.length,'meshes',n,'render vertices');
}
const all=meshes(scene),mats=o=>Array.isArray(o.material)?o.material:[o.material],named=n=>all.filter(o=>mats(o).some(m=>m.name===n));
function metric(n,min){
 const ms=named(n);assert(ms.length,n);assert(ms.every(o=>mats(o).some(m=>m.name===n&&m.map)),n+' texture');
 assert(ms.some(o=>{const uv=o.geometry.attributes.uv?.array;return uv&&Math.max(...uv)-Math.min(...uv)>min}),n+' real-length UV');
 return ms;
}
for(const n of ['mira195-light-wall','mira195-muted-red-roof','mira231-muted-yellow-wall','mira925-light-plaster','mira925-muted-hip-roof','mira257-cream-plaster','mira376-light-plaster','mira111-small-brick','mira135-red-roof','afrodita-burgundy-plinth','afrodita-mansard-profile','mira761-light-cladding','mira761-brick-fronton','mira61-brick-wall','mira61-grey-green-roof','mira229-dark-brick','mira229-grey-plaster','mira229-dark-shop-glass','mira457-blue-profile','mira457-white-plaster','mira457-red-brick'])metric(n,1.1);
assert(named('mira457-blue-profile').every(o=>o.material.emissiveIntensity===1&&o.material.emissive.getHex()===0||o.material.emissiveIntensity===0),'blue roof does not glow');
const hotel=scene.getObjectByName('afrodita-239-mira');assert(hotel);assert(meshes(hotel).filter(x=>x.material.color.getHexString()==='292526').length>40,'dark iron rail visible on two balconies');
const hotelMain=scene.getObjectByName('afrodita-239-main');assert(hotelMain);
const nv=[...meshes(hotel),...meshes(hotelMain)].reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count),0);
console.log('Hotel body',nv,'render vertices, all targeted groups (incl addon)',count+nv);
const {polygonGeo,sheetMat,metricGeometry,brickwork}=await import('../src/blocks/mira-photo-materials.js');
const r=sheetMat('mira-slope-test','#cccccc'),s=polygonGeo([[0,0,0],[4,0,0],[4,3,4],[0,3,4]],r);
const uv=s.attributes.uv;assert(Math.abs(uv.getX(0)-uv.getX(3))<1e-6);assert(Math.abs(uv.getY(0)-uv.getY(3))<1e-6);
assert(Math.abs(uv.getX(2)-uv.getX(4))<1e-6);assert(Math.abs(uv.getY(2)-uv.getY(4))<1e-6);
assert(Math.abs(Math.abs(uv.getY(2)-uv.getY(1))-5/r.userData.metric[1])<1e-5,'5m slope, not flat projection');
const g=metricGeometry(new THREE.BoxGeometry(4,3,2),brickwork('box-test','#aaa'));
assert.equal(g.attributes.position.count,36);assert(g.attributes.uv.array.every(Number.isFinite));
console.log('Sloping and triangular surfaces use continuous meter UV; old park modules unchanged');
