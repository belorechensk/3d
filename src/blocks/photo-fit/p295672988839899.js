// Подгонка по снимку Mapillary 295672988839899 (11.03.2018): АЗС «Химпромсервис» (навес, здание за ним, стела),
// дом с зелёной вальмовой крышей и одноэтажный кремовый дом напротив. Прежние объёмы убраны из mira-photo-7.js.
// Кадр: азимут ≈162° (по метаданным 155,6°), вертикальный fov ≈45°, горизонт y≈385. Оценка по кадру, ±2–3 м.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {GM,M,blockFoot,glowM} from '../../landmarks/common.js';
import {facadePanel,wallMat,sheetMat,pane,boxGeo,quadMetric} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='photo-fit-295672988839899';scene.add(root);
 // система кадра: l — метры вправо (к западу), d — метры вперёд от точки съёмки
 const C0=[-144.7,-701.2],F=[.309,.951],R=[-.951,.309],TH=Math.atan2(-F[0],-F[1]);
 const W=(d,l)=>[C0[0]+F[0]*d+R[0]*l,C0[1]+F[1]*d+R[1]*l];
 const group=(d,l,ry=TH)=>{const p=W(d,l),g=new THREE.Group();g.position.set(p[0],H(...p)+.18,p[1]);g.rotation.y=ry;root.add(g);return g};
 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const bx=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);return add(g,o)};
 const mm={};const C=c=>mm[c]??=M(c,{roughness:.85});
 const white=wallMat('mira-gas-white-wall','#e6e7e3'),teal=facadePanel('mira-gas-teal-panel','#123f49'),blue=facadePanel('mira-gas-blue-panel','#1f4a86'),conc=wallMat('mira-gas-concrete','#9c988f'),dark=C('#2b2f31'),frame=C('#d9d9d4');
 const glass=pane('mira-gas-glass',1);
 const txt=(c,t,x,y,px,col,mw)=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`800 ${px}px "Golos Text",Arial,sans-serif`;c.fillText(t,x,y,mw)};
 const sign=(g,w,h,x,y,z,draw,ry=0)=>{const t=canvasTex(draw,Math.min(1024,Math.round(w*80)),Math.max(32,Math.round(h*80)),true,false),
   m=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.6});m.userData.k=.3;glowM.push(m);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;q.receiveShadow=true;g.add(q);return q};
 const block=(d,l,r)=>{const p=W(d,l);blockFoot(p[0],p[1],r,6)};
 // высота над землёй в точке съёмки -> местная высота группы
 const lv=(g,h)=>H(...C0)+h-g.position.y;

 /* ---------- навес АЗС: дорожная грань l≈12,3, d 16…35, верх ≈6,5 м ---------- */
 {const g=group(25.5,18.8),top=lv(g,7.05);
  bx(g,13,1.15,19,teal,0,top-.575,0);bx(g,13.06,.14,19.06,white,0,top-1.2,0);bx(g,13.08,.08,19.08,white,0,top+.02,0);
  const name=(c,w,h)=>{c.fillStyle='#123f49';c.fillRect(0,0,w,h);txt(c,'АЗС  ХИМПРОМСЕРВИС',w/2,h*.54,h*.82,'#eef2f1',w*.98)};
  sign(g,14.5,.95,-6.52,top-.57,.8,name,-Math.PI/2);sign(g,14.5,.95,6.52,top-.57,0,name,Math.PI/2);sign(g,11.5,.95,0,top-.57,9.52,name);
  const h=top-1.2;
  for(const x of[-4.3,4.3])for(const z of[-4,4]){bx(g,.42,h,.42,white,x,h/2,z);bx(g,.5,1.1,.5,teal,x,.55,z);block(25.5-z,18.8+x,.4)}
  for(const x of[-4.3,4.3])for(const z of[-1.5,1.5]){bx(g,.6,1.5,.9,white,x,.75,z);bx(g,.62,.35,.92,teal,x,1.6,z);bx(g,1.1,.14,2.2,conc,x,.07,z)}}

 /* ---------- здание АЗС за навесом: белое, синий пояс поверху ---------- */
 {const g=group(44.5,25),top=lv(g,6.75),z=2.5;
  bx(g,12,top+.5,5,white,0,top/2-.25,0);bx(g,12.2,1.1,5.2,blue,0,top-.55,0);bx(g,12.24,.12,5.24,white,0,top-1.15,0);bx(g,12.3,.12,5.3,dark,0,top+.06,0);
  // тёмные боксы с вывесками над ними
  for(const[x,w]of[[-5.2,3],[.9,4.6]]){bx(g,w+.16,3.5,.05,frame,x,1.75,z+.02);bx(g,w,3.4,.07,dark,x,1.7,z+.03);bx(g,w-.3,.34,.02,C('#b9bdba'),x,3.95,z+.03)}
  bx(g,.35,top-1.15,.2,white,-2.6,(top-1.15)/2,z+.08);
  for(const x of[-3,3])block(44.5,25+x,3)}

 /* ---------- стела цен: ≈9,3 м, эмблема, HPS, синее табло, белое основание ---------- */
 {const g=group(30.2,4.9),top=lv(g,9.95),w=2.25;
  bx(g,w,top,.34,white,0,top/2,0);bx(g,w+.08,.14,.4,teal,0,top,0);for(const x of[-w/2,w/2])bx(g,.07,top,.38,teal,x,top/2,0);
  const draw=(c,W_,h)=>{c.fillStyle='#e9eeed';c.fillRect(0,0,W_,h);
   c.fillStyle='#14385c';c.fillRect(W_*.18,h*.02,W_*.64,h*.11);c.strokeStyle='#fff';c.lineWidth=W_*.06;c.beginPath();c.moveTo(W_*.28,h*.11);c.lineTo(W_*.4,h*.04);c.lineTo(W_*.52,h*.11);c.moveTo(W_*.5,h*.04);c.lineTo(W_*.61,h*.08);c.lineTo(W_*.72,h*.04);c.moveTo(W_*.61,h*.08);c.lineTo(W_*.61,h*.115);c.stroke();
   txt(c,'HPS',W_/2,h*.175,h*.05,'#14385c',W_*.75);c.fillStyle='#173226';c.fillRect(W_*.18,h*.215,W_*.64,h*.055);txt(c,'АЗС',W_*.42,h*.245,h*.035,'#fff',W_*.3);c.fillStyle='#3c9a58';c.fillRect(W_*.62,h*.225,W_*.13,h*.033);
   c.fillStyle='#163e86';c.fillRect(W_*.05,h*.29,W_*.9,h*.5);
   ['46.00','43.00','39.00','38.50','18.90'].forEach((s,i)=>{const y=h*(.34+i*.1);c.fillStyle='#dfe6ee';c.fillRect(W_*.11,y-h*.012,W_*.14,h*.024);txt(c,s,W_*.63,y,h*.062,'#eef2f6',W_*.58)});
   ['#f2f2ee','#c8322c','#f2f2ee','#2f6fb3'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(W_*(.09+i*.215),h*.815,W_*.18,h*.04)})};
  const hh=top-1.4;sign(g,w-.14,hh,0,1.3+hh/2,.18,draw);sign(g,w-.14,hh,0,1.3+hh/2,-.18,draw,Math.PI);block(30.2,4.9,1)}

 /* ---------- дом с зелёной вальмовой крышей за стелой ---------- */
 {const g=group(49,13.7,TH),wallH=lv(g,4.7),rise=2,w=8,dp=6;// длина и конёк уточнены по 153825520029544
  bx(g,w,wallH+.5,dp,white,0,wallH/2-.25,0);bx(g,w+.02,.4,dp+.02,conc,0,.2,0);
  const a=w/2+.45,b=dp/2+.45,v=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-2.2,rise,0],[3.4,rise,0]],pos=[],uv=[];
  const m=sheetMat('mira-green-hip-roof','#3f7560');
  for(const [i,j,k,l] of [[0,1,5,4],[1,2,5,5],[2,3,4,5],[3,0,4,4]]){const q=quadMetric(v[i],v[j],v[k],v[l],...m.userData.metric);pos.push(...v[i],...v[j],...v[k]);uv.push(...q.slice(0,6));if(k!==l){pos.push(...v[i],...v[k],...v[l]);uv.push(...q.slice(6))}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const roof=new THREE.Mesh(geo,m);roof.position.y=wallH;add(g,roof);
  bx(g,w+.9,.12,dp+.9,C('#2f5a49'),0,wallH,0);
  const win=(x,z,side)=>{const fw=side?.06:.95,fd=side?.95:.06;bx(g,fw,2.3,fd,frame,x,2.2,z);bx(g,side?.08:.8,2.15,side?.8:.08,glass,x,2.2,z);bx(g,side?.1:.05,2.15,side?.05:.1,frame,x,2.2,z)};
  for(const x of[-2.5,-.7,1.1])win(x,dp/2+.02);
  win(-w/2-.02,-1.9,true);
  // широкое окно с решёткой под вывеской (153825520029544)
  bx(g,.06,1.5,1.8,frame,-w/2-.02,2.75,.45);bx(g,.08,1.32,1.62,glass,-w/2-.02,2.75,.45);for(let k=-3;k<=3;k++)bx(g,.03,1.36,.035,white,-w/2-.08,2.75,.45+k*.23);bx(g,.03,.04,1.66,white,-w/2-.08,3,.45);
  // вывеска со стороны Мира (по соседним кадрам)
  sign(g,2.6,.5,-w/2-.07,3.85,.2,(c,W_,h)=>{c.fillStyle='#f4f2ec';c.fillRect(0,0,W_,h);txt(c,'ОНЕКС',W_/2,h*.55,h*.7,'#1b1b1b',W_*.9)},-Math.PI/2);
  block(50,11.7,3);block(50,15.7,3)}

 // глухая белая пристройка правее, с тёмно-синими панелями по низу
 {const g=group(47.5,19,TH),h=lv(g,4.55);bx(g,2.8,h+.5,3,white,0,h/2-.25,0);bx(g,2.9,.1,3.1,conc,0,h+.04,0);
  for(const x of[-.7,.7])bx(g,1.2,.85,.05,blue,x,.55,1.52);
  for(const x of[-5.9,-4.1,-2.3])bx(g,1.4,.85,.05,blue,x,.55,1.52);block(47.5,19,1.5)}

 /* ---------- кремовый одноэтажный дом напротив: тёмный высокий парапет, торец к камере ---------- */
 // фасадом к Мира (запад), северный торец без окон; z вдоль улицы −651,4…−640,5
 {const u=[.418,.909],w=[-.909,.418];// u — на юг вдоль Мира, w — к западу (к дороге)
  const e=W(53,-19),L=11.5,D=7,cx=e[0]+u[0]*L/2-w[0]*D/2,cz=e[1]+u[1]*L/2-w[1]*D/2,g=new THREE.Group(),y=H(cx,cz)+.18;
  g.position.set(cx,y,cz);g.rotation.y=Math.atan2(w[0],w[1]);root.add(g);// местная +z — к дороге, +x — на юг
  const top=H(...C0)+4.2-y,cream=wallMat('mira-cream-shop-wall','#e6d7a6'),par=facadePanel('mira-cream-shop-parapet','#2f2d2c');
  bx(g,L,top-1.2+.5,D,cream,0,(top-1.2)/2-.25,0);bx(g,L+.3,1.2,D+.3,par,0,top-.6,0);bx(g,L+.4,.1,D+.4,C('#55565a'),0,top+.04,0);bx(g,L+.02,.3,D+.02,conc,0,.15,0);
  // витрины и красная вывеска на фасаде
  for(let i=0;i<4;i++){const x=-L/2+1.6+i*2.75;bx(g,2,2.3,.05,frame,x,1.3,D/2+.01);bx(g,1.8,2.1,.07,glass,x,1.3,D/2+.02);bx(g,.07,2.1,.09,frame,x,1.3,D/2+.03)}
  sign(g,2.2,.62,-1.9,top-.6,D/2+.17,(c,W_,h)=>{c.fillStyle='#b3202a';c.fillRect(0,0,W_,h);c.fillStyle='#f0e4e0';c.fillRect(W_*.12,h*.38,W_*.76,h*.24)});
  // по 153825520029544: тёмный фриз, белый и зелёный щиты; в витринах белая лента, плакаты и светлый низ (надписи не читаются)
  sign(g,2.4,.95,1.1,top-.62,D/2+.17,(c,W_,h)=>{c.fillStyle='#2f2d2c';c.fillRect(0,0,W_,h);c.fillStyle='#e6e6e0';c.beginPath();c.ellipse(W_*.42,h*.42,W_*.28,h*.4,0,0,7);c.fill();c.fillRect(W_*.05,h*.45,W_*.9,h*.45);c.fillStyle='#55595a';c.fillRect(W_*.12,h*.6,W_*.76,h*.16)});
  sign(g,1.7,.95,4.8,top-.62,D/2+.17,(c,W_,h)=>{c.fillStyle='#dfe4d8';c.fillRect(0,0,W_,h);c.fillStyle='#4d7a46';c.fillRect(W_*.05,h*.08,W_*.9,h*.6);c.fillStyle='#8fae72';c.fillRect(W_*.15,h*.3,W_*.45,h*.38)});
  sign(g,L-.3,2.7,0,1.45,D/2+.08,(c,W_,h)=>{const n=16,s=W_/n,cols=['#8a4a42','#b0705c','#73403a','#c49a80'];c.fillStyle='#3a3432';c.fillRect(0,0,W_,h);
   for(let i=0;i<n;i++){const x=i*s,br=i>=12;c.fillStyle=br?'#b9683c':'#e6e4dc';c.fillRect(x+3,3,s-6,h*.25);c.fillStyle='#6a6660';c.fillRect(x+s*.2,h*.1,s*.6,h*.05);c.fillRect(x+s*.3,h*.19,s*.4,h*.04);
    c.fillStyle=br?'#7d4a30':'#d9cdb8';c.fillRect(x+3,h*.31,s-6,h*.47);for(let j=0;j<6;j++){c.fillStyle=cols[(i+j)%4];c.beginPath();c.ellipse(x+s*(.3+(j%2)*.4),h*(.37+j*.072),s*.3,h*.055,(i+j)%3,0,7);c.fill()}
    c.fillStyle='#ddd0ab';c.fillRect(x+3,h*.81,s-6,h*.16)}
   c.fillStyle='#2a2a2a';c.fillRect(s*7,h*.2,s*1.1,h*.8)});
  // труба на кровле у северного торца и швы панелей на торце
  bx(g,.16,1.1,.16,dark,-L/2+.8,top+.55,D/2-1);
  for(const z of[-1.8,0,1.8])bx(g,.02,top-1.3,.04,C('#cabd90'),-L/2-.01,(top-1.2)/2,z);
  for(const s of[-3,3])blockFoot(cx+u[0]*s,cz+u[1]*s,3,6)}
}
