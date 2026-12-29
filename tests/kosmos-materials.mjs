import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {H}=await import('../src/core/height.js');
const LM=new THREE.Group(),scene=new THREE.Group(),M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,...o}),GM=(c,e)=>M(c,{emissive:e,emissiveIntensity:0});
const canvasTex=(draw,w,h,srgb=true,rep=true)=>{const gr={addColorStop(){}};const c=new Proxy({createLinearGradient:()=>gr,createRadialGradient:()=>gr},{get:(o,k)=>k in o?o[k]:()=>{}});draw(c,w,h);const t=new THREE.Texture({width:w,height:h});if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const geoFrom=(p,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
const src=readFileSync(new URL('../src/blocks/kosmos.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'');
new Function('THREE','H','scene','canvasTex','noise','drapedPoly','geoFrom','mkB','asphaltTex','grassTex','ribbon','roadMat','foot','GM','LM','M',src)(THREE,H,scene,canvasTex,()=>{},()=>{},geoFrom,()=>({p:[],u:[]}),null,null,()=>{},()=>M('#777777'),[],GM,LM,M);
let vertices=0,textured=0,glass;
for(const o of LM.children){const a=o.geometry.attributes;assert(a.position.array.every(Number.isFinite)&&a.uv.array.every(Number.isFinite));vertices+=a.position.count;if(o.material.map)textured++;
 if(o.material.roughness===.23&&o.material.metalness===.13&&o.material.map?.image?.width===512){
  glass=o;assert(o.material.emissiveMap&&o.material.map!==o.material.emissiveMap);assert(a.uv.array.some(v=>v>1));
 }
}
assert(glass&&textured>=20&&vertices>10000);
const {PHOTO_REFS}=await import('../src/data/photo-refs.js');
const p=PHOTO_REFS.find(f=>f.id==='wm-3701210');assert(p.blurred&&p.redactionNote==='телефон на объявлении скрыт'&&p.atlasIndex===57);
console.log('PASS Kosmos',vertices,'vertices,',LM.children.length,'batches, reflected daylight + night glazing, redacted source');
