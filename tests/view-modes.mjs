import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
const el=new Map(),listeners={};let photo=false,labels=false,panelHidden=false,hints=0;
class Element{constructor(){this.attrs={};this.handlers={};this.textContent=''}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}click(){this.handlers.click?.()}}
globalThis.document={body:{dataset:{}},getElementById:id=>{if(!el.has(id))el.set(id,new Element());return el.get(id)}};
globalThis.addEventListener=(n,f)=>listeners[n]=f;globalThis.dispatchEvent=e=>listeners[e.type]?.(e);
globalThis.__modes={setPhotoEnabled:on=>photo=on,setLabelsEnabled:on=>labels=on,setUiHidden:on=>panelHidden=on,showHint:()=>hints++};
const mocks=new Map([
 ['/ui/navigation.js','export let mode="fly";export const showHint=globalThis.__modes.showHint;export const setWalk=on=>{mode=on?"walk":"fly";dispatchEvent(new Event("walk-mode-change"))};'],
 ['/ui/photo-layer.js','export const setPhotoEnabled=globalThis.__modes.setPhotoEnabled;'],
 ['/ui/fit-labels.js','export const setLabelsEnabled=globalThis.__modes.setLabelsEnabled;'],
 ['/ui/panel.js','export const setUiHidden=globalThis.__modes.setUiHidden;']
]);
registerHooks({resolve(spec,ctx,next){const r=next(spec,ctx);const m=[...mocks].find(([key])=>r.url.endsWith(key));return m?{url:'data:text/javascript,'+encodeURIComponent(m[1]),shortCircuit:true}:r}});
await import('../src/ui/view-modes.js');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function state(name){assert.equal(document.body.dataset.viewMode,name);assert.equal(['walk','photoToggle','labelsToggle'].filter(id=>el.get(id).attrs['aria-pressed']==='true').length,1);assert(!(photo&&labels))}
state('navigate');assert(!photo&&!labels);
el.get('photoToggle').click();state('photos');assert(photo&&!labels&&panelHidden);
el.get('labelsToggle').click();state('objects');assert(!photo&&labels);
el.get('walk').click();state('navigate');assert(!photo&&!labels);
el.get('photoToggle').click();state('photos');assert(photo&&!labels);
el.get('photoClose').click();state('navigate');assert(!photo&&!labels);
assert(hints>3);
assert(html.includes('>Обзор</button>'));
assert(!html.includes('id="help"'));assert(html.indexOf('id="comp"')<html.indexOf('id="hideUi"'));
assert(html.includes('class="fs-enter"')&&html.includes('class="fs-exit"'));
console.log('PASS: one mode active, walk/overview, photos, objects, close, permanent hints and icon controls');
