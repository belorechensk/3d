// Подгонка по снимку Mapillary 1016142442251267 (11.03.2018): красный кирпичный двухэтажный дом слева вдали
// (контур DB 128) — парапет с зубцами и две трубы. Низ дома на снимке закрыт, окна расставлены условно ровным шагом.
import {THREE} from '../../core/loader.js';
import {brickwork,wallMat,pane,boxGeo} from '../mira-photo-materials.js';
import {DB} from '../../data/db.js';
import {parse} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {foot} from '../../buildings/common.js';
import {GM,M} from '../../landmarks/common.js';

const P=parse(DB.trim().split('\n')[128].split('|')[1]);
const root=new THREE.Group();root.name='photo-fit-1016142442251267';scene.add(root);
const brick=brickwork('mira128-red-brick','#a05d48'),dbrick=brickwork('mira128-parapet-brick','#784a3a'),white=M('#dddbd3',{roughness:.8}),roof=wallMat('mira128-flat-roof','#5d5f62'),
 glass=pane('mira128-existing-glass',2);
// оси контура: u — вдоль длинной стороны, v — поперёк
const c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),e0=len(P[0],P[1]),e1=len(P[1],P[2]);
const[a,b]=e0>e1?[P[0],P[1]]:[P[1],P[2]],w=Math.max(e0,e1),d=Math.min(e0,e1),h=6.4;
const g=new THREE.Group(),ys=P.map(p=>H(...p));g.position.set(c[0],Math.max(...ys),c[1]);g.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);root.add(g);
const box=(sx,sy,sz,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(sx,sy,sz,m),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)};
box(w,h+1,d,brick,0,(h-1)/2,0);box(w-.6,.2,d-.6,roof,0,h+.1,0);
for(const k of[-1,1]){// парапет с зубцами по всем четырём сторонам
 box(w+.2,.5,.3,brick,0,h+.25,k*(d/2-.1));box(.3,.5,d-.1,brick,k*(w/2-.1),h+.25,0);
 for(let x=-w/2+.4;x<w/2;x+=1.5)box(.6,.35,.34,dbrick,x,h+.67,k*(d/2-.1));
 for(let z=-d/2+1.4;z<d/2-1;z+=1.5)box(.34,.35,.6,dbrick,k*(w/2-.1),h+.67,z);
 box(.7,1.5,.7,dbrick,k*(w/2-.6),h+.9,0);// трубы у торцов
 box(w+.1,.14,.1,dbrick,0,3.3,k*(d/2+.02));
 for(const y of[1.8,4.7]){
  for(let x=-w/2+1.7;x<w/2-1;x+=2.8){box(1.15,1.55,.06,white,x,y,k*(d/2+.02));box(.95,1.35,.06,glass,x,y,k*(d/2+.05))}
  for(const z of[-d/4,d/4]){box(.06,1.55,1.15,white,k*(w/2+.02),y,z);box(.06,1.35,.95,glass,k*(w/2+.05),y,z)}}}
const F=P.map(p=>[...p]);F.top=g.position.y+h+.85;foot.push(F);
