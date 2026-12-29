// Узел связи (DB 57): три этажа, фасад по открытым кадрам Wikimapia, источники записаны
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rd=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const reg=JSON.parse(rd('registry.json')),refs=JSON.parse(rd('refs.json')),doc=rd('docs/sources/uzel-svyazi.md'),src=rd('src/buildings/houses.js');
const o=reg['объекты'].find(o=>o.id==='b-57');
assert(o&&o['состояние']!=='коробка'&&['159659','1042607'].every(i=>o['откуда_известно'].includes(i)&&doc.includes(i))&&doc.includes('на глаз'),'b-57 описан');
assert(refs['b-57']&&refs['b-57'].length===2&&refs['b-57'].every(r=>/CC BY-SA 3\.0/.test(r['источник'])&&r.url.startsWith('https://photos.wikimapia.org/')),'ссылки с лицензией');
assert.match(src,/\n 57:\{f:1,h:12\.2,/,'DB 57 трёхэтажный');
const body=src.slice(src.indexOf('// узел связи (DB №57)'),src.indexOf('// Вечерний рынок (DB №472)'));
assert(body.length>200&&body.length<1700&&!/new THREE|Texture/.test(body),'детали компактные, без новых материалов');
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};if(!globalThis.navigator)globalThis.navigator={userAgent:'node'};
const T3={...THREE,MeshStandardNodeMaterial:class extends THREE.MeshStandardMaterial{}};const node=new Proxy(function(){},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:node,apply:()=>node});globalThis.__uz={THREE:T3,node};
const mocks=new Map([
 ['/core/loader.js','export const THREE=globalThis.__uz.THREE;export const lmsg={};'],
 ['/core/scene.js','const n=globalThis.__uz.node;export const scene={add:()=>{}};export const float=n,mix=n,normalWorld=n,texture=n,tsmooth=n,uSnow=n,uWet=n,uv=n,vec3=n,vertexColor=n;'],
 ['/blocks/market-photo-materials.js','export const profile=null,greenFront=null;'],
 ['/core/textures.js',"const T=globalThis.__uz.THREE;export const KINDS=['panel','office','shop','house','garage'];export const FT={},FL={};KINDS.forEach(k=>{FT[k]=new T.Texture();FL[k]=null});export const flatTex=null,roofTex=null;"],
 ['/ground/areas.js','export function area2(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s}']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const m=[...mocks].find(([s])=>r.url.endsWith(s));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const {BP,bInfo}=await import('../src/buildings/common.js');
await import('../src/buildings/houses.js');
assert(BP.p.every(Number.isFinite),'конечные координаты');
const b=bInfo.find(b=>Math.hypot(b.x+257.2,b.z+381.5)<3);assert(b,'DB 57 в bInfo');
// синие пилоны и фриз у западного фасада, надстройка выше 12 м над контуром
let bl=0,hi=0;for(let i=0;i<BP.p.length;i+=9){const x=BP.p[i],y=BP.p[i+1],z=BP.p[i+2];if(Math.hypot(x+257.2,z+381.5)>22)continue;const[r,g,bb]=BP.c.slice(i,i+3);if(bb>.25&&bb>3*r)bl++;if(y>b.top-.1)hi++}
assert(bl>=8&&hi>=8,'синие детали '+bl+', надстройка '+hi);
console.log('PASS: Uzel svyazi (DB 57) 3 floors from Wikimapia CC BY-SA photos, blue '+bl+', roof '+hi+', total detail tris '+BP.p.length/9);
