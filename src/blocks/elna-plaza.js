// «Эльна Плаза» и соседи
import {THREE,TSL} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene,texture,uv} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {ribbon,roadLines} from '../roads/roads.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,curbB,glowM,nightHooks} from '../landmarks/common.js';
import {bake} from '../park/figures.js';
import {brick as poolBrick,plinth as poolPlinth} from './pool-materials.js';
import {tiles,cream as plazaCream,graphite as plazaGraphite,gold as plazaGold,stair as plazaStair,reflection} from './plaza-materials.js';

/* ================= bg: «Эльна Плаза» (DB 79), The Burger Gun в проходе, бассейн (DB 75), киоск «Роспечать», плитка до тротуара Ленина =================
   локальные оси: x — вдоль фасада «Эльны» от СЗ угла на ЮВ, y — вверх, z — вглубь квартала (наружу, к Ленина = -z) */
{let bgS=7117;const bgR=()=>(bgS=(bgS*48271)%2147483647)/2147483647;
 const A=[-69.9,87.8],WU=[.5585,.8295],N=[.8295,-.5585],TH=Math.atan2(-WU[1],WU[0]);
 const W=(x,z)=>[A[0]+WU[0]*x-N[0]*z,A[1]+WU[1]*x-N[1]*z];
 const y0=Math.max(...[[0,0],[9,0],[19,0],[-2,3],[9,3]].map(q=>H(...W(...q))))+.12;
 const gy=(x,z)=>H(...W(x,z))-y0;
 const g=new THREE.Group();g.position.set(A[0],y0,A[1]);g.rotation.y=TH;
 const add=(ge,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o};
 const bx=(w,h,d,m,x,y,z,ry=0)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry);
 const pl=(w,h,m,x,y,z,ry=Math.PI)=>add(new THREE.PlaneGeometry(w,h),m,x,y,z,ry);
 const cy=(r1,r2,h,n,m,x,y,z)=>add(new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z);
 const sph=(r,m,x,y,z)=>add(new THREE.SphereGeometry(r,10,8),m,x,y,z);
 const bar=(a,b,t,m)=>{const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va),o=add(new THREE.BoxGeometry(t,d.length(),t),m,0,0,0);o.position.copy(va).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
 const tex=(w,h,draw,rep=false)=>canvasTex(draw,w,h,true,rep);
 // свечение через emissiveNode: обычный emissiveMap в этой сцене не подхватывается
 const bgU=new Map(),bgGlow=k=>{let u=bgU.get(k);if(!u){u=TSL.uniform(0);bgU.set(k,u);nightHooks.push(n=>{u.value=n*k*.6})}return u};
 const lit=(w,h,draw,night,k,o)=>{const m=new THREE.MeshStandardNodeMaterial(Object.assign({color:'#ffffff',map:tex(w,h,draw),metalness:.05},o));m.emissiveNode=texture(tex(w,h,night),uv()).rgb.mul(bgGlow(k));return m};
 const signMat=(w,h,draw,k=.7,o={})=>lit(w,h,draw,draw,k,Object.assign({roughness:.6},o));
 const winM=(w,h,draw,night,k=.55,o={})=>lit(w,h,draw,night,k,Object.assign({roughness:.45},o));
 const txt=(c,t,x,y,px,col,w,font='Arial',st='800')=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`${st} ${px}px "Golos Text",${font},sans-serif`;c.fillText(t,x,y,w)};
 const black=M('#1d1e20',{roughness:.55,metalness:.35}),wood=M('#4a3426',{roughness:.7}),wood2=M('#8a7a68',{roughness:.8}),white=M('#e6e4dd',{roughness:.7}),conc=M('#9a968d',{roughness:.9}),
   steel=M('#8d939a',{roughness:.4,metalness:.6}),rust=M('#9c4128',{roughness:.55,metalness:.3}),thuja=M('#33522f',{roughness:1,flatShading:true}),green=M('#2f7a46',{roughness:.8}),
   yellow=M('#8c7428',{roughness:.5,metalness:.25}),dark=M('#3a3c3c',{roughness:.8}),twig=M('#7b6c5c',{roughness:1});
 const glass=M('#6d8590',{roughness:.12,metalness:.45,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,emissive:0xffbd78,emissiveIntensity:0});glass.userData.k=.3;glowM.push(glass);
 const globe=GM('#f4f1e6',0xffe2b0,1.6),lantern=GM('#e8e4d4',0xffc070,2);

 /* ---- «Эльна Плаза» ---- */
 const EW=19.2,ED=26.2,EH=14.6,low=Math.min(gy(0,0),gy(EW,0),gy(0,ED),gy(EW,ED))-.4;
 // Повторяемые материалы: квадратная облицовка и швы продолжаются на цоколе и фронтоне.
 const metricPlane=(w,h,m,x,y,z,ry=Math.PI)=>{const o=pl(w,h,m,x,y,z,ry),a=o.geometry.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w/2.4,a.getY(i)*h/2.4);return o};
 const metricBox=(w,h,d,m,x,y,z)=>{const o=bx(w,h,d,m,x,y,z),a=o.geometry.attributes.position,n=o.geometry.attributes.normal,u=o.geometry.attributes.uv,k=m===plazaGold?1.2:m===plazaStair?1:2.4;
  for(let i=0;i<a.count;i++)u.setXY(i,(Math.abs(n.getX(i))>.5?a.getZ(i):a.getX(i))/k,(Math.abs(n.getY(i))>.5?a.getZ(i):a.getY(i))/k);return o};
 // upper floors: canvas 1024×512 на всю грань, высота 9.6 м
 const upper=(seed,front,night,len)=>c=>{const w=1024,h=512;let q=seed;const r=()=>(q=(q*48271)%2147483647)/2147483647;
   if(night){c.fillStyle='#000';c.fillRect(0,0,w,h)}else tiles(c,w,h,len,9.6);
   if(front){const m=w/EW,px=x=>(EW-x)*m,py=y=>h-(y-5)*h/9.6; // главный фасад по фото 2013: по тёмной полосе с окном на этаж по бокам арочного витража (photo-fit/wm3701202)
     for(const x of[3.6,14.6]){if(!night){c.save();c.translate(px(x)-1.8*m,py(14.2));tiles(c,3.6*m,h-py(14.2),3.6,9.2,true);c.restore()}
       for(const[a,b]of[[5.55,8.05],[8.95,11.35],[12.15,13.65]]){const X=px(x)-1.45*m,Y=py(b),W=2.9*m,H_=py(a)-py(b),on=r()<.38;
         if(night){if(on){c.fillStyle=r()<.7?'#ffcf86':'#cfe0ee';c.fillRect(X+4,Y+4,W-8,H_-8)}continue}
         c.fillStyle='#817f73';c.fillRect(X-6,Y-6,W+12,H_+12);c.fillStyle='#eceae2';c.fillRect(X-3,Y-3,W+6,H_+6);
         c.save();c.beginPath();c.rect(X,Y,W,H_);c.clip();c.translate(X,Y);reflection(c,W,H_,seed+Math.round(x*10+a),'trees');
         if(a>=12){c.fillStyle='rgba(128,117,100,.22)';for(let k=0;k<W;k+=6)c.fillRect(k,0,2,H_)}c.restore();
         c.fillStyle='rgba(27,33,29,.22)';c.fillRect(X,Y,W,3);
         c.fillStyle='#e4e2da';c.fillRect(X+W*.33,Y,4,H_);c.fillRect(X+W*.66,Y,4,H_);c.fillRect(X,Y+H_*.34,W,4)}}
     return}
   const cols=[[.06,.09],[.22,.09],[.38,.09],[.54,.09],[.70,.09],[.85,.09]];
   for(let f=0;f<3;f++)for(const[x,ww]of cols){const px=x*w,py=h*(f/3)+38,pw=ww*w,ph=h/3-66,lit=r()<.38;
     if(night){if(lit){c.fillStyle=r()<.7?'#ffcf86':'#cfe0ee';c.fillRect(px+4,py+4,pw-8,ph-8)}continue}
     c.fillStyle='#e9e6dc';c.fillRect(px-4,py-4,pw+8,ph+8);const gr=c.createLinearGradient(0,py,0,py+ph);gr.addColorStop(0,'#7b8b96');gr.addColorStop(1,'#3b464e');c.fillStyle=gr;c.fillRect(px,py,pw,ph);
     c.fillStyle='#cfccc2';c.fillRect(px+pw/2-2,py,4,ph);c.fillRect(px,py+ph*.3,pw,3)}};
 const face=(len,mx,mz,ry,front,seed)=>{const m=winM(1024,512,upper(seed,front,false,len),upper(seed,front,true,len),.6);pl(len,EH-5,m,mx,5+(EH-5)/2,mz,ry);
   metricPlane(len,5-low,plazaCream,mx,(5+low)/2,mz,ry);
   const z1=mz+.025*Math.cos(ry),x1=mx+.025*Math.sin(ry);metricPlane(len,1.3-low,plazaGraphite,x1,(1.3+low)/2,z1,ry)};
 face(EW,EW/2,0,Math.PI,true,31);face(EW,EW/2,ED,0,false,97);face(ED,EW,ED/2,Math.PI/2,false,53);face(ED,0,ED/2,-Math.PI/2,false,71);
 // крыша: низкая двускатная, белые парапеты спереди и сзади
 {const roof=M('#6f5348',{roughness:.7,side:THREE.DoubleSide});const s=Math.hypot(EW/2,1.3),a=Math.atan2(1.3,EW/2);for(const sd of[-1,1]){const o=bx(s,.14,ED-.3,roof,EW/2+sd*EW/4,EH+.65,ED/2);o.rotation.z=-sd*a}
  metricBox(EW+.1,.95,.3,plazaCream,EW/2,EH+.45,.12); // спереди — плитка и арочный фронтон (photo-fit/wm3701202)
  for(const z of[ED-.12]){bx(EW+.1,.95,.3,white,EW/2,EH+.45,z);const t=new THREE.Shape();t.moveTo(0,0);t.lineTo(EW,0);t.lineTo(EW/2,1.4);t.closePath();add(new THREE.ExtrudeGeometry(t,{depth:.14,bevelEnabled:false}),white,0,EH+.3,z-.07)}
  for(const x of[.1,EW-.1])bx(.24,.3,ED,white,x,EH+.12,ED/2)}
 // цоколь-терраса, крыльцо с зелёными ступенями и пандус
 const FY=1.05,tile=M('#8b847a',{roughness:.9});
 bx(EW-3,FY-low,1.3,tile,3+(EW-3)/2,(FY+low)/2,-.65);
 for(let i=0;i<6;i++){const h=FY-i*FY/6,z=-1.3-.32*i-.16;metricBox(5.2,h-low,.32,plazaStair,8.8,(h+low)/2,z);for(const x of[5.65,11.95])bx(1.1,h-low,.32,green,x,(h+low)/2,z)}
 for(const x of[5.05,6.25,11.35,12.55]){bar([x,FY+.95,-1.35],[x,gy(x,-3.2)+.95,-3.15],.06,steel);for(const t of[0,.5,1]){const z=-1.35-1.8*t,y=FY*(1-t)+gy(x,z)*t;bar([x,y,z],[x,y+.95,z],.05,steel)}}
 // Пандусы с обеих сторон: кромка площадки FY, дальний конец на мощении.
 // Приближённые уклон и ширина, без утверждения нормативной доступности.
 const ramp=(x0,x1,z=-1.75)=>{const a=FY,b=gy(x1,z)+.13,dx=x1-x0,dy=b-a,L=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
   const o=metricBox(L,.14,.9,plazaStair,(x0+x1)/2,(a+b)/2-.07,z);o.rotation.z=ang;o.name='plaza-ramp';
   // Тёмные облицованные боковины пандуса закрывают промежуток над мощением.
   const skirt=(zz,reverse)=>{const a0=[x0,gy(x0,zz)-.04,zz],a1=[x0,a-.13,zz],b0=[x1,gy(x1,zz)-.04,zz],b1=[x1,b-.13,zz];
    const p=[a0,a1,b1,a0,b1,b0],q=reverse?[p[0],p[2],p[1],p[3],p[5],p[4]]:p;
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(q.flat(),3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(q.flatMap(([x,y])=>[x/2.4,y/2.4]),2));ge.computeVertexNormals();add(ge,plazaGraphite,0,0,0).name='plaza-ramp-skirt'};
   skirt(z-.45,dx<0);skirt(z+.45,dx>0);
   for(const zz of[z-.43,z+.43]){const t0=zz>z?.16:0;for(const h of[.47,.93])bar([x0+dx*t0,a+dy*t0+h,zz],[x1,b+h,zz],.048,steel);
    for(let i=t0?1:0;i<=5;i++){const t=i/5,x=x0+dx*t,y=a+dy*t;bar([x,y,zz],[x,y+.93,zz],.05,steel)}}};
 ramp(13.4,EW);ramp(4.2,.25);
 // Остеклённый вход: четыре створки дверей, боковые стёкла и фрамуги.
 {const door=c=>{const w=768,h=512;c.fillStyle='#a59565';c.fillRect(0,0,w,h);
   c.save();c.beginPath();c.rect(10,10,w-20,h-20);c.clip();reflection(c,w,h,1203,'door');c.restore();
   c.fillStyle='#a59565';for(const x of[0,127,254,381,508,635,762])c.fillRect(x,0,7,h);
   for(const y of[0,76,147,504])c.fillRect(0,y,w,8);
   c.fillStyle='#c7bb99';for(let i=1;i<=4;i++){const x=i*127+(i%2?105:18);c.fillRect(x,336,6,46);c.fillRect(x-3,336,12,4);c.fillRect(x-3,378,12,4)}
   c.fillStyle='rgba(214,231,218,.13)';c.fillRect(9,10,w-18,52)};
  const night=c=>{c.fillStyle='#000';c.fillRect(0,0,768,512);c.fillStyle='#b89454';c.fillRect(10,10,748,492)};
  pl(5.8,3.15,winM(768,512,door,night,.38),8.8,FY+1.575,-.03);bx(6.1,.13,.14,yellow,8.8,FY+3.15,-.05)}
 // козырёк с вывеской
 metricBox(10.6,.95,2.4,plazaGold,8.8,4.75,-1.2);bx(10.8,.14,2.55,M('#5f4a1c',{roughness:.6}),8.8,5.29,-1.22);
 for(const x of[4.35,13.25]){const b=gy(x,-2.15),h=4.3-b;metricBox(.52,h,.52,plazaGold,x,(4.3+b)/2,-2.15);metricBox(.62,.15,.62,plazaGraphite,x,b+.075,-2.15)}
 for(const x of[6,8.8,11.6])cy(.09,.09,.06,10,lantern,x,4.26,-1.6);
 {const d=c=>{c.clearRect(0,0,1280,256);c.lineJoin='round';c.lineCap='round';
   const wing=(x0,y0,x1,y1,x2,y2,col,w)=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.strokeStyle='#f2efe4';c.lineWidth=w+8;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()};
   const star=(x,y,R,rot)=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5+rot,r=i%2?R*.42:R;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.strokeStyle='#f2efe4';c.lineWidth=24;c.stroke();c.strokeStyle='#c0313c';c.lineWidth=14;c.stroke()};
   star(250,118,108,-.22);star(950,148,98,.25);
   wing(20,182,110,130,230,122,'#23774a',20);wing(40,226,130,180,215,180,'#c0313c',14);
   wing(1050,120,1150,60,1262,56,'#23774a',24);wing(1055,160,1140,120,1240,122,'#c0313c',16);wing(1060,192,1150,165,1232,188,'#23774a',18);
   wing(300,222,520,150,800,112,'#efc52f',22);
   c.textAlign='center';c.textBaseline='middle';
   for(const[t,x,y,px,col]of[['Эльна',500,92,136,'#23804c'],['Плаза',720,178,120,'#f2cb2c']]){c.font=`italic 900 ${px}px Georgia,"Times New Roman",serif`;c.strokeStyle='#f2efe4';c.lineWidth=12;c.strokeText(t,x,y,430);c.fillStyle=col;c.fillText(t,x,y,430)}};
  pl(11,2.2,signMat(1280,256,d,.9,{alphaTest:.35}),8.8,5.25,-2.53)}
 // вывески первого этажа (без телефонов)
 {const board=(w,h,x,y,px,py,draw,k=.65,z=-.06)=>pl(w,h,signMat(px,py,draw,k),x,y,z);
  board(5.2,.95,16.3,3.85,640,128,c=>{c.fillStyle='#f2f1ec';c.fillRect(0,0,640,128);for(const[col,a]of[['#e8b52e',0],['#2f7fc4',2.1],['#c8426c',4.2]]){c.fillStyle=col;c.beginPath();c.arc(62+Math.cos(a)*22,64+Math.sin(a)*22,22,0,7);c.fill()}txt(c,'КАЛЕЙДОСКОП',370,68,62,'#243a66',480)});
  board(3,1,17.6,5.05,384,128,c=>{c.fillStyle='#1d3f8f';c.fillRect(0,0,384,128);txt(c,'sfila',192,42,58,'#fff',340,'Georgia','italic 800');txt(c,'ОБОИ',192,98,52,'#ffd93c',340)});
  board(2,.62,12.75,3.72,384,120,c=>{c.fillStyle='#17181a';c.fillRect(0,0,384,120);txt(c,'фитнес-клуб',192,28,30,'#e8c24a',340,'Georgia','italic 700');txt(c,'АДРЕНАЛИН',192,80,56,'#e8c24a',360)});
  board(5.2,.44,8.8,4.02,768,64,c=>{c.fillStyle='#0c0e16';c.fillRect(0,0,768,64);txt(c,'ЭЛЬНА ПЛАЗА  •  ТОРГОВЫЙ ЦЕНТР',384,34,34,'#e8f0ff',730,'monospace','700')},.9,-.09);
  const win=c=>{c.fillStyle='#d9d6cc';c.fillRect(0,0,512,256);for(let i=0;i<3;i++){c.fillStyle='#46545e';c.fillRect(i*170+10,10,154,236);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(i*170+10,10,50,236)}};
  pl(4.6,1.9,winM(512,256,win,c=>{c.fillStyle='#000';c.fillRect(0,0,512,256);c.fillStyle='#ffd397';for(let i=0;i<3;i++)c.fillRect(i*170+14,14,146,228)},.5),16.4,2.35,-.04);
  board(3.3,1.15,1.75,5.35,512,168,c=>{c.fillStyle='#121212';c.fillRect(0,0,512,168);c.strokeStyle='#8d7430';c.lineWidth=4;for(const x0 of[8,434])for(let y=14;y<160;y+=36)for(let x=x0;x<x0+72;x+=36){c.beginPath();c.arc(x+18,y+16,13,0,7);c.stroke()}
    c.fillStyle='#f4f1e8';c.beginPath();c.arc(256,30,13,0,7);c.fill();c.fillRect(244,42,24,26);txt(c,'SAPORITO',256,103,58,'#f4f1e8',320,'Georgia','700');txt(c,'PIZZA · PASTA · SUSHI',256,144,24,'#d8c27a',310)},.7,-.07);
  board(3.4,.9,1.8,4.15,768,184,c=>{c.fillStyle='#131416';c.fillRect(0,0,768,184);txt(c,'The BURGER GUN',384,78,92,'#f4f1e8',730,'Georgia','900');txt(c,'BURGERS  &  BBQ SHOP',384,152,36,'#d8d4c8',600)},.7,-.08);
  board(3.4,2.3,1.8,2.47,640,384,c=>{c.fillStyle='#a3332f';c.fillRect(0,0,640,384);c.fillStyle='#d2a58a';c.beginPath();c.ellipse(105,262,75,122,-.3,0,7);c.fill();c.fillStyle='#f1ece2';c.beginPath();c.arc(350,66,42,0,7);c.fill();c.fillRect(190,116,400,6);
    txt(c,'НЕ ПРО-БЕ-ГИ',390,160,58,'#fff',420);txt(c,'СВОИ БУРГЕРЫ',390,226,52,'#fff',420);txt(c,'И КАРТОФЕЛЬ ФРИ',390,296,38,'#ffe3a0',400)},.45,-.07);
 }
 metricBox(3.9,1.3-low,.1,plazaGraphite,2.05,(1.3+low)/2,-.05);

 bx(3,FY-low,1.3,tile,1.5,(FY+low)/2,-.6);

 /* ---- The Burger Gun: остеклённая веранда в проходе x=-3.9…-0.1, крыльцо, навес ---- */
 const PY=1.35,XL=-.15,XR=-3.9,XC=-2.05,VD=14;
 // пол на каркасе
 bx(XL-XR,.16,VD+1,wood2,(XL+XR)/2,PY-.08,VD/2-.5);for(let z=-.9;z<VD;z+=2.4)for(const x of[XL-.1,XR+.1])bar([x,gy(x,z),z],[x,PY,z],.12,black);
 bx(XL-XR,.9,.1,dark,(XL+XR)/2,.45,.55);
 // передняя стена: чёрная рама, стекло, открытая дверь
 {const z=.35;for(const x of[XR,-2.7,-1.4,XL])bx(.12,x===XR||x===XL?3.0:2.6,.12,black,x,PY+(x===XR?1.25:x===XL?1.5:1.3),z);bx(XL-XR,.12,.12,black,(XL+XR)/2,PY+2.5,z);
  pl(1.14,2.45,glass,-3.3,PY+1.25,z);pl(1.19,2.45,glass,-.77,PY+1.25,z);
  const o=bx(.08,2.4,1.0,black,-2.72,PY+1.22,z-.55,.25);pl(.82,2.15,glass,-2.67,PY+1.22,z-.55,Math.PI/2+.25)}
 // боковая стена к бассейну и крыша галереи
 for(let z=.35;z<=VD;z+=2.27){bx(.1,2.4,.1,black,XR,PY+1.2,z);const o=bx(Math.hypot(XL-XR,.9),.07,.09,black,(XL+XR)/2,PY+2.9,z);o.rotation.z=Math.atan2(.9,XL-XR)}
 for(let z=1.5;z<VD;z+=2.27)pl(2.2,2.3,glass,XR,PY+1.2,z,Math.PI/2);
 bx(.1,.1,VD,black,XR,PY+2.45,VD/2);bx(.1,.1,VD,black,XL,PY+3.35,VD/2);
 {const o=bx(Math.hypot(XL-XR,.9),.04,VD-1.6,glass,(XL+XR)/2,PY+2.95,VD/2+.8);o.rotation.z=Math.atan2(.9,XL-XR)}
 pl(XL-XR,2.4,M('#6e4a30',{roughness:.85,side:THREE.DoubleSide}),(XL+XR)/2,PY+1.2,VD);
 for(let z=2;z<VD-1;z+=3){cy(.3,.3,.06,10,wood,-3.2,PY+.75,z);cy(.04,.04,.75,6,black,-3.2,PY+.37,z);sph(.11,lantern,-2,PY+2.35,z)}
 // тёмный деревянный навес над входом: выше слева (+x), ниже справа
 {const w=XL-XR+.5,a=Math.atan2(1.0,w);const o=bx(Math.hypot(w,1.0),.2,2.3,wood,XC,PY+2.95,-.45);o.rotation.z=a;const e=bx(Math.hypot(w,1.0),.1,2.38,black,XC,PY+3.08,-.45);e.rotation.z=a;
  for(const x of[XR,XL])bar([x,PY,-.95],[x,PY+(x===XR?2.4:3.4),-.95],.1,black)}
 // сургучная печать-вывеска
 {const d=c=>{c.clearRect(0,0,256,256);c.fillStyle='#c4212b';c.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,r=i%2?112:122;c[i?'lineTo':'moveTo'](128+Math.cos(a)*r,128+Math.sin(a)*r)}c.fill();c.fillRect(70,215,14,36);c.fillRect(160,218,10,28);
   c.strokeStyle='#8e1219';c.lineWidth=7;c.beginPath();c.arc(128,128,88,0,7);c.stroke();txt(c,'The',128,82,30,'#5c0a10',140,'Georgia','italic 700');txt(c,'BURGER',128,128,42,'#5c0a10',160,'Georgia','900');txt(c,'GUN',128,172,38,'#5c0a10',130,'Georgia','900')};
  pl(1.05,1.05,signMat(256,256,d,.8,{alphaTest:.4}),XC,PY+1.75,.22)}
 pl(3.1,.55,signMat(640,112,c=>{c.fillStyle='#151515';c.fillRect(0,0,640,112);c.fillStyle='#f2efe6';c.beginPath();c.arc(62,56,48,0,7);c.fill();txt(c,'BURGER',62,44,22,'#8e1219',84,'Georgia','900');txt(c,'GUN',62,70,22,'#8e1219',84,'Georgia','900');txt(c,'БУРГЕРНАЯ',372,60,72,'#fff',500)},.9),XC,PY+2.47,-1.62);
 // ступени наружу и чёрные перила с крестами
 {const n=8,run=.32,sx=1.9,z0=-1.0;const by=gy(XC,z0-n*run),rise=(PY-by)/n;
  bx(sx+.5,.12,1.35,wood2,XC,PY-.06,-.35);
  for(let i=1;i<n;i++)bx(sx,.07,run+.05,wood2,XC,PY-i*rise,z0-run*(i-.5));
  for(const x of[XC-sx/2-.04,XC+sx/2+.04]){const a=[x,PY,z0],b=[x,by,z0-run*n];bar([x,PY-.15,z0],[x,by-.05,z0-run*n],.09,black);
   bar([x,PY+.98,z0],[x,by+.98,z0-run*n],.09,wood);bar([x,PY+.2,z0],[x,by+.2,z0-run*n],.05,black);
   for(let k=0;k<=2;k++){const t=k/2,z=z0-run*n*t,y=PY+(by-PY)*t;bar([x,y,z],[x,y+.98,z],.09,black);if(k<2){const t2=(k+1)/2,z2=z0-run*n*t2,y2=PY+(by-PY)*t2;bar([x,y+.2,z],[x,y2+.98,z2],.04,black);bar([x,y+.98,z],[x,y2+.2,z2],.04,black)}}
   bar([x,PY+.98,z0],[x,PY+.98,.3],.08,wood);bar([x,PY,z0],[x,PY+.98,z0],.09,black);
   bar([x,PY+.98,z0],[x,PY+1.3,z0],.06,black);sph(.13,lantern,x,PY+1.45,z0);cy(.14,.14,.05,10,black,x,PY+1.29,z0)}
  // ограждения площадки по бокам
  for(const[a,b]of[[XL,XC+sx/2+.04],[XR,XC-sx/2-.04]]){bar([a,PY+.98,z0],[b,PY+.98,z0],.08,wood);bar([a,PY,z0],[b,PY+.98,z0],.04,black);bar([a,PY+.98,z0],[b,PY,z0],.04,black)}}
 // две ржаво-красные бочки с туями
 const barrel=(x,y,z,s=1)=>{cy(.33*s,.33*s,.95*s,14,rust,x,y+.475*s,z);for(const h of[.05,.33,.65,.93])cy(.345*s,.345*s,.04,14,rust,x,y+h*s,z);for(const[r,h,dy]of[[.3,.7,1.2],[.23,.75,1.6],[.14,.65,2.05]])add(new THREE.ConeGeometry(r*s,h*s,9),thuja,x,y+dy*s,z)};
 barrel(-3.55,gy(-3.55,-2.6),-2.6);barrel(-.65,PY,-.4,.85);
 // чёрная сетчатая ограда перед росписью
 {const z=-.15,y=gy(-5.3,z);for(let x=-6.6;x<=-3.95;x+=.16)bar([x,y,z],[x,y+2.15,z],.025,black);for(const h of[.12,1.1,2.15])bar([-6.65,y+h,z],[-3.95,y+h,z],.06,black);for(const x of[-6.65,-5.3,-3.95])bar([x,y,z],[x,y+2.3,z],.09,black)}

 /* ---- бассейн (DB 75): белый кирпич, чёрный цоколь, роспись со стороны прохода ---- */
 {const X1=-6.7,X0=-48.8,Z0=1.7,Z1=31.6,HW=9.8,lo=Math.min(gy(X1,Z0),gy(X0,Z0),gy(X1,Z1),gy(X0,Z1))-.4;
  // Сохраняем последовательность случайных чисел для существующего двора.
  for(let i=0;i<16*9;i++)bgR();
  const br=poolBrick,plinth=poolPlinth;
  const poolBase=(w,h,d,x,y,z)=>{const ge=new THREE.BoxGeometry(w,h,d),a=ge.attributes.position,n=ge.attributes.normal,u=ge.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,(Math.abs(n.getX(i))>.5?a.getZ(i):a.getX(i))/2,(Math.abs(n.getY(i))>.5?a.getZ(i):a.getY(i))/2);return add(ge,plinth,x,y,z)};
  const wall=(len,mx,mz,ry)=>{const ge=new THREE.PlaneGeometry(len,HW-lo),u=ge.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*len/2,u.getY(i)*(HW-lo)/1.3);add(ge,br,mx,(HW+lo)/2,mz,ry)};
  const cx=(X0+X1)/2,cz=(Z0+Z1)/2,L=X1-X0,D=Z1-Z0;
  wall(L,cx,Z0,Math.PI);wall(L,cx,Z1,0);wall(D,X1,cz,Math.PI/2);wall(D,X0,cz,-Math.PI/2);
  for(const z of[Z0,Z1])poolBase(L+.16,1.15-lo,.14,cx,(1.15+lo)/2,z);for(const x of[X0,X1])poolBase(.14,1.15-lo,D+.16,x,(1.15+lo)/2,cz);
  for(const z of[Z0,Z1])bx(L+.6,.22,.5,white,cx,HW,z);for(const x of[X0,X1])bx(.5,.22,D+.6,white,x,HW,cz);
  const pane=(seed,p)=>{const d=c=>{c.fillStyle='#e8e6de';c.fillRect(0,0,128,192);c.fillStyle='#56656f';c.fillRect(8,8,112,176);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(8,8,40,176);c.fillStyle='#e8e6de';c.fillRect(62,8,5,176);c.fillRect(8,60,112,5);c.fillRect(8,122,112,4)};
    return winM(128,192,d,c=>{c.fillStyle='#000';c.fillRect(0,0,128,192);c.fillStyle=seed;c.fillRect(8,8,112,176)},p)};
  const wa=pane('#d6ecec',.55),wb=pane('#ffd08a',.6),wd=pane('#000000',.1);
  for(let x=X1-7.6,i=0;x>X0+1.5;x-=3.6,i++){if(x<-19.4&&x>-31.6)continue;/* вход по фото 2013: photo-fit/wm3701206 */pl(2,3.1,i%3===2?wd:wa,x,6.9,Z0-.05);if(Math.abs(x+25)>2.4&&i>0)pl(1.6,1.5,i%4?wd:wb,x,2.55,Z0-.05)}
  for(let z=Z0+4.5,i=0;z<Z1-2;z+=3.2,i++)pl(1.8,1.7,i%3?wa:wd,X1+.05,8.55,z,Math.PI/2);
  for(let z=Z0+17;z<Z1-2;z+=3.6)pl(1.8,2.6,wa,X1+.05,4.3,z,Math.PI/2);
  for(let x=X0+3;x<X1-2;x+=3.8)pl(1.8,2.8,wd,x,6.4,Z1+.05,0);for(let z=Z0+3;z<Z1-2;z+=3.8)pl(1.8,2.8,wd,X0-.05,6.4,z,-Math.PI/2);
  // вальмовая крыша
  {const o=.55,y=HW+.1,rh=4.2,v=(x,h,z)=>[x,y+h,z],a=v(X0-o,0,Z0-o),b=v(X1+o,0,Z0-o),c=v(X1+o,0,Z1+o),d=v(X0-o,0,Z1+o),r1=v(X0+D/2,rh,cz),r2=v(X1-D/2,rh,cz);
   const p=[],u=[];for(const t of[[a,r1,r2],[a,r2,b],[b,r2,c],[c,r2,r1],[c,r1,d],[d,r1,a]])for(const q of t){p.push(...q);u.push(q[0]/2,(q[2]+q[1])/2)}
   add(geoFrom(p,u),M('#7d4e44',{roughness:.65,metalness:.15,side:THREE.DoubleSide}),0,0,0);bar(r1,r2,.22,wood);for(const[s,t]of[[r1,a],[r1,d],[r2,b],[r2,c]])bar(s,t,.16,wood)}
  // роспись на боковой стене: свой рисунок в духе оригинала
  {const d=c=>{const w=1024,h=640;let q=4111;const r=()=>(q=(q*48271)%2147483647)/2147483647;c.clearRect(0,0,w,h);
     c.fillStyle='#e4dcc6';c.beginPath();c.moveTo(20,h);c.lineTo(0,330);c.lineTo(90,190);c.lineTo(230,150);c.lineTo(360,20);c.lineTo(620,55);c.lineTo(760,8);c.lineTo(990,110);c.lineTo(1024,h);c.closePath();c.fill();
     for(let i=0;i<150;i++){c.strokeStyle=['#4a4a48','#3d9a98','#b5523c','#77726a'][i%4];c.lineWidth=2+r()*3;const x=40+r()*940,y=120+r()*500;c.beginPath();if(i%3)c.arc(x,y,6+r()*34,r()*6,r()*6+3);else{c.moveTo(x,y);c.lineTo(x+r()*90-45,y+r()*90-45)}c.stroke()}
     const ink='#2d2c2b';c.lineJoin='round';
     // перья крыла
     for(let i=0;i<9;i++){c.save();c.translate(300,330);c.rotate(-2.75+i*.17);c.fillStyle=i%2?'#f3efe2':'#cfc8b4';c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.ellipse(150,0,135-i*5,20,0,0,7);c.fill();c.stroke();c.restore()}
     // бургер
     const lay=(y,hh,col,x=170,ww=330)=>{c.fillStyle=col;c.strokeStyle=ink;c.lineWidth=6;c.beginPath();if(c.roundRect)c.roundRect(x,y,ww,hh,hh/2);else c.rect(x,y,ww,hh);c.fill();c.stroke()};
     c.fillStyle='#d69a4e';c.strokeStyle=ink;c.lineWidth=7;c.beginPath();c.ellipse(335,360,165,110,0,Math.PI,0);c.closePath();c.fill();c.stroke();
     for(let i=0;i<40;i++){c.fillStyle='#f6ecc8';c.beginPath();c.ellipse(210+r()*250,270+r()*70,7,3.5,r()*3,0,7);c.fill()}
     lay(362,34,'#5f9a46',160,350);lay(398,30,'#e8bc35');lay(430,52,'#6e3522');lay(485,28,'#bb3f34');lay(516,62,'#d69a4e');
     // лента
     c.save();c.translate(690,250);c.rotate(.42);c.fillStyle='#3d9a98';c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.moveTo(-240,-40);c.lineTo(250,-40);c.lineTo(215,0);c.lineTo(250,40);c.lineTo(-240,40);c.lineTo(-205,0);c.closePath();c.fill();c.stroke();txt(c,'HOT · FRESH · BIG',0,4,48,'#f6f2e4',400);c.restore();
     c.save();c.translate(700,420);c.rotate(.5);txt(c,'the BURGER',0,-35,82,ink,420,'Georgia','900');txt(c,'GUN',20,55,110,ink,320,'Georgia','900');c.restore();
     c.save();c.translate(830,135);c.rotate(-.75);c.fillStyle='#f3efe2';c.fillRect(-150,-38,300,76);c.lineWidth=5;c.strokeRect(-150,-38,300,76);txt(c,'SAPORITO',0,4,54,ink,270,'Georgia','italic 800');c.restore();
     // стакан и шестерёнка
     c.fillStyle='#f3efe2';c.lineWidth=6;c.beginPath();c.moveTo(60,420);c.lineTo(150,420);c.lineTo(137,580);c.lineTo(73,580);c.closePath();c.fill();c.stroke();c.fillStyle='#b5523c';c.fillRect(66,470,78,55);
     c.strokeStyle=ink;c.lineWidth=12;c.beginPath();c.arc(905,545,52,0,7);c.stroke();for(let i=0;i<10;i++){const a=i*.628;c.beginPath();c.moveTo(905+Math.cos(a)*55,545+Math.sin(a)*55);c.lineTo(905+Math.cos(a)*76,545+Math.sin(a)*76);c.stroke()}};
   pl(10.8,6.4,signMat(1024,640,d,.3,{alphaTest:.3}),X1+.06,4.5,Z0+6,Math.PI/2)}
  // фасад к Ленина: плакат, номер дома, водосток, вход
  {const d=c=>{c.fillStyle='#e9eef2';c.fillRect(0,0,384,512);const gr=c.createLinearGradient(0,0,0,340);gr.addColorStop(0,'#3f7fc0');gr.addColorStop(1,'#9fc8e6');c.fillStyle=gr;c.fillRect(12,12,360,340);
     for(const[x,col]of[[100,'#e8d9b8'],[195,'#c46a6a'],[290,'#48515e']]){c.fillStyle='#d9ad8b';c.beginPath();c.arc(x,150,30,0,7);c.fill();c.fillStyle=col;c.fillRect(x-40,184,80,168)}
     c.strokeStyle='#fff';c.lineWidth=5;for(const y of[320,344]){c.beginPath();for(let x=12;x<=372;x+=4)c.lineTo(x,y+Math.sin(x/17)*7);c.stroke()}txt(c,'БАССЕЙН',192,405,66,'#1c4e86',350);txt(c,'плавание для всей семьи',192,468,30,'#345',350)};
   bx(3.6,4.7,.08,white,-10.6,4.4,Z0-.06);pl(3.4,4.5,signMat(384,512,d,.3),-10.6,4.4,Z0-.12);
   pl(.55,.42,signMat(128,96,c=>{c.fillStyle='#1f4f9e';c.fillRect(0,0,128,96);txt(c,'Ленина',64,24,24,'#fff',120);txt(c,'117',64,66,44,'#fff',120)},.3),-7.7,2.6,Z0-.1);
   bar([X1+.02,.45,Z0-.16],[X1+.02,HW,Z0-.16],.13,white);bar([X1+.02,.45,Z0-.16],[X1-.6,.1,Z0-.45],.13,white);
}}

 /* ---- киоск «Роспечать» ---- */
 {const x=-6.4,z=-10,b=gy(x,z)+.02,blue=M('#2a4fae',{roughness:.5,metalness:.3}),rib=M('#20408f',{roughness:.5,metalness:.3});
  bx(3.6,2.55,2.3,blue,x,b+1.33,z);for(let i=-1.65;i<=1.7;i+=.33)for(const s of[-1,1])bx(.07,2.5,.04,rib,x+i,b+1.33,z+s*1.165);
  bx(4.1,.38,2.8,white,x,b+2.8,z);bx(3.9,.1,2.6,dark,x,b+3.04,z);bx(3.75,.14,2.45,conc,x,b+.05,z);
  const sh=c=>{c.fillStyle='#e8edf2';c.fillRect(0,0,256,256);c.fillStyle='#35424c';c.fillRect(10,10,236,236);for(let j=0;j<5;j++){c.fillStyle='#d8dde2';c.fillRect(10,52+j*45,236,5);for(let i=0;i<9;i++){c.fillStyle=['#d84b3c','#f0c23a','#3f8ed0','#5aa552','#e8e4da','#b566a8'][(i*5+j*3)%6];c.fillRect(16+i*26,18+j*45,18,32)}}};
  pl(1.8,1.9,winM(256,256,sh,sh,.45),x+1.83,b+1.35,z,Math.PI/2);
  const nm=c=>{c.fillStyle='#f1f2ee';c.fillRect(0,0,512,64);txt(c,'РОСПЕЧАТЬ',256,35,50,'#1b3f98',470)};
  pl(3.2,.34,signMat(512,64,nm,.8),x,b+2.8,z-1.41);pl(2.4,.34,signMat(512,64,nm,.8),x+2.06,b+2.8,z,Math.PI/2);pl(3.2,.34,signMat(512,64,nm,.8),x,b+2.8,z+1.41,0)}

 /* ---- фонари с тремя шарами, клумба, кусты ---- */
 const lamp=(x,z)=>{const b=gy(x,z);cy(.11,.15,.5,10,black,x,b+.25,z);cy(.055,.075,3.9,8,black,x,b+2.2,z);sph(.21,globe,x,b+4.45,z);
  for(const s of[-1,1]){bar([x,b+3.6,z],[x+s*.45,b+3.85,z],.05,black);sph(.2,globe,x+s*.45,b+4.02,z)}};
 lamp(-4.9,-4.6);lamp(-4.9,-11.8);lamp(3.6,-6.5);lamp(14.6,-6.5);
 for(const[x,z]of[[-7.5,-4],[-9.3,-6.3],[-11.8,-3.6],[-15,-7],[-18.5,-4.2],[-31,-5],[-35,-8]]){const b=gy(x,z);for(let i=0;i<11;i++){const a=i*2.4,l=.7+bgR()*.8;bar([x,b,z],[x+Math.cos(a)*l*.5,b+l*(1+bgR()*.4),z+Math.sin(a)*l*.5],.03,twig)}}
 cy(.55,.55,.06,18,M('#4d4a46',{roughness:.6,metalness:.5}),-5.6,gy(-5.6,-6.3)+.04,-6.3);

 const done=bake(g);done.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent&&!o.material.alphaTest;o.receiveShadow=true}});LM.add(done);

 /* ---- плитка: от зданий до уличного тротуара Ленина без щелей ---- */
 const R=roadLines.filter(r=>r.n==='улица Ленина');
 // расстояние до внешнего края тротуара (полоса газона 1.8 + тротуар 2.8 от кромки), с нахлёстом 5 см под тротуар
 const axis=(x,z)=>{let m=1e9,hw=0;for(const r of R)for(let i=0;i<r.P.length-1;i++){const a=r.P[i],b=r.P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);if(d<m){m=d;hw=r.w/2}}return m-hw-4.5};
 const front=x=>{let d=1;while(d<30&&axis(...W(x,-d))>0)d+=.1;return d};
 const herring=canvasTex((c,w,h)=>{const u=16;c.fillStyle='#7d715c';c.fillRect(0,0,w,h);
   for(let j=0;j<32;j++)for(let i=0;i<32;i++){const k=((i-j)%4+4)%4;if(k===1||k===3)continue;const hor=k===0,v=bgR()*22-11;const q=Math.abs(i%16-8)+Math.abs(j%16-8),band=q===6||q===7;
     c.fillStyle=band?`rgb(${134+v|0},${123+v|0},${104+v|0})`:`rgb(${188+v|0},${166+v|0},${128+v|0})`;for(const[ox,oy]of[[0,0],[-512,0],[0,-512]])c.fillRect(i*u+1+ox,j*u+1+oy,(hor?2:1)*u-2,(hor?1:2)*u-2)}},512,512);
 const grey=canvasTex((c,w,h)=>{c.fillStyle='#77756f';c.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=150+bgR()*24|0;c.fillStyle=`rgb(${v},${v},${v-4})`;c.fillRect(i*32+1,j*32+1,30,30)}},256,256);
 const tm=(t,po)=>{const m=new THREE.MeshStandardMaterial({map:t,roughness:.88,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-po,polygonOffsetUnits:-po*2});return m};
 const lay=(x0,x1,d0,d1,off,mat,uvS,step=1.2)=>{const b=mkB(),n=Math.max(1,Math.ceil((x1-x0)/step)),f=typeof d0==='function'?d0:()=>d0,h=typeof d1==='function'?d1:()=>d1;
   for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,P=[W(a,-f(a)),W(c,-f(c)),W(c,-h(c)),W(a,-h(a))];drapedPoly(P,off,1.5,uvS,b,Math.atan2(WU[1],WU[0]))}
   const me=new THREE.Mesh(geoFrom(b.p,b.u),mat);me.receiveShadow=true;scene.add(me)};
 const Y=tm(herring,2),Gm=tm(grey,3),XE=25.2;
 lay(-4.6,XE,0,front,.13,Y,5);
 lay(-6.8,0,-14,0,.125,Gm,2.4);lay(-4.6,.4,0,3.2,.14,Gm,2.4);
 lay(-48.8,-4.6,-1.75,.6,.13,Gm,2.4);lay(-27,-23,.6,front,.13,Y,5);
 lay(-8.8,-4.6,8.3,11.8,.135,Gm,2.4);
 // бордюр по краю плитки у газона
 ribbon([W(-4.62,-.6),W(-4.62,-front(-4.62))],.16,.19,curbB,1);ribbon([W(-23,-.62),W(-4.6,-.62)],.14,.19,curbB,1);
 for(const[a,b]of[[[-4.6,0],[XE,0]]]){const P=[];for(let x=a[0];x<b[0];x+=3)P.push(W(x,-front(x)));P.push(W(b[0],-front(b[0])));foot.push([W(a[0],0),W(b[0],0),...P.reverse()])}
 foot.push([W(-48.8,-1.7),W(0,-1.7),W(0,.6),W(-48.8,.6)],[W(-6.8,-.5),W(0,-.5),W(0,14.5),W(-6.8,14.5)],[W(-8.8,8.3),W(-4.6,8.3),W(-4.6,11.8),W(-8.8,11.8)]);
 {const p=W(20.8,-1.8);(globalThis.floraSpots??=[]).push(['spruce',+p[0].toFixed(1),+p[1].toFixed(1),10])}
}
