// Снимок Mapillary 135171435299191 (11.03.2018), виден и на 192295156069705: одноэтажный дом с красной крышей
// и фронтоном за жёлтым забором на восточной стороне Мира. Место — по пересечению пеленгов двух кадров (±5 м).
import {THREE} from '../../core/loader.js';
import {wallMat,sheetMat,pane,boxGeo,metricGeometry} from '../mira-photo-materials.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {foot} from '../../buildings/common.js';
import {GM,M} from '../../landmarks/common.js';

{const root=new THREE.Group();root.name='photo-fit-135171435299191';scene.add(root);
 const P=(s,d)=>[200.7+.4303*s-.9027*d,75.7+.9027*s+.4303*d];// оси mira-photo-3.js
 const G=new THREE.Group();{const[x,z]=P(50.5,-17);G.position.set(x,H(x,z),z);G.rotation.y=Math.atan2(-.9027,.4303);root.add(G)}// +z — к дороге, +x — на юг
 const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
 const wall=wallMat('mira135-light-wall','#d6d0c0'),roof=sheetMat('mira135-red-roof','#874540'),gableCap=mat('#874540',{roughness:.7}),trim=mat('#6a3a34'),white=mat('#e4e2da'),glass=pane('mira135-window-glass',1);
 const add=o=>{o.castShadow=o.receiveShadow=true;G.add(o);return o};
 const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);return add(o)};
 // двускатная крыша: пролёт span, длина len по конёку, свес на уровне y
 const gable=(span,len,y,rise,m,x,z,turn)=>{const s=new THREE.Shape();s.moveTo(-span/2,0);s.lineTo(span/2,0);s.lineTo(0,rise);s.closePath();
  const e=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});e.translate(0,0,-len/2);const o=new THREE.Mesh(metricGeometry(e,m),[gableCap,m]);o.position.set(x,y,z);o.rotation.y=turn;return add(o)};
 // основной объём, конёк вдоль улицы
 box(8.6,2.6,7,wall,0,1.3,0);gable(7.6,9,2.6,1.9,roof,0,0,Math.PI/2);
 // южный выступ с крутым фронтоном к дороге
 box(3.2,2.9,1.4,wall,2.7,1.45,4);gable(3.7,4.6,2.9,2,roof,2.7,2.5,0);
 {const s=new THREE.Shape();s.moveTo(-1.6,0);s.lineTo(1.6,0);s.lineTo(0,1.73);s.closePath();const f=new THREE.Mesh(new THREE.ShapeGeometry(s),mat('#a58a7c'));f.position.set(2.7,2.9,4.81);add(f)}
 for(const k of[-1,1]){const b=box(2.7,.14,.08,trim,2.7+k*.92,3.9,4.86);b.rotation.z=-k*.83}
 for(const[x,z]of[[-3.2,3.5],[-1.3,3.5],[.3,3.5],[2.7,4.7]]){box(1.1,1.2,.06,white,x,1.55,z+.02);box(.92,1.02,.04,glass,x,1.55,z+.05);box(.07,1.02,.03,white,x,1.55,z+.08)}
 box(.45,1,.45,trim,-3,4.3,0);
 foot.push([P(45.5,-13),P(55.5,-13),P(55.5,-21),P(45.5,-21)]);foot.at(-1).top=4.6}
