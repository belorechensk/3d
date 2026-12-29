// Центральный рынок по кадрам Wikimapia 2013: цвета рядов и асфальт между павильонами
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const h=readFileSync(new URL('../src/buildings/houses.js',import.meta.url),'utf8');
for(const i of[499,504,530,532])assert.match(h,new RegExp(`[ ,]${i}:\\{w:'#ddd6c3',g:1,rc:'#3d7458'\\}`));
for(const i of[495,501,490])assert.match(h,new RegExp(`[ ,]${i}:\\{w:'#e8e6df',g:1,rc:'#2e64c8'\\}`));
assert.match(readFileSync(new URL('../src/main.js',import.meta.url),'utf8'),/import '\.\/blocks\/central-market-rows\.js'/);
const {photoProgress}=await import('../src/data/photo-progress.js');
for(const id of['wm-3547948','wm-3547952','wm-3547975'])assert.equal(photoProgress(id).stage,3);
console.log('PASS: central market rows follow the 2013 photos');
