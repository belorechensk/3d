// Названия — дополнительный слой интерфейса, не геометрия зданий.
// По умолчанию не заслоняют город; пользователь сам включает «Объекты».
import {camera} from '../core/scene.js';
import {labels} from './labels.js';

let labelsEnabled=false;
const toggle=document.getElementById('labelsToggle');
function fitLabels(){
 if(!labelsEnabled)return;
 for(const s of labels){
  const d=camera.position.distanceTo(s.position);
  const k=.78*Math.max(.16,Math.min(1,d/300));
  s.scale.copy(s.userData.base).multiplyScalar(k);s.visible=d>10;
 }
}
function setLabelsEnabled(on){
 labelsEnabled=!!on;
 toggle.setAttribute('aria-pressed',String(labelsEnabled));
 if(labelsEnabled)fitLabels();else labels.forEach(s=>s.visible=false);
}
setLabelsEnabled(false);
const getLabelsEnabled=()=>labelsEnabled;
export {fitLabels,setLabelsEnabled,getLabelsEnabled};
