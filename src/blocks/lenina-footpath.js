// Дорожка от перехода через Ленина
import {THREE,lmsg} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {geoFrom,mkB} from '../core/draping.js';
import {paverTex} from '../roads/street-plan.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {M} from '../landmarks/common.js';

/* ================= trees ================= */
lmsg.textContent='Сажаю клёны…';
 
{const tkB=mkB(),O=[-255,2.47],u=[.845,-.534],n=[.534,.845],W=(s,d)=>[O[0]+u[0]*s+n[0]*d,O[1]+u[1]*s+n[1]*d];// s вдоль фасада, d от стены к Чапаева
 // четырёхугольник a→b (вдоль), a2/b2 — второй край; отступ от рельефа плавно от o0 к o1
 const quad=(a,b,b2,a2,o0,o1=o0)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),Wd=Math.hypot(a2[0]-a[0],a2[1]-a[1]),m=Math.max(1,Math.ceil(L/2)),k=Math.max(1,Math.ceil(Wd/2));
  const V=(i,j)=>{const t=i/m,v=j/k,x=lerp(lerp(a[0],b[0],t),lerp(a2[0],b2[0],t),v),z=lerp(lerp(a[1],b[1],t),lerp(a2[1],b2[1],t),v);return[x,H(x,z)+lerp(o0,o1,t),z]};
  for(let i=0;i<m;i++)for(let j=0;j<k;j++){const A=V(i,j),B=V(i+1,j),C=V(i+1,j+1),D=V(i,j+1);for(let tri of[[A,B,C],[A,C,D]]){const[p,q,r]=tri;if((q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])<0)tri=[p,r,q];for(const v of tri){tkB.p.push(...v);tkB.u.push((v[0]*.53+v[2]*.848)/1.2,(v[2]*.53-v[0]*.848)/1.2)}}}};
 const band=(a,b,w,o0,o1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),px=-(b[1]-a[1])/L*w/2,pz=(b[0]-a[0])/L*w/2;quad([a[0]+px,a[1]+pz],[b[0]+px,b[1]+pz],[b[0]-px,b[1]-pz],[a[0]-px,a[1]-pz],o0,o1)};
 quad(W(119.1,2.9),W(96,2.9),W(96,20),W(119.1,18.9),.208);// мощёная площадка перед «Продуктами»
 quad(W(121.4,6.4),W(123.7,6.4),W(123.7,10.6),W(121.4,10.6),.208);// выход с перехода к тротуару
 const along=(s0,s1,o0,o1)=>quad(W(s0,6),W(s1,6),W(s1,11.8),W(s0,11.8),o0,o1);
 along(96,90,.208,.13);along(90,0,.13);
 const p0=W(.6,8.9),e=[-310.6,53.5],m=[lerp(p0[0],e[0],.85),lerp(p0[1],e[1],.85)];
 band(p0,m,4,.128,.128);band(m,e,4,.128,.208);// до тротуара Интернациональной у перехода
 const w=[-321.4,60.5],w1=[-327,64.5],end=[-384,104.6];band(w,w1,3,.208,.13);band(w1,end,3,.13,.13);// за Интернациональной
 {const me=new THREE.Mesh(geoFrom(tkB.p,tkB.u),roadMat('#988a80',paverTex,1,.9,.6));me.receiveShadow=true;scene.add(me)}
 // мощение у входа поликлиники было занесено в foot как препятствие и перекрывало дорожку в режиме прогулки (полоса у крыльца остаётся)
 for(let i=foot.length-1;i>=0;i--)if(foot[i].every(p=>{const s=(p[0]-O[0])*u[0]+(p[1]-O[1])*u[1],d=(p[0]-O[0])*n[0]+(p[1]-O[1])*n[1];return s>29&&s<96&&d>4&&d<29}))foot.splice(i,1);
 // вазоны с туями вдоль дорожки у магазина
 const pots=[12,16,20,24,28].map(q=>W(128.3-q,7.2)),o=new THREE.Object3D();
 const ins=(geo,mat,dy,sx,sy,sz)=>{const im=new THREE.InstancedMesh(geo,mat,pots.length);pots.forEach(([x,z],i)=>{o.position.set(x,H(x,z)+dy,z);o.rotation.set(0,.56,0);o.scale.set(sx,sy,sz);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;scene.add(im)};
 ins(new THREE.BoxGeometry(1,1,1),M('#c4bfb2',{roughness:.9}),.45,.7,.5,.7);ins(new THREE.ConeGeometry(1,1,9),M('#315a30',{roughness:.95}),1.2,.33,1.05,.33);
 // деревья вдоль дорожки (из газона, без бордюров) — сажает flora
 for(const[k,s,d,h]of[['maple',8,15,10],['birch',21,16,9],['maple',34,17,10],['birch',45,15,9],['maple',57,18,10],['birch',68,15.5,9],['birch',-12,15,9],['maple',-30,15.5,10],['birch',-46,15,9]])(globalThis.floraSpots??=[]).push([k,...W(s,d),h])}
