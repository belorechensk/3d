import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {bKeep,roadSrc,inCenter}=await import('../src/core/center.js');
const {inPoly}=await import('../src/core/geo.js');
const {at,apron,approaches}=await import('../src/data/krasnaya-84-grounds.js');
for(let s=-4;s<=88;s+=2)for(let d=5.25;d<=15.8;d+=.6){const p=at(s,d);assert(inCenter(...p)&&!bKeep.some(Q=>Q&&inPoly(...p,Q)),'paved apron outside buildings')}
for(let s=25.2;s<=88;s+=.4)for(let d=.1;d<=5.15;d+=.35)assert(!inPoly(...at(s,d),bKeep[123]),'procedural extension no longer overlaps OSM DB123');
const dist=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
for(const r of approaches){assert(inPoly(...r.P[0],apron));const e=r.P.at(-1),d=Math.min(...roadSrc.filter(r=>r.n==='Красная улица').flatMap(r=>r.P.slice(1).map((b,i)=>dist(e,r.P[i],b))));assert(d>6.5&&d<8.5,'joins existing sidewalk')}
assert(readFileSync(new URL('../src/buildings/houses.js',import.meta.url),'utf8').includes('box(25.2,88,0,5.15)'));
console.log('PASS: DB123 not duplicated, historical paved frontage within center, sidewalk links');
