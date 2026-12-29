// Телефон: холсты-текстуры уходят в видеокарту уменьшенными, тени выключены (их возвращает ?shadows)
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import * as THREE from '../vendor/three/build/three.module.js';
const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern'?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
let mobile=true,search='';
globalThis.__pm={THREE,get mobile(){return mobile}};
globalThis.location={get search(){return search}};
registerHooks({resolve(spec,c,next){const r=next(spec,c);
 const mock=r.url.endsWith('/core/loader.js')?'export const THREE=globalThis.__pm.THREE;':
  r.url.endsWith('/core/geo.js')?'export const mobile=globalThis.__pm.mobile;export const rnd=Math.random;export const setSeed=()=>{};':
  r.url.endsWith('/core/renderer.js')?'export {};':null;
 return mock?{url:'data:text/javascript,'+encodeURIComponent(mock)+'%2F%2F'+Math.random(),shortCircuit:true}:r}});
const {canvasTex,shrink}=await import('../src/core/textures.js');
const t=canvasTex(()=>{},1024,1024);assert.equal(t.image.width,512);assert.equal(t.image.height,512);
const w=shrink({width:2048,height:256,getContext:()=>ctx});assert(w.width<=512&&w.height===64,'длинная вывеска не шире 512 и с теми же пропорциями');
const small=shrink({width:8,height:8});assert.equal(small.width,8);
// на ПК размеры не меняются
mobile=false;const pc=await import('../src/core/textures.js?pc');const t2=pc.canvasTex(()=>{},1024,1024);assert.equal(t2.image.width,1024);
// тени: на телефоне выключены, ?shadows возвращает
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/core/renderer.js',import.meta.url),'utf8');
assert.match(src,/shadowMap\.enabled=!mobile\|\|\/\[\?&\]shadows\//);
console.log('PASS: phone textures halved (max 512 px), desktop unchanged, phone shadows off');
// голые (зимние) клёны на телефоне упрощаются вдали, на ПК нет
const pf=readFileSync(new URL('../src/perf/pf.js',import.meta.url),'utf8');
assert.match(pf,/BARE=mobile\?1\.4:Infinity/);assert.match(pf,/t\.leaf\|\|leaves\|\|d>D\*BARE/);
console.log('PASS: bare winter maples use the light model far away on phones only');
