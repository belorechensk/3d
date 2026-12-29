// Детсады и спортшкола на Интернациональной: в сцене по контурам OSM, хотя и за границей центра
import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
if(!globalThis.navigator)globalThis.navigator={userAgent:'node'};
const {bKeep,inCenter,centroid}=await import('../src/core/center.js');
const {DB}=await import('../src/data/db.js');
const L=DB.trim().split('\n');assert.equal(L.length,478);
for(const i of[474,475,476,477]){const P=bKeep[i];assert(P&&P.length>=6,'здание '+i+' в сцене');const[x,z]=centroid(P);assert(!inCenter(x,z),'и оно за границей центра');assert(z>760&&z<960,'южнее центра, у Интернациональной')}
console.log('PASS: Rosinka, Vasilyok, Teremok and sports school no. 1 kept from OSM outside the centre boundary');
