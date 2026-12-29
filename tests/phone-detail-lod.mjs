// мелкие детали кафе «Рио» и ближние деревья на телефоне не держат лишние треугольники издалека
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const rio=readFileSync(new URL('../src/blocks/cafe-rio.js',import.meta.url),'utf8');
assert.match(rio,/Math\.max\(bb\.x,bb\.y,bb\.z\)<\.95\)\{const o=new THREE\.Mesh/);
const pf=readFileSync(new URL('../src/perf/pf.js',import.meta.url),'utf8');
assert.match(pf,/TREE_D_PHONE=75,BARE=mobile\?1\.4:Infinity/);
console.log('PASS: small cafe details go to the distance optimizer, phone trees simplify sooner');
