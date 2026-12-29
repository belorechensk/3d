// Въезд и стоянка у администрации
import {THREE} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {geoFrom,mkB} from '../core/draping.js';
import {VZ} from '../roads/street-plan.js';
import {foot} from '../buildings/common.js';
import {M} from '../landmarks/common.js';

{foot.push(VZ.poly);
 // сплошная полоса с боками и торцами: внутренняя грань по линии асфальта, out — в какую сторону от линии бордюр
 const B=mkB(),curb=(line,out,w=.18,top=.25)=>{const P=[line[0]];for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],m=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.7));for(let t=1;t<=m;t++)P.push([lerp(a[0],b[0],t/m),lerp(a[1],b[1],t/m)])}
  const nrm=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
  const E=P.map((p,i)=>{const n0=i?nrm(P[i-1],p):nrm(p,P[i+1]),n1=i<P.length-1?nrm(p,P[i+1]):n0,k=out*w/Math.max(.35,1+n0[0]*n1[0]+n0[1]*n1[1]),q=[p[0]+(n0[0]+n1[0])*k,p[1]+(n0[1]+n1[1])*k],[L,R]=out>0?[q,p]:[p,q];
   const v=(s,y)=>[s[0],H(s[0],s[1])+y,s[1]];return{lt:v(L,top),lb:v(L,-.06),rt:v(R,top),rb:v(R,-.06)}});
  const tr=(...v)=>{for(const p of v){B.p.push(...p);B.u.push((p[0]+p[2])/2,p[1])}};
  for(let i=0;i<E.length-1;i++){const a=E[i],b=E[i+1];tr(a.lt,b.lt,a.rt,a.rt,b.lt,b.rt);tr(a.lt,a.lb,b.lt,b.lt,a.lb,b.lb);tr(a.rt,b.rt,a.rb,a.rb,b.rt,b.rb)}
  const s=E[0],e=E[E.length-1];tr(s.lt,s.rt,s.lb,s.lb,s.rt,s.rb);tr(e.rt,e.lt,e.rb,e.rb,e.lt,e.lb)};
 // направление обхода: у линии площади асфальт справа по ходу на восток (+n), бордюр на −n; у парка и восточного края наоборот
 curb(VZ.sq,-1);curb(VZ.park,1);curb(VZ.east,-1);
 const cm=new THREE.Mesh(geoFrom(B.p,B.u),M('#b9b6ad',{roughness:.88}));cm.castShadow=cm.receiveShadow=true;scene.add(cm);
 // ворота в створе фасада: калитка 1,1 м у здания, дальше две створки; решётка из прутьев
 const A=[-63.8,-44.5],Z=[-61.3,-40.9],L=Math.hypot(Z[0]-A[0],Z[1]-A[1]),u=[(Z[0]-A[0])/L,(Z[1]-A[1])/L],ry=Math.atan2(-u[1],u[0]),y0=Math.max(H(...A),H(...Z))+.08,list=[];
 const bar=(s,y,w,hh,d=w)=>list.push([A[0]+u[0]*s,y0+y,A[1]+u[1]*s,w,hh,d]);
 for(const s of[0,1.18,L]){bar(s,1.2,.16,2.6);bar(s,2.54,.22,.08)}
 for(const[a,b]of[[.1,1.08],[1.28,(1.18+L)/2-.03],[(1.18+L)/2+.03,L-.1]]){for(const y of[.2,1.65,2.05])bar((a+b)/2,y,b-a,.06,.05);for(const s of[a,b])bar(s,1.14,.06,1.98,.05);const n=Math.round((b-a)/.13);for(let i=1;i<n;i++){const s=a+(b-a)*i/n;bar(s,1.16,.025,2.0);bar(s,2.2,.05,.07)}}
 bar(1.02,1.05,.09,.2,.1);
 const gm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M('#2a2d31',{metalness:.6,roughness:.45}),list.length),o=new THREE.Object3D();o.rotation.y=ry;
 list.forEach(([x,y,z,w,hh,d],i)=>{o.position.set(x,y,z);o.scale.set(w,hh,d);o.updateMatrix();gm.setMatrixAt(i,o.matrix)});gm.castShadow=true;gm.computeBoundingSphere();scene.add(gm);
  
 const cs=(globalThis.carSpots??=[]),row=(line,s0,n,side,used)=>{for(let k=0;k<n;k++){if(!used.includes(k))continue;let s=s0+k*2.65,i=0;while(i<line.length-2&&s>Math.hypot(line[i+1][0]-line[i][0],line[i+1][1]-line[i][1])){s-=Math.hypot(line[i+1][0]-line[i][0],line[i+1][1]-line[i][1]);i++}
   const a=line[i],b=line[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,nx=-dz*side,nz=dx*side;// n — внутрь стоянки
   cs.push([a[0]+dx*s+nx*2.6,a[1]+dz*s+nz*2.6,Math.atan2(-nx,-nz)])}};
 row([[-81.9,3.8],[-64,-8.2],[-48.5,-19.2]],2.6,9,-1,[0,1,3,5,8]);
 row([[-76.8,-36.7],[-66.2,-42.8]],2.4,3,1,[0,2]);
}
