// Здания по снимку Mapillary 2840480039503649 (11.03.2018): дальний белый корпус слева.
// Передний план и торговый ряд сделаны по более новым снимкам (26.01.2021) и здесь не переделываются.
// Камера подгонки: GPS снимка, высота 1,8 м, азимут 159° (в источнике 153°), вертикальный угол 45°, горизонт на y≈385.
// Места и размеры оценены по кадру, это не обмер. Подробно: docs/photo-fit/2840480039503649.md
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {M,blockFoot} from '../../landmarks/common.js';
import {facadePanel,wallMat,boxGeo,glassRect} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='photo-fit-2840480039503649';scene.add(root);
 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const mats={},C=c=>mats[c]??=(c==='#c6c9c6'?facadePanel('mira-distant-white-panel',c):wallMat('mira-distant-edge',c));
 const bx=(g,w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,C(c)),C(c));o.position.set(x,y,z);return add(g,o)};

 /* ---------- дальний белый корпус с узким вертикальным витражом (слева на снимке) ---------- */
 {const x=-6.7,z=-529.4,W=16,D=8,y=H(x,z),top=-2.37+13.3;// верх выровнен по высоте на снимке
  const h=top-y,g=new THREE.Group();g.position.set(x,y,z);const ry=g.rotation.y=-131.4*Math.PI/180;root.add(g);// +z — к камере снимка
  bx(g,W,h,D,'#c6c9c6',0,h/2,-D/2);bx(g,W+.2,.2,D+.2,'#9a9e9d',0,h+.1,-D/2);
  const t=canvasTex((c,w,hh)=>{for(let i=0;i<9;i++)glassRect(c,0,i*hh/9,w,(i+1)*hh/9,i);c.fillStyle='#7d8a90';for(let i=1;i<9;i++)c.fillRect(0,hh*i/9,w,3);c.fillRect(w/2-2,0,3,hh)},150,500,true,false);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(3,10),M('#ffffff',{map:t,roughness:.4}));q.position.set(-W/2+4.2,5,.04);g.add(q);
  blockFoot(x,z,6,h)}
}
