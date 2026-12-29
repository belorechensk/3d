// Детская поликлиника, Ленина, 121
import {THREE} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,nightHooks} from '../landmarks/common.js';

/* ================= детская поликлиника ЦРБ, ул. Ленина, 121 (вход со стороны ул. Чапаева) ================= */
// первый этаж жилой кирпичной пятиэтажки (дом DB №47, OSM way 142789374, узел «Детская поликлиника» 2927628885).
 
const polTrees=[];
{let sd=4711;const r=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
 const A=[-255.8,1.2],B=[-178.1,-47.9],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=-uz,nz=ux;
 const F=1.5,D=10.2; 
 const O=[A[0]+nx*F,A[1]+nz*F],W=(s,d)=>[O[0]+ux*s+nx*d,O[1]+uz*s+nz*d];// s — вдоль фасада от ЮЗ торца, d — от стены к улице
 const P=[W(0,0),W(L,0),W(L,-D),W(0,-D)];const S0=80;// ось главного входа
 const gy=H(...W(S0,3)),low=Math.min(...P.map(p=>H(p[0],p[1])))-.5-gy,TOP=Math.max(...P.map(p=>H(p[0],p[1])))-gy+15.6,F1=4.2;
 const g=new THREE.Group();
 const add=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 const box=(w,h,d,m,x,y,z,ry=0)=>{const o=add(new THREE.BoxGeometry(w,h,d),m,x,y,z);o.rotation.y=ry;return o};
 const unit=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(.5,.5,1,10);
 const inst=(m,list,geo=unit,par=g)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,m,list.length),o=new THREE.Object3D();list.forEach(([x,y,z,w,h,d,ry=0],i)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(w,h,d);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;par.add(im);return im};
 const tile=(draw,w,h,tw,th,rough=.9)=>{const t=canvasTex(draw,w,h);const m=new THREE.MeshStandardMaterial({map:t,roughness:rough});m.userData.tw=tw;m.userData.th=th;return m};
 // стенка: плоскость с повторяющейся плиткой, (x,z) — середина, ry — поворот нормали
 const skin=(w,y0,y1,x,z,ry,m)=>{const geo=new THREE.PlaneGeometry(w,y1-y0),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/m.userData.tw,uv.getY(i)*(y1-y0)/m.userData.th);const o=add(geo,m,x,(y0+y1)/2,z);o.rotation.y=ry};
 const brick=tile((c,w,h)=>{c.fillStyle='#a99f8a';c.fillRect(0,0,w,h);for(let j=0;j<14;j++)for(let i=-1;i<8;i++){const v=(r()-.5)*22;c.fillStyle=`rgb(${210+v},${196+v},${158+v})`;c.fillRect((i+(j%2)/2)*w/8+1,j*h/14+1,w/8-2,h/14-2)}},512,512,2,1.2);
 const siding=tile((c,w,h)=>{c.fillStyle='#ddd7c6';c.fillRect(0,0,w,h);for(let j=0;j<6;j++){c.fillStyle='#b9b3a2';c.fillRect(0,j*h/6,w,3);c.fillStyle='#e8e3d4';c.fillRect(0,j*h/6+3,w,4)}},128,256,1,1.2,.75);
 const plinth=tile((c,w,h)=>{c.fillStyle='#8d9096';c.fillRect(0,0,w,h);c.fillStyle='#74777d';for(let i=0;i<4;i++)c.fillRect(i*w/4,0,2,h);c.fillRect(0,0,w,3)},256,128,2,1);
 [[L,L/2,0,0,L],[L,L/2,-D,Math.PI,L],[D,0,-D/2,-Math.PI/2,D],[D,L,-D/2,Math.PI/2,D]].forEach(([w,x,z,ry])=>{const ox=Math.sin(ry),oz=Math.cos(ry);
  skin(w,F1,TOP,x,z,ry,brick);skin(w,1,F1,x+ox*.04,z+oz*.04,ry,siding);skin(w,low,1,x+ox*.1,z+oz*.1,ry,plinth)});
 const white=M('#ecebe6',{roughness:.6}),blue=M('#2f5fae',{roughness:.55}),green=M('#3f6e5c',{roughness:.65}),conc=M('#a19d95',{roughness:.95}),dark=M('#3a3f46',{metalness:.4,roughness:.5}),steel=M('#c3c8cd',{metalness:.8,roughness:.28}),roof=M('#55575b',{roughness:.95}),mat=M('#2f6b45',{roughness:1}),stone=M('#cfc8b9',{roughness:.8}),tileM=M('#b9ab94',{roughness:.7});
 const glass=M('#3c4a5a',{roughness:.14,metalness:.55}),lit=GM('#55606a',0xffc277,.2),lit1=GM('#5c6a76',0xdfeaff,.13);
 // крыша: кровля, свес, трубы и будки выходов
 add(new THREE.PlaneGeometry(L,D),roof,L/2,TOP+.02,-D/2).rotation.x=-Math.PI/2;
 box(L+.5,.28,.45,stone,L/2,TOP-.02,.08);box(L+.5,.28,.45,stone,L/2,TOP-.02,-D-.08);box(.45,.28,D+.5,stone,-.08,TOP-.02,-D/2);box(.45,.28,D+.5,stone,L+.08,TOP-.02,-D/2);
 const vents=[],hut=[];for(let s=7;s<L-4;s+=7.6){vents.push([s,TOP+.45,-D/2-1.6,.5,.9,3],[s+1.1,TOP+.35,-D/2+2,.45,.7,2.2])}for(const s of[18,48,76])hut.push([s,TOP+.7,-D/2,2.4,1.4,2.8]);inst(brick,vents);inst(white,hut);
 // окна и балконы
 const fr=[],gl=[],gl1=[],gl2=[],sl=[],ac=[],balB=[],balG=[],balW=[],slab=[],rib=[];
 const glz=()=>{const k=r();return k<.13?gl1:k<.19?gl2:gl};
 // side: [начало x,z, шаг по стене, нормаль]
 const sideS=(s,o)=>[s,o],sideN=(s,o)=>[s,-D-o];
 const win=(f,ry,s,y,w,h,o=.03)=>{const[x,z]=f(s,o+.02),[x1,z1]=f(s,o+.07),[x2,z2]=f(s,o+.1);fr.push([x,y,z,w,h,.08,ry]);const c=Math.cos(ry),sn=-Math.sin(ry);for(const k of[-1,1])glz().push([x1+c*k*(w/4-.015),y,z1+sn*k*(w/4-.015),w/2-.11,h-.15,.03,ry]);sl.push([x2,y-h/2-.06,z2,w+.18,.09,.18,ry])};
 const balcony=(f,ry,s,y,m)=>{const[x,z]=f(s,.45),[xg,zg]=f(s,.86),c=Math.cos(ry),sn=-Math.sin(ry);slab.push([x,y-1.3,z,3,.14,.95,ry]);m.push([x,y-.72,z,2.9,1.05,.9,ry]);
  for(let k=-1.3;k<=1.31;k+=.26){const[px,pz]=f(s+(ry?-k:k),.91);rib.push([px,y-.72,pz,.035,1.03,.03,ry])}
  const[xb,zb]=f(s,.5);glz().push([xg,y+.42,zg,2.82,1.18,.04,ry]);for(const k of[-1.43,-.72,0,.72,1.43])balW.push([xg+c*k,y+.42,zg+sn*k,.07,1.22,.09,ry]);
  for(const k of[-1.43,1.43]){const[xs,zs]=f(s+k,.45);balW.push([xs,y+.42,zs,.07,1.22,.86,ry])}balW.push([xb,y+1.06,zb,3,.1,1,ry])};
 const nB=29,bw=L/nB;
 for(const[f,ry,bals]of[[sideS,0,{3:balW,8:balG,14:balB,19:balW,25:balB}],[sideN,Math.PI,{2:balG,5:balW,9:balB,12:balG,17:balW,21:balB,26:balG}]])
  for(let i=0;i<nB;i++){const s=(i+.5)*bw;for(let fl=0;fl<5;fl++){const y=1+fl*2.8+1.65;if(fl===0){
     if(!ry){if(Math.abs(s-S0)<7.6||Math.abs(s-36)<2.2)continue;win(f,ry,s,2.75,1.65,1.6,.05)}else{if((s-8+7.6)%15.2<2.4||(s-8+7.6)%15.2>12.8||Math.abs(((s-8+7.6)%15.2)-7.6)<1.7)continue;win(f,ry,s,2.75,1.3,1.45,.05)}continue}
    const b=bals[i];if(b){win(f,ry,s,y-.15,2.1,2.1);balcony(f,ry,s,y,b)}else{win(f,ry,s,y,i%4===1?1.15:1.5,1.5);if(r()<.14){const[x,z]=f(s+1.2,.2);ac.push([x,y-.7,z,.78,.52,.3,ry])}}}}
 // балконы из «кремовых» секций вынесены отдельным списком
 for(const x of[0,L])for(const z of[-D*.3,-D*.7])for(let fl=0;fl<5;fl++){const y=fl?1+fl*2.8+1.65:2.75,o=x?1:-1;fr.push([x+o*.07,y,z,.08,1.5,1.3]);glz().push([x+o*.12,y,z,.03,1.34,1.14]);balW.push([x+o*.14,y,z,.03,1.34,.06])}
  
 box(L+.16,.14,.12,blue,L/2,F1,.06);box(L+.16,.14,.12,blue,L/2,F1,-D-.06);
 // дворовая сторона: подъезды с плоскими козырьками на синих стойках
 {const doors=[],can=[],post=[],st=[];for(let s=8;s<L-4;s+=15.2){const z=-D-.12;doors.push([s,2.05,z,1.3,2.1,.1]);can.push([s,3.55,-D-.65,2.7,.16,1.3]);for(const k of[-1.2,1.2])post.push([s+k,1.75,-D-1.2,.12,3.5,.12]);st.push([s,.45,-D-.4,2.4,.9,.8],[s,.25,-D-.95,2.4,.5,.3]);}
  inst(M('#5d4636',{roughness:.6}),doors);inst(white,can);inst(blue,post);inst(conc,st)}

 /* --- главный вход: тамбур, крыльцо, козырёк --- */
 const PH=1,pv=(x,z)=>[S0+x,z];
 // гранёный тамбур: три остеклённые грани и простенки из плитки
 const face=(x0,z0,x1,z1,n,door)=>{const w=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(-(z1-z0),x1-x0),c=(x1-x0)/w,sn=(z1-z0)/w,mx=(x0+x1)/2,mz=(z0+z1)/2;
  box(w,2.8,.12,white,mx,PH+1.4,mz,ry);const k=w/n;
  for(let i=0;i<n;i++){const t=-w/2+(i+.5)*k,x=mx+c*t-sn*.075,z=mz+sn*t+c*.075,d=door&&(i===1||i===2);
   box(k-.12,d?2.12:1.45,.02,i%2?lit:lit1,x,PH+(d?1.14:1.45),z,ry);box(k-.12,.34,.02,blue,x,PH+2.5,z,ry);if(!d){box(k-.12,.55,.02,lit,x,PH+.35,z,ry)}
   if(d){const t2=t+(i===1?.36:-.36);box(.05,.4,.06,steel,mx+c*t2-sn*.13,PH+1.1,mz+sn*t2+c*.13,ry);box(k-.12,.09,.03,white,x-sn*.012,PH+1,z+c*.012,ry)}}};
 face(S0-3.7,0,S0-2.2,1.05,2,false);face(S0-2.2,1.05,S0+2.2,1.05,4,true);face(S0+2.2,1.05,S0+3.7,0,2,false);
 for(const[x,z]of[[-2.2,1.05],[2.2,1.05],[-3.8,.05],[3.8,.05]])box(.42,2.85,.34,tileM,S0+x,PH+1.42,z+.02);
 box(7.8,F1-PH-2.8,.25,white,S0,(PH+2.8+F1)/2,.1);
 // площадка крыльца и ступени с зелёной дорожкой
 const PD=2.5,N=6,rise=PH/N,tr=.32;
 box(8.4,PH-low,PD,stone,S0,(PH+low)/2,PD/2);
 for(let i=1;i<N;i++){const y=PH-i*rise;box(4.6,y-low,tr,stone,S0,(y+low)/2,PD+(i-.5)*tr);box(1.9,.015,tr,mat,S0,y+.008,PD+(i-.5)*tr)}
 for(let i=0;i<N;i++)box(1.9,rise-.02,.015,mat,S0,PH-(i+.5)*rise,PD+i*tr+.008);box(1.9,.015,.45,mat,S0,PH+.008,PD-.22);
 box(1.4,.02,.8,dark,S0,.02,PD+(N-1)*tr+.45);
 // пандус вправо вдоль стены
 const RL=8,xa=S0+4.2,xb=xa+RL,rz0=.15,rz1=1.5,ang=Math.atan2(PH,RL);
 {const sh=new THREE.Shape();sh.moveTo(xa,low);sh.lineTo(xb,low);sh.lineTo(xb,.03);sh.lineTo(xa,PH);sh.closePath();add(new THREE.ExtrudeGeometry(sh,{depth:rz1-rz0,bevelEnabled:false}),conc,0,0,rz0);
  box(Math.hypot(RL,PH),.03,rz1-rz0,stone,(xa+xb)/2,PH/2+.035,(rz0+rz1)/2).rotation.z=-ang}
 {const posts=[],rails=[];const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const rail=(a,b,n)=>{for(let i=0;i<=n;i++){const k=i/n;posts.push([lerp(a[0],b[0],k),lerp(a[1],b[1],k)+.48,lerp(a[2],b[2],k),.05,.96,.05])}for(const h of[.55,.96])rails.push([V(a[0],a[1]+h,a[2]),V(b[0],b[1]+h,b[2])])};
  rail([xa,PH,rz1-.06],[xb,0,rz1-.06],6);rail([xa,PH,rz0+.1],[xb,0,rz0+.1],6);
  rail([S0-4.15,PH,PD-.06],[S0-2.35,PH,PD-.06],3);rail([S0-4.15,PH,.2],[S0-4.15,PH,PD-.06],3);rail([S0+2.35,PH,PD-.06],[S0+4.15,PH,PD-.06],3);
  for(const k of[-1.15,1.15])rail([S0+k*(k<0?1.9:1.9),PH,PD],[S0+k*1.9,rise,PD+(N-1)*tr],3);
  inst(steel,posts,cyl);
  const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.035,1,8),steel,rails.length),o=new THREE.Object3D();rails.forEach(([a,b],i)=>{const d=b.clone().sub(a),len=d.length();o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.scale.set(1,len,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});g.add(im)}
 // полукруглый козырёк: полуэллипс 11 × 4,8 м
 const CA=5.6,CB=4.8,y0=3.95,y1=5.05;
 const half=(a,b,th,m,y)=>{const s=new THREE.Shape();s.moveTo(a,0);s.absellipse(0,0,a,b,0,Math.PI,false);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:false,curveSegments:40});const o=add(geo,m,S0,y+th,0);o.rotation.x=Math.PI/2;o.scale.y=1;return o};
 // форма лежит в плоскости XY, поворот +90° кладёт +y на +z
 half(CA-.08,CB-.08,.14,white,y0+.04);half(CA-.1,CB-.1,.12,M('#8a4a3d',{roughness:.7}),y1-.16);
 {const band=(h,y,m,k=1,ry=0)=>{const o=add(new THREE.CylinderGeometry(1,1,h,64,1,true,-Math.PI/2,Math.PI),m,S0,y,0);o.scale.set(CA*k,1,CB*k);return o};
  const t=canvasTex((c,w,h)=>{c.fillStyle='#ece6c6';c.fillRect(0,0,w,h);c.font='800 98px "Golos Text",Arial,sans-serif';c.textBaseline='middle';c.textAlign='center';const s='ДЕТСКАЯ ПОЛИКЛИНИКА';c.translate(w/2,h/2+4);c.scale(w*.69/c.measureText(s).width,1);c.lineWidth=7;c.strokeStyle='#f8f8f4';c.strokeText(s,0,0);c.fillStyle='#2b56a8';c.fillText(s,0,0)},2048,144,true,false);
  const m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0,roughness:.5,side:THREE.DoubleSide});nightHooks.push(n=>m.emissiveIntensity=n*.05);
  band(y1-y0-.2,(y0+y1)/2,m);const bm=M('#2b56a8',{roughness:.4,side:THREE.DoubleSide});band(.14,y0+.07,bm,1.012);band(.14,y1-.07,bm,1.012)}
 // голубой круглый плафон снизу и купол сверху
 add(new THREE.CircleGeometry(1.75,40),GM('#8fc6e6',0x9fd8ff,.08),S0,y0+.03,2.5).rotation.x=Math.PI/2;
 add(new THREE.TorusGeometry(1.78,.09,8,40),white,S0,y0+.03,2.5).rotation.x=Math.PI/2;
 add(new THREE.SphereGeometry(.85,20,10,0,Math.PI*2,0,Math.PI/2),M('#b79a6a',{metalness:.45,roughness:.35}),S0,y1-.05,2.2).scale.y=.6;
 // две колонны на плиточных тумбах
 for(const k of[-1,1]){const x=S0+k*CA*.9,z=CB*.42;add(new THREE.CylinderGeometry(.3,.3,y1+.12-.75,24),white,x,(y1+.12+.75)/2,z);box(.8,.75-low,.8,tileM,x,(.75+low)/2,z);box(.12,y1-.75,.04,blue,x,(y1+.75)/2,z+.29)}
 for(const x of[-2.9,2.9])box(.45,.06,.45,GM('#fff6e2',0xffdca6,.6),S0+x,y0+.01,1.7);
  
 {const t=canvasTex((c,w,h)=>{c.fillStyle='#e9e6da';c.fillRect(0,0,w,h);c.fillStyle='#233f86';c.fillRect(8,118,w-16,h-126);c.textAlign='center';c.fillStyle='#a83227';c.font='700 24px Arial';['ГБУЗ «Белореченская ЦРБ»','МЗ КК','ДЕТСКАЯ ПОЛИКЛИНИКА'].forEach((s,i)=>c.fillText(s,w/2,34+i*32));c.fillStyle='#fff';c.font='600 23px Arial';['Пн–Пт   7.00–20.00','Суббота   8.00–14.00','Воскресенье — выходной','','ул. Ленина, 121'].forEach((s,i)=>c.fillText(s,w/2,170+i*42))},384,384,true,false);
  const m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0,roughness:.5});nightHooks.push(n=>m.emissiveIntensity=n*.04);add(new THREE.PlaneGeometry(.95,.95),m,S0-4.45,PH+1.4,.14)}
 // ночью мягкое пятно света под козырьком
 {const t=canvasTex((c,w,h)=>{const q=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);q.addColorStop(0,'rgba(255,208,150,1)');q.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=q;c.fillRect(0,0,w,h)},64,64,true,false);
  const m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});nightHooks.push(n=>{m.opacity=n*.09});
  for(const[y,z,w,d]of[[PH+.03,1.5,7,2.2],[.14,5.6,11,7]]){const o=add(new THREE.PlaneGeometry(w,d),m,S0,y,z);o.rotation.x=-Math.PI/2;o.renderOrder=2}}
 /* --- второй вход (фильтр): маленький козырёк, ступени с перилами --- */
 {const s=36;box(1.5,2.3,.1,white,s,PH+1.15,.1);box(.62,2.1,.04,glass,s-.34,PH+1.1,.16);box(.62,2.1,.04,glass,s+.34,PH+1.1,.16);
  box(2.8,PH-low,1.6,stone,s,(PH+low)/2,.8);for(let i=1;i<N;i++){const y=PH-i*rise;box(2.2,y-low,tr,stone,s,(y+low)/2,1.6+(i-.5)*tr);box(1.2,.015,tr,mat,s,y+.008,1.6+(i-.5)*tr)}
  box(3.2,.16,2.3,M('#7a4636',{roughness:.7}),s,3.78,1.15);box(3.24,.1,2.34,white,s,3.65,1.15);
  const p=[],h=[];for(const k of[-1.3,1.3]){p.push([s+k,(3.65+PH)/2,1.5,.1,3.65-PH,.1]);for(let i=0;i<=3;i++)p.push([s+k*.85,PH-i*rise*5/3+.45,1.6+i*tr*5/3,.05,.9,.05]);const q=box(.06,.06,Math.hypot(5*tr,PH-rise),steel,s+k*.85,(PH+rise)/2+.9,1.6+2.5*tr);q.rotation.x=Math.atan2(PH-rise,5*tr)}inst(steel,p,cyl);
  const t=canvasTex((c,w,h)=>{c.fillStyle='#233f86';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='700 40px "Golos Text",Arial';c.fillText('ДЕТСКАЯ ПОЛИКЛИНИКА',w/2,50);c.font='600 34px Arial';c.fillText('ФИЛЬТР',w/2,100)},512,128,true,false);
  const m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0,roughness:.5});nightHooks.push(n=>m.emissiveIntensity=n*.05);add(new THREE.PlaneGeometry(1.9,.48),m,s,3.42,.17)}
 inst(white,fr);inst(glass,gl);inst(lit,gl1);inst(lit1,gl2);inst(stone,sl);inst(white,ac);inst(blue,balB);inst(green,balG);inst(white,balW);inst(conc,slab);inst(M('#c9ced6',{roughness:.6}),rib);
  
 {const p1E=H(...W(L+1,-D/2))-gy,T=p1E+4.6;
  const gran=tile((c,w,h)=>{c.fillStyle='#3d1c18';c.fillRect(0,0,w,h);for(let j=0;j<3;j++)for(let i=0;i<3;i++){c.fillStyle=`rgb(${104+r()*16},${48+r()*9},${42+r()*8})`;c.fillRect(i*w/3+1,j*h/3+1,w/3-2,h/3-2)}for(let k=0;k<1500;k++){c.fillStyle=r()<.5?'rgba(30,10,8,.4)':'rgba(200,140,120,.25)';c.fillRect(r()*w,r()*h,2,2)}},384,384,2.4,2.4,.22);gran.metalness=.12;
  skin(D+.4,low,T,L+.2,-D/2,Math.PI/2,gran);box(.5,.3,D+.6,M('#c9b98f',{roughness:.7}),L+.05,T+.15,-D/2);
  const rust=M('#a5502c',{metalness:.45,roughness:.45}),PY=p1E+.95,z0=-4.6,z1=-9.6,zs=-1.6;
  box(1.5,PY-low,z0-z1,gran,L+.95,(PY+low)/2,(z0+z1)/2);
  for(let i=0;i<6;i++){const y=p1E+(i+1)*(PY-p1E)/6,w=(zs-z0)/6;box(1.3,y-low,w,conc,L+.85,(y+low)/2,zs-(i+.5)*w)}
  for(const z of[z0-1.3,z0-3.5]){box(.06,2.35,1.15,white,L+.24,PY+1.18,z);box(.03,2.1,.9,glass,L+.28,PY+1.1,z);box(.04,2.1,.05,white,L+.29,PY+1.1,z)}
  const X=L+1.55,bar=(za,ya,zb,yb)=>{const o=add(new THREE.BoxGeometry(.05,.05,Math.hypot(zb-za,yb-ya)),rust,X,(ya+yb)/2,(za+zb)/2);o.rotation.x=Math.atan2(ya-yb,zb-za)};
  for(const h of[.55,.95]){bar(zs,p1E+h,z0,PY+h);bar(z0,PY+h,z1,PY+h)}
  for(let i=0;i<=3;i++){const k=i/3;box(.05,.95,.05,rust,X,lerp(p1E,PY,k)+.48,lerp(zs,z0,k));box(.05,.95,.05,rust,X,PY+.48,lerp(z0,z1,k))}
  foot.push([W(L,zs),W(L+1.6,zs),W(L+1.6,z1),W(L,z1)])}
 g.position.set(O[0],gy,O[1]);g.rotation.y=Math.atan2(nx,nz);g.traverse(o=>{if(o.isMesh&&!(o.material.blending===THREE.AdditiveBlending)){o.castShadow=true;o.receiveShadow=true}});LM.add(g);
 foot.push(P);

 /* --- участок: плитка, дорожки, лавочки, кусты, деревья с побелкой --- */
 {const t=canvasTex((c,w,h)=>{c.fillStyle='#8a847a';c.fillRect(0,0,w,h);const C=['#a86a58','#9c968c','#bfa476','#8f8b86','#a86a58'];for(let j=0;j<16;j++)for(let i=-1;i<8;i++){c.fillStyle=C[(r()*C.length)|0];c.fillRect((i+(j%2)/2)*w/8+1,j*h/16+1,w/8-2,h/16-2)}},256,256);
  const m=new THREE.MeshStandardMaterial({map:t,roughness:.95});const bf=mkB();
  const lay=(Q,off)=>drapedPoly(Q.map(q=>W(...q)),off,2.5,2,bf);
  lay([[30,0],[95,0],[95,4.2],[30,4.2]],.1);lay([[71,4.2],[90,4.2],[90,11],[71,11]],.101);
  const path=[[34.4,4.2],[37.6,4.2],[42.6,28.6],[39.4,28.6]];lay(path,.102);lay([[88,11],[91,11],[95,28.6],[92,28.6]],.103);
  const me=new THREE.Mesh(geoFrom(bf.p,bf.u),m);me.receiveShadow=true;scene.add(me);
  [[[30,0],[95,0],[95,4.2],[30,4.2]],[[71,4.2],[90,4.2],[90,11],[71,11]],path,[[88,11],[91,11],[95,28.6],[92,28.6]]].forEach(Q=>foot.push(Q.map(q=>W(...q))))}
 {const lw=new THREE.Group();LM.add(lw);const seat=[],leg=[],bush=[],trunk=[],ry=Math.atan2(nx,nz);
  const put=(list,s,d,y,w,h,dd,a=0,du=0,dv=0)=>{const[x,z]=W(s+du,d+dv);list.push([x,H(x,z)+y,z,w,h,dd,ry+a])};
  // скамейки лицом друг к другу у входа и вдоль дорожки
  for(const[s,d,a]of[[72,9,Math.PI/2],[89,7,-Math.PI/2],[52,3.5,0],[64,3.5,0]]){const c=Math.cos(a),sn=Math.sin(a);
   put(seat,s,d,.48,1.9,.07,.45,a);put(seat,s,d,.86,1.9,.3,.06,a,-.24*sn,-.24*c);for(const k of[-.8,.8])put(leg,s,d,.24,.08,.48,.45,a,k*c,-k*sn)}
  for(let s=41;s<70;s+=3.3)put(bush,s,5.4,.42,1.1,.95,1.1);
  for(let s=4;s<30;s+=2.6)put(bush,s,2.6,.4,1,.9,1);
  for(const[s,d]of[[6,13],[14,20],[22,12],[30,19],[46,14],[53,21],[60,11],[67,18],[75,19],[84,21],[10,7],[20,6.5],[48,8],[62,7.5]]){const[x,z]=W(s,d);const sc=.62+r()*.22;polTrees.push([x,z,sc,r()*6.283,(r()*4)|0]);} 
  inst(M('#8a5a34',{roughness:.7}),seat,unit,lw);inst(dark,leg,unit,lw);inst(M('#3f6b39',{roughness:.95}),bush,new THREE.SphereGeometry(.5,10,8),lw);inst(M('#e9e8e2',{roughness:.9}),trunk,cyl,lw)}
}
