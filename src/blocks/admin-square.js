// Площадь перед администрацией
import {THREE} from '../core/loader.js';
import {inPolyL,lerp,rnd,setSeed} from '../core/geo.js';
import {H} from '../core/height.js';
import {curW,scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {grassTex} from '../core/surfaces.js';
import {extraTreesG,waterMat} from '../ground/terrain.js';
import {areaMats,areaPolys,fountains} from '../ground/areas.js';
import {vzOut} from '../roads/street-plan.js';
import {foot} from '../buildings/common.js';
import {GM,M,blockFoot,circleP,flowerOn,nightHooks,place} from '../landmarks/common.js';
import {benchAt,globeAt} from '../landmarks/street-furniture.js';
import {bake,blob,horse,limb} from '../park/figures.js';
import {flAdd,flBuf,flCross,flLimb,flNeedleM,flNorm,flRGB,flRng} from '../vegetation/flora.js';

/* ---------- ПЛОЩАДЬ ПЕРЕД АДМИНИСТРАЦИЕЙ ---------- */
const AF=fountains.length?fountains.reduce((b,f)=>Math.hypot(f[0]+117,f[1]+77)<Math.hypot(b[0]+117,b[1]+77)?f:b,fountains[0]):[-117.1,-77.2,7];
{const[fx,fz,fr]=AF;setSeed(2100);
 // оси сквера: s — вдоль ул. Ленина на юго-восток, t — к зданиям администраций
 const U=[.555,.832],N=[.832,-.555],W=(s,t)=>[fx+U[0]*s+N[0]*t,fz+U[1]*s+N[1]*t],ST=(x,z)=>[(x-fx)*U[0]+(z-fz)*U[1],(x-fx)*N[0]+(z-fz)*N[1]];
 const AU=Math.atan2(U[0],U[1]),TH=Math.atan2(U[1],U[0]);
 const flat=(c,o={},k=2)=>M(c,Object.assign({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-2*k,roughness:.85},o));
 const poly=(P,off,mat,sc=3,rot=0)=>{const B=mkB();drapedPoly(P,off,4,sc,B,rot);const me=new THREE.Mesh(geoFrom(B.p,B.u),mat);me.receiveShadow=true;scene.add(me);return me};
 const inst=(geo,mat,L,cast=true)=>{const m=new THREE.InstancedMesh(geo,mat,Math.max(1,L.length)),o=new THREE.Object3D();L.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(0,q[3]||0,0);o.scale.set(q[4]??1,q[5]??1,q[6]??1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.count=L.length;m.castShadow=cast;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);return m};
  
 const pt=canvasTex((g,w,h)=>{g.fillStyle='#a79d8d';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=(y/16%2)*16-16;x<w;x+=32){const v=(rnd()-.5)*18|0,q=rnd();g.fillStyle=q<.07?`rgb(${205+v},${174+v},${104+v})`:q<.12?`rgb(${164+v},${116+v},${96+v})`:`rgb(${192+v},${183+v},${166+v})`;g.fillRect(x+1,y+1,30,14)}
  g.fillStyle='#d2cbb9';g.fillRect(0,0,w,14);g.fillRect(0,0,14,h)},512,512);
 poly([[-70,-23.5],...[[-102.83,-7.99],[-100.3,-5],[-95,-3.8],[-79.5,-13.6],[-71.7,-29.8],[-76.8,-36.7],[-66.2,-42.8]].map(p=>ST(...p)),[56,20],[19,20],[19,23.5],[-20,23.5],[-20,20],[-56,20],[-70,6]].map(p=>W(...p)),.083,flat('#ffffff',{map:pt},1),5,TH);
 for(const[a,b,t1]of[[-54,-21,28.2],[20.5,56.5,26.9]])poly([[a,19.9],[b,19.9],[b,t1],[a,t1]].map(p=>W(...p)),.087,flat('#ffffff',{map:pt},2),5,TH);
  
 {const ym=flat('#cdb98c',{},3);for(let q=0;q<4;q++){const a0=TH+q*Math.PI/2+.12,a1=TH+(q+1)*Math.PI/2-.12,P=[];for(let i=0;i<=16;i++){const a=lerp(a0,a1,i/16);P.push([fx+Math.cos(a)*13,fz+Math.sin(a)*13])}for(let i=16;i>=0;i--){const a=lerp(a0,a1,i/16);P.push([fx+Math.cos(a)*8.8,fz+Math.sin(a)*8.8])}poly(P,.094,ym)}}
  
 {const stone=flat('#5d5a58',{roughness:.3,metalness:.15},5),band=flat('#9c9288',{roughness:.6},4);
  const disc=(r,off,m)=>poly(circleP(fx,fz,r,64),off,m);disc(8.4,.11,band);disc(7.7,.128,stone);
  const grate=M('#3a3d40',{metalness:.7,roughness:.4});for(const r of[7.75,8.42]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.06,4,96),grate);t.rotation.x=Math.PI/2;t.position.set(fx,H(fx,fz)+.14,fz);t.receiveShadow=true;scene.add(t)}
  const noz=[],jets2=[];[[0,1],[2.2,8],[4.2,14],[6.2,22]].forEach(([r,n],k)=>{for(let i=0;i<n;i++){const a=i/n*6.2832+k*.2,x=fx+Math.cos(a)*r,z=fz+Math.sin(a)*r,y=H(x,z),h=[4,2.8,2,1.3][k];noz.push([x,y+.15,z]);jets2.push([x,y+.15+h/2,z,0,1+h*.1,h,1+h*.1])}});
  inst(new THREE.CylinderGeometry(.09,.11,.07,8),grate,noz,false);
  // струи — тонкие полупрозрачные конусы: точки в WebGPU всегда в 1 пиксель и не видны
  const col=inst(new THREE.CylinderGeometry(.025,.09,1,6,1,true),new THREE.MeshStandardMaterial({color:0xf4fbff,emissive:0x8fb4c8,emissiveIntensity:.25,roughness:.2,transparent:true,opacity:.45,depthWrite:false}),jets2,false);
  const wt=new THREE.Mesh(new THREE.CircleGeometry(7.6,64),waterMat);wt.rotation.x=-Math.PI/2;wt.position.set(fx,H(fx,fz)+.14,fz);scene.add(wt);nightHooks.push(()=>{wt.visible=col.visible=flowerOn&&!curW?.snow});blockFoot(fx,fz,8.4,20)}
  
 const near=areaPolys.grass.filter(P=>{let x=0,z=0;P.forEach(p=>{x+=p[0];z+=p[1]});x/=P.length;z/=P.length;return Math.hypot(x-fx,z-fz)<75});
 const clip=P=>{const o=[];for(let i=0;i<P.length;i++){const a=ST(...P[i]),b=ST(...P[(i+1)%P.length]),ia=a[1]>=-23.3,ib=b[1]>=-23.3;if(ia)o.push(a);if(ia!==ib){const k=(-23.3-a[1])/(b[1]-a[1]);o.push([lerp(a[0],b[0],k),-23.3])}}return o.map(p=>W(...p))};
 const lawnM=flat('#6f8a4a',{map:grassTex,roughness:.97},3);const curbs=[],balls=[];
 near.forEach(Q=>{const P=clip(Q).map(vzOut);if(P.length<3)return;poly(P,.1,lawnM,5);let cx=0,cz=0;P.forEach(p=>{cx+=p[0];cz+=p[1]});cx/=P.length;cz/=P.length;
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.2)return;const n=Math.ceil(L/3),ang=Math.atan2(dx,dz);
   for(let k=0;k<n;k++){const t=(k+.5)/n,x=a[0]+dx*t,z=a[1]+dz*t;curbs.push([x,H(x,z)+.14,z,ang,.22,.24,L/n+.05])}
   for(let d=1.6;d<L-1;d+=3.4){if(rnd()<.5)continue;const x=a[0]+dx*d/L,z=a[1]+dz*d/L,ix=cx-x,iz=cz-z,il=Math.hypot(ix,iz)||1,px=x+ix/il*1.3,pz=z+iz/il*1.3;if(inPolyL(px,pz,P)){const r=.38+rnd()*.22;balls.push([px,H(px,pz)+r*.8,pz,0,r,r*.95,r])}}})});
 inst(new THREE.BoxGeometry(1,1,1),M('#aaa79f',{roughness:.85}),curbs);
  
 {const hm=[];for(const P of[[[-110.6,-56.9],[-115.2,-54.6],[-110.8,-45.4]],[[-143.4,-97.7],[-138.8,-90.2],[-133.2,-94.4]]])for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;hm.push([x,H(x,z)+.42,z,Math.atan2(b[0]-a[0],b[1]-a[1]),.7,.65,L+.3])}
  inst(new THREE.BoxGeometry(1,1,1),M('#34502b',{roughness:.95}),hm);
  for(let s=14;s<48;s+=2.6){const[x,z]=W(s,-21.6+Math.sin(s)*.4);balls.push([x,H(x,z)+.35,z,0,.42,.4,.42])}}
  
 {const soil=flat('#57473a',{roughness:1},5),stone=M('#d6d1c6',{roughness:.7});const C=['#7b4fc9','#f3c93a','#c2245a'],fM=C.map(c=>flat(c,{},6));const silver=flat('#b9c2bc',{},6);
  nightHooks.push(()=>fM.forEach((m,i)=>m.color.set(flowerOn?C[i]:'#6a5646')));
  const oval=(x,z,a,b,n=36)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832;return[x+U[0]*a*Math.cos(t)+N[0]*b*Math.sin(t),z+U[1]*a*Math.cos(t)+N[1]*b*Math.sin(t)]});
  const stones=[];
  [/* прежние овалы заменены изогнутыми клумбами flora */].forEach(([x,z,a,b,c])=>{const P=oval(x,z,a,b);poly(P,.125,soil);
   for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2;stones.push([mx,H(mx,mz)+.15,mz,Math.atan2(q[0]-p[0],q[1]-p[1]),.14,.14,Math.hypot(q[0]-p[0],q[1]-p[1])+.03])}
   if(a===b){poly(oval(x,z,a*.72,b*.72),.14,fM[c]);const v=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[1,0],[1,.3],[.45,.45],[.4,.8],[.95,1.15],[1,1.25],[.8,1.25],[0,1.15]].map(p=>new THREE.Vector2(...p)),24),stone);place(v,x,z,.1)}
   else{poly(oval(x,z,a*.82,b*.82),.135,silver);poly(oval(x,z,a*.68,b*.66),.145,fM[c]);for(let k=-1;k<=1;k++){const px=x+U[0]*a*.45*k,pz=z+U[1]*a*.45*k;balls.push([px,H(px,pz)+.45,pz,0,.5,.55,.5])}}
   blockFoot(x,z,Math.max(a,b),10)});
  inst(new THREE.BoxGeometry(1,1,1),stone,stones)}
 inst(new THREE.SphereGeometry(1,12,8),M('#3e5a30',{roughness:.95}),balls);
  
 {const R=flRng(911);
  const gt=canvasTex((g,w,h)=>{g.fillStyle='#1f5fa8';g.fillRect(0,0,w,h);const Q=flRng(5);for(let i=0;i<2600;i++){const x=Q()*w,y=Q()*h,r=2+Q()*4,k=Q();g.fillStyle=k<.45?'#2f86e0':k<.7?'#56a6ee':k<.9?'#1f66bd':'#8fc4f2';for(const dx of[-w,0,w])for(const dy of[-h,0,h]){g.beginPath();g.ellipse(x+dx,y+dy,r,r*.7,i,0,6.3);g.fill()}}},256,256);
  const gravel=flat('#ffffff',{map:gt,roughness:.9},6),soil=flat('#4a372a',{roughness:1},8);
  const white=[],pink=[],green=[],thuja=[],junip=[];
  const bed=(x,z,a,wd,amp,ph)=>{const at=(u,v)=>[x+U[0]*u+N[0]*v,z+U[1]*u+N[1]*v],mid=u=>amp*Math.sin(u/a*2.6+ph),half=u=>wd*Math.sqrt(Math.max(0,1-(u/a)**2))+.12;
   const band=(u0,u1,f0,f1,n)=>{const P=[];for(let i=0;i<=n;i++){const u=lerp(u0,u1,i/n);P.push(at(u,mid(u)+half(u)*f1((i)/n)))}for(let i=n;i>=0;i--){const u=lerp(u0,u1,i/n);P.push(at(u,mid(u)+half(u)*f0(i/n)))}return P};
   poly(band(-a,a,()=>-1,()=>1,36),.13,gravel,1.6);
   // серпы с цветами по очереди то с одной, то с другой стороны синей дорожки
   [[-.97,-.34,1],[-.42,.36,-1],[.28,.97,1]].forEach(([k0,k1,sd],j)=>{const u0=k0*a,u1=k1*a,out=t=>sd*(.14+.98*Math.sin(Math.PI*(.04+.92*t))),inn=()=>sd*-.02;
    poly(band(u0,u1,sd>0?inn:out,sd>0?out:inn,18),.15,soil);
    const len=u1-u0,n=Math.round(len*wd*9);for(let i=0;i<n;i++){const t=R(),u=lerp(u0,u1,t),f=lerp(.04,Math.abs(out(t)),R()),[px,pz]=at(u,mid(u)+sd*half(u)*f);
     (j===1?t<.26:t>.8&&f>.45)?white.push([px,pz,R()]):pink.push([px,pz,R()])}});
   for(const[k,sd,r]of[[-.66,.45,.72],[.04,-.5,.62]]){const u=k*a,[px,pz]=at(u,mid(u)+sd*half(u));thuja.push([px,H(px,pz)+.12,pz,R()*6,r,r,r])}
   {const u=.62*a,[px,pz]=at(u,mid(u)-half(u)*.25),s=Math.min(1.15,wd*.62);junip.push([px,H(px,pz)+.12,pz,R()*6,s,s,s])}
   const O=at(0,0);blockFoot(O[0],O[1],a*.9,10)};
  [[55.5,7.6,7,1.7,1.1,0],[28,5.9,6,1.45,.6,2.2],[-28,5.9,5,1.45,.6,.8],[-52,7,5,1.7,1,3.5],[55,-8.2,7,1.7,1,3.1],[-52,-8,5,1.6,.9,.3]].forEach(([s,t,a,wd,amp,ph])=>{const[x,z]=W(s,t);bed(x,z,a,wd,amp,ph)});
  // петуния: кустик листьев и пять цветков-пятиугольников
  const leafB=flBuf(),flowB=flBuf(),Q=flRng(33),one=[1,1,1];
  for(let i=0;i<9;i++){const a=i/9*6.2832,r=.13+Q()*.06,p=[Math.cos(a)*r,.05+Q()*.07,Math.sin(a)*r];leafB.tri([0,0,0],flAdd(p,[-Math.sin(a)*.07,0,Math.cos(a)*.07]),flAdd(p,[Math.sin(a)*.07,0,-Math.cos(a)*.07]),[0,1,0],one,undefined,true)}
  for(let i=0;i<6;i++){const a=i*2.4,r=.03+.026*i,c=[Math.cos(a)*r,.17-.012*i+Q()*.04,Math.sin(a)*r],P=Array.from({length:5},(_,k)=>{const t=k/5*6.2832+i;return flAdd(c,[Math.cos(t)*.07,.015,Math.sin(t)*.07])});
   for(let k=0;k<5;k++)flowB.tri(c,P[(k+1)%5],P[k],flNorm([Math.cos(a)*.3,1,Math.sin(a)*.3]),one)}
  const put=(B,col,L,dy)=>{const m=new THREE.InstancedMesh(B.geo(),new THREE.MeshStandardMaterial({color:col,roughness:.8}),L.length),o=new THREE.Object3D();L.forEach(([px,pz,k],i)=>{o.position.set(px,H(px,pz)+dy,pz);o.rotation.set(0,k*40,0);o.scale.setScalar(.85+k*.4);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);return m};
  const fw=[put(flowB,'#f6f3f0',white,.12),put(flowB,'#e8317c',pink,.12)],lv=put(leafB,'#4c7a32',white.concat(pink),.14);
  nightHooks.push(()=>{fw.forEach(m=>m.visible=flowerOn);lv.material.color.set(flowerOn?'#4c7a32':'#6a5a40')});
  // шаровидная туя: тёмное ядро и торчащие вверх веточки
  const tb=flBuf(),T=flRng(8),dk=flRGB('#3f5f1e');
  {const ico=new THREE.IcosahedronGeometry(.82,1).attributes.position;for(let i=0;i<ico.count;i++){const p=[ico.getX(i),ico.getY(i),ico.getZ(i)];tb.v([p[0],p[1]+.8,p[2]],flNorm(p),[0,0],dk)}}
  for(let i=0;i<640;i++){const y=1-1.9*(i+.5)/640,r=Math.sqrt(1-y*y),a=i*2.39996,d=[Math.cos(a)*r,y,Math.sin(a)*r],k=.86+T()*.14,p=[d[0]*k,d[1]*k+.8,d[2]*k],s=flNorm(flCross(d,[T()-.5,1,T()-.5])),q=T();
   const col=flRGB(q<.33?'#7d9c2c':q<.7?'#5f8426':'#96ad38');tb.tri(flAdd(p,s,.09),flAdd(p,s,-.09),flAdd(flAdd(p,d,.1),[0,.19,0]),flNorm([d[0],d[1]+.4,d[2]]),col,undefined,true)}
  inst(tb.geo(),new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95}),thuja);
  // раскидистый сизый можжевельник: плоские дуги ветвей с лапками хвои
  const jb=flBuf(),J=flRng(19),brown=flRGB('#5a4a3a');
  flLimb(jb,[0,0,0],[0,.6,0],.2,.1,6,brown,[.5,.5]);
  for(let i=0;i<46;i++){const a=i*2.39996,len=.7+J()*1.35,h0=.25+J()*.6,d=[Math.cos(a),0,Math.sin(a)],sd=[-d[2],0,d[0]],col=flRGB(['#41665b','#32534a','#52786c','#28463e'][(J()*4)|0]);
   const at=t=>[d[0]*len*t,h0+Math.sin(t*2.4)*.2-t*t*.18,d[2]*len*t];
   for(let k=0;k<5;k++){const t=k/5,p=at(t),q=at(Math.min(1,t+.38));for(const s of[-2,-1,0,1,2]){const e=flAdd(flAdd(q,sd,s*(.15-.08*t)),[0,(J()-.4)*.16+(s?0:.04),0]),o=flNorm(flCross(flAdd(e,p,-1),[0,1,0])),m=flAdd(p,flAdd(e,p,-1),.45),nn=flNorm([d[0]*.4+(J()-.5)*.6,1,d[2]*.4+(J()-.5)*.6]);
     jb.tri(flAdd(m,o,.055),flAdd(m,o,-.055),e,nn,col,[[.2,.4],[.8,.4],[.5,.95]],true);jb.tri(flAdd(m,o,-.055),flAdd(m,o,.055),p,nn,col,[[.8,.4],[.2,.4],[.5,.05]],true)}}}
  inst(jb.geo(),flNeedleM,junip)}
  
 // скамейки с чугунными боковинами и урны, шаровые фонари
 {const seats=[],urns=[];const sit=(x,z,a)=>{benchAt(x,z,a,false);seats.push([x,z,a]);urns.push([x+Math.cos(a)*1.4,H(x,z)+.38,z-Math.sin(a)*1.4])};
  for(let i=0;i<8;i++){const a=TH+i/8*6.2832+.39,x=fx+Math.cos(a)*14.6,z=fz+Math.sin(a)*14.6;sit(x,z,Math.atan2(fx-x,fz-z))}
  for(const s of[22,34,46])for(const t of[18.4,-16.6]){const[x,z]=W(s,t);sit(x,z,Math.atan2(t>0?-N[0]:N[0],t>0?-N[1]:N[1]))}
  for(const s of[-40,-54]){const[x,z]=W(s,17);sit(x,z,Math.atan2(-N[0],-N[1]))}
  const sides=[];seats.forEach(([x,z,a])=>{for(const d of[-.92,.92]){const px=x+Math.cos(a)*d,pz=z-Math.sin(a)*d;sides.push([px,H(px,pz)+.36,pz,a,.07,.72,.55])}});
  const iron=M('#1f2226',{metalness:.6,roughness:.45});inst(new THREE.BoxGeometry(1,1,1),iron,sides);inst(new THREE.CylinderGeometry(.24,.18,.6,10),iron,urns);
  for(let i=0;i<8;i++){const a=TH+i/8*6.2832;globeAt(fx+Math.cos(a)*15.6,fz+Math.sin(a)*15.6,3.6)}
  for(const s of[-62,-48,-32,27,40,53])for(const t of[17.6,-15.4]){const[x,z]=W(s,t);globeAt(x,z,3.6)}}
  
 {const pm=M('#d9dbde',{metalness:.7,roughness:.35});const cols=[['#1c62b0','#d52b1e','#2e8b3e'],['#ffffff','#1c3fa8','#d52b1e'],['#2e6db3','#f3c93a','#2e8b3e']];
  [25.6,27.8].forEach((s,i)=>{const[x,z]=W(s,20.3);const g=new THREE.Group();const h=i===1?11:10;const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.1,h,8),pm);p.position.y=h/2;g.add(p);const ft=canvasTex((c,w,hh)=>{cols[i].forEach((k,j)=>{c.fillStyle=k;c.fillRect(0,j*hh/3,w,hh/3+1)})},48,32,true,false);const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.05),M('#ffffff',{map:ft,side:THREE.DoubleSide}));fl.position.set(.82,h-.62,0);g.add(fl);place(g,x,z,.05,AU+.5);blockFoot(x,z,.4,6)})}
  
 {const bt=canvasTex((c,w,h)=>{c.fillStyle='#c4201f';c.fillRect(0,0,w,h);c.fillStyle='#3a3a3c';for(const x of[40,w*.24])c.fillRect(x,84,w*.17,h-120);c.fillStyle='#b9b4a8';for(let i=0;i<5;i++)c.fillRect(w*.53+i*116,84,100,h-130);
   c.lineWidth=40;c.strokeStyle='#f08a1c';c.beginPath();c.moveTo(w*.44,h);c.lineTo(w*.52,0);c.stroke();c.lineWidth=12;c.strokeStyle='#241a10';c.stroke();
   c.fillStyle='#fff';c.font='700 54px "Golos Text",sans-serif';c.textBaseline='top';c.fillText('ВЕЧНАЯ ПАМЯТЬ!',w*.68,16);c.fillText('МЫ ИМИ ГОРДИМСЯ',360,16)},2048,288,true,false);
  const[x,z]=W(-3,22.6);const g=new THREE.Group();const red=M('#b21d1c');const bd=new THREE.Mesh(new THREE.BoxGeometry(26,3,.22),[red,red,red,red,M('#ffffff',{map:bt,roughness:.6}),red]);bd.position.y=2.1;g.add(bd);
  for(const px of[-12,-6,0,6,12]){const p=new THREE.Mesh(new THREE.BoxGeometry(.18,1.2,.18),M('#55575a'));p.position.set(px,.5,-.15);g.add(p)}
  const star=(R,r,n,col,dz)=>{const sh=new THREE.Shape();for(let i=0;i<n*2;i++){const a=i/(n*2)*6.2832+Math.PI/2,q=i%2?r:R;i?sh.lineTo(Math.cos(a)*q,Math.sin(a)*q):sh.moveTo(Math.cos(a)*q,Math.sin(a)*q)}const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),M(col,{metalness:.3,roughness:.4}));m.position.set(-10.9,2.9,dz);g.add(m)};
  star(2,1.2,10,'#d8d5cc',.14);star(1.6,.66,5,'#b81c1c',.17);const c2=new THREE.Mesh(new THREE.CircleGeometry(.55,28),M('#e8e0d0'));c2.position.set(-10.9,2.9,.2);g.add(c2);
  const yt=canvasTex((c,w,h)=>{c.clearRect(0,0,w,h);c.font='700 110px "Golos Text",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('1945',w/2,h/2)},320,128,true,false);
  const yr=new THREE.Mesh(new THREE.PlaneGeometry(2.8,1.12),new THREE.MeshStandardMaterial({map:yt,transparent:true,alphaTest:.4,side:THREE.DoubleSide}));yr.position.set(1.5,4.15,.13);g.add(yr);
  place(g,x,z,0,Math.atan2(-N[0],-N[1]));foot.push([[-16,22],[10,22],[10,23.2],[-16,23.2]].map(p=>W(...p)))}
  
 {const gm=M('#5c9a40',{map:grassTex,roughness:1});
  place(horse(gm,true),-137.2,-118.6,.1,AU);place(horse(gm,false),-133.6,-120.4,.1,AU+Math.PI);
  const sp=[];for(const[s,t]of[[-30,9],[-34,9],[-38,9],[24,8.5],[29,8.5],[34,8.5]]){const[x,z]=W(s,t),y=H(x,z);for(let i=0;i<34;i++){const k=i/33,a=k*18.85,R=.3*(1-k*.75),r=.24*(1-k*.55);sp.push([x+Math.cos(a)*R,y+.25+k*1.75,z+Math.sin(a)*R,0,r,r*.8,r])}}
  inst(new THREE.SphereGeometry(1,8,6),M('#2f4f29',{roughness:.95}),sp)}
  
 // tk: q — от оси Ленина вглубь квартала, r — вдоль Ленина на северо-запад (вправо, если смотреть с дороги)
 {const tkW=(q,r)=>[-142-.845*q-.53*r,-59+.53*q-.845*r],tkFace=Math.atan2(.845,-.53),tkRy=Math.atan2(.845,.53)+Math.PI/2;
  const tile=canvasTex((g,w,h)=>{g.fillStyle='#4f2724';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){const v=(rnd()-.5)*14|0;g.fillStyle=`rgb(${122+v},${54+v},${50+v})`;g.fillRect(x+1,y+1,62,62);for(let i=0;i<90;i++){g.fillStyle=rnd()<.5?'rgba(40,18,16,.35)':'rgba(206,150,138,.3)';g.fillRect(x+1+rnd()*60,y+1+rnd()*60,2,2)}}},256,256);
  const stone=canvasTex((g,w,h)=>{g.fillStyle='#6e6456';g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let x=-rnd()*30;x<w;){const l=24+rnd()*40,v=(rnd()-.5)*44|0;g.fillStyle=`rgb(${168+v},${150+v},${118+v})`;g.fillRect(x+1,j*32+1,l-2,29);x+=l}},256,256);
  const gr=M('#e6b4a8',{map:tile,roughness:.38,metalness:.04}),st=M('#ffffff',{map:stone,roughness:.92}),cap=M('#a8997c',{roughness:.85}),soil=M('#4a3a2a',{roughness:1});
  const C=[[9.4,8],[9.4,17],[19,8],[19,17]].map(c=>H(...tkW(...c))),lo=Math.min(...C)-.3,y0=H(...tkW(9.4,12.5))+.21,top=Math.max(y0+.3,Math.max(...C)+.06);
  // коробка по осям площадки с метрической развёрткой
  const slab=(q0,q1,r0,r1,ya,yb,mat,sc=2.4)=>{const w=r1-r0,h=yb-ya,d=q1-q0,geo=new THREE.BoxGeometry(w,h,d),uv=geo.attributes.uv,dim=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<uv.count;i++){const[a,b]=dim[i>>2];uv.setXY(i,uv.getX(i)*a/sc,uv.getY(i)*b/sc)}
   const m=new THREE.Mesh(geo,mat),[x,z]=tkW((q0+q1)/2,(r0+r1)/2);m.position.set(x,(ya+yb)/2,z);m.rotation.y=tkFace;m.castShadow=m.receiveShadow=true;scene.add(m);return m};
  slab(9.75,19,8,17,lo,top,gr);slab(9.4,9.75,8,17,lo,(y0+top)/2,gr);
  // стенка-клумба из слоистого камня с красными цветами; низкий борт вдоль правого края площадки
  const wy=top+.42;
  for(const[q0,q1,r0,r1]of[[9.4,9.75,17,23.6],[12.65,13,17.35,23.6],[9.75,13,23.25,23.6],[9.75,19,17,17.35]]){slab(q0,q1,r0,r1,lo,wy,st,1.6);slab(q0-.04,q1+.04,r0-.04,r1+.04,wy,wy+.09,cap,1.6)}
  slab(9.75,12.65,17.35,23.25,lo,wy-.04,soil);
  {const lv=[],fl=[];for(let i=0;i<260;i++){const[x,z]=tkW(9.95+rnd()*2.5,17.55+rnd()*5.5);lv.push([x,wy+.03,z,rnd()*6.28,.15,.1,.15]);if(i%3)fl.push([x+rnd()*.1-.05,wy+.16+rnd()*.08,z,0,.055,.09,.055])}
   inst(new THREE.IcosahedronGeometry(1,0),M('#3f6a30',{roughness:.95}),lv.filter((_,i)=>i%5>1),false);inst(new THREE.IcosahedronGeometry(1,0),M('#3a2b31',{roughness:.9}),lv.filter((_,i)=>i%5<2),false);const fm=M('#c92a1c',{roughness:.8});inst(new THREE.IcosahedronGeometry(1,0),fm,fl,false);nightHooks.push(()=>fm.color.set(flowerOn?'#c92a1c':'#6a5646'))}
  const mx=tkW(15,12.6)[0],mz=tkW(15,12.6)[1],face=tkFace;const g=new THREE.Group();const bz=M('#4d3d2c',{metalness:.75,roughness:.38}),rock=M('#414b43',{roughness:.55,metalness:.45,flatShading:true}),gran=M('#7e3632',{roughness:.3,metalness:.15});
  for(const[x,y,z,sx,sy,sz,r]of[[0,.3,0,.85,.42,.65,.3],[.6,.22,.15,.55,.3,.45,1.1],[1.05,.16,.3,.4,.2,.35,2],[-.55,.2,-.05,.45,.28,.45,.8],[0,.55,-.05,.55,.2,.45,1.7]]){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),rock);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=r;g.add(m)}
  const f=new THREE.Group();f.position.y=.62;g.add(f);
  const dg=new THREE.LatheGeometry([[.47,0],[.4,.22],[.31,.6],[.23,1],[.165,1.3],[.19,1.42],[.215,1.52],[.22,1.62],[.14,1.7],[.06,1.73]].map(p=>new THREE.Vector2(...p)),48);
  {const p=dg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),k=1+.11*Math.sin(a*13)*Math.max(0,1-y/1.3);p.setXYZ(i,x*k,y,z*k*(y>1.3?.72:.85))}dg.computeVertexNormals()}
  f.add(new THREE.Mesh(dg,bz));
  {const t=new THREE.Mesh(new THREE.ConeGeometry(.24,1.1,16),bz);t.position.set(.27,.56,-.1);t.rotation.z=.34;t.scale.z=.55;f.add(t)}
  blob(f,[0,1.33,0],.17,[1,.3,.8],bz);limb(f,[0,1.68,0],[0,1.83,.01],.055,.048,bz);blob(f,[0,1.94,.02],.125,[.9,1.15,.95],bz);blob(f,[0,2,-.03],.14,[1,1,1],bz);blob(f,[0,1.93,-.14],.085,[1,1,1],bz);
  for(let i=0;i<9;i++){const t=i/8;blob(f,[.12+.07*Math.sin(t*3),1.86-t*.55,-.02+.16*t],.052-.02*t,[1,1.3,1],bz)}
  limb(f,[.2,1.6,0],[.36,1.3,.08],.075,.055,bz);limb(f,[.36,1.3,.08],[.1,1.62,.24],.052,.033,bz);blob(f,[.1,1.64,.25],.042,[1,1.2,.8],bz);
  limb(f,[-.2,1.6,0],[-.38,1.3,.02],.075,.055,bz);limb(f,[-.38,1.3,.02],[-.57,1.1,.2],.052,.028,bz);blob(f,[-.59,1.08,.22],.038,[1,1,1.4],bz);
  place(bake(g),mx,mz,top-H(mx,mz),face);
  blockFoot(mx,mz,1.7,8);
   
  {const p1pl=canvasTex((c,w,h)=>{c.fillStyle='#a7a594';c.fillRect(0,0,w,h);c.fillStyle='#4b4d3f';c.beginPath();c.moveTo(14,14);c.lineTo(w-14,14);c.lineTo(w-60,110);c.lineTo(w-130,220);c.lineTo(w-110,h-40);c.lineTo(14,h-24);c.fill();
    c.fillStyle='#e4e0c8';c.textAlign='right';c.font='600 28px "Golos Text",sans-serif';c.fillText('Валентина Толкунова',w-30,46);c.font='500 24px "Golos Text",sans-serif';c.fillText('«Песня о родном крае»',w-30,78);
    // сами строки не переписываем: издалека читаются как ряды букв
    let q=7;const r=()=>(q=(q*48271)%2147483647)/2147483647;for(let j=0;j<8;j++){let x=30;const e=w-190+r()*70;while(x<e){const l=12+r()*46;for(let k=0;k<l;k+=9)c.fillRect(x+k,108+j*30+r()*3,6,12+r()*4);x+=l+13}}
    c.strokeStyle='#d8d5bf';c.lineWidth=7;c.strokeRect(7,7,w-14,h-14)},512,352,true,false);
   const[x,z]=tkW(12.55,12.25);const m=new THREE.Mesh(new THREE.BoxGeometry(1.2,.04,.83),M('#77776a',{metalness:.5,roughness:.45}));m.position.set(x,top+.02,z);m.rotation.y=face;m.receiveShadow=true;scene.add(m);
   const p=new THREE.Mesh(new THREE.PlaneGeometry(1.17,.8),M('#ffffff',{map:p1pl,metalness:.3,roughness:.45}));p.rotation.set(-Math.PI/2,face,0,'YXZ');p.position.set(x,top+.043,z);p.receiveShadow=true;scene.add(p)}
  {const wet=M('#5a2c26',{roughness:.06,metalness:.55}),rim=M('#3a1d1a',{roughness:.5});
   slab(13.3,14.4,12.45,13.85,top,top+.006,wet);
   for(const[q0,q1,r0,r1]of[[13.24,13.3,12.39,13.91],[14.4,14.46,12.39,13.91],[13.3,14.4,12.39,12.45],[13.3,14.4,13.85,13.91]])slab(q0,q1,r0,r1,top,top+.022,rim);
   const V=(q,r,y)=>{const[x,z]=tkW(q,r);return new THREE.Vector3(x,y,z)};
   const jet=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(14.45,13.3,top+.36),V(14.12,13.3,top+.35),V(13.98,13.3,top+.01)),12,.022,5),new THREE.MeshStandardMaterial({color:0xeaf6ff,emissive:0x7f9fb0,emissiveIntensity:.25,roughness:.1,transparent:true,opacity:.6,depthWrite:false}));
   const foam=new THREE.Mesh(new THREE.RingGeometry(.04,.13,14),jet.material);foam.rotation.x=-Math.PI/2;foam.position.copy(V(13.98,13.3,top+.012));scene.add(jet,foam);
   nightHooks.push(()=>{jet.visible=foam.visible=flowerOn&&!curW?.snow})}
  {const p1nm=canvasTex((c,w,h)=>{c.fillStyle='#4a4536';c.fillRect(0,0,w,h);c.strokeStyle='#b7ab85';c.lineWidth=5;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#e6dcb8';c.textAlign='center';c.font='600 33px "Golos Text",sans-serif';c.fillText('НАРОДНАЯ АРТИСТКА',w/2,48);c.fillText('ВАЛЕНТИНА ТОЛКУНОВА',w/2,94)},448,120,true,false);
   const p=new THREE.Mesh(new THREE.PlaneGeometry(.78,.21),M('#ffffff',{map:p1nm,metalness:.4,roughness:.4}));const[x,z]=tkW(14.29,12.55);p.position.set(x,top+.3,z);p.rotation.set(-.3,face,0,'YXZ');scene.add(p)}
  // p1: низкая стенка из слоистого камня вдоль левого края площадки (со стороны «Продуктов»), за камнем юкка и круглый куст
  slab(9.75,17,7.62,8,lo,top+.34,st,1.6);slab(9.71,17.04,7.58,8.04,top+.34,top+.42,cap,1.6);
  {const[yx,yz]=tkW(20.5,12),yL=[];for(let i=0;i<46;i++){const a=i*2.39996,t=.15+(i%9)/9*.95,l=.62;yL.push([yx,H(yx,yz)+.28,yz,a,t,l])}
   const g=new THREE.ConeGeometry(.045,1,4);g.translate(0,.5,0);const im=new THREE.InstancedMesh(g,M('#5d7c46',{roughness:.8}),yL.length),o=new THREE.Object3D();o.rotation.order='YXZ';
   yL.forEach(([x,y,z,a,t,l],i)=>{o.position.set(x,y,z);o.rotation.set(t,a,0);o.scale.set(1,l,.45);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;scene.add(im);
   const[bx,bz]=tkW(20.5,13.3);const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),M('#3c5f2d',{roughness:.95,flatShading:true}));b.position.set(bx,H(bx,bz)+.38,bz);b.castShadow=true;scene.add(b)}
  // чёрные фонари с двумя плафонами, скамейки, урны
  const iron=M('#17181b',{metalness:.6,roughness:.4}),lm=GM('#f6eed8',0xffe0a8,4);for(const[q,r]of[[11,6.1],[20.6,8.4],[20.6,18.2]]){const[x,z]=tkW(q,r);const l=new THREE.Group();limb(l,[0,0,0],[0,3.3,0],.09,.05,iron);limb(l,[-.42,3.15,0],[.42,3.15,0],.03,.03,iron,5);for(const d of[-.42,.42]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.17,.1,.32,6),lm);b.position.set(d,3.38,0);l.add(b);const c=new THREE.Mesh(new THREE.ConeGeometry(.21,.16,6),iron);c.position.set(d,3.62,0);l.add(c)}place(l,x,z,0,face)}
  for(const[q,r]of[[20.2,10],[20.2,15],[14.2,20.3]]){const[x,z]=tkW(q,r);benchAt(x,z,face,false);const[ux,uz]=tkW(q,r+1.45);const u=new THREE.Mesh(new THREE.CylinderGeometry(.2,.17,.62,10),iron);u.position.set(ux,H(ux,uz)+.31,uz);u.castShadow=true;scene.add(u)}
  // кусты-туи позади
  {const L=[];for(const[q,r,h]of[[21,16.5,1.5],[21.4,7,1],[13.8,22.2,1.2]]){const[x,z]=tkW(q,r);L.push([x,H(x,z)+h*.5,z,0,h*.36,h,h*.36])}inst(new THREE.ConeGeometry(1,1,9),M('#35582f',{roughness:.95}),L)}
  // газон вокруг площадки (деревья растут прямо из него) и живая изгородь у дороги
  {const lm2=areaMats.grass||M('#6f8a48',{roughness:1});for(const Q of[[[9.35,5.5],[9.35,8],[24.5,8],[24.5,5.5]],[[19,8],[19,17.35],[26,17.35],[26,8]],[[13,17.35],[13,27],[26,27],[26,17.35]],[[9.35,23.6],[9.35,27],[13,27],[13,23.6]]]){const B=mkB();drapedPoly(Q.map(c=>tkW(...c)),.11,2.5,7,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),lm2);me.receiveShadow=true;scene.add(me)}}
  {const core=[],leaf=[];for(let r=8.6;r<27;r+=1){const[x,z]=tkW(5.65,r+.5);core.push([x,H(x,z)+.5,z,face,1.04,.74,.82]);for(let i=0;i<120;i++){const a=(rnd()-.5)*1,b=(rnd()-.5)*.9,side=rnd();const[px,pz]=tkW(5.65+(side<.3?.45:side<.6?-.45:b),r+.5+a);const py=side<.6?.16+rnd()*.72:.87+rnd()*.08;leaf.push([px,H(px,pz)+py,pz,rnd()*6.28,.09,.07,.09])}}
   inst(new THREE.BoxGeometry(1,1,1),M('#3d5a27',{roughness:1}),core);inst(new THREE.IcosahedronGeometry(1,0),M('#64893a',{roughness:.9}),leaf,false)}
  // деревья сажает и белит flora
  for(const[k,q,r,h]of[['maple',5.6,-14,11],['maple',5.6,-5,12],['maple',5.6,7,12],['birch',12.6,6.8,9],['birch',17,6.6,10],['birch',23,6.9,9],['willow',23.5,11.5,8],['birch',24,15.5,10],['spruce',23,20,7],['birch',12,21.5,9],['birch',17.5,23,9],['maple',5.6,29,10]])(globalThis.floraSpots??=[]).push([k,...tkW(q,r),h])}
}
const extraTrees=extraTreesG;

export {AF};
