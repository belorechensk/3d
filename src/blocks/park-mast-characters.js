// Мачта связи и мультгерои в горпарке
import {THREE} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {tileTex} from '../core/surfaces.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,blockFoot,place} from '../landmarks/common.js';
import {bake} from '../park/figures.js';
import '../ui/labels.js'; // сначала дождаться (там await)

 
{const p4m=new Map(),p4M=(c,o={})=>{let m=p4m.get(c);if(!m)p4m.set(c,m=M(c,Object.assign({roughness:.55},o)));return m};
 const mesh=(g,geo,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{const me=new THREE.Mesh(geo,p4M(c));me.position.set(x,y,z);me.scale.set(sx,sy,sz);me.rotation.set(rx,ry,rz);g.add(me);return me};
 const sph=new THREE.SphereGeometry(1,12,9),bx=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(1,1,1,9),cone=new THREE.ConeGeometry(1,1,10),frus=new THREE.CylinderGeometry(.6,1,1,12);
 const ball=(g,c,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>mesh(g,sph,c,x,y,z,sx,sy,sz,rx,ry,rz),box=(g,c,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>mesh(g,bx,c,x,y,z,w,h,d,rx,ry,rz);
 const rod=(g,c,a,b,r)=>{const A=new THREE.Vector3(...a),D=new THREE.Vector3(...b).sub(A),L=D.length();const me=mesh(g,cyl,c,0,0,0,r,L,r);me.position.copy(A).addScaledVector(D,.5);me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize())};
 const eyes=(g,cx,y,z,dx,r=.05)=>{for(const e of[cx-dx,cx+dx]){ball(g,'#f4f4ef',e,y,z,r);ball(g,'#17120f',e,y,z+r*.8,r*.5)}};

 /* ---- мачта связи: решётчатая, красно-белые пояса, тарелки и антенны ---- */
 {const x=-129,z=-344,y=H(x,z),HT=45.5,N=7,g=new THREE.Group();
  const Q=(t,i)=>{const s=lerp(1.7,.55,t),k=[[-1,-1],[1,-1],[1,1],[-1,1]][i%4];return[k[0]*s,t*HT,k[1]*s]};
  for(let j=0;j<N;j++){const c=j%2?'#e9e9e6':'#c8332a';for(let i=0;i<4;i++){rod(g,c,Q(j/N,i),Q((j+1)/N,i),.11);for(let k=0;k<3;k++){const t0=(j+k/3)/N,t1=(j+(k+1)/3)/N;rod(g,c,Q(t0,i),Q(t0,i+1),.04);rod(g,c,Q(t0,i),Q(t1,i+1),.04)}}}
  for(const[yy,a,r]of[[30,1.2,.75],[33,-1.9,.55],[37,2.9,.5]]){const s=lerp(1.7,.55,yy/HT)+.3;mesh(g,cyl,'#dfe2e4',Math.sin(a)*s,yy,Math.cos(a)*s,r,.28,r,Math.PI/2,0,-a)}
  for(let k=0;k<6;k++){const a=k/6*6.283;box(g,'#d8dbde',.28,2,.12,Math.sin(a)*1.05,HT-2.2,Math.cos(a)*1.05,0,a,0);rod(g,'#8b9196',[0,HT-2.2,0],[Math.sin(a)*1.05,HT-2.2,Math.cos(a)*1.05],.04)}
  rod(g,'#8b9196',[0,HT,0],[0,HT+3,0],.06);
  const out=bake(g);const bm=GM('#ff5040',0xff2a1a,3);const b=new THREE.Mesh(sph,bm);b.scale.setScalar(.22);b.position.set(0,HT+3.1,0);out.add(b);place(out,x,z);
  foot.push([[x-2,z-2],[x+2,z-2],[x+2,z+2],[x-2,z+2]])}

 /* ---- площадка под фигурами: плитка по рельефу ---- */
 const pm=roadMat('#8f877d',tileTex,1,.9,.6);
 const pad=(x,z,w,d,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),P=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c]);const B=mkB();drapedPoly(P,.13,1.5,1.6,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),pm);me.receiveShadow=true;LM.add(me);blockFoot(x,z,Math.max(w,d)/2)};
 const put=(g,x,z,ry,w,d)=>{pad(x,z,w,d,ry);place(bake(g),x,z,.1,ry)};

 /* Маша и Медведь: медведь стоя, Маша на пеньке, кочка с ромашками */
 {const g=new THREE.Group(),br='#6a4a32',tan='#c9a577';
  mesh(g,cyl,'#4d7a3a',-.2,.08,0,1.25,.16,.95);
  for(const e of[-.28,.28]){ball(g,br,.35+e,.55,0,.26,.5,.28);ball(g,br,.35+e,.18,.14,.24,.14,.34)}
  ball(g,br,.35,1.3,0,.58,.74,.46);ball(g,tan,.35,1.18,.28,.36,.48,.22);ball(g,br,.35,2.22,.04,.42,.4,.38);ball(g,tan,.35,2.1,.34,.23,.17,.2);ball(g,'#1c1210',.35,2.16,.54,.07);eyes(g,.35,2.33,.37,.14,.055);
  for(const e of[-.3,.3]){ball(g,br,.35+e,2.56,0,.14);rod(g,br,[.35+e*1.6,1.72,0],[.35+e*1.3,1.2,.3],.16)}
  mesh(g,cyl,'#7a5434',-.75,.42,.15,.34,.6,.34);mesh(g,cone,'#d4477f',-.75,1.02,.15,.34,.66,.34);ball(g,'#f0c9a8',-.75,1.47,.15,.21);ball(g,'#d4477f',-.75,1.55,.12,.24,.2,.24);mesh(g,cone,'#d4477f',-.75,1.76,.12,.1,.2,.1);eyes(g,-.75,1.48,.34,.075,.035);
  for(const e of[-.12,.12]){rod(g,'#f0c9a8',[-.75+e,.72,.3],[-.75+e,.42,.52],.05);rod(g,'#f0c9a8',[-.75+e*1.6,1.22,.2],[-.75+e*2.4,.95,.32],.045)}
  for(let i=0;i<14;i++){const a=i*2.4;ball(g,'#f4f3ea',-.2+Math.cos(a)*1.05,.18,Math.sin(a)*.78,.055,.025,.055)}
  put(g,-14,56,Math.PI/2,3.4,3)}
 /* Волк и Заяц на радужных скамейках */
 {const g=new THREE.Group(),RB=['#d33b30','#ee8a24','#f2cf2e','#3f9a48','#2f6fc4'];
  for(const x of[-1.75,1.75]){for(let i=0;i<5;i++){box(g,RB[i],2.2,.07,.12,x,.55,-.28+i*.14);box(g,RB[4-i],2.2,.13,.06,x,.72+i*.15,-.42-i*.02)}for(const e of[-.95,.95]){box(g,'#8a6a48',.14,.52,.6,x+e,.26,-.05);box(g,'#8a6a48',.1,.9,.1,x+e,.9,-.44)}}
  /* волк */
  {const x=-1.95,gr='#6f7277',pk='#e0677e',bk='#24242a';ball(g,pk,x,1.05,-.15,.33,.45,.24);ball(g,'#f2c63c',x,1.34,.06,.1,.12,.05);ball(g,gr,x,1.78,-.05,.27,.25,.25);ball(g,gr,x,1.7,.26,.13,.11,.28);ball(g,'#141012',x,1.74,.54,.06);eyes(g,x,1.88,.15,.09,.06);for(let i=0;i<5;i++)mesh(g,cone,bk,x+(i-2)*.09,2.08,-.12,.07,.3,.07,-.3,0,(2-i)*.25);
   for(const e of[-.16,.16]){rod(g,bk,[x+e,.66,-.1],[x+e*1.4,.74,.48],.11);rod(g,bk,[x+e*1.4,.74,.48],[x+e*1.2,.1,.68],.09);ball(g,gr,x+e*1.2,.07,.8,.1,.07,.2);rod(g,pk,[x+e*1.9,1.3,-.15],[x+e*4,.96,-.25],.085);ball(g,gr,x+e*4.2,.92,-.24,.09)}}
  /* заяц */
  {const x=1.75,fur='#ded9d2',gn='#8fbf3f';ball(g,gn,x,.99,-.14,.26,.38,.2);ball(g,'#e9d479',x,.68,-.06,.29,.16,.22);ball(g,fur,x,1.6,-.08,.26,.25,.23);ball(g,fur,x,1.51,.12,.16,.11,.11);ball(g,'#c8626a',x,1.57,.23,.045);eyes(g,x,1.68,.12,.09,.065);
   for(const e of[-.11,.11]){ball(g,fur,x+e,2.08,-.14,.08,.36,.05,0,0,-e);ball(g,'#e3a6a6',x+e,2.08,-.09,.035,.27,.02,0,0,-e);rod(g,fur,[x+e,.65,-.05],[x+e*1.3,.66,.36],.085);rod(g,fur,[x+e*1.3,.66,.36],[x+e*1.3,.14,.45],.07);ball(g,fur,x+e*1.3,.08,.57,.09,.07,.19);rod(g,fur,[x+e*2.3,1.2,-.12],[x+e*1.6,.86,.22],.06)}}
  put(g,13.5,62.7,0,6.6,2.6)}
 /* Крокодил Гена с гармошкой и Чебурашка на каменных кругах */
 {const g=new THREE.Group(),gn='#4f8a45',coat='#7c2f3c',br='#6b4128',face='#e0bd90';
  for(const[x,r]of[[-.7,.55],[.9,.45]]){mesh(g,cyl,'#8d8b86',x,.1,0,r,.2,r);for(let i=0;i<8;i++){const a=i*.785;ball(g,'#9c9a94',x+Math.cos(a)*r,.13,Math.sin(a)*r,.16,.13,.16)}}
  for(const e of[-.17,.17]){rod(g,'#2f4f9a',[-.7+e,.2,0],[-.7+e,.75,0],.12);ball(g,'#e1a62c',-.7+e,.25,.1,.14,.09,.22)}
  mesh(g,frus,coat,-.7,1.25,0,.44,1.05,.34);ball(g,'#ece8de',-.7,1.7,.2,.14,.18,.1);ball(g,gn,-.7,2.02,0,.25,.27,.25);ball(g,gn,-.7,1.98,.3,.17,.12,.34);ball(g,'#b8423c',-.7,1.9,.36,.14,.04,.27);for(const e of[-.11,.11]){ball(g,gn,-.7+e,2.25,.1,.11);ball(g,'#f4f4ef',-.7+e,2.27,.18,.06);ball(g,'#17120f',-.7+e,2.27,.235,.03)}
  for(let i=0;i<7;i++)box(g,i%2?'#e9e1cf':'#6d3a24',.075,i%2?.36:.42,i%2?.22:.28,-.93+i*.075,1.32,.5);for(const x of[-1.03,-.37])box(g,'#8a4a2c',.13,.46,.3,x,1.32,.5);
  for(const e of[-1,1]){rod(g,coat,[-.7+e*.34,1.66,0],[-.7+e*.54,1.32,.18],.1);rod(g,coat,[-.7+e*.54,1.32,.18],[-.7+e*.42,1.3,.46],.09);ball(g,gn,-.7+e*.42,1.3,.52,.09)}
  ball(g,br,.9,.5,0,.24,.32,.2);ball(g,face,.9,.48,.14,.15,.2,.09);ball(g,br,.9,.99,0,.3,.27,.26);ball(g,face,.9,.95,.15,.23,.19,.14);eyes(g,.9,1.02,.28,.085,.055);ball(g,'#241610',.9,.93,.3,.035);
  for(const e of[-1,1]){ball(g,br,.9+e*.43,1.04,-.02,.23,.23,.07);ball(g,face,.9+e*.43,1.04,.04,.16,.16,.04);ball(g,br,.9+e*.13,.23,.08,.11,.08,.17);rod(g,br,[.9+e*.2,.66,0],[.9+e*.34,.42,.08],.07)}
  put(g,-1.8,43.7,-Math.PI/2,3.6,2.4)}
 /* Огурец и Клубника */
 {const g=new THREE.Group(),gn='#2f8f4a',rd='#cc2f32';
  mesh(g,cyl,'#a7a59c',0,.06,0,1.05,.12,.6);mesh(g,cyl,gn,.45,1.05,0,.3,1.5,.3);ball(g,gn,.45,1.8,0,.3,.36,.3);ball(g,gn,.45,.34,0,.3,.24,.3);mesh(g,cone,gn,.45,2.25,0,.09,.22,.09);
  for(let i=0;i<34;i++){const a=i*2.4,y=.4+i*.043;ball(g,'#4fae5c',.45+Math.cos(a)*.29,y,Math.sin(a)*.29,.045)}
  eyes(g,.45,1.62,.27,.11,.07);box(g,'#16502a',.14,.04,.05,.34,1.75,.3,0,0,-.4);box(g,'#16502a',.14,.04,.05,.56,1.75,.3,0,0,.4);box(g,'#6e1c1c',.2,.05,.05,.45,1.34,.3);rod(g,gn,[.18,1.2,0],[-.05,.85,.25],.07);rod(g,gn,[.72,1.2,0],[.9,.8,.15],.07);
  ball(g,rd,-.5,.62,0,.42,.45,.4);ball(g,rd,-.5,.42,0,.35,.3,.34);for(let i=0;i<8;i++){const a=i*.785;mesh(g,cone,gn,-.5+Math.cos(a)*.2,1.07,Math.sin(a)*.2,.09,.3,.04,0,-a,-1.25)}mesh(g,cyl,gn,-.5,1.14,0,.05,.18,.05);
  eyes(g,-.5,.74,.39,.12,.065);box(g,'#f1d9c8',.2,.045,.05,-.5,.53,.4);for(const e of[-.2,.2])ball(g,rd,-.5+e,.11,.25,.13,.08,.2);
  put(g,-7.2,69.5,0,2.8,2.2)}
}
