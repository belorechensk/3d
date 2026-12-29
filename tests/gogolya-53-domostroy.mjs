// Гоголя, 53 и бывший «Домострой»: восстановлены по открытым кадрам Wikimapia, источники записаны
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rd=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const reg=JSON.parse(rd('registry.json')),refs=JSON.parse(rd('refs.json')),doc=rd('docs/sources/gogolya-53-domostroy.md'),src=rd('src/buildings/houses.js');
const ob=id=>reg['объекты'].find(o=>o.id===id);
for(const[id,ids]of[['b-16',['1042566','1042568']],['b-21',['1042533','1042622','159652']]]){
 const o=ob(id);assert(o&&o['состояние']!=='коробка',id+' больше не коробка');
 for(const p of ids){assert(o['откуда_известно'].includes(p),id+': ID '+p+' в реестре');assert(doc.includes(p),'ID '+p+' в docs/sources')}
 assert(refs[id]&&refs[id].length>=2&&refs[id].every(r=>/CC BY-SA 3\.0/.test(r['источник'])&&r.url.startsWith('https://photos.wikimapia.org/')),id+': ссылки с лицензией');
}
assert.match(src,/\n 21:\{g:2,h:7\.4,[^}]*gc:'#2a54a6'\}/,'у DB 21 двускатная синяя кровля и синие фронтоны');
assert.match(src,/\n 16:\{w:'#cfcbc1'\}/,'у DB 16 цвет панелей по фото');
assert.match(src,/iq\.gc\?col\.set\(iq\.gc\)\.clone\(\):wc/,'цвет фронтона берётся из iq.gc');
const body=src.slice(src.indexOf('// Гоголя, 53 (DB №16)'),src.indexOf('// Щорса, 87 (дом DB №34)'));
assert(body.length>200&&body.length<2400,'детали Гоголя, 53 компактные');
assert(!/new THREE|canvasTex|Texture/.test(body),'без новых материалов и текстур');
console.log('PASS: Gogolya 53 (DB 16) and former Domostroy (DB 21) restored from Wikimapia CC BY-SA photos, sources recorded');
