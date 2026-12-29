// Красная: «Сапоррито», музыкальная школа, «Смолевичи», Центральный рынок
import {THREE} from '../core/loader.js';
import {inPolyL,ll} from '../core/geo.js';
import {H} from '../core/height.js';
import {RAD} from '../core/sun.js';
import {curW,scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB,polyTris} from '../core/draping.js';
import {asfGrain} from '../roads/asphalt.js';
import {areaPolys} from '../ground/areas.js';
import {ribbon,roadLines} from '../roads/roads.js';
import {AFG} from '../roads/street-plan.js';
import {LAY,markM,roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,blockFoot,curbB,flowerOn,glowM,nightHooks,pave} from '../landmarks/common.js';
import {globeAt,globes,onBuildingSlow} from '../landmarks/street-furniture.js';
import {bake} from '../park/figures.js';

/* ================= «Сапоррито», проезд и вход на Центральный рынок, музыкальная школа, площадь перед сквером Афганцев ================= */
{let ws=65065;const R=()=>(ws=(ws*16807)%2147483647)/2147483647;
 const pl=(x,z)=>ll(44.7607-z/111132,39.8728+x/79202);
 const bx=(g,w,h,d,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o};
 const cyl=(g,r1,r2,h,n,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);g.add(o);return o};
 const done=g=>{const b=bake(g);if(g.name)b.name=g.name;b.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent&&!o.material.alphaTest;o.receiveShadow=true}});LM.add(b)};
 // стена как фасад: L — длина, s — метры вправо от середины (глядя на стену), o — метры наружу
 const edge=(a,b,P)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(inPolyL(mx+nx*.3,mz+nz*.3,P)){nx=-nx;nz=-nz}const ry=Math.atan2(nx,nz),ux=Math.cos(ry),uz=-Math.sin(ry);
  const at=(s,o)=>[mx+ux*s+nx*o,mz+uz*s+nz*o];return{L,ry,nx,nz,ux,uz,at}};
 const on=(g,e,y0)=>(w,h,d,m,s,y,o,rz=0)=>{const p=e.at(s,o);const b=bx(g,w,h,d,m,p[0],y0+y,p[1],e.ry);if(rz){b.rotation.order='YXZ';b.rotation.z=rz}return b};
 const flat=(g,e,y0)=>(w,h,m,s,y,o)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m),p=e.at(s,o);q.position.set(p[0],y0+y,p[1]);q.rotation.y=e.ry;g.add(q);return q};
 // вывеска: для свечения — отдельная вторая текстура
 const signMat=(w,h,draw,k=.8,o={})=>{const mk=()=>canvasTex(draw,w,h,true,false);const m=M('#ffffff',Object.assign({map:mk(),emissive:0xffffff,emissiveMap:mk(),emissiveIntensity:0,roughness:.6},o));m.userData.k=k;glowM.push(m);return m};
 const text=(bg,fg,t,w,h,px,font='Arial')=>g=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`800 ${px}px "Golos Text",${font},sans-serif`;g.fillText(t,w/2,h/2+h*.04,w*.94)};
 // кирпичная кладка (метр = uv 1)
 const brick=(base,mortar,var_=.08)=>{const t=canvasTex((g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const v=(R()-.5)*var_*2;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(60,20,0,${-v})`;g.fillRect(i*w/8+(j%2)*w/16,j*h/16,w/8,h/16)}
   g.fillStyle=mortar;for(let j=0;j<16;j++){g.fillRect(0,j*h/16,w,2);for(let i=0;i<8;i++)g.fillRect((i*w/8+(j%2)*w/16)%w,j*h/16,2,h/16)}},256,256);t.anisotropy=8;return t};
 const wallQuad=(g,e,y0,y1,m,o=0)=>{const a=e.at(-e.L/2,o),b=e.at(e.L/2,o);const p=[a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y0,a[1],b[0],y1,b[1],a[0],y1,a[1]];const u=[0,0,e.L/2,0,e.L/2,(y1-y0)/1.2,0,0,e.L/2,(y1-y0)/1.2,0,(y1-y0)/1.2];const me=new THREE.Mesh(geoFrom(p,u),m);g.add(me)};
 const poly3=(g,pts,m)=>{const p=[],u=[];for(let i=1;i<pts.length-1;i++)for(const v of[pts[0],pts[i],pts[i+1]]){p.push(...v);u.push((v[0]+v[2])/1.6,(v[1]*2+v[0]-v[2])/1.6)}g.add(new THREE.Mesh(geoFrom(p,u),m))};

  
 {const P=[[-395,-463],[-406,-481],[-412,-478],[-407,-468],[-419,-462],[-413,-453]].map(p=>pl(...p));
  const ys=P.map(p=>H(p[0],p[1])),low=Math.min(...ys)-.4,y0=Math.max(...ys),HW=5.65;const g=new THREE.Group();
  // Материалы фасада по CC BY-SA 4.0 (Belrudom, Commons 63488873, 2017).
  // Карты рисуются процедурно, оригинальные пиксели не копируются.
  const mortarTex=canvasTex((c,w,h)=>{c.fillStyle='#929292';c.fillRect(0,0,w,h);let seed=1907;const r=()=>((seed=seed*48271%2147483647)/2147483647);
   for(let i=0;i<4500;i++){c.fillStyle=r()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.09)';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
   c.fillStyle='#474747';for(let j=0;j<16;j++){c.fillRect(0,j*h/16,w,2);for(let i=0;i<8;i++)c.fillRect((i*w/8+(j%2)*w/16)%w,j*h/16,2,h/16)}
  },256,256,false,true);
  const wall=M('#ffffff',{map:brick('#e3a085','rgba(245,195,171,.38)',.055),bumpMap:mortarTex,bumpScale:.018,roughness:.92,metalness:0,side:THREE.DoubleSide}),trim=M('#dc8262',{roughness:.85}),trim2=M('#e89674',{roughness:.85}),plinth=M('#4a2d28',{roughness:.9}),sillM=M('#7c3431',{roughness:.6}),
   wood=M('#c4701f',{roughness:.55}),woodD=M('#96501a',{roughness:.55}),iron=M('#241d1d',{metalness:.5,roughness:.45}),rail=M('#6e3a2c',{metalness:.4,roughness:.5}),stone=M('#6f6a62',{roughness:.95}),yellow=M('#e0b422',{roughness:.7}),greyD=M('#69717c',{roughness:.5});
  const woodTex=canvasTex((c,w,h)=>{c.fillStyle='#c18a52';c.fillRect(0,0,w,h);let seed=71;const r=()=>((seed=seed*48271%2147483647)/2147483647);for(let i=0;i<160;i++){const x=r()*w;
   c.strokeStyle=r()<.5?'rgba(64,30,12,.13)':'rgba(249,213,154,.15)';c.lineWidth=.6+r()*1.2;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+3,h*.25,x-3,h*.75,x,h);c.stroke()}
  },128,256,true,false);wood.map=woodD.map=woodTex;wood.color.set('#e0bf93');woodD.color.set('#aa815b');wood.roughness=.64;woodD.roughness=.66;
  const glassTex=canvasTex((c,w,h)=>{const g=c.createLinearGradient(0,0,w*.2,h);g.addColorStop(0,'#687783');g.addColorStop(.36,'#45545f');g.addColorStop(.75,'#273138');g.addColorStop(1,'#51554d');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(205,215,210,.09)';c.fillRect(w*.12,0,w*.16,h)},128,128,true,false);
  const pane=GM('#b5c0c4','#ffcf8a',.28);pane.map=glassTex;pane.roughness=.22;pane.metalness=.16;
  // окно с наличником: стойки, перемычка с замком, подоконник и фартук с «сухариками»
  const win=(e,s)=>{const b=on(g,e,y0),f=flat(g,e,y0),W=1.36,y1=1.45,y2=3.85,c=(y1+y2)/2;f(W,y2-y1,pane,s,c,.04);
   b(W,.09,.08,wood,s,y2-.05,.07);b(W,.09,.08,wood,s,y1+.05,.07);[-W/2,0,W/2].forEach(u=>b(.09,y2-y1,.08,wood,s+u,c,.07));b(W,.07,.07,wood,s,y2-.66,.07);[-W/4,W/4].forEach(u=>b(.035,y2-y1-.7,.05,woodD,s+u,c-.35,.06));
   for(const k of[-1,1]){b(.24,y2-y1+.15,.14,trim2,s+k*(W/2+.16),c,.07);b(.34,.16,.2,trim,s+k*(W/2+.16),y2+.02,.1)}
   b(W+.62,.28,.16,trim2,s,y2+.24,.08);b(W+.86,.12,.28,trim,s,y2+.45,.14);b(.3,.4,.22,trim,s,y2+.24,.11);
   b(W+.9,.14,.32,sillM,s,y1-.07,.16);b(W+.7,.2,.16,trim,s,y1-.24,.08);for(let i=0;i<7;i++)b(.13,.16,.14,trim,s-W/2-.22+i*(W+.44)/6,y1-.42,.07);for(const k of[-1,0,1])b(.26,.16,.12,trim2,s+k*(W/2+.05),y1-.56,.06)};
  // лопатка (пилястра) с базой и капителью
  const pil=(e,s)=>{const b=on(g,e,y0);b(.55,HW-.6,.14,trim2,s,(HW-.6)/2+.6,.07);b(.16,HW-2.4,.08,trim,s,2.95,.16);b(.82,.16,.24,trim,s,1.45,.12);b(.72,.55,.2,trim2,s,1.1,.1);b(.82,.18,.24,trim,s,4.45,.12);for(let i=0;i<3;i++)b(.66+i*.16,.14,.18+i*.07,i%2?trim2:trim,s,HW-1.25+i*.14,.09+i*.035)};
  const cornice=e=>{const b=on(g,e,y0),L=e.L+.1;b(L,.12,.18,trim,0,HW-.95,.09);const n=Math.floor(L/.3);for(let i=0;i<n;i++){const s=-L/2+(i+.5)*L/n;b(.14,.26,.14,trim2,s,HW-.76,.07)}b(L,.2,.22,trim,0,HW-.53,.11);b(L+.2,.16,.34,trim2,0,HW-.3,.17);b(L+.45,.24,.46,trim,0,HW-.1,.2)};
  const E=P.map((a,i)=>edge(a,P[(i+1)%P.length],P));
  E.forEach(e=>{wallQuad(g,e,low,y0+HW,wall);const b=on(g,e,y0);b(e.L+.16,.62+y0-low,.12,plinth,0,(.62-(y0-low))/2,.03);cornice(e)});
  // главный фасад — восточный (к проезду): 2 окна + крыльцо + 2 окна
  const F=E[0],b=on(g,F,y0),f=flat(g,F,y0);
  [-8.3,-3.9,3.9,8.3].forEach(s=>win(F,s));[-10.25,-6.1,-1.75,1.75,6.1,10.25].forEach(s=>pil(F,s));
  [-9.6,-7,-5.2,-2.6,2.6,5.2,7,9.6].forEach(s=>b(.16,.16,.06,iron,s,.3,.11));
   
  [-7.6,-5.2,-2.8,0,2.8,5.2,7.6].forEach(s=>win(E[5],s));[-10,-1.5,1.5,10].forEach(s=>pil(E[5],s));
  // дворовые стены — условно
  [1,2,3,4].forEach(i=>{const e=E[i],n=Math.floor(e.L/3.4);for(let k=0;k<n;k++)win(e,-e.L/2+(k+.5)*e.L/n)});
  // дверь: фрамуга, правая створка деревянная, в левой половине — серая внутренняя дверь
  b(2.2,3.4,.1,trim,0,2.3,.04);b(1.84,3.1,.08,woodD,0,2.2,.09);f(1.6,.62,pane,0,3.36,.14);[-.8,-.27,.27,.8].forEach(u=>b(.08,.68,.05,wood,u,3.36,.16));b(1.76,.1,.08,wood,0,2.98,.15);
  b(.82,2.25,.06,greyD,-.43,1.78,.14);f(.5,1.25,pane,-.43,2.02,.18);b(.84,2.25,.08,wood,.43,1.78,.15);[[1.0,.55],[1.72,.62],[2.5,.62]].forEach(([y,h])=>b(.6,h,.04,woodD,.43,y,.2));b(.06,.22,.08,iron,.08,1.7,.21);
  b(2.6,.42,.16,trim2,0,4.3,.1);
  // кованый козырёк с двускатной крышей
  const lace=M('#ffffff',{map:canvasTex((c,w,h)=>{c.fillStyle='#3c2427';c.beginPath();c.moveTo(8,h-6);c.lineTo(w/2,8);c.lineTo(w-8,h-6);c.fill();c.strokeStyle='#211a1b';c.lineWidth=9;c.beginPath();c.moveTo(8,h-6);c.lineTo(w/2,8);c.lineTo(w-8,h-6);c.stroke();c.lineWidth=5;const curl=(x,y,r,d)=>{c.beginPath();for(let a=0;a<9.5;a+=.3){const q=r*(1-a/11);c.lineTo(x+Math.cos(a*d)*q,y+Math.sin(a*d)*q)}c.stroke()};
     c.strokeStyle='#a89c92';for(let i=0;i<9;i++){const x=40+i*(w-80)/8,top=8+(h-14)*Math.abs(x-w/2)/(w/2-8);if(h-top>50)curl(x,h-34,Math.min(26,(h-top)/3),i<4?1:-1)}curl(w/2,h*.45,34,1);c.fillStyle='#d9d4cc';c.fillRect(0,h-22,w,16);for(let x=12;x<w;x+=24){c.beginPath();c.arc(x,h-7,9,0,Math.PI);c.fill()}c.fillStyle='#211a1b';for(let x=0;x<w;x+=24)c.fillRect(x,h-12,6,12)},512,160,true,false),alphaTest:.35,side:THREE.DoubleSide,roughness:.6});
  const canR=M('#5a2327',{metalness:.35,roughness:.45});
  for(const k of[-1,1]){b(1.72,.1,1.55,canR,k*.77,4.9,.77,-k*.42)}f(3.05,.92,lace,0,4.7,1.5);
  for(const s of[-1.36,1.36]){b(.08,.08,1.45,iron,s,4.35,.75);b(.07,1.5,.07,iron,s,3.65,.2);const br=b(.06,.06,1.6,iron,s,3.8,.72);br.rotation.order='YXZ';br.rotation.x=-.75}
  b(.28,.3,.2,iron,0,3.9,.45);
  // крыльцо: три ступени с жёлтыми кромками, пандус с перилами справа
  [[2.9,1.1,.62],[3.6,1.65,.42],[4.4,2.2,.21]].forEach(([w,d,h],i)=>{b(w,h+y0-low,d,stone,0,h-(h+y0-low)/2,d/2);if(i!==1){b(w,.09,.06,yellow,0,h-.045,d+.02)}});
  const rl=5.6,ang=Math.atan2(.6,rl);b(Math.hypot(rl,.6),.14,1.15,stone,1.45+rl/2,.3,.62,-ang);b(Math.hypot(rl,.6),.06,.06,yellow,1.45+rl/2,.4,1.2,-ang);
  for(const o of[.14,1.16]){b(Math.hypot(rl,.6),.07,.07,rail,1.45+rl/2,1.34,o,-ang);b(Math.hypot(rl,.6),.05,.05,rail,1.45+rl/2,1.02,o,-ang);for(let i=0;i<5;i++){const t=i/4;b(.06,1.05,.06,rail,1.45+rl*t,.6*(1-t)+.5,o)}}
  // водосточные трубы, таблички, урна, вазон
  [-2.05,2.05].forEach(s=>{b(.11,4.5,.11,sillM,s,2.95,.26);b(.11,.11,.5,sillM,s,.72,.42)});
  f(.7,.86,signMat(230,280,c=>{c.fillStyle='#1f3274';c.fillRect(0,0,230,280);c.strokeStyle='#d9deee';c.lineWidth=4;c.strokeRect(8,8,214,264);c.fillStyle='#fff';c.textAlign='center';c.font='700 30px "Golos Text",Arial,sans-serif';['ДЕТСКАЯ','МУЗЫКАЛЬНАЯ','ШКОЛА'].forEach((t,i)=>c.fillText(t,115,76+i*36,200));c.font='600 19px "Golos Text",Arial,sans-serif';c.fillText('им. И. Е. Каптана',115,200);c.fillText('г. Белореченска',115,228)},.25),-2.2,3.5,.2);
  b(.42,.6,.34,sillM,-2.9,.55,1.7);b(.06,.45,.06,iron,-2.9,.2,1.7);
  // парапет с лирой и годом: над входом и над центральным окном фасада на Красную
  const parapet=F=>{const b=on(g,F,y0),f=flat(g,F,y0);
  const peach=trim2,cap=M('#8a2f35',{roughness:.5,metalness:.3});const yb=HW+.05;
  b(3.0,1.3,.42,peach,0,yb+.65,.02);b(3.14,.11,.54,trim,0,yb+.22,.02);b(3.14,.1,.54,trim,0,yb+1.14,.02);b(3.28,.1,.6,trim,0,yb+1.33,.02);
  for(let i=0;i<13;i++)b(.1,.12,.5,trim,-1.38+i*.23,yb+1.03,.02);
  {const c=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.42,24,1,false,-Math.PI/2,Math.PI),peach);c.rotation.order='YXZ';c.rotation.y=F.ry;c.rotation.x=-Math.PI/2;c.scale.z=.55;const p=F.at(0,.02);c.position.set(p[0],y0+yb+1.37,p[1]);g.add(c);
   const t=new THREE.Mesh(new THREE.TorusGeometry(.62,.07,6,24,Math.PI),trim);t.rotation.y=F.ry;t.scale.y=.57;const q=F.at(0,.24);t.position.set(q[0],y0+yb+1.37,q[1]);g.add(t)}
  for(const k of[-1,1]){b(.34,1.48,.5,trim2,k*1.44,yb+.74,.04);for(const u of[-.08,.08])b(.05,.9,.04,trim,k*1.44+u,yb+.68,.31);b(.44,.1,.6,cap,k*1.44,yb+1.53,.04);b(.26,.14,.4,cap,k*1.44,yb+1.65,.04)}
  f(2.2,1.3,M('#ffffff',{map:canvasTex((c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#eda583';c.fillRect(40,118,432,70);c.strokeStyle='#b96a4e';c.lineWidth=5;c.strokeRect(40,118,432,70);c.fillStyle='#7c4234';c.font='700 40px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('1907 г.',116,154);
     c.strokeStyle='#6a3a2e';c.lineWidth=8;c.beginPath();c.ellipse(276,150,82,112,0,0,7);c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(276,248);c.bezierCurveTo(196,222,196,130,246,90);c.bezierCurveTo(264,70,234,40,212,62);c.stroke();c.beginPath();c.moveTo(276,248);c.bezierCurveTo(356,222,356,130,306,90);c.bezierCurveTo(288,70,318,40,340,62);c.stroke();c.lineWidth=4;for(const x of[260,276,292]){c.beginPath();c.moveTo(x,62);c.lineTo(x,250);c.stroke()}c.lineWidth=7;c.beginPath();c.moveTo(232,96);c.lineTo(320,96);c.moveTo(238,264);c.lineTo(314,264);c.stroke()},512,300,true,false),alphaTest:.3,roughness:.8}),0,yb+.7,.26);};
  parapet(F);parapet(E[5]);
  {const b=on(g,F,y0);b(.05,2.9,.05,iron,-.85,HW+2.05,-1.2);for(const[w,y]of[[.9,3.45],[.7,3.1],[.55,2.8]])b(w,.03,.03,iron,-.85,HW+y,-1.2);b(.03,.03,.7,iron,-.85,HW+3.45,-1.2)}
  flat(g,E[5],y0)(.5,.74,signMat(124,172,c=>{c.fillStyle='#262322';c.fillRect(0,0,124,172);c.strokeStyle='#8d8578';c.lineWidth=3;c.strokeRect(6,6,112,160);c.fillStyle='#8d8578';c.beginPath();c.arc(62,54,24,0,7);c.fill();for(let i=0;i<5;i++)c.fillRect(22,96+i*14,80,4)},.1),8.95,2.5,.22);
  // кондиционер, ящики у цоколя
  {const e=on(g,E[5],y0);e(.8,.55,.3,M('#e8e8e4'),4,3.3,.3);[-7.6,-5.2,-2.8,2.8,5.2,7.6].forEach(s=>e(.7,.3,.34,sillM,s,.22,.3))}
   
  {const L2=E[5].L/2,e=on(g,E[5],y0);e(3.2,3.7+y0-low,2.6,wall.clone(),-L2-1.6,(3.7-(y0-low))/2,-1.25);e(3.3,.5,.14,plinth,-L2-1.6,.25,.08);
   const A=E[5].at(-L2-3.2,.04),B=E[5].at(-L2,.04);const me=new THREE.Mesh(geoFrom([A[0],y0+3.7,A[1],B[0],y0+3.7,B[1],B[0],y0+5.1,B[1]],[0,0,2,0,2,1]),trim2);me.material=M('#e7a287',{side:THREE.DoubleSide});g.add(me);
   {const C=E[5].at(-L2-3.2,-2.54),D=E[5].at(-L2,-2.54),back=new THREE.Mesh(geoFrom([C[0],y0+3.7,C[1],D[0],y0+3.7,D[1],D[0],y0+5.1,D[1]],[0,0,2,0,2,1]),me.material);g.add(back)} 
   e(3.55,.14,2.9,M('#8c3b39',{metalness:.3}),-L2-1.6,4.45,-1.25,Math.atan2(1.4,3.2));
   flat(g,E[5],y0)(2.5,2.8,signMat(250,280,c=>{c.fillStyle='#dfe9d8';c.fillRect(0,0,250,280);c.fillStyle='#4d8a4a';c.fillRect(0,0,250,42);c.fillStyle='#fff';c.fillRect(30,12,190,16);let q=7;for(let j=0;j<5;j++)for(let i=0;i<4;i++){q=(q*53)%251;c.fillStyle=`rgb(${80+q%120},${90+(q*3)%110},${80+(q*7)%120})`;c.fillRect(12+i*58,54+j*44,50,36)}},.15),-L2-1.6,2.35,.1);
   foot.push([E[5].at(-L2-3.3,.3),E[5].at(-L2,.3),E[5].at(-L2,-2.6),E[5].at(-L2-3.3,-2.6)])}
  // вальмовая крыша из тёмно-красной металлочерепицы над двумя крыльями
  // 6 волн на 1,2 м × 3 горизонтальных ряда на 1,05 м; примерный шаг
  // металлочерепицы. Изображение и рельеф используют одинаковые координаты.
  const roofDraw=relief=>(c,w,h)=>{for(let x=0;x<w;x++){const a=(x/w*6)%1,v=Math.pow(Math.sin(a*Math.PI),2);
    c.fillStyle=relief?`rgb(${85+Math.round(v*100)},${85+Math.round(v*100)},${85+Math.round(v*100)})`:`rgb(${113+Math.round(v*42)},${52+Math.round(v*31)},${49+Math.round(v*29)})`;c.fillRect(x,0,1,h)}
   for(let y=0;y<h;y+=h/3){c.fillStyle=relief?'#454545':'rgba(38,15,12,.38)';c.fillRect(0,y,w,3);c.fillStyle=relief?'#c9c9c9':'rgba(246,189,171,.14)';c.fillRect(0,y+3,w,3)}
  };
  const roofM=M('#ffffff',{map:canvasTex(roofDraw(false),256,256,true,true),bumpMap:canvasTex(roofDraw(true),256,256,false,true),bumpScale:.045,metalness:.13,roughness:.64,side:THREE.DoubleSide});
  const roofFace=(pts)=>{const a=new THREE.Vector3(...pts[0]),u=new THREE.Vector3(...pts[1]).sub(a).normalize(),d=new THREE.Vector3(...pts[2]).sub(a);d.addScaledVector(u,-d.dot(u)).normalize();
   const pos=[],uv=[];for(let i=1;i<pts.length-1;i++)for(const p of[pts[0],pts[i],pts[i+1]]){const q=new THREE.Vector3(...p).sub(a);pos.push(...p);uv.push(q.dot(u)/1.2,q.dot(d)/1.05)}
   g.add(new THREE.Mesh(geoFrom(pos,uv),roofM))};
  const fr=(u,d)=>{const s=u-F.L/2,p=F.at(-F.L/2+u,-d);return p};
  const hip=(u0,u1,d0,d1,rh,extraU=0,extraD=0)=>{const o=.5,A=fr(u0-o,d0-o),B=fr(u1+o+extraU,d0-o),C=fr(u1+o+extraU,d1+o+extraD),D=fr(u0-o,d1+o+extraD),y=y0+HW+.02,v=(p,h=0)=>[p[0],y+h,p[1]];const lu=u1-u0,ld=d1-d0,hw=Math.min(lu,ld)/2;
   const[r1,r2]=lu>=ld?[fr(u0+hw,(d0+d1)/2),fr(u1-hw,(d0+d1)/2)]:[fr((u0+u1)/2,d0+hw),fr((u0+u1)/2,d1-hw)];const R1=v(r1,rh),R2=v(r2,rh);
   if(lu>=ld){roofFace([v(A),v(B),R2,R1]);roofFace([v(C),v(D),R1,R2]);roofFace([v(B),v(C),R2]);roofFace([v(D),v(A),R1])}
   else{roofFace([v(A),v(B),R1]);roofFace([v(C),v(D),R2]);roofFace([v(B),v(C),R2,R1]);roofFace([v(D),v(A),R1,R2])}};
  // Крыло у двора не прямоугольное: прежний карниз не закрывал угол контура P.
  // Удлиняем лишь свес с тыльной стороны; конёк и первый вальмовый объём прежние.
  hip(0,21.2,0,7.4,1.3);hip(0,11,0,20.7,1.45,.5,.3);
  for(const[u,d]of[[6,4.2],[16,4.2],[5,14]]){const p=fr(u,d);bx(g,.6,1.2,.6,trim,p[0],y0+HW+1.2,p[1],F.ry);bx(g,.8,.14,.8,plinth,p[0],y0+HW+1.85,p[1],F.ry)}
  g.name='music-school-krasnaya-65';done(g);foot.push(P);globeAt(...F.at(-7,5.2),3.6);globeAt(...F.at(9,5.2),3.6);
  // тротуар перед фасадами и дорожка от проезда к крыльцу с белыми бордюрами
  pave([F.at(-F.L/2-1.5,0),F.at(F.L/2+1,0),F.at(F.L/2+1,4.4),F.at(-F.L/2-1.5,4.4)]);pave([E[5].at(-E[5].L/2,0),E[5].at(E[5].L/2,0),E[5].at(E[5].L/2+1.5,3.2),E[5].at(-E[5].L/2,3.2)]);
  pave([F.at(-1.8,4.4),F.at(1.8,4.4),F.at(1.8,7.6),F.at(-1.8,7.6)],false);ribbon([F.at(-1.9,4.6),F.at(-1.9,7.4)],.22,.2,curbB,2);ribbon([F.at(1.9,4.6),F.at(1.9,7.4)],.22,.2,curbB,2)
   
  {const g=new THREE.Group(),white=M('#e9e8e2',{roughness:.85}),urn=M('#3a2a28',{roughness:.6,metalness:.3}),leaf=M('#3f6a2e',{roughness:.95,flatShading:true}),yu=M('#5d7c46',{roughness:.8}),fl=['#c2356b','#e8e4f0','#d23b2e','#8c4bb0'].map(c=>M(c,{roughness:.9}));
   const put=(geo,m,x,z,y,sy=1,rx=0,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,H(x,z)+y,z);o.scale.y=sy;o.rotation.order='YXZ';o.rotation.set(rx,ry,0);g.add(o)};
   const box=new THREE.BoxGeometry(1,1,1),bush=new THREE.IcosahedronGeometry(1,1);
   for(let s=-10.6;s<11;s+=2.3){if(Math.abs(s)<2.4)continue;const[x,z]=F.at(s,6.7);const o=new THREE.Mesh(box,white);o.scale.set(1.9,.3,.24);o.position.set(x,H(x,z)+.2,z);o.rotation.y=F.ry;g.add(o)}
   [-8.6,-6.4,-4.2,-2.6,2.6,4.4,6.6,8.8].forEach((s,i)=>{const[x,z]=F.at(s,5.9),h=H(x,z);
    if(i%3===2){cyl(g,.16,.22,.3,8,urn,x,h+.25,z);cyl(g,.42,.18,.34,10,urn,x,h+.56,z)}else{const o=new THREE.Mesh(box,white);o.scale.set(.8,.5,.55);o.position.set(x,h+.33,z);o.rotation.y=F.ry;g.add(o)}
    for(let k=0;k<5;k++){const q=F.at(s+(k-2)*.13,5.9+(k%2)*.14-.07),o=new THREE.Mesh(bush,k%2?leaf:fl[i%4]);o.scale.setScalar(.14);o.position.set(q[0],h+(i%3===2?.82:.66),q[1]);g.add(o)}});
   for(const s of[-9.8,-5.3,5.4,10.4]){const[x,z]=F.at(s,5);(globalThis.floraSpots??=[]).push(['maple',x,z,s<-9?8.5:6.5])}
   [-9,-6.5,-4,-1.5,1,3.5,6].forEach((s,i)=>{const[x,z]=E[5].at(s,4.8);if(i%2){for(let k=0;k<26;k++){const a=k*2.39996,t=.2+(k%7)/7*1.05,cg=new THREE.ConeGeometry(.05,.85,4);cg.translate(0,.42,0);put(cg,yu,x,z,.45,1,t,a)}}else put(new THREE.ConeGeometry(.36,1.5,7),leaf,x,z,.85)});
   done(g)}}

  
 {const g=new THREE.Group();
  const white=M('#e6e8ea',{roughness:.6}),black=M('#1d1f24',{roughness:.55}),dark=M('#4a4f57',{roughness:.7}),beige=M('#c9b7a4',{roughness:.9}),brown=M('#8d7260',{roughness:.8}),green=M('#4f6b3a',{roughness:.7}),leaf=M('#3f6a2e',{roughness:.95,flatShading:true}),pot=M('#dcdad2',{roughness:.9});
  const pane=GM('#55697a','#ffd9a0',.35);pane.roughness=.15;pane.metalness=.35;
  const lw=(s,t)=>[-375+.5*s-.866*t,-456+.866*s+.5*t];
  // коробка со своими осями: x вправо (глядя на фасад), z наружу от фасада
  const house=(P,c,ry,w,d,h,wall)=>{const ys=P.map(p=>H(...p)),lo=Math.min(...ys)-.3,y=Math.max(...ys)+.2,h0=new THREE.Group();h0.position.set(c[0],y,c[1]);h0.rotation.y=ry;g.add(h0);foot.push(P);
   const b=(bw,bh,bd,m,x,yy,z,a=0)=>bx(h0,bw,bh,bd,m,x,yy,z,a),q=(pw,ph,m,x,yy,z,a=0)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),m);o.position.set(x,yy,z);o.rotation.y=a;h0.add(o)};
   b(w,h+y-lo,d,wall,0,(h-(y-lo))/2,0);return{b,q,h0}};
  const glass=(q,b,x,z,w,h,y0=.35,n=3,a=0)=>{const ex=Math.cos(a),ez=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a);q(w,h,pane,x+nx*.03,y0+h/2,z+nz*.03,a);for(let i=0;i<=n;i++){const u=-w/2+w*i/n;b(.07,h,.07,white,x+ex*u+nx*.05,y0+h/2,z+ez*u+nz*.05,a)}for(const yy of[y0,y0+h*.72,y0+h])b(w,.07,.08,white,x+nx*.05,yy,z+nz*.05,a)};
  const sign=(w,h,draw)=>signMat(w,h,draw,.45);
  const lines=(bg,fg,a,pa,t,pt)=>c=>{const W=c.canvas.width,H_=c.canvas.height;c.fillStyle=bg;c.fillRect(0,0,W,H_);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=`800 ${pa}px "Golos Text",Arial,sans-serif`;c.fillText(a,W/2,t?H_*.36:H_/2,W*.92);if(t){c.font=`700 ${pt}px "Golos Text",Arial,sans-serif`;c.fillText(t,W/2,H_*.77,W*.92)}};
  const tub=(h0,x,z)=>{cyl(h0,.34,.26,.45,10,pot,x,.02,z);cyl(h0,0,.3,.85,7,leaf,x,.66,z)};
  const rectS=(s0,s1,t0,t1)=>[lw(s0,t0),lw(s1,t0),lw(s1,t1),lw(s0,t1)];
  // «Таше» (TASCHE) слева и «Анакон» (ANACONDA) справа под общим навесом, торец на Красную — белые и чёрные полосы и «МОЖНО»
  {const W=9.1,D=9,{b,q,h0}=house(rectS(8.5,17.6,17,26),lw(13.05,21.5),2.0944,W,D,4.3,white),z=D/2;
   b(W+1,.18,D+1,white,0,4.36,0);b(W+.6,.12,D+.6,dark,0,4.5,0);
   glass(q,b,-2.55,z,3.5,2.6);glass(q,b,2.55,z,3.5,2.6);
   for(const x of[-W/2+.15,-.55,.55,W/2-.15])b(.26,4.2,.16,black,x,2.1,z+.06);
   q(3.7,1,sign(444,120,lines('#e9ecee','#1f3f8f','TASCHE',60,'салон красивых сумок',34)),-2.55,3.6,z+.1);
   q(3.7,1,sign(444,120,lines('#e9ecee','#1f3f8f','ANACONDA',60,'сумок',34)),2.55,3.6,z+.1);
   q(.9,.9,sign(128,128,c=>{c.fillStyle='#e9ecee';c.fillRect(0,0,128,128);c.strokeStyle='#1f3f8f';c.lineWidth=9;c.beginPath();for(let a=0;a<19;a+=.25){const r=58-a*2.7;c.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}c.stroke()}),0,3.6,z+.16);
   q(1.2,.55,sign(160,72,lines('#c8262c','#fff','SALE',52)),3.5,1.5,z+.12);q(1.3,.6,sign(160,72,lines('#c8262c','#fff','-20%',48)),-3.3,1.7,z+.12);
   const xr=W/2;for(const u of[-2.9,-1.6,-.3])b(.14,4.2,.55,black,xr+.04,2.1,u);
   glass(q,b,xr,2.6,2.6,2.6,.35,2,Math.PI/2);glass(q,b,xr,-3.9,.9,2.4,.35,1,Math.PI/2);
   q(1.9,.45,sign(240,56,lines('#14142a','#b9c6ff','МОЖНО',44)),xr+.34,2.35,-1.6,Math.PI/2);
   for(const x of[-4.1,-1.1,1.1,4.1])tub(h0,x,z+.8)}
   
  {const W=8,D=9,{b,q,h0}=house(rectS(19.6,27.6,18.1,27.1),lw(23.6,22.6),2.0944,W,D,3.9,white),z=D/2;
   b(W+.4,.18,D+.4,white,0,3.98,0);glass(q,b,-.55,z,6.2,2.5,.35,6);glass(q,b,W/2,.8,6,2.5,.35,4,Math.PI/2);b(1.3,4.6,.2,black,3.2,2.3,z+.05);
   q(5.2,.8,sign(520,80,lines('#2f4f9e','#fff','МОДА МИКС',60)),-.55,3.42,z+.1);
   ['#3b78b8','#7aa83c','#3b78b8'].forEach((c,i)=>q(.9,.55,M(c,{roughness:.6}),-2.9+i*2.3,2.35,z+.1));
   for(const x of[-3.2,2.1])tub(h0,x,z+.8)}
  // «Бьюти» и Scarlett: бежевый магазин дальше по Красной, два крыльца и навесы
  {const kw=(a,v)=>[-375-.894*a+.447*v,-456+.447*a+.894*v];const W=11,D=8,{b,q,h0}=house([kw(46,10),kw(57,10),kw(57,18),kw(46,18)],kw(51.5,14),-2.6779,W,D,4.6,beige),z=D/2;
   b(W+.3,.22,D+.3,brown,0,4.7,0);for(const x of[-W/2+.15,.2,W/2-.15])b(.34,4.6,.12,brown,x,2.3,z+.04);
   glass(q,b,-3.7,z,2.3,1.9,.9,3);glass(q,b,3.7,z,2.3,1.9,.9,3);
   for(const x of[-1.3,1.7]){glass(q,b,x,z,1,2.25,.5,1);for(let i=0;i<3;i++)b(1.9,.17,.34,pot,x,.45-i*.17,z+.3+i*.32);for(const k of[-.85,.85])b(.05,1,.05,dark,x+k,.75,z+.8)}
   for(const x of[-2.6,2.7]){const r=b(4,.1,1,green,x,3.05,z+.45);r.rotation.x=.3}
   q(3.4,1,sign(408,120,lines('#a8916f','#23307a','Бьюти',80)),-2.8,3.8,z+.12);q(2.6,.9,sign(330,114,lines('#f2efe8','#141414','Scarlett',70)),2.7,3.8,z+.12)}
  // низкое ограждение по газону вдоль Ленина — только после перехода, в сторону от Красной
  {const im=M('#1f3a2c',{metalness:.5,roughness:.5}),P=(s)=>lw(s,6.7),ry=Math.atan2(-.866,.5);
   /* n17: ограда целиком внутри островка (32,2–37 м), раньше торчала на асфальт стоянки */for(let s=32.2;s<36.5;s+=1.6){const[x,z]=P(s+.8),y=H(x,z)+.1;bx(g,1.6,.05,.05,im,x,y+.68,z,ry);bx(g,1.6,.05,.05,im,x,y+.18,z,ry);for(let i=0;i<=8;i++){const[a,c]=P(s+i*.2),end=i===0||i===8;bx(g,.03,end?.8:.6,.03,im,a,H(a,c)+(end?.5:.45),c,ry)}}}
  done(g)}

  
 {let smS=4561;const smR=()=>(smS=(smS*48271)%2147483647)/2147483647;
  // локальные оси фасада: s — вправо вдоль фасада (от восточного угла), d — наружу, к площади
  const smU=[-.72,.694],smN=[-.694,-.72],smE=[-339,-504],smRy=Math.atan2(smN[0],smN[1]);
  const W=(s,d)=>[smE[0]+smU[0]*s+smN[0]*d,smE[1]+smU[1]*s+smN[1]*d];
  const P=[[-365,-479],[-358,-469],[-330,-486],[-339,-504],[-354,-488]].map(p=>pl(...p));
  const smG=[[0,0],[5,0],[10,0],[18,0],[29,3],[36,0],[5,-17],[30,-13]].map(([s,d])=>H(...W(s,d))),low=Math.min(...smG)-.5,y0=Math.max(...smG)+.08;
  const g=new THREE.Group();
  const box=(w,h,d,m,s,y,o,ry=0,p)=>{p??=W(s,o);return bx(g,w,h,d,m,p[0],y0+y,p[1],smRy+ry)};
  // стекло: лист = 8 секций по горизонтали и 4 ряда по 1,2 м; стальные горизонтали — светлые
  const glassMat=(sec,vert)=>{const mk=night=>{let q=sec*977;const r=()=>(q=(q*48271)%2147483647)/2147483647;const t=canvasTex((c,w,h)=>{const cw=w/8,rh=h/4;c.fillStyle=night?'#000':'#515861';c.fillRect(0,0,w,h);
     for(let j=0;j<4;j++)for(let i=0;i<8;i++){const v=r();if(night){/* дежурный свет: тусклые полосы по этажам */c.fillStyle=`rgb(${j%2?20+v*26|0:10+v*14|0},${j%2?19+v*22|0:11+v*14|0},${j%2?18+v*14|0:15+v*16|0})`;c.fillRect(i*cw+1,j*rh+5,cw-2,rh-10);continue}
      const gr=c.createLinearGradient(0,j*rh,0,(j+1)*rh);gr.addColorStop(0,`rgb(${90+v*16|0},${100+v*16|0},${110+v*16|0})`);gr.addColorStop(1,`rgb(${60+v*14|0},${67+v*14|0},${76+v*14|0})`);c.fillStyle=gr;c.fillRect(i*cw,j*rh,cw,rh)}
     if(!night){c.fillStyle=vert;for(let i=0;i<8;i++)c.fillRect(i*cw,0,2,h);c.fillStyle='#b7c0c8';for(let j=0;j<4;j++){c.fillRect(0,j*rh,w,4);c.fillStyle='#8b959f';c.fillRect(0,j*rh+rh*.3,w,1);c.fillStyle='#b7c0c8'}}},512,512);t.anisotropy=8;return t};
    const m=M('#ffffff',{map:mk(false),emissive:0xffffff,emissiveMap:mk(true),emissiveIntensity:0,roughness:.2,metalness:.28,side:THREE.DoubleSide});m.userData.k=2.2/* nt2 */;glowM.push(m);return m};
  const glass=glassMat(9.6,'#343a42'),glassT=glassMat(7.2,'#aab4bd');
  const white=M('#e7e9ea',{roughness:.45,metalness:.2,side:THREE.DoubleSide}),steel=M('#9aa3ab',{metalness:.6,roughness:.35}),dark=M('#2c3138',{roughness:.6}),panel=M('#8d9399',{roughness:.55,metalness:.3,side:THREE.DoubleSide}),roof=M('#63676b',{roughness:.95,side:THREE.DoubleSide}),
   clear=M('#bcd4e0',{transparent:true,opacity:.3,roughness:.1,metalness:.4,side:THREE.DoubleSide,depthWrite:false});
  // лента по ломаной (s,d): стена от ya до yb
  const strip=(path,ya,yb,m,du=9.6)=>{const p=[],u=[];let l=0;for(let i=0;i<path.length-1;i++){const a=W(...path[i]),b=W(...path[i+1]),L=Math.hypot(b[0]-a[0],b[1]-a[1]),u0=l/du,u1=(l+L)/du,v0=ya/4.8,v1=yb/4.8;
    p.push(a[0],y0+ya,a[1],b[0],y0+ya,b[1],b[0],y0+yb,b[1],a[0],y0+ya,a[1],b[0],y0+yb,b[1],a[0],y0+yb,a[1]);u.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);l+=L}
   const o=new THREE.Mesh(geoFrom(p,u),m);g.add(o)};
  const lid=(path,y,m)=>{const B=[];for(const p of polyTris(path.map(q=>W(...q)),60))B.push(p[0],y0+y,p[1]);g.add(new THREE.Mesh(geoFrom(B,B.filter((_,i)=>i%3!==1).map(v=>v/6)),m))};
  const arc=(cs,cd,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cs+r*Math.cos(a),cd+r*Math.sin(a)]});
  const wave=s=>.9*Math.sin((s-4)/15*2*Math.PI);
  const sideE=[[5.2,-17],[.2,-3.8]],corner=arc(4,-3.8,3.8,Math.PI,Math.PI/2,10),wav=Array.from({length:31},(_,i)=>{const s=4+i*.5;return[s,wave(s)]});
  const front=[...sideE,...corner.slice(1),...wav.slice(1)],H1=16.8,H2=20.8;
  // корпус: восточный бок, скруглённый угол и волна — до террасы; правее — уступ до верха
  strip(front,.35,H1,glass);strip([[19,0],[19,-1.3],[27,-1.3]],.35,H2,glass);
  strip(sideE,.35,5,panel);for(let i=0;i<=14;i++){const t=i/14;box(.07,4.65,.07,dark,0,2.68,0,0,W(5.2-5*t-.09,-17+13.2*t))}
  strip(front,low-y0,.35,dark);strip([[19,0],[19,-1.3],[27,-1.3]],low-y0,.35,dark);
  const back=[[31,-6],[30,-13],[5.2,-17]];strip(back,low-y0,.35,dark);strip(back,.35,H2,glass);
  // белые парапеты (двойная полка) и крыши
  const rim=(path,y)=>{const out=path.map(([s,d],i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],ds=b[0]-a[0],dd=b[1]-a[1],l=Math.hypot(ds,dd)||1;return[s-dd/l*.22,d+ds/l*.22]});
   strip(out,y-.15,y+.6,white);for(let i=0;i<path.length-1;i++)for(const yy of[y-.15,y+.6])lid([path[i],path[i+1],out[i+1],out[i]],yy,white)};
  rim(front,H1);rim([[19,-1.3],[27,-1.3]],H2);rim(back,H2);
  const deck=[...front,[19,-4.5],[5,-4.5],[3,-12]];lid(deck,H1+.45,roof);
  // отступающий верхний этаж за террасой
  const up=[[1.6,-9],[4,-4.5],[19,-4.5],[19,-1.3]];strip(up,H1,H2,glass);rim(up,H2);lid([[5.2,-17],[1.6,-9],[4,-4.5],[19,-4.5],[19,-1.3],[27,-1.3],[31,-6],[30,-13]],H2+.35,roof);
  // стеклянное ограждение террасы
  const rail=[...corner.slice(4),...wav.slice(1)].map(([s,d])=>[s,d-.25]);strip(rail,H1+.6,H1+1.55,clear);
  rail.forEach(([s,d],i)=>{if(i%3===0)box(.06,1.05,.06,steel,s,H1+1.1,d);if(i)ribbonRail(rail[i-1],[s,d],H1+1.6)});
  function ribbonRail(a,b,y){const A=W(...a),B=W(...b),o=bx(g,Math.hypot(B[0]-A[0],B[1]-A[1])+.04,.06,.07,steel,(A[0]+B[0])/2,y0+y,(A[1]+B[1])/2,Math.atan2(-(B[1]-A[1]),B[0]-A[0]))}
  // круглая стеклянная надстройка слева на крыше
  {const c=W(7,-9);cyl(g,3,3,2.2,28,clear,c[0],y0+H2+1.45,c[1]);cyl(g,3.3,3.3,.3,28,white,c[0],y0+H2+2.65,c[1]);for(let i=0;i<14;i++){const a=i/14*6.283;bx(g,.07,2.2,.07,steel,c[0]+Math.cos(a)*3,y0+H2+1.45,c[1]+Math.sin(a)*3)}}
  // цилиндрическая башня: низ уже, верх нависает
  {const c=W(29.5,-3.5),tube=(r,ya,yb,m,du)=>{const geo=new THREE.CylinderGeometry(r,r,yb-ya,56,1,true),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.round(6.2832*r/du),(ya+uv.getY(i)*(yb-ya))/4.8);const o=new THREE.Mesh(geo,m);o.position.set(c[0],y0+(ya+yb)/2,c[1]);g.add(o)};
   tube(5.1,.35,9.8,glassT,7.2);tube(5.6,9.8,21.8,glassT,7.2);tube(5.14,low-y0,.35,dark,7.2);
   cyl(g,5.82,5.82,.42,56,white,c[0],y0+9.85,c[1]);cyl(g,5.85,5.85,.3,56,white,c[0],y0+21.75,c[1]);cyl(g,5.7,5.85,.45,56,white,c[0],y0+22.12,c[1]);cyl(g,5.2,5.2,.12,40,roof,c[0],y0+22.38,c[1]);blockFoot(c[0],c[1],5.4,16)}
   
  {const c=W(29.5,-3.5),fm=M('#aab3bc',{metalness:.5,roughness:.4}),geo=new THREE.BoxGeometry(.07,1,.09),list=[];
   for(const[r,ya,yb,n]of[[5.13,.35,9.65,30],[5.63,10.05,21.6,34]])for(let i=0;i<n;i++){const a=i/n*6.2832;list.push([c[0]+Math.sin(a)*r,y0+(ya+yb)/2,c[1]+Math.cos(a)*r,a,yb-ya])}
   const im=new THREE.InstancedMesh(geo,fm,list.length),o=new THREE.Object3D();list.forEach(([x,y,z,a,h],i)=>{o.position.set(x,y,z);o.rotation.y=a;o.scale.set(1,h,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.receiveShadow=true;LM.add(im)}
   
  {const lm=M('#dfe3e6',{roughness:.4,emissive:0xf2f7ff,emissiveIntensity:0});lm.userData.k=2.6;glowM.push(lm);const list=[];
   const along=(path,y,step)=>{let rest=0;for(let i=1;i<path.length;i++){const a=W(...path[i-1]),b=W(...path[i]),L=Math.hypot(b[0]-a[0],b[1]-a[1]);let t=rest;for(;t<L;t+=step)list.push([a[0]+(b[0]-a[0])*t/L,y0+y,a[1]+(b[1]-a[1])*t/L]);rest=t-L}};
   along(front,H1+.72,2.2);along(up,H2+.72,2.2);
   const c=W(29.5,-3.5);for(let i=0;i<20;i++){const a=i/20*6.2832;list.push([c[0]+Math.sin(a)*5.75,y0+22.45,c[1]+Math.cos(a)*5.75])}
   const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.12,8,6),lm,list.length),o=new THREE.Object3D();list.forEach((p,i)=>{o.position.set(...p);o.updateMatrix();im.setMatrixAt(i,o.matrix)});LM.add(im)}
   
  {const c=W(29.5,-3.5);const sm=signMat(512,256,q=>{const gr=q.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#2a62b8');gr.addColorStop(.55,'#8fc4ee');gr.addColorStop(.56,'#1f4f7e');gr.addColorStop(1,'#123252');q.fillStyle=gr;q.fillRect(0,0,512,256);
     q.fillStyle='#e9f3fb';for(const[x,y,r]of[[90,60,26],[130,52,34],[170,66,22],[370,40,20],[402,46,28]]){q.beginPath();q.arc(x,y,r,0,7);q.fill()}q.strokeStyle='#d8e6f2';q.lineWidth=9;q.beginPath();q.moveTo(0,172);q.quadraticCurveTo(256,96,512,172);q.stroke();q.lineWidth=4;for(let x=40;x<512;x+=48){q.beginPath();q.moveTo(x,140+Math.abs(x-256)*.12);q.lineTo(x,200);q.stroke()}q.fillStyle='#d8e6f2';q.fillRect(0,196,512,9)},.9,{side:THREE.DoubleSide});
   const sc=new THREE.Mesh(new THREE.CylinderGeometry(5.34,5.34,3.5,20,1,true,-.72,1.16),sm);sc.position.set(c[0],y0+7.3,c[1]);g.add(sc);
   const fr=M('#22262b',{roughness:.6,side:THREE.DoubleSide});for(const y of[5.47,9.13]){const q=new THREE.Mesh(new THREE.CylinderGeometry(5.38,5.38,.18,20,1,true,-.74,1.2),fr);q.position.set(c[0],y0+y,c[1]);g.add(q)}}
  // тёплый свет первого этажа ночью
  {const m=M('#515861',{transparent:true,opacity:.12,emissive:0xffc988,emissiveIntensity:0,depthWrite:false,side:THREE.DoubleSide});m.userData.k=.18;glowM.push(m);strip(wav.map(([s,d])=>[s,d+.05]),.6,3.3,m);strip([[19,-1.24],[25,-1.24]],.6,3.3,m)}
  // белая дверь и тёмная витрина первого этажа
  {const s=22.3,d=-1.3;box(1.9,2.85,.08,white,s,1.62,d+.06);for(const k of[-.42,.42])box(.68,2.35,.04,glass,s+k,1.52,d+.12);box(1.7,.28,.04,glass,s,2.86,d+.12);for(const k of[-.12,.12])box(.05,.45,.07,steel,s+k,1.35,d+.17);box(2.3,.2,1,dark,s,.1,d+.55)}
  // буквы «СМОЛЕВИЧИ» по кромке волны: каждая — отдельная плоскость по касательной
  {const letter=(ch,w,h,big)=>signMat(w,h,c=>{c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='alphabetic';c.font=`900 ${big?h*1.05:h*1.12}px Georgia,"Times New Roman",serif`;c.lineJoin='round';const t=(x,y)=>{c.strokeStyle='#3a4048';c.lineWidth=12;c.strokeText(ch,x,y,w-14);c.fillStyle='#f6f7f8';c.fillText(ch,x,y,w-14)};t(w/2,h*.86);
      c.fillStyle='#f6f7f8';if(!big){c.fillRect(w*.08,h*.84,w*.2,h*.07);c.fillRect(w*.72,h*.84,w*.2,h*.07)}else{c.beginPath();c.arc(w*.58,h*.5,w*.08,0,7);c.fill()}},1.0,{alphaTest:.4,side:THREE.DoubleSide});
   let s=7.4;[...'СМОЛЕВИЧИ'].forEach((ch,i)=>{const big=i===0,w=big?1.75:ch==='М'?1.25:1.05,h=big?2.7:1.85;const sm=s+w/2,a=W(sm-.3,wave(sm-.3)+.55),b=W(sm+.3,wave(sm+.3)+.55);const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),letter(ch,big?192:128,big?296:224,big));
    q.position.set((a[0]+b[0])/2,y0+H1-.1+h/2,(a[1]+b[1])/2);q.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);g.add(q);s+=w+.03});
   const arms=signMat(160,192,c=>{c.clearRect(0,0,160,192);const sh=()=>{c.beginPath();c.moveTo(8,8);c.lineTo(152,8);c.lineTo(152,110);c.quadraticCurveTo(140,165,80,186);c.quadraticCurveTo(20,165,8,110);c.closePath()};sh();c.save();c.clip();c.fillStyle='#c8333a';c.fillRect(0,0,80,192);c.fillStyle='#2f86c4';c.fillRect(80,0,80,192);c.restore();sh();c.strokeStyle='#eef0f2';c.lineWidth=7;c.stroke();
     c.lineWidth=9;c.beginPath();c.moveTo(44,45);c.lineTo(44,130);c.moveTo(22,70);c.lineTo(66,105);c.moveTo(66,70);c.lineTo(22,105);c.stroke();c.fillStyle='#e8c24a';c.beginPath();c.arc(116,82,22,0,7);c.fill();c.fillRect(106,96,20,42)},.6,{alphaTest:.4,side:THREE.DoubleSide});
   const a=W(s+.2,wave(s+.2)+.55),b=W(s+1.5,wave(s+1.5)+.55),q=new THREE.Mesh(new THREE.PlaneGeometry(1.45,1.75),arms);q.position.set((a[0]+b[0])/2,y0+H1+.8,(a[1]+b[1])/2);q.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);g.add(q);
   for(let t=8;t<s;t+=1.5)box(.08,.08,.8,dark,t,H1+.3,wave(t)+.15)}
  // щит пиццерии над верхним этажом и надпись на стекле внизу
  const sic=(bg,w,h)=>c=>{c.clearRect(0,0,w,h);if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.13)';for(let x=6;x<w;x+=22)c.fillRect(x,0,5,h)}c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=6;c.beginPath();c.moveTo(w*.08,h*.25);c.lineTo(w*.22,h*.3);c.lineTo(w*.16,h*.78);c.closePath();c.stroke();for(const[x,y]of[[.14,.38],[.17,.52]]){c.beginPath();c.arc(w*x,h*y,h*.04,0,7);c.fill()}
    c.textAlign='center';c.textBaseline='middle';c.font=`italic 700 ${h*.52|0}px Georgia,serif`;c.fillText('Сицилия',w*.6,h*.42,w*.66);c.font=`600 ${h*.17|0}px "Golos Text",Arial,sans-serif`;c.fillText('сеть пиццерий',w*.67,h*.8,w*.55)};
  box(9.2,2.5,.2,dark,15,H2+1.95,-2);flat(g,{ry:smRy,at:W},y0)(9,2.35,signMat(1024,268,sic('#39424d',1024,268),.9),15,H2+1.95,-1.88);for(const s of[11,19])box(.15,.8,.15,steel,s,H2+.6,-2.2);
  {const q=flat(g,{ry:smRy,at:W},y0)(4,1.15,signMat(512,148,sic(null,512,148),.8,{transparent:true,depthWrite:false}),13,4.9,wave(13)+.35);const a=W(12,wave(12)),b=W(14,wave(14));q.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0])}
  done(g);foot.push(P);foot.push([W(0,-17),W(0,1),W(35,1),W(35,-13)]);
  pave([W(5,-16.5),W(31,-13),pl(-357,-464.5),pl(-329,-482.5)],false);pave([W(0,-1.5),W(5.2,-17),pl(-329,-482.5),W(-3,-1.5)],false);

  

  {
  const lay=(B,m)=>{if(!B.p.length)return;const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)};
  const rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
  // плитка: крупные вытянутые серые клинья по светлому полю, вдоль улицы Ленина (клетка 16 × 16 м)
  const tiles=rep(canvasTex((c,w,h)=>{const k=w/16;c.fillStyle='#f2eee4';c.fillRect(0,0,w,h);
    const tri=(P,col)=>{c.fillStyle=col;for(const dx of[-16,0,16])for(const dy of[-16,0,16]){c.beginPath();P.forEach(([x,y],i)=>c[i?'lineTo':'moveTo']((x+dx)*k,(y+dy)*k));c.closePath();c.fill()}};
    tri([[0,0],[4.6,0],[2.3,13.5]],'#8d8981');tri([[3.8,16],[8.2,16],[6,3]],'#8d8981');tri([[8,6],[12.4,6],[10.2,19]],'#8d8981');tri([[11.8,12],[16.2,12],[14,-1]],'#a7a298');
    c.strokeStyle='rgba(70,65,55,.16)';c.lineWidth=1;for(let i=0;i<=32;i++){c.beginPath();c.moveTo(0,i*h/32);c.lineTo(w,i*h/32);c.stroke()}},512,512));
  const plazaP=areaPolys.plaza.find(p=>inPolyL(-350,-570,p));
  const fore=[[-393.4,-487.6],[-341.4,-514.1],[-330.8,-518.9],[-333,-510],W(1,-1.5),W(24,-1.5),W(35,-4),[-366,-473],[-393,-478]];
  // угол Ленина и Красной: газона здесь больше нет (на снимке 2010 года был), мощение продолжается от площади до кромок дорог
  const corner=[[-389.5,-477.5],[-366,-473],W(35,-4),[-356,-476],[-352.5,-473],[-354.6,-469],[-370.4,-460.6],[-372.1,-461.9],[-375.8,-461.9],[-378.9,-459.7],[-380,-458.7]];
  const A=mkB(),rot=-30.7*RAD;for(const q of[plazaP,fore,corner])if(q)drapedPoly(q,.09,5,16,A,rot);lay(A,roadMat('#a29b8e',tiles,1,.93,.5));foot.push(fore,corner);
  // мощение у памятника Кондратенко, за краем контура площади из OSM
  {const B=mkB();drapedPoly([[-365.7,-570],[-377.2,-583.7],[-381,-570],[-378,-558],[-369.4,-557.6]],.092,3,16,B,rot);lay(B,roadMat('#a29b8e',tiles,1,.93,.5))}
  const g2=new THREE.Group();
  const conc=M('#d9d6cc',{roughness:.85}),wood=M('#8a5c36',{roughness:.75}),dwood=M('#4a3327',{roughness:.8}),iron=M('#2b2f35',{metalness:.55,roughness:.45}),steel=M('#b9c0c6',{metalness:.7,roughness:.3}),whiteM=M('#eeeeea',{roughness:.6}),soil=M('#4a4038',{roughness:1});
  const green=M('#56683a',{roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-10});
  nightHooks.push(()=>green.color.set(curW?.snow?'#dfe4e8':'#56683a'));
  const box=(w,h,d,m,x,y,z,ry=0)=>bx(g2,w,h,d,m,x,y,z,ry);
  const surf=(P,off,col,rough=.9)=>{const B=mkB();drapedPoly(P,off,1.5,2,B);const tex=rep(canvasTex((c,w,h)=>{c.fillStyle='#e8e8e8';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){c.fillStyle=smR()<.5?'rgba(255,255,255,.35)':'rgba(40,40,40,.16)';c.fillRect(smR()*w,smR()*h,2,2)}},128,128));lay(B,roadMat(col,tex,1,rough,.5))};
  // бортик по контуру: h — высота над землёй; edges(i) позволяет сделать часть рёбер выше (сиденья у площади)
  const kerb=(P,h,w=.22,high=()=>false)=>P.forEach((a,i)=>{const b=P[(i+1)%P.length],D=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(D/1.2)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),hi=high(i);
    for(let j=0;j<n;j++){const t=(j+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,hh=hi?.46:h,ww=hi?.45:w;box(D/n+.03,hh+.14,ww,conc,x,H(x,z)+(hh-.14)/2,z,ry)}});
  const circ=(c,r,n=20)=>Array.from({length:n},(_,i)=>{const a=i/n*6.2832;return[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]});
  const bench=(x,z,r,back=true)=>{const y=H(x,z)+.09,at=(a,o)=>[x+Math.cos(r)*a+Math.sin(r)*o,z-Math.sin(r)*a+Math.cos(r)*o],part=(w,h,d,m,a,yy,o=0)=>{const p=at(a,o);box(w,h,d,m,p[0],y+yy,p[1],r)};
    for(const a of[-.8,.8])part(.14,.42,.55,iron,a,.21);for(const o of[-.18,0,.18])part(2,.07,.15,dwood,0,.46,o);if(back)for(const yy of[.7,.88])part(2,.12,.05,dwood,0,yy,-.3);foot.push([at(-1.1,-.4),at(1.1,-.4),at(1.1,.4),at(-1.1,.4)])};
  const flora=(k,x,z,h)=>(globalThis.floraSpots??=[]).push([k,x,z,h]);

  /* скейт-площадка: светлый бетонный овал с низкими гранями */
  const skate=[[-399.4,-519.6],[-398.6,-525],[-396.9,-529.3],[-394,-532.2],[-390.3,-533.7],[-386,-533.4],[-382.1,-531.5],[-380,-526],[-379.2,-518.2],[-379.4,-511],[-380.6,-504.9],[-383,-502],[-386.6,-501.2],[-391,-502.6],[-395.4,-506.3],[-398.4,-512.5]];
  surf(skate,.115,'#aca698',.6);kerb(skate,.1,.18);foot.push(skate);
  for(const[x,z,L]of[[-392,-525,3],[-386,-519,3.4],[-393,-513,2.6],[-386,-508,2.4]]){const y=H(x,z);box(L,.28,.55,M('#9a978f',{roughness:.7}),x,y+.24,z,1.1);box(L,.05,.07,iron,x,y+.41,z,1.1)}

  /* игровая площадка: тёмная резина с полусферами, газон-«боб» с ёлочками */
  const play=[[-379,-541],[-374,-538.6],[-369,-535],[-364.8,-530],[-363.6,-524],[-364.4,-515.5],[-366.5,-510.5],[-370,-507.8],[-375,-509.5],[-378.3,-515],[-379,-524],[-381.2,-532]];
  surf(play,.125,'#39424c',.95);// в foot не кладём: иначе не посадятся ёлки на «бобе»
  const dome=M('#3f4d5c',{roughness:.9});
  for(const[x,z,r]of[[-375.5,-529,1.2],[-372,-531.5,.8],[-367.5,-526,1],[-377,-520,.9],[-367,-516.5,1.3],[-372.5,-510.5,.9],[-376,-512.5,.7]]){const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,7,0,6.2832,0,Math.PI/2),dome);o.scale.y=.45;o.position.set(x,H(x,z)+.12,z);g2.add(o)}
  const isle=[[-375,-519.5],[-372,-522],[-368.6,-521.6],[-367.6,-520],[-369.5,-518.4],[-372,-518],[-373,-516],[-375.4,-516.6]];
  surf(isle,.17,'#63753e',1);flora('spruce',-374,-518.5,2.4);flora('spruce',-369.5,-520,2.8);
  // круглые фонари-диски
  const lampM=M('#e9edf0',{emissive:'#dfeaff',emissiveIntensity:0,roughness:.5});lampM.userData.k=2;glowM.push(lampM);
  for(const[x,z,h]of[[-377.5,-526,4.6],[-372,-514,3.9],[-366.5,-521,4.2]]){const y=H(x,z);cyl(g2,.07,.09,h,8,iron,x,y+h/2,z);(globalThis.poolSpots??=[]).push([x,z,h]);const d=new THREE.Group();d.position.set(x,y+h+.1,z);d.rotation.set(.25,0,.18);cyl(d,.85,.85,.1,20,iron,0,0,0);cyl(d,.74,.74,.04,20,lampM,0,-.07,0);g2.add(d)}

  /* навес с качелями на белых опорах и деревянные ступени-амфитеатр у дальнего конца */
  {const a=[-390.6,-533.3],b=[-374,-541.8],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]],ry=Math.atan2(-u[1],u[0]);// n — к площадке (юг)
   const q=(s,o)=>[a[0]+u[0]*s+n[0]*o,a[1]+u[1]*s+n[1]*o];const y=Math.max(H(...a),H(...b),H(...q(L/2,0)))+.1;
   const deck=[q(-.5,-1.6),q(L+.5,-1.6),q(L+.5,1.9),q(-.5,1.9)];{const c=q(L/2,.15);box(L+1,.5,3.5,dwood,c[0],y-.2,c[1],ry)}foot.push(deck);
   {const c=q(L/2,0);box(L+.8,.28,3.2,whiteM,c[0],y+3.9,c[1],ry)}
   for(let i=0;i<=5;i++){const c=q(.4+i*(L-.8)/5,-.6);box(.5,2.6,.5,whiteM,c[0],y+2.55,c[1],ry);box(.56,1.25,.56,dwood,c[0],y+.65,c[1],ry)}
   const nest=M('#2f5fae',{roughness:.7});
   for(const i of[1,3]){const s=.4+(i+.5)*(L-.8)/5,c=q(s,-.6);const t=new THREE.Mesh(new THREE.TorusGeometry(.6,.11,8,20),nest);t.rotation.x=Math.PI/2;t.position.set(c[0],y+.75,c[1]);g2.add(t);
     for(const k of[-.5,.5]){const p=q(s+k,-.6);cyl(g2,.015,.015,3,4,iron,p[0],y+2.25,p[1])}}
   // амфитеатр: три яруса у западного конца, лицом к площадке
   for(let k=0;k<3;k++){const c=q(3,3.4-k*.75);box(6.4,.4*(k+1)+.4,.75,wood,c[0],y+.2*(k+1)-.3,c[1],ry)}
   foot.push([q(-.4,1.9),q(6.4,1.9),q(6.4,3.9),q(-.4,3.9)])}

  /* «парящий» туманный фонтан: волнистая труба на тонких стойках, тёмная волна в плитке и круглые решётки */
  {const P0=[[-352.5,-537.8],[-356.5,-536.4],[-359.4,-533.6],[-358.6,-528.4],[-356,-525],[-357.2,-521.6],[-360.2,-519],[-363,-515.6],[-361.8,-511.6],[-362.8,-508.4]];
   const cur=new THREE.CatmullRomCurve3(P0.map(([x,z])=>new THREE.Vector3(x,H(x,z)+3.1,z)));
   const wave=cur.getSpacedPoints(30).map(p=>[p.x,p.z]);const B=mkB();ribbon(wave,3.6,.1,B,3.6);const wt=rep(canvasTex((c,w,h)=>{c.fillStyle='#d8d8d8';c.fillRect(0,0,w,h);c.strokeStyle='rgba(50,50,50,.35)';for(let i=0;i<=8;i++){c.strokeRect(i*16,0,0,h);c.strokeRect(0,i*16,w,0)}},128,128));lay(B,roadMat('#8e8b84',wt,1,.7,.8));
   g2.add(new THREE.Mesh(new THREE.TubeGeometry(cur,90,.11,8,false),steel));
   cur.getSpacedPoints(9).forEach((p,i)=>{if(i===4)return;const t=cur.getTangentAt(i/9);for(const k of(i%2?[-.45,0,.45]:[0,.35])){const x=p.x+t.x*k,z=p.z+t.z*k,y=H(x,z);cyl(g2,.028,.028,p.y-y,6,steel,x,(p.y+y)/2,z)}});
   const grate=M('#3a3f46',{metalness:.5,roughness:.45});
   for(const[x,z,r]of[[-355,-532,.9],[-362,-530,.7],[-353,-525.5,.8],[-361.5,-524,.6],[-357,-516,.9],[-365,-512,.6],[-359,-509.5,.7]])cyl(g2,r,r,.05,20,grate,x,H(x,z)+.11,z);
   blockFoot(-358,-529,2.4,10);blockFoot(-359.5,-517,2.4,10);flora('birch',-353,-533.5,9);flora('birch',-353.5,-519,10);flora('birch',-350.5,-526,9)}
  // приподнятые тёмные клумбы со скамьями по восточному краю
  for(const[x,z]of[[-345.5,-539],[-344.6,-532],[-343.6,-525],[-342.4,-518.5]]){const y=H(x,z),r=Math.PI/2-.14;box(4.2,.55,1.7,dwood,x,y+.28,z,r);box(3.9,.08,1.45,soil,x,y+.58,z,r);bench(x-1.4,z-.2,r+Math.PI,false);blockFoot(x,z,1.6,8)}

  /* газоны у игровой и вдоль Ленина с белыми бортиками; дорожки через газон плитами */
  const lawn=(P,o={})=>{surf(P,.14,'#63753e',1);kerb(P,o.h??.14,.2,o.hi)};
  lawn([[-397.5,-547.6],[-388.8,-551],[-375,-548.6],[-375,-545],[-391.7,-537.8],[-397.5,-540.6]]);
  lawn([[-405.5,-531],[-401.6,-537.4],[-400.4,-528.5],[-400.8,-514],[-397.2,-505.4],[-399.6,-501.4],[-405.4,-513]]);
  for(const[x,z]of[[-394,-544],[-386,-545.5],[-379,-546.5]])for(let i=-4;i<=4;i++)box(1.9,.06,.45,conc,x+i*.36,H(x+i*.36,z+i*.72)+.17,z+i*.72,.45);
  for(const[x,z,h]of[[-396,-542.5,5],[-389,-547,4],[-381,-545,3.5],[-403,-527,5],[-402.5,-516,4.5]])flora('maple',x,z,h);
  // боскеты вдоль Ленина: газон, хвойные, край у площади — высокий бортик-сиденье
  const bedA=[[-402.8,-640.3],[-397.2,-642.4],[-383.1,-624.1],[-384.7,-619.9],[-387.8,-619.4],[-395.7,-629.4]],
        bedB=[[-380.5,-611.1],[-377.9,-610.1],[-366.9,-602.2],[-363.3,-586.5],[-365.3,-586],[-372.7,-599],[-377.9,-604.8]],
        bedC=[[-382.6,-659],[-372.7,-658.6],[-368.5,-655.4],[-367.2,-639.6],[-370,-638.8],[-373.7,-640],[-377.4,-636.6],[-382.4,-640.6]];
  lawn(bedA,{hi:i=>i===1||i===2});lawn(bedB,{hi:i=>i===1||i===2});lawn(bedC,{hi:i=>i>=3&&i<=5});
  for(const[x,z]of[[-397,-637],[-393,-631.5],[-389,-626],[-386,-622],[-375.5,-606],[-371,-601],[-368,-595],[-365.5,-589.5]])flora('spruce',x,z,3.2);
  for(const[x,z]of[[-378,-652],[-374,-647],[-377,-643]])flora('maple',x,z,7);
  bench(-372,-604.4,2.2);bench(-366.6,-596.5,1.85);

  /* деревья в круглых газонах и галерея афиш: восемь стоек под общей балкой, гнутые скамьи-трубы */
  for(const[x,z]of[[-346.2,-622],[-338.9,-613.4],[-331.7,-605.3],[-324.3,-597.2],[-317.2,-588.8]]){const c=circ([x,z],1.9);surf(c,.13,'#63753e',1);kerb(c,.12,.12);flora('maple',x,z,4.8)}
  {const a=[-334,-600.6],b=[-322.5,-585.4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],ry=Math.atan2(-u[1],u[0]),at=s=>[a[0]+u[0]*s,a[1]+u[1]*s];
   const y=Math.max(H(...a),H(...b))+.09;
   const post=['#c4473a','#2f6cb0','#3f8a55','#d89a2b'].map(col=>signMat(128,256,c=>{c.fillStyle='#eef0f2';c.fillRect(0,0,128,256);c.fillStyle=col;c.fillRect(10,14,108,70);c.fillRect(10,200,108,40);c.fillStyle='#5a6068';for(let j=0;j<7;j++)c.fillRect(16,102+j*13,96-(j*29)%40,6)},.5));
   for(let i=0;i<8;i++){const p=at(.6+i*(L-1.2)/7),h=H(...p);box(1.15,2.55,.14,iron,p[0],y+1.55,p[1],ry);box(.1,y+.3-h,.1,iron,p[0],(y+.3+h)/2,p[1],ry);
     for(const k of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,2.3),post[i%4]);m.position.set(p[0]-u[1]*.08*k,y+1.55,p[1]+u[0]*.08*k);m.rotation.y=ry+(k<0?Math.PI:0);g2.add(m)}
     box(.08,.5,.08,iron,p[0],y+3.05,p[1],ry)}
   {const c=at(L/2);box(L+1.6,.14,.5,steel,c[0],y+3.35,c[1],ry)}
   for(const i of[1,3,5]){const p=at(.6+(i+.5)*(L-1.2)/7),t=new THREE.Mesh(new THREE.TorusGeometry(.5,.13,8,18,Math.PI),iron);t.position.set(p[0],H(...p)+.1,p[1]);t.rotation.y=ry;g2.add(t)}
   foot.push([[a[0]+u[1]*.5,a[1]-u[0]*.5],[b[0]+u[1]*.5,b[1]-u[0]*.5],[b[0]-u[1]*.5,b[1]+u[0]*.5],[a[0]-u[1]*.5,a[1]+u[0]*.5]])}
  for(const[x,z,r]of[[-351,-614,2.2],[-343,-604,2.2],[-336,-596,2.2],[-329,-588,2.2],[-355,-601,.65],[-347,-585,.65],[-340,-571,.65],[-327,-580,2.2]])bench(x,z,r,false);

   
  {const x=-374.7,z=-568.7,y=H(x,z)+.09,gr=M('#a8736a',{roughness:.45,metalness:.1}),br=M('#4d4a36',{metalness:.65,roughness:.4}),ry=Math.PI/2;
   const c=circ([x,z],2.2,24);surf(c,.12,'#a89a80',.85);
   box(1.9,.3,1.9,gr,x,y+.15,z,ry);box(1.45,.3,1.45,gr,x,y+.45,z,ry);box(1.05,.55,1.05,gr,x,y+.87,z,ry);
   const sh=new THREE.Mesh(new THREE.CylinderGeometry(.5,.62,1.35,4),gr);sh.rotation.y=Math.PI/4;sh.position.set(x,y+1.82,z);g2.add(sh);
   box(.86,.14,.86,gr,x,y+2.56,z,ry);box(.34,.22,.34,gr,x,y+2.74,z,ry);
   for(const k of[-1,1]){const t=new THREE.Mesh(new THREE.TorusGeometry(.17,.08,6,14),gr);t.position.set(x+.62,y+.78,z+k*.42);g2.add(t)}
   const tor=new THREE.Mesh(new THREE.CylinderGeometry(.3,.2,.6,10),br);tor.scale.x=.7;tor.position.set(x,y+3.15,z);g2.add(tor);
   const hd=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),br);hd.scale.y=1.2;hd.position.set(x+.02,y+3.63,z);g2.add(hd);
   blockFoot(x,z,1.5,10)}

   
  for(const[x,z]of[[-402,-541],[-404.5,-509],[-366,-543],[-347,-551],[-343,-509],[-366.5,-576],[-352,-567],[-334,-575],[-321,-582],[-354,-623],[-383,-635],[-339,-625],[-362,-651]]){const y=H(x,z)+.09;
    cyl(g2,.07,.11,6.2,8,iron,x,y+3.1,z);(globalThis.poolSpots??=[]).push([x+.42,z,6]);const t=new THREE.Mesh(new THREE.TorusGeometry(.46,.07,8,20),iron);t.rotation.x=Math.PI/2;t.position.set(x+.42,y+6.2,z);g2.add(t);
    const t2=new THREE.Mesh(new THREE.TorusGeometry(.4,.035,6,20),lampM);t2.rotation.x=Math.PI/2;t2.position.set(x+.42,y+6.12,z);g2.add(t2)}
  // старые шары-фонари на перестроенной части площади убрать
  for(let i=globes.length-1;i>=0;i--){const[x,z]=globes[i];if(z>-664&&((plazaP&&inPolyL(x,z,plazaP))||inPolyL(x,z,fore)||inPolyL(x,z,skate)))globes.splice(i,1)}
  done(g2)}}

 /* ---------- проезд-парковка Красной улицы от Ленина к Центральному рынку (ось — OSM way 31136798) ---------- */
 {const a0=pl(-359,-462),a1=pl(-269,-506),L=Math.hypot(a1[0]-a0[0],a1[1]-a0[1]),u=[(a1[0]-a0[0])/L,(a1[1]-a0[1])/L],v=[-u[1],u[0]];// v — к югу
  const q=(s,o)=>[a0[0]+u[0]*s+v[0]*o,a0[1]+u[1]*s+v[1]*o];
  const lay=(B,m)=>{const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)};
  const A=mkB();drapedPoly([q(-9,-3.6),q(8,-4.4),q(30,-5.6),q(66,-5.6),q(80,-5),q(80,5),q(70,8.7),q(20,8.7),q(6,4),q(-9,3.6)],.092,5,8,A);lay(A,LAY('a',roadMat('#4a4c4f',asfGrain,1,.92,1)));
  const Ln=mkB();for(let i=0;i<=9;i++){const s=36.35+i*2.7;ribbon([q(s,3.1),q(s,8.4)],.12,.11,Ln,1)}ribbon([q(36.35,3.1),q(60.65,3.1)],.1,.11,Ln,1);for(let s=4;s<70;s+=7)ribbon([q(s,-1.1),q(s+3,-1.1)],.14,.11,Ln,1);lay(Ln,markM);
  ribbon([q(20,8.85),q(70,8.85)],.3,.2,curbB,2);ribbon([q(30,-5.75),q(66,-5.75)],.3,.2,curbB,2);roadLines.push({k:'s',n:'',P:[q(-4,0),q(78,0)],w:9});
  // места для машин (модели ставит отдельный блок по globalThis.carSpots): перёд в +z
  const ry=Math.atan2(v[0],v[1]);for(const i of[0,1,3,6,8]){const p=q(37.7+i*2.7,5.75);(globalThis.carSpots??=[]).push([p[0],p[1],ry])}
  // ворота рынка: кирпичные столбы, арка с вывеской, распахнутые решётки
  const g=new THREE.Group(),sA=81,c=q(sA,0),y=H(c[0],c[1]),face=Math.atan2(-u[0],-u[1]);
  const br=M('#ffffff',{map:brick('#a9573f','rgba(235,225,210,.7)',.1),roughness:.9}),cap=M('#d9d4c8',{roughness:.8}),blue=M('#1f4f9e',{roughness:.45,metalness:.35}),iron=M('#2b3038',{metalness:.6,roughness:.4});
  for(const o of[-6.6,-4.4,4.4,6.6]){const p=q(sA,o),big=Math.abs(o)<5,h=big?5.2:3.4,w=big?.8:.6;bx(g,w,h+.4,w,br,p[0],y+h/2-.2,p[1],face);bx(g,w+.22,.2,w+.22,cap,p[0],y+h+.1,p[1],face);const gl=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),GM('#f4f1e6',0xffe2b0,1.6));gl.position.set(p[0],y+h+.42,p[1]);g.add(gl);blockFoot(p[0],p[1],.6,6)}
  const sm=signMat(1024,160,c=>{c.fillStyle='#1f4f9e';c.fillRect(0,0,1024,160);c.strokeStyle='#fff';c.lineWidth=8;c.strokeRect(10,10,1004,140);text(null,'#ffffff','ЦЕНТРАЛЬНЫЙ РЫНОК',1024,160,84)(c)},.9);
  bx(g,7.9,1.35,.22,blue,c[0],y+4.45,c[1],face);for(const k of[1,-1]){const pn=new THREE.Mesh(new THREE.PlaneGeometry(7.6,1.19),sm);pn.position.set(c[0]-u[0]*.13*k,y+4.45,c[1]-u[1]*.13*k);pn.rotation.y=face+(k<0?Math.PI:0);g.add(pn)}
  {const t=new THREE.Mesh(new THREE.TorusGeometry(4.4,.14,6,40,Math.PI),blue);t.rotation.y=face;t.scale.y=.38;t.position.set(c[0],y+5.15,c[1]);g.add(t);for(let i=-4;i<=4;i++){const o=i*.9,h=1.67*Math.sqrt(1-(o/4.4)**2),p=q(sA,o);bx(g,.07,h,.07,blue,p[0],y+5.12+h/2,p[1],face)}}
  for(const k of[-1,1]){for(let i=0;i<=10;i++){const p=q(sA-.3-i*.26,k*(4.1-i*.035));bx(g,.05,2.4,.05,iron,p[0],y+1.3,p[1],face)}for(const h of[.35,2.3]){const p=q(sA-1.6,k*3.92);bx(g,.06,.08,2.7,iron,p[0],y+h,p[1],face)}
   for(let i=0;i<=8;i++){const p=q(sA,k*(4.95+i*.16));bx(g,.05,2.2,.05,iron,p[0],y+1.1,p[1],face)}}
  // начало торговых рядов за воротами (расстановка условная, между корпусами рынка из OSM)
  const wood=M('#9a7a52',{roughness:.9}),post=M('#8b9096',{metalness:.5,roughness:.5}),awn=['#2f66b8','#2f8a55','#c0392b','#e8e4da','#e0a22c'].map(c=>M(c,{roughness:.7})),goods=['#d8432f','#e98c22','#7aa63a','#e8c53a','#8d4a8a'].map(c=>M(c,{roughness:.8}));
  const gate=mkB();drapedPoly([q(79,-6.4),q(100,-6.4),q(100,6.4),q(79,6.4)],.1,5,3,gate);pave([q(80,-6.4),q(100,-6.4),q(100,6.4),q(80,6.4)],false);
  for(const k of[-1,1])for(let s=84;s<99;s+=3.1){const p=q(s,k*4.3);if(onBuildingSlow(...p)||onBuildingSlow(...q(s,k*5.4)))continue;const h=H(p[0],p[1]),r=Math.atan2(-v[0]*k,-v[1]*k),at=(x,o)=>[p[0]+Math.cos(r)*x+Math.sin(r)*o,p[1]-Math.sin(r)*x+Math.cos(r)*o];
   bx(g,2.6,.9,1.0,wood,p[0],h+.45,p[1],r);for(let i=0;i<4;i++){const c=at(-.9+i*.6,.05);bx(g,.5,.22,.7,goods[(R()*5)|0],c[0],h+1.0,c[1],r)}
   for(const x of[-1.35,1.35])for(const o of[-.7,.8]){const c=at(x,o);bx(g,.08,2.5,.08,post,c[0],h+1.25,c[1],r)}const c2=at(0,.15),a=bx(g,2.95,.08,2.0,awn[(R()*5)|0],c2[0],h+2.55,c2[1],r);a.rotation.order='YXZ';a.rotation.x=.16;foot.push([at(-1.4,-.8),at(1.4,-.8),at(1.4,1),at(-1.4,1)])}
  done(g)}

  
 {let p3s=7741;const p3R=()=>(p3s=(p3s*48271)%2147483647)/2147483647;
  const g=new THREE.Group(),yard=[[-230,-455],[-171,-481],[-108,-496],[-84,-456],[-90,-449],[-175,-404.5],[-199,-397],[-212,-420]];
  {const B=mkB();drapedPoly(yard,.085,4,5,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#8d8a84',asfGrain,1,.95,.6));me.receiveShadow=true;scene.add(me)}foot.push(yard);
  const roofM=M('#ffffff',{map:canvasTex((c,w,h)=>{c.fillStyle='#a9c0c9';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x,0,3,h);c.fillStyle='rgba(30,60,80,.16)';c.fillRect(x+3,0,2,h)}c.fillStyle='#eef1f1';c.fillRect(0,0,w,14);c.fillRect(0,h-14,w,14)},128,128),roughness:.45,metalness:.2,side:THREE.DoubleSide});
  const postG=[],stalls=[],goods=[];
  // блоки навесов: СЗ, СВ, ЮВ, ЮЗ углы; ряды идут вдоль СЗ→СВ
  for(const Q of[[[-146.7,-468.8],[-105.9,-489.8],[-88.6,-458.6],[-135,-440.6]],[[-192,-450.8],[-149.9,-468.8],[-131.8,-435],[-175,-415.6]],[[-206.4,-436.7],[-186,-443.8],[-175,-414.8],[-196,-402.3]],[[-219.8,-454],[-171.9,-471.9],[-169.5,-465.6],[-217.4,-445.3]]]){
   const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],depth=(Math.hypot(Q[3][0]-Q[0][0],Q[3][1]-Q[0][1])+Math.hypot(Q[2][0]-Q[1][0],Q[2][1]-Q[1][1]))/2,n=Math.max(1,Math.round(depth/5.8));
   const y=Math.max(...Q.map(p=>H(...p)))+3.5;
   for(let j=0;j<n;j++){const t0=j/n+.012,t1=(j+1)/n-.012,a=mix(Q[0],Q[3],t0),b=mix(Q[1],Q[2],t0),c=mix(Q[1],Q[2],t1),d=mix(Q[0],Q[3],t1),m0=mix(a,d,.5),m1=mix(b,c,.5),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const v=(p,h)=>[p[0],y+h,p[1]];const q=(p0,p1,p2,p3)=>poly3(g,[p0,p1,p2,p3],roofM);
    q(v(a,0),v(b,0),v(m1,.95),v(m0,.95));q(v(m0,.95),v(m1,.95),v(c,0),v(d,0));
    const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,ry=Math.atan2(-uz,ux),k=Math.max(2,Math.round(L/5));
    for(let i=0;i<=k;i++)for(const[p0,p1]of[[a,b],[d,c]]){const p=mix(p0,p1,.01+.98*i/k);postG.push([p[0],p[1],y])}
    for(let s=2;s<L-2;s+=3.3){const p=mix(m0,m1,s/L);if(p3R()<.14)continue;stalls.push([p[0],p[1],ry]);for(let i=0;i<4;i++)for(const sd of[-.38,.38])goods.push([p[0]+ux*(-.9+i*.6)-uz*sd,p[1]+uz*(-.9+i*.6)+ux*sd,ry,(p3R()*6)|0])}}}
  const inst=(geo,mat,list,set)=>{const im=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();list.forEach((it,i)=>{o.rotation.y=0;o.scale.set(1,1,1);set(o,it);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=false;im.receiveShadow=true;LM.add(im);return im};
  inst(new THREE.BoxGeometry(.12,1,.12),M('#aab0b5',{metalness:.5,roughness:.5}),postG,(o,[x,z,y])=>{const h=H(x,z);o.position.set(x,(h+y)/2,z);o.scale.y=y-h+.05});
  inst(new THREE.BoxGeometry(2.7,.95,1.3),M('#e4e2da',{roughness:.85}),stalls,(o,[x,z,r])=>{o.position.set(x,H(x,z)+.53,z);o.rotation.y=r});
  const gm=inst(new THREE.BoxGeometry(.5,.2,.46),M('#ffffff',{roughness:.8}),goods,(o,[x,z,r])=>{o.position.set(x,H(x,z)+1.1,z);o.rotation.y=r});
  {const C=['#c8402f','#e0891f','#6f9a34','#e3bf34','#7f4484','#3f6f9e'].map(c=>new THREE.Color(c));goods.forEach((q,i)=>gm.setColorAt(i,C[q[3]]))}
   
  const wallP=M('#e9e8e2',{roughness:.85}),dk=M('#3a424c',{roughness:.6}),blue=M('#2a5fb8',{map:canvasTex((c,w,h)=>{c.fillStyle='#e8eefc';c.fillRect(0,0,w,h);c.fillStyle='rgba(20,30,70,.28)';for(let x=0;x<w;x+=8)c.fillRect(x,0,3,h)},64,64),metalness:.35,roughness:.45,side:THREE.DoubleSide});
  const r0=Math.atan2(.406,.914);
  for(const[x,z,w,d,r,name]of[[-156,-501,17,6,r0,'МАГАЗИН «РЫБА»'],[-151,-491.5,18,5.4,r0,'СЕМЕНА'],[-131,-499,21,7.5,r0-Math.PI/2,'']]){
   const c=Math.cos(r),sn=Math.sin(r),at=(a,b)=>[x+c*a+sn*b,z-sn*a+c*b],y=H(x,z),P=[at(-w/2,-d/2),at(w/2,-d/2),at(w/2,d/2),at(-w/2,d/2)];
   bx(g,w,3.2,d,wallP,x,y+1.35,z,r);for(const k of[-1,1]){const f=at(0,k*(d/2+.04));bx(g,w+.1,.7,.1,blue,f[0],y+2.95,f[1],r);for(let a=-w/2+2;a<w/2-1;a+=3.4){const p=at(a,k*(d/2+.03));bx(g,2.3,2.2,.08,dk,p[0],y+1.1,p[1],r)}}
   const v=(a,b,h)=>{const p=at(a,b);return[p[0],y+h,p[1]]},o=.4;
   poly3(g,[v(-w/2-o,-d/2-o,3.25),v(w/2+o,-d/2-o,3.25),v(w/2+o,0,4.4),v(-w/2-o,0,4.4)],blue);poly3(g,[v(-w/2-o,0,4.4),v(w/2+o,0,4.4),v(w/2+o,d/2+o,3.25),v(-w/2-o,d/2+o,3.25)],blue);
   for(const k of[-1,1])poly3(g,[v(k*w/2,-d/2,2.95),v(k*w/2,d/2,2.95),v(k*w/2,0,4.35)],wallP);
   if(name){const q=new THREE.Mesh(new THREE.PlaneGeometry(5.2,.62),signMat(512,62,text('#1d4f9e','#ffffff',name,512,62,42),.6)),p=at(0,d/2+.12);q.position.set(p[0],y+2.95,p[1]);q.rotation.y=r;g.add(q)}
   foot.push(P);blockFoot(x,z,Math.min(w,d)/2,8)}
  done(g)}

 /* ---------- площадь перед сквером Афганцев со стороны Ленина: плитка 2022 года (светлая с серой полосой), скамьи, фонари, восьмигранные цветники ---------- */
 {const P=AFG.P;
  const lay=(B,m)=>{const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)};
  const tiles=canvasTex((g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const n=8;for(let j=0;j<n;j++)for(let i=-1;i<n/2;i++){g.fillStyle=`rgba(60,55,50,${R()*.22})`;g.fillRect(i*w/4+(j%2)*w/8,j*h/n,w/4,h/n)}g.strokeStyle='rgba(50,45,40,.45)';g.lineWidth=2;for(let j=0;j<=n;j++){g.beginPath();g.moveTo(0,j*h/n);g.lineTo(w,j*h/n);g.stroke();for(let i=0;i<=4;i++){const x=i*w/4+(j%2)*w/8;g.beginPath();g.moveTo(x,j*h/n);g.lineTo(x,(j+1)*h/n);g.stroke()}}},256,256);tiles.anisotropy=8;
   
  const s0=pl(-275.5,-309.5),s1=pl(-226,-335),L=Math.hypot(s1[0]-s0[0],s1[1]-s0[1]),u=[(s1[0]-s0[0])/L,(s1[1]-s0[1])/L],v=[-u[1],u[0]];const q=(s,o)=>[s0[0]+u[0]*s+v[0]*o,s0[1]+u[1]*s+v[1]*o];
  const uvA=Math.atan2(u[1],u[0]),A=mkB();drapedPoly(P,.205,3,2.4,A,uvA);lay(A,roadMat('#8c8884',tiles,1,.9,.6));foot.push(P);
  // начало полос — на линии бордюра у середины перехода
  const k0=AFG.at(AFG.zebra,.2),sa=(k0[0]-s0[0])*u[0]+(k0[1]-s0[1])*u[1],oa=(k0[0]-s0[0])*v[0]+(k0[1]-s0[1])*v[1];
  const band=(sA,sB,o0,o1,col,y)=>{const B=mkB();drapedPoly([q(sA,o0),q(sB,o0),q(sB,o1),q(sA,o1)],y,2,2.4,B,uvA);lay(B,roadMat(col,tiles,1,.9,.6))};
  // оси полос идут от середины перехода и сходятся на ось s0→s1
  const run=(o0,o1,col,y=.212)=>{const B=mkB(),n=14;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,p=(t,o)=>q(sa+(L-sa)*t,oa*Math.max(0,1-t*2.5)+o);drapedPoly([p(t0,o0),p(t1,o0),p(t1,o1),p(t0,o1)],y,2,2.4,B,uvA)}lay(B,roadMat(col,tiles,1,.9,.6))};
  for(const k of[-1,1]){run(k*.55,k*1.35,'#b08f55');run(k*1.35,k*1.85,'#6c6864')}
  band(20,22.4,-6,6,'#66625f',.214);band(20.5,21.9,-.55,.55,'#8c8884',.217);
  {const B=mkB();drapedPoly([AFG.at(AFG.zebra-2.1,.06),AFG.at(AFG.zebra+2.1,.06),AFG.at(AFG.zebra+2.1,.75),AFG.at(AFG.zebra-2.1,.75)],.216,1,.6,B,uvA);lay(B,roadMat('#c79f3c',tiles,1,.85,.6))}
  // белые бордюрные камни по всему контуру; у перехода опущены
  {const gk=new THREE.Group(),white=M('#eeede7',{roughness:.8}),flush=M('#8c8884',{roughness:.9}),ring=P;
   ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],road=i===0,D=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(D/1)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
    for(let j=0;j<n;j++){const t=(j+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,d=(x+281)*.875-(z+286)*.4841;if(i===ring.length-1&&d>6&&d<10.2)continue;
      {const s_=.5*(x+375)+.866*(z+456),t_=-.866*(x+375)+.5*(z+456);if(s_>135&&s_<180&&t_>-9.25&&t_<-5.3)continue}/* n17: проход тротуара Ленина на площадь */const low=road&&Math.abs(8.9+35.1*t-AFG.zebra)<2.1,gap=(AFG.gaps||[]).some(q=>Math.hypot(x-q[0],z-q[1])<q[2]),top=gap?.204:low?.222:road?.29:.25;bx(gk,D/n-.04,top+.1,.26,gap?flush:white,x,H(x,z)+(top-.1)/2,z,ry)}});
   done(gk)}
  // знак пешеходного перехода на площади у бордюра
  {const gs=new THREE.Group(),p=AFG.at(AFG.zebra+2.6,.7),y=H(...p),pm=M('#8a8f94',{metalness:.5,roughness:.45}),t=canvasTex((c,w,h)=>{c.fillStyle='#d7e03a';c.fillRect(0,0,w,h);c.fillStyle='#1557b0';c.fillRect(10,10,108,108);c.fillStyle='#fff';c.beginPath();c.moveTo(64,20);c.lineTo(112,106);c.lineTo(16,106);c.closePath();c.fill();c.fillStyle='#111';c.beginPath();c.arc(66,50,7,0,7);c.fill();c.lineWidth=7;c.strokeStyle='#111';c.beginPath();c.moveTo(64,60);c.lineTo(62,80);c.lineTo(48,100);c.moveTo(62,80);c.lineTo(76,100);c.moveTo(50,76);c.lineTo(63,66);c.lineTo(78,76);c.stroke()},128,128,true,false),sm=M('#ffffff',{map:t,roughness:.5});
   cyl(gs,.05,.05,2.8,8,pm,p[0],y+1.55,p[1]);const ry=Math.atan2(-.4841,-.875);bx(gs,.72,.72,.04,pm,p[0],y+2.95,p[1],ry);
   for(const k of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.7,.7),sm);m.position.set(p[0]-.4841*.03*k,y+2.95,p[1]-.875*.03*k);m.rotation.y=ry+(k<0?Math.PI:0);gs.add(m)}
   done(gs)}
  const g=new THREE.Group(),steel=M('#2a2e34',{metalness:.55,roughness:.45}),slat=M('#4b352a',{roughness:.7}),soil=M('#4a3a2c',{roughness:1}),kerb=M('#8e8b85',{roughness:.9});
  const bench=(x,z,r)=>{if(!inPolyL(x,z,P))return;const y=H(x,z)+.13,at=(a,o)=>[x+Math.cos(r)*a+Math.sin(r)*o,z-Math.sin(r)*a+Math.cos(r)*o],part=(w,h,d,m,a,yy,o)=>{const p=at(a,o);return bx(g,w,h,d,m,p[0],y+yy,p[1],r)};
   for(const a of[-1,1])part(.14,.55,.62,steel,a,.27,0);for(let i=0;i<3;i++)part(1.95,.05,.13,slat,0,.47,-.14+i*.16);for(let i=0;i<3;i++)part(1.95,.11,.05,slat,0,.64+i*.14,-.27-i*.025);
   const p=at(1.35,0);cyl(g,.2,.17,.72,10,steel,p[0],y+.36,p[1])};
  const ru=Math.atan2(v[0],v[1]);
  for(const s of[9,19,29,39]){bench(...q(s,-3.3),ru);bench(...q(s+4,3.3),ru+Math.PI)}
  const fm=M('#c23b6a',{roughness:.9});nightHooks.push(()=>fm.color.set(flowerOn?'#c23b6a':'#6b5444'));
  for(const[x,z]of[[-262,-327],[-251,-338],[-250,-307]]){const p=pl(x,z),y=H(p[0],p[1])+.13;cyl(g,1.5,1.55,.3,8,kerb,p[0],y+.15,p[1]);cyl(g,1.3,1.3,.06,8,soil,p[0],y+.31,p[1]);for(let i=0;i<14;i++){const a=R()*6.28,r=Math.sqrt(R())*1.05,m=new THREE.Mesh(new THREE.SphereGeometry(.17,7,5),fm);m.position.set(p[0]+Math.cos(a)*r,y+.42,p[1]+Math.sin(a)*r);g.add(m)}blockFoot(p[0],p[1],1.6,8)}
  done(g);
  for(const[x,z]of[[-274,-318],[-279,-328],[-258,-338],[-238,-351],[-262,-297],[-246,-309],[-232,-325]])globeAt(...pl(x,z),4.2)}
}
