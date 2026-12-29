// Подгонка под снимок Mapillary 380325829884736 (11.03.2018): длинный стеклянный фасад торгового ряда на Мира
// (участок x 16–52 ряда из mira-photo-5.js): высота, фриз из панелей, чёрные рамы, светлый пилон, дверь, вывески.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {GM,M,glowM} from '../../landmarks/common.js';
import {cassette,wallMat,tiled,shopGlass,pane,boxGeo} from '../mira-photo-materials.js';

{// та же локальная система, что у ряда: x — от южного конца на север, z — к улице
 const A=[35.7,-272.7],B=[-16,-383.2],L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-u[1],u[0]];
 const row=new THREE.Group();row.name='photo-fit-380325829884736';row.position.set(A[0],0,A[1]);row.rotation.y=Math.atan2(n[0],n[1]);scene.add(row);
 const y=H(A[0]+u[0]*34,A[1]+u[1]*34)+.2;
 const mat=(c,o)=>M(c,Object.assign({roughness:.8},o));
 const fascia=cassette('mira-glass-row-cassettes','#a3b6a2',1.15,1.1),seam=mat('#6f8174'),roof=mat('#5b5e62'),wall=wallMat('mira-glass-row-wall','#c9c2ae'),frame=mat('#181c1e',{roughness:.45,metalness:.5}),
  cream=wallMat('mira-glass-row-pier','#dcd8bc'),tile=tiled('mira-glass-row-step','#806b5d'),blue=mat('#1f55a8',{roughness:.5}),green=mat('#2e4a38'),darkB=mat('#23282a'),
  glass=shopGlass('mira-glass-row-reflections',.9,4.45),doorGlass=pane('mira-glass-row-door',1);
 const bx=(w,h,d,m,x,yy,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y+yy,z);o.castShadow=o.receiveShadow=true;row.add(o);return o};
 const txt=(c,t,x,yy,px,col,mw,font='Arial,sans-serif')=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`800 ${px}px ${font}`;c.fillText(t,x,yy,mw)};
 const sign=(w,h,x,yy,z,draw,o={})=>{const mk=()=>canvasTex(draw,Math.round(w*128),Math.round(h*128),true,false);
  const m=M('#ffffff',Object.assign({map:mk(),emissive:0xffffff,emissiveMap:mk(),emissiveIntensity:0,roughness:.6},o));m.userData.k=.4;glowM.push(m);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y+yy,z);q.receiveShadow=true;row.add(q)};
 const X0=16,X1=52,LEN=X1-X0,CX=(X0+X1)/2,G=4.45,TOP=5.55;

 // корпус, фриз из квадратных панелей, крыша
 bx(LEN,TOP+1,8.38,wall,CX,(TOP-1)/2,-4.21);
 bx(LEN,TOP-G,.35,fascia,CX,(G+TOP)/2,.175);bx(LEN,.1,8.75,roof,CX,TOP+.04,-4.02);
 // Мелкие стыки и крепёж на кассетах — в метрической карте.
 // стекло в чёрных рамах: высокие узкие створки, два горизонтальных пояса
 bx(LEN,G,.04,glass,CX,G/2,.02);
 for(let x=X0;x<=X1+.01;x+=.9)bx(.07,G,.06,frame,x,G/2,.06);
 for(const h of[.08,1.45,3.12,G-.04])bx(LEN,.08,.06,frame,CX,h,.065);
 // низкое крыльцо из тёмной плитки
 bx(24,.34,.75,tile,28,.02,.4);bx(24,.18,.35,tile,28,-.08,.95);
 // светлый пилон с рисунком и синей табличкой
 bx(1.1,G,.16,cream,31.65,G/2,.08);for(const h of[1.0,3.3])bx(1.1,.03,.01,seam,31.65,h,.166);
 sign(.6,.85,31.65,2.5,.17,(c,w,h)=>{c.fillStyle='#dcd8bc';c.fillRect(0,0,w,h);c.strokeStyle='#4d5a66';c.lineWidth=w*.07;
  c.beginPath();c.moveTo(w*.5,h*.05);c.lineTo(w*.5,h*.95);c.stroke();for(const[t,r]of[[.28,.22],[.5,.3],[.74,.2]]){c.beginPath();c.moveTo(w*(.5-r),h*(t-.1));c.lineTo(w*(.5+r),h*(t+.08));c.stroke();c.beginPath();c.arc(w*(.5-r),h*(t+.05),w*.08,0,7);c.stroke()}});
 sign(.85,.55,31.65,1.72,.17,(c,w,h)=>{c.fillStyle='#e9ebe4';c.fillRect(0,0,w,h);c.fillStyle='#1f55a8';c.fillRect(w*.05,h*.08,w*.9,h*.84);c.strokeStyle='#fff';c.lineWidth=h*.07;c.strokeRect(w*.22,h*.32,w*.56,h*.36)});
 // стеклянная дверь и белая надпись на стекле над ней
 bx(1.25,2.95,.04,frame,33.15,1.48,.07);for(const s of[-.29,.29])bx(.48,2.6,.03,doorGlass,33.15+s,1.45,.095);
 for(const s of[-.6,0,.6])bx(.05,2.75,.03,cream,33.15+s,1.45,.1);bx(1.25,.05,.03,cream,33.15,2.82,.1);bx(.4,.28,.02,cream,32.86,1.55,.12);
 sign(1.3,.8,33.2,3.55,.11,(c,w,h)=>{c.clearRect(0,0,w,h);['Магазин','инженерной','сантехники'].forEach((t,i)=>txt(c,t,w/2,h*(.18+i*.32),h*.25,'#eef0ea',w*.96,'Georgia,serif'))},{transparent:true,alphaTest:.3});
 // плакаты в витринах и розовые шары
 sign(.85,.65,30.9,1.93,.11,(c,w,h)=>{c.fillStyle='#1b2226';c.fillRect(0,0,w,h);['СЕЗОННАЯ','СКИДКА','НА ВЕСЬ','АССОРТИМЕНТ'].forEach((t,i)=>txt(c,t,w/2,h*(.14+i*.24),h*.17,'#f0f0ec',w*.9))});
 sign(.75,1.3,26.55,2.4,.11,(c,w,h)=>{c.fillStyle='#e3c83a';c.fillRect(0,0,w,h);c.fillStyle='#3f79a8';c.fillRect(w*.08,h*.3,w*.84,h*.34);c.fillStyle='#4f7a3a';c.fillRect(w*.08,h*.64,w*.84,h*.28);c.fillStyle='#23303a';c.fillRect(w*.12,h*.08,w*.76,h*.07);c.fillRect(w*.2,h*.19,w*.6,h*.05)});
 {const g=new THREE.SphereGeometry(.17,8,6),m=mat('#b8416e',{roughness:.35}),b=new THREE.InstancedMesh(g,m,11),o=new THREE.Object3D();
  [[0,2.6],[.3,2.5],[-.25,2.45],[.1,2.3],[-.15,2.15],[.25,2.2],[0,2.05],[.3,1.95],[-.2,1.9],[.05,1.75],[.05,2.75]].forEach(([dx,dy],i)=>{o.position.set(25.1+dx,y+dy,.3+(i%3)*.07);o.updateMatrix();b.setMatrixAt(i,o.matrix)});row.add(b)}
 // щиты на фризе (надписи на снимке не читаются) и синяя вывеска под фризом
 const plate=(w,h,x,m,ink)=>{bx(w,h,.1,m,x,G+h/2+.08,.42);bx(w*.7,h*.18,.012,ink,x,G+h*.72,.476);bx(w*.5,h*.12,.012,ink,x,G+h*.38,.476)};
 plate(1.7,1.05,23.1,green,seam);plate(2.3,1.2,17.8,darkB,seam);
 bx(1.7,.55,.1,blue,16.9,3.55,.13);
 // круглый синий знак у края фриза
 {const o=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.08,20),blue);o.rotation.x=Math.PI/2;o.position.set(34.1,y+5.2,.4);row.add(o)}
}
