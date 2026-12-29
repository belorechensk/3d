import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
if(!globalThis.navigator)globalThis.navigator={userAgent:'node'};
const {NORTH_BUILDINGS:B,NORTH_ROADS:R,NORTH_AREAS:A}=await import('../src/data/north-infill.js');
const {DB,DB_BASE}=await import('../src/data/db.js');
const {DR,DR_BASE}=await import('../src/data/dr.js');
const {DA,DA_BASE}=await import('../src/data/da.js');
const {bKeep,centroid,inCenter,roadSrc}=await import('../src/core/center.js');
assert.equal(B.length,59);
assert.equal(R.length,8);
assert.equal(A.length,3);
assert.equal(new Set(B.map(b=>b[0])).size,B.length);
const n=DB_BASE.trim().split('\n').length;
assert.equal(DB.trim().split('\n').length,n+B.length);
for(let i=0;i<B.length;i++){
 const b=B[i],p=bKeep[n+i];assert(p?.length>=3,'OSM '+b[0]+' rendered');
 const [x,z]=centroid(p);assert(inCenter(x,z)&&z>=-870&&z<=-350);
 assert(b[2]||b[1]===1,'unknown levels are conservative estimates');
}
assert.equal(DR.trim().split('\n').length,DR_BASE.trim().split('\n').length+R.length);
assert.equal(DA.trim().split('\n').length,DA_BASE.trim().split('\n').length+A.length);
assert(roadSrc.length>=114);
console.log('PASS: 59 OSM footprints, 8 source roads, 3 parking areas, no index shifts');
