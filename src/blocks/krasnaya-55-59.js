// Красная, нечётная сторона у перекрёстка с Шалимова (по фото 29.12.2026; размеры на глаз по контурам DB):
// «Полы Двери» (Красная, 55; DB 509), строящийся храм с колокольней и приходской дом (DB 479),
// киоск «Пенуэль» с воротами, дом Красная, 59 (DB 410) и «Додо Пицца» с соседним магазином (DB 407).
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom} from '../core/draping.js';
import {foot} from '../buildings/common.js';
import {snowRoof} from '../buildings/houses.js';
import {GM,LM,M,glowM} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

{const root=new THREE.Group();root.name='krasnaya-55-59';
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

 /* ---------- Красная, 59: два этажа, плитка с бордовыми поясами, выпуклый тёмный витраж ---------- */
 {const P=[[-487.4,-415.3],[-474.8,-422.1],[-482.9,-437.2],[-495.6,-430.4]],y=ground(P),Hh=7.9,g=new THREE.Group();
  const tile=tex('#e2ddd0','#b9b3a5',.62,.62),red=tex('#6d2b2a','#4d1d1c',.62,.62);
  prism(g,P,y-.7,y+Hh,tile);{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),c=new THREE.ShapeGeometry(s);c.rotateX(-Math.PI/2);mesh(g,c,col('#6c6e70'),0,y+Hh-.05,0)}
  const S=face(P[0],P[1],y),W=face(P[3],P[0],y),E=face(P[1],P[2],y),N=face(P[2],P[3],y),L=S.L;
  for(const f of[S,W,E,N]){skin(f,0,f.L,-.6,.55,red,.03);on(f)(-.05,f.L+.05,Hh-.06,Hh+.08,cream,.02,.14)}
  for(const[x0,x1]of[[0,2.4],[L-2.6,L]]){skin(S,x0,x1,5.75,6.45,red,.035);skin(S,x0,x1,2.85,3.5,red,.035)}
  skin(S,0,.3,3.5,5.75,red,.04);skin(S,2.1,2.4,3.5,5.75,red,.04);
  // бордовый проём первого этажа под витражом
  skin(S,3.9,L-4.4,0,2.95,red,.04);
  const O=on(S);
  win(S,1.55,1,1.15,1.55);win(S,L-1.45,1,1.25,1.6);
  O(2.95,3.85,.25,2.45,white,.05);O(3.05,3.75,.35,2.35,glass,.1);
  O(L-4.1,L-3.15,.25,2.45,black,.05);
  // витрина и вход INVITRO
  O(4.9,8.75,.85,2.4,white,.08);O(4.98,6.25,.93,2.32,lit,.13);O(7.45,8.67,.93,2.32,lit,.13);O(6.35,7.35,.25,2.32,white,.12);O(6.45,7.25,.35,2.22,glass,.17);for(const x of[5.62,8.05])O(x-.03,x+.03,.93,2.32,white,.18,.03);
  sign(S,4.9,8.75,2.4,2.85,(c,w,h)=>{c.fillStyle='#10201f';c.fillRect(0,0,w,h);c.fillStyle='#3ff0d8';c.textBaseline='middle';c.font=`italic 800 ${h*.8}px Arial,sans-serif`;c.fillText('INVITRO',w*.02,h*.54,w*.52);c.font=`700 ${h*.36}px Arial,sans-serif`;c.fillText('медицинские',w*.58,h*.3,w*.4);c.fillText('анализы',w*.58,h*.72,w*.4)},.2,1.2);
  // выпуклый витраж второго этажа: 7 граней, переплёт
  {const x0=2.4,x1=L-2.6,n=7,y0=2.95,y1=8.15,bulge=x=>.25+1.05*Math.sin(Math.PI*(.12+.76*(x-x0)/(x1-x0))),V=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;V.push([x-L/2,bulge(x)])}
   const plate=(y2,y3,m,out)=>{const Q=[[x0-L/2,0],...V.map(v=>[v[0],v[1]+out]),[x1-L/2,0]];prism(S.g,Q,y2,y3,m);const s=new THREE.ShapeGeometry(new THREE.Shape(Q.map(p=>new THREE.Vector2(p[0],-p[1]))));s.rotateX(-Math.PI/2);mesh(S.g,s,m,0,y3,0);const b=s.clone();mesh(S.g,b,col('#4a2a27',dbl),0,y2,0)};
   const gm=M('#22292d',{roughness:.2,metalness:.35,side:THREE.DoubleSide});plate(y0,y1,gm,0);
   for(const[a,b]of[[y0,y0+.14],[3.85,3.91],[5.2,5.26],[6.15,6.21],[7.1,7.16],[y1-.12,y1+.04]])plate(a,b,cream,.05);
   for(let i=0;i<=n;i++)bx(S.g,.08,y1-y0,.1,cream,V[i][0],(y0+y1)/2,V[i][1]+.04);
   for(const x of[x0+1,x1-1.6])bx(S.g,.5,.8,.7,red,x-L/2,y0-.35,.3)}
  // вывески
  sign(S,.35,2.05,3.65,5.55,(c,w,h)=>{c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.beginPath();c.ellipse(w/2,h*.12,w*.14,h*.1,0,0,7);c.fill();c.strokeStyle='#2a4e9a';c.lineWidth=3;c.stroke();
   for(const[s,cl,yy]of[['ДОМТЕЛЕКОМ','#1c67d8',.4],['ИНТЕРНЕТ','#1b3f96',.64],['ПРОВАЙДЕР','#1b3f96',.86]]){c.fillStyle=cl;c.font=`800 ${h*.19}px "Golos Text",Arial,sans-serif`;c.fillText(s,w/2,h*yy,w*.97)}},.09,.9);
  sign(S,L-2.55,L-2,3.15,6.55,(c,w,h)=>{c.fillStyle='#101012';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e02a35';c.font=`italic 800 ${w*.95}px Georgia,serif`;c.fillText('N',w/2,h*.08);c.fillStyle='#fff';c.font=`700 ${w*.72}px Georgia,serif`;[...'efertiti'].forEach((s,i)=>c.fillText(s,w/2,h*(.2+i*.105)))},.16,1);
  sign(S,.05,.75,2.35,2.95,words('#c5303a','#fff',['КРАСНАЯ','59']),.1,.2);
  sign(S,L-1.85,L-.95,1.35,1.75,words('#c5303a','#fff',['АРЕНДА']),.18,.2);
  // боковые фасады: бордовые пояса, окна, кондиционеры
  for(const f of[W,E]){skin(f,f.L-2.6,f.L,5.75,6.45,red,.035);skin(f,f.L-2.6,f.L,2.85,3.5,red,.035);
   on(f)(f.L-7.6,f.L-3.2,3.4,6.6,red,.03);for(let i=0;i<4;i++)win(f,f.L-7.05+i*1.1,3.75,.9,2.45,false,glass,black);
   win(f,f.L-4,1,1.2,1.5);win(f,3,1,1.2,1.5);win(f,3,4.2,1.2,1.5);ac(f,6,1.9);ac(f,6,2.7)}
  // крыльцо: две ступени плиточной площадки с серыми бортами
  const pav=tex('#9a5f4e','#7a463a',.4,.2),edge=col('#8d8b86');
  O(-.6,L+2,-.4,.07,pav,3.4,6.6);
  for(const[x0,x1,d,h]of[[1.9,L-.2,2.5,.16],[2.4,L-.4,2,.3]]){O(x0,x1,-.5,h,pav,d/2,d);O(x0,x1,h-.1,h+.02,edge,d+.03,.14)}
  done(S.g);done(W.g);done(E.g);done(N.g);done(g);
  // ограждение у тротуара с разрывом у перехода, знаки
  const fr=new THREE.Group(),a=P[0],b=P[1];rail(fr,[at(a,b,-1.5,4.4),at(a,b,0,4.4)]);rail(fr,[at(a,b,3.4,4.4),at(a,b,L+1.8,4.4)]);
  post(fr,...at(a,b,5.2,4.7),'X');post(fr,...at(a,b,L-3,4.7),'P');done(fr)}

 /* ---------- «Додо Пицца» и соседний магазин: один этаж, бордовая металлочерепица ---------- */
 {const P=[[-471.3,-419.7],[-454.3,-428.1],[-463.6,-447.1],[-480.6,-438.9]],y=ground(P),Hh=3.6,g=new THREE.Group();
  const wall=col('#d9cfb4'),red=col('#a8403c'),vin=col('#6e2430');prism(g,P,y-.7,y+Hh,wall);
  hip(P,y+Hh,y+Hh+2.3,roofM('#6b2431'),.3,.6);
  const S=face(P[0],P[1],y),O=on(S),L=S.L;
  for(const f of[S,face(P[3],P[0],y),face(P[1],P[2],y),face(P[2],P[3],y)]){on(f)(0,f.L,-.6,.45,col('#77706a'),.02);on(f)(-.3,f.L+.3,Hh-.12,Hh+.06,vin,.2,.5);if(f!==S)done(f.g)}
  O(1,5.1,.5,3.2,vin,.03);O(1.15,4.95,.65,2.95,black,.06);for(let i=0;i<4;i++)O(1.22+i*.93,2.05+i*.93,.72,2.4,lit,.09);O(1.22,4.87,2.45,2.9,lit,.09);
  sign(S,1.4,4.7,2.48,2.86,words(null,'#fff',['ПИЦЦЕРИЯ · ДОСТАВКА']),.15,1);
  O(5.65,6.95,0,2.75,black,.05);O(5.75,6.27,.1,2.6,lit,.1);O(6.33,6.85,.1,2.6,lit,.1);
  O(7.4,L-.1,.45,3.2,red,.03);for(const x of[7.4,10.1,13,15.9,L-.25])O(x-.2,x+.2,0,Hh,wall,.08);
  for(const x of[8.75,11.55,14.45,17.4])win(S,x,.7,1.7,1.95,false,glass,white);
  // буквы на скате и знак
  sign(S,1.5,7,3.85,4.75,(c,w,h)=>{const s=h*.92;c.fillStyle='#ff6a13';c.beginPath();c.roundRect(2,(h-s)/2,s,s,s*.2);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(s*.52,h*.46,s*.27,0,7);c.fill();c.fillStyle='#ff6a13';c.beginPath();c.moveTo(s*.55,h*.45);c.lineTo(s*.95,h*.56);c.lineTo(s*.55,h*.66);c.fill();
   c.fillStyle='#ffc62e';c.textBaseline='middle';c.font=`900 ${h*.72}px "Golos Text",Arial,sans-serif`;c.fillText('ДОДОПИЦЦА',s*1.2,h*.54,w-s*1.25)},.35,1.1);
  for(const x of[1.5,2.4,3.3]){const t=mesh(S.g,new THREE.TorusGeometry(.42,.045,6,14,Math.PI),col('#e8701a'),x-L/2,.05,2.1);t.rotation.y=.5}
  O(7.05,7.45,.3,.95,col('#b8242a'),.45,.3);
  O(-.6,L+.4,-.4,.07,tex('#8f6355','#6f4a40',.4,.2),2.4,4.6);
  done(S.g);done(g);
  const fr=new THREE.Group(),a=P[0],b=P[1];rail(fr,[at(a,b,-1.6,4.4),at(a,b,4.6,4.4)]);done(fr)}

 /* ---------- храм (достраивается): два этажа, бордовая кровля, колокольня с золотой главой, леса ---------- */
 const SW=[-531,-389.7],SE=[-508.1,-401.3],NE=[-515.7,-416.3],NW=[-538.7,-404.7];
 {const A=at(SW,SE,17.4,0),B=at(NW,NE,17.4,0),P=[SW,A,B,NW],y=ground(P),Hh=8.2,g=new THREE.Group();
  const stone=tex('#8a8274','#6c655a',.9,.45);prism(g,P,y-.8,y+Hh,stone);
  hip(P,y+Hh,y+Hh+2.6,roofM('#6e2634'),.35,.8);
  const S=face(SW,A,y),Wf=face(NW,SW,y),N=face(B,NW,y),Ef=face(A,B,y);
  for(const x of[3,6.7,10.1,13.8])win(Ef,x,5,1,1.6,true);done(Ef.g);
  for(const f of[S,Wf,N]){on(f)(0,f.L,-.6,.7,col('#6f675c'),.03);on(f)(0,f.L,4.1,4.3,col('#c3bcae'),.05);on(f)(-.3,f.L+.3,Hh-.3,Hh+.02,col('#6e2634'),.3,.6);
   for(let x=2.2;x<f.L-1;x+=2.75){win(f,x,5,1,1.6,true);win(f,x,1.1,1,1.5,false,glass,dark)}}
  // икона в арке над западной частью фасада
  {const O=on(S);O(3.95,5.35,4.7,6.9,white,.14);const a=mesh(S.g,new THREE.CircleGeometry(.7,12,0,Math.PI),white,4.65-S.L/2,6.9,.19);a.castShadow=false;O(4.15,5.15,4.85,6.85,col('#8fa6bd'),.2);mesh(S.g,new THREE.CircleGeometry(.38,12),col('#a8403c'),4.65-S.L/2,6,.25)}
  // леса и зелёная сетка у западного угла
  {const wood=col('#b58a52'),net=M('#7fb8a0',{transparent:true,opacity:.62,side:THREE.DoubleSide,roughness:.9});
   for(const f of[S,Wf]){const x0=f===S?0:f.L-4.2,O=on(f);for(let i=0;i<=3;i++)for(const z of[.35,1.3])bx(f.g,.12,8.3,.12,wood,x0+i*1.4-f.L/2,4.15,z);for(const yy of[2,4,5.9,7.7])O(x0-.2,x0+4.4,yy,yy+.1,wood,.83,1.05);
    const q=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.7),net);q.position.set(x0+2.1-f.L/2,6.85,1.45);q.position.applyAxisAngle(new THREE.Vector3(0,1,0),f.g.rotation.y).add(f.g.position);q.rotation.y=f.g.rotation.y;root.add(q)}}
  done(S.g);done(Wf.g);done(N.g);done(g);
  // колокольня: восьмерик на кирпичных столбах с арками, луковица и крест
  {const c=at(SW,SE,4.2,-5),t=new THREE.Group();t.position.set(c[0],y+Hh,c[1]);t.rotation.y=Math.atan2(.45,.893);t.scale.setScalar(.88);
   const br=tex('#80604c','#59402f',.5,.16),br2=col('#5e4334'),R=2.35;cyl(t,2.8,2.8,2.6,8,br,0,1.4,0);cyl(t,2.95,2.95,.3,8,br2,0,2.8,0);
   for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;cyl(t,.3,.34,3.1,8,br,Math.sin(a)*R,4.45,Math.cos(a)*R);
    const m=(i+1)*Math.PI/4,h=R*Math.cos(Math.PI/8),arch=mesh(t,new THREE.TorusGeometry(.72,.22,6,10,Math.PI),br,Math.sin(m)*h,5.7,Math.cos(m)*h);arch.rotation.y=m}
   cyl(t,2.55,2.55,.55,8,br2,0,6.7,0);cyl(t,2.4,2.55,.3,16,gold,0,7.1,0);
   mesh(t,new THREE.LatheGeometry([[2.15,0],[2.5,.55],[2.55,1.15],[2.25,1.9],[1.6,2.55],[.85,3.05],[.35,3.55],[.16,4],[0,4.05]].map(p=>new THREE.Vector2(...p)),20),gold,0,7.2,0);
   cyl(t,.14,.18,.55,8,gold,0,11.4,0);bx(t,.14,1.6,.1,gold,0,12.4,0);bx(t,.85,.12,.1,gold,0,12.65,0);bx(t,.4,.1,.1,gold,0,12.98,0);
   cyl(t,.34,.5,.6,8,br2,0,5.6,0);done(t)}
  // строительный забор вдоль Красной
  const fr=new THREE.Group();for(let s=0,i=0;s<16.5;s+=2.2,i++){const p=at(SW,SE,s+1.1,2.4);bx(fr,2.15,2.05,.07,col(i<2?'#2455a8':'#1f5a45'),p[0],H(...p)+1.02,p[1]).rotation.y=Math.atan2(.45,.893)}
  rail(fr,[at(SW,SE,-4,5.4),at(SW,SE,22,5.4)]);done(fr)}

 /* ---------- приходской дом на углу с Шалимова: плитка, коричневые лопатки, синяя кровля ---------- */
 {const A=at(SW,SE,17.4,0),B=at(NW,NE,17.4,0),P=[A,SE,NE,B],y=ground(P),Hh=4.6,g=new THREE.Group();
  const tile=tex('#d8d0c0','#b4ab9a',.6,.6),brown=col('#4a332c'),plinth=col('#6a2f2a');prism(g,P,y-.8,y+Hh,tile);
  hip(P,y+Hh,y+Hh+1.1,roofM('#2457a8'),.4,.45);
  const E=face(SE,NE,y),S=face(A,SE,y),N=face(NE,B,y),O=on(E),L=E.L;
  for(const f of[E,S,N]){on(f)(0,f.L,-.6,.6,plinth,.04);on(f)(-.1,f.L+.1,Hh-.75,Hh,brown,.1,.2);on(f)(-.3,f.L+.3,Hh-.05,Hh+.15,white,.25,.5)}
  // тёплый угловой эркер
  O(0,1.9,.5,Hh-.75,col('#d3b374'),.2,.4);win(E,.95,1.5,.7,1.6,false,glass,dark);
  for(const[a,b]of[[1.9,2.85],[9.95,10.9],[L-1.05,L]])O(a,b,0,Hh-.7,brown,.1,.2);
  for(const x of[3.6,7.3])win(E,x,1.1,1.05,1.7,true);for(const x of[12.2,13.9])win(E,x,.7,.8,1.35,true);
  for(const x of[3.6,7.3,12.2,13.9])for(const d of[-.22,.22])O(x+d-.015,x+d+.015,x<10?1.1:.7,x<10?2.8:2.05,white,.17,.03);
  // кованый крест, изображение Троицы, кондиционер
  {const iron=col('#2b211d',{metalness:.5});O(5.42,5.54,1.6,3.75,iron,.1,.05);O(4.75,6.21,3.05,3.17,iron,.1,.05);O(5.1,5.86,1.85,1.95,iron,.1,.05);
   for(const[x,yy]of[[5.48,3.75],[4.75,3.11],[6.21,3.11]])mesh(E.g,new THREE.TorusGeometry(.11,.03,4,8),iron,x-L/2,yy,.11);
   const x=13.05-L/2,ring=(dx,dy,r)=>mesh(E.g,new THREE.TorusGeometry(r,.04,4,10),iron,x+dx,dy,.11);
   for(const[dx,dy]of[[-.55,2.75],[0,3.15],[.55,2.75]]){ring(dx,dy,.34);ring(dx,dy+.3,.14);const w=ring(dx*1.5,dy-.1,.22);w.scale.set(.6,1.4,1)}O(12,14.1,2.3,2.38,iron,.1,.05)}
  ac(E,8.9,3);win(S,4,1.1,1,1.6,true);
  done(E.g);done(S.g);done(N.g);done(g);
  // пристройка дальше по улице: бежевый низ, белый профлист, синий край
  {const Q=[NE,at(SE,NE,L+3.2,0),at(SE,NE,L+3.2,-5),at(SE,NE,L,-5)],n=new THREE.Group(),yy=ground(Q);foot.push(Q);
   prism(n,Q,yy-.6,yy+2.7,tile);prism(n,Q,yy+2.7,yy+3.95,tex('#e8e8e5','#c6c8c8',.18,3));prism(n,Q,yy+3.9,yy+4.1,col('#2457a8'));prism(n,Q,yy-.6,yy+.55,plinth);
   const s=new THREE.ShapeGeometry(new THREE.Shape(Q.map(p=>new THREE.Vector2(p[0],-p[1]))));s.rotateX(-Math.PI/2);mesh(n,s,col('#2457a8',dbl),0,yy+4.1,0);done(n)}
  // ворота во двор: кирпичные столбы и кованые створки
  {const n=new THREE.Group(),brick=tex('#7c5446','#a89488',.26,.075),iron=col('#1c1c1e',{metalness:.5});
   for(const s of[L+3.6,L+7.4]){const p=at(SE,NE,s,-.6),yy=H(...p);bx(n,.55,2.6,.55,brick,p[0],yy+1.3,p[1]).rotation.y=E.g.rotation.y;mesh(n,new THREE.SphereGeometry(.2,8,6),brick,p[0],yy+2.8,p[1])}
   // правая створка закрыта, левая открыта во двор
   for(let s=L+5.55;s<L+7.1;s+=.17){const p=at(SE,NE,s,-.6),yy=H(...p);bx(n,.035,2.15,.035,iron,p[0],yy+1.08,p[1])}
   for(const h of[.2,1.75])for(let s=L+5.55;s<L+6.9;s+=.6){const p=at(SE,NE,s+.3,-.6);bx(n,.65,.06,.05,iron,p[0],H(...p)+h,p[1]).rotation.y=E.g.rotation.y}
   done(n)}
  // парковка перед фасадом: чёрно-белые столбики у въезда, знак
  const fr=new THREE.Group();for(const s of[L+3.9,L+7.9]){const p=at(SE,NE,s,2.4),yy=H(...p);for(let i=0;i<5;i++)cyl(fr,.09,.09,.22,8,i%2?black:white,p[0],yy+.11+i*.22,p[1])}
  {const p=at(SE,NE,3.6,5),s=new THREE.Group();s.position.set(p[0],H(...p),p[1]);s.rotation.y=E.g.rotation.y;cyl(s,.04,.04,2.8,6,steel,0,1.4,0);sign(s,-.33,.33,2.25,2.91,words('#1f5fb8','#fff',['P']),.06,.3);sign(s,-.33,.33,1.85,2.21,words('#f4f4f0','#111',['♿']),.06,.2);fr.add(s)}
  done(fr)}

 /* ---------- «Пенуэль»: жёлтый сайдинг, коричневая кровля-колпак, ролеты ---------- */
 {const L0=16.8,a=at(SE,NE,L0+7.8,-.7),b=at(SE,NE,L0+14.8,-.7),c=at(SE,NE,L0+14.8,-6.2),d=at(SE,NE,L0+7.8,-6.2),P=[a,b,c,d],y=ground(P),g=new THREE.Group();foot.push(P);
  const siding=tex('#d8bf7c','#bfa463',.22,3),brown=col('#4b302b');prism(g,P,y-.6,y+3,siding);
  hip(P,y+2.9,y+4.3,roofM('#4a302d'),.82,.35);
  const F=face(a,b,y),S=face(d,a,y),O=on(F);
  for(const f of[F,S,face(b,c,y)]){for(const x of[.08,f.L-.08])on(f)(x-.08,x+.08,0,2.95,brown,.06);on(f)(0,f.L,-.5,.18,col('#8a8780'),.03);if(f!==F&&f!==S)done(f.g)}
  for(const x of[1.4,5.7]){O(x-.55,x+.55,.2,2.45,white,.06);O(x-.62,x+.62,2.45,2.65,white,.12,.16);for(let yy=.35;yy<2.4;yy+=.18)O(x-.53,x+.53,yy,yy+.02,col('#c9c9c6'),.11,.02)}
  O(1,1.8,1,1.55,glass,.13);O(3,4.15,.1,2.4,brown,.07);
  sign(F,2.65,4.55,2.45,2.9,words('#efece4','#8a2222',['ПЕНУЭЛЬ']),.14,.3);
  ac(S,S.L-1.4,2.05);
  sign(S,.9,2.9,3.15,3.65,(q,w,h)=>{q.fillStyle='#8a5a2e';q.fillRect(0,0,w,h);q.strokeStyle='#d9b066';q.lineWidth=6;q.strokeRect(6,6,w-12,h-12);q.fillStyle='#d9b066';for(let i=0;i<9;i++)q.fillRect(w*(.12+i*.09),h*.35,w*.045,h*.3)},.3,.2);
  done(F.g);done(S.g);done(g);
  // можжевельник у дальнего угла
  const fr=new THREE.Group(),lf=col('#2f4a30',{roughness:.95});for(const[s,o,r]of[[L0+13.6,.9,.75],[L0+14.6,.6,.95],[L0+15.5,.9,.65]]){const p=at(SE,NE,s,o),m=mesh(fr,new THREE.IcosahedronGeometry(r,1),lf,p[0],H(...p)+r*.35,p[1]);m.scale.y=.6}done(fr)}

 /* ---------- «Полы Двери», Красная, 55: скошенный угол, красный вход, синяя кровля с красными щитами ---------- */
 {const sw=[-562.5,-368.5],se=[-549,-375.8],ne=[-559.6,-395.1],nw=[-573,-387.6],c1=at(sw,se,4.5),c2=at(sw,nw,4.5),P=[c2,c1,se,ne,nw],y=ground(P),Hh=3.7,g=new THREE.Group();
  const grey=col('#a7abb0'),red=col('#d2452f'),redB=col('#c4503c'),blue=col('#2a62b8');prism(g,P,y-.7,y+Hh,grey);
  hip(P,y+Hh,y+Hh+2.5,roofM('#2763bd'),.38,.6);
  const Cf=face(c2,c1,y),S=face(c1,se,y),W=face(nw,c2,y),E=face(se,ne,y),N=face(ne,nw,y);
  for(const f of[Cf,S,W,E,N]){on(f)(0,f.L,-.6,.35,col('#6f7276'),.03);on(f)(-.2,f.L+.2,Hh-.15,Hh+.08,white,.25,.55)}
  {const O=on(Cf),m=Cf.L/2;skin(Cf,0,Cf.L,.35,Hh-.15,red,.03);O(m-1,m+1,0,2.7,white,.06);O(m-.9,m-.03,.1,2.6,glass,.11);O(m+.03,m+.9,.1,2.6,glass,.11);
   sign(Cf,.45,1.85,.7,2.7,words('#efece6','#c4392a',['ДВЕРИ','ОТ','3999']),.1,.2);sign(Cf,Cf.L-1.85,Cf.L-.45,.7,2.7,words('#efece6','#c4392a',['ПОЛЫ','ЛАМИНАТ']),.1,.2);
   for(const x of[.15,Cf.L-.15])O(x-.06,x+.06,0,Hh,white,.14,.12)}
  for(let x=2;x<S.L-1;x+=2.7)win(S,x,.85,1.35,2);for(let x=2.2;x<W.L-1.5;x+=3.6)win(W,x,.85,1.8,2);for(let x=3;x<E.L-1;x+=4)win(E,x,.9,1.3,1.8);
  ac(S,.8,2.6);ac(W,4,2.7);ac(W,11.2,2.7);
  const board=(f,x0,x1,text)=>{on(f)(x0,x1,4.05,5.25,redB,.2,.18);sign(f,x0+.15,x1-.15,4.15,5.15,words(null,'#fff',[text]),.31,.6);for(const x of[x0+.5,x1-.5])on(f)(x-.05,x+.05,3.7,4.1,steel,.1)};
  board(S,1.6,S.L-.6,'ДВЕРИ ПОЛЫ');board(W,W.L-10.5,W.L-2,'ПОЛЫ ДВЕРИ');
  on(Cf)(Cf.L/2-1.3,Cf.L/2+1.3,4.2,4.75,white,.2,.12);sign(Cf,Cf.L/2-1.25,Cf.L/2+1.25,4.22,4.73,words('#f2f2ee','#222',['Красная, 55']),.28,.3);
  for(const f of[Cf,S,W,E,N])done(f.g);done(g);
  const fr=new THREE.Group();rail(fr,[at(sw,se,5.5,3),at(sw,se,21,3)]);rail(fr,[at(sw,se,-.5,3),at(sw,se,3,3)]);
  post(fr,...at(sw,se,3.6,3.4),'X');done(fr)}

 /* ---------- асфальт перед приходским домом и стоянка у дома 59; машины на местах из снимков ---------- */
 {const g=new THREE.Group(),asph=col('#5c5e60',{roughness:.95});
  const pad=P=>{const p=[];for(const[i,j,k]of[[0,1,2],[0,2,3]])for(const n of[i,k,j])p.push(P[n][0],H(...P[n])+.06,P[n][1]);const uv=[];for(let t=0;t<p.length;t+=3)uv.push(p[t],p[t+2]);const geo=geoFrom(p,uv);if(geo.attributes.normal.getY(0)<0){const a=geo.attributes.position.array;for(let t=0;t<a.length;t+=9)for(let c=0;c<3;c++){const v=a[t+3+c];a[t+3+c]=a[t+6+c];a[t+6+c]=v}geo.computeVertexNormals()}mesh(g,geo,asph)};
  pad([at(SE,NE,-.5,.1),at(SE,NE,25,.1),at(SE,NE,25,6),at(SE,NE,-.5,6)]);
  const w0=[-495.6,-430.4],w1=[-487.4,-415.3];pad([at(w0,w1,0,0),at(w0,w1,17,0),at(w0,w1,17,7),at(w0,w1,0,7)]);done(g);
  const cars=globalThis.carSpots??=[];
  for(const s of[3.2,6.2,10.4,13.6])cars.push([...at(SE,NE,s,3.3),Math.atan2(-.893,.45)]);
  for(const s of[3.5,6.6,9.7])cars.push([...at(w0,w1,s,3.3),Math.atan2(.88,-.475)]);
  cars.push([-461,-417.6,Math.atan2(-.45,-.893)])}
 LM.add(root);
}
