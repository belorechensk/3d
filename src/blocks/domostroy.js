// Бывший «Домострой» (DB №21): вывески и покрытия вокруг. Стены и кровля — в buildings/houses.js.
import {THREE} from '../core/loader.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {LM,M} from '../landmarks/common.js';

{const D=[-111,325.7],C=[-125.5,304.2],A=[-100.3,318.5],B=[-114.8,296.9],g=Math.max(...[D,A,B,C].map(p=>H(p[0],p[1])));
 const SW={u:[-.559,-.829],n:[-.829,.559]},SE={u:[.83,-.558],n:[.558,.83]},at=(F,s,d)=>[D[0]+F.u[0]*s+F.n[0]*d,D[1]+F.u[1]*s+F.n[1]*d];
 const G=new THREE.Group();LM.add(G);
 const sign=(F,s,y,d,w,h,px,py,bg,parts,extra)=>{const t=canvasTex((c,W,Hh)=>{c.fillStyle=bg;c.fillRect(0,0,W,Hh);if(extra)extra(c,W,Hh);c.textAlign='center';c.textBaseline='middle';
   for(const[text,color,x,k,size]of parts){c.fillStyle=color;c.font=`800 ${Hh*size|0}px "Golos Text",sans-serif`;c.fillText(text,W*x,Hh*k,W*.95)}},px,py,true,false);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6}));const[x,z]=at(F,s,d);p.position.set(x,g+y,z);p.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(p)};
 const heart=(c,W,Hh)=>{for(const[col,dx,rot]of[['#d81f4f',-1,-.6],['#3f9b45',1,.6]]){c.fillStyle=col;c.beginPath();c.ellipse(W/2+dx*Hh*.11,Hh*.34,Hh*.15,Hh*.27,rot,0,7);c.fill()}};
 sign(SE,6.2,4.4,.14,3.6,1.6,384,170,'#f1efe8',[['МАГНИТ КОСМЕТИК','#9c0f4c',.5,.8,.25]],heart);
 sign(SE,11,2.1,.08,2.2,1.3,256,150,'#eceae6',[['МАГНИТ','#c21f5b',.5,.34,.3],['косметика','#c21f5b',.5,.7,.22]]);
 sign(SW,20.6,3.93,.19,3.6,.9,512,128,'#c02c86',[['косметика · бытовая','#fff',.5,.3,.36],['химия · товары','#fff',.5,.72,.36]]);
 sign(SW,13.6,3.45,2.33,4.2,.8,512,100,'#a5231f',[['ДОНЕР №1','#ffd84a',.5,.54,.74]]);
 sign(SW,13.6,.55,2.22,2.6,.42,320,52,'#a5231f',[['ДОНЕР №1','#ffd84a',.5,.54,.74]]);
 sign(SW,20,2.9,2.77,3.6,.4,512,60,'#21489a',[['Роспечать','#fff',.5,.54,.82]]);
 // стоянка вдоль Интернациональной, плитка у стен и у входа
 const flat=(Q,off,color)=>{const b=mkB();drapedPoly(Q,off,2,3,b);const m=M(color,{roughness:.95});m.side=THREE.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-2;const me=new THREE.Mesh(geoFrom(b.p,b.u),m);me.receiveShadow=true;G.add(me)};
 const rect=(F,s0,s1,d0,d1)=>[at(F,s0,d0),at(F,s1,d0),at(F,s1,d1),at(F,s0,d1)];
 flat(rect(SW,-1,27,3.2,11.5),.07,'#77736d');flat(rect(SW,-1,27,0,3.2),.09,'#aaa69e');flat(rect(SE,-1,12.9,0,5),.09,'#a39f98');
 // стелющиеся можжевельники на газоне перед входом
 const bush=new THREE.IcosahedronGeometry(1,0),leaf=M('#3d5a3a',{roughness:1});
 for(const[s,d,r]of[[4,8.5,1.1],[5.6,9.3,.9],[7.2,8.6,1.2],[8.6,9.6,.8],[5,10.3,.7]]){const[x,z]=at(SE,s,d),b=new THREE.Mesh(bush,leaf);b.position.set(x,H(x,z)+r*.22,z);b.scale.set(r,r*.45,r);b.rotation.y=s;b.castShadow=b.receiveShadow=true;G.add(b)}}
