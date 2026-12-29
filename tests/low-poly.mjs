// Телефон: круглые детали строятся с вдвое меньшим числом сегментов; ПК без изменений
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import * as T from '../vendor/three/build/three.module.js';
const el={style:{},textContent:'',innerHTML:'',appendChild(){},set onclick(f){}};
globalThis.document={getElementById:()=>el,createElement:()=>el};globalThis.addEventListener=()=>{};
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'iPhone',platform:'iPhone',maxTouchPoints:5},configurable:true});globalThis.matchMedia=()=>({matches:true});globalThis.location={search:''};
registerHooks({resolve(spec,c,next){
 if(spec==='three'||spec==='three/tsl')return{url:new URL('../vendor/three/build/three.module.js',import.meta.url).href,shortCircuit:true};
 if(spec.startsWith('three/addons/'))return{url:'data:text/javascript,'+encodeURIComponent('export const OrbitControls=class{},SkyMesh=class{},ao=null,bloom=null;'),shortCircuit:true};
 return next(spec,c)}});
const {THREE,lowPoly}=await import('../src/core/loader.js');
assert.equal(THREE.base,T,'на телефоне THREE подменён, исходные классы в THREE.base');
const s=new THREE.SphereGeometry(1,12,9);assert.equal(s.parameters.widthSegments,6);assert.equal(s.parameters.heightSegments,5);assert(s instanceof T.SphereGeometry);
assert.equal(new THREE.SphereGeometry(1).parameters.widthSegments,16);
assert.equal(new THREE.CylinderGeometry(1,1,1,10).parameters.radialSegments,5);
assert.equal(new THREE.CylinderGeometry(1,1,1,6).parameters.radialSegments,5,'не меньше 5 граней');
assert.equal(new THREE.TorusGeometry(1,.1,6,16).parameters.tubularSegments,8);
assert.equal(THREE.BoxGeometry,T.BoxGeometry,'прочие классы те же');
// повторная обёртка не нужна: на ПК остаётся исходный модуль
const L=lowPoly(T);assert.equal(new L.ConeGeometry(1,1,8).parameters.radialSegments,5);
console.log('PASS: phone builds spheres, cylinders, cones and tori with half the segments; other classes untouched');
