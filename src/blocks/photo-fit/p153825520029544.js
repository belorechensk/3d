// Подгонка по снимку Mapillary 153825520029544 (11.03.2018): северный торец торгового ряда на западной стороне Мира
// и высокий синий объём за домом с зелёной крышей. Сам ряд и его фасад сделаны по более новому снимку
// (p220925209467322.js) и не менялись. Кадр: азимут ≈159,5°, вертикальный fov ≈45°, горизонт y≈385; ±2–3 м.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {M,blockFoot} from '../../landmarks/common.js';
import {facadePanel,wallMat,pane,boxGeo} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='photo-fit-153825520029544';scene.add(root);
 // северный передний угол ряда (z −648, 14 м от оси Мира) и направление торца на север, как в p220925209467322.js
 const a=[-124,-658],b=[-101,-608],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],z0=-648,
   A=[a[0]+(b[0]-a[0])*(z0-a[1])/(b[1]-a[1])-u[1]*14,z0+u[0]*14];
 const g=new THREE.Group(),y=H(...A)+.18;g.position.set(A[0],y,A[1]);g.rotation.y=Math.atan2(-u[0],-u[1]);root.add(g);// местная +x — от улицы, +z — на север
 const mm={};const C=c=>mm[c]??=(c==='#dfe3e0'?wallMat('mira-north-row-white','#dfe3e0'):['#7e2b28','#b4c0be','#1f4d8f'].includes(c)?facadePanel('mira-north-row-panel-'+c.slice(1),c):c==='#33464c'?pane('mira-north-row-window',0,false):M(c,{roughness:.85}));
 const bx=(w,h,d,c,x,y0,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,C(c)),C(c));o.position.set(x,y0+h/2,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const white='#dfe3e0',red='#7e2b28',par='#b4c0be',trim='#8b9695',blue='#1f4d8f',dark='#2b3033';
 // торец: белая стена, тёмно-красный пояс, ступенчатый светлый парапет
 bx(10,4.45,.1,white,5,-.1,.07);bx(10.1,.95,.16,red,5,4.35,.09);
 bx(5,.75,.2,par,2.5,5.3,.07);bx(5,1.15,.2,par,7.5,5.3,.07);
 bx(5,.07,.26,trim,2.5,6.05,.07);bx(5,.07,.26,trim,7.5,6.45,.07);
 // два маленьких окна, водосток, угловая белая панель с красным низом и узкая вывеска на углу
 for(const x of[4.3,5.35]){bx(.9,.85,.04,'#eef0ec',x,3.15,.13);bx(.74,.69,.04,'#33464c',x,3.23,.14)}
 bx(.09,3.9,.09,trim,3.2,0,.15);bx(.7,.45,.18,red,.3,0,.09);bx(.55,1.5,.1,'#eceee9',.05,3.9,.32);bx(.4,.08,.14,dark,.05,5.4,.3);
 // высокий синий объём правее торца и две трубы на нём
 bx(4.8,8,4,blue,10.6,-.3,-1.75);bx(4.9,.1,4.1,dark,10.6,7.7,-1.75);
 for(const[x,h]of[[9.7,1.25],[10.9,1.6]]){bx(.36,h,.36,trim,x,7.8,-.6);bx(.46,.12,.46,dark,x,7.8+h,-.6)}
 for(const x of[9.5,11.8]){const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);blockFoot(A[0]+c*x-s*1.8,A[1]-s*x-c*1.8,1.6,8.5)}
}
