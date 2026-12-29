import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {marketEntrances}=await import('../src/data/central-market-access.js');
const {bKeep,inCenter,roadSrc}=await import('../src/core/center.js');
const {inPoly,toLL}=await import('../src/core/geo.js');
const {POI}=await import('../src/data/poi.js');
const refs=JSON.parse(readFileSync(new URL('../refs.json',import.meta.url),'utf8'));
const registry=JSON.parse(readFileSync(new URL('../registry.json',import.meta.url),'utf8'));
assert.equal(marketEntrances.length,4);
assert.equal(marketEntrances.filter(x=>x.main).length,1);
const dist=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
for(const e of marketEntrances){
 assert(e.P.some(p=>p===e.point||p.every((v,i)=>v===e.point[i])));
 const key='market-entrance-'+e.id; assert(registry.объекты.some(p=>p.id===key));assert(refs[key][0].url.endsWith('/'+e.id));
 for(let i=1;i<e.P.length;i++){
  const a=e.P[i-1],b=e.P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(let t=0;t<=1+1e-6;t+=1/Math.ceil(L/.3)){
   const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   assert(inCenter(...p));assert(!bKeep.some(Q=>Q&&(inPoly(...p,Q)||Q.some((c,j)=>dist(p,c,Q[(j+1)%Q.length])<e.w/2))),'walkway intersects building '+key);
  }
 }
 const end=e.P[0];const nearest=Math.min(...roadSrc.flatMap(s=>s.P.slice(1).map((b,i)=>dist(end,s.P[i],b))));
 assert(nearest<11,'connected to road or sidewalk');
}
for(const e of marketEntrances.slice(0,2))assert(POI.some(p=>p[0]===e.name&&Math.abs(p[1]-toLL(...e.point)[0])<1e-8));
assert(readFileSync(new URL('../src/main.js',import.meta.url),'utf8').includes("./blocks/central-market-access.js"));
console.log('PASS: four OSM entrances, connected paths outside buildings, two POI');
