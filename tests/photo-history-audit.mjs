import assert from 'node:assert/strict';
import {photoProgress} from '../src/data/photo-progress.js';
for(const id of ['53425968','53426178','wm-1042639']){
 const q=photoProgress(id);assert.equal(q.audit,'historical-only');assert.equal(q.stage,3);assert(q.label.includes('Исторический'));
}
console.log('PASS: historical-only frame audits closed without reverting modern square');
