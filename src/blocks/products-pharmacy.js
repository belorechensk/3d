// Павильон «Продукты» и аптека у памятника
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {inPolyL,parse} from '../core/geo.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {area2} from '../ground/areas.js';
import {GM,LM,M,glowM} from '../landmarks/common.js';

 
{const p1P=parse(DB.trim().split('\n')[125].split('|')[1]);if(area2(p1P)<0)p1P.reverse();
 const p1ys=p1P.map(p=>H(p[0],p[1])),p1g0=Math.min(...p1ys),p1g=Math.max(...p1ys),HT=4.5,Y=p1g+HT;
 const G=new THREE.Group();LM.add(G);const bins=new Map(),o=new THREE.Object3D(),box=new THREE.BoxGeometry(1,1,1);
 const white=M('#e9e9e6',{roughness:.6}),black=M('#1b1c1f',{roughness:.45,metalness:.2}),dark=M('#34363a',{roughness:.6}),frame=M('#55585d',{metalness:.6,roughness:.4}),plin=M('#8b8781',{roughness:.9}),roof=M('#5d5f62',{roughness:.9});
 const glass=GM('#27313b',0xffd9a0,.35);glass.metalness=.6;glass.roughness=.1;
 const edges=p1P.map((a,i)=>{let b=p1P[(i+1)%p1P.length];const len=Math.hypot(b[0]-a[0],b[1]-a[1]);let dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;if(inPolyL((a[0]+b[0])/2-dz*.3,(a[1]+b[1])/2+dx*.3,p1P)){a=b;dx=-dx;dz=-dz}return{a,len,dx,dz,nx:-dz,nz:dx,ang:Math.atan2(-dz,dx)}});
 const at=(E,s,off)=>[E.a[0]+E.dx*s+E.nx*off,E.a[1]+E.dz*s+E.nz*off];
 const B=(E,m,s,y,off,w,h,d)=>{const[x,z]=at(E,s,off);o.position.set(x,y,z);o.rotation.set(0,E.ang,0);o.scale.set(w,h,d);o.updateMatrix();let l=bins.get(m);if(!l)bins.set(m,l=[]);l.push(o.matrix.clone())};
 // вывеска: ночью светится умеренно; текстура одна на map, свечение — только цветом вывески
 const sign=(E,s,y,off,w,h,px,py,draw)=>{const t=canvasTex(draw,px,py,true,false);const m=new THREE.MeshStandardMaterial({map:t,roughness:.5,emissive:0xffffff,emissiveMap:t.clone(),emissiveIntensity:0});m.userData.k=.3;glowM.push(m);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);const[x,z]=at(E,s,off);p.position.set(x,y,z);p.rotation.y=E.ang;G.add(p)};
 for(const e of edges){const l=e.len,n=Math.max(2,Math.round(l/3)),w=l/n;
  B(e,dark,l/2,(p1g0-.3+Y)/2,-.12,l,Y-p1g0+.3,.2);B(e,plin,l/2,(p1g0-.3+p1g+.3)/2,.02,l+.08,p1g+.3-p1g0+.3,.1);
  for(let i=0;i<n;i++){const s=(i+.5)*w;B(e,glass,s,p1g+1.78,.01,w-.62,2.95,.06);
   for(const k of[-.5,0,.5])B(e,frame,s+k*(w-.66),p1g+1.78,.06,.06,2.95,.05);B(e,frame,s,p1g+2.5,.06,w-.62,.06,.05);
   B(e,i%2?black:white,s,p1g+4.05,.06,w-.05,.85,.14)} // верх: чередуются белые и тёмные панели
  for(let i=0;i<=n;i++){const s=Math.min(l-.17,Math.max(.17,i*w));B(e,white,s,p1g+1.8,.1,.34,3.2,.14);for(const k of[-.27,.27])if(s+k>0&&s+k<l)B(e,black,s+k,p1g+1.8,.08,.18,3.2,.1)}
  B(e,white,l/2,p1g+3.46,.12,l+.2,.14,.2);B(e,black,l/2,Y+.08,.04,l+.3,.2,.34)}
 {const F=mkB();drapedPoly(p1P,0,3,2,F);for(let i=1;i<F.p.length;i+=3)F.p[i]=Y;const me=new THREE.Mesh(geoFrom(F.p,F.u),roof);me.material.side=THREE.DoubleSide;G.add(me)}
 bins.forEach((L,m)=>{const im=new THREE.InstancedMesh(box,m,L.length);L.forEach((mt,i)=>im.setMatrixAt(i,mt));im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();G.add(im)});
 // p1W — сторона к памятнику, p1F — торец к ул. Ленина; s считается от уличного конца
 const mid=e=>at(e,e.len/2,0),tk=[-.845,.53];const sq=p=>(p[0]+142)*tk[0]+(p[1]+59)*tk[1],sr=p=>(p[0]+142)*-.53+(p[1]+59)*-.845;
 const p1W=edges.filter(e=>e.len>20).sort((a,b)=>sr(mid(b))-sr(mid(a)))[0],p1F=edges.filter(e=>e.len<10).sort((a,b)=>sq(mid(a))-sq(mid(b)))[0];
 const fromRoad=(E,d)=>sq(at(E,0,0))<sq(at(E,E.len,0))?d:E.len-d,nearW=(E,d)=>sr(at(E,0,0))>sr(at(E,E.len,0))?d:E.len-d;
 // красная вертикальная вывеска «ПРОДУКТЫ» на торце
 sign(p1F,nearW(p1F,1.15),p1g+2.05,.22,.62,3.2,96,512,(c,w,h)=>{c.fillStyle='#c01f1c';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='800 52px "Golos Text",sans-serif';c.textAlign='center';c.textBaseline='middle';[...'ПРОДУКТЫ'].forEach((ch,i)=>c.fillText(ch,w/2,38+i*62))});
 sign(p1W,fromRoad(p1W,4.6),p1g+3.95,.16,3.4,.66,512,100,(c,w,h)=>{c.fillStyle='#14803f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='800 72px "Golos Text",sans-serif';c.textBaseline='middle';c.fillText('АПТЕКА',26,h/2+3);c.fillRect(w-88,h/2-9,54,18);c.fillRect(w-70,h/2-27,18,54)});
 sign(p1W,fromRoad(p1W,11.6),p1g+3.95,.16,3.6,.66,512,96,(c,w,h)=>{c.fillStyle='#232024';c.fillRect(0,0,w,h);c.strokeStyle='#e3c98e';c.lineWidth=5;c.beginPath();c.moveTo(30,64);c.bezierCurveTo(90,0,120,100,180,48);c.bezierCurveTo(230,6,270,90,350,46);c.stroke();for(let i=0;i<9;i++){c.fillStyle=i%2?'#e8679a':'#f49ab8';c.beginPath();c.ellipse(430+Math.cos(i*2.4)*i*2.6,48+Math.sin(i*2.4)*i*2.6,17,12,i,0,7);c.fill()}});
 sign(p1W,fromRoad(p1W,26),p1g+2.9,.16,1.8,.7,256,100,(c,w,h)=>{c.fillStyle='#1f4f9c';c.fillRect(0,0,w,h);c.fillStyle='#e8eef8';for(let i=0;i<3;i++)c.fillRect(24,18+i*26,w-48-i*40,12)});
 // белый козырёк-маркиза за вывеской с розой
 {const s=fromRoad(p1W,16.5),[x,z]=at(p1W,s,.5);const m=new THREE.Mesh(new THREE.BoxGeometry(3.6,.07,1.05),white);m.position.set(x,p1g+2.95,z);m.rotation.order='YXZ';m.rotation.set(.28,p1W.ang,0);m.castShadow=true;G.add(m);
  const[x2,z2]=at(p1W,s,1.0);const v=new THREE.Mesh(new THREE.BoxGeometry(3.6,.24,.03),white);v.position.set(x2,p1g+2.68,z2);v.rotation.y=p1W.ang;G.add(v)}
}
