import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {H}=await import('../src/core/height.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const figs=read('src/park/figures.js'),bake=new Function('THREE',figs.slice(figs.indexOf('function bake('),figs.indexOf('// сужающийся',figs.indexOf('function bake(')))+'\nreturn bake')(THREE);
const LM=new THREE.Group(),M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,...o});
const canvasTex=(draw,w,h,srgb=true,rep=true)=>{const gr={addColorStop(){}};const c=new Proxy({createLinearGradient:()=>gr,createRadialGradient:()=>gr},{get:(o,k)=>k in o?o[k]:()=>{}});draw(c,w,h);const t=new THREE.Texture({width:w,height:h});if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
globalThis.__poolTest={THREE,H,LM,M,canvasTex,bake};
const mocks=new Map([
 ['/core/loader.js','export const {THREE}=globalThis.__poolTest;'],
 ['/core/textures.js','export const {canvasTex}=globalThis.__poolTest;'],
 ['/landmarks/common.js','export const {LM,M}=globalThis.__poolTest;'],
 ['/park/figures.js','export const {bake}=globalThis.__poolTest;'],
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const match=[...mocks].find(([suffix])=>r.url.endsWith(suffix));return match?{url:'data:text/javascript,'+encodeURIComponent(match[1]),shortCircuit:true}:r}});
const {brick,concrete,plinth,panes}=await import('../src/blocks/pool-materials.js');
await import('../src/blocks/photo-fit/wm3701206.js');
const g=LM.getObjectByName('pool-lenina-entrance');assert(g);
const mats=new Set();let vertices=0;
g.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes;assert(a.position.array.every(Number.isFinite)&&a.uv.array.every(Number.isFinite));vertices+=a.position.count;mats.add(o.material);
 if(o.material===brick)assert(a.uv.array.some(v=>Math.abs(v)>2));
 if(panes.includes(o.material))assert(a.uv.array.every(v=>v>=-.01&&v<=1.02));
});
assert(brick.map!==brick.bumpMap&&brick.bumpScale>0&&mats.has(brick)&&mats.has(concrete)&&mats.has(plinth)&&panes.every(m=>mats.has(m)));
assert(read('src/blocks/elna-plaza.js').includes('const br=poolBrick,plinth=poolPlinth'));
assert(vertices<5000&&mats.size<=13);
console.log('PASS',vertices,'vertices',mats.size,'batches, shared brick and glass maps');
