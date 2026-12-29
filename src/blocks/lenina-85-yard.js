// Пешеходная среда Ленина 85: процедурные детали по историческому фото 3701186.
// Минимум новой геометрии: существующие деревья/скамейки, один простой фонарь и лестницы.
import {THREE} from '../core/loader.js';
import {M,GM,place} from '../landmarks/common.js';
import {benchAt} from '../landmarks/street-furniture.js';
import {at,stepBases,trees,benches,lamp,alongAngle} from '../data/lenina-85-yard.js';

const stone=M('#a7a39a',{roughness:.95}),metal=M('#30352f',{metalness:.45}),glass=GM('#e4e0c9',0xffdf8a,.8);
const box=(g,w,h,d,x,y,z,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m)};
for(const {s,w} of stepBases){
 const g=new THREE.Group();
 // Наружный край лестницы касается дорожки, три низкие проступи к цоколю.
 for(let i=0;i<3;i++){const h=.21*(i+1),d=.82*(3-i);box(g,w,h,d,0,h/2,(2.46-d)/2,stone)}
 place(g,...at(s,1.23),0,alongAngle);
}
for(const [x,z] of benches)benchAt(x,z,alongAngle,false);
(globalThis.floraSpots??=[]).push(...trees);
{
 const g=new THREE.Group();
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,2.65,8),metal);pole.position.y=1.325;g.add(pole);
 const foot=new THREE.Mesh(new THREE.CylinderGeometry(.11,.18,.4,8),metal);foot.position.y=.2;g.add(foot);
 const lantern=new THREE.Mesh(new THREE.CylinderGeometry(.19,.13,.38,4),glass);lantern.position.y=2.81;g.add(lantern);
 for(const x of[-.13,.13])for(const z of[-.13,.13])box(g,.023,.41,.023,x,2.81,z,metal);
 const top=new THREE.Mesh(new THREE.ConeGeometry(.26,.2,4),metal);top.position.y=3.09;g.add(top);
 place(g,...lamp);
}
