import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PHOTO_CALIBRATIONS} from '../src/data/photo-calibrations.js';
import {PHOTO_REFS} from '../src/data/photo-refs.js';
import {photoAlignment} from '../src/data/photo-alignments.js';
const rows=JSON.parse(readFileSync(new URL('../docs/sources/admin-photo-alignment-2026-12-29.json',import.meta.url),'utf8'));
for(const r of rows){
 const p=PHOTO_REFS.find(p=>p.id===r.id),c=PHOTO_CALIBRATIONS[r.id],a=photoAlignment(r.id);
 assert(p.objectOnly&&p.heading===null);assert.notDeepEqual(c.marker,[p.lat,p.lon]);
 assert.deepEqual(c.marker,r.camera);assert.equal(c.heading,r.heading);assert.equal(c.pitch,r.pitch);assert.equal(c.fov,r.fov);
 assert(r.solverSuccess&&r.fitted.fitRms<r.initial.fitRms&&r.fitted.checkRms<r.initial.checkRms);
 assert.equal(a.percent,r.fitted.percent);assert.equal(a.checkRms,r.fitted.checkRms);assert.equal(a.within,r.fitted.within);
 assert.equal(a.checks,r.fitted.points.filter(p=>p.role==='check').length);
 assert.equal(r.fitted.points.filter(p=>p.role==='fit').length,6);
 assert(r.fitted.percent<100,'do not conceal silhouette mismatch');
}
console.log('PASS: both town halls, separate object and estimated camera points, independent holdouts and honest residuals');
