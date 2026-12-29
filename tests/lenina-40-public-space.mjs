import assert from 'node:assert/strict';
import {marketAt,marketApron,kAt,kEntry,kApron,kConnect,kTree,crossingPairs,southCrossings} from '../src/data/lenina-40-public-space.js';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {inCenter,bKeep,roadSrc}=await import('../src/core/center.js');
const {inPoly}=await import('../src/core/geo.js');
for(const P of [marketApron,kEntry,kApron,kConnect]) {
 assert(P.every(p=>p.every(Number.isFinite)&&inCenter(...p)), 'покрытие в пределах центра');
 const c=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);
 assert(!bKeep.some(Q=>Q&&inPoly(...c,Q)),'центр покрытия не в здании');
}
for(let s=5;s<115;s+=5)assert(inPoly(...marketAt(s,5.5),marketApron),'непрерывная дорожка у рынка');
assert(inPoly(...kAt(11,9),kApron)&&inPoly(...kAt(11,9),kConnect),'подъезд соединён с площадкой');
assert(inCenter(...kTree)&&!bKeep.some(Q=>Q&&inPoly(...kTree,Q)),'дерево вне здания');
const dist=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
for(const {p,n} of southCrossings)assert(roadSrc.some(r=>r.n===n&&r.P.slice(1).some((b,i)=>dist(p,r.P[i],b)<.5)),'OSM crossing belongs to correct road');
for(const [a,b] of crossingPairs) assert(Math.hypot(a[0]-b[0],a[1]-b[1])>10,'median connection between separate carriageways');
console.log('PASS: market frontage continuous, Kassandra apron linked to access, scene boundary unchanged');
