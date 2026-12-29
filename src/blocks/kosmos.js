// «Космос», Ленина, 72
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex,noise} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asphaltTex} from '../roads/asphalt.js';
import {grassTex} from '../core/surfaces.js';
import {ribbon} from '../roads/roads.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M} from '../landmarks/common.js';

/* ================= «Космос» (Ленина, 72): бывший кинотеатр, ныне торговый центр; площадь перед ним и соседний дом (Ленина, 70) ================= */
// контуры — OSM (way 298532047 и 151912956, DB 103 и 60); стеклянный фасад, крыльцо, баннеры — по кадрам с дрона (youtu.be/5MDyAe4v3a8);
 
{const ksmG=new Map();
 // всё одного материала складывается в одну геометрию
 const ksmAdd=(geo,m,mx)=>{const g=geo.index?geo.toNonIndexed():geo;if(mx)g.applyMatrix4(mx);let a=ksmG.get(m);if(!a)ksmG.set(m,a={p:[],n:[],u:[]});for(const[k,s]of[['p','position'],['n','normal'],['u','uv']]){const v=g.attributes[s].array;for(let i=0;i<v.length;i++)a[k].push(v[i])}};
 // локальная система: начало (ox,oz) на уровне base, поворот ry
 const ksmFrame=(ox,oz,base,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),F=new THREE.Matrix4().makeRotationY(ry).setPosition(ox,base,oz);
  const at=(x,z)=>[ox+x*c+z*s,oz-x*s+z*c];
  const put=(geo,m,x=0,y=0,z=0,r=0)=>ksmAdd(geo,m,new THREE.Matrix4().makeRotationY(r).setPosition(x,y,z).premultiply(F));
  const box=(w,h,d,m,x,y,z,r=0)=>put(new THREE.BoxGeometry(w,h,d),m,x,y,z,r);
  // стены по ломаной [[x,z],…] (обход слева направо по фасаду), uv — в долях du×dv метров
  const wall=(P,y0,y1,m,du=1,dv=1,v0=0)=>{const p=[],n=[],u=[];let s=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-3)continue;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,u0=s/du,u1=(s+L)/du,w0=v0/dv,w1=(v0+y1-y0)/dv;
    p.push(a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y0,a[1],b[0],y1,b[1],a[0],y1,a[1]);for(let k=0;k<6;k++)n.push(nx,0,nz);u.push(u0,w0,u1,w0,u1,w1,u0,w0,u1,w1,u0,w1);s+=L}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));put(g,m)};
  const lid=(P,y,m)=>{const g=new THREE.ShapeGeometry(new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))));g.rotateX(-Math.PI/2);put(g,m,0,y,0)};
  return{at,put,box,wall,lid}};
 const ksmLit=(draw,w,h,k,o)=>{const m=GM('#ffffff','#ffffff',k);Object.assign(m,o||{});m.map=canvasTex((g,W,H)=>draw(g,W,H,false),w,h);m.emissiveMap=canvasTex((g,W,H)=>draw(g,W,H,true),w,h);return m};
 let ksmS=5;const ksmR=()=>(ksmS=(ksmS*48271)%2147483647)/2147483647;
 // остекление: лист 8 модулей × 4 этажа, снизу этажа — стекло, сверху — светлый пояс
 // По кадру 2013 wm-3701210: светло-бирюзовые стеклянные панели,
 // вертикальные светлые жалюзи, серебристые тонкие переплёты; отражения условные.
 const glassM=ksmLit((g,W,H,lit)=>{ksmS=77;const cw=W/8,fh=H/4;g.fillStyle=lit?'#000':'#e5e8e7';g.fillRect(0,0,W,H);
  for(let r=0;r<4;r++)for(let c=0;c<8;c++){const x=c*cw,y=r*fh+fh*.2,h=fh*.8,on=ksmR()<.3,t=ksmR();
   if(lit){if(on){g.fillStyle=t<.6?'#d9b374':'#9fc7c0';g.fillRect(x+4,y+3,cw-8,h-6)}continue}
   const gr=g.createLinearGradient(x,y,x+cw*.18,y+h),upper=r<2;
   const rgb=a=>'rgb('+a.map(v=>Math.round(v)).join(',')+')';
   gr.addColorStop(0,rgb(upper?[148+t*21,185+t*20,191+t*20]:[108+t*20,154+t*25,155+t*22]));
   gr.addColorStop(.3,rgb(upper?[127+t*20,170+t*20,178+t*19]:[79+t*16,119+t*18,119+t*18]));
   gr.addColorStop(1,rgb(upper?[103+t*22,151+t*20,157+t*18]:[52+t*18,85+t*18,76+t*20]));
   g.fillStyle=gr;g.fillRect(x,y,cw,h);
   // Неровности вертикальных жалюзи видны сквозь стекло, не печатаем их как непрозрачный фасад.
   if(upper||t>.6){const start=x+cw*.13,end=x+cw*(.64+t*.31);for(let i=start;i<end;i+=cw/15){
    g.fillStyle='rgba(221,238,231,.19)';g.fillRect(i,y+h*.08,cw/28,h*.87);
    g.fillStyle='rgba(42,78,73,.08)';g.fillRect(i+cw/28,y+h*.08,cw/37,h*.87)}}
   if(!upper){g.save();g.beginPath();g.rect(x,y,cw,h);g.clip();for(let i=0;i<9;i++){const a=x+(i*23%61)/61*cw,b=y+h*(.6+(i*19%37)/100),rad=cw*(.1+(i%4)*.07),p=g.createRadialGradient(a,b,0,a,b,rad);p.addColorStop(0,'rgba(63,96,67,.22)');p.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=p;g.fillRect(a-rad,b-rad,2*rad,2*rad)}g.restore()}
   // Светлые переплёты с тонкой тенью; горизонтальный шов вверху каждого стеклопакета.
   g.fillStyle='rgba(39,60,63,.35)';g.fillRect(x+3,y,1.5,h);g.fillStyle='#d5dddd';g.fillRect(x,y,3,h);
   g.fillStyle='#aab8b8';g.fillRect(x,y+h*.08,cw,1);g.fillStyle='#b8c0c0';g.fillRect(x,r*fh,1,fh*.2);
  }},512,512,.36,{roughness:.23,metalness:.13});
 const bandM=M('#e6e8ea',{roughness:.5,metalness:.1,map:canvasTex((g,w,h)=>{g.fillStyle='#e6e8e8';g.fillRect(0,0,w,h);g.fillStyle='#b1b8bb';g.fillRect(0,0,2,h);g.fillRect(0,0,w,2);g.fillRect(0,h-2,w,2)},128,64)});
 const shopM=ksmLit((g,W,H,lit)=>{ksmS=31;g.fillStyle=lit?'#000':'#aeb4b8';g.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){const x=i*W/4,t=ksmR();g.fillStyle=lit?(t<.8?'#e8cd9a':'#5a4a38'):`rgb(${48+t*30|0},${62+t*30|0},${70+t*30|0})`;g.fillRect(x+5,H*.08,W/4-10,H*.84);
   if(!lit){g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x+14,H*.08,14,H*.84)}g.fillStyle=lit?'#000':'#aeb4b8';g.fillRect(x+W/8-2,H*.08,4,H*.84);g.fillRect(x,H*.3,W/4,4)}},512,256,.2,{roughness:.25,metalness:.3});
 const panelM=M('#ffffff',{roughness:.55,metalness:.25,map:canvasTex((g,w,h)=>{g.fillStyle='#b9c0c7';g.fillRect(0,0,w,h);g.strokeStyle='#8d959d';g.lineWidth=3;for(let i=0;i<=2;i++){g.strokeRect(i*w/2,0,w/2,h/2);g.strokeRect(i*w/2,h/2,w/2,h/2)}},128,256)});
 const trim=M('#c9ced0',{roughness:.5,metalness:.2}),frame=M('#c9ced2',{metalness:.5,roughness:.4}),dark=M('#2f3338',{roughness:.6}),roofM=M('#55585c',{roughness:.95}),
  stone=M('#8e8b86',{roughness:.9}),carpet=M('#2f7a50',{roughness:.95}),pvM=M('#1d2b45',{metalness:.6,roughness:.25});
 // надпись: два отдельных холста — цвет и ночное свечение
 const ksmSign=(w,h,draw,k=1.1,o)=>ksmLit((g,W,H,lit)=>{draw(g,W,H);if(lit){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,0,W,H)}},Math.round(w*128),Math.round(h*128),k,Object.assign({roughness:.95,metalness:0},o));
 const ksmText=(bg,parts)=>(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.textBaseline='middle';g.textAlign='center';for(const[t,c,x,k,font='800',mw=.96]of parts){g.fillStyle=c;g.font=`${font} ${H*k|0}px "Golos Text",sans-serif`;g.fillText(t,W*x,H*.54,W*mw)}};

 /* --- стеклянный корпус --- */
 const O=[-205.2,-242.45],RY=Math.atan2(-.881,.474);// +x — вправо вдоль фасада, +z — к улице Ленина
 const C=ksmFrame(O[0],O[1],0,RY);
 const BX=1.2,SAG=2.4,HC=4,R=(HC*HC+SAG*SAG)/(2*SAG),CZ=SAG-R,TH=Math.asin(HC/R);// полукруглый эркер
 const bay=[];for(let i=0;i<=16;i++){const a=-TH+2*TH*i/16;bay.push([BX+R*Math.sin(a),CZ+R*Math.cos(a)])}
 const front=[[-10.95,0],...bay,[11,0]];
 const side=[[11,0],[11,-5.4],[12.3,-5.4]];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;side.push([12.3+1.8*Math.sin(a),-7.2+1.8*Math.cos(a)])}side.push([13.5,-11.9]);
 const back=[[13.5,-11.9],[9.2,-11.65],[-9.2,-10.5],[-11.9,-10.7],[-10.95,0]];
 const all=[...front,...side.slice(1),...back.slice(1,-1)];
 const ws=all.map(p=>C.at(p[0],p[1])),ys=ws.map(p=>H(p[0],p[1])),base=Math.max(...ys)+.05,low=Math.min(...ys)-.5-base;
 const T=ksmFrame(O[0],O[1],base,RY);const G=4.2,FH=3.4,TOP=G+4*FH;
 T.wall([...front,...side.slice(1),...back.slice(1)],low,.8,stone);
 T.wall(front,.8,G,shopM,4.8,G-.8);
 T.wall(front,G,TOP,glassM,9.6,4*FH);
 T.wall(side.slice(1,3),.8,TOP,panelM,2.4,FH);
  
 T.wall(side.slice(0,2),.8,G,shopM,4.8,G-.8);T.wall(side.slice(0,2),G,TOP,glassM,9.6,4*FH);
 for(const y of[G,G+FH,G+2*FH,G+3*FH])T.box(.16,.5,5.45,trim,11.04,y+.2,-2.7);
 T.box(.3,TOP-.8,.3,trim,11.05,(TOP+.8)/2,-5.4);T.wall(back,.8,TOP,panelM,2.4,FH);
 T.wall(side.slice(2),.8,TOP,panelM,2.4,FH);
 // окна округлой башенки и редкие окна дворовых стен
 for(let f=0;f<5;f++){const y=f?G+(f-1)*FH+1.6:2.3;for(const a of[.35,1.1]){const r=1.83,x=12.3+r*Math.sin(a),z=-7.2+r*Math.cos(a);T.box(1.05,1.9,.08,frame,x,y,z,a);T.put(new THREE.PlaneGeometry(.9,1.75),glassWin(),x+Math.sin(a)*.05,y,z+Math.cos(a)*.05,a)}
  for(const[a,b]of[[back[1],back[2]]]){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,r=Math.atan2(nx,nz);for(let s=2.2;s<L-1.5;s+=3.6){const x=a[0]+dx*s/L+nx*.05,z=a[1]+dz*s/L+nz*.05;T.box(1.6,1.7,.08,frame,x,y,z,r);T.put(new THREE.PlaneGeometry(1.45,1.55),glassWin(),x+nx*.05,y,z+nz*.05,r)}}}
 function glassWin(){return glassWin.m||(glassWin.m=ksmLit((g,W,H,lit)=>{g.fillStyle=lit?'#8a6f48':'#5c8a88';g.fillRect(0,0,W,H);g.fillStyle=lit?'#000':'#e4e8e8';g.fillRect(W/2-2,0,4,H);g.fillRect(0,H*.3,W,4)},64,64,.6,{roughness:.2,metalness:.35}))}
 // светлые пояса между этажами, карниз, стойки на стыках эркера
 const out=(P,d)=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0]-(b[1]-a[1])/L*d,p[1]+(b[0]-a[0])/L*d]});
 const fb=out(front,.12);for(const y of[G,G+FH,G+2*FH,G+3*FH]){T.wall(fb,y-.08,y+.6,bandM,1.2,.68,.76-y%.68);for(let i=0;i<fb.length-1;i++){const a=fb[i],b=fb[i+1],c=front[i],d=front[i+1];for(const yy of[y-.08,y+.6])T.lid([c,a,b,d],yy,trim)}}
 T.wall(fb,TOP-.1,TOP+.7,bandM,1.2,.8,.9-TOP%.8);T.wall(out(side,.12),TOP-.1,TOP+.7,trim);T.wall(out(back,.12),TOP-.1,TOP+.7,trim);
 T.wall([...all,all[0]].reverse(),TOP,TOP+.7,trim);
 for(let i=0;i<all.length;i++){const a=all[i],b=all[(i+1)%all.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);T.box(L+.2,.1,.34,trim,(a[0]+b[0])/2,TOP+.72,(a[1]+b[1])/2,Math.atan2(-(b[1]-a[1]),b[0]-a[0]))}
 for(const[x,z]of[[-10.95,0],[bay[0][0],bay[0][1]],[bay[16][0],bay[16][1]],[11,0]])T.box(.3,TOP-G+.7,.3,trim,x,(G+TOP+.7)/2,z+.06);
 T.lid(all,TOP+.05,roofM);
 // солнечные панели на крыше — рядами, с наклоном на юго-запад
 for(const z of[-1.9,-4.2,-6.5,-8.8])for(let x=-8.6;x<=7.8;x+=2.15){const g=new THREE.BoxGeometry(2,.06,1.6);g.rotateX(.28);T.put(g,pvM,x,TOP+.45,z);T.box(.08,.25,.08,dark,x,TOP+.17,z-.55)}
 T.box(3.4,1.1,2.6,panelM,-9,TOP+.6,-8);

 /* --- нависающий левый объём 3–5 этажей --- */
 const UB=G+FH+.35;
 {const P=[[-12.3,-6],[-12.3,1.05],[-2.8,1.05],[-2.8,0]];
  T.wall(P.slice(0,3),UB,TOP,glassM,9.6,4*FH,UB-G);T.wall([[-10.95,-6],P[0]],UB,TOP+.7,panelM,2.4,FH);
  for(const[y0,y1]of[[UB,UB+.3],[G+2*FH-.08,G+2*FH+.6],[G+3*FH-.08,G+3*FH+.6],[TOP-.1,TOP+.7]])T.wall([[-12.38,-6],[-12.38,1.13],[-2.75,1.13]],y0,y1,bandM,1.2,y1-y0,y1-y0-y0%(y1-y0));
  const Q=[[-12.3,-6],[-12.3,1.05],[-2.8,1.05],[-2.8,-6]];T.lid(Q,TOP+.06,roofM);T.box(9.5,.08,7.05,trim,-7.55,UB,-2.48);
  T.box(.26,TOP-UB+.7,.26,trim,-12.3,(TOP+.7+UB)/2,1.05);T.wall([[-2.8,1.05],[-2.8,0]],UB,TOP+.7,trim)}

 /* --- вывески --- */
 const ksmFlat=(w,h,m,x,y,z=.22,r=0)=>{const s=Math.sin(r),c=Math.cos(r);T.box(w+.08,h+.08,.12,dark,x,y,z,r);T.put(new THREE.PlaneGeometry(w,h),m,x+s*.07,y,z+c*.07,r)};
 const ksmArc=(w,h,m,y,r)=>{const a=w/r;T.put(new THREE.CylinderGeometry(r,r,h,32,1,true,-a/2,a),m,BX,y,CZ)};
 const ksmT=(g,t,x,y,px,c,mw,font='800')=>{g.fillStyle=c;g.font=`${font} ${px|0}px "Golos Text",sans-serif`;g.textBaseline='middle';g.textAlign='center';g.fillText(t,x,y,mw)};
 const ksmPic=(w,h,draw,k=.45,o)=>ksmLit((g,W,H,lit)=>{draw(g,W,H);if(lit){g.fillStyle='rgba(0,0,0,.4)';g.globalCompositeOperation='source-atop';g.fillRect(0,0,W,H)}},Math.round(w*110),Math.round(h*110),k,Object.assign({roughness:.8,metalness:0},o));
 const RED='#c4161f';
 // двухэтажная витрина слева в красной раме: всё на одном холсте, снизу вверх по высоте 0,8…8,0 м
 {const w=8.1,h=7.15,x=-6.88,y0=.82;
  ksmFlat(w,h,ksmPic(w,h,(g,W,H)=>{const m=H/h,Y=v=>H-(v-y0)*m;const band=(a,b,c)=>{g.fillStyle=c;g.fillRect(0,Y(b),W,(b-a)*m)};
    band(y0,8,'#33424c');ksmS=19;for(let i=0;i<9;i++){const cx=i*W/9;
     g.fillStyle='#8e1d22';g.fillRect(cx+8,Y(3.45),W/9-16,(3.45-y0)*m-8);g.fillStyle='rgba(255,255,255,.18)';for(let k=14;k<W/9-14;k+=13)g.fillRect(cx+k,Y(3.45),4,(3.45-y0)*m-8);
     g.fillStyle=`rgb(${70+ksmR()*50|0},${92+ksmR()*40|0},${100+ksmR()*40|0})`;g.fillRect(cx+4,Y(5.75),W/9-8,1.75*m);
     for(let k=0;k<3;k++){g.fillStyle=['#e9e4d6','#4f86b8','#b9c25a','#d7a04a'][ksmR()*4|0];g.fillRect(cx+12+k*26,Y(1.55),20,30)}}
    [...'СКИДКА'].forEach((t,i)=>{const cx=W*(.17+i*.135),cy=Y(5.05-(i%2)*.18);g.fillStyle='#f4f4ef';g.fillRect(cx-19,cy-24,38,48);ksmT(g,t,cx,cy+2,32,'#2d3a42')});
    g.fillStyle=RED;for(let i=0;i<=9;i++)g.fillRect(i*W/9-4,0,8,H);for(const v of[y0+.05,3.45,5.75])g.fillRect(0,Y(v)-6,W,12);
    band(7.15,8,RED);ksmT(g,'ЛУЧШЕЕ СО ВСЕГО МИРА',W/2,Y(7.55),.52*m,'#fff',W*.9);
    band(5.78,7.15,'#fbfaf8');ksmT(g,'МЕБЕЛЬ',W*.3,Y(6.45),1.2*m,RED,W*.55,'italic 800');ksmT(g,'СПАРТА',W*.76,Y(6.4),.7*m,'#b21d28',W*.32,'italic 600');g.fillStyle=RED;g.fillRect(W*.595,Y(7.1),6,1.25*m);
    band(3.45,4.3,'#e8601c');ksmT(g,'КОСМЕТИКА  ТОВАРЫ ДЛЯ ДОМА',W*.37,Y(3.86),.4*m,'#fff',W*.68);ksmT(g,'Санги Стиль',W*.86,Y(3.88),.55*m,'#fff',W*.25,'italic 800');
    ksmT(g,'сегодня',W*.52,Y(2.9),.3*m,'#f2f2ee',W*.1)}),x,y0+h/2,.14);
  for(const dx of[-w/2,w/2])T.box(.14,h,.16,M_red(),x+dx,y0+h/2,.28);for(const dx of[-w*.1667,w*.1667])for(const[a,b]of[[y0,3.45],[4.3,5.75]])T.box(.14,b-a,.16,M_red(),x+dx,(a+b)/2,.28);
  for(const y of[y0,3.45,4.3,7.15,y0+h])T.box(w+.14,.1,.18,M_red(),x,y,.29)}
 function M_red(){return M_red.m||(M_red.m=M(RED,{roughness:.45}))}
 // справа: «Правильный выбор», «Совкомбанк», плакат займов
 ksmFlat(5.75,.8,ksmPic(5.75,.8,(g,W,H)=>{g.fillStyle=RED;g.fillRect(0,0,W,H);ksmT(g,'ПРАВИЛЬНЫЙ ВЫБОР',W/2,H*.53,H*.6,'#fff',W*.94)}),8.1,7.45);
 for(const x of[5.3,10.9])T.box(.14,3.3,.14,M_red(),x,5.55,.2);T.box(5.7,.12,.14,M_red(),8.1,4.35,.2);
 ksmFlat(5.2,.85,ksmPic(5.2,.85,(g,W,H)=>{g.fillStyle='#f4f5f6';g.fillRect(0,0,W,H);g.fillStyle='#1c3f94';g.beginPath();g.arc(H*.75,H/2,H*.3,0,7);g.fill();g.fillStyle='#f4f5f6';g.beginPath();g.arc(H*.85,H/2,H*.13,0,7);g.fill();ksmT(g,'СОВКОМБАНК',W*.57,H*.53,H*.55,'#1c3f94',W*.72)}),8.25,3.85);
 ksmFlat(1.35,2.5,ksmPic(1.35,2.5,(g,W,H)=>{g.fillStyle='#f4f6f8';g.fillRect(0,0,W,H);ksmT(g,'МикроЗайм',W/2,H*.12,W*.2,'#1c5aa8',W*.92);g.fillStyle=RED;g.fillRect(0,H*.24,W,H*.76);[['ДЕНЬГИ',.4],['ЗА',.58],['5 МИНУТ',.76]].forEach(([t,y])=>ksmT(g,t,W/2,H*y,W*.27,'#fff',W*.9))}),6.1,2.1,.2);
 // баннеры эркера
 const BW_=9.4;
 ksmArc(BW_,3.1,ksmPic(BW_,3.1,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#e8e2d6');gr.addColorStop(.55,'#cfd2bd');gr.addColorStop(1,'#4f7550');g.fillStyle=gr;g.fillRect(0,0,W,H);
   ksmT(g,'С Т У Д И Я',W*.29,H*.19,H*.14,'#4a3f38',W*.3,'500');ksmT(g,'К Р А С О Т Ы',W*.75,H*.19,H*.14,'#4a3f38',W*.3,'500');
   g.fillStyle='#5d9a2c';g.beginPath();g.arc(W*.51,H*.22,H*.13,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(W*.495,H*.18,H*.04,0,7);g.fill();g.fillStyle='#4a3a22';g.fillRect(W*.508,H*.04,5,H*.07);
   ksmT(g,'Т В О Й',W*.4,H*.64,H*.3,'#8e1c24',W*.55,'600 ');
   g.fillStyle='#27352a';g.beginPath();g.ellipse(W*.8,H*.55,H*.09,H*.15,0,0,7);g.fill();g.fillRect(W*.792,H*.62,W*.016,H*.38)}),9.33,R+.2);
 ksmArc(BW_,.62,ksmPic(BW_,.62,(g,W,H)=>{g.fillStyle='#d8626c';g.fillRect(0,0,W,H);ksmT(g,'МЫ ОТКРЫЛИСЬ',W*.52,H*.55,H*.78,'#fff',W*.6)}),7.45,R+.23);
 ksmArc(BW_,2.04,ksmPic(BW_,2.04,(g,W,H)=>{g.fillStyle='#bd121c';g.fillRect(0,0,W,H);g.strokeStyle='rgba(255,190,60,.45)';g.lineWidth=5;for(let i=0;i<14;i++){g.beginPath();g.arc(W*(i/13),H*(i%3*.45),H*.3,0,4);g.stroke()}
   ksmT(g,'ОБУВЬ',W*.25,H*.15,H*.27,'#ffd21f',W*.4);ksmT(g,'МУЖСКАЯ · ЖЕНСКАЯ · ДЕТСКАЯ',W*.26,H*.35,H*.11,'#fff',W*.46);
   [['#6b3a20',.1,.72],['#2a2a30',.19,.66],['#8a5a2c',.28,.74],['#c9a37a',.37,.7],['#40302a',.44,.78]].forEach(([c,x,y])=>{g.fillStyle=c;g.beginPath();g.ellipse(W*x,H*y,W*.045,H*.13,-.3,0,7);g.fill();g.fillRect(W*x-4,H*(y-.24),W*.022,H*.2)});
   ksmT(g,'С',W*.56,H*.52,H*.85,'#fff',W*.1,'italic 800');g.fillStyle='#ffd21f';g.beginPath();g.arc(W*.575,H*.17,H*.09,0,7);g.fill();
   ksmT(g,'емейный',W*.73,H*.34,H*.3,'#ffd21f',W*.28,'italic 800');g.fillStyle='#ffd21f';g.fillRect(W*.65,H*.57,W*.21,H*.31);ksmT(g,'Стиль',W*.755,H*.73,H*.3,'#bd121c',W*.19,'italic 800')}),6.12,R+.2);
 ksmArc(BW_,.55,ksmPic(BW_,.55,(g,W,H)=>{g.fillStyle='#f7f6f2';g.fillRect(0,0,W,H);ksmT(g,'НИЗКИЕ ЦЕНЫ КРУГЛЫЙ ГОД',W/2,H*.55,H*.82,'#14141a',W*.92)}),4.82,R+.23);
 ksmArc(BW_,1.2,ksmPic(BW_,1.2,(g,W,H)=>{g.fillStyle=RED;g.fillRect(0,0,W,H);ksmT(g,'Пятёрочка',W*.6,H*.53,H*.72,'#fff',W*.46,'italic 800');g.fillStyle='#fff';g.beginPath();g.arc(W*.27,H*.5,H*.43,0,7);g.fill();ksmT(g,'5',W*.27,H*.55,H*.72,'#d5232c',H);g.fillStyle='#3f9b43';g.beginPath();g.ellipse(W*.295,H*.13,H*.16,H*.08,-.6,0,7);g.fill()}),3.94,R+.27);

 {ksmFlat(4.6,.6,ksmPic(4.6,.6,(g,W,H)=>{g.fillStyle='#1c4fae';g.fillRect(0,0,W,H);g.fillStyle='#ffd21f';for(const x of[.1,.9]){g.beginPath();g.arc(W*x,H/2,H*.3,0,7);g.fill()}g.fillStyle='#fff';g.fillRect(W*.22,H*.38,W*.56,H*.24)}),11.14,3,-2.7,Math.PI/2)}
 /* --- крыльцо из серого камня, пандус, двери --- */
 const granM=M('#ffffff',{roughness:.85,map:canvasTex((g,w,h)=>{ksmS=41;g.fillStyle='#98948e';g.fillRect(0,0,w,h);for(let i=0;i<1600;i++){const v=ksmR()*110+80|0;g.fillStyle=`rgb(${v},${v-3},${v-8})`;g.fillRect(ksmR()*w,ksmR()*h,3,3)}},128,128)});
 const SZ=SAG-.6,stepM=M('#ffffff',{roughness:.9,map:canvasTex((c,w,h)=>{let q=321;const r=()=>((q=q*48271%2147483647)/2147483647);c.fillStyle='#b2aaa0';c.fillRect(0,0,w,h);for(let i=0;i<3800;i++){c.fillStyle=r()<.5?'rgba(69,59,48,.09)':'rgba(241,235,220,.12)';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}},128,128)});
 for(let i=0;i<5;i++){const r=2.9+(4-i)*.4,h=.16*(i+1),g=new THREE.CylinderGeometry(r,r,h-low,48,1,false,-Math.PI/2,Math.PI);g.scale(1.3,1,.8);const uv=g.attributes.uv,pos=g.attributes.position,n=g.attributes.normal;for(let j=0;j<uv.count;j++){if(Math.abs(n.getY(j))>.5)uv.setXY(j,pos.getX(j)/1.5,pos.getZ(j)/1.5);else uv.setXY(j,uv.getX(j)*Math.PI*r/1.5,pos.getY(j)/1.5)}T.put(g,stepM,BX,(h+low)/2,SZ)}
 {const g=new THREE.BoxGeometry(4.4,.14,1.25),a=Math.atan2(.74,4.4);g.rotateZ(a);T.put(g,granM,-5.25,.37,.95);T.box(.3,.8-low,1.25,granM,-2.95,(.8+low)/2,.95)}
 const doorM=ksmLit((g,W,H,lit)=>{g.fillStyle=lit?'#ffe6b8':'#27343c';g.fillRect(0,0,W,H);g.fillStyle=lit?'#000':'#dfe3e5';for(const x of[0,W*.25,W*.5,W*.75,W-6])g.fillRect(x,0,6,H);g.fillRect(0,0,W,8);g.fillRect(0,H*.22,W,6)},256,192,.3,{roughness:.2,metalness:.3});
 T.box(3.6,2.55,.3,frame,BX,2.05,SAG-.02);T.put(new THREE.PlaneGeometry(3.4,2.45),doorM,BX,2.02,SAG+.15);
 ksmFlat(1.15,2.3,ksmPic(1.15,2.3,(g,W,H)=>{g.fillStyle='#2c4a34';g.fillRect(0,0,W,H);ksmT(g,'ЛЮБИМЫЙ',W/2,H*.1,W*.17,'#e8e6da',W*.9);ksmT(g,'ЧАЙ',W/2,H*.23,W*.33,'#fff',W*.9);['АРАБСКИЕ','МАСЛА','И ПАРФЮМ'].forEach((t,i)=>ksmT(g,t,W/2,H*(.5+i*.11),W*.15,'#e4d9a8',W*.9))}),BX-2.55,2.05,SAG+.05,-.5);
 // цоколь из рваного камня по фасаду и левой стене
 const rubM=M('#ffffff',{roughness:.95,map:canvasTex((g,w,h)=>{ksmS=53;g.fillStyle='#6e6a63';g.fillRect(0,0,w,h);for(let r=0;r<4;r++){let x=-ksmR()*20;while(x<w){const ww=22+ksmR()*34,v=135+ksmR()*65|0;g.fillStyle=`rgb(${v},${v-6},${v-18})`;g.beginPath();g.moveTo(x+2,r*32+3+ksmR()*5);g.lineTo(x+ww-3,r*32+2+ksmR()*5);g.lineTo(x+ww-2-ksmR()*4,r*32+29);g.lineTo(x+3+ksmR()*4,r*32+30);g.fill();x+=ww}}},256,128)});
 T.wall([[-11.95,-10.75],[-11.0,.06],[-2.8,.06]],low,.82,rubM,2.4,1.2);T.wall([[5.2,.06],[11.05,.06],[11.05,-5.4]],low,.82,rubM,2.4,1.2);

 /* --- левая стена: тёмные витражи, «Окна Двери», спуск в подвал, забор с каменными столбами --- */
 {const a=back[3],z=back[4],dx=z[0]-a[0],dz=z[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,r=Math.atan2(nx,nz);const at=(t,o)=>[a[0]+dx*t+nx*o,a[1]+dz*t+nz*o];
  T.wall([at(0,.06),at(1,.06)],.82,UB,glassM,9.6,4*FH,.4);
  const s1=at(.74,.16),s2=at(.74,.18);
  ksmFlat(2.7,1.5,ksmPic(2.7,1.5,(g,W,H)=>{g.fillStyle='#f4f6f2';g.fillRect(0,0,W,H);ksmT(g,'ОКНА',W/2,H*.27,H*.42,'#1e8c3a',W*.9);ksmT(g,'ДВЕРИ',W/2,H*.72,H*.42,'#1e8c3a',W*.9)}),s1[0],4,s1[1],r);
  ksmFlat(2.7,1.25,ksmPic(2.7,1.25,(g,W,H)=>{g.fillStyle='#fbfbf8';g.fillRect(0,0,W,H);g.fillStyle='#8ab62e';g.beginPath();g.arc(W*.14,H*.35,H*.2,0,7);g.fill();ksmT(g,'НАТЯЖНЫЕ',W*.6,H*.22,H*.24,'#3a3a3a',W*.68);ksmT(g,'ПОТОЛКИ',W*.6,H*.5,H*.24,'#3a3a3a',W*.68);ksmT(g,'ЖИДКИЕ ОБОИ, ЛЮСТРЫ',W/2,H*.82,H*.17,'#4a6b2a',W*.95)}),s2[0],2.55,s2[1],r);
  const c=at(.45,.75);const v=new THREE.CylinderGeometry(1.05,1.05,1.5,16,1,false,-Math.PI/2,Math.PI);v.rotateX(-Math.PI/2);T.put(v,dark,c[0],1.25,c[1],r);T.box(2.1,1.3,1.5,dark,c[0],.6,c[1],r);T.box(1.4,1.7,.06,frame,c[0]+nx*.77,.85,c[1]+nz*.77,r)}
 {const wood=M('#ffffff',{roughness:.9,map:canvasTex((g,w,h)=>{ksmS=61;for(let x=0;x<w;x+=16){const v=ksmR()*24|0;g.fillStyle=`rgb(${74+v},${48+v},${34+v})`;g.fillRect(x,0,15,h);g.fillStyle='#2a1a10';g.fillRect(x+15,0,1,h)}},128,128)});
  const Z=-2.2;for(let i=0;i<=4;i++){const x=-25+i*3.1,h=H(...C.at(x,Z))-base;T.box(.55,2.4,.55,rubM,x,h+1.15,Z);T.box(.68,.14,.68,granM,x,h+2.4,Z);
   if(i<4){const hh=H(...C.at(x+1.55,Z))-base;T.box(2.6,1.85,.08,wood,x+1.55,hh+1.05,Z);T.box(2.6,.35,.3,granM,x+1.55,hh+.12,Z)}}
  foot.push([[-25.4,Z-.4],[-12.2,Z-.4],[-12.2,Z+.4],[-25.4,Z+.4]].map(p=>C.at(p[0],p[1])))}

  
 {const th=M('#2f5a2e',{roughness:1,flatShading:true});for(let i=0;i<6;i++){const x=17+i*1.8,z=4.4,h=H(...C.at(x,z))-base;T.put(new THREE.ConeGeometry(.5,2.3,9),th,x,h+1.25,z)}}
 /* --- флагштоки справа --- */
 const flag=(c)=>M('#ffffff',{side:THREE.DoubleSide,roughness:.8,map:canvasTex((g,w,h)=>c.forEach((k,i)=>{g.fillStyle=k;g.fillRect(0,i*h/c.length,w,h/c.length+1)}),32,48,true,false)});
 [['#8d2d8f','#1f4fa8','#3b8a3e'],['#fff','#1f4fa8','#d52b1e'],['#d8b23a','#1f4fa8','#d8b23a']].forEach((c,i)=>{const x=31+i*1.9,z=3.7,h=H(...C.at(x,z))-base,len=i===1?9.6:8.4;T.put(new THREE.CylinderGeometry(.045,.08,len,8),frame,x,h+len/2,z);T.put(new THREE.PlaneGeometry(.75,1.3),flag(c),x+.42,h+len-.75,z,-.35)});

 /* --- соседний двухэтажный дом с мансардой (Ленина, 70) --- */
 {const O2=[-179.2,-220.7],RY2=Math.atan2(-.854,.519),W=20.6,D=12;const F=ksmFrame(O2[0],O2[1],0,RY2);
  const cs=[[0,0],[W,0],[W,-D],[0,-D]].map(p=>F.at(p[0],p[1])),yy=cs.map(p=>H(p[0],p[1])),y0=Math.max(...yy)+.05,l=Math.min(...yy)-.5-y0;
  const S=ksmFrame(O2[0],O2[1],y0,RY2),E=6.5;
  const cream=M('#e8dcb4',{roughness:.85}),white=M('#f4f2ea',{roughness:.6}),brown=M('#ffffff',{roughness:.45,metalness:.3,side:THREE.DoubleSide,map:canvasTex((g,w,h)=>{g.fillStyle='#3d2b28';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y,w,4);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,y+4,w,3)}for(let x=0;x<w;x+=16){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,0,2,h)}},128,128)});
  const winN=ksmLit((g,w,h,lit)=>{g.fillStyle=lit?'#c9a46a':'#4a5a66';g.fillRect(0,0,w,h);g.fillStyle=lit?'#000':'#f4f2ea';g.fillRect(w/2-2,0,4,h);g.fillRect(0,h*.3,w,4)},64,96,.36,{roughness:.2,metalness:.3});
  const ring=[[0,-D],[0,0],[W,0],[W,-D],[0,-D]];S.wall(ring,l,.6,granM,2,2);S.wall(ring,.6,E,cream,1,1);
  const win=(x,y,z,r,w=1.05,h=1.55)=>{const s=Math.sin(r),c=Math.cos(r);S.box(w+.18,h+.18,.08,white,x,y,z,r);S.put(new THREE.PlaneGeometry(w,h),winN,x+s*.05,y,z+c*.05,r);S.box(w+.3,.1,.16,white,x+s*.04,y-h/2-.12,z+c*.04,r)};
  for(let i=0;i<9;i++)win(1.3+i*2.25,4.75,.02,0);
  for(const x of[1.3,3.55,5.8,8.05,17.05,19.3])win(x,1.95,.02,0);
  for(const z of[-2.4,-6,-9.6])for(const y of[1.95,4.75]){win(-.02,y,z,-Math.PI/2);win(W+.02,y,z,Math.PI/2)}
  for(let i=0;i<8;i++){win(1.6+i*2.5,4.75,-D-.02,Math.PI);win(1.6+i*2.5,1.95,-D-.02,Math.PI)}
  // мансарда: крутые скаты и пологая вальма сверху
  const loop=(d,y)=>[[-d,y,d],[W+d,y,d],[W+d,y,-D-d],[-d,y,-D-d]];const A=loop(.5,E),B=loop(-.85,E+2.5),Cc=[[3.5,E+3.35,-D/2],[W-3.5,E+3.35,-D/2]];
  const quad=(v)=>{const g=new THREE.BufferGeometry(),p=[],u=[];for(const i of v.length===4?[0,1,2,0,2,3]:[0,1,2]){const q=v[i];p.push(...q);u.push((Math.abs(v[1][0]-v[0][0])>Math.abs(v[1][2]-v[0][2])?q[0]:q[2])/1.6,(q[1]*1.4)/1.6)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();S.put(g,brown)};
  for(let i=0;i<4;i++)quad([A[i],A[(i+1)%4],B[(i+1)%4],B[i]]);quad([B[0],B[1],Cc[1],Cc[0]]);quad([B[1],B[2],Cc[1]]);quad([B[2],B[3],Cc[0],Cc[1]]);quad([B[3],B[0],Cc[0]]);
  S.wall([...ring].map(([x,z])=>[x<1?-.5:W+.5,z<-1?-D-.5:.5]),E-.18,E+.04,white,1,1);
  S.put(new THREE.PlaneGeometry(W+1,D+1).rotateX(Math.PI/2),white,W/2,E-.17,-D/2);
  for(let i=0;i<8;i++){const x=2+i*2.37;S.box(.95,1,1.1,brown,x,E+1.3,-.35);win(x,E+1.28,.22,0,.62,.72);for(const k of[-1,1]){const g=new THREE.BoxGeometry(.72,.08,1.4);g.rotateZ(-k*.6);S.put(g,brown,x+k*.28,E+2,-.33)}}
  // вход: крыльцо, перила, двери, козырёк и синяя вывеска
  for(let i=0;i<4;i++){const h=.15*(i+1);S.box(3.6,h-l,.34,granM,12.4,(h+l)/2,2.45-i*.34)}S.box(3.6,.6-l,1.25,granM,12.4,(.6+l)/2,.62);
  for(const k of[-1.75,1.75]){S.box(.06,.9,.06,frame,12.4+k,1.05,1.2);S.box(.06,.9,.06,frame,12.4+k,.55,2.55);const g=new THREE.BoxGeometry(.07,.07,1.45);g.rotateX(.37);S.put(g,frame,12.4+k,1.25,1.88);S.box(.07,.07,1.2,frame,12.4+k,1.52,.6)}
  S.box(1.7,2.3,.1,white,12.4,1.75,.03);S.put(new THREE.PlaneGeometry(1.45,2.1),winN,12.4,1.68,.1);
  S.box(8.6,.55,1.5,cream,13.7,3.25,.75);
  const bs=ksmPic(6.4,.85,(g,w,h)=>{g.fillStyle='#1b2f86';g.fillRect(0,0,w,h);ksmT(g,'ON-LINE',w*.13,h*.53,h*.42,'#fff',w*.22);g.fillStyle='#e9eefc';g.fillRect(w*.27,h*.17,w*.28,h*.66);ksmT(g,'БУКМЕКЕР',w*.41,h*.53,h*.36,'#1b2f86',w*.26);ksmT(g,'СТАВКИ',w*.77,h*.3,h*.36,'#fff',w*.4);ksmT(g,'НА СПОРТ',w*.77,h*.72,h*.36,'#fff',w*.4)},.45);
  S.box(6.5,.95,.08,dark,14.3,3.35,1.52);S.put(new THREE.PlaneGeometry(6.4,.85),bs,14.3,3.35,1.57);
  for(const x of[.25,9.3,W-.25])S.box(.12,E-.3,.12,white,x,(E-.3)/2+.1,.08);
  foot.push(cs,[[10,0],[18.2,0],[18.2,2.8],[10,2.8]].map(p=>F.at(p[0],p[1])))}

 /* --- стоянка перед соседним домом и машины на ней --- */
 {const B=mkB();drapedPoly([[17,-12.4],[53,-13.6],[53,3],[17,3]].map(p=>C.at(p[0],p[1])),.079,3,8,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#5f6164',asphaltTex,1,.92,1));me.receiveShadow=true;scene.add(me);
  const ry=Math.atan2(.881,-.474);for(const x of[34,37,49]){const p=C.at(x,-2.4);(globalThis.carSpots??=[]).push([p[0],p[1],ry])}}

 /* --- старый зал кинотеатра позади: высокие окна, двускатная кровля --- */
 {const A=[-195.45,-247.7],ry=Math.atan2(.527,.85),L=40.3,Wd=18.2;const F=ksmFrame(A[0],A[1],0,ry);
  const cs=[[0,-Wd/2],[0,Wd/2],[L,Wd/2],[L,-Wd/2]].map(p=>F.at(p[0],p[1])),yy=cs.map(p=>H(p[0],p[1])),b=Math.max(...yy)+.05,l=Math.min(...yy)-.5-b;
  const S=ksmFrame(A[0],A[1],b,ry),E=8.2,RH=3.1;
  const oldM=ksmLit((g,W,H,lit)=>{g.fillStyle=lit?'#000':'#e6dcc6';g.fillRect(0,0,W,H);if(!lit){noise(g,W,H,.06,'rgba(0,0,0,0)',1500,2);g.fillStyle='#cdc2a8';g.fillRect(0,H*.47,W,7)}
   for(const[y,h,on]of[[.09,.3,0],[.57,.28,1]]){g.fillStyle=lit?(on?'#c9a46a':'#000'):'#f6f2e8';g.fillRect(W*.29,H*y,W*.42,H*h);if(!lit){g.fillStyle='#4a5560';g.fillRect(W*.32,H*y+7,W*.36,H*h-14);g.fillStyle='#f6f2e8';g.fillRect(W/2-2,H*y,4,H*h)}}},128,256,.45,{roughness:.85});
  const ring=[[0,-Wd/2],[0,Wd/2],[L,Wd/2],[L,-Wd/2],[0,-Wd/2]];
  S.wall(ring,l,.5,stone);S.wall(ring,.5,E,oldM,L/12,E-.5);
  const tin=M('#6e2f2a',{roughness:.55,metalness:.3,side:THREE.DoubleSide});const half=Wd/2+.5,sl=Math.hypot(half,RH),ang=Math.atan2(RH,half);
  for(const s of[-1,1]){const g=new THREE.BoxGeometry(L+.6,.14,sl);g.rotateX(s*ang);S.put(g,tin,L/2+.1,E+RH/2,s*half/2)}
  S.box(L+.7,.2,.4,dark,L/2+.1,E+RH+.03,0);
   
  {const t=ksmLit((g,W,H,lit)=>{g.fillStyle=lit?'#000':'#c51a22';g.fillRect(0,0,W,H);g.fillStyle=lit?'#8a8a8a':'#fff';g.font=`800 ${H*.5|0}px "Golos Text",sans-serif`;g.textBaseline='middle';g.textAlign='center';g.fillText('ТИР',W*.3,H*.42);g.strokeStyle=g.fillStyle;g.lineWidth=6;for(const r of[.3,.18,.05]){g.beginPath();g.arc(W*.77,H*.45,H*r,0,7);g.stroke()}g.fillRect(W*.77-3,H*.08,6,H*.74);g.fillRect(W*.77-H*.37,H*.45-3,H*.74,6)},640,320,.3,{roughness:.8,metalness:0});
   S.put(new THREE.PlaneGeometry(6,3),t,4.2,2.3,Wd/2+.08)}
  for(const x of[0,L]){const g=new THREE.BufferGeometry(),r=x?1:-1,a=[x,E,r*-Wd/2*-1],c=[x,E,-r*-Wd/2*-1],t=[x,E+RH-.05,0];const tri3=x?[[x,E,Wd/2],[x,E,-Wd/2],t]:[[x,E,-Wd/2],[x,E,Wd/2],t];
   g.setAttribute('position',new THREE.Float32BufferAttribute(tri3.flat(),3));g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute([.05,.02,.1,.02,.07,.05],2));S.put(g,oldM)}
  // панели на юго-восточном скате
  for(const t of[.3,.52,.74])for(let x=14;x<L-2;x+=2.1){const g=new THREE.BoxGeometry(2,.05,1.55);g.rotateX(ang);S.put(g,pvM,x,E+RH*(1-t)+.16,half*t)}
  foot.push(cs)}
 foot.push(ws,[[8.6,-1],[13.9,-1],[13.9,2.7],[8.6,2.7]].map(p=>C.at(p[0],p[1])),[[BX-4.3,0],[BX+4.3,0],[BX+4.3,7],[BX-4.3,7]].map(p=>C.at(p[0],p[1])));

  
 {const tex=canvasTex((g,w,h)=>{g.fillStyle='#8d8b88';g.fillRect(0,0,w,h);const q=w/8;for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%4===0&&y%2===0?'#b98a86':(x*3+y)%7===0?'#9fb0bd':(x+y)%2?'#cfccc6':'#c6c3bd';g.fillRect(x*q+2,y*q+2,q-4,q-4)}},256,256);
  const P=[[-26,-2.2],[17,-2.2],[17,34],[-26,34]].map(p=>C.at(p[0],p[1]));const B=mkB();drapedPoly(P,.081,3,3.2,B,.5);const me=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#d9d5cd',tex,1,.9,.6));me.receiveShadow=true;scene.add(me);foot.push(P)}

 /* --- газон с клумбой перед входом; ель посадит flora --- */
 {const P=[[-7,17],[12,17],[14,19],[14,25],[-7,25]].map(p=>C.at(p[0],p[1]));const B=mkB();drapedPoly(P,.13,2,5,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#718a45',grassTex,1,1,.3));me.receiveShadow=true;scene.add(me);
  const k=mkB();ribbon([...P,P[0]],.24,.2,k,2);const ke=new THREE.Mesh(geoFrom(k.p,k.u),roadMat('#d8d5cc',null,1,.8,.4));ke.receiveShadow=true;scene.add(ke);
  const soil=M('#5a3f30',{roughness:1}),leaf=M('#4f7c33',{roughness:1,flatShading:true}),bloom=['#d8303a','#f0c23a','#e8e4ee'].map(c=>M(c,{roughness:.8}));
  const at=(x,z)=>{const p=C.at(x,z);return H(p[0],p[1])-base};const d=new THREE.CircleGeometry(2.1,24);d.rotateX(-Math.PI/2);d.scale(1.4,1,.8);T.put(d,soil,1,at(1,21)+.18,21);
  ksmS=87;for(let i=0;i<70;i++){const a=ksmR()*6.28,r=Math.sqrt(ksmR())*1.9,x=1+Math.cos(a)*r*1.4,z=21+Math.sin(a)*r*.8,y=at(x,z);T.put(new THREE.IcosahedronGeometry(.13,0),leaf,x,y+.25,z);T.put(new THREE.IcosahedronGeometry(.06,0),bloom[i%3],x+.04,y+.37,z)}
  const e=C.at(8,20);(globalThis.floraSpots??=[]).push(['spruce',e[0],e[1],2.6]);
  const bin=M('#2f7a45',{roughness:.6});T.put(new THREE.CylinderGeometry(.28,.22,.75,10),bin,-5.9,at(-5.9,3.3)+.45,3.3)}
 for(const[m,a]of ksmG){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));const me=new THREE.Mesh(g,m);me.castShadow=me.receiveShadow=true;LM.add(me)}
}
