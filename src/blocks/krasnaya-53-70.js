// Красная у перекрёстка с Интернациональной (по фото 29.12.2026; контуры и адреса — OpenStreetMap, размеры на глаз):
// «Мечта» (Красная, 53), торговый центр с «Магнит Косметик» (Красная, 68 и соседний корпус),
// «Искусство кофе» (Красная, 70), павильон «Цветы» (Интернациональная, 42А), ряд с Coffee и Happy Day (Интернациональная, 44).
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom} from '../core/draping.js';
import {foot} from '../buildings/common.js';
import {snowRoof} from '../buildings/houses.js';
import {GM,LM,M,glowM} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

{const root=new THREE.Group();root.name='krasnaya-53-70';
 const C={};const col=(c,o)=>C[c]??=M(c,Object.assign({roughness:.85},o));
 const dbl={side:THREE.DoubleSide};
 const glass=GM('#1f272d','#ffd79a',.08);glass.roughness=.3;glass.metalness=.2;
 const lit=GM('#8a6a44','#ffb050',.9);
 const white=col('#eceae4'),cream=col('#ddd6c6'),steel=col('#9ea3a6',{metalness:.4,roughness:.5}),black=col('#17181a'),dark=col('#4a3b33'),gold=M('#e0b23e',{roughness:.28,metalness:.75});
 const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 const bx=(g,w,h,d,m,x,y,z)=>mesh(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(g,r1,r2,h,n,m,x,y,z)=>mesh(g,new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z);
 const done=g=>{const b=bake(g);b.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});root.add(b)};
 // фасад от левого угла a к правому b (глядя снаружи): x — вправо от середины, y — от земли, z — наружу
 const face=(a,b,y)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,g=new THREE.Group();
  g.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);g.rotation.y=Math.atan2(-uz,ux);return{g,L}};
 // плоская вставка на стене: от левого края x0..x1, по высоте y0..y1
 const on=f=>(x0,x1,y0,y1,m,z=.04,t=.08)=>bx(f.g,x1-x0,y1-y0,t,m,(x0+x1)/2-f.L/2,(y0+y1)/2,z);
 // стена с плиткой или сайдингом: uv в метрах
 const skin=(f,x0,x1,y0,y1,m,z=.02)=>{const w=x1-x0,h=y1-y0,g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,x0+uv.getX(i)*w,y0+uv.getY(i)*h);return mesh(f.g,g,m,(x0+x1)/2-f.L/2,(y0+y1)/2,z)};
 const tex=(base,line,tw,th)=>{const t=canvasTex((g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle=line;g.fillRect(0,0,w,3);g.fillRect(0,0,3,h)},128,128);t.repeat.set(1/tw,1/th);return M('#ffffff',{map:t,roughness:.65})};
 const sign=(f,x0,x1,y0,y1,draw,z=.12,k=.8)=>{const w=x1-x0,h=y1-y0,px=Math.min(1024,Math.round(w*150)),t=canvasTex(draw,px,Math.round(px*h/w),true,false),
  m=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.6,alphaTest:.4});m.userData.k=k;glowM.push(m);
  const q=mesh(f.g||f,new THREE.PlaneGeometry(w,h),m,(x0+x1)/2-(f.L||0)/2,(y0+y1)/2,z);return q};
 const words=(bg,fg,lines)=>(g,w,h)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`800 ${h/lines.length*.8}px "Golos Text",Arial,sans-serif`;lines.forEach((s,i)=>g.fillText(s,w/2,h*(i+.55)/lines.length,w*.96))};
 // окно с рамой; arch — с полукруглым верхом
 const win=(f,x,y,w,h,arch,glassM=glass,frame=white)=>{const O=on(f);O(x-w/2-.08,x+w/2+.08,y-.08,y+h+.04,frame,.03);O(x-w/2,x+w/2,y,y+h,glassM,.06);O(x-.025,x+.025,y,y+h,frame,.11,.03);O(x-w/2,x+w/2,y+h*.62,y+h*.62+.05,frame,.11,.03);
  if(arch){const a=(r,m,z)=>{const o=mesh(f.g,new THREE.CircleGeometry(r,10,0,Math.PI),m,x-f.L/2,y+h,z);return o};a(w/2+.08,frame,.08);a(w/2,glassM,.11)}};
 const ac=(f,x,y)=>{const O=on(f);O(x-.45,x+.45,y,y+.62,white,.2,.3);mesh(f.g,new THREE.CircleGeometry(.22,10),black,x-f.L/2-.14,y+.31,.36)};
 // многоугольная призма и плоскости по точкам [x,z]
 const prism=(g,P,y0,y1,m)=>{const p=[],u=[];let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);p.push(a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y0,a[1],b[0],y1,b[1],a[0],y1,a[1]);u.push(s,y0,s+l,y0,s+l,y1,s,y0,s+l,y1,s,y1);s+=l}mesh(g,geoFrom(p,u),m)};
 const roofM=c=>{const m=snowRoof(new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide,metalness:.15}),null,1);const k=new THREE.Color(c);return geo=>{const n=geo.attributes.position.count,a=[];for(let i=0;i<n;i++)a.push(k.r,k.g,k.b);geo.setAttribute('color',new THREE.Float32BufferAttribute(a,3));const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;root.add(o)}};
 // вальмовая кровля: карниз P на высоте y0, верх — тот же контур, стянутый к середине
 const hip=(P,y0,y1,paint,kx=.45,over=.5)=>{const c=[P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length];
  const E=P.map(p=>{const dx=p[0]-c[0],dz=p[1]-c[1],l=Math.hypot(dx,dz);return[p[0]+dx/l*over,p[1]+dz/l*over]}),T=E.map(p=>[c[0]+(p[0]-c[0])*kx,c[1]+(p[1]-c[1])*kx]),p=[];
  E.forEach((a,i)=>{const j=(i+1)%E.length,b=E[j],s=T[i],t=T[j];p.push(a[0],y0,a[1],b[0],y0,b[1],t[0],y1,t[1],a[0],y0,a[1],t[0],y1,t[1],s[0],y1,s[1])});
  for(let i=1;i<T.length-1;i++)p.push(T[0][0],y1,T[0][1],T[i][0],y1,T[i][1],T[i+1][0],y1,T[i+1][1]);
  paint(geoFrom(p))};
 const ground=P=>Math.max(...P.map(p=>H(...p)));
 const at=(a,b,s,o=0)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;return[a[0]+ux*s-uz*o,a[1]+uz*s+ux*o]};
 // серое уличное ограждение по ломаной
 const rail=(g,pts)=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/2)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;bx(g,.07,1.1,.07,steel,x,H(x,z)+.55,z)}
  for(let k=0;k<n;k++){const p=at(a,b,(k+.5)*L/n),y=H(...p);for(const h of[.45,1.02])bx(g,L/n,.05,.04,steel,p[0],y+h,p[1]).rotation.y=ry}}};
 const post=(g,x,z,kind)=>{const y=H(x,z),s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=Math.atan2(.45,.893);g.add(s);cyl(s,.05,.05,3,6,steel,0,1.5,0);
  const draw=(c,w,h)=>{c.fillStyle=kind==='P'?'#1f5fb8':'#d8e83a';c.fillRect(0,0,w,h);c.fillStyle='#1f5fb8';c.fillRect(w*.1,h*.1,w*.8,h*.8);c.fillStyle='#fff';
   if(kind==='P'){c.font=`800 ${h*.7}px Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('P',w/2,h*.55)}
   else{c.beginPath();c.moveTo(w*.5,h*.18);c.lineTo(w*.85,h*.8);c.lineTo(w*.15,h*.8);c.fill();c.strokeStyle='#111';c.lineWidth=w*.07;c.beginPath();c.moveTo(w*.5,h*.45);c.lineTo(w*.5,h*.6);c.lineTo(w*.4,h*.74);c.moveTo(w*.5,h*.6);c.lineTo(w*.62,h*.74);c.stroke();c.fillStyle='#111';c.beginPath();c.arc(w*.52,h*.38,w*.05,0,7);c.fill()}};
  sign(s,-.35,.35,2.4,3.1,draw,.07,.3)};


 const flat=(g,P,y,m)=>{const s=new THREE.ShapeGeometry(new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))));s.rotateX(-Math.PI/2);mesh(g,s,m,0,y,0)};
 const shell=(P,h,m)=>{foot.push(P);const y=ground(P),g=new THREE.Group();prism(g,P,y-.8,y+h,m);return{g,y}};
 const text=(c,t,x,y,px,max,style='800')=>{c.font=`${style} ${px}px "Golos Text",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,max)};
 const script=(bg,fg,lines)=>(c,w,h)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}c.textAlign='center';c.textBaseline='middle';c.font=`italic 700 ${h/lines.length*.85}px Georgia,serif`;
  lines.forEach((s,i)=>{const yy=h*(i+.52)/lines.length;c.strokeStyle='#14776c';c.lineWidth=h*.07;if(!bg)c.strokeText(s,w/2,yy,w*.96);c.fillStyle=fg;c.fillText(s,w/2,yy,w*.96)})};
 // сплошное остекление с переплётом
 const glazing=(f,x0,x1,y0,y1,frame,step=1.1,gm=glass)=>{const O=on(f);O(x0,x1,y0,y1,gm,.06);const n=Math.max(1,Math.round((x1-x0)/step));
  for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;O(x-.035,x+.035,y0,y1,frame,.11,.04)}for(const y of[y0,y0+(y1-y0)*.7,y1])O(x0,x1,y-.035,y+.035,frame,.11,.04)};
 const cross=(g,x,z,ry)=>{const s=new THREE.Group();s.position.set(x,H(x,z),z);s.rotation.y=ry;g.add(s);cyl(s,.05,.05,3,6,steel,0,1.5,0);
  sign(s,-.36,.36,2.4,3.12,(c,w,h)=>{c.fillStyle='#d8e83a';c.fillRect(0,0,w,h);c.fillStyle='#1f5fb8';c.fillRect(w*.1,h*.1,w*.8,h*.8);c.fillStyle='#fff';c.beginPath();c.moveTo(w*.5,h*.18);c.lineTo(w*.85,h*.8);c.lineTo(w*.15,h*.8);c.fill();
   c.fillStyle='#111';c.beginPath();c.arc(w*.52,h*.4,w*.055,0,7);c.fill();c.strokeStyle='#111';c.lineWidth=w*.07;c.beginPath();c.moveTo(w*.5,h*.47);c.lineTo(w*.5,h*.6);c.lineTo(w*.4,h*.74);c.moveTo(w*.5,h*.6);c.lineTo(w*.62,h*.74);c.stroke()},.07,.3)};
 const paving=(g,P,m,h=.07)=>{const p=[],u=[];for(let i=1;i<P.length-1;i++){let T=[P[0],P[i],P[i+1]];const[a,b,c]=T;if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)T=[a,c,b];for(const q of T){p.push(q[0],H(...q)+h,q[1]);u.push(q[0],q[1])}}mesh(g,geoFrom(p,u),m)};
 const asph=col('#5c5e60',{roughness:.95,side:THREE.DoubleSide});

 /* ---------- «Цветы»: коричневый сайдинг, чёрные витражи, бирюзовые вывески ---------- */
 {const P=[[-523.9,-310.2],[-521,-304.5],[-510.1,-310],[-513,-315.7]],Hh=4.8,wall=tex('#5d3b2c','#432a1f',3,.24),{g,y}=shell(P,Hh,wall),frame=col('#1d1e20',{metalness:.4}),teal=col('#178c86');
  flat(g,P,y+Hh-.05,col('#4a3a33',dbl));
  const W=face(P[0],P[1],y),S=face(P[1],P[2],y),E=face(P[2],P[3],y),N=face(P[3],P[0],y),L=W.L;
  for(const f of[W,S,E,N]){skin(f,0,f.L,0,Hh,wall,.015);on(f)(-.05,f.L+.05,Hh-.04,Hh+.08,col('#3b261c'),.03,.14)}
  // фасад к улице: скошенный витраж, гирлянда над дверью, светящаяся рамка
  glazing(W,2.1,L-.15,.1,3.2,frame,.95);{const O=on(W);O(3.55,4.6,.1,2.5,lit,.1);O(4.05,4.1,.1,2.5,frame,.14,.03);
   const green=col('#2f4a2c',{roughness:.95}),arch=mesh(W.g,new THREE.TorusGeometry(.75,.14,5,14,Math.PI),green,4.05-L/2,2.2,.28);
   for(const x of[3.3,4.8])cyl(W.g,.1,.22,2.2,6,green,x-L/2,1.1,.28);
   for(let i=0;i<9;i++){const a=i/8*Math.PI;mesh(W.g,new THREE.SphereGeometry(.07,5,4),col('#b81f2a'),4.05-L/2+Math.cos(a)*.78,2.2+Math.sin(a)*.78,.43)}
   const neon=GM('#eafff6','#baffdc',1.5);for(const[a,b,c,d]of[[2.55,2.62,.7,2.3],[3.05,3.12,.7,2.3],[2.55,3.12,.7,.77],[2.55,3.12,2.23,2.3]])O(a,b,c,d,neon,.2,.04)}
  sign(W,.12,2,1.05,3.3,(c,w,h)=>{c.fillStyle='#1fb0a4';for(const[x,d]of[[.37,1],[.63,-1]]){c.beginPath();c.arc(w*x,h*.14,w*.12,0,7);c.fill();c.beginPath();c.ellipse(w*(x-d*.04),h*.29,w*.14,h*.1,d*.2,0,7);c.fill()}
   c.save();c.translate(0,h*.42);script(null,'#fff',['Мастер','и','Маргарита'])(c,w,h*.48);c.restore();c.fillStyle='#fff';text(c,'цветочный салон',w/2,h*.95,h*.055,w*.95,'600')},.14,.8);
  sign(W,1.9,L-1.1,3.25,4.7,script(null,'#fff',['Цветы']),.14,1);
  // южная стена: витражи на всю ширину, дверь и малая вывеска у угла
  glazing(S,.15,S.L-2.3,.1,3.4,frame,1.3);on(S)(S.L-4,S.L-3,.1,2.4,lit,.1);
  {const O=on(S);O(.05,1.35,3.75,4.6,teal,.35,.14);sign(S,.1,1.3,3.8,4.55,script('#178c86','#fff',['Цветы']),.44,.9)}
  // камера, труба на крыше
  mesh(S.g,new THREE.SphereGeometry(.14,8,6),white,.4-S.L/2,3.45,.22);
  bx(g,.9,.6,.5,col('#8a4a36'),-514,y+Hh+.3,-312);
  done(W.g);done(S.g);done(E.g);done(N.g);done(g);
  const fr=new THREE.Group();paving(fr,[at(P[0],P[1],-1,0),at(P[0],P[1],L+1,0),at(P[0],P[1],L+1,3.5),at(P[0],P[1],-1,3.5)],asph);
  {const p=at(P[0],P[1],.3,.6);cyl(fr,.16,.14,.9,8,steel,p[0],H(...p)+.45,p[1])}done(fr)}

 /* ---------- ряд кофейни и Happy Day: один этаж, плоская крыша ---------- */
 {const P=[[-532.8,-330.2],[-526.5,-317.7],[-519.1,-321.4],[-525.4,-333.9]],Hh=3.7,brick=tex('#b9ab95','#8f8371',.26,.085),{g,y}=shell(P,Hh,brick),frame=col('#e6e6e2');
  flat(g,P,y+Hh-.05,col('#6c6e70',dbl));
  const F=face(P[0],P[1],y),O=on(F),L=F.L;
  for(const f of[F,face(P[1],P[2],y),face(P[2],P[3],y),face(P[3],P[0],y)]){on(f)(-.15,f.L+.15,Hh-.1,Hh+.1,col('#5a4038'),.12,.3);if(f!==F){skin(f,0,f.L,0,Hh-.1,brick,.015);done(f.g)}}
  skin(F,0,1.2,0,2.7,brick,.03);
  glazing(F,1.3,4.6,.55,2.55,frame,.8);glazing(F,5,8.6,.1,2.55,col('#2b2d30'),.9);
  O(.1,8.8,2.65,3.6,col('#e8e8e4'),.18,.3);
  sign(F,.3,4.6,2.7,3.55,(c,w,h)=>{c.fillStyle='#e8e8e4';c.fillRect(0,0,w,h);c.fillStyle='#5a5560';c.textAlign='center';c.textBaseline='middle';c.font=`700 ${h*.52}px Georgia,serif`;c.fillText('Happy Day',w/2,h*.45,w*.9);text(c,'праздничное агентство',w/2,h*.83,h*.17,w*.9,'600')},.36,.3);
  sign(F,4.9,8.6,2.7,3.55,words('#e8e8e4','#33353a',['АДВОКАТЫ','юридическая помощь']),.36,.3);
  // «Coffee»: чёрный щит, вход в жёлтой рамке, зеленоватая кирпичная стена
  const green=tex('#b7c4a0','#93a07e',.26,.085);skin(F,11.7,L,0,2.7,green,.03);
  const yellow=GM('#e8d21c','#ffe040',1.2);O(8.9,11.6,.05,2.6,black,.05);glazing(F,9.15,11.35,.1,2.35,black,.75,lit);for(const[a,b,c,d]of[[8.98,9.08,.1,2.5],[11.42,11.52,.1,2.5],[8.98,11.52,2.42,2.52]])O(a,b,c,d,yellow,.14,.05);
  O(8.8,L+.05,2.65,3.65,black,.2,.35);sign(F,9,13.4,2.75,3.55,words(null,'#fff',['Coffee']),.4,.8);
  O(12.4,L-.2,0,.55,col('#8a6a55'),.1,.1);
  done(F.g);done(g);
  const fr=new THREE.Group();paving(fr,[at(P[0],P[1],-1,0),at(P[0],P[1],L+.5,0),at(P[0],P[1],L+.5,9),at(P[0],P[1],-1,9)],tex('#9a7568','#80604f',.4,.4));
  {const p=at(P[0],P[1],8.4,2);cyl(fr,.04,.04,2.8,6,steel,p[0],H(...p)+1.4,p[1]);bx(fr,.5,.75,.06,col('#1f5fb8'),p[0],H(...p)+2.8,p[1]).rotation.y=F.g.rotation.y}done(fr)}

 /* ---------- «Искусство кофе»: один этаж, тёмная вальмовая кровля, золотая волна ---------- */
 {const P=[[-557.6,-352.9],[-549.4,-337.1],[-538.7,-342.5],[-546.9,-358.4]],Hh=3.6,wall=col('#8e7760'),cr=col('#cdb99a'),dk=col('#43322c'),{g,y}=shell(P,Hh,wall),gold2=GM('#e8c455','#ffcf50',1.6);
  hip(P,y+Hh,y+Hh+3,roofM('#43302d'),.22,.7);
  const W=face(P[0],P[1],y),S=face(P[1],P[2],y),E=face(P[2],P[3],y),N=face(P[3],P[0],y);
  for(const f of[W,S,E,N]){on(f)(0,f.L,-.6,.45,dk,.04);on(f)(-.3,f.L+.3,Hh-.14,Hh+.04,dk,.3,.6)}
  for(const f of[W,S])on(f)(.1,f.L-.1,Hh-.2,Hh-.15,gold2,.62,.02);
  // торец к перекрёстку: тёмное панно с названием и светящаяся дверь справа
  {const O=on(S);O(.5,7.6,.45,3.2,col('#4a3a30'),.05);
   sign(S,.7,7.4,.75,3,(c,w,h)=>{c.strokeStyle='#e8c455';c.lineWidth=h*.03;c.beginPath();c.moveTo(0,h*.86);c.bezierCurveTo(w*.3,h*.55,w*.55,h*1.02,w,h*.62);c.stroke();c.fillStyle='#fff';text(c,'Искусство',w*.62,h*.27,h*.27,w*.7,'600');text(c,'кофе',w*.62,h*.53,h*.2,w*.4,'500')},.12,1);
   O(8.3,10.1,.1,2.65,gold2,.07);O(8.42,9.98,.1,2.55,lit,.11);O(9.18,9.23,.1,2.55,dk,.14,.03);O(10.5,11.5,.1,2.4,dk,.06)}
  // фасад вдоль Интернациональной: светлые пилястры, окна, входы, жёлтые указатели
  {const O=on(W),L=W.L;skin(W,0,L,.45,Hh-.15,cr,.015);for(let i=0;i<=6;i++){const x=.2+(L-.4)*i/6;O(x-.2,x+.2,.45,Hh-.15,dk,.08,.1)}
   for(let i=0;i<6;i++){const x=.2+(L-.4)*(i+.5)/6;if(i===1||i===4)O(x-.6,x+.6,.1,2.6,dk,.06),O(x-.48,x+.48,.1,2.45,glass,.1);else win(W,x,.9,1.3,1.8,false,glass,dk)}
   for(const x of[L-4.4,4.4]){O(x-.7,x+.7,2.75,3.3,black,.3,.14);sign(W,x-.65,x+.65,2.78,3.27,words('#17181a','#ffc62e',['кофе']),.39,.9)}}
  for(const f of[E,N])for(let x=2;x<f.L-1;x+=3.2)win(f,x,.9,1.2,1.7,false,glass,dk);
  done(W.g);done(S.g);done(E.g);done(N.g);done(g);
  const fr=new THREE.Group();paving(fr,[at(P[1],P[2],-2,0),at(P[1],P[2],14,0),at(P[1],P[2],14,4.5),at(P[1],P[2],-2,4.5)],tex('#8d8780','#726c66',.4,.4));
  rail(fr,[at(P[1],P[2],-2.5,5),at(P[1],P[2],9,5)]);
  // красный навес террасы справа
  {const p=at(P[1],P[2],13.6,-2);const ry=S.g.rotation.y;bx(fr,3.4,.1,2.6,col('#7a2a2e'),p[0],H(...p)+2.9,p[1]).rotation.y=ry;for(const d of[-1.6,1.6]){const q=at(P[1],P[2],13.6+d,-.8);cyl(fr,.05,.05,2.9,6,dk,q[0],H(...q)+1.45,q[1])}}
  done(fr)}

 /* ---------- «Мечта», Красная, 53: синяя кровля-фриз, арка на скошенном углу ---------- */
 {const sw=[-609,-350.9],c=[-589.7,-361.5],ne=[-603.5,-386.4];const c1=at(sw,c,18),c2=at(c,ne,4);
  const P=[[-614.6,-361.1],sw,c1,c2,ne,[-614.5,-380.4],[-606.3,-365.6]],Hh=4,wall=col('#e9e8e3'),red=col('#c32f36'),blue=col('#2664b4',{roughness:.5,metalness:.2}),{g,y}=shell(P,Hh,wall);
  flat(g,P,y+5.7,col('#787c80',dbl));
  // наклонный синий фриз по всему контуру
  {const C=[-603,-365],p=[],n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],o=q=>{const dx=q[0]-C[0],dz=q[1]-C[1],l=Math.hypot(dx,dz);return[q[0]+dx/l*.5,q[1]+dz/l*.5]},A=o(a),B=o(b);
    p.push(A[0],y+Hh-.1,A[1],B[0],y+Hh-.1,B[1],b[0],y+5.8,b[1],A[0],y+Hh-.1,A[1],b[0],y+5.8,b[1],a[0],y+5.8,a[1])}mesh(g,geoFrom(p,p.filter((_,i)=>i%3!==2)),M('#2664b4',{side:THREE.DoubleSide,roughness:.5,metalness:.2}))}
  const S=face(sw,c1,y),Cf=face(c1,c2,y),E=face(c2,ne,y);
  // сторона Красной: красная стена с плакатами рыбной лавки
  {const O=on(S),L=S.L;skin(S,0,L,.1,Hh-.1,red,.03);const names=['ТУРЦИЯ','НОРВЕГИЯ','КАМЧАТКА','МУРМАНСК','МАГАДАН','САХАЛИН'];
   names.forEach((n,i)=>{const x=.6+i*(L-1.2)/6,w=(L-1.2)/6-.3;sign(S,x,x+w,.8,3,(q,W2,h)=>{q.fillStyle='#f0ede6';q.fillRect(0,0,W2,h);q.fillStyle='#a3202a';text(q,n,W2/2,h*.14,h*.13,W2*.9);q.fillStyle='#8d9a84';q.beginPath();q.ellipse(W2/2,h*.62,W2*.36,h*.25,0,0,7);q.fill();q.fillStyle='#c7b08a';q.beginPath();q.ellipse(W2/2,h*.62,W2*.25,h*.14,0,0,7);q.fill()},.09,.3)})}
  // сторона Интернациональной: белые пилоны и витрины, аптека
  {const O=on(E),L=E.L;glazing(E,.6,L-.6,.45,3.2,white,1.2);for(let i=0;i<=6;i++){const x=.3+(L-.6)*i/6;O(x-.3,x+.3,0,Hh,wall,.16,.12)}
   O(3.2,6.2,3.25,3.85,white,.2,.2);sign(E,3.3,6.1,3.3,3.8,words('#f4f4f0','#c3202c',['✚ АПТЕКА']),.32,1);
   sign(E,9,15,3.3,3.8,words('#17181a','#fff',['АПТЕКА · ОПТИКА']),.2,.9);
   for(let x=L-9;x<L-1;x+=.5)O(x,x+.12,2.9,3.6,GM('#f5cf3a','#ffd040',1.5),.22,.05)}
  // угловой вход с аркой и вывесками
  {const O=on(Cf),L=Cf.L,m=L/2,x=m-L/2;glazing(Cf,m-1.5,m+1.5,.15,3.1,white,.75);
   for(const s of[m-2,m+2])O(s-.25,s+.25,0,4.2,wall,.45,.5);
   const half=(r,mm,z,yy)=>mesh(Cf.g,new THREE.CircleGeometry(r,16,0,Math.PI),mm,x,yy,z);half(2.45,blue,.66,4.2);half(2.05,wall,.69,4.2);half(1.2,glass,.72,4.2);
   O(m-2.45,m+2.45,3.55,4.22,wall,.45,.5);sign(Cf,m-2,m+2,3.62,4.12,words('#1d4f96','#fff',['ТОРГОВЫЙ КОМПЛЕКС']),.73,.6);
   sign(Cf,m-2.4,m+2.4,6.7,8.1,script(null,'#d0252f',['Мечта']),.5,1.2);for(const s of[-1.2,1.2])O(m+s-.04,m+s+.04,5.7,6.8,steel,.45,.05)}
  // стойки на крыше вдоль краёв
  for(const f of[S,E]){for(let x=.5;x<f.L;x+=1.8)bx(f.g,.05,.6,.05,steel,x-f.L/2,6.05,-.3);on(f)(.3,f.L-.3,6.3,6.35,steel,-.3,.04)}
  done(S.g);done(Cf.g);done(E.g);done(g);
  const fr=new THREE.Group();paving(fr,[at(sw,c1,-1,0),c1,c2,at(c2,ne,E.L+1,0),at(c2,ne,E.L+1,3),at(c2,ne,-2.5,3),at(sw,c1,-1,3)],asph);
  rail(fr,[at(sw,c1,3,3.6),at(sw,c1,S.L+2,3.6)]);rail(fr,[at(c2,ne,1,3.6),at(c2,ne,12,3.6)]);
  cross(fr,...at(sw,c1,S.L+1.5,4),S.g.rotation.y+Math.PI/2);done(fr)}

 /* ---------- торговый центр: корпус у перекрёстка (Красная, 68) и главный корпус ---------- */
 {const tile=tex('#a86f3c','#83542c',1.2,.6),dk=tex('#8e4632','#6c3324',1.2,.6),cr=col('#b9a687'),red=col('#cf2530'),frame=col('#6d7378',{metalness:.5}),night=GM('#232c35','#ffd79a',.1);night.roughness=.25;night.metalness=.3;
  const famous=words(null,'#fff',['ДЛЯ ВСЕЙ СЕМЬИ']);
  const logo=(c,w,h)=>{c.fillStyle='#cf2530';c.fillRect(0,0,w,h);c.fillStyle='#fff';text(c,'МАГНИТ',w/2,h*.34,h*.34,w*.92);text(c,'КОСМЕТИК',w/2,h*.72,h*.27,w*.92)};
  {const P=[[-606.1,-319.4],[-597.8,-303.6],[-568.8,-318.7],[-577.1,-334.6]],Hh=12.8,{g,y}=shell(P,Hh,cr);flat(g,P,y+Hh-.05,col('#6c6e70',dbl));
   const F=face(P[2],P[3],y),N=face(P[3],P[0],y),S=face(P[1],P[2],y),O=on(F),L=F.L;
   // низкая бежевая вставка у южного края, пилон и остекление
   O(4,7.6,-.5,14.4,dk,.45,.9);O(4.1,4.4,-.5,14.5,cr,.95,.05);
   sign(F,4.8,7.4,8.4,9.8,logo,.93,.6);sign(F,4.8,7.4,6.4,7.8,logo,.93,.6);
   glazing(F,7.8,L-.2,.3,Hh-.6,frame,1.3,night);for(const h of[3.5,6.6,9.6])O(7.8,L-.2,h,h+.18,dk,.16,.1);
   O(7.6,L+.05,Hh-.6,Hh+.1,tile,.2,.3);O(L-.2,L+.05,0,Hh,dk,.25,.35);
   for(const[a,b,d]of[[3.3,4.2,famous],[7.2,8.1,famous]]){O(7.8,L-.2,a,b,red,.3,.25);sign(F,8.4,L-.8,a+.08,b-.08,d,.45,.7)}
   O(1,2.6,4.6,5.2,white,.25,.4);
   glazing(N,.4,N.L*.55,.3,Hh-.8,frame,1.4,night);on(N)(.2,N.L*.55+.2,3.4,4.2,red,.3,.25);sign(N,1,N.L*.55-.6,3.45,4.15,famous,.45,.7);
   for(const x of[N.L*.65,N.L*.82])for(const h of[1,4.6,8])win(N,x,h,1.4,1.8,false,glass,white);
   for(const x of[4,10,16,22])win(S,x,4.6,1.2,1.6,false,glass,white);
   done(F.g);done(N.g);done(S.g);done(g);
   const fr=new THREE.Group();rail(fr,[at(P[3],P[0],-1,4),at(P[3],P[0],14,4)]);cross(fr,...at(P[2],P[3],L+1,4),F.g.rotation.y+Math.PI/2);done(fr)}
  {const a=[-595,-297.2],b=[-585.5,-279.4],c=[-555.2,-295.6],d=[-564.7,-313.3],k=19/34.4,m0=[d[0]+(a[0]-d[0])*k,d[1]+(a[1]-d[1])*k],m1=[c[0]+(b[0]-c[0])*k,c[1]+(b[1]-c[1])*k],Hh=14.2;
   // уличная часть: четыре этажа, бежево-оранжевые панели и тёмные ленты окон
   const P=[m0,m1,c,d],{g,y}=shell(P,Hh,tile);flat(g,P,y+Hh-.05,col('#6c6e70',dbl));
   const F=face(c,d,y),S=face(m1,c,y),N=face(d,m0,y),O=on(F),L=F.L;
   for(const f of[F,S,N]){skin(f,0,f.L,0,Hh,tile,.015);for(const x of[.15,f.L-.15])on(f)(x-.15,x+.15,0,Hh+.1,tile,.2,.3);on(f)(0,f.L,Hh-.1,Hh+.1,cr,.2,.3)}
   for(const[y0,y1]of[[12.2,13.6],[10.2,11.6]]){glazing(S,.8,S.L-.8,y0,y1,frame,2.2,night);for(const[a0,a1]of[[.5,L/2-.2],[L/2+.2,L-.5]])glazing(F,a0,a1,y0,y1,frame,1.6,night)}
   glazing(S,.8,S.L-.8,6,9.4,frame,1.5,night);for(const[a0,a1]of[[.5,L/2-.2],[L/2+.2,L-.5]])glazing(F,a0,a1,5.2,9.2,frame,1.5,night);
   win(S,S.L*.55,2,1.5,1.8,false,glass,white);
   // первый этаж: витрины, зелёный портал входа и красный фриз
   glazing(F,.6,L-4,.2,3.9,frame,1.4,night);O(L*.56,L*.56+2.2,0,3.95,col('#4fb82e'),.3,.3);O(L*.56+.55,L*.56+1.65,.1,2.7,glass,.48);
   O(0,L+.1,4,5,red,.4,.35);
   done(F.g);done(S.g);done(N.g);done(g);
   // дальнее крыло: три этажа под бордовой металлочерепицей
   const Q=[a,b,m1,m0],brickw=tex('#9c6a52','#7b5040',.5,.16),w=shell(Q,9.2,brickw),man=roofM('#8c1f2a');hip(Q,w.y+8,w.y+12.4,man,.8,.3);
   const R=face(b,m1,w.y);for(const x of[2.5,6.5,11])for(const h of[1,4.4])win(R,x,h,1.5,1.9,false,glass,white);ac(R,4.5,6.4);
   {const O2=on(R);O2(R.L-4.2,R.L-.2,0,2.6,col('#6d2430'),.6,.1)}done(R.g);done(w.g);
   const fr=new THREE.Group();paving(fr,[at(c,d,-1,0),at(c,d,L+1,0),at(c,d,L+1,8),at(c,d,-1,8)],asph);
   rail(fr,[at(c,d,1,3),at(c,d,7,3)]);done(fr);
   const cars=globalThis.carSpots??=[];for(const s of[3.2,6.2,9.4,12.6,15.8])cars.push([...at(c,d,s,5.2),F.g.rotation.y+Math.PI]);
  }}

 /* ---------- переход через Интернациональную между «Мечтой» и торговым центром ---------- */
 {const g=new THREE.Group(),C=[-561.4,-340],u=[-.514,-.857],n=[.857,-.514],q=(s,t)=>[C[0]+n[0]*s+u[0]*t,C[1]+n[1]*s+u[1]*t];
  const paint=col('#e9e9e4',{roughness:.8,side:THREE.DoubleSide});for(let s=-4.3;s<4.4;s+=1.1)paving(g,[q(s,-1.8),q(s+.55,-1.8),q(s+.55,1.8),q(s,1.8)],paint,.2);done(g)}
 LM.add(root);
}
