// Площадка у «Улыбки»: зелёная лестница, хвойное дерево, голубые дуги с плафонами.
// Фото 4731943: точные размеры и современное состояние не установлены.
import {THREE} from '../core/loader.js';
import {M,GM,place} from '../landmarks/common.js';
import {H} from '../core/height.js';
import {at,trees,lamp,ry} from '../data/ulybka-grounds.js';
const step=M('#778f55',{roughness:.9}), blue=M('#427e9c',{metalness:.4}),white=GM('#d9ddda',0xffe4c2,.7);
const box=(g,w,h,d,x,y,z,mat)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(x,y,z);g.add(b)};
const g=new THREE.Group();
// Три ступени у бокового входа, мокрый зелёный верх и светлый торец.
for(let i=0;i<3;i++){const h=.135*(i+1),d=.55*(3-i);box(g,1.04,h,d,0,h/2,-(1.65-d)/2,step)}
// Лестница ведёт к двери слева на дуговом торце.
const ground=Math.max(...[at(-8.75,-3.45),at(-8.75,3.45),at(8.75,-3.45),at(8.75,3.45)].map(p=>H(...p)));
const stairs=at(-9.32,3.0);place(g,...stairs,ground+.205-H(...stairs),ry);
(globalThis.floraSpots??=[]).push(...trees);
const fl=new THREE.Group();
const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,3.1,8),blue);pole.position.y=1.55;fl.add(pole);
for(const [y,r] of[[2.95,.75],[2.15,.58],[1.4,.43]]){
 const pts=[];for(let i=0;i<=12;i++){const a=Math.PI*i/12;pts.push(new THREE.Vector3(r*(1-Math.cos(a)),y+r*Math.sin(a),0))}
 const arm=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.032,5,false),blue);fl.add(arm);
 const ball=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),white);ball.position.set(2*r,y-.16,0);fl.add(ball)
}
place(fl,...lamp,0,ry);
