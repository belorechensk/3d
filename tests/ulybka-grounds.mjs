import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {roadSrc,bKeep,inCenter}=await import('../src/core/center.js');
const {inPoly}=await import('../src/core/geo.js');
const {at,apron,sidewalk,island,lamp,trees}=await import('../src/data/ulybka-grounds.js');
const {POI}=await import('../src/data/poi.js');
const {PHOTO_REFS}=await import('../src/data/photo-refs.js');
const d=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
const dRoad=p=>Math.min(...roadSrc.filter(r=>r.k==='t').flatMap(r=>r.P.slice(1).map((b,i)=>d(p,r.P[i],b))));
for(const p of [...apron,...sidewalk.P,...island,lamp,...trees.map(t=>t.slice(1,3))]){
 assert(inCenter(...p)&&!bKeep.some(Q=>Q&&inPoly(...p,Q)),'existing scene, outside other mapped buildings');
 assert(dRoad(p)>6,'no new geometry on road');
}
assert(inPoly(...sidewalk.P[0],apron),'approach begins on paved apron');
assert(dRoad(sidewalk.P.at(-1))>6.8&&dRoad(sidewalk.P.at(-1))<8.8,'joins existing sidewalk');
assert(inPoly(...lamp,island),'lamp in landscaped island');
assert(POI.some(p=>p[0]==='«Улыбка» (ист.)'));
assert(PHOTO_REFS.some(p=>p.id==='wm-4731943'&&p.objectOnly&&p.blurred&&p.license==='CC BY-SA 3.0'));
console.log('PASS: historical Ulybka paved apron, approach, landscaped island and verified photo');
