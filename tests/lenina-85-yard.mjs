import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {roadSrc,bKeep,inCenter}=await import('../src/core/center.js');
const {inPoly}=await import('../src/core/geo.js');
const {frontWalk,approaches,trees,benches,lamp,stepBases,at}=await import('../src/data/lenina-85-yard.js');
const {POI}=await import('../src/data/poi.js');
const d=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
const dist=(p,rr)=>Math.min(...rr.flatMap(r=>r.P.slice(1).map((b,i)=>d(p,r.P[i],b))));
const onBuilding=p=>bKeep.some(Q=>Q&&inPoly(...p,Q));
const paths=[frontWalk,...approaches];
for(const r of paths)for(const [i,b] of r.P.slice(1).entries()){
 const a=r.P[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.ceil(len),nx=(b[1]-a[1])/len,nz=-(b[0]-a[0])/len;
 for(let j=0;j<=N;j++)for(const s of[-r.w/2,0,r.w/2]){
  const p=[a[0]+(b[0]-a[0])*j/N+nx*s,a[1]+(b[1]-a[1])*j/N+nz*s];
  assert(inCenter(...p)&&!onBuilding(p),'walkway outside building and in the existing scene');
  assert(dist(p,roadSrc.filter(r=>r.k==='t'))>4.75,'no sidewalk on road');
 }
}
for(const r of approaches)assert(dist(r.P[0],[frontWalk])<.35||dist(r.P.at(-1),[frontWalk])<.35,'branch joins the pedestrian network');
for(const r of approaches.slice(-2)){const e=r.P.at(-1),dr=dist(e,roadSrc.filter(r=>r.n==='улица Ленина'));assert(dr>=7&&dr<=9,'joins existing sidewalk');}
for(const [i,s] of stepBases.entries())assert(Math.hypot(at(s.s,2.5)[0]-approaches[i].P[0][0],at(s.s,2.5)[1]-approaches[i].P[0][1])<.01,'stairs meet path');
for(const p of [...trees.map(t=>t.slice(1,3)),...benches,lamp])assert(inCenter(...p)&&!onBuilding(p)&&dist(p,paths)>1.2,'furniture and trees clear the path');
for(const n of ['Ленина, 85','Вечерний рынок','«Кассандра» (ист.)'])assert(POI.some(x=>x[0]===n),'known object labelled');
const doc=readFileSync(new URL('../docs/sources/lenina-85-yard.md',import.meta.url),'utf8');assert(doc.includes('CC BY-SA 3.0')&&doc.includes('приближённо'));
console.log('PASS: Lenina 85 photographed courtyard paths, stairs, 8 trees, 2 benches, lamp; all in existing center');
