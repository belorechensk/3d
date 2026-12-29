import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {POI}=await import('../src/data/poi.js');
const registry=JSON.parse(readFileSync(new URL('../registry.json',import.meta.url),'utf8'));
for(const [id,label] of [['b-424','Гостиница «Белореченск»'],['b-446','Отель «Астери»'],['b-463','Ленина, 135'],['b-422','Ленина, 141'],['b-454','Дом станичного комитета (ист.)'],['gimnaziya','Гимназия № 1'],['stadion','Стадион «Химик»'],['stela','Стела'],['b-474','Детсад №10 «Росинка»'],['b-475','Детсад №11 «Василёк»'],['b-476','Детсад №13 «Теремок»'],['b-477','Спортивная школа №1']]){
 const o=registry['объекты'].find(x=>x.id===id),p=POI.find(x=>x[0]===label);assert(o&&p,label);
 assert(Math.abs(o.lat-p[1])<.0001&&Math.abs(o.lon-p[2])<.0001,label+' location');
}
console.log('PASS: confirmed named objects placed at registry positions');
