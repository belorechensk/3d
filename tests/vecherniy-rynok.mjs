// Вечерний рынок (DB 472): плоская кровля, витрины и синий козырёк по открытому кадру Wikimapia
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rd=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const reg=JSON.parse(rd('registry.json')),refs=JSON.parse(rd('refs.json')),doc=rd('docs/sources/vecherniy-rynok.md'),src=rd('src/buildings/houses.js');
const o=reg['объекты'].find(o=>o.id==='b-472');
assert(o&&o['состояние']!=='коробка'&&o['откуда_известно'].includes('3701178')&&doc.includes('3701178')&&doc.includes('на глаз'),'b-472 описан');
assert(refs['b-472']&&refs['b-472'].every(r=>/CC BY-SA 3\.0/.test(r['источник'])&&r.url.startsWith('https://photos.wikimapia.org/')),'ссылки с лицензией');
assert.match(src,/\n 472:\{f:1,h:3\.5,/,'DB 472 с плоской кровлей');
const body=src.slice(src.indexOf('// Вечерний рынок (DB №472)'),src.indexOf('// здания, которых нет в OSM'));
assert(body.length>200&&body.length<1500&&!/new THREE|Texture/.test(body),'детали компактные');
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};if(!globalThis.navigator)globalThis.navigator={userAgent:'node'};
const T3={...THREE,MeshStandardNodeMaterial:class extends THREE.MeshStandardMaterial{}};const node=new Proxy(function(){},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:node,apply:()=>node});globalThis.__vr={THREE:T3,node};
const mocks=new Map([
 ['/core/loader.js','export const THREE=globalThis.__vr.THREE;export const lmsg={};'],
 ['/core/scene.js','const n=globalThis.__vr.node;export const scene={add:()=>{}};export const float=n,mix=n,normalWorld=n,texture=n,tsmooth=n,uSnow=n,uWet=n,uv=n,vec3=n,vertexColor=n;'],
 ['/blocks/market-photo-materials.js','export const profile=null,greenFront=null;'],
 ['/core/textures.js',"const T=globalThis.__vr.THREE;export const KINDS=['panel','office','shop','house','garage'];export const FT={},FL={};KINDS.forEach(k=>{FT[k]=new T.Texture();FL[k]=null});export const flatTex=null,roofTex=null;"],
 ['/ground/areas.js','export function area2(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s}']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const m=[...mocks].find(([s])=>r.url.endsWith(s));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const {BP,BRoof}=await import('../src/buildings/common.js');
await import('../src/buildings/houses.js');
assert(BP.p.every(Number.isFinite)&&BRoof.p.every(Number.isFinite),'конечные координаты');
// синий козырёк у юго-восточного края DB 472 (между 112..212 по x, на 0..2 м снаружи)
let c=0;for(let i=0;i<BRoof.p.length;i+=9){const x=(BRoof.p[i]+BRoof.p[i+3]+BRoof.p[i+6])/3,z=(BRoof.p[i+2]+BRoof.p[i+5]+BRoof.p[i+8])/3;if(x<112||x>213||z<560||z>652)continue;const[r,g,b]=BRoof.c.slice(i,i+3);if(b>.3&&b>3*r)c++}
assert(c>=16,'синий козырёк Вечернего рынка: '+c);
console.log('PASS: Vecherniy rynok (DB 472) flat roof, shopfronts and blue canopy ('+c+' tris), total detail tris '+BP.p.length/9);
