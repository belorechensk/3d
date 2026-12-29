// Спорткомплекс «Химик» и гимназия
import {THREE} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB,offsetLine} from '../core/draping.js';
import {tileTex} from '../core/surfaces.js';
import {disc,ribbon} from '../roads/roads.js';
import {paverTex} from '../roads/street-plan.js';
import {asphM,markM,roadMat,walkM} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,M,pave} from '../landmarks/common.js';
import {benchAt,globeAt} from '../landmarks/street-furniture.js';
import {gymMaterials} from './school-photo-materials.js';
import {bake} from '../park/figures.js';



{const hkO=[290,958.5],hkR=Math.atan2(.813,-.583);
 const at=(u,v)=>[hkO[0]-.583*u+.813*v,hkO[1]-.813*u-.583*v];
 const HK=new THREE.Group();const base=Math.max(...[-22,-12,-6,0,6,12,19].map(u=>H(...at(u,3))))+.12;
 const G=new THREE.Group();G.position.set(hkO[0],base,hkO[1]);G.rotation.y=hkR;HK.add(G);
 const low=Math.min(...[-27,-12,0,12,21].flatMap(u=>[-11,0,6].map(v=>H(...at(u,v)))))-base-.4;
 const wall=GM('#eec08a','#7a4e2c',.16),brown=M('#4a352b',{roughness:.6}),frame=M('#2b2422',{roughness:.5,metalness:.4}),
  wallR=wall.roughness=.85,steel=M('#c9ced3',{metalness:.85,roughness:.3}),white=M('#e9ebec',{roughness:.6}),blue=M('#16307a',{roughness:.45,metalness:.25}),
  granite=M('#5c3d35',{roughness:.55}),yellow=M('#e3c51f',{roughness:.6}),green=M('#2f7d3c',{roughness:.9}),dark=M('#2c2f33',{roughness:.6,metalness:.4}),roofM=M('#6f6b66',{roughness:.9});
 const add=(m,p=G)=>{p.add(m);return m};
 const box=(w,h,d,mt,x,y,z,ry=0,p=G)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);b.position.set(x,y,z);b.rotation.y=ry;return add(b,p)};
 const plane=(w,h,mt,x,y,z,ry=0,p=G)=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);b.position.set(x,y,z);b.rotation.y=ry;return add(b,p)};
 const rod=(a,b,r,mt,p=G)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),l=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,6),mt);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return add(m,p)};
 // призма по плану [u,v]
 const prism=(P,y0,y1,mt,p=G)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(P.map(q=>new THREE.Vector2(q[0],-q[1]))),{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mt);m.position.y=y0;return add(m,p)};
 // рёбра плана (обход: фасад слева направо): середина, поворот наружу, длина
 const edges=P=>P.map((a,i)=>{const b=P[(i+1)%P.length],du=b[0]-a[0],dv=b[1]-a[1],L=Math.hypot(du,dv),r=Math.atan2(-dv,du);const nx=Math.sin(r),nz=Math.cos(r);
  return{L,r,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,at:(t,o=0)=>[(a[0]+b[0])/2+du/L*t+nx*o,(a[1]+b[1])/2+dv/L*t+nz*o]}});
 const belt=(E,y,h,d,mt,skip=[])=>E.forEach((e,i)=>{if(skip.includes(i))return;const[x,z]=e.at(0,d/2-.04);box(e.L+d*.8,h,d,mt,x,y,z,e.r)});

 /* --- передний корпус: два этажа остекления и верхний этаж, срезанные углы --- */
 const LO=[[-25,-3.5],[-21,0],[15.6,0],[19,-2.8],[19,-11.5],[-25,-11.5]],UP=[[-25,-5.6],[-18.5,0],[15.6,0],[19,-2.8],[19,-11.5],[-25,-11.5]];
 const EL=edges(LO),EU=edges(UP);
 prism(LO,low,9.3,wall);prism(UP,9.3,11.6,wall);
 prism(UP,11.6,11.66,roofM);prism([[-24.9,-3.6],[-21,-.1],[-18.6,-.1],[-24.9,-5.4]],9.3,9.36,roofM);
 belt(EL,8.05,.34,.3,wall);belt(EL,8.27,.1,.36,brown);belt(EL,9.3,.14,.2,brown);
 belt(EU,11.45,.34,.3,wall,[4]);belt(EU,11.68,.14,.42,brown);
 // дикий камень цоколя
 const stoneT=canvasTex((g,w,h)=>{g.fillStyle='#6f6253';g.fillRect(0,0,w,h);let s=5;const R=()=>(s=s*16807%2147483647)/2147483647;
  for(let y=0;y<h;y+=32)for(let x=(y/32%2)*-20;x<w;){const W=26+R()*40;g.fillStyle=['#a89474','#8d7d66','#b3a183','#97826a','#7f7464'][R()*5|0];g.beginPath();g.moveTo(x+4,y+3+R()*5);g.lineTo(x+W*.6,y+2+R()*4);g.lineTo(x+W-3,y+5+R()*6);g.lineTo(x+W-5-R()*5,y+28);g.lineTo(x+3+R()*7,y+29);g.closePath();g.fill();x+=W}},256,128,true,true);
 const stoneM=(rx,ry)=>{const t=stoneT.clone();t.repeat.set(rx,ry);t.needsUpdate=true;return M('#ffffff',{map:t,roughness:.95})};
 const st1=stoneM(1/2.4,1/1.2);
 const skin=(w,h,mt,x,y,z,ry)=>{const g=new THREE.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w,a.getY(i)*h);const m=new THREE.Mesh(g,mt);m.position.set(x,y,z);m.rotation.y=ry;return add(m)};
 [EL[0],EL[2],EL[3],EL[5]].forEach(e=>{const[x,z]=e.at(0,.12);skin(e.L+.1,1.5-low,st1,x,(1.5+low)/2,z,e.r);const[a,b]=e.at(0,.08);box(e.L+.2,.1,.16,brown,a,1.52,b,e.r)});
 {const e=EL[1];[[-21,-6.6],[6.6,15.6]].forEach(([a,b])=>{skin(b-a,1.5-low,st1,(a+b)/2,(1.5+low)/2,.12,0);box(b-a,.1,.16,brown,(a+b)/2,1.52,.08)})}

 /* --- витражи: синее стекло с белыми треугольниками-горами --- */
 const glassT=(w,h,seed0,warm,lights)=>{const W=Math.round(w*48),Hh=Math.round(h*48),cols=Math.max(2,Math.round(w/1.05)),rows=Math.max(2,Math.round(h/1.0));
  const draw=night=>canvasTex((g)=>{let s=seed0*977+13;const R=()=>(s=s*16807%2147483647)/2147483647;
   if(night){g.fillStyle='#000';g.fillRect(0,0,W,Hh);const gr=g.createLinearGradient(0,0,0,Hh);gr.addColorStop(0,'#0c1526');gr.addColorStop(1,warm?'#a8713f':'#4f5d74');g.fillStyle=gr;g.fillRect(0,0,W,Hh);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)if(R()<.45){g.fillStyle=j>rows/2?(warm||R()<.5?'#ffcf94':'#b9cbe6'):'#22355a';g.globalAlpha=.3+R()*.4;g.fillRect(i*W/cols,j*Hh/rows,W/cols,Hh/rows);g.globalAlpha=1}
    if(lights){g.fillStyle='#ffe2a8';for(let i=0;i<150;i++)g.fillRect(R()*W,Hh*.6+R()*Hh*.4,3,3);g.fillStyle='#ff9a3a';for(let i=0;i<3;i++){g.beginPath();g.arc((i+.7)*W/3.3,Hh*.68,9,0,7);g.fill()}}}
   else{const gr=g.createLinearGradient(0,0,0,Hh);gr.addColorStop(0,'#1d3f7e');gr.addColorStop(.45,'#3f74b8');gr.addColorStop(.62,'#8fadc9');gr.addColorStop(1,'#a7b4bd');g.fillStyle=gr;g.fillRect(0,0,W,Hh);
    if(h>3){// горы: два ряда треугольников
     [[.56,'rgba(70,135,205,.85)',.3],[.66,'rgba(226,236,244,.9)',.26]].forEach(([y,c,ph],k)=>{g.fillStyle=c;let x=-R()*60;while(x<W){const bw=70+R()*90,ht=Hh*ph*(.55+R()*.6);g.beginPath();g.moveTo(x,Hh*(y+.03));g.lineTo(x+bw/2,Hh*(y+.03)-ht);g.lineTo(x+bw,Hh*(y+.03));g.fill();x+=bw*.7}g.fillRect(0,Hh*(y+.02),W,Hh*(k?.07:.04))});}
    g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(W*.2,0);g.lineTo(W*.42,0);g.lineTo(W*.1,Hh);g.lineTo(0,Hh);g.lineTo(0,Hh*.6);g.fill()}
   g.fillStyle=night?'#000':'#2a2524';for(let i=0;i<=cols;i++)g.fillRect(Math.min(W-6,Math.max(0,i*W/cols-3)),0,6,Hh);for(let j=0;j<=rows;j++)g.fillRect(0,Math.min(Hh-6,Math.max(0,j*Hh/rows-3)),W,6)},W,Hh,true,false);
  const m=GM('#ffffff','#ffffff',lights?.26:.09);m.map=draw(false);m.emissiveMap=draw(true);m.roughness=.16;m.metalness=.35;return m};
 // окно на ребре: t — смещение вдоль ребра от середины
 const win=(e,t,w,y0,y1,mt)=>{const[x,z]=e.at(t,.02);box(w+.22,y1-y0+.22,.08,frame,x,(y0+y1)/2,z,e.r);const[a,b]=e.at(t,.075);plane(w,y1-y0,mt,a,(y0+y1)/2,b,e.r);const[c,d]=e.at(t,.12);box(w+.4,.1,.2,brown,c,y0-.14,d,e.r)};
 // нижние два этажа (EL[1] — фасад, середина u=-2.7)
 const F=EL[1],U=u=>u-F.x;
 win(F,U(-18.45),3.9,1.7,7.6,glassT(3.9,5.9,1,true,true));win(F,U(-13.5),4.5,1.7,7.6,glassT(4.5,5.9,2));win(F,U(-8.3),4.6,1.7,7.6,glassT(4.6,5.9,3));
 win(F,U(8.85),5.1,1.7,7.6,glassT(5.1,5.9,4));win(F,U(14.05),2.9,1.7,7.6,glassT(2.9,5.9,5));
 win(EL[0],0,4,1.7,7.6,glassT(4,5.9,6,true,true));win(EL[2],0,3.4,1.7,7.6,glassT(3.4,5.9,7));
 // верхний этаж
 const upM=[1.8,4.4,2.1,5,2.3].map((w,i)=>glassT(w,1.4,11+i));const F2=EU[1],U2=u=>u-F2.x;
 [[-16.9,1.8,0],[-13.2,4.4,1],[-7.9,4.4,1],[-3.9,2.1,2],[4.4,2.1,2],[8.9,5,3],[13.6,2.3,4]].forEach(([u,w,k])=>win(F2,U2(u),w,9.6,11,upM[k]));
 win(EU[0],-1.9,3.4,9.6,11,upM[1]);win(EU[2],0,3.3,9.6,11,upM[1]);
 // боковые и задняя стены
 const sm=glassT(1.3,2.7,21),sm2=glassT(1.3,1.4,22);
 [EL[5],EL[3]].forEach(e=>[-1.8,1.4].forEach(t=>{const s=e===EL[5]?t:t-.2;win(e,s,1.3,2.1,4.8,sm);win(e,s,1.3,5.3,7.8,sm);win(e,s,1.3,9.6,11,sm2)}));
 {const[x,z]=EL[5].at(-3.3,.3);box(1.3,2.3,.1,dark,x,2.65,z-0,EL[5].r);const[a,b]=EL[5].at(-3.3,.7);box(2,.16,1.3,brown,a,4,b,EL[5].r)}
 // труба вентиляции и лесенка на крыше
 rod([-19,11.6,-7],[-19,13,-7],.22,dark);rod([-19,13,-7],[-19,13.15,-7],.42,dark);

 /* --- гранёная стеклянная башня, козырёк-шапка и пирамидка --- */
 prism([[-4.7,-6.2],[4.7,-6.2],[4.7,-.3],[-4.7,-.3]],11.5,14.4,wall);
 prism([[-3.2,-.4],[3.2,-.4],[3.2,0],[0,1.8],[-3.2,0]],5.4,14.4,frame);
 const tw=Math.hypot(3.2,1.8),tm=[glassT(tw,8.8,31),glassT(tw,8.8,32)];
 [-1,1].forEach((s,i)=>{const nx=s*1.8/tw,nz=3.2/tw;plane(tw-.05,8.8,tm[i],s*1.6+nx*.06,9.9,.9+nz*.06,s*Math.atan2(1.8,3.2))});
 box(.16,8.9,.16,frame,0,9.9,1.86);
 const CAP=[[-4.9,-6.4],[-4.9,.3],[0,2.9],[4.9,.3],[4.9,-6.4]];
 prism(CAP,14.4,15.8,wall);const EC=edges([[-4.9,.3],[0,2.9],[4.9,.3],[4.9,-6.4],[-4.9,-6.4]]);belt(EC,14.42,.12,.14,brown);belt(EC,15.82,.16,.22,brown);
 {const c=new THREE.Mesh(new THREE.ConeGeometry(2.6,1.8,4),M('#5d6b78',{metalness:.6,roughness:.35}));c.position.set(0,16.75,-1.6);c.rotation.y=0;add(c)}
 [-4.95,-5.45].forEach(x=>rod([x,11.6,-3],[x,16.2,-3],.04,dark));for(let y=12;y<16;y+=.4)rod([-4.95,y,-3],[-5.45,y,-3],.025,dark);

 /* --- вход: двери, синий козырёк с надписью, логотип, кондиционеры --- */
 const doors=canvasTex((g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#44586a');gr.addColorStop(1,'#7e909a');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#17191b';for(let x=0;x<=w;x+=w/12)g.fillRect(x-4,0,8,h);g.fillRect(0,0,w,10);g.fillRect(0,h*.24,w,8);g.fillStyle='#c9ced3';[4,5,7,8].forEach(i=>g.fillRect(i*w/12+(i%2?-18:12),h*.55,6,40));g.fillStyle='#2456b8';g.fillRect(w*.47,h*.34,w*.055,h*.2)},1024,220,true,false);
 const doorsN=canvasTex((g,w,h)=>{g.fillStyle='#ffdcaa';g.fillRect(0,0,w,h);g.fillStyle='#000';for(let x=0;x<=w;x+=w/12)g.fillRect(x-4,0,8,h);g.fillRect(0,h*.24,w,8)},1024,220,true,false);
 const dM=GM('#ffffff','#ffffff',.32);dM.map=doors;dM.emissiveMap=doorsN;dM.roughness=.2;dM.metalness=.3;
 plane(10.6,2.5,dM,0,2.77,.09);
 prism([[-5.5,0],[-5.5,2.4],[-1.3,2.4],[0,3],[1.3,2.4],[5.5,2.4],[5.5,0]].reverse(),4,5.35,blue);
 const word=(t,w)=>{const tx=canvasTex((g,W,h)=>{g.fillStyle='#16307a';g.fillRect(0,0,W,h);g.fillStyle='#fff';g.font='800 104px "Golos Text",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,W/2,h/2+4,W-30)},768,160,true,false);const m=GM('#ffffff','#ffffff',.55);m.map=m.emissiveMap=tx;return[m,w]};
 [['СПОРТИВНЫЙ',-3.4],['КОМПЛЕКС',3.4]].forEach(([t,u])=>{const[m,w]=word(t,3.9);plane(w,.82,m,u,4.68,2.43)});
 const logo=canvasTex((g,w,h)=>{g.clearRect(0,0,w,h);g.lineJoin='round';g.lineCap='round';
  const stroke=(pts,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();pts();g.stroke()};
  const X=()=>{g.moveTo(40,278);g.quadraticCurveTo(150,200,292,78)},Y=()=>{g.moveTo(112,96);g.quadraticCurveTo(150,160,196,232)};
  stroke(X,'#fff',54);stroke(Y,'#fff',52);g.save();g.font='italic 800 150px "Golos Text",sans-serif';g.textBaseline='alphabetic';g.strokeStyle='#fff';g.lineWidth=26;g.strokeText('имик',232,236,520);g.fillStyle='#d8212b';g.fillText('имик',232,236,520);g.restore();
  stroke(X,'#d8212b',32);stroke(Y,'#d8212b',30);g.fillStyle='#fff';g.beginPath();g.arc(196,62,38,0,7);g.fill();g.fillStyle='#1d3f9e';g.beginPath();g.arc(196,62,26,0,7);g.fill()},768,320,true,false);
 const lm=GM('#ffffff','#ffffff',.55);lm.map=lm.emissiveMap=logo;lm.transparent=true;lm.alphaTest=.4;
 plane(5,2.08,lm,.1,6.25,2.5);[-1.2,1.4].forEach(x=>rod([x,5.35,2.42],[x,6,2.42],.04,dark));
 const fan=canvasTex((g,w,h)=>{g.fillStyle='#e6e8e6';g.fillRect(0,0,w,h);g.fillStyle='#3a3f42';[h*.28,h*.72].forEach(y=>{g.beginPath();g.arc(w*.45,y,w*.34,0,7);g.fill();g.strokeStyle='#c9ccca';g.lineWidth=3;for(let r=8;r<w*.34;r+=9){g.beginPath();g.arc(w*.45,y,r,0,7);g.stroke()}});g.fillStyle='#8cc63f';g.fillRect(w*.72,6,w*.24,14)},96,128,true,false);
 const fanM=M('#ffffff',{map:fan,roughness:.6});
 [-4.45,-3.3,3.3,4.45].forEach(u=>{box(.95,1.25,.4,white,u,6,.3);plane(.9,1.2,fanM,u,6,.505)});
 // Coffee Story
 const cs=canvasTex((g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#141110';g.fillRect(0,32,w,h-64);g.font='700 92px "Golos Text",sans-serif';g.textBaseline='middle';g.textAlign='left';g.fillStyle='#ffd98a';g.fillText('Coffee',26,h/2+4,320);
  g.fillStyle='#e8392f';g.fillText('S',486,h/2+4);g.fillStyle='#fff';g.fillText('tory',544,h/2+4,190);g.fillStyle='#f3e2b4';g.beginPath();g.arc(420,h/2,62,0,7);g.fill();g.fillStyle='#4a2c18';g.beginPath();g.arc(413,h/2+4,28,0,3.1416);g.fill();g.fillRect(385,h/2-2,56,8);g.strokeStyle='#4a2c18';g.lineWidth=7;g.beginPath();g.arc(444,h/2+12,12,-1.6,1.6);g.stroke();g.beginPath();g.moveTo(402,h/2-12);g.quadraticCurveTo(392,h/2-26,406,h/2-38);g.moveTo(424,h/2-12);g.quadraticCurveTo(414,h/2-26,428,h/2-38);g.stroke()},768,160,true,false);
 const csm=GM('#ffffff','#ffffff',.55);csm.map=csm.emissiveMap=cs;csm.transparent=true;csm.alphaTest=.4;plane(4.5,.94,csm,-18.45,4.3,.24);

 /* --- лестница с зелёной дорожкой, пандус, перила --- */
 const rise=.15,tread=.34,LAND=1.5,N=10;
 box(13.2,1.5-low,LAND,granite,0,(1.5+low)/2,LAND/2);
 for(let i=0;i<N-1;i++){const top=1.5-rise*(i+1),v=LAND+tread*i+tread/2;box(13.2,top-low,tread,granite,0,(top+low)/2,v);
  box(2.5,.02,tread+.01,green,-3.9,top+.012,v);box(2.5,rise,.012,green,-3.9,top-rise/2+.01,v+tread/2+.006);box(13.2,.035,.07,i===N-2?yellow:M('#8a6d62'),0,top+.005,v+tread/2-.03)}
 box(2.5,.02,LAND,green,-3.9,1.512,LAND/2);
 const zEnd=LAND+tread*(N-1);box(13.2,.05,.18,yellow,0,.03,zEnd+.09);
 const rail=(pts)=>{// pts — [u,высота пола,v]
  for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k];[1,.6].forEach(h=>rod([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],h===1?.045:.028,steel));
   const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/1.3));for(let i=0;i<=n;i++){const t=i/n,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),z=lerp(a[2],b[2],t);rod([x,y-.05,z],[x,y+1,z],.028,steel)}}};
 [-6.5,-2.2,-.7,1.5,6.5].forEach(u=>rail([[u,1.5,.5],[u,1.5,LAND],[u,.1,zEnd]]));
 // пандус слева вдоль фасада и площадка справа
 const wedge=(u0,y0,u1,y1,v0,v1)=>{const s=new THREE.Shape([[u0,low],[u1,low],[u1,y1],[u0,y0]].map(q=>new THREE.Vector2(...q)));const g=new THREE.ExtrudeGeometry(s,{depth:v1-v0,bevelEnabled:false});const m=new THREE.Mesh(g,stoneM(1/2.4,1/1.2));m.position.z=v0;add(m)};
 wedge(-19.5,.05,-9,1.5,.12,2.1);wedge(-9,1.5,-6.6,1.5,.12,2.1);
 rail([[-19.5,.05,2.02],[-9,1.5,2.02],[-6.6,1.5,2.02]]);rail([[-19,.1,.35],[-9,1.5,.35],[-6.7,1.5,.35]]);
 wedge(6.6,1.5,10.4,1.5,.12,1.9);wedge(10.4,1.5,11.6,.3,.12,1.9);rail([[6.6,1.5,1.82],[10.4,1.5,1.82],[11.6,.3,1.82]]);

 /* --- флаги, фонари, туи, кусты, доски у входа --- */
 const gy=(u,v)=>H(...at(u,v))-base+.08;
 [[13,['#ffffff','#ffffff','#2f7fd0']],[14.4,['#ffffff','#1c47a8','#d52b1e']],[15.8,['#2257b0','#b31b34','#b31b34','#2a7a3a']]].forEach(([u,c])=>{const y=gy(u,5);
  box(.9,.1,.9,white,u,y+.04,5,.78);rod([u,y,5],[u,y+7,5],.05,white);const f=canvasTex((g,w,h)=>{c.forEach((col,i)=>{g.fillStyle=col;g.fillRect(0,i*h/c.length,w,h/c.length+1)});if(c.length===4){g.fillStyle='#e6c265';g.beginPath();g.arc(w/2,h*.45,12,0,7);g.fill()}},96,64,true,false);
  const fm=M('#ffffff',{map:f,side:THREE.DoubleSide,roughness:.8});const p=plane(.75,1.5,fm,u+.36,y+6,5);p.rotation.z=-.1});
 const lampG=GM('#fff1d0',0xffd9a0,1.6);
 const post=(u,v)=>{(globalThis.nt2Posts??=[]).push(at(u,v));/* nt2 */const y=gy(u,v);rod([u,y,v],[u,y+3.9,v],.07,dark);box(.3,.35,.3,dark,u,y+.17,v);rod([u-.45,y+3.5,v],[u+.45,y+3.5,v],.035,dark);[-.45,.45].forEach(d=>{box(.26,.36,.26,lampG,u+d,y+3.75,v);const c=new THREE.Mesh(new THREE.ConeGeometry(.24,.22,4),dark);c.position.set(u+d,y+4.04,v);c.rotation.y=.78;add(c)})};
 post(-8.2,7);post(9,7);post(-21,7);
 const thM=M('#2c5230',{roughness:1}),shM=M('#4d6b34',{roughness:1}),redSh=M('#7a4a2c',{roughness:1});
 const cone=new THREE.ConeGeometry(.6,2,9),ball=new THREE.IcosahedronGeometry(.45,1);
 const thuja=(u,v,s=1)=>{const m=new THREE.Mesh(cone,thM);m.position.set(u,gy(u,v)+s,v);m.scale.setScalar(s);add(m)};
 [[-19,8.3,1],[-12.5,8.5,.85],[-8.8,8.4,1],[17,3.6,1.15],[-21.8,3,1]].forEach(a=>thuja(...a));
 [-17.4,-15.8,-14.4,-11,-10.2].forEach((u,i)=>{const m=new THREE.Mesh(ball,i%2?redSh:shM);m.position.set(u,gy(u,8.6)+.3,8.6);m.scale.set(1,.75,1);add(m)});
 [[-7.2,7.6,.25],[-6.3,7.9,-.2]].forEach(([u,v,r])=>{const y=gy(u,v);box(.75,1.15,.06,dark,u,y+.65,v,r);box(.62,.8,.02,M('#2e3b32'),u,y+.75,v+.045,r)});
 // пешеходный знак и жёлтая тактильная полоса у бордюра
 {const u=1.2,v=11.4,y=gy(u,v);rod([u,y,v],[u,y+3,v],.05,dark);const s=canvasTex((g,w,h)=>{g.fillStyle='#1c62c4';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.moveTo(w/2,12);g.lineTo(w-12,h-16);g.lineTo(12,h-16);g.fill();g.strokeStyle='#111';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(66,54);g.lineTo(62,78);g.lineTo(48,98);g.moveTo(62,78);g.lineTo(78,98);g.moveTo(50,70);g.lineTo(78,68);g.stroke();g.fillStyle='#111';g.beginPath();g.arc(68,44,8,0,7);g.fill()},128,128,true,false);
  const sm=M('#ffffff',{map:s,roughness:.5});[0,Math.PI/2,-Math.PI/2].slice(1).forEach(r=>plane(.7,.7,sm,u+Math.sign(r)*.01,y+2.7,v,r));}
 G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});

  
 const poly=(P,y0,y1,mt,holes)=>{const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));(holes||[]).forEach(h=>sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],-p[1])))));const g=new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mt);m.position.y=y0;m.castShadow=m.receiveShadow=true;HK.add(m);return m};
 const ARE=[at(19,-11.5),at(-25,-11.5),[265.4,1011.6],[206.6,1023.3],[190.6,1002.1],[205,991.7],[208.3,996.8],[219.5,987.8]];
 const aLow=Math.min(...ARE.map(p=>H(...p)))-.4;
 poly(ARE,aLow,base+9,wall);poly(ARE,base+9,base+9.35,M('#7b4a3b',{roughness:.6,metalness:.25}));

 /* --- гимназия: трёхэтажный квадрат с двором и одноэтажное крыло (цвет и окна условные) --- */
 const GO=[[339.5,1038.4],[335.1,1032.6],[332.3,1034.8],[308.4,1003.8],[311,1001.8],[307.7,997.4],[277.2,1020.8],[275.4,1018.5],[269.7,1022.9],[303.3,1066.4],[314.1,1057.9]],
  GI=[[304.8,1017.5],[318.8,1035.7],[300.2,1049.9],[286.2,1031.7]];
 const AN=[[314.1,1057.9],[333.4,1082.2],[323.6,1090],[328.6,1096.3],[336,1090.4],[346,1102.8],[333.3,1112.9],[323.3,1100.4],[325.5,1098.7],[320.9,1092.9],[314.2,1098.2],[294.5,1073.4]];
 const gb=Math.max(...GO.map(p=>H(...p))),gl=Math.min(...GO.concat(AN).map(p=>H(...p)))-.4;
 const gw=M('#c6a35f',{roughness:.85}),p4y=M('#ead58c',{roughness:.85}),p4pl=M('#70292b',{roughness:.8}),gt=M('#f3f1ea',{roughness:.7}),wall2=M('#c6a35f',{roughness:.85}),gr=M('#77787a',{roughness:.9}),gs=M('#8d877c',{roughness:.95}),gwin=GM('#3d5064','#ffcf8a',.25);gwin.metalness=.4;gwin.roughness=.2;
 const gymPhoto=gymMaterials();
 poly(GO,gl,gb+1,p4pl,[GI]);poly(GO,gb+1,gb+11,gw,[GI]);poly(GO,gb+11,gb+11.15,gr,[GI]);
 poly(AN,gl,gb+7.4,gw);poly(AN,gb+7.4,gb+7.8,M('#b63a30',{roughness:.55,metalness:.2})); 
 const spots=[];const edgeW=(P,rows,hole,skip=-1)=>{let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]});const s=(A>0?1:-1)*(hole?-1:1);
  P.forEach((a,i)=>{if([skip].flat().includes(i))return;const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.floor((L-.8)/3),nx=s*dz/L,nz=-s*dx/L;for(let k=0;k<n;k++){const t=(k+.5)/n;rows.forEach(y=>spots.push([a[0]+dx*t+nx*.04,y,a[1]+dz*t+nz*.04,Math.atan2(nx,nz)]))}})};
 edgeW(GO,[gb+2.9,gb+6.1,gb+9.3],false,[0,GO.length-1]);edgeW(GI,[gb+2.9,gb+6.1,gb+9.3],true);edgeW(AN,[gb+2.4,gb+5.6],false,0);
 {const a=AN[0],b=AN[1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=[dz/L,-dx/L],ry=Math.atan2(n[0],n[1]),pm=gymPhoto.wall,wm=M('#eef0ea',{roughness:.6});
  const b3=(w,h,d,m,t,y,o)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(a[0]+dx*t/L+n[0]*o,y,a[1]+dz*t/L+n[1]*o);q.rotation.y=ry;q.castShadow=q.receiveShadow=true;HK.add(q)};
  // Левое крыло на 159646: та же жёлтая отделка на видимой стороне, проёмы сохранены.
  b3(L,6.4,.025,gymPhoto.wall,L/2,gb+4.2,.014);
  const k=Math.floor(L/4.2);for(let i=0;i<=k;i++)b3(.55,7.3,.3,pm,.3+(L-.6)*i/k,gb+3.7,.08);
  for(let i=0;i<k;i++){const t=.3+(L-.6)*(i+.5)/k;b3(2.9,4.9,.08,wm,t,gb+4.1,.04);for(const e of[-.93,0,.93])b3(.82,4.7,.06,gymPhoto.panes[(i+Math.round(e*2)+4)%4],t+e,gb+4.1,.08);b3(2.8,.1,.05,wm,t,gb+4.6,.12)}}
 const o=new THREE.Object3D();const wf=new THREE.InstancedMesh(new THREE.BoxGeometry(2.6,2.05,.08),gt,spots.length),wg=new THREE.InstancedMesh(new THREE.BoxGeometry(.74,1.8,.06),gwin,spots.length*3);
 spots.forEach(([x,y,z,r],i)=>{o.position.set(x,y,z);o.rotation.set(0,r,0);o.updateMatrix();wf.setMatrixAt(i,o.matrix);[-1,0,1].forEach((d,j)=>{o.position.set(x+Math.cos(r)*d*.83+Math.sin(r)*.04,y,z-Math.sin(r)*d*.83+Math.cos(r)*.04);o.updateMatrix();wg.setMatrixAt(i*3+j,o.matrix)})});HK.add(wf,wg);
  
 {const br=M('#ffffff',{roughness:.9,map:canvasTex((q,w,h)=>{q.fillStyle='#8d4a3a';q.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let c=-1;c<8;c++){q.fillStyle=['#9a4e3c','#a35643','#8a4233','#96493a'][(r*5+c*3+32)%4];q.fillRect((c+(r%2)*.5)*w/8+1,r*h/16+1,w/8-2,h/16-2)}},256,256)});
  br.map.wrapS=br.map.wrapT=THREE.RepeatWrapping;br.map.repeat.set(.5,.5);
  const n=[.797,-.604],u=[.604,.797],C=[336.9,1037.6];
  const Q=[[339.5,1038.4],[335.1,1032.6],[332.3,1034.8],[338.63,1039.07]].map(p=>[C[0]+(p[0]-C[0])*1.03,C[1]+(p[1]-C[1])*1.03]);
  poly(Q,gb+1,gb+12.3,br);poly(Q,gl,gb+1.02,p4pl);poly(Q,gb+12.3,gb+12.45,gr);
  const t=canvasTex((q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d93cc');g.addColorStop(1,'#2f5f9e');q.fillStyle=g;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<7;i++){q.beginPath();q.moveTo(w*.78,h*.2);q.lineTo(w*(i*.18-.1),h);q.lineTo(w*(i*.18-.02),h);q.fill()}
   q.fillStyle='#1d3f86';q.beginPath();q.ellipse(w*.36,h*.16,w*.32,h*.06,-.1,0,7);q.fill();q.fillStyle='#ffe24a';q.font='800 54px "Golos Text",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('Хочешь',w*.36,h*.16);q.fillStyle='#15233f';q.beginPath();q.arc(w*.72,h*.37,14,0,7);q.fill();q.fillRect(w*.68,h*.4,w*.09,h*.16)},256,512,true,false);
  const mx=(339.5+335.1)/2+n[0]*.14,mz=(1038.4+1032.6)/2+n[1]*.14;plane(3.6,6.4,M('#ffffff',{map:t,roughness:.7}),mx,gb+8.2,mz,Math.atan2(n[0],n[1]),HK);
  /* боковой фасад со двора (сторона от «Химика» противоположная): вход, крыльцо и окна по wm-159646.
     Местные оси: x вдоль стены от примыкания крыла к кирпичному углу, z наружу, y от отметки gb */
  {const a=GO[10],b=GO[0],y=new THREE.Group();y.position.set(a[0],gb,a[1]);y.rotation.y=Math.atan2(.609,.793);HK.add(y);
   const bar=(x0,x1,y0,y1,z0,z1,m)=>box(x1-x0,y1-y0,z1-z0,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,0,y);
   const fr=M('#858c8f',{roughness:.6,metalness:.13}),shade=M('#a88a4e',{roughness:.9}),nicheGlass=M('#3a3330',{roughness:.4,metalness:.3});
   const {wall:photoWall,step:photoStep,panes,stone}=gymPhoto;
   // Только стена из кадра: шероховатая жёлтая штукатурка поверх старого однотонного поля.
   bar(0,31.95,1,11,.002,.018,photoWall);
   const win=(x0,x1,y0,y1,n=4)=>{bar(x0,x1,y0,y1,0,.07,fr);const w=(x1-x0-.1)/n;for(let i=0;i<n;i++){
    const h=Math.sin(x0*13.1+y0*19.7+i*27.3)*43758.5453,k=Math.floor((h-Math.floor(h))*panes.length);
    bar(x0+.1+w*i,x0+w*(i+1),y0+.1,y1-.1,.05,.1,panes[k]);
   }bar(x0-.05,x1+.05,y0-.08,y0,0,.16,gt)};
   for(const[x0,x1]of[[2,6.75],[7.5,12.5],[13.35,18.55],[19.45,24.73],[25.62,30.8]]){win(x0,x1,4.95,7.05);win(x0,x1,8.3,10.45)}
   win(.35,1.3,4.95,7.05,1);win(.35,1.3,8.3,10.45,1);
   win(20.8,24.6,1.35,3.4);win(25.5,30.8,1.35,3.4);
   /* первый этаж слева в нише: тёмные окна, столбы и общий пояс */
   bar(1.2,13.2,.9,3.8,0,.03,shade);
   for(const[x0,x1]of[[2.6,4.8],[5.25,6.3],[8,10.3],[10.8,12.2]])bar(x0,x1,2.5,3.57,0,.08,nicheGlass);
   for(const x of[1.6,7,12.75])bar(x-.43,x+.43,.85,3.8,0,.55,wall2);
   bar(1.15,18.2,3.8,4.4,0,.6,wall2);
   /* двери, выступ справа от входа, каменный цоколь и ступени */
   bar(13.7,18.1,.86,3.4,0,.08,gt);for(const[x0,x1,m]of[[13.85,14.55,panes[2]],[14.65,15.35,panes[1]],[15.55,16.25,panes[0]],[16.35,17.05,M('#1d242b',{roughness:.5})],[17.2,17.95,panes[3]]])bar(x0,x1,1,3.1,.05,.1,m);
   bar(18.2,20.6,.85,3.55,0,1.3,wall2);bar(18.15,20.65,3.55,3.65,0,1.35,gt);
   bar(0,9.5,-.4,.95,0,.1,stone);bar(20.5,30.9,-.4,.95,0,.1,stone);
   const st=[photoStep,gs];for(let i=0;i<6;i++)bar(9.5+i*.07,20.5-i*.07,-.4,.14*(i+1),0,2.9-i*.3,st[i%2]);
   // Блок видимого фасада запекается в несколько сеток, а не рисуется по одному оконному стеклу.
   const baked=bake(y);baked.name='gymnasium-photo-facade';HK.remove(y);baked.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});HK.add(baked)}
  /* вход с улицы */
  const x=315.6,z=1013.1,r=Math.atan2(.792,-.61),g=new THREE.Group();g.position.set(x,gb,z);g.rotation.y=r;HK.add(g);
  box(6.4,.35,2.8,p4y,0,3.55,1.4,0,g);[-2.9,-1,1,2.9].forEach(a=>box(.42,3.4,.42,p4y,a,1.75,2.5,0,g));box(2.6,2.6,.14,M('#6b4632'),0,1.55,.1,0,g);box(6.4,H(x,z)-gb+.9,2.8,gs,0,-.25,1.4,0,g);box(.5,.65,.05,M('#2a2d33'),-2.9,2.2,2.74,0,g);
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  /* дорожка вдоль фасада, белый бордюр, розы */
  const at2=(a,d)=>[332.3-.61*a+.792*d,1034.8-.792*a-.61*d];
  const flat=(P,off,mat)=>{const b=mkB();drapedPoly(P,off,2,2,b);const me=new THREE.Mesh(geoFrom(b.p,b.u),mat);me.receiveShadow=true;scene.add(me)};
  const pm=roadMat('#8f8c86',tileTex,1,.9,.5),cm=M('#e8e6df',{roughness:.8}),sm=M('#3f3128',{roughness:1});
  const strip=(a0,a1,d0,d1,off,m)=>{const N=Math.ceil((a1-a0)/4);for(let i=0;i<N;i++){const p=a0+(a1-a0)*i/N,q=a0+(a1-a0)*(i+1)/N;flat([at2(p,d0),at2(q,d0),at2(q,d1),at2(p,d1)],off,m)}};
  strip(-6,34,6,8.2,.14,pm);strip(-6,34,5.85,6,.16,cm);strip(-6,34,8.2,8.35,.16,cm);strip(-4,19,8.5,10.3,.12,sm);strip(25.9,28.9,2.6,5.9,.14,pm);strip(25.9,28.9,8.3,21.4,.14,pm);
  let sd=67;const R=()=>(sd=sd*16807%2147483647)/2147483647;
  const lf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),M('#4c6436',{roughness:.95}),150),fl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),M('#e0668c',{roughness:.7}),60),o=new THREE.Object3D();
  for(let i=0;i<150;i++){const k=i%30,[px,pz]=at2(-3.4+k*.76+(R()-.5)*.4,9.4+(R()-.5)*.6);o.position.set(px,H(px,pz)+.2+R()*.6,pz);o.scale.setScalar(.14+R()*.14);o.rotation.set(R()*3,R()*3,0);o.updateMatrix();lf.setMatrixAt(i,o.matrix);if(i<60){o.position.y+=.22;o.scale.setScalar(.065);o.updateMatrix();fl.setMatrixAt(i,o.matrix)}}
  lf.castShadow=true;HK.add(lf,fl);
  (globalThis.floraSpots??=[]).push(['birch',340.9,1032.8,9])}
 scene.add(HK);

 /* --- улица от границы центра, тротуары, площадка и переход --- */
 const ROAD=[[101.6,663.6],[128.5,695.8],[164,746.7],[202.4,801.9],[235.5,844.7],[249,872.1],[364.8,1033.6],[443,1143.1],[460,1168]];
 const aB=mkB(),wB=mkB(),mB=mkB(),yB=mkB(),gB=mkB();const W=10,off=.095;
 ribbon(ROAD,W,off,aB,12);ROAD.forEach(p=>disc(p,W/2,off,aB,12));
 const side=d=>offsetLine(ROAD,d);
 ribbon(side(-(W/2+1.15)),2.4,off+.07,wB,3);ribbon(side(W/2+1.15),2.4,off+.07,wB,3);
 for(let i=0;i<ROAD.length-1;i++){const a=ROAD[i],b=ROAD[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),v=s=>[lerp(a[0],b[0],s/len),lerp(a[1],b[1],s/len)];for(let s=0;s<len-3;s+=9){const m=v(s+1.5);if(Math.hypot(m[0]-at(-2.5,17)[0],m[1]-at(-2.5,17)[1])>7)ribbon([v(s),v(s+3)],.15,off+.012,mB,1)}}
 for(let v=12.45;v<21.8;v+=1){ribbon([at(-5,v),at(0,v)],.56,off+.02,yB,1);ribbon([at(-4.9,v+.5),at(-.1,v+.5)],.34,off+.017,mB,1)}
 pave([at(-27,-3),at(-21,0),at(16,0),at(21,-4),at(21,10),at(-27,10)],false);
 drapedPoly([at(-21,7.6),at(-9.6,7.6),at(-9.6,9.5),at(-21,9.5)],.16,2,3,gB);
 ribbon([at(-4.8,11.4),at(-.2,11.4)],.6,off+.14,yB,1);
 const lawn=M('#5f7c3a',{roughness:1});
 [[aB,asphM],[wB,walkM],[mB,markM],[yB,M('#e6bd22',{roughness:.7,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})],[gB,lawn]].forEach(([B,m])=>{const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)});
  
 {const br=M('#9a4b38',{roughness:.9}),iron=M('#3a2a26',{roughness:.6,metalness:.4}),gal=M('#b9bfc4',{roughness:.4,metalness:.7}),leaf=M('#4a6630',{roughness:.95}),stn=M('#b9b4a8',{roughness:.8}),bz=M('#3c352c',{roughness:.45,metalness:.7});
  const seg=(a,b,w,h,m,y)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ya=H(...a)+y,yb=H(...b)+y,q=new THREE.Mesh(new THREE.BoxGeometry(w,h,Math.hypot(L,yb-ya)),m);q.position.set((a[0]+b[0])/2,(ya+yb)/2,(a[1]+b[1])/2);q.lookAt(b[0],yb,b[1]);q.castShadow=q.receiveShadow=true;HK.add(q)};
  const bx=(w,h,d,m,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,H(x,z)+y,z);q.castShadow=q.receiveShadow=true;HK.add(q)};
  const walk=(d,step,z0,z1,fn)=>{const P=offsetLine(ROAD,d);for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/step);for(let k=0;k<n;k++){const p=[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)],q=[lerp(a[0],b[0],(k+1)/n),lerp(a[1],b[1],(k+1)/n)];if(p[1]>z0&&q[1]<z1&&Math.hypot((p[0]+q[0])/2-333,(p[1]+q[1])/2-1000.4)>2.6)fn(p,q)}}};
  walk(7.75,3,975,1042,(p,q)=>{bx(.42,1.75,.42,br,p[0],.87,p[1]);bx(.52,.12,.52,stn,p[0],1.8,p[1]);for(const y of[.4,1.45])seg(p,q,.05,.06,iron,y);for(let t=.09;t<1;t+=.075)bx(.035,1.35,.035,iron,lerp(p[0],q[0],t),.9,lerp(p[1],q[1],t))});
  walk(7.75,2,1042,1100,(p,q)=>seg(p,q,.8,1.2,leaf,.6));
  walk(5.2,2.4,975,1100,(p,q)=>{bx(.06,1,.06,gal,p[0],.5,p[1]);for(const y of[.55,.98])seg(p,q,.05,.05,gal,y)});
  const b=mkB();drapedPoly([[318,1057.5],[343,1042],[364,1086],[338,1100],[335,1083]],.14,2,3,b);const me=new THREE.Mesh(geoFrom(b.p,b.u),roadMat('#aaa69c',paverTex,1,.9,.6));me.receiveShadow=true;scene.add(me);
  bx(1.3,.3,1.3,stn,348,.3,1078);bx(.75,1.4,.75,M('#6a3f38',{roughness:.6}),348,1.1,1078);bx(.8,.55,.45,bz,348,2.05,1078);const hd=new THREE.Mesh(new THREE.SphereGeometry(.24,12,9),bz);hd.position.set(348,H(348,1078)+2.52,1078);HK.add(hd)}
 [[-25.5,5,0],[-23.5,5,0],[17.8,5.2,0],[19.8,5.2,0],[-15,6.4,1]].forEach(([u,v,red])=>benchAt(...at(u,v),hkR,red));
 // уличные фонари вдоль островка
 for(let i=0;i<ROAD.length-1;i++){const a=ROAD[i],b=ROAD[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len;for(let s=12;s<len;s+=34)globeAt(lerp(a[0],b[0],s/len)-nx*(W/2+2.2),lerp(a[1],b[1],s/len)-nz*(W/2+2.2),5)}

 /* --- препятствия и проход: CENTER не меняется, островок и улица к нему добавлены к «мягкой границе» --- */
 const solid=(P,top)=>{foot.push(P);P.top=top};
 solid([at(-25,-3.5),at(-21,0),at(15.6,0),at(19,-2.8),at(19,-11.5),at(-25,-11.5)],base+11.7);
 solid([at(-19.5,0),at(-6.6,0),at(-6.6,2.1),at(-19.5,2.1)],base+1.6);solid([at(-6.6,0),at(6.6,0),at(6.6,4.6),at(-6.6,4.6)],base+1.6);
 solid(ARE,base+9.4);solid([GO[5],GO[6],GO[8],GO[9],GO[10],GO[0],GO[3]],gb+11.2);solid(AN,gb+4.5);
 const far=offsetLine(ROAD,-24),near=offsetLine(ROAD,24);
 (globalThis.walkIsles??=[]).push([[78,640],...far,...near.reverse()],[[150,900],[330,860],[430,1080],[300,1160],[170,1060]]);
}
