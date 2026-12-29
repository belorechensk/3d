// Квартал Ленина — Мира
import {THREE} from '../core/loader.js';
import {wallMat,mansard,pane,boxGeo,polygonGeo} from './mira-photo-materials.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {paverTex} from '../roads/street-plan.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,M} from '../landmarks/common.js';



{const G0=new THREE.Group();scene.add(G0);
 const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
 const white=mat('#e9e7e0'),cream=mat('#d9cfb6'),navy=mat('#343b4c'),dgrey=mat('#4a4d52'),frame=mat('#e8e8e4',{roughness:.6}),dframe=mat('#2a2d31',{roughness:.5,metalness:.4}),
  tile=mat('#2f3033',{roughness:.55,metalness:.3}),maroon=mat('#6e2c30',{roughness:.6}),stone=mat('#8d877c'),metal=mat('#c9cdd2',{metalness:.8,roughness:.35}),
  glass=GM('#2c3f52','#ffcf8a',.2);glass.roughness=.15;glass.metalness=.45;
 let base=0,G=G0;
 // локальные оси здания: x — вправо для смотрящего на фасад, z — от стены к улице; P — середина фасада, n — нормаль наружу
 const frameAt=(x,z,nx,nz)=>{const l=Math.hypot(nx,nz);nx/=l;nz/=l;const g=new THREE.Group();base=H(x,z)+.18;g.position.set(x,base,z);g.rotation.y=Math.atan2(nx,nz);G0.add(g);G=g;return g};
 const add=m=>{m.castShadow=m.receiveShadow=true;G.add(m);return m};
 const box=(w,h,d,m,x,y,z,ry=0)=>{const b=new THREE.Mesh(boxGeo(w,h,d,m),m);b.position.set(x,y,z);b.rotation.y=ry;return add(b)};
 const body=(x0,x1,d,h,m,z=0)=>box(x1-x0,h+1.4,d,m,(x0+x1)/2,(h-1.4)/2,z-d/2);
 const quad=(p,m)=>add(new THREE.Mesh(polygonGeo(p,m),m));
 const both=m=>{const c=m.clone();c.side=THREE.DoubleSide;return c};
 // усечённая крыша (мансарда/вальма): низ x0..x1 × z0..z1, верх уже на ix, iz
 const roof=(x0,x1,z0,z1,y0,y1,ix,iz,m0)=>{const m=both(m0),a=[x0,y0,z1],b=[x1,y0,z1],c=[x1,y0,z0],d=[x0,y0,z0],A=[x0+ix,y1,z1-iz],B=[x1-ix,y1,z1-iz],C=[x1-ix,y1,z0+iz],D=[x0+ix,y1,z0+iz];
  quad([a,b,B,A],m);quad([b,c,C,B],m);quad([c,d,D,C],m);quad([d,a,A,D],m);quad([A,B,C,D],m)};
 // щипец на фасад: треугольник и два ската вглубь
 const gable=(x0,x1,z1,z0,y0,y1,mw,mr)=>{const c=(x0+x1)/2;quad([[x0,y0,z1],[x1,y0,z1],[c,y1,z1]],both(mw));quad([[x0-.3,y0,z1+.3],[c,y1+.14,z1+.3],[c,y1+.14,z0],[x0-.3,y0,z0]],both(mr));quad([[c,y1+.14,z1+.3],[x1+.3,y0,z1+.3],[x1+.3,y0,z0],[c,y1+.14,z0]],both(mr))};
 const win=(x,y,w,h,z=0,fr=frame,cols=2)=>{box(w+.16,h+.16,.08,fr,x,y,z+.04);box(w,h,.06,glass,x,y,z+.07);for(let i=1;i<cols;i++)box(.06,h,.05,fr,x-w/2+w*i/cols,y,z+.1)};
 const door=(x,w,h,z=0)=>{box(w+.2,h+.1,.1,frame,x,h/2,z+.05);box(w,h,.08,glass,x,h/2,z+.08);box(.06,h,.06,dframe,x,h/2,z+.12)};
 const sign=(text,w,h,bg,fg,x,y,z,ry=0)=>{const t=canvasTex((g,W,Hh)=>{g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const L=text.split('\n');let s=Hh/L.length*.7;g.font=`800 ${s}px "Golos Text",sans-serif`;const k=Math.min(1,W*.92/Math.max(...L.map(q=>g.measureText(q).width)));g.font=`800 ${s*k}px "Golos Text",sans-serif`;L.forEach((q,i)=>g.fillText(q,W/2,Hh*(i+.5)/L.length))},Math.round(Math.min(1024,w*96)),Math.round(Math.min(512,h*96)),true,false);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat('#ffffff',{map:t,roughness:.6}));p.position.set(x,y,z);p.rotation.y=ry;return add(p)};
 const block=(P,top)=>{P.top=top;foot.push(P)};
 const rail=(x0,x1,y,z,m=white)=>{box(x1-x0,.1,.14,m,(x0+x1)/2,y+.9,z);for(let x=x0+.15;x<x1;x+=.34)box(.11,.85,.11,m,x,y+.45,z)};
 const stairs=(x,w,h,z0,m=stone)=>{const n=Math.round(h/.18);for(let i=0;i<n;i++)box(w,h-i*h/n,.3,m,x,(h-i*h/n)/2,z0+.15+i*.3)};

 /* --- линия фасадов по Гоголя: s — метры от западного угла дома Гоголя, 40 к востоку --- */
 const O=[101.3,230.7],U=[.8373,-.5469],N=[-.5469,-.8373];
 const at=(s,d=0)=>[O[0]+U[0]*s+N[0]*d,O[1]+U[1]*s+N[1]*d];
 const front=(s0,s1,d=0)=>{frameAt(...at((s0+s1)/2,d),...N);return(s1-s0)/2};
 const lot=(s0,s1,depth,top)=>block([at(s0),at(s1),at(s1,-depth),at(s0,-depth)],top);

 /* Гоголя, 40 (DB 235): банк, тёмная металлочерепица мансарды, арочные окна, выступ из стекла */
 {const h=front(0,28);body(-h,h,13.5,7.2,cream);
  for(const x of[-h+.3,-8.2,-4.3,4.3,8.2,h-.3])box(.55,7.2,.2,dgrey,x,3.6,.06);
  for(const x of[-11.5,-6.2,6.2,11.5]){win(x,5.1,2.5,2.3,0,dframe,3);win(x,1.75,2.6,2.3,0,dframe,3)}
  box(28,.5,.2,dgrey,0,3.55,.08);sign('РОССЕЛЬХОЗБАНК',9,.75,'#1f7a3a','#ffffff',0,3.55,1.62);
  /* центральный эркер с аркой */
  box(5.4,7.4,1.4,dframe,0,3.7,.7);for(const x of[-1.75,0,1.75]){win(x,5.3,1.55,3,1.4,frame,2);win(x,1.6,1.55,2.6,1.4,frame,2)}
  roof(-h-.3,h+.3,-13.8,.35,7.2,10.3,1.5,1.5,tile);
  const half=(r,m,y,z)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.35,24,1,false,Math.PI/2,Math.PI),m);c.rotation.x=Math.PI/2;c.position.set(0,y,z);add(c)};
  box(4.6,1.2,1.2,cream,0,7.8,.6);half(2.5,tile,8.4,.95);half(1.9,cream,8.4,1.12);half(1.25,glass,8.45,1.3);
  for(const x of[-9,9]){box(2.3,1.5,1,tile,x,8.45,-.35);const c=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,1.05,20,1,false,Math.PI/2,Math.PI),tile);c.rotation.x=Math.PI/2;c.position.set(x,9.15,-.35);add(c);win(x,8.6,1.5,1.3,.16,frame,2)}
  stairs(9.5,3.6,.9,.1);door(9.5,2,2.7,.12);sign('СИТИЛИНК',3.4,.55,'#d9532c','#ffffff',9.5,3.05,.3);
  for(const x of[7.6,11.4])box(.05,.05,1.6,metal,x,1.35,.8);lot(0,28,13.5,10.3)}

 /* угловая стеклянная башня-эркер с мансардным колпаком */
 {const h=front(28,38);body(-h,h,9,9.6,dgrey);
  for(const y of[5,8])for(const x of[-3.8,3.8])win(x,y,1.5,2,0,dframe,2);
  const oct=(r,y0,y1,m,r1=r)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r,y1-y0,8),m);c.position.set(-1,(y0+y1)/2,-.5);c.rotation.y=Math.PI/8;add(c)};
  oct(2.7,3.1,9.6,glass);for(const y of[3.1,5.2,7.4,9.6])oct(2.76,y-.08,y+.08,dframe);
  for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;box(.12,6.5,.12,dframe,-1+Math.sin(a)*2.7,6.35,-.5+Math.cos(a)*2.7)}
  oct(3.05,9.6,11.9,tile,1.7);roof(-h,h,-9.2,.3,9.6,11.2,1.2,1.2,tile);
  door(-1,1.8,2.6,0);sign('ЛОМБАРД',.55,2.6,'#f2c81e','#1b1b1b',2.4,1.7,.1);lot(28,38,9,11.9)}

 /* одноэтажные павильоны (DB 199): «BingoBoom», домик с острой крышей, белый магазин */
 {let h=front(38,48);body(-h,h,11,3.7,navy);
  box(10,.75,.5,mat('#1c1f26'),0,3.35,.2);sign('BingoBoom',3.4,.55,'#1c1f26','#ffb21c',-.6,3.38,.47);
  box(10,.12,1,white,0,2.9,.5);for(const x of[-3.6,3.4])win(x,1.65,2.4,1.9,0,frame,3);
  box(2.5,2.85,.12,mat('#c22b2b'),0,1.42,.06);door(0,1.3,2.3,.08);
  h=front(48,55.5);body(-h,h,11,3.4,white);box(7.4,.85,.3,mat('#e3e6e0'),0,2.95,.15);sign('АРЕНДА',2.6,.65,'#e3e6e0','#c4282a',-.5,2.95,.32);
  box(7.5,.7,.12,mat('#8a5340'),0,.35,.07);door(-.4,1.4,2.3);win(-2.8,1.5,1.1,1.4,0,frame,1);sign('ПРОДУКТЫ',2,1.5,'#d8b9a0','#7a2a20',2.4,1.55,.09);
  {const br=mat('#4d2f27',{roughness:.6,metalness:.2});quad([[-h,3.4,.32],[h,3.4,.32],[0,7.3,-.9]],both(br));quad([[h,3.4,.32],[h,3.4,-6],[0,7.3,-.9]],both(br));quad([[h,3.4,-6],[-h,3.4,-6],[0,7.3,-.9]],both(br));quad([[-h,3.4,-6],[-h,3.4,.32],[0,7.3,-.9]],both(br))}
  h=front(55.5,63.5);body(-h,h,11,3.1,white);for(const x of[-2.7,-.9,.9,2.7])win(x,1.3,1.6,2,0,frame,2);
  sign('СЛАСТЁНА',3,.42,'#b3262a','#fff3d0',1.8,2.66,.12);roof(-h-.2,h+.2,-11,.7,3.1,4.7,1.2,3.2,mat('#4a332c',{metalness:.2,roughness:.6}));
  lot(38,63.5,11,4.7)}

 /* трёхэтажный дом с «Агрокомплексом»: два этажа тёмных витражей и мансарда */
 {const h=front(63.5,75.5);body(-h,h,12,7.3,dgrey);
  for(const x of[-3,2.9]){box(5.4,3.1,.08,dframe,x,1.9,.04);win(x,1.9,5,2.8,.02,dframe,5);win(x,5.4,5,3,.02,dframe,5);box(5.2,.06,.04,dframe,x,5.4,.16)}
  door(2.9,1.6,2.5,.1);door(-3,1.6,2.5,.1);
  sign('АГРОКОМПЛЕКС',4.6,1.1,'#1f7a3a','#ffffff',2.9,3.55,.2);sign('НАТУРАЛЬНЫЕ ПРОДУКТЫ КУБАНИ',5,.45,'#8fb53a','#ffffff',2.9,4.35,.2);
  box(12.3,.25,.7,tile,0,7.3,.15);roof(-h,h,-12,.25,7.4,10.4,.5,1.3,tile);
  for(const x of[1.6,4]){box(1.7,1.7,.9,tile,x,8.6,-.45);win(x,8.6,1.2,1.3,.04,frame,2)}
  const c=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.3,3,8),glass);c.position.set(-3.4,8.8,-.9);c.rotation.y=Math.PI/8;add(c);
  const k=new THREE.Mesh(new THREE.CylinderGeometry(1.3,2.6,1.4,8),tile);k.position.set(-3.4,11,-.9);k.rotation.y=Math.PI/8;add(k);
  for(let i=0;i<2;i++)box(12.6-i*.6,.18,.35,stone,0,.09+i*.18,.55-i*.3);lot(63.5,75.5,12,10.4)}

 /* дом со светлым кирпичом и жёлтой щипцовой крышей */
 {const h=front(75.5,88.6);const wl=mat('#d8ceac'),br=mat('#b9b0a2'),ye=mat('#b7a05a',{roughness:.5,metalness:.35});
  body(-h,0,14,6.6,br);body(0,h,14,6.6,wl);
  for(const x of[-4.8,-2.2]){win(x,4.8,1.3,1.5);box(1.1,.45,.5,white,x,3.7,.25)}for(const x of[2,4.6])for(const y of[3.3,5.1])win(x,y,.9,1.1,0,frame,1);
  gable(-h,h,.02,-14,6.6,10.3,wl,ye);box(13.4,.22,.3,white,0,6.65,.15);
  sign('DANIEL COFFEE',3.8,.65,'#3a2418','#f0e6d8',-3.5,3,.14);box(4,.1,1.1,mat('#2f6b55'),-3.5,2.55,.55);door(-4.2,1.1,2.3);win(-2.3,1.4,1.7,1.7);
  sign('Fitt Lady',2.6,.75,'#d8ceac','#8a1e2c',3.2,2.9,.05);door(3.2,1.3,2.3);
  {const c=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,1.1,18,1,true,Math.PI/2,Math.PI),both(maroon));c.rotation.x=Math.PI/2;c.scale.z=.55;c.position.set(3.2,2.4,.55);add(c)}
  lot(75.5,88.6,14,10.3)}

 /* «Афродита»: галерея с кариатидами и портик с четырьмя колоннами */
 {const ivory=mat('#e8e2d2',{roughness:.7}),warm=mat('#cbbf9e');
  let h=front(88.6,97.8);body(-h,h,7,4.4,warm,-1.6);
  win(0,2.3,h*2-.6,3.4,-1.6,frame,7);
  box(h*2,.55,2.1,ivory,0,4.7,-.6);box(h*2+.2,.16,2.3,white,0,5.06,-.6);rail(-h,h,5.14,.35,ivory);box(h*2,.3,.2,warm,0,4.72,.5);
  for(const x of[-3.9,-1.3,1.3,3.9]){box(.75,1,.75,ivory,x,.5,0);const fig=(r0,r1,y0,y1,m=ivory)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,y1-y0,10),m);c.position.set(x,(y0+y1)/2,0);add(c)};
   fig(.3,.17,1,2.45);fig(.17,.27,2.45,3.15);fig(.09,.09,3.15,3.3);const hd=new THREE.Mesh(new THREE.SphereGeometry(.2,12,9),ivory);hd.position.set(x,3.45,0);add(hd);fig(.14,.3,3.62,4.05);box(.75,.4,.75,white,x,4.25,0);
   for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.065,.07,.95,8),ivory);a.position.set(x+s*.33,3.38,0);a.rotation.z=s*.35;add(a)}}
  lot(88.6,97.8,8.6,5.6);
  h=front(97.8,114.7);body(-h,h,7,6,warm,-1.6);win(0,2.7,h*2-.8,4.4,-1.6,frame,11);door(-1,1.8,2.8,-1.48);
  const col=x=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.34,.42,5.2,16),ivory);c.position.set(x,3,.2);add(c);box(1.05,.4,1.05,ivory,x,.2,.2);box(.95,.35,.95,white,x,5.75,.2);for(let i=0;i<8;i++){const a=i*Math.PI/4;box(.05,5,.05,warm,x+Math.sin(a)*.38,3,.2+Math.cos(a)*.38)}};
  for(const x of[-7.3,-2.7,2.7,7.3])col(x);
  box(h*2,.75,2.6,ivory,0,6.3,-.5);box(h*2+.3,.18,2.9,white,0,6.76,-.5);for(let x=-h+.3;x<h;x+=.5)box(.18,.2,.1,white,x,6.55,.84);
  gable(-6.4,6.4,.7,-7,6.85,9.3,warm,warm);
  for(const s of[-1,1]){const r=box(6.9,.22,.3,white,s*3.2,8.2,.82);r.rotation.z=-s*Math.atan2(2.45,6.4)}
  {const d=new THREE.Mesh(new THREE.TorusGeometry(.62,.1,8,24),white);d.position.set(0,7.75,.78);add(d);const hd=new THREE.Mesh(new THREE.SphereGeometry(.36,12,9),ivory);hd.scale.z=.45;hd.position.set(0,7.75,.75);add(hd)}
  lot(97.8,114.7,8.6,9.3)}

 /* «Афродита», гостиница (DB 239): бордовый цоколь, светлые стены, бордовая мансарда; к Мира — балконы и колонны */
 {const wl=wallMat('afrodita-cream-plaster','#dcd3bb'),rf=mansard('afrodita-mansard-profile','#7a2e2c'),bl=pane('afrodita-blue-window-glass',0);bl.color.set('#d6e1ee');
  let h=front(114.7,138.8);G.name='afrodita-239-main';G.position.y+=2;/* высокий цоколь — photo-fit/p460265498404296 */body(-h,h,15.7,7.6,wl);box(h*2+.06,1.5,.1,maroon,0,.75,.03);
  for(let x=-h+2.2;x<h-1;x+=3.9)for(const y of x<-h+3?[]:[2.9,5.8]){box(1.7,1.7,.08,frame,x,y,.04);box(1.55,1.55,.06,bl,x,y,.07);box(.07,1.55,.05,frame,x,y,.11)}
  sign('К\nа\nф\nе',.8,2.9,'#dcd3bb','#151515',-h+8,5,.14);sign('А\nф\nр\nо\nд\nи\nт\nа',.75,5.4,'#dcd3bb','#151515',-h+9.2,4.3,.14);
  roof(-h-.3,h+.3,-16,.35,7.6,10.6,1.6,2.2,rf);lot(114.7,138.8,15.7,12.6);
  /* фасад к Мира */
  const A=at(138.8,0),B=at(138.8,-15.7);frameAt((A[0]+B[0])/2,(A[1]+B[1])/2,.8373,-.5469);G.name='afrodita-239-mira';G.position.y+=2;
  for(const x of[-6.6,-2.2,2.2,6.6]){box(.34,7.4,.34,white,x,3.7,1.3)}
  const balconyIron=mat('#292526',{metalness:.35,roughness:.62});
  for(const y of[3.3,6.5]){box(14,.2,1.5,white,0,y,.75);box(14,.075,.1,balconyIron,0,y+1,1.4);box(14,.06,.08,balconyIron,0,y+.28,1.4);for(let x=-6.85;x<7;x+=.34)box(.055,.83,.055,balconyIron,x,y+.55,1.4)}
  for(const x of[-4.4,0,4.4])for(const y of[1.8,4.9]){box(2,2,.08,frame,x,y,.04);box(1.85,1.85,.06,bl,x,y,.07)}
  gable(-5.7,1.3,1.45,-3,7.7,10.2,wl,rf);win(-2.2,8.6,1.4,1.3,1.46,frame,2);
  sign('ГОСТИНИЦА',5,.7,'#6e2c30','#ffffff',-2.2,7.25,1.55);sign('АФРОДИТА',6,.65,'#6e2c30','#ffffff',0,3.65,1.56); }

 /* дом Гоголя, 40А (DB 385): два этажа, бежевые панели с тёмно-синими пилястрами, угол срезан */
 {const P=[[90,241.1],[91.3,236.5],[100.3,231.3],[111.7,251],[99.9,257.7]];const pl=mat('#d5d0c0'),h=7.4;
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);frameAt((a[0]+b[0])/2,(a[1]+b[1])/2,dz,-dx);base=Math.max(...P.map(p=>H(...p)))+.15;G.position.y=base;
   box(L,h+1.6,.3,pl,0,(h-1.6)/2,-.15);const n=Math.max(1,Math.round(L/3.2));for(let k=0;k<=n;k++)box(.6,h,.14,navy,-L/2+.3+(L-.6)*k/n,h/2,.05);
   for(let k=0;k<n;k++){const x=-L/2+.3+(L-.6)*(k+.5)/n,w=Math.min(1.7,L/n-1);if(w<.6)continue;win(x,5.2,w,1.8);i===4&&k<2?0:win(x,1.6,w,1.9)}
   box(L+.1,.3,.45,white,0,h+.1,-.1);
   if(i===1){sign('ЦЕНТР КЛИНИК',Math.min(6,L-1),.65,'#f4f4f0','#1d3f86',0,3.25,.16);door(0,1.5,2.5,.06)}
   if(i===2){sign('ЯНДЕКС ТАКСИ',5,.7,'#f6c81a','#151515',-4,6.75,.16);sign('ЗАЙМЫ\nКРЕДИТ',2.1,2.6,'#f2d324','#151515',0,4.6,.18);sign('ПОМОЩЬ\nПРИ ДТП',1.9,2.6,'#f4f4f0','#b32a22',-6.4,4.6,.18);sign('2 эт.\nАРЕНДА',1.8,1.4,'#f4f4f0','#b32a22',6.4,4.2,.18)}});
  G=G0;const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const top=new THREE.Mesh(g,mat('#2b55a0',{roughness:.55,metalness:.3}));top.position.y=base+h;add(top)}

  
 {const flat=(P,c,off)=>{const b=mkB();drapedPoly(P,off,3,3,b);const m=new THREE.Mesh(geoFrom(b.p,b.u),roadMat(c,paverTex,1,.9,.6));m.receiveShadow=true;scene.add(m)};
  flat([at(0,5.2),at(114.7,5.2),at(114.7,-.3),at(0,-.3)],'#97786a',.2);
  flat([[123.5,247],[141.5,274.7],[116.5,291.5],[104,266]],'#97928a',.19)}

 /* «Колос» (ист. название места), ныне дом с «Фикс Прайс», Ленина, 62 (DB 227): кремовые стены, красная металлочерепица, наружные лестницы к Ленина */
 {const P=[[121.8,242.9],[137.3,233.4],[140.8,239.2],[132.9,244],[135.5,248.2],[151.1,238.6],[157.4,248.8],[142.7,257.8],[149.9,269.5],[141.5,274.7]];
  const wl=mat('#e2d8bd'),rf=mat('#8a3327',{roughness:.5,metalness:.3}),h=6.4,gy=Math.max(...P.map(p=>H(...p)))+.15;
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);frameAt((a[0]+b[0])/2,(a[1]+b[1])/2,dz,-dx);G.position.y=base=gy;
   box(L,h+1.6,.3,wl,0,(h-1.6)/2,-.15);box(L+.1,.25,.3,white,0,h-.05,.05);if(L<5)return;const n=Math.floor((L-1)/3);
   for(let k=0;k<n;k++){const x=-L/2+L*(k+.5)/n;if(i===9&&Math.abs(x)<3.2)continue;win(x,4.7,1.5,1.7);win(x,1.6,1.5,1.7)}
   if(i===9){door(0,1.6,2.4);sign('Fix Price',4,.8,'#2455a4','#ffffff',L/2-5,3.2,.12);
    stairs(0,2.6,3.1,1.2);box(3.4,.2,1.3,stone,0,3.15,.65);for(const x of[-1.5,1.5]){box(.18,3.1,.18,white,x,1.55,1.2);const r=box(.14,.14,5.9,white,x,2.55,3.65);r.rotation.x=Math.atan2(3.1,5.1);for(let k=0;k<6;k++)box(.1,.9,.1,white,x,3.55-k*.6,1.4+k*.98)}
    door(0,1.6,2.3,.02);for(const m of G.children.slice(-3))m.position.y+=3.2;/* дверь второго этажа: все три детали */gable(-2.4,2.4,.35,-2,h,h+1.7,wl,rf)}});
  G=G0;for(const R of[[[121.8,242.9],[137.3,233.4],[157.1,265],[141.5,274.7]],[[135.5,248.2],[151.1,238.6],[157.4,248.8],[141.9,258.4]]]){
   const c=R.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);if(R[2][0]===157.1){R[2]=[149.9,269.5];}
   const Q=R.map(p=>[p[0]+(p[0]-c[0])*.04,gy+h,p[1]+(p[1]-c[1])*.04]);const e=(a,b)=>[(a[0]+b[0])/2,gy+h+2.6,(a[2]+b[2])/2];
   const m0=[(Q[0][0]+Q[1][0])/2,(Q[0][2]+Q[1][2])/2],m1=[(Q[2][0]+Q[3][0])/2,(Q[2][2]+Q[3][2])/2],ux=m1[0]-m0[0],uz=m1[1]-m0[1],l=Math.hypot(ux,uz),k=Math.min(.32,5.5/l);
   const r0=[m0[0]+ux*k,gy+h+2.6,m0[1]+uz*k],r1=[m1[0]-ux*k,gy+h+2.6,m1[1]-uz*k],m=both(rf);quad([Q[0],Q[1],r0],m);quad([Q[1],Q[2],r1,r0],m);quad([Q[2],Q[3],r1],m);quad([Q[3],Q[0],r0,r1],m)}}

  
 {frameAt(207.35,210.15,.549,.836);const wl=mat('#b7b0a0'),rf=mat('#9a9ea1',{roughness:.45,metalness:.45});body(-28.8,28.8,13,4.2,wl);
  quad([[-29.1,4.2,.3],[29.1,4.2,.3],[29.1,6,-6.5],[-29.1,6,-6.5]],both(rf));quad([[-29.1,6,-6.5],[29.1,6,-6.5],[29.1,4.2,-13.3],[-29.1,4.2,-13.3]],both(rf));
  for(const s of[-28.8,28.8])quad([[s,4.2,0],[s,6,-6.5],[s,4.2,-13]],both(wl))}
 /* Мира, 51 (DB 130): одноэтажный магазин с бурым козырьком-мансардой */
 {frameAt(329.05,356.95,.851,-.524);const wl=mat('#e3d9bd'),br=mat('#5a3d34',{roughness:.6,metalness:.2}),h=11.4;body(-h,h,14,3.5,wl);
  roof(-h-.4,h+.4,-14.3,.6,3.4,4.8,.8,1,br);for(const x of[-7.5,0,7.5]){box(5.4,.5,1,white,x,3.15,.5);door(x,x?2.6:1.8,2.6)}
  for(const x of[-10.6,-3.8,3.8,10.6])box(.5,3.4,.2,br,x,1.7,.08);
  gable(-h,-h+6,-8,-14,4.8,7,mat('#a4573f'),br)}
 // Мира, 61 (DB 198) — в photo-fit/p179779363919031.js
}
