// Гоголя, 53 и бывший «Домострой»: восстановлены по открытым кадрам Wikimapia, источники записаны
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rd=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const reg=JSON.parse(rd('registry.json')),refs=JSON.parse(rd('refs.json')),doc=rd('docs/sources/gogolya-53-domostroy.md'),src=rd('src/buildings/houses.js');
const ob=id=>reg['объекты'].find(o=>o.id===id);
for(const[id,ids]of[['b-16',['1042566','1042568']],['b-21',['1042533','1042622','159652']]]){
 const o=ob(id);assert(o&&o['состояние']!=='коробка',id+' больше не коробка');
 for(const p of ids){assert(o['откуда_известно'].includes(p),id+': ID '+p+' в реестре');assert(doc.includes(p),'ID '+p+' в docs/sources')}
 assert(refs[id]&&refs[id].length>=2&&refs[id].every(r=>/CC BY-SA 3\.0/.test(r['источник'])&&r.url.startsWith('https://photos.wikimapia.org/')),id+': ссылки с лицензией');
}
assert.match(src,/if\(idx===21\)\{foot\.push\(P\);return\}/,'DB 21 строится своим блоком');
assert.match(src,/\n 16:\{w:'#bfbdb6'\}/,'у DB 16 цвет панелей по фото');
const body=src.slice(src.indexOf('// Гоголя, 53 (DB №16)'),src.indexOf('// Щорса, 87 (дом DB №34)'));
assert(body.length>200&&body.length<3200,'детали Гоголя, 53 компактные');
assert(!/new THREE|canvasTex|Texture/.test(body),'без новых материалов и текстур');
console.log('PASS: Gogolya 53 (DB 16) and former Domostroy (DB 21) restored from Wikimapia CC BY-SA photos, sources recorded');

// Геометрия: houses.js в Node с заглушками сцены, проверяем общий буфер деталей и кровлю DB 21
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};if(!globalThis.navigator)globalThis.navigator={userAgent:'node'};
const meshes=[],T3={...THREE,MeshStandardNodeMaterial:class extends THREE.MeshStandardMaterial{}};globalThis.__g53={THREE:T3,meshes};
const node=new Proxy(function(){},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:node,apply:()=>node});globalThis.__g53.node=node;
const mocks=new Map([
 ['/core/loader.js','export const THREE=globalThis.__g53.THREE;export const lmsg={};'],
 ['/core/scene.js','const n=globalThis.__g53.node;export const scene={add:m=>globalThis.__g53.meshes.push(m)};export const float=n,mix=n,normalWorld=n,texture=n,tsmooth=n,uSnow=n,uWet=n,uv=n,vec3=n,vertexColor=n;'],
 ['/blocks/market-photo-materials.js','export const profile=null,greenFront=null;'],
 ['/core/textures.js',"const T=globalThis.__g53.THREE;export const KINDS=['panel','office','shop','house','garage'];export const FT={},FL={};KINDS.forEach(k=>{FT[k]=new T.Texture();FL[k]=null});export const flatTex=null,roofTex=null;"],
 ['/ground/areas.js','export function area2(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s}']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const m=[...mocks].find(([s])=>r.url.endsWith(s));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const {BP,BRoof,bInfo}=await import('../src/buildings/common.js');
await import('../src/buildings/houses.js');
for(const B of[BP,BRoof])assert(B.p.every(Number.isFinite)&&B.n.every(Number.isFinite),'конечные координаты и нормали');
// синие треугольники кровли над контуром DB 21 (x −125…−100, z 297…326)
const blue=[];for(let i=0;i<BRoof.p.length;i+=9){const x=(BRoof.p[i]+BRoof.p[i+3]+BRoof.p[i+6])/3,z=(BRoof.p[i+2]+BRoof.p[i+5]+BRoof.p[i+8])/3,c=BRoof.c.slice(i,i+3);if(x>-127&&x<-98&&z>294&&z<328)blue.push(c)}
assert(blue.length>=6&&blue.every(c=>c[2]>c[0]),'у DB 21 скатная синяя кровля: '+blue.length);
// новые детали Гоголя, 53 у SE фасада: синий фриз есть, общий буфер вырос мало
let fr=0;for(let i=0;i<BP.p.length;i+=9){const x=BP.p[i],z=BP.p[i+2];if(x>-105&&x<-15&&z>250&&z<315){const r=BP.c[i],b=BP.c[i+2];if(b>.3&&r<.06&&b>4*r)fr++}}
assert(fr>=10,'синий фриз и экраны лоджий у DB 16: '+fr);
// «Улыбка» (нет в OSM): павильон стоит у Интернациональной, в реестре и ссылках
{const o=ob('ulybka');assert(o&&o['откуда_известно'].includes('4731943')&&refs.ulybka&&doc.includes('4731943'),'«Улыбка» описана');
 const info=bInfo.find(b=>Math.hypot(b.x-52,b.z-557.2)<.1);assert(info&&Math.abs(info.A-17.5*6.9)<.2,'Улыбка сохраняет контур в houses.js');
 assert(rd('src/main.js').includes('kassandra-ulybka-photo-details.js'),'криволинейная кровля проверяется в отдельном геометрическом тесте');
 assert(ob('b-464')['откуда_известно'].includes('3701186'),'Ленина, 85 сверена')}
console.log('PASS: houses.js builds; DB 21 blue pitched roof ('+blue.length+' tris), DB 16 blue details ('+fr+' tris), total detail tris '+BP.p.length/9);
