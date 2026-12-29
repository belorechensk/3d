// Фонари, пятна света, скамейки
import {THREE,lmsg} from '../core/loader.js';
import {H} from '../core/height.js';
import {NT,ntC,ntGround,ntK,scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom} from '../core/draping.js';
import {asfCurbGeo,asfCurbM} from '../roads/asphalt.js';
import {tileTex} from '../core/surfaces.js';
import {inDetail} from '../ground/terrain.js';
import {roadLines} from '../roads/roads.js';
import {NET,footM,roadMat} from '../roads/streets.js';
import {GM,curbB,glowM,nightHooks,pathB,pavB} from '../landmarks/common.js';
import {benches,globes} from '../landmarks/street-furniture.js';
import {onBuilding} from '../core/occupancy.js';
import {dm} from '../vegetation/maples.js';

/* ================= street lamps & light pools ================= */
lmsg.textContent='Зажигаю фонари…';
const lamps=[];roadLines.forEach(r=>{if(!(r.k==='t'||r.k==='S'||r.k==='r'))return;const P=r.P;let acc=r.k==='r'?20:0,side=1;const step=r.k==='r'?40:30;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];const len=Math.hypot(b[0]-a[0],b[1]-a[1]);const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len,nx=-uz,nz=ux;for(let s=(step-acc%step)%step;s<len;s+=step){side=-side;const d=r.w/2+(r.k==='r'?.8:1.4);const x=a[0]+ux*s+nx*d*side,z=a[1]+uz*s+nz*d*side;if(inDetail(x,z,-5)&&!onBuilding(x,z)&&!NET.onAsph(x,z,.3)&&!(globalThis.noLamp||[]).some(f=>f(x,z)))lamps.push([x,z,-nx*side,-nz*side,r.k==='r'?6.5:8.5])}acc+=len}});
const poleM=new THREE.MeshStandardMaterial({color:0x5a5f64,roughness:.6,metalness:.5});
const headM=new THREE.MeshStandardMaterial({color:0x333333,emissive:0xffd2a0,emissiveIntensity:0,roughness:.4});
const poles=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.11,1,6),poleM,lamps.length),arms=new THREE.InstancedMesh(new THREE.BoxGeometry(.08,.08,1),poleM,lamps.length),heads=new THREE.InstancedMesh(new THREE.BoxGeometry(.35,.16,.6),headM,lamps.length);
const poolTex=canvasTex((g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);for(let i=0;i<=10;i++){const t=i/10;r.addColorStop(t,`rgba(255,255,255,${((1-t*t)**2.4).toFixed(3)})`)}g.fillStyle=r;g.fillRect(0,0,w,h)},128,128,true,false);
const poolM=new THREE.MeshBasicMaterial({color:NT.pool,map:poolTex,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});ntGround(poolM,1);
const pg2=new THREE.PlaneGeometry(1,1);pg2.rotateX(-Math.PI/2);const pools=new THREE.InstancedMesh(pg2,poolM,lamps.length);
lamps.forEach((l,i)=>{const[x,z,dx,dz,ht]=l;const y=H(x,z);dm.rotation.set(0,0,0);dm.position.set(x,y+ht/2,z);dm.scale.set(1,ht,1);dm.updateMatrix();poles.setMatrixAt(i,dm.matrix);const ang=Math.atan2(dx,dz);dm.rotation.set(0,ang,0);dm.position.set(x+dx*.7,y+ht-.1,z+dz*.7);dm.scale.set(1,1,1.4);dm.updateMatrix();arms.setMatrixAt(i,dm.matrix);dm.position.set(x+dx*1.35,y+ht-.22,z+dz*1.35);dm.scale.set(1,1,1);dm.updateMatrix();heads.setMatrixAt(i,dm.matrix);dm.rotation.set(0,0,0);dm.position.set(x+dx*1.4,H(x+dx*1.4,z+dz*1.4)+.2,z+dz*1.4);dm.scale.set(21,1,21);dm.updateMatrix();pools.setMatrixAt(i,dm.matrix)});
poles.castShadow=arms.castShadow=true;scene.add(poles,arms,heads,pools);pools.renderOrder=2;

/* ---------- инстансы фонарей и скамеек, мощение ---------- */
{const pm=new THREE.MeshStandardMaterial({color:0x2d3136,metalness:.6,roughness:.45});const gm=GM('#f6f2e8',0xffe9c4,2.4);
 const n=globes.length;const P=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.1,1,6),pm,n),G=new THREE.InstancedMesh(new THREE.SphereGeometry(.26,14,10),gm,n);const o=new THREE.Object3D();
 globes.forEach(([x,z,h],i)=>{const y=H(x,z);o.position.set(x,y+h/2,z);o.scale.set(1,h,1);o.updateMatrix();P.setMatrixAt(i,o.matrix);o.position.set(x,y+h+.22,z);o.scale.set(1,1,1);o.updateMatrix();G.setMatrixAt(i,o.matrix)});
 P.castShadow=true;scene.add(P,G);
 const PS=[...globes,...(globalThis.poolSpots||[])];const pp=new THREE.InstancedMesh(pg2,poolM,PS.length);PS.forEach(([x,z,h],i)=>{o.position.set(x,H(x,z)+.22,z);o.scale.set(h*3.2,1,h*3.2);o.updateMatrix();pp.setMatrixAt(i,o.matrix);pp.setColorAt(i,ntC.setScalar(NT.globe))});pp.renderOrder=2;scene.add(pp);
 const bn=benches.length;const sM=new THREE.MeshStandardMaterial({color:0x8a5a36,roughness:.8}),rM=new THREE.MeshStandardMaterial({color:0xb3262a,roughness:.6});
 const mk=(geo,dy,dz)=>{const a=new THREE.InstancedMesh(geo,sM,bn),b=new THREE.InstancedMesh(geo,rM,bn);let ia=0,ib=0;benches.forEach(([x,z,ang,red])=>{o.position.set(x+Math.sin(ang)*dz,H(x,z)+dy,z+Math.cos(ang)*dz);o.rotation.set(0,ang,0);o.scale.set(1,1,1);o.updateMatrix();if(red)b.setMatrixAt(ib++,o.matrix);else a.setMatrixAt(ia++,o.matrix)});a.count=ia;b.count=ib;a.castShadow=b.castShadow=true;scene.add(a,b)};
 mk(new THREE.BoxGeometry(1.8,.08,.45),.45,0);mk(new THREE.BoxGeometry(1.8,.4,.06),.75,-.24);mk(new THREE.BoxGeometry(1.7,.45,.3),.22,0);
 const pv=new THREE.Mesh(geoFrom(pavB.p,pavB.u),roadMat('#c4b59b',tileTex,1,.9,.6));pv.receiveShadow=true;scene.add(pv);
 const ph=new THREE.Mesh(geoFrom(pathB.p,pathB.u),footM);ph.receiveShadow=true;scene.add(ph);
 if(curbB.p.length){const cb=new THREE.Mesh(asfCurbGeo(curbB),asfCurbM(2,0));cb.receiveShadow=true;scene.add(cb)}
 nightHooks.push((n)=>glowM.forEach(m=>m.emissiveIntensity=n*ntK(m.userData.k||4)));}

export {poolM,pg2,headM};
