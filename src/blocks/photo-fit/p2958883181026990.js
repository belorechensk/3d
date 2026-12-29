// Подгонка по снимку Mapillary 2958883181026990 (11.03.2018): одноэтажный светлый дом с большой серо-бурой
// крышей за синим забором на восточной стороне Мира. Виден сквозь деревья; место и размеры ±5 м.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {foot} from '../../buildings/common.js';
import {M} from '../../landmarks/common.js';
import {wallMat,pane,boxGeo} from '../mira-photo-materials.js';

{const x=-144,z=-752,w=7,d=10,h=2.4,rise=1.8,g=new THREE.Group();g.name='photo-fit-2958883181026990';
 const u=[.413,.911];// вдоль Мира на юг
 g.position.set(x,H(x,z),z);g.rotation.y=Math.atan2(u[0],u[1]);scene.add(g);// местная z — вдоль конька
 const add=(o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const wall=wallMat('mira-north-house-plaster','#cbc8bd'),roof=wallMat('mira-north-house-muted-roof','#6b625a'),frame=M('#e2e1da',{roughness:.8}),glass=pane('mira-north-house-glass',1,false);
 const bx=(a,b,c,m,px,py,pz)=>{const o=new THREE.Mesh(boxGeo(a,b,c,m),m);o.position.set(px,py,pz);return add(o)};
 bx(w,h+.3,d,wall,0,h/2-.15,0);
 const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rise);s.closePath();
 const gable=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});gable.translate(0,h,-d/2);add(new THREE.Mesh(gable,wall));
 const a=Math.atan2(rise,w/2),sl=Math.hypot(w/2,rise)+.35;
 for(const k of[-1,1]){const r=bx(sl,.14,d+.5,roof,k*(w/4+.175*Math.cos(a)+.08*Math.sin(a)),h+rise/2-.175*Math.sin(a)+.08*Math.cos(a),0);r.rotation.z=-k*a}
 // окна к улице (местная +x — на запад)
 for(const pz of[-2.8,0,2.8]){bx(.06,1.15,1.05,frame,w/2+.02,1.45,pz);bx(.08,.95,.85,glass,w/2+.03,1.45,pz)}
 const c=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y);foot.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[x+c*p*w/2+sn*q*d/2,z-sn*p*w/2+c*q*d/2]))}
