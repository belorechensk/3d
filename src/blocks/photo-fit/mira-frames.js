// Добавки по повторной сверке кадров Mapillary (11.03.2018) на Мира: знак, люк, столбик, сосна.
// Места оценены по кадру (пеленг ±1°, дальность ±10 м), не обмер.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {M} from '../../landmarks/common.js';

{const root=new THREE.Group();root.name='photo-fit-mira-frames';scene.add(root);
 const at=(x,z,ry=0)=>{const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;root.add(g);return g};
 const add=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const steel=M('#8d939a',{roughness:.4,metalness:.6}),blue=M('#2f6fa6',{roughness:.6});

 // 886602295236420: предупреждающий знак на жёлто-зелёном щите с табличкой «100 м», лицом к едущим на юг
 {const g=at(128.2,-76.7,Math.atan2(-.342,-.94));
  add(g,new THREE.CylinderGeometry(.06,.07,3.2,8),steel,0,1.6,-.12);
  const face=canvasTex((c,w,h)=>{c.fillStyle='#b9cc34';c.fillRect(0,0,w,h);
   c.lineJoin='round';c.fillStyle='#f4f4ee';c.strokeStyle='#c4282c';c.lineWidth=14;c.beginPath();c.moveTo(w/2,h*.14);c.lineTo(w*.92,h*.62);c.lineTo(w*.08,h*.62);c.closePath();c.fill();c.stroke();
   c.fillStyle='#14181a';c.fillRect(w*.47,h*.3,w*.06,h*.19);c.beginPath();c.arc(w/2,h*.545,w*.036,0,7);c.fill();
   c.fillStyle='#f4f4ee';c.fillRect(w*.13,h*.69,w*.74,h*.25);c.fillStyle='#14181a';c.textAlign='center';c.textBaseline='middle';c.font='700 34px "Golos Text",Arial,sans-serif';c.fillText('↑ 100м ↑',w/2,h*.815,w*.66)},160,216,true,false);
  add(g,new THREE.BoxGeometry(1.2,1.65,.04),steel,0,3.4,-.03);
  add(g,new THREE.PlaneGeometry(1.2,1.65),M('#ffffff',{map:face,roughness:.6}),0,3.4,.001)}

 // 1117210132116210: крышка люка на проезжей части
 {const g=at(154.8,-21.9);add(g,new THREE.CylinderGeometry(.42,.42,.02,20),M('#3b3d3e',{roughness:.7,metalness:.4}),0,.2,0)}

 // 135171435299191: синий ящик на стойке у западного забора
 {const g=at(220.9,97.3,Math.atan2(-.5,-.866));add(g,new THREE.CylinderGeometry(.05,.05,1.5,8),blue,0,.75,0);add(g,new THREE.BoxGeometry(.6,.45,.3),blue,0,1.7,0)}

 // 380325829884736: высокая сосна за восточной стороной улицы
 {const g=at(68,-283.9),dark=M('#2e3f34',{roughness:.95,flatShading:true});
  add(g,new THREE.CylinderGeometry(.16,.3,11,8),M('#4a3b2e',{roughness:.95}),0,5.5,0);
  // крона сосны: приплюснутые неровные клубы хвои
  const clump=new THREE.IcosahedronGeometry(1,1);
  [[0,12.8,0,1.9],[-1.6,11.6,.5,2],[1.5,11.2,-.4,2.1],[0,10.2,1,2.4],[-1.3,9,-.8,1.9],[1.6,8.6,.6,1.7],[.2,7.6,-.3,1.5]].forEach(([x,y,z,r])=>add(g,clump,dark,x,y,z).scale.set(r,r*.6,r))}
}
