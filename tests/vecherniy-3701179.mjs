import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {photoProgress}=await import('../src/data/photo-progress.js');
assert.equal(photoProgress('wm-3701179').stage,3);
assert(read('src/blocks/vecherniy-rynok.js').includes('Второй ракурс Вечернего рынка 3701179'));
assert(read('docs/sources/vecherniy-rynok.md').includes('EXIF 12.09.2013'));
assert(JSON.parse(read('refs.json'))['b-472'].some(x=>x.url.includes('11/79')&&x['проверено']));
console.log('PASS: 3701179 fascia, shutters, posts and source progress');
