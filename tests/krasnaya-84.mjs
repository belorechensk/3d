// Красная, 84 (DB 35): витрина и жёлтые лоджии по открытому кадру Wikimapia, источники записаны
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rd=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const reg=JSON.parse(rd('registry.json')),refs=JSON.parse(rd('refs.json')),doc=rd('docs/sources/krasnaya-84.md'),src=rd('src/buildings/houses.js');
const o=reg['объекты'].find(o=>o.id==='b-35');
assert(o&&o['состояние']!=='коробка'&&o['откуда_известно'].includes('1042617')&&doc.includes('1042617')&&doc.includes('на глаз'),'b-35 описан');
assert(refs['b-35']&&refs['b-35'].every(r=>/CC BY-SA 3\.0/.test(r['источник'])&&r.url.startsWith('https://photos.wikimapia.org/')),'ссылка с лицензией');
const body=src.slice(src.indexOf('// Красная, 84 (DB №35)'),src.indexOf('// узел связи (DB №57)'));
assert(body.length>200&&body.length<1600&&!/new THREE|Texture/.test(body),'детали компактные, без новых материалов');
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};if(!globalThis.navigator)globalThis.navigator={userAgent:'node'};
const T3={...THREE,MeshStandardNodeMaterial:class extends THREE.MeshStandardMaterial{}};const node=new Proxy(function(){},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:node,apply:()=>node});globalThis.__k84={THREE:T3,node};
const mocks=new Map([
 ['/core/loader.js','export const THREE=globalThis.__k84.THREE;export const lmsg={};'],
 ['/core/scene.js','const n=globalThis.__k84.node;export const scene={add:()=>{}};export const float=n,mix=n,normalWorld=n,texture=n,tsmooth=n,uSnow=n,uWet=n,uv=n,vec3=n,vertexColor=n;'],
 ['/blocks/market-photo-materials.js','export const profile=null,greenFront=null;'],
 ['/core/textures.js',"const T=globalThis.__k84.THREE;export const KINDS=['panel','office','shop','house','garage'];export const FT={},FL={};KINDS.forEach(k=>{FT[k]=new T.Texture();FL[k]=null});export const flatTex=null,roofTex=null;"],
 ['/ground/areas.js','export function area2(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s}']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const m=[...mocks].find(([s])=>r.url.endsWith(s));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const {BP}=await import('../src/buildings/common.js');
await import('../src/buildings/houses.js');
assert(BP.p.every(Number.isFinite),'конечные координаты');
// жёлтые треугольники у северного фасада DB 35 (вдоль линии (−417.7,−395)–(−504.7,−347.3), снаружи до 5 м)
let y=0,hi=0;for(let i=0;i<BP.p.length;i+=9){const x=BP.p[i],z=BP.p[i+2],s=(x+417.7)*-.877+(z+395)*.481,d=(x+417.7)*-.481+(z+395)*-.877,[r,g,b]=BP.c.slice(i,i+3);
 if(s>5&&s<92&&d>-.2&&d<5&&r>.6&&g>.4&&b<.1){y++;if(BP.p[i+1]>8)hi++}}
assert(y>=100&&hi>=40,'жёлтые фриз и лоджии у DB 35: '+y+' (высоко '+hi+')');
console.log('PASS: Krasnaya 84 (DB 35) restored from Wikimapia CC BY-SA photo, '+y+' yellow tris, total detail tris '+BP.p.length/9);
