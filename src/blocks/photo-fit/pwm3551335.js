// Крыша гостиницы по снимку wm-3551335 (11.09.2013, osadvol, CC BY-SA 3.0): кусты мачт с белыми
// панелями и тарелками над северным краем и правой частью. Само здание — blocks/hotel-belorechensk.js.
// Положения оценены по исправленному восточному ракурсу 30.12; лучи ограничены контуром кровли.
import {THREE} from '../../core/loader.js';
import {ll,parse,inPoly} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {DB} from '../../data/db.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

{const P=parse(DB.trim().split('\n')[424].split('|')[1]),roof=Math.max(...P.map(p=>H(...p)))+9*3.2+3.44;
 const cam=ll(44.76574433,39.87282881),eye=H(...cam)+1.7,head=267.50*Math.PI/180,pit=2.58*Math.PI/180,F=512/Math.tan(17.28*Math.PI/360);
 // Лучи к восточному фасаду и южному торцу: мачты только внутри кровли.
 const f=[Math.sin(head),-Math.cos(head)],r=[Math.cos(head),Math.sin(head)];
 const at=(px,py,inset)=>{const k=(px-416)/F,d=[f[0]+r[0]*k,f[1]+r[1]*k],ts=[];
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],e=[b[0]-a[0],b[1]-a[1]],q=[a[0]-cam[0],a[1]-cam[1]],den=d[0]*e[1]-d[1]*e[0];if(Math.abs(den)<1e-8)continue;const t=(q[0]*e[1]-q[1]*e[0])/den,s=(q[0]*d[1]-q[1]*d[0])/den;if(t>0&&s>=0&&s<=1)ts.push(t)}
  ts.sort((a,b)=>a-b);if(ts.length<2)return null;const t=ts[0]+Math.min(inset/Math.hypot(...d),(ts.at(-1)-ts[0])*.4);
  const x=cam[0]+d[0]*t,z=cam[1]+d[1]*t,y=eye+t*Math.tan(pit+Math.atan((512-py)/F));return inPoly(x,z,P)?[x,y,z]:null};
 const g=new THREE.Group(),metal=M('#6e726f',{metalness:.4,roughness:.7}),white=M('#e8e9e4',{roughness:.6});
 const add=(geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o};
 const face=Math.atan2(-f[0],-f[1]);
 // [x,верх y] пикселей кадра: мачты
 for(const[px,py,inset]of[[91,75,1.5],[98,88,1],[122,62,2],[152,24,3],[201,26,2.5],[227,70,1.5],[239,75,4],[293,45,3],[459,130,3],[481,100,2],[507,110,3.5],[566,135,1],[598,125,2],[628,108,1.5],[660,135,2.5],[682,150,1],[700,145,2]]){
  const p=at(px,py,inset);if(!p)continue;const[x,y,z]=p,h=y-roof;if(h<.2)continue;add(new THREE.BoxGeometry(.08,h,.08),metal,x,roof+h/2,z);
  add(new THREE.BoxGeometry(.55,.05,.05),metal,x,y-.25,z,face)}
 // белые секторные панели и круглые тарелки
 for(const[px,py]of[[118,95],[135,85],[150,100],[215,95],[232,100],[556,150],[622,150],[690,165]]){const p=at(px,py,1.6);if(!p||p[1]<roof+.1)continue;const[x,y,z]=p;add(new THREE.BoxGeometry(.24,1.15,.14),white,x,y,z,face);add(new THREE.BoxGeometry(.06,y-roof,.06),metal,x,(y+roof)/2,z+.1)}
 for(const[px,py,R]of[[108,98,.62],[132,92,.4],[265,140,.35],[386,157,.55],[519,162,.45],[617,153,.55]]){const p=at(px,py,1.2);if(!p||p[1]<roof+.1)continue;const[x,y,z]=p,o=add(new THREE.CylinderGeometry(R,R,.12,14),white,x,y,z,face);o.rotation.order='YXZ';o.rotation.x=Math.PI/2;add(new THREE.BoxGeometry(.08,Math.max(.1,y-roof),.08),metal,x,(y+roof)/2,z)}
 const model=bake(g);model.name='hotel-roof-gear';model.traverse(o=>{if(o.isMesh)o.receiveShadow=true});LM.add(model)}
