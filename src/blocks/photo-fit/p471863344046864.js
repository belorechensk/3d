// Снимок 471863344046864 (11.03.2018): кирпичный и светлый дома напротив, северный торец ряда («Аптека Радуга»).
// Ракурс сверки: x=-14.5, z=-404.5, высота 1,5 м, азимут 161°, fov 46. Не обмер.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {foot,tri} from '../../buildings/common.js';
import {brickwork,wallMat,sheetMat,cassette,pane,boxGeo,glassRect,quadMetric} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='p471863344046864';scene.add(root);
 /* ---------- восточная сторона: прежний объём, небольшие батчи отделки ---------- */
 const col=new THREE.Color(),buf=()=>({p:[],n:[],c:[],u:[]});
 const materials={plain:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}),
  brick:brickwork('mira471-red-brick','#fff'),wall:wallMat('mira471-light-plaster','#fff'),roof:sheetMat('mira471-dark-roof','#fff'),glass:pane('mira471-glass',0,false)};
 for(const k of['brick','wall','roof'])materials[k].vertexColors=true;
 const batches=Object.fromEntries(Object.keys(materials).map(k=>[k,buf()]));
 const kind=c=>c==='#874a44'?'brick':c==='#cfcdc3'?'wall':['#575d60','#565b60','#4c5255'].includes(c)?'roof':c==='#2b3a44'?'glass':'plain';
 const uvWall=(ps,metric,normalise=false)=>{
  let start=ps[0],dx=0,dz=0,len=0;
  for(const a of ps)for(const b of ps){const d=Math.hypot(b[0]-a[0],b[2]-a[2]);if(d>len){len=d;start=a;dx=b[0]-a[0];dz=b[2]-a[2]}}
  const y0=Math.min(...ps.map(p=>p[1])),y1=Math.max(...ps.map(p=>p[1]));
  if(y1-y0<1e-4)return ps.flatMap(p=>[p[0]/metric[0],p[2]/metric[1]]);
  return ps.flatMap(p=>[((p[0]-start[0])*dx+(p[2]-start[2])*dz)/(len||1)/(normalise?len||1:metric[0]),(p[1]-y0)/(normalise?y1-y0:metric[1])])
 };
 const emit=(ps,k)=>{const t=kind(k),m=materials[t],G=batches[t];col.set(k);
  const uv=t==='roof'?quadMetric(ps[0],ps[1],ps[2],ps[3]??ps[2],...m.userData.metric):uvWall(ps,m.userData.metric??[1,1],t==='glass');
  if(ps.length===3)tri(G,...ps,col,uv.slice(0,6));
  else {const pts=t==='roof'?uv:[...uv.slice(0,6),...uv.slice(0,2),...uv.slice(4,8)];tri(G,ps[0],ps[1],ps[2],col,pts.slice(0,6));tri(G,ps[0],ps[2],ps[3],col,pts.slice(6,12))}
 };
 const quad=(a,b,c,d,k)=>emit([a,b,c,d],k);
 const L=Math.hypot(57,126),u=[57/L,126/L],e=[u[1],-u[0]];
 // середина уличного фасада; s — вдоль улицы на юг, t — вглубь
 const place=(z,d)=>{const ox=-9+(z+392)*57/126+e[0]*d,oz=z+e[1]*d,g=H(ox,oz);
  const P=(s,y,t)=>[ox+u[0]*s+e[0]*t,g+y,oz+u[1]*s+e[1]*t];
  const box=(s0,s1,t0,t1,y0,y1,k)=>{const a=P(s0,y0,t0),b=P(s1,y0,t0),c=P(s1,y0,t1),f=P(s0,y0,t1),A=P(s0,y1,t0),B=P(s1,y1,t0),C=P(s1,y1,t1),F=P(s0,y1,t1);
   quad(A,F,C,B,k);quad(a,A,B,b,k);quad(b,B,C,c,k);quad(c,C,F,f,k);quad(f,F,A,a,k)};
  const reg=(w,depth,top)=>{const Q=[[-w/2,0],[w/2,0],[w/2,depth],[-w/2,depth]].map(([s,t])=>{const p=P(s,0,t);return[p[0],p[2]]});Q.top=g+top;foot.push(Q)};
  return{P,box,reg}};
 const glass='#2b3a44',white='#e3e1d9';
 // окно на уличном фасаде (по s) и на торце (по t, side = -1 север)
 const winS=(o,s,w=1.05)=>{o.box(s-w/2-.17,s+w/2+.17,-.08,0,.82,2.6,white);o.box(s-w/2,s+w/2,-.11,0,.98,2.44,glass);o.box(s-.03,s+.03,-.13,0,.98,2.44,white);o.box(s-w/2,s+w/2,-.13,0,1.92,1.98,white)};
 const winT=(o,half,t,w=1.2)=>{o.box(-half-.08,-half,t-w/2-.17,t+w/2+.17,.82,2.6,white);o.box(-half-.11,-half,t-w/2,t+w/2,.98,2.44,glass);o.box(-half-.13,-half,t-.03,t+.03,.98,2.44,white)};
 // кирпичный дом: вальмовая серая крыша, белые наличники и лопатки
 {const o=place(-360,20),w=11,D=10,h=3.25,s=w/2,brick='#874a44',roof='#575d60',{P,box}=o;
  box(-s,s,0,D,-.6,h,brick);box(-s-.05,s+.05,-.05,D+.05,-.6,.4,'#6b605a');
  box(-s-.08,s+.08,-.08,D+.08,h-.32,h-.14,'#9b625a');box(-s-.4,s+.4,-.4,D+.4,h-.05,h+.1,'#44494c');
  for(const x of[-s,-s+.3+3.6,s-.3])box(x,x+.3,-.09,.2,.4,h-.3,white);box(-s-.09,-s+.2,D-.3,D,.4,h-.3,white);
  for(const x of[-4.1,-2.7,.0,1.9,3.8])winS(o,x,.9);
  for(const t of[3,7])winT(o,s,t);
  const y=h+.1,r=h+2.5,k=4,a=P(-s-.45,y,-.45),b=P(s+.45,y,-.45),c=P(s+.45,y,D+.45),d=P(-s-.45,y,D+.45),r0=P(-s+k,r,D/2),r1=P(s-k,r,D/2);
  quad(a,b,r1,r0,roof);quad(c,d,r0,r1,roof);emit([b,c,r1],'#4c5255');emit([d,a,r0],'#4c5255');
  o.reg(w,D,r)}
 // светлый дом с фронтоном к улице
 {const o=place(-338.5,25.5),w=8,D=9,h=3.2,r=6,s=w/2,wall='#cfcdc3',roof='#565b60',{P,box}=o;
  box(-s,s,0,D,-.6,h,wall);box(-s-.05,s+.05,-.05,D+.05,-.6,.4,'#77716a');
  for(const x of[-2.2,0,2.2])winS(o,x,.85);
  for(const t of[0,D])emit([P(-s,h,t),P(s,h,t),P(0,r,t)],wall)
  box(-.5,.5,-.08,0,3.6,4.75,white);box(-.38,.38,-.11,0,3.72,4.63,glass);
  for(const k of[-1,1])quad(P(k*(s+.4),h-.2,-.35),P(k*(s+.4),h-.2,D+.35),P(0,r+.12,D+.35),P(0,r+.12,-.35),roof);
  o.reg(w,D,r)}
 for(const [k,G] of Object.entries(batches)){if(!G.p.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(G.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));
  const m=new THREE.Mesh(g,materials[k]);m.castShadow=m.receiveShadow=true;root.add(m)}

 /* ---------- «Аптека Радуга»: локальные оси ряда из mira-photo-5 (x — на север, z — к улице) ---------- */
 const A=[35.7,-272.7],Z=[-16,-383.2],LEN=Math.hypot(Z[0]-A[0],Z[1]-A[1]),v=[(Z[0]-A[0])/LEN,(Z[1]-A[1])/LEN],n=[-v[1],v[0]];
 const row=new THREE.Group();row.position.set(A[0],0,A[1]);row.rotation.y=Math.atan2(n[0],n[1]);root.add(row);
 const gy=x=>H(A[0]+v[0]*x,A[1]+v[1]*x)+.2;
 const M=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
 const bx=(w,h,d,m,x,y,z)=>{const q=new THREE.Mesh(boxGeo(w,h,d,m),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;row.add(q)};
 const sign=(w,h,x,y,z,draw,ry=0)=>{const m=new THREE.MeshStandardMaterial({map:canvasTex(draw,Math.round(w*96),Math.round(h*96),true,false),roughness:.6});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;q.receiveShadow=true;row.add(q)};
 const txt=(c,t,x,y,px,color,mw)=>{c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=`900 ${px}px "Golos Text",Arial,sans-serif`;c.fillText(t,x,y,mw)};
 const x0=105,cx=(x0+LEN)/2,W=LEN-x0,y=gy(cx),fas=cassette('mira-pharmacy-panel','#e4e6e0',1.15,.85),roof=M('#5b5e62'),wall=wallMat('mira-pharmacy-wall','#c9c2ae');
 bx(W,4.55+1,8.38,wall,cx,y+1.775,-4.21);bx(W,.85,.4,fas,cx,y+4.15,.2);bx(W,.1,8.8,roof,cx,y+4.6,-4);
 bx(.14,.85,8.4,fas,LEN+.06,y+4.15,-4.2);
 // видимая на снимке часть торца — около 5,4 м от улицы, дальше его закрывает торговый центр
 const framePane=(c,x,y_,w,h)=>{c.fillStyle='#14181b';c.fillRect(x,y_,w,h);const g=c.createLinearGradient(x,y_,x,y_+h);g.addColorStop(0,'#a6bab1');g.addColorStop(.32,'#dbdcca');g.addColorStop(1,'#c0c4ac');c.fillStyle=g;c.fillRect(x+4,y_+4,w-8,h-8);if(w>15){c.fillStyle='rgba(240,244,236,.16)';c.fillRect(x+w*.18,y_+4,w*.08,h-8)}};
 const orn=(c,x,y_,k)=>{for(let i=0;i<6;i++){c.fillStyle=['#c2463c','#3f7fa8','#d79a35','#4f8a5a'][(i+k)%4];c.beginPath();c.ellipse(x+Math.cos(i*1.05)*11,y_+Math.sin(i*1.05)*16,7,11,i,0,7);c.fill()}};
 // уличный фасад: кремовые створки в чёрных рамах, плакаты, две тёмные двери
 sign(W,3.72,cx,y+1.86,.03,(c,w,h)=>{const k=Math.round(W/.85),st=w/k;c.fillStyle='#14181b';c.fillRect(0,0,w,h);
  for(let i=0;i<k;i++){const x=i*st;if(i===k-4||i===k-3||i===6){c.fillStyle='#232c30';c.fillRect(x+3,h*.06,st-6,h*.92);continue}
   framePane(c,x,h*.04,st,h*.34);framePane(c,x,h*.38,st,h*.56);if(i%3!==1)orn(c,x+st/2,h*.7,i);else{c.fillStyle='#efeee8';c.fillRect(x+9,h*.46,st-18,h*.3)}}
  c.fillStyle='#8a867d';c.fillRect(0,h*.95,w,h*.05)});
 // торец: створки, дверь посередине, два объявления
 sign(5.4,3.72,LEN+.03,y+1.86,-2.7,(c,w,h)=>{c.fillStyle='#14181b';c.fillRect(0,0,w,h);
  for(const[a,b]of[[.09,.29],[.55,.75],[.75,.95]]){framePane(c,w*a,h*.04,w*(b-a),h*.34);framePane(c,w*a,h*.38,w*(b-a),h*.57)}
  c.fillStyle='#20282c';c.fillRect(w*.3,h*.06,w*.24,h*.92);c.fillStyle='#4a565b';c.fillRect(w*.415,h*.1,w*.012,h*.86);
  for(const[a,t1,t2]of[[.1,'СКИДКИ','ПЕНСИОНЕРАМ'],[.56,'ДИСКОНТНАЯ','ПРОГРАММА']]){c.fillStyle='#f3f3ee';c.fillRect(w*a,h*.41,w*.18,h*.2);txt(c,t1,w*(a+.09),h*.47,h*.055,'#222',w*.16);txt(c,t2,w*(a+.09),h*.55,h*.055,'#222',w*.16)}
  c.strokeStyle='#8a3a30';c.lineWidth=4;c.beginPath();c.arc(w*.85,h*.62,h*.04,0,7);c.stroke();c.fillStyle='#8a867d';c.fillRect(0,h*.95,w,h*.05)},Math.PI/2);
 const rainbow=(c,x,y_,r)=>{['#d9342b','#f08a24','#f2d12b','#3c9a4a','#2f6fb3'].forEach((k,i)=>{c.strokeStyle=k;c.lineWidth=r*.14;c.beginPath();c.arc(x,y_,r*(1-i*.15),Math.PI,0);c.stroke()})};
 sign(10,.78,LEN-5.1,y+4.15,.42,(c,w,h)=>{c.fillStyle='#f1f2ee';c.fillRect(0,0,w,h);txt(c,'АПТЕКА',w*.23,h*.54,h*.82,'#15503a',w*.44);rainbow(c,w*.52,h*.88,h*.66);txt(c,'РАДУГА',w*.78,h*.54,h*.82,'#15503a',w*.4)});
 sign(5.3,.82,LEN+.14,y+4.15,-2.7,(c,w,h)=>{c.fillStyle='#f1f2ee';c.fillRect(0,0,w,h);rainbow(c,w*.17,h*.9,h*.74);txt(c,'АПТЕКА',w*.63,h*.54,h*.86,'#141414',w*.68)},Math.PI/2);
 // зелёный крест у угла
 {const x=LEN-.5,cy=y+3.35;bx(.22,.72,.12,M('#1f7a46'),x,cy,.5);bx(.72,.22,.12,M('#1f7a46'),x,cy,.5)}}
