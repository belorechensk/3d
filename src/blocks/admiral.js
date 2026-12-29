// «Адмирал» и карман перед ним
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom,mkB} from '../core/draping.js';
import {asfCurbM} from '../roads/asphalt.js';
import {tileTex} from '../core/surfaces.js';
import {paverTex} from '../roads/street-plan.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,glowM,pave} from '../landmarks/common.js';

/* ================= adm: «Адмирал» (Ленина, 111/1) и карман перед ним ================= */
 
{const Rd=(s,d)=>[10.9+.5625*s-.8268*d,164.3+.8268*s+.5625*d];// s вдоль Ленина на ЮВ, d от оси к зданию
 const O=Rd(36.15,13.35),TH=Math.atan2(.8268,-.5625);// локальные: X вправо вдоль фасада (на СЗ), Z к дороге
 const W=(X,Z)=>[O[0]-.5625*X+.8268*Z,O[1]-.8268*X-.5625*Z];
 const PY=.5;// верх площадки над рельефом
 const base=Math.max(H(...W(0,0)),H(...W(6,0)),H(...W(-6,0)))+PY;
 const g=new THREE.Group();g.position.set(O[0],base,O[1]);g.rotation.y=TH;
 const panel=(col,joint)=>canvasTex((q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.07)';q.fillRect(0,0,w,h/4);q.fillStyle=joint;q.fillRect(0,0,w,3);q.fillRect(0,h/2,w,3);q.fillRect(0,0,3,h/2);q.fillRect(w/2,h/2,3,h/2)},256,256,true,true);
 const clad=(col,j,o={})=>{const t=panel(col,j);t.repeat.set(1/1.3,1/1.3);return M('#ffffff',Object.assign({map:t,roughness:.45,metalness:.2},o))};
 const wall=clad('#cdd1d5','#8f949a'),band=clad('#e2e4e7','#a2a6ab'),dado=clad('#a2a7ad','#73787e');
 const frame=M('#f2f3f1',{roughness:.45}),steel=M('#d7dade',{roughness:.25,metalness:.7}),dark=M('#3a4046',{roughness:.5,metalness:.4}),coping=M('#848a91',{roughness:.4,metalness:.5}),
  conc=M('#bdb9b0',{roughness:.9}),rock=M('#8f8a80',{roughness:.95}),roofM=M('#7d858d',{roughness:.85}),green=GM('#1f9e4a','#35e070',1),lamp=GM('#f4f2ea','#ffe6bc',1.6);
 const pane=(col,em,k)=>{const m=GM(col,em,k);m.roughness=.08;m.metalness=.75;return m};
 const glA=pane('#5d7182','#ffd9a2',.22),glB=pane('#4c5e6e','#ffd9a2',.1),glS=pane('#6f8791','#e4f2ff',.35);
 // всё мелкое — инстансами: по одному мешу на материал
 const boxes=new Map(),rods=new Map(),o=new THREE.Object3D(),V=(a)=>new THREE.Vector3(...a);
 const push=(map,m)=>{o.updateMatrix();if(!map.has(m))map.set(m,[]);map.get(m).push(o.matrix.clone())};
 const bx=(w,h,d,m,x,y,z,ry=0,rx=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,h,d);push(boxes,m)};
 const rod=(a,b,r,m=steel)=>{const d=V(b).sub(V(a)),L=d.length();o.position.copy(V(a).addScaledVector(d,.5));o.quaternion.setFromUnitVectors(V([0,1,0]),d.normalize());o.scale.set(r,L,r);push(rods,m)};
 const mesh=(geo,m,x=0,y=0,z=0,ry=0)=>{const b=new THREE.Mesh(geo,m);b.position.set(x,y,z);b.rotation.y=ry;g.add(b);return b};
 const prism=(P,y0,y1,m)=>{const geo=new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),{depth:y1-y0,bevelEnabled:false});geo.rotateX(-Math.PI/2);return mesh(geo,m,0,y0,0)};
 // отрезок стены слева направо: середина, длина, поворот наружной нормали; at(u,o) — u вдоль, o наружу
 const seg=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),r=Math.atan2(-dz,dx),nx=Math.sin(r),nz=Math.cos(r),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  return{L,r,at:(u,q=0)=>[mx+Math.cos(r)*u+nx*q,mz-Math.sin(r)*u+nz*q]}};
 const on=(e,w,h,d,m,u,y,q)=>{const[x,z]=e.at(u,q);bx(w,h,d,m,x,y,z,e.r)};
 // окно: стекло, белый переплёт, импосты и фрамуга, отлив
 const win=(a,b,y0,y1,cols,gl=glA,inset=.04)=>{const e=seg(a,b),w=e.L-inset*2,h=y1-y0,ym=(y0+y1)/2;const[x,z]=e.at(0,.025);mesh(new THREE.PlaneGeometry(w,h),gl,x,ym,z,e.r);
  for(let i=0;i<=cols;i++)on(e,i&&i<cols?.055:.09,h,.09,frame,-w/2+w*i/cols,ym,.05);
  for(const y of[y0,y1-h*.27,y1])on(e,w+.08,y===y1-h*.27?.055:.09,.09,frame,0,y,.052);on(e,w+.14,.06,.18,coping,0,y0-.07,.08)};
 const plane=(tex,w,h,x,y,z,ry,k,extra={})=>{const m=M('#ffffff',Object.assign({map:tex(),roughness:.5},extra));if(k){m.emissive=new THREE.Color(0xffffff);m.emissiveMap=tex();m.emissiveIntensity=0;m.userData.k=k;glowM.push(m)}return mesh(new THREE.PlaneGeometry(w,h),m,x,y,z,ry)};
 const txt=(s,cw,ch,fg,bg,font,stroke)=>()=>canvasTex(q=>{if(bg){q.fillStyle=bg;q.fillRect(0,0,cw,ch)}else q.clearRect(0,0,cw,ch);q.font=font;q.textAlign='center';q.textBaseline='middle';if(stroke){q.lineJoin='round';q.lineWidth=ch*.09;q.strokeStyle=stroke;q.strokeText(s,cw/2+3,ch*.54+4,cw*.95)}q.fillStyle=fg;q.fillText(s,cw/2,ch*.54,cw*.95)},cw,ch,true,false);
 const FONT=px=>`800 ${px}px "Roboto Condensed","Arial Narrow","Golos Text",sans-serif`;

 /* --- объём: передний блок с двумя гранёными эркерами и заднее крыло --- */
 const LB=[[-6.2,-.9],[-6.05,.15],[-5.15,.7],[-4.1,.75],[-3.45,.1]],RB=[[.45,0],[1.05,.6],[2.65,.85],[3.5,.6],[3.95,0]];
 const front=[...LB,...RB,[5.95,0]];const body=[...front,[5.95,-7.45],[-5.95,-7.45]];
 const wing=[[-2,-7.45],[5.95,-7.45],[5.95,-20.2],[-2,-20.2]];
 const out=(k)=>[...front.map(p=>[p[0],p[1]+k]),[5.95+k,-.3],[-6.2-k,-1.3]];
 prism(body,-PY-.2,7.5,wall);prism(body.map(p=>[p[0]*.995,p[1]*.995-.03]),7.5,7.54,roofM);
 prism(wing,-PY-.2,6.9,wall);prism(wing,6.9,6.93,roofM);
 prism(out(.045),-.25,.42,rock);prism(out(.035),.42,1.15,dado);prism(out(.07),3.55,4.55,band);prism(out(.1),4.55,4.66,coping);prism(out(.08),6.95,7.12,band);
 // парапет по контуру, над эркерами выше
 const par=(P,y0,y1,skip=()=>false)=>P.forEach((a,i)=>{const b=P[(i+1)%P.length];if(skip(a,b))return;const e=seg(a,b),h=y1(a,b)-y0;on(e,e.L+.04,h,.22,wall,0,y0+h/2,-.08);on(e,e.L+.14,.09,.34,coping,0,y0+h+.04,-.07)});
 const isBay=(a,b)=>[LB,RB].some(B=>B.includes(a)&&B.includes(b));
 par(body,7.5,(a,b)=>isBay(a,b)?8.3:8.0);par(wing,6.9,()=>7.35,(a,b)=>a[1]===-7.45&&b[1]===-7.45);
 // вентшахты на кровле
 for(const[x,z,y]of[[2.6,-4.5,7.5],[-3.8,-5.2,7.5],[1.5,-14,6.9]]){bx(1.1,.7,.9,dado,x,y+.35,z);bx(1.25,.08,1.05,coping,x,y+.74,z)}

 /* --- остекление фасада --- */
 [LB,RB].forEach((B,n)=>{for(let i=0;i<4;i++){const L=seg(B[i],B[i+1]).L,cols=L>1.4?2:1;win(B[i],B[i+1],4.82,6.82,cols,(i+n)%3?glA:glB,.07);if(n||i)win(B[i],B[i+1],1.25,3.42,cols,(i+n)%2?glA:glS,.07)}});
 win([-3.4,0],[.35,0],4.82,6.82,5,glB);win([4.3,0],[5.65,0],5,6.6,2,glA);win([-3.4,0],[-2.45,0],1.2,3.4,1,glS);
 // вход в аптеку: двустворчатая дверь с фрамугой
 {win([-2.35,0],[-.4,0],.62,3.35,2,glS);const e=seg([-2.35,0],[-.4,0]);for(const u of[-.14,.14])on(e,.05,.62,.07,steel,u,1.65,.12);
  plane(()=>canvasTex((q,w,h)=>{q.fillStyle='#1c8f80';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.fillRect(14,18,36,8);q.fillRect(28,4,8,36);for(let y=50;y<88;y+=10)q.fillRect(9,y,46,3)},64,96,true,false),.42,.62,.04,2.05,.08,0,0)}
 // левая дверь под красной табличкой «аренда»
 {const e=seg(LB[0],LB[1]),[x,z]=e.at(0,.03);mesh(new THREE.PlaneGeometry(.8,2.5),glB,x,1.55,z,e.r);for(const u of[-.42,0,.42])on(e,.07,2.55,.08,frame,u,1.56,.06);on(e,.95,.08,.1,frame,0,2.84,.07);
  const[sx,sz]=e.at(.05,.14);plane(txt('АРЕНДА',320,96,'#ffffff','#b3232c',FONT(68)),1.25,.38,sx,3.15,sz,e.r,.4)}
 // угол с банкоматом: ниша, белый козырёк, аппарат, вывеска на кронштейне
 {bx(1.2,1.9,.1,dark,4.75,1.6,.05);bx(.75,1.35,.22,M('#2b5c8f',{roughness:.4,metalness:.4}),4.75,1.35,.16);bx(.46,.34,.04,glS,4.75,1.7,.28);bx(.4,.06,.14,steel,4.75,1.4,.3);
  for(const s of[-1,1])bx(.09,1.95,.4,frame,4.75+s*.66,1.62,.18);bx(1.45,.34,.62,frame,4.75,2.72,.3,0,.35);
  bx(.08,.08,.7,steel,4.35,3.3,.45);bx(.1,.75,.95,frame,4.35,3.3,1.15);
  for(const s of[-1,1])plane(txt('БАНКОМАТ',384,288,'#14447e','#ffffff',FONT(76)),.86,.66,4.35+s*.056,3.3,1.15,s*Math.PI/2,.5)}
 plane(txt('111/1',192,80,'#26365c',null,FONT(62)),.75,.31,2.3,4.05,.95,-.156,0,{transparent:true,alphaTest:.3});

 /* --- барабан с буквами «АДМИРАЛ» --- */
 {const cx=-1.75,cz=-1.7,R=3.15,arc=(r,a0=1.02)=>{const P=[];for(let i=0;i<=14;i++){const a=-a0+2*a0*i/14;P.push([cx+Math.sin(a)*r,cz+Math.cos(a)*r])}P.push([cx+Math.sin(a0)*r,-1.3],[cx-Math.sin(a0)*r,-1.3]);return P};
  prism(arc(R),7.18,9.3,clad('#c3c7cc','#8d9298'));prism(arc(R+.09),7.04,7.18,coping);prism(arc(R+.1),9.3,9.45,coping);
  for(const a of[-.82,.82])bx(.035,2.1,.02,dark,cx+Math.sin(a)*(R+.005),8.24,cz+Math.cos(a)*(R+.005),a);
  const t=txt('АДМИРАЛ',1024,384,'#f6f7f8',null,FONT(300),'#343b45');
  // два слоя букв дают объём
  for(const[r,col,k]of[[R+.025,'#555c66',0],[R+.075,'#ffffff',.55]]){const m=M(col,{map:t(),transparent:true,alphaTest:.4,roughness:.35,metalness:k?.3:0});if(k){m.emissive=new THREE.Color(0xbfd4ff);m.emissiveMap=t();m.emissiveIntensity=0;m.userData.k=k;glowM.push(m)}
   mesh(new THREE.CylinderGeometry(r,r,1.3,40,1,true,-.55,1.1),m,cx,8.25,cz)}}

 /* --- козырёк «АПТЕКА», крест, фонари-шары, растяжка об аренде --- */
 prism([[-3.9,0],[-3.7,.9],[-3.15,1.5],[-.45,1.5],[.15,.9],[.4,0]],3.55,4.55,clad('#dfe2e5','#a0a5ab'));
 prism([[-3.96,0],[-3.76,.94],[-3.18,1.56],[-.42,1.56],[.21,.94],[.46,0]],4.55,4.63,coping);
 {const t=txt('АПТЕКА',768,240,'#1659a8',null,FONT(220),'#0c2f5c');plane(t,2.6,.82,-1.8,4.06,1.53,0,1.1,{transparent:true,alphaTest:.4})}
 for(const x of[-2.55,-2.2]){rod([x,.6,1.3],[x,3.56,1.3],.045)}
 rod([-3.25,4.6,.9],[-3.25,5.25,1.15],.04,dark);bx(.82,.27,.14,green,-3.25,5.55,1.15);bx(.27,.82,.14,green,-3.25,5.55,1.15);
 for(const[x,h]of[[-2.3,.72],[-1.8,.95],[-1.3,.8]]){rod([x,4.6,.95],[x,4.6+h,1.05],.025);const s=new THREE.SphereGeometry(.15,14,10);mesh(s,lamp,x,4.72+h,1.05)}
 plane(txt('АРЕНДА ОФИСОВ',1024,256,'#ffffff','#b52a35',FONT(140)),2.8,.7,-1.05,5.95,.14,0,.35);
 bx(2.86,.76,.04,frame,-1.05,5.95,.1);

 /* --- крыльцо, ступени, пандус, перила --- */
 const porch=clad('#b9bec3','#868b91');
 prism([[-3.4,0],[.6,0],[.6,1.55],[-3.4,1.55]],-.05,.6,porch);prism([[-3.4,0],[.6,0],[.6,1.55],[-3.4,1.55]],.6,.615,conc);
 for(let k=0;k<3;k++){const h=.6-.15*(k+1);bx(1.8,h+.05,.3,conc,-.75,(h-.05)/2,1.7+.3*k)}
 bx(1.2,1.12,.14,porch,-2.85,.55,1.55);bx(.45,1.12,.14,porch,.4,.55,1.55);bx(.14,1.12,1.45,porch,.6,.55,.82);
 bx(.95,1.75,.5,porch,-2.1,.83,1.72);bx(1.03,.06,.58,coping,-2.1,1.73,1.72);
 for(const x of[-1.6,.15]){rod([x,1.55,1.55],[x,.95,2.55],.03);rod([x,1.55,1.55],[x,1.6,.7],.03);rod([x,.6,1.55],[x,1.55,1.55],.025);rod([x,0,2.55],[x,.95,2.55],.025);rod([x,1.15,1.55],[x,.55,2.55],.02)}
 {const a=Math.atan2(.6,4.2),L=Math.hypot(4.2,.6);bx(L,.12,1,conc,-5.5,.24,1.42,0,0,a);
  for(const z of[.93,1.92]){for(let i=0;i<=4;i++){const x=-7.6+i*1.05,y=i*.15;rod([x,y-.05,z],[x,y+.95,z],.025)}for(const h of[.55,.95])rod([-7.6,h,z],[-3.4,.6+h,z],.03);rod([-7.6,.95,z],[-7.9,.95,z],.03)}
  for(let i=0;i<6;i++){const h=.05+i*.1;bx(.72,h,.05,porch,-7.25+i*.7,h/2,1.95)}}
 // урна у крыльца, блок кондиционера
 rod([1,0,1.55],[1,.62,1.55],.19,M('#2e7d52',{roughness:.6}));rod([1,.62,1.55],[1,1.05,1.55],.03,dark);
 for(const[x,y,z]of[[6.15,6.3,-.9],[6.15,5.4,-12]]){bx(.34,.55,.85,frame,x,y,z);bx(.03,.4,.5,dark,x+.18,y,z-.08)}

 /* --- наружная лестница на второй этаж по СЗ торцу --- */
 {const X0=6.15,X1=7.55,Z0=.55,run=.25,n=24,y0=-PY+.2,rise=(3.9-y0)/n,Z1=Z0-n*run,a=Math.atan2(3.9-y0,n*run),L=Math.hypot(n*run,3.9-y0),xm=(X0+X1)/2;
  const tread=M('#c9ccc8',{roughness:.6,metalness:.3});
  for(let i=0;i<n;i++)bx(X1-X0,.055,.3,tread,xm,y0+rise*(i+1),Z0-run*(i+.5));
  for(const x of[X0,X1]){bx(.07,.26,L,dark,x,(y0+3.9)/2-.05,(Z0+Z1)/2,0,a);
   rod([x,y0+1,Z0],[x,4.9,Z1],.035);rod([x,y0+.55,Z0],[x,4.45,Z1],.018);
   for(let i=0;i<=n;i+=3)rod([x,y0+rise*i,Z0-run*i],[x,y0+rise*i+1,Z0-run*i],.025);
   rod([x,y0+1,Z0],[x,y0+.75,Z0+.35],.035);rod([x,4.9,Z1],[x,4.9,Z1-1.5],.035);for(const z of[Z1-.75,Z1-1.5])rod([x,3.9,z],[x,4.9,z],.025)}
  bx(1.6,.14,1.6,tread,xm-.03,3.84,Z1-.75);for(const z of[Z1-.1,Z1-1.45])rod([X1-.05,-PY,z],[X1-.05,3.8,z],.07,frame);
  // белые дуги и тёмный выгнутый навес над верхним маршем
  const arcM=M('#e9ebec',{roughness:.3,metalness:.6});
  for(const[z,h]of[[Z0-.4,4.6],[Z0-1.8,5.6],[Z0-3.3,6.4]]){const c=new THREE.QuadraticBezierCurve3(V([X1+.05,y0+rise*(Z0-z)/run+.1,z]),V([X1+.1,h+.7,z-.9]),V([5.96,h,z-1.6]));mesh(new THREE.TubeGeometry(c,20,.04,6),arcM)}
  const smoke=M('#3f4a50',{roughness:.15,metalness:.5,transparent:true,opacity:.55,side:THREE.DoubleSide});
  {const pos=[],N=10,P=(i,x,dy)=>{const k=i/N,z=-1.4-k*5.6,yy=4.1+Math.sin(k*1.9)*2.3+dy;return[x,yy,z]};
   for(let i=0;i<N;i++){const A=P(i,5.97,.35),B=P(i+1,5.97,.35),C=P(i+1,X1+.1,0),D=P(i,X1+.1,0);pos.push(...A,...D,...C,...A,...C,...B);rod(D,C,.035,arcM);rod(A,B,.03,arcM)}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();mesh(geo,smoke)}
  // рекламный щит на перилах (рисунок без текста — на снимке он не читается)
  plane(()=>canvasTex((q,w,h)=>{const gr=q.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#bfe3e0');gr.addColorStop(1,'#5aa7ad');q.fillStyle=gr;q.fillRect(0,0,w,h);q.fillStyle='#e8b79a';q.beginPath();q.ellipse(w*.62,h*.64,w*.3,h*.16,-.5,0,7);q.fill();q.beginPath();q.ellipse(w*.4,h*.5,w*.22,h*.09,.5,0,7);q.fill();q.fillStyle='rgba(255,255,255,.85)';q.fillRect(w*.08,h*.08,w*.66,h*.08);q.fillRect(w*.08,h*.2,w*.42,h*.05)},256,192,true,false),1.7,1.2,X1+.09,2.75,-3.6,Math.PI/2,.2);
  // дверь на площадке и полукруглая ступень внизу
  bx(.06,2.15,1,frame,5.98,4.98,Z1-.75);bx(.04,1.95,.8,glB,6.01,4.92,Z1-.75);
  mesh(new THREE.CylinderGeometry(.95,.95,.16,24,1,false,-Math.PI/2,Math.PI),conc,xm,-.12,Z0)}

  
 const run=(a,b,n,y0,y1,w,cols,gl)=>{const e=seg(a,b);for(let i=0;i<n;i++){const u=-e.L/2+(i+.5)*e.L/n;win(e.at(u-w/2),e.at(u+w/2),y0,y1,cols,gl||(i%2?glA:glB),0)}};
 run([5.95,-.4],[5.95,-4.9],2,4.9,6.6,1.3,2);run([5.95,-8],[5.95,-20],4,4.6,6.2,1.5,2);run([5.95,-8],[5.95,-20],4,1.3,2.9,1.5,2);
 run([-5.95,-7.3],[-5.95,-1.2],2,4.9,6.7,1.7,2);run([-5.95,-7.3],[-5.95,-1.2],2,1.35,3.3,1.7,2);
 run([-2,-20.2],[-2,-7.6],4,4.6,6.2,1.4,2);run([-2,-20.2],[-2,-7.6],4,1.3,2.9,1.4,2);run([5.95,-20.2],[-2,-20.2],2,4.6,6.2,1.4,2);
 for(const[a,b]of[[[5.95,-7.45],[5.95,-20.2]],[[-2,-20.2],[-2,-7.45]],[[5.95,-20.2],[-2,-20.2]]]){const e=seg(a,b);on(e,e.L+.1,.5,.1,band,0,3.75,.03);on(e,e.L+.1,.7,.08,dado,0,.4,.03)}

 const unit=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(1,1,1,8);
 for(const[map,geo]of[[boxes,unit],[rods,cyl]])map.forEach((list,m)=>{const im=new THREE.InstancedMesh(geo,m,list.length);list.forEach((mm,i)=>im.setMatrixAt(i,mm));im.computeBoundingSphere();g.add(im)});
 g.traverse(q=>{if(q.isMesh){q.castShadow=!q.material.transparent;q.receiveShadow=true}});LM.add(g);
 foot.push([W(-7.9,-7.45),W(-7.9,2.6),W(7.7,2.6),W(7.7,-7.45)],wing.map(p=>W(...p)));

 /* --- площадка, ступени к карману, стыки с тротуаром --- */
 const walkM2=roadMat('#8b8983',paverTex,1,.9,.6),stepM=roadMat('#aaa69d',tileTex,1,.9,.5),curbM=asfCurbM(2);
 const P3=(s,d,y)=>{const[x,z]=Rd(s,d);return[x,H(x,z)+y,z]};
 const quad=(B,a,b,c,d,uv=1.2)=>{for(const p of[a,b,c,a,c,d]){B.p.push(...p);B.u.push((p[0]*.53+p[2]*.848)/uv,(p[2]*.53-p[0]*.848)/uv+p[1])}};
 const mk=(B,m)=>{m.side=THREE.DoubleSide;const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)};
 {// станции вдоль улицы: [s, ближний край, дальний край, высота]; от уровня тротуара (.22) к площадке (.5) и обратно
  const ST=[[28.3,9.33,14.3,.221],[30.2,9.33,14.3,.221],[34.2,9.9,13.45,PY],[50,9.9,13.45,PY],[52,8.2,12.6,.36],[54,6.55,10.2,.221]],T=mkB(),S=mkB();
  for(let i=0;i<ST.length-1;i++){const[a,a0,a1,ay]=ST[i],[b,b0,b1,by]=ST[i+1],n=Math.ceil((b-a)/1.5);
   for(let k=0;k<n;k++){const at=t=>[a+(b-a)*t,a0+(b0-a0)*t,a1+(b1-a1)*t,ay+(by-ay)*t],p=at(k/n),q=at((k+1)/n);
    quad(T,P3(p[0],p[1],p[3]),P3(q[0],q[1],q[3]),P3(q[0],q[2],q[3]),P3(p[0],p[2],p[3]));
    for(const j of[1,2])quad(S,P3(p[0],p[j],0),P3(q[0],q[j],0),P3(q[0],q[j],q[3]),P3(p[0],p[j],p[3]))}}
  for(const[s,d0,d1,y]of[ST[0],ST[ST.length-1]])quad(S,P3(s,d0,0),P3(s,d1,0),P3(s,d1,y),P3(s,d0,y));
  // три ступени: подступенок и проступь
  for(let k=0;k<3;k++){const d=9+.3*k,y=.09+(PY-.09)*(k+1)/3,yl=.09+(PY-.09)*k/3,n=12;
   for(let i=0;i<n;i++){const s=34.2+15.8*i/n,t=34.2+15.8*(i+1)/n;quad(S,P3(s,d,yl-(k?0:.09)),P3(t,d,yl-(k?0:.09)),P3(t,d,y),P3(s,d,y));quad(S,P3(s,d,y),P3(t,d,y),P3(t,d+.3,y),P3(s,d+.3,y))}
   for(const s of[34.2,50])quad(S,P3(s,d,0),P3(s,d+.3,0),P3(s,d+.3,y),P3(s,d,y))}
  mk(T,walkM2);mk(S,stepM)}
 foot.push([Rd(28.3,4.6),Rd(54,4.6),Rd(54,13.4),Rd(28.3,14.3)]);
 // проход во двор мимо лестницы
 pave([W(5.95,-.6),W(8.4,-.6),W(8.4,-21),W(5.95,-21)],false);
  
 for(const s of[37.4,41.2,47.2]){const[x,z]=Rd(s,6.9);(globalThis.carSpots??=[]).push([x,z,-.03])}
  
 for(const[k,s,d,h]of[['maple',20,5.8,11],['maple',26.5,5.8,11],['spruce',55.5,11,9]]){const[x,z]=Rd(s,d);(globalThis.floraSpots??=[]).push([k,x,z,h])}}
