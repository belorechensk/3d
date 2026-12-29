// Подписи улиц
import {lmsg} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {label} from '../core/textures.js';
import {names} from '../roads/roads.js';

lmsg.textContent='Подписываю улицы…';try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))])}catch(e){}
const labels=[];
for(const n in names){const{P,len}=names[n];if(len<60)continue;let left=len/2,best=P[0];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d&&left<=d){best=[lerp(a[0],b[0],left/d),lerp(a[1],b[1],left/d)];break}left-=d}const s=label(n,{size:7.5,fs:44});s.position.set(best[0],H(best[0],best[1])+10,best[1]);scene.add(s);labels.push(s)}

export {labels};
