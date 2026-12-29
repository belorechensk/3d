// Девятиэтажка DB 469 и пристройка «Кассандра»: по открытому кадру Wikimapia, источники записаны
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rd=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const reg=JSON.parse(rd('registry.json')),refs=JSON.parse(rd('refs.json')),doc=rd('docs/sources/kassandra-469.md'),src=rd('src/buildings/houses.js');
for(const id of['b-469','kassandra']){const o=reg['объекты'].find(o=>o.id===id);assert(o&&o['состояние']!=='коробка'&&o['откуда_известно'].includes('1042528'),id+' описан');
 assert(refs[id]&&refs[id].every(r=>/^Igor_S \/ Wikimapia, CC BY-SA 3\.0$/.test(r['источник'])),id+': ссылка с автором и лицензией')}
assert(doc.includes('1042528')&&doc.includes('на глаз'),'docs/sources');
const body=src.slice(src.indexOf('// девятиэтажка DB №469'),src.indexOf('// магазин и кафе «Улыбка»'));
assert(body.length>300&&body.length<2200&&!/new THREE|Texture/.test(body),'детали компактные');
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};if(!globalThis.navigator)globalThis.navigator={userAgent:'node'};
const T3={...THREE,MeshStandardNodeMaterial:class extends THREE.MeshStandardMaterial{}};const node=new Proxy(function(){},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:node,apply:()=>node});globalThis.__ks={THREE:T3,node};
const mocks=new Map([
 ['/core/loader.js','export const THREE=globalThis.__ks.THREE;export const lmsg={};'],
 ['/core/scene.js','const n=globalThis.__ks.node;export const scene={add:()=>{}};export const float=n,mix=n,normalWorld=n,texture=n,tsmooth=n,uSnow=n,uWet=n,uv=n,vec3=n,vertexColor=n;'],
 ['/blocks/market-photo-materials.js','export const profile=null,greenFront=null;'],
 ['/core/textures.js',"const T=globalThis.__ks.THREE;export const KINDS=['panel','office','shop','house','garage'];export const FT={},FL={};KINDS.forEach(k=>{FT[k]=new T.Texture();FL[k]=null});export const flatTex=null,roofTex=null;"],
 ['/ground/areas.js','export function area2(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s}']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const m=[...mocks].find(([s])=>r.url.endsWith(s));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const {BP,bInfo}=await import('../src/buildings/common.js');
await import('../src/buildings/houses.js');
assert(BP.p.every(Number.isFinite),'конечные координаты');
const an=bInfo.find(b=>Math.hypot(b.x-237,b.z-534.4)<2);assert(an&&an.A>120&&an.A<160,'пристройка «Кассандра» есть');
let gr=0,rb=0;for(let i=0;i<BP.p.length;i+=9){const x=BP.p[i],z=BP.p[i+2];if(Math.hypot(x-225,z-525)>30)continue;const[r,g,b]=BP.c.slice(i,i+3);if(g>.2&&g>1.8*r&&g>2*b)gr++;if(r>.2&&r>2.5*b&&r>1.8*g)rb++}
assert(rb>=60,'красно-коричневые полосы '+rb);
assert(rd('src/blocks/kassandra-ulybka-photo-details.js').includes("fillText('КАССАНДРА'")&&rd('src/main.js').includes('kassandra-ulybka-photo-details.js'),'зелёная историческая вывеска — карта с прозрачным фоном');
console.log('PASS: DB 469 ornaments and bands, Kassandra annex (green '+gr+', bands '+rb+'), total detail tris '+BP.p.length/9);
