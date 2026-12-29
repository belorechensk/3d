import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {roadSrc,bKeep,inCenter}=await import('../src/core/center.js');
const {inPoly}=await import('../src/core/geo.js');
const {apron,paths,beds,tree}=await import('../src/data/uzel-svyazi-grounds.js');
const d=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
for(const p of [...apron,...paths.flatMap(q=>q.P),...beds.flat()])assert(inCenter(...p)&&!bKeep.some(Q=>Q&&inPoly(...p,Q)),'outside buildings and in scene');
const e=paths.at(-1).P.at(-1),dr=Math.min(...roadSrc.filter(r=>r.n==='улица Ленина').flatMap(r=>r.P.slice(1).map((b,i)=>d(e,r.P[i],b))));assert(dr>6.5&&dr<9.4,'approach connects to existing sidewalk');
assert(beds.some(Q=>inPoly(tree[1],tree[2],Q)));
for(const q of paths)for(const [i,b] of q.P.slice(1).entries()){const a=q.P[i];for(let t=0;t<=1;t+=.05){const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];assert(!bKeep.some(Q=>Q&&inPoly(...p,Q)),'path does not cross buildings')}}
console.log('PASS: post office paths, beds and tree; existing street connection');
