// Node ≥22.15: actual Three.js math/geometry; mock DOM, texture I/O and flight.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {registerHooks} from 'node:module';
import * as RealThree from '../vendor/three/build/three.module.js';

globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
globalThis.innerWidth=1280;globalThis.innerHeight=900;
const scene=new RealThree.Scene(),camera=new RealThree.PerspectiveCamera(46,1280/900,.5,10000),hooks=[];
const flights=[],loaded=[],dom=new Map();
let labelsOn=true;
class FakeElement{
 constructor(){this.hidden=true;this.disabled=false;this.value='';this.textContent='';this.attrs={};this.handlers={};this.children=[];this.classes=new Set();this.style={};this.dataset={};
  this.classList={toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c),remove:c=>this.classes.delete(c)}}
 addEventListener(n,fn){this.handlers[n]=fn}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this[k]}
 append(c){this.children.push(c)}
 fire(n){this.handlers[n]({stopPropagation(){}})}
}
globalThis.document={getElementById:id=>{if(!dom.has(id))dom.set(id,new FakeElement());return dom.get(id)},createElement:()=>new FakeElement(),createElementNS:()=>new FakeElement()};
document.getElementById('photoOpacity').value='55';
const THREE={...RealThree,TextureLoader:class{load(url){loaded.push(url);return new RealThree.Texture()}}};
globalThis.__photos={THREE,scene,camera,hooks,flyTo:(...a)=>{flights.push(a);camera.position.copy(a[0]);camera.lookAt(a[1]);camera.updateMatrixWorld()},setWalk:()=>{},userAct:()=>{},getLabelsEnabled:()=>labelsOn,setLabelsEnabled:on=>labelsOn=on};
const mocks=new Map([
 ['/core/loader.js','export const {THREE}=globalThis.__photos;'],
 ['/core/scene.js','export const {scene,camera}=globalThis.__photos;'],
 ['/ui/navigation.js','export const {flyTo,setWalk,userAct}=globalThis.__photos;export const mode="fly";'],
 ['/landmarks/common.js','export const {hooks}=globalThis.__photos;'],
 ['/ui/fit-labels.js','export const {getLabelsEnabled,setLabelsEnabled}=globalThis.__photos;']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const m=[...mocks].find(([key])=>r.url.endsWith(key));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
const {PHOTO_REFS,ATLAS_COLS,ATLAS_ROWS,ATLAS_URL}=await import('../src/data/photo-refs.js');
const {photoPose,setPhotoEnabled}=await import('../src/ui/photo-layer.js');
const {PHOTO_CALIBRATIONS}=await import('../src/data/photo-calibrations.js');
const {photoAlignment}=await import('../src/data/photo-alignments.js');
const {inCenter}=await import('../src/core/center.js');
const {H}=await import('../src/core/height.js');
const {ll}=await import('../src/core/geo.js');
const el=id=>document.getElementById(id);
assert.equal(PHOTO_REFS.length,83);
assert.equal(PHOTO_REFS.filter(p=>p.provider==='Wikimapia').length,38);
assert.equal(PHOTO_REFS.filter(p=>p.provider==='Mapillary').length,32);
assert.equal(PHOTO_REFS.filter(p=>p.provider==='Wikimedia Commons').length,13);
assert.equal(new Set(PHOTO_REFS.map(p=>p.id)).size,83);
assert(ATLAS_COLS*ATLAS_ROWS>=83&&existsSync(fileURLToPath(ATLAS_URL)));
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const key of dom.keys())assert(html.includes('id="'+key+'"'),key+' missing');
assert.equal(scene.children.length,0,'disabled layer should add no geometry/textures');
assert.equal(loaded.length,0);
let known=-1,unknown=-1;
for(const [i,p] of PHOTO_REFS.entries()){
 assert(existsSync(fileURLToPath(p.photo)));
 const c=readFileSync(fileURLToPath(p.photo));assert(c[0]===0xff&&c[1]===0xd8,'JPEG');
 assert(['CC BY 3.0','CC BY-SA 3.0','CC BY-SA 4.0'].includes(p.license)&&p.source&&p.authorURL);
 assert.equal(p.atlasIndex,i);
 const pose=photoPose(p),cal=PHOTO_CALIBRATIONS[p.id],[x,z]=ll(...(cal?.marker??[p.lat,p.lon]));assert(inCenter(x,z)||(p.outsideCore||cal?.outsideCore)&&p.objectOnly&&p.provider==='Wikimapia');
 assert(Math.abs(pose.origin.x-x)<1e-9&&Math.abs(pose.origin.z-z)<1e-9);
 assert(Math.abs(pose.origin.y-H(x,z)-1.7)<1e-9);
 if(p.heading===null&&!cal){assert(['Wikimedia Commons','Wikimapia'].includes(p.provider));assert.equal(pose.angle,null);assert.equal(pose.dir,null);if(p.provider==='Wikimedia Commons')unknown=i}
 else if(cal){assert(['Wikimedia Commons','Wikimapia'].includes(p.provider));assert.equal(p.heading,null);assert(pose.calibrated&&pose.dir);assert.equal(pose.fov,cal.fov);const [cx,cz]=ll(...(cal.camera??cal.marker??[p.lat,p.lon]));assert(Math.abs(pose.viewOrigin.x-cx)<1e-9&&Math.abs(pose.viewOrigin.z-cz)<1e-9);assert(inCenter(cx,cz)||p.outsideCore||cal?.outsideCore);assert(pose.viewOrigin.clone().addScaledVector(pose.dir,8).distanceTo(pose.center)<1e-9)}
 else{known=i;assert(Math.abs(pose.dir.length()-1)<1e-9);assert(pose.origin.clone().addScaledVector(pose.dir,8).distanceTo(pose.center)<1e-9);
 const normal=new RealThree.Vector3(0,0,1).applyAxisAngle(new RealThree.Vector3(0,1,0),pose.angle);assert(normal.dot(pose.dir)<-.999999)}
}
setPhotoEnabled(true);
const layer=scene.getObjectByName('reference-photo-layer'),markerRoot=el('photoMarkers'),buttons=markerRoot.children.slice(1);
assert(layer.visible);assert.equal(buttons.length,83);assert.equal(buttons.filter(b=>b.dataset.alignment!=='↔ —').length,10);assert(!markerRoot.hidden&&!el('photoPanel').hidden);
assert.equal(el('photoCount').textContent,'83');
assert.equal(loaded.length,0,'overview must use only thumbnail atlas, not 83 WebGL textures');
hooks.forEach(f=>f());assert.equal(buttons.filter(b=>!b.hidden).length,83,'overview must show every curated frame');
assert.equal(flights.length,1);
buttons[known].fire('click');
assert.equal(loaded.length,1);assert.equal(flights.length,2);
assert(flights[1][0].distanceTo(photoPose(PHOTO_REFS[known]).origin)<1e-9);
const plane=layer.getObjectByName('active-reference-photo');
assert(el('photoProgress').value>=1);assert(el('photoProgressText').textContent.includes('%'));assert(plane.visible&&plane.material.transparent&&!plane.material.depthWrite&&!plane.material.depthTest&&plane.material.opacity===.55);
el('photoOpacity').value='35';el('photoOpacity').fire('input');assert.equal(plane.material.opacity,.35);
el('photoSelect').value=String(unknown);el('photoSelect').fire('change');
assert.equal(loaded.length,2);assert(el('photoCredit').textContent.includes('Азимут неизвестен'));
assert.equal(el('photoAuthor').textContent,PHOTO_REFS[unknown].author);
// Six user-reviewed Commons frames: fly to the calibrated position, face the
// photo plane directly, preserve all original metadata, restore FOV on exit.
assert.equal(Object.keys(PHOTO_CALIBRATIONS).length,21);
for(const id of Object.keys(PHOTO_CALIBRATIONS)){
 const i=PHOTO_REFS.findIndex(p=>p.id===id),p=PHOTO_REFS[i],pose=photoPose(p);
 el('photoSelect').value=String(i);el('photoSelect').fire('change');
 assert(flights.at(-1)[0].distanceTo(pose.viewOrigin)<1e-9);
 assert(flights.at(-1)[1].distanceTo(pose.center)<1e-9);
 assert.equal(camera.fov,pose.fov);
 const facing=new RealThree.Vector3(0,0,1).applyQuaternion(plane.quaternion);
 assert(facing.dot(pose.dir)<-.999999);
 assert(el('photoCredit').textContent.includes('не EXIF'));
 const alignment=photoAlignment(id);
 assert(el('photoAlignmentText').textContent.includes(alignment?alignment.percent+'%':'—'));
 if(alignment){assert.equal(alignment.percent,Math.round(alignment.within/alignment.checks*100));assert(el('photoAlignmentNote').textContent.includes(alignment.checkRms+' px'));}
 else assert(/повторная численная проверка|контрольные точки ещё не проверены/i.test(el('photoAlignmentNote').textContent));
}
const wm=PHOTO_REFS.findIndex(p=>p.provider==='Wikimapia'&&!PHOTO_CALIBRATIONS[p.id]);
el('photoSelect').value=String(wm);el('photoSelect').fire('change');
assert(!plane.visible&&el('photoOpacity').disabled&&!el('photoProviderHome').hidden);
assert(el('photoGoto').textContent.includes('камера неизвестна'));
assert(el('photoCredit').textContent.includes('Азимут неизвестен'));
el('photoOverview').fire('click');assert(!plane.visible);assert.equal(camera.fov,46);assert(!el('photoOpacity').disabled);
hooks.forEach(f=>f());assert.equal(buttons.filter(b=>!b.hidden).length,83);
setPhotoEnabled(false);assert(!layer.visible&&el('photoPanel').hidden&&markerRoot.hidden);
setPhotoEnabled(true);assert(layer.visible);assert.equal(scene.children.length,1);
console.log('PASS: 83 actual photos, all overview cards, no full texture until chosen, GPS/heading/unknown heading, opacity, labels restore');
