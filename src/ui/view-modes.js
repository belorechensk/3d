// Один режим одновременно: обзор, фото, объекты. Кнопка «Обзор» выводит из прогулки;
// войти в прогулку можно только клавишей V.
import {mode,setWalk,showHint} from './navigation.js';
import {setLabelsEnabled} from './fit-labels.js';
import {setPhotoEnabled} from './photo-layer.js';
import {setUiHidden} from './panel.js';
const nav=document.getElementById('walk'),photos=document.getElementById('photoToggle'),objects=document.getElementById('labelsToggle');
let active='navigate',switching=false;
function paint(){
 for(const [b,k] of [[nav,'navigate'],[photos,'photos'],[objects,'objects']])b.setAttribute('aria-pressed',String(active===k));
 document.body.dataset.viewMode=active;
}
function choose(next,{leaveWalk=false}={}){
 if(switching)return;
 switching=true;
 try{
  if(next!=='photos')setPhotoEnabled(false);
  if((next!=='navigate'||leaveWalk)&&mode==='walk')setWalk(false);
  setLabelsEnabled(next==='objects');
  if(next==='photos'){setPhotoEnabled(true);setUiHidden(true)}
  active=next;paint();showHint();
 }finally{switching=false}
}
nav.addEventListener('click',()=>choose('navigate',{leaveWalk:true}));
photos.addEventListener('click',()=>choose('photos'));
objects.addEventListener('click',()=>choose('objects'));
document.getElementById('photoClose').addEventListener('click',()=>choose('navigate'));
addEventListener('walk-mode-change',()=>{if(!switching)choose('navigate')});
choose('navigate');
export {choose};
