// Ленина 145, OSM 265074385, DB 446. 2010: три острых фронтона
// с арочными проёмами, слева длинный боковой скат (Wikimedia 53426156, CC BY 3.0).
// Их сохранение и факт коричневой кровли/светлого фасада подтверждает снимок
// 23.03.2023; пиксели не используются. Название «Астери» подтверждено актом 2023.
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {parse,inPoly} from '../core/geo.js';
import {H} from '../core/height.js';
import {geoFrom} from '../core/draping.js';
import {LM,M} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

export function asteriHotel(P){
 const g=new THREE.Group(),ground=Math.max(...P.map(p=>H(...p))),low=Math.min(...P.map(p=>H(...p)))-.4;
 const eave=ground+6.3,frontPoint=[-350,-595];
 const edges=P.map((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(inPoly(m[0]+n[0]*.15,m[1]+n[1]*.15,P))n=n.map(v=>-v);
  const u=[n[1],-n[0]],at=(s,d)=>[m[0]+u[0]*s+n[0]*d,m[1]+u[1]*s+n[1]*d];return{a,b,L,m,n,u,at,ry:Math.atan2(n[0],n[1])}});
 const score=e=>e.n[0]*(frontPoint[0]-e.m[0])+e.n[1]*(frontPoint[1]-e.m[1]);
 const front=edges.filter(e=>e.L<20).sort((a,b)=>score(b)-score(a))[0],back=edges.filter(e=>e!==front&&e.L<20)[0];
 const wall=M('#e4e0d8',{roughness:.89,side:THREE.DoubleSide}),trim=M('#ece8e1',{roughness:.84,side:THREE.DoubleSide}),
  roof=M('#624a45',{roughness:.84,metalness:.12,side:THREE.DoubleSide}),edgeM=M('#8c7970',{roughness:.86}),
  glass=M('#4c5153',{roughness:.45,metalness:.15,side:THREE.DoubleSide}),sill=M('#b9b2a7',{roughness:.85}),
  plinth=M('#77736e',{roughness:.93}),frame=M('#ccc8bf',{roughness:.79});
 const box=(e,w,h,d,mat,s,y,o)=>{const p=e.at(s,o),b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(p[0],y,p[1]);b.rotation.y=e.ry;g.add(b);return b};
 const quad=(pts,mat)=>{const tri=pts.length===3?[0,1,2]:[0,1,2,0,2,3],p=tri.flatMap(i=>pts[i]);g.add(new THREE.Mesh(geoFrom(p,tri.flatMap(i=>[(pts[i][0]+pts[i][2])/4,pts[i][1]/4])),mat))};
 const v=(e,s,y,o=0)=>{const p=e.at(s,o);return[p[0],y,p[1]]};
 for(const e of edges){
  box(e,e.L+.025,eave-low,.25,wall,0,(eave+low)/2,-.105);
  box(e,e.L,.48,.26,plinth,0,ground+.2,.025);
  box(e,e.L,.13,.14,sill,0,eave-.12,.05);
  if(e===front)continue;
  const count=Math.max(2,Math.floor(e.L/4.4));
  // На снимке видно несколько круглых/прямоугольных боковых проёмов.
  // Задняя сторона и количество проёмов условны, без выдуманных вывесок.
  for(let i=0;i<count;i++){
   const s=-e.L/2+e.L*(i+.5)/count;
   box(e,1.3,1.55,.1,frame,s,ground+1.8,.04);box(e,1.12,1.36,.1,glass,s,ground+1.8,.1);
   if(score(e)>0&&i<Math.ceil(count/2)){
    const p=e.at(s,.08),o=new THREE.Mesh(new THREE.CircleGeometry(.47,20),glass);o.position.set(p[0],ground+4.72,p[1]);o.rotation.y=e.ry;g.add(o);
   }else{box(e,1.24,1.36,.08,frame,s,ground+4.75,.04);box(e,1.06,1.18,.1,glass,s,ground+4.75,.1)}
  }
 }
 const W=front.L,backS=back.u[0]*front.u[0]+back.u[1]*front.u[1]>0?1:-1;
 const backAt=(s,y,o=0)=>v(back,s*backS*back.L/W,y,o);
 const heights=[3.0,4.15,2.9],bay=W/3;
 const band=(e,s0,y0,s1,y1,w,mat)=>{const L=Math.hypot(s1-s0,y1-y0);const k=box(e,L,w,.18,mat,(s0+s1)/2,(y0+y1)/2,.11);k.rotation.order='YXZ';k.rotation.z=Math.atan2(y1-y0,s1-s0)};
 // Три параллельных острых фронтона по короткому торцу к площади, средний выше.
 // Положение невидимых коньков в глубине оценочное.
 for(let i=0;i<3;i++){
  const l=-W/2+i*bay,r=l+bay,c=(l+r)/2,peak=eave+heights[i];
  quad([v(front,l,eave,.03),v(front,r,eave,.03),v(front,c,peak,.03)],wall);
  quad([backAt(r,eave),backAt(l,eave),backAt(c,peak)],wall);
  quad([v(front,l,eave,.10),v(front,c,peak,.10),backAt(c,peak,.10),backAt(l,eave,.10)],roof);
  quad([v(front,c,peak,.10),v(front,r,eave,.10),backAt(r,eave,.10),backAt(c,peak,.10)],roof);
  band(front,l,eave,c,peak,.16,edgeM);band(front,c,peak,r,eave,.16,edgeM);
  // Высокий арочный проём: собственная геометрия и процедурная рамка, не текстура фото.
  const width=Math.min(1.85,bay*.57),radius=width/2,base=ground+1.8,spring=eave-.7;
  const pts=[[-radius,base],[radius,base],[radius,spring]];
  for(let k=1;k<=24;k++){const a=k*Math.PI/24;pts.push([radius*Math.cos(a),spring+radius*Math.sin(a)])}
  const shape=new THREE.Shape();pts.forEach((p,i)=>i?shape.lineTo(...p):shape.moveTo(...p));shape.closePath();
  const p=front.at(c,.08),mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),glass);mesh.position.set(p[0],0,p[1]);mesh.rotation.y=front.ry;g.add(mesh);
  for(const d of[-radius-.1,radius+.1])box(front,.16,spring-base,.15,trim,c+d,(spring+base)/2,.13);
  for(let k=0;k<24;k++){const a=k*Math.PI/24,b=(k+1)*Math.PI/24,rad=radius+.1;band(front,c+rad*Math.cos(a),spring+rad*Math.sin(a),c+rad*Math.cos(b),spring+rad*Math.sin(b),.14,trim)}
  box(front,width+.25,.13,.22,sill,c,base,.14);box(front,.06,spring-base+radius,.08,frame,c,(spring+base+radius)/2,.15);
  box(front,width,.08,.08,frame,c,base+1.35,.15);
 }
 const model=bake(g);model.name='asteri-lenina-145';model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});LM.add(model);return model;
}
asteriHotel(parse(DB.trim().split('\n')[446].split('|')[1]));
