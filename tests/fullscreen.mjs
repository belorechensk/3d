import assert from 'node:assert/strict';
import {initFullscreen} from '../src/ui/fullscreen.js';
class Element{
 constructor(){this.hidden=false;this.attrs={};this.textContent='';this.classes=new Set();this.events={};this.classList={toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name)}}
 addEventListener(name,fn){this.events[name]=fn}
 setAttribute(name,v){this.attrs[name]=v}
}
function setup({native=false,standalone=false,reject=false}={}){
 const doc=new Element();doc.body=new Element();doc.documentElement=new Element();doc.fullscreenEnabled=native;doc.fullscreenElement=null;
 if(native){doc.documentElement.requestFullscreen=async()=>{if(reject)throw Error('denied');doc.fullscreenElement=doc.documentElement;doc.events.fullscreenchange?.()};doc.exitFullscreen=async()=>{doc.fullscreenElement=null;doc.events.fullscreenchange?.()}}
 const win=new Element(),orientation=new Element();let locked=[],unlocks=0,hidden=0,landscape=false;
 orientation.lock=async t=>{locked.push(t);if(reject)throw Error('denied')};orientation.unlock=()=>{unlocks++};
 win.screen={orientation};win.navigator={standalone};win.setTimeout=()=>1;win.clearTimeout=()=>{};win.matchMedia=q=>({matches:q.includes('landscape')?landscape:q.includes('standalone')?standalone:false});
 const button=new Element(),hint=new Element();const control=initFullscreen({button,hint,doc,win,mobile:true,hidePanel:()=>hidden++});
 return{button,hint,doc,win,orientation,locked,unlocks:()=>unlocks,hidden:()=>hidden,landscape:()=>{landscape=true;win.events.resize()},...control};
}
{
 const x=setup({native:true});assert(!x.button.hidden);await x.toggle();assert(x.doc.fullscreenElement);assert.deepEqual(x.locked,['landscape']);assert.equal(x.hidden(),1);
 assert(x.button.classes.has('fullscreen-on'));assert(!x.hint.hidden);x.landscape();assert(x.hint.hidden);
 await x.toggle();assert(!x.doc.fullscreenElement);assert(!x.button.classes.has('fullscreen-on'));assert(x.unlocks()>0)
}
{
 const x=setup();assert(!x.button.hidden);await x.toggle();assert(x.doc.body.classes.has('immersive-scene'));assert.equal(x.button.attrs['aria-label'],'Выйти из режима сцены');assert(x.hint.textContent.includes('Поверните'));x.landscape();assert(x.hint.textContent.includes('Домой'));
 await x.toggle();assert(!x.doc.body.classes.has('immersive-scene'));assert(x.hint.hidden)
}
{
 const x=setup({native:true,reject:true});await x.toggle();assert(x.doc.body.classes.has('immersive-scene'));assert(!x.hint.hidden);await x.toggle();assert(!x.doc.body.classes.has('immersive-scene'))
}
{
 const x=setup({standalone:true});await x.toggle();assert.deepEqual(x.locked,['landscape']);x.landscape();assert(x.hint.hidden);await x.toggle();assert(x.unlocks()>0)
}
console.log('PASS: native fullscreen, landscape lock, fallback/rotation hint, exit, standalone');
