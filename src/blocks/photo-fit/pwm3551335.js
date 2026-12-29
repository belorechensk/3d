// Крыша гостиницы по снимку wm-3551335 (11.09.2013, osadvol, CC BY-SA 3.0): кусты мачт с белыми
// панелями и тарелками над северным краем и правой частью. Само здание — blocks/hotel-belorechensk.js.
// Положения перенесены из калибровки кадра на плоскость чуть за парапетом; размеры оценочные.
import {THREE} from '../../core/loader.js';
import {ll,parse,inPoly} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {DB} from '../../data/db.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

{const P=parse(DB.trim().split('\n')[424].split('|')[1]),roof=Math.max(...P.map(p=>H(...p)))+9*3.2+3.44;
 const cam=ll(44.76551605,39.86744522),eye=H(...cam)+1.8,head=86.19*Math.PI/180,pit=2.62*Math.PI/180,F=512/Math.tan(17.28*Math.PI/360);
 // западный фасад и нормаль внутрь здания
 let front;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L>30&&(!front||a[0]+b[0]<front.a[0]+front.b[0]))front={a,b,L}}
 const{a,b,L}=front;let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(!inPoly((a[0]+b[0])/2+n[0],(a[1]+b[1])/2+n[1],P))n=[-n[0],-n[1]];
 const f=[Math.sin(head),-Math.cos(head)],r=[Math.cos(head),Math.sin(head)];
 const at=(px,py,inset)=>{const k=(px-416)/F,d=[f[0]+r[0]*k,f[1]+r[1]*k],t=((a[0]+n[0]*inset-cam[0])*n[0]+(a[1]+n[1]*inset-cam[1])*n[1])/(d[0]*n[0]+d[1]*n[1]);
  return[cam[0]+d[0]*t,eye+t*Math.tan(pit+Math.atan((512-py)/F)),cam[1]+d[1]*t]};
 const g=new THREE.Group(),metal=M('#6e726f',{metalness:.4,roughness:.7}),white=M('#e8e9e4',{roughness:.6});
 const add=(geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o};
 const face=Math.atan2(-n[0],-n[1]);
 // [x,верх y] пикселей кадра: мачты
 for(const[px,py,inset]of[[91,75,1.5],[98,88,1],[122,62,2],[152,24,3],[201,26,2.5],[227,70,1.5],[239,75,4],[293,45,3],[459,130,3],[481,100,2],[507,110,3.5],[566,135,1],[598,125,2],[628,108,1.5],[660,135,2.5],[682,150,1],[700,145,2]]){
  const[x,y,z]=at(px,py,inset),h=y-roof;if(h<.2)continue;add(new THREE.BoxGeometry(.08,h,.08),metal,x,roof+h/2,z);
  add(new THREE.BoxGeometry(.55,.05,.05),metal,x,y-.25,z,face)}
 // белые секторные панели и круглые тарелки
 for(const[px,py]of[[118,95],[135,85],[150,100],[215,95],[232,100],[556,150],[622,150],[690,165]]){const[x,y,z]=at(px,py,1.6);add(new THREE.BoxGeometry(.24,1.15,.14),white,x,y,z,face);add(new THREE.BoxGeometry(.06,y-roof,.06),metal,x,(y+roof)/2,z+.1)}
 for(const[px,py,R]of[[108,98,.62],[132,92,.4],[265,140,.35],[386,157,.55],[519,162,.45],[617,153,.55]]){const[x,y,z]=at(px,py,1.2),o=add(new THREE.CylinderGeometry(R,R,.12,14),white,x,y,z,face);o.rotation.order='YXZ';o.rotation.x=Math.PI/2;add(new THREE.BoxGeometry(.08,Math.max(.1,y-roof),.08),metal,x,(y+roof)/2,z)}
 const model=bake(g);model.name='hotel-roof-gear';model.traverse(o=>{if(o.isMesh)o.receiveShadow=true});LM.add(model)}
