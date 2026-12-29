// Подгонка по снимку Mapillary 457389182019936 (11.03.2018): дом с синей крышей и белый дом за забором (западная
// сторона Мира), красные кирпичные дома напротив (прежние объёмы убраны из mira-photo-2.js). Точность ±3 м.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {foot} from '../../buildings/common.js';
import {GM,M} from '../../landmarks/common.js';

{const root=new THREE.Group();root.name='photo-fit-457389182019936';scene.add(root);
 const AX=[[229.2,133],[275.8,218.9],[315.7,288.6],[355.4,360]];// ось Мира
 const frame=s=>{let i=0,a,b,L;for(;;i++){a=AX[i];b=AX[i+1];L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L||i===AX.length-2)break;s-=L}
  const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return{x:a[0]+dx*s,z:a[1]+dz*s,dx,dz}};
 const W=(s,u)=>{const f=frame(s);return[f.x-f.dz*u,f.z+f.dx*u]};
 const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
 const two=m=>{const c=m.clone();c.side=THREE.DoubleSide;return c};
 const white=mat('#deded8'),wall=mat('#d9dad5'),orange=mat('#b4683d'),brick=mat('#8f4a3b'),dark=mat('#25292c'),iron=mat('#2c2d2e',{metalness:.4,roughness:.6}),
  grey=mat('#8b8e90'),socle=mat('#77736c'),blue=mat('#1b7fe0',{roughness:.6,metalness:.05,emissive:'#0b3f7a'}),rgrey=mat('#353a3e',{roughness:.9,metalness:.05}),
  rdark=mat('#3d3a3a',{roughness:.65,metalness:.2}),glass=GM('#2c3b48','#ffcf8a',.2);
 glass.roughness=.15;glass.metalness=.45;
 let G=root;
 const add=m=>{m.castShadow=m.receiveShadow=true;G.add(m);return m};
 const box=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return add(b)};
 const rod=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),5),m);
  c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return add(c)};
 const quad=(p,m)=>{const g=new THREE.BufferGeometry(),v=[],u=[];for(let i=1;i<p.length-1;i++)for(const q of[p[0],p[i],p[i+1]]){v.push(...q);u.push(q[0]/3,(q[1]+q[2])/3)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return add(new THREE.Mesh(g,m))};
 // лицом к дороге: местная +z — к дороге; справа (u>0) местная +x — к перекрёстку с Гоголя, слева — от него
 const facing=(s,u,off=.15)=>{const f=frame(s),k=Math.sign(u),[x,z]=W(s,u);G=new THREE.Group();G.position.set(x,H(x,z)+off,z);G.rotation.y=Math.atan2(k*f.dz,-k*f.dx);root.add(G)};
 const house=(s,u,w,d,h,m)=>{facing(s,u);box(w,h+1.4,d,m,0,(h-1.4)/2,-d/2);const k=Math.sign(u),P=[W(s-w/2,u),W(s+w/2,u),W(s+w/2,u+k*d),W(s-w/2,u+k*d)];P.top=G.position.y+h;foot.push(P)};
 // окно на плоскости z
 const win=(x,y,w,h,z=0,fr=white)=>{box(w+.16,h+.16,.08,fr,x,y,z+.04);box(w,h,.06,glass,x,y,z+.07);box(.06,h,.05,fr,x,y,z+.1)};
 const hip=(w,d,h,rise,in_,m)=>{const x=w/2+.35,a=[-x,h,.35],b=[x,h,.35],c=[x,h,-d-.35],e=[-x,h,-d-.35],r0=[-x+in_,h+rise,-d/2],r1=[x-in_,h+rise,-d/2],k=two(m);
  quad([a,b,r1,r0],k);quad([b,c,r1],k);quad([c,e,r0,r1],k);quad([e,a,r0],k)};

 /* кирпичный дом с синей ломаной крышей: фронтон к дороге, длинный скат — в сторону перекрёстка, сзади вальма */
 {const w=9,L=12.6,h=4,top=7.6,back=4;house(207.5,27.5,w,L,h,orange);
  const k=two(blue),P=[[-w/2-.45,h-.1],[-w/2+1,6.4],[0,top],[w/2-1,6.4],[w/2+.45,h-.1]];// профиль фронтона (x,y)
  for(let i=0;i<4;i++){const[x0,y0]=P[i],[x1,y1]=P[i+1];
   const e0=y0>h?-L+back*(y0-h)/(top-h):-L-.4,e1=y1>h?-L+back*(y1-h)/(top-h):-L-.4;
   quad([[x0,y0,.45],[x1,y1,.45],[x1,y1,e1],[x0,y0,e0]],k);
   rod([x0,y0,.47],[x1,y1,.47],.11,blue)}// синяя кромка по фронтону
  quad([[-w/2-.45,h-.1,-L-.4],[w/2+.45,h-.1,-L-.4],[w/2-1,6.4,-L+back*2.4/3.6],[0,top,-L+back],[-w/2+1,6.4,-L+back*2.4/3.6]],k);
  quad([[-w/2,h,0],[w/2,h,0],[w/2-1,6.3,0],[0,top-.1,0],[-w/2+1,6.3,0]],two(orange));
  win(.6,5.2,.8,1.5,0);
  for(const x of[.3,2.8])win(x,2.3,1.1,1.4);
  // проём крыльца с белой рамой и перекрытием у дальнего края фасада
  box(2.4,2.9,.08,dark,-3,1.45,.05);box(2.7,.3,.9,white,-3,3.05,.4);for(const x of[-4.25,-1.75])box(.16,2.9,.16,white,x,1.45,.75);box(2.4,.08,.08,white,-3,2.05,.75);
  // боковая стена под длинным скатом
  for(const z of[-3.5,-8.5]){box(.08,1.36,1.36,white,w/2+.02,2.3,z);box(.08,1.2,1.2,glass,w/2+.06,2.3,z)}
  box(.14,.18,L+.8,blue,w/2+.45,h-.12,-L/2)}

 /* белый дом за забором: тёмно-серая крыша, крыльцо с кованым козырьком, средняя часть с аркой */
 {house(190,26.8,9,8,3.3,wall);hip(9,8,3.3,2.2,2.4,rgrey);box(9.8,.14,.14,white,0,3.25,.36);
  for(const x of[1.6,3.5])win(x,2.4,.9,1.2,0,dark);
  // арочная ниша с окном
  box(1.8,2.9,.14,white,-.5,1.45,.07);{const c=new THREE.Mesh(new THREE.CircleGeometry(.9,18,0,Math.PI),white);c.position.set(-.5,2.9,.145);add(c);
   const t=new THREE.Mesh(new THREE.TorusGeometry(.9,.07,6,18,Math.PI),grey);t.position.set(-.5,2.9,.16);add(t)}
  win(-.5,1.9,.9,1.2,.1,dark);
  // козырёк крыльца у дальнего края и кованый кронштейн
  box(2.6,.14,1.4,rgrey,-3.3,2.95,.7);box(1,2.3,.08,dark,-3.6,1.15,.05);
  for(const x of[-4.45,-2.15]){rod([x,0,1.3],[x,2.9,1.3],.04,iron);rod([x,2.1,1.3],[x,2.9,.1],.03,iron)}
  for(const[a,b]of[[[-4.45,2.1],[-3.3,2.9]],[[-2.15,2.1],[-3.3,2.9]],[[-4.45,2.45],[-2.15,2.45]]])rod([...a,1.32],[...b,1.32],.03,iron)}

 /* напротив: одноэтажный красный кирпичный дом с тёмной крышей и кондиционером */
 house(201,-20,16,9,2.9,brick);box(16.1,.5,.1,socle,0,.25,.04);
 for(const x of[-6,-3,0,3,6])win(x,1.65,1.1,1.3);hip(16,9,2.9,2,3,rdark);box(.85,.55,.3,white,-1.5,2.35,.2);
 // крыльцо с белыми перилами у тротуара
 facing(190,-13);for(let i=0;i<5;i++)box(1.8,.18*(5-i),.3,grey,0,.09*(5-i),.3*i);
 for(const x of[-.9,0,.9]){rod([x,1.85,-.1],[x,.95,1.5],.04,white);for(const[z,y]of[[0,.9],[1.4,.15]])box(.07,.95,.07,white,x,y+.45,z)}
 // дальше — кирпичный дом с острым щипцом в белой кромке
 house(219,-22,11,8,2.8,brick);for(const x of[-3.6,-1.4,.8])win(x,1.6,1,1.3);hip(11,8,2.8,1.8,2.2,rdark);
 quad([[2.2,2.8,.42],[5,2.8,.42],[3.6,4.9,.42]],two(brick));rod([2.1,2.8,.46],[3.6,4.95,.46],.09,white);rod([5.1,2.8,.46],[3.6,4.95,.46],.09,white);
 quad([[2.1,2.8,.45],[3.6,4.95,.45],[3.6,4.95,-3],[2.1,2.8,-3]],two(rdark));quad([[3.6,4.95,.45],[5.1,2.8,.45],[5.1,2.8,-3],[3.6,4.95,-3]],two(rdark));
 win(3.6,3.45,.5,.6,.42)}
