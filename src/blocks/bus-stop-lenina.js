// Остановка на Ленина перед домом 50
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {tileTex} from '../core/surfaces.js';
import {roadMat} from '../roads/streets.js';
import {LM,M} from '../landmarks/common.js';

 
{const C=[220.9,440.2],d=[.574,.819],n=[-.819,.574];const W=(u,o)=>[C[0]+d[0]*u+n[0]*o,C[1]+d[1]*u+n[1]*o];const ry=Math.atan2(n[0],n[1]),y=H(...C)+.2;
 const g=new THREE.Group();g.position.set(C[0],y,C[1]);g.rotation.y=ry;const add=(geo,m,x,yy,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,yy,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const post=M('#8b9097',{metalness:.6,roughness:.4}),dk=M('#3a3e44',{roughness:.6}),gl=M('#a9c2cc',{roughness:.15,metalness:.3,transparent:true,opacity:.45}),wood=M('#9a6a3c',{roughness:.8});
 for(const x of[-2.1,2.1]){add(new THREE.CylinderGeometry(.19,.19,3.4,14),post,x,1.65,.35);add(new THREE.BoxGeometry(.12,2.5,.12),post,x*.86,1.2,-1)}
 add(new THREE.BoxGeometry(4.3,.22,.18),post,0,2.55,.35);add(new THREE.BoxGeometry(4,.1,1.6),post,0,2.5,-.33);
 add(new THREE.BoxGeometry(3.6,1.8,.04),gl,0,1.25,-1.02);for(let i=0;i<=4;i++)add(new THREE.BoxGeometry(.06,1.9,.07),dk,-1.8+i*.9,1.25,-1);for(const yy of[.32,1.5,2.18])add(new THREE.BoxGeometry(3.66,.06,.07),dk,0,yy,-1);
 add(new THREE.BoxGeometry(3,.07,.36),wood,0,.45,-.72);for(const x of[-1.3,1.3])add(new THREE.BoxGeometry(.07,.42,.3),dk,x,.21,-.72);
 // знак остановки
 add(new THREE.CylinderGeometry(.035,.035,3,8),post,-3.1,1.45,.9);
 {const t=canvasTex((q,w,h)=>{q.fillStyle='#1d5fbf';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.fillRect(14,24,w-28,h-48);q.fillStyle='#111';q.fillRect(30,52,w-60,50);q.fillRect(36,100,16,16);q.fillRect(w-52,100,16,16);q.fillStyle='#fff';q.fillRect(38,60,w-76,18)},128,160,true,false);
  add(new THREE.PlaneGeometry(.6,.75),M('#ffffff',{map:t,side:THREE.DoubleSide,roughness:.5}),-3.1,2.65,.95).rotation.y=Math.PI/2}
 LM.add(g);
 // посадочная площадка: мощение от тротуара до бордюра поверх газона
 {const P=[W(-4,2.8),W(4,2.8),W(4,5.5),W(-4,5.5)],B=mkB();drapedPoly(P,.2,2,2,B);const o=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#8f8d88',tileTex,1,.93,.6));o.receiveShadow=true;scene.add(o)}
 // жёлтая разметка 1.17 у бордюра
 {const yl=M('#d9ab1c',{roughness:.8}),P=[];for(let i=0;i<=10;i++)P.push(W(-12+i*2.4,i%2?7.3:6.1));for(let i=0;i<10;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;const o=new THREE.Mesh(new THREE.BoxGeometry(L,.012,.13),yl);o.position.set(x,H(x,z)+.11,z);o.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);o.receiveShadow=true;LM.add(o)}}}
