// Аттракционы: колесо, цепная и детская карусели
import {THREE} from '../core/loader.js';
import {GM,M,hooks,parkOn,stripeTex} from '../landmarks/common.js';

/* --- колесо обозрения --- */
function ferris(R,hub,nG,s,gCols){const g=new THREE.Group();const w=Math.max(.9,R*.13);
 const legM=M('#d3d6da',{metalness:.55,roughness:.35});
 for(const sd of[-1,1])for(const lx of[-1,1]){const dx=R*.55,L=Math.hypot(dx,hub);const leg=new THREE.Mesh(new THREE.CylinderGeometry(.13*s,.26*s,L,6),legM);leg.position.set(lx*dx/2,hub/2,sd*w*1.25);leg.rotation.z=lx*Math.atan2(dx,hub);g.add(leg)}
 const axle=new THREE.Mesh(new THREE.CylinderGeometry(.32*s,.32*s,w*2.8,10),legM);axle.rotation.x=Math.PI/2;axle.position.y=hub;g.add(axle);
 const wheel=new THREE.Group();wheel.position.y=hub;g.add(wheel);
 const rimM=M('#eef0f2',{metalness:.5,roughness:.3});
 for(const sd of[-1,1]){const z=sd*w*.6;for(const rr of[R,R*.5]){const t=new THREE.Mesh(new THREE.TorusGeometry(rr,(rr===R?.15:.09)*s,6,rr===R?96:48),rimM);t.position.z=z;wheel.add(t)}
  for(let i=0;i<nG;i++){const a=i/nG*6.2832;const sp=new THREE.Mesh(new THREE.CylinderGeometry(.05*s,.05*s,R,4),rimM);sp.position.set(Math.cos(a)*R/2,Math.sin(a)*R/2,z);sp.rotation.z=a-Math.PI/2;wheel.add(sp)}}
 const bulbM=GM('#fff6e0',0xffe2a8,3);const nb=nG*4;const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.13*s,6,4),bulbM,nb*2);const o=new THREE.Object3D();
 for(let i=0;i<nb;i++){const a=i/nb*6.2832;for(const sd of[0,1]){o.position.set(Math.cos(a)*(R+.12*s),Math.sin(a)*(R+.12*s),(sd?1:-1)*w*.6);o.updateMatrix();bulbs.setMatrixAt(i*2+sd,o.matrix)}}wheel.add(bulbs);
 const gonds=[];for(let i=0;i<nG;i++){const a=i/nG*6.2832;const piv=new THREE.Group();piv.position.set(Math.cos(a)*R,Math.sin(a)*R,0);const cab=new THREE.Group();
  const cm=M(gCols[i%gCols.length],{roughness:.45});const body=new THREE.Mesh(new THREE.CylinderGeometry(.78*s,.62*s,1.25*s,10),cm);body.position.y=-1.35*s;cab.add(body);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(.92*s,.55*s,10),cm);roof.position.y=-.5*s;cab.add(roof);const rod=new THREE.Mesh(new THREE.CylinderGeometry(.04*s,.04*s,.5*s,4),rimM);rod.position.y=-.2*s;cab.add(rod);
  piv.add(cab);wheel.add(piv);gonds.push(piv)}
 let spd=0;hooks.push(dt=>{spd+=((parkOn?.035:0)-spd)*Math.min(1,dt*.5);wheel.rotation.z+=spd*dt*(R>8?1:2.2);for(const p of gonds)p.rotation.z=-wheel.rotation.z});
 return g}
/* --- «ромашка» (цепочная карусель) --- */
function chainSwing(){const g=new THREE.Group();
 const base=new THREE.Mesh(new THREE.CylinderGeometry(3,3.5,.45,28),M('#7d8a96'));base.position.y=.22;g.add(base);
 const mast=new THREE.Mesh(new THREE.CylinderGeometry(.42,.62,8.6,14),M('#e9e4d6',{metalness:.3}));mast.position.y=4.3;g.add(mast);
 const top=new THREE.Group();top.position.y=8.6;g.add(top);
 const can=new THREE.Mesh(new THREE.ConeGeometry(4.7,1.9,24,1,true),M('#ffffff',{map:stripeTex(['#d8312b','#f3c93a'],16),side:THREE.DoubleSide,roughness:.5}));can.position.y=.95;top.add(can);
 const fin=new THREE.Mesh(new THREE.SphereGeometry(.45,10,8),M('#f3c93a',{metalness:.4}));fin.position.y=2.05;top.add(fin);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(4.4,.09,6,48),M('#c9cdd2',{metalness:.5}));ring.rotation.x=Math.PI/2;top.add(ring);
 const lamp=GM('#fff3d6',0xffd890,2.5);const lr=new THREE.Mesh(new THREE.TorusGeometry(4.72,.07,5,64),lamp);lr.rotation.x=Math.PI/2;lr.position.y=.02;top.add(lr);
 const chainM=M('#9aa0a6',{metalness:.7,roughness:.3}),seatM=[M('#2f6fbf'),M('#d8312b'),M('#f3c93a'),M('#3f9a55')];const piv=[];
 for(let i=0;i<16;i++){const a=i/16*6.2832;const p=new THREE.Group();p.position.set(Math.cos(a)*4.2,-.05,Math.sin(a)*4.2);p.rotation.y=-a;const arm=new THREE.Group();p.add(arm);
  for(const dz of[-.22,.22]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,4.6,3),chainM);c.position.set(0,-2.3,dz);arm.add(c)}
  const seat=new THREE.Mesh(new THREE.BoxGeometry(.55,.12,.6),seatM[i%4]);seat.position.y=-4.6;arm.add(seat);const back=new THREE.Mesh(new THREE.BoxGeometry(.06,.55,.6),seatM[i%4]);back.position.set(-.26,-4.35,0);arm.add(back);
  top.add(p);piv.push(arm)}
 let spd=0;hooks.push(dt=>{spd+=((parkOn?1.25:0)-spd)*Math.min(1,dt*.35);top.rotation.y+=spd*dt;const phi=Math.min(.75,spd*.55);for(const a of piv)a.rotation.z=phi});
 return g}
/* --- маленькая карусель --- */
function carousel(r,roofC){const g=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.35,24),M('#c9c2b2'));base.position.y=.18;g.add(base);
 const rot=new THREE.Group();g.add(rot);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,2.7,8),M('#e8d9a8',{metalness:.5}));pole.position.y=1.5;rot.add(pole);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(r+.25,1.3,16),M('#ffffff',{map:stripeTex([roofC,'#f4efe2'],12),roughness:.5}));roof.position.y=3.45;rot.add(roof);
 const cols=['#f3c93a','#2f6fbf','#d8312b','#3f9a55','#ffffff','#e0628f'];for(let i=0;i<6;i++){const a=i/6*6.2832;const x=Math.cos(a)*r*.7,z=Math.sin(a)*r*.7;const p=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.4,4),M('#e8d9a8',{metalness:.6}));p.position.set(x,1.55,z);rot.add(p);
  const s=new THREE.Mesh(new THREE.BoxGeometry(.4,.5,.85),M(cols[i]));s.position.set(x,1,z);s.rotation.y=-a;rot.add(s)}
 hooks.push(dt=>{if(parkOn)rot.rotation.y+=dt*.8});return g}

export {ferris,chainSwing,carousel};
