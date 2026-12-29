// Мира по кадрам (север): розовый рекламный щит (1411788422531368) и стоящие машины там, где они видны на снимках 153825520029544, 2840480039503649,
// 1411788422531368 (11.03.2018), 220925209467322 и 520539055626674 (26.01.2021). Модели ставит блок машин.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {M} from '../../landmarks/common.js';

// ось Мира, как в mira-photo-7.js; off > 0 — к западу; машины стоят поперёк, носом от дороги
const AX=[[-143,-700],[-124,-658],[-101,-608],[-79,-560],[-65,-529],[-54,-502]];
const at=(z,off)=>{let i=0;while(i<AX.length-2&&z>AX[i+1][1])i++;const a=AX[i],b=AX[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];
 return[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])-u[1]*off,z+u[0]*off,Math.atan2(-u[1]*Math.sign(off),u[0]*Math.sign(off))]};
const cs=(globalThis.carSpots??=[]);
for(const[z,off]of[[-647,10],[-643,10],[-645,-8.8],[-609.8,8.8],[-599,-8.5],
 [-566,-9.5],[-571.5,-9.5],[-585,-9.5],[-589,-9.5],[-550,-15],[-527,8.8],[-520,8.8]])cs.push(at(z,off));
// снимки 2958883181026990, 745235259504138, 3918553958222848, 460539881901692 (11.03.2018)
cs.push([-182.6,-771,-1.13],[-177.2,-759.3,-1.13],[-160.8,-766.9,2.01],[-155.4,-755.1,2.01],[-184.4,-820.5,2.01],
 [-29.5,-468.5,1.99],[-15.8,-428,1.92],[-14.1,-423.3,1.92],[-12.1,-417.6,1.92]);

// щит на пустыре восточнее перекрёстка: розовое поле, женский портрет слева, крупная скидка справа
{const g=new THREE.Group(),x=-42.2,z=-520.3;g.position.set(x,H(x,z),z);g.rotation.y=Math.atan2(-80-x,-553-z);scene.add(g);
 const tex=canvasTex((c,w,h)=>{c.fillStyle='#e7a9bd';c.fillRect(0,0,w,h);c.fillStyle='#3a2a2c';c.beginPath();c.ellipse(w*.24,h*.5,w*.15,h*.42,0,0,7);c.fill();
  c.fillStyle='#e0b7a2';c.beginPath();c.ellipse(w*.24,h*.48,w*.085,h*.27,0,0,7);c.fill();c.fillRect(w*.19,h*.68,w*.1,h*.32);
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 58px "Golos Text",Arial,sans-serif';c.fillText('-45%',w*.7,h*.36);c.fillRect(w*.52,h*.66,w*.36,h*.07)},256,128,true,false);
 const add=o=>{o.castShadow=o.receiveShadow=true;g.add(o);return o},frame=M('#54585c',{roughness:.6});
 add(new THREE.Mesh(new THREE.BoxGeometry(6.2,3.2,.14),frame)).position.set(0,4,0);
 const face=add(new THREE.Mesh(new THREE.PlaneGeometry(6,3),M('#ffffff',{map:tex,roughness:.7})));face.position.set(0,4,.08);
 for(const k of[-2.2,2.2])add(new THREE.Mesh(new THREE.BoxGeometry(.18,2.6,.18),frame)).position.set(k,1.2,0)}
