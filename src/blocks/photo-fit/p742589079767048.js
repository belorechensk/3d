// Кадр Mapillary 742589079767048 (11.03.2018): восточная сторона Мира — трёхэтажное остеклённое здание и двухэтажный дом за ним.
// Камера для сверки: x=97, z=-147, высота 1,5 м, азимут 161,5° (компас 154°), горизонт y=388, фокус ≈760 px при ширине 1023.
// Размеры сняты с кадра на глаз, точность несколько метров.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {DB} from '../../data/db.js';
import {parse} from '../../core/geo.js';
import {foot} from '../../buildings/common.js';
import {M} from '../../landmarks/common.js';
import {facadePanel,wallMat,brickwork,pane,shopGlass,boxGeo} from '../mira-photo-materials.js';

const root=new THREE.Group();root.name='photo-fit-742589079767048';scene.add(root);
const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
const green=facadePanel('mira742-dark-green-panel','#40564f'),olive=wallMat('mira742-main-wall','#8f9a80'),beige=wallMat('mira742-beige-pier','#b9a983'),light=mat('#c9cec4'),dark=mat('#263034',{metalness:.6,roughness:.2}),
 glass=shopGlass('mira742-upper-reflections',2.1,2),lowerGlass=pane('mira742-lower-window',0,false),midGlass=shopGlass('mira742-middle-reflections',1.25,2.9),iron=mat('#3b3e3f',{metalness:.4,roughness:.55}),roofM=wallMat('mira742-muted-roof','#565d62');
const box=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const src=DB.trim().split('\n'),P=i=>parse(src[i].split('|')[1]);

/* --- остеклённое здание (контуры DB 225 и 228): x — вдоль фасада на юг, z — к дороге --- */
{const A=P(225),B=P(228),Q=[A[0],A[1],B[2],B[3]],p=Q[0],q=Q[3],L=Math.hypot(q[0]-p[0],q[1]-p[1]),cx=(p[0]+q[0])/2,cz=(p[1]+q[1])/2;
 const g=new THREE.Group();g.position.set(cx,Math.min(...Q.map(v=>H(...v))),cz);g.rotation.y=Math.atan2(-(q[1]-p[1]),q[0]-p[0]);root.add(g);
 const D=8,x0=-L/2,xm=x0+L*.4,right=L/2-xm,xc=(xm+L/2)/2;
 box(g,L,10.1,D,olive,0,4.9,-D/2);
 // первый этаж: бежевый, тёмные окна между столбами
 box(g,L+.1,3.4,.1,beige,0,1.7,.03);
 for(let x=x0+1.7;x<L/2-1;x+=2.6){box(g,1.8,2.4,.05,lowerGlass,x,1.35,.09);box(g,.35,3.4,.3,beige,x+1.3,1.7,.15)}
 box(g,L+.2,.35,.5,light,0,3.55,.15);
 // второй этаж: сплошное тёмное остекление с переплётом
 box(g,L-1,2.9,.08,midGlass,0,5.2,.05);
 for(let x=x0+.5;x<=L/2-.4;x+=1.25)box(g,.08,2.9,.1,iron,x,5.2,.1);box(g,L-1,.08,.1,iron,0,5.6,.11);
 // левая часть: глухой тёмно-зелёный верх
 box(g,L*.4,3.4,.3,green,x0+L*.2,8.5,.15);box(g,L*.4+.3,.3,D+.5,green,x0+L*.2,10.25,-D/2+.1);
 // правая часть: выгнутый светлый пояс, лента окон и наклонный козырёк с большим выносом
 const s=new THREE.Shape();s.moveTo(-right/2,0);s.quadraticCurveTo(0,2.4,right/2,0);s.closePath();
 const band=(m,y,h,k)=>{const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});geo.rotateX(Math.PI/2);const o=new THREE.Mesh(geo,m);o.scale.z=k;o.position.set(xc,y,0);o.castShadow=o.receiveShadow=true;
  // выпуклостью к дороге
  geo.scale(1,1,-1);m.side=THREE.DoubleSide;g.add(o)};
 band(light,7.05,.45,-1);
 box(g,right-.6,2,.1,glass,xc,8.1,.08);for(let x=xm+.3;x<L/2;x+=2.1)box(g,.1,2,.12,light,x,8.1,.12);
 const roof=box(g,right+1.4,.75,D+2.2,green,xc+.5,9.95,-D/2+1);roof.rotation.z=-.035;
 box(g,.9,10,.9,beige,L/2-.45,5,-.2);
 foot.push(Q);foot.at(-1).top=g.position.y+10.5}

/* --- двухэтажный бежевый дом с балконом за ним (DB 212) --- */
{const Q=P(212),cx=Q.reduce((s,v)=>s+v[0],0)/4,cz=Q.reduce((s,v)=>s+v[1],0)/4;
 let ex=Q[1][0]-Q[0][0],ez=Q[1][1]-Q[0][1],fx=Q[2][0]-Q[1][0],fz=Q[2][1]-Q[1][1],a=Math.hypot(ex,ez),b=Math.hypot(fx,fz),ry=Math.atan2(ex,ez);
 if(b>a){[a,b]=[b,a];ry=Math.atan2(fx,fz)}
 const g=new THREE.Group(),h=5.4;g.position.set(cx,Math.min(...Q.map(v=>H(...v))),cz);g.rotation.y=ry;root.add(g);
 box(g,b,h+.3,a,wallMat('mira212-plaster','#c3b69c'),0,h/2-.15,0);
 const s=new THREE.Shape();s.moveTo(-b/2-.4,0);s.lineTo(b/2+.4,0);s.lineTo(0,1.7);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:a+.6,bevelEnabled:false});geo.translate(0,0,-(a+.6)/2);
 const r=new THREE.Mesh(geo,roofM);r.position.y=h;r.castShadow=true;g.add(r);
 const brick=brickwork('mira212-brick-base','#94685a'),win=pane('mira212-window',1,false);
 // окна и балкон на стороне, обращённой на северо-запад (к камере)
 const front=(Math.cos(ry)*-.89+Math.sin(ry)*-.45)>0?1:-1;// нормаль торца ±z к северо-западу
 for(const sd of[-1,1]){const z=sd*(a/2+.02);box(g,b+.04,2.6,.05,brick,0,1.3,z);for(const x of[-b/4,b/4])for(const y of[1.4,4])box(g,1.1,1.3,.08,win,x,y,z+sd*.02);
  for(const x of[-1,1])for(const y of[1.7,4.1])box(g,.06,1.3,1.1,win,x*(b/2+.02),y,sd*a/4)}
 const z=front*(a/2+.55);box(g,b*.8,.16,1.1,light,0,2.75,z);box(g,b*.8,.07,.07,iron,0,3.75,z+front*.5);
 for(let x=-b*.4;x<=b*.4;x+=.35)box(g,.04,1,.04,iron,x,3.25,z+front*.5);
 foot.push(Q)}
