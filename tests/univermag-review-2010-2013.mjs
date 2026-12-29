import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {photoProgress}=await import('../src/data/photo-progress.js');
for(const id of ['53426046','53426060','wm-1042609','wm-3701218'])assert.equal(photoProgress(id).stage,3);
assert(read('src/blocks/skazka-univermag.js').includes('полукруглое крыльцо 3701218'));
assert(read('docs/sources/univermag-review-2010-2013.md').includes('CC BY-SA 3.0'));
console.log('PASS: corroborating 2010/2013 department store views, entry and capitals');
