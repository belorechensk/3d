// Магазины «Сказка», «Адмирал», универмаг
import {THREE} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB,offsetLine} from '../core/draping.js';
import {asfGrain} from '../roads/asphalt.js';
import {RW,disc,ribbon} from '../roads/roads.js';
import {asphM,markM,roadMat,walkM} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,pavB} from '../landmarks/common.js';
import {globeAt} from '../landmarks/street-furniture.js';

/* ================= магазины «Сказка» (Интернациональная, 191), «Адмирал» (Ленина, 111/1), универмаг (Ленина, 78) ================= */
 
{const Q=Math.PI/2;
 const lit=(tex,k)=>{const m=GM('#ffffff','#ffffff',k);m.map=m.emissiveMap=tex;return m};
 const trim=M('#f7f3e8',{roughness:.7}),dark=M('#3b4048',{metalness:.5,roughness:.4}),stone=M('#8d8a83',{roughness:.9});
 // проём и вывеска крепятся к стене: (x,z) — точка на стене, r — поворот наружной нормали
 const kit=g=>{
  const box=(w,h,d,m,x,y,z,r=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.y=r;g.add(b);return b};
  const face=(w,h,m,x,y,z,r,o)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x+Math.sin(r)*o,y,z+Math.cos(r)*o);p.rotation.y=r;g.add(p)};
  const on=(x,z,r)=>(w,h,d,m,du,y,o)=>box(w,h,d,m,x+Math.cos(r)*du+Math.sin(r)*o,y,z-Math.sin(r)*du+Math.cos(r)*o,r);
  const pane=(x,y,z,r,w,h,m,bars=1)=>{const b=on(x,z,r);b(w+.24,h+.24,.1,trim,0,y,.02);face(w,h,m,x,y,z,r,.09);
   for(let i=1;i<=bars;i++)b(.07,h,.05,trim,-w/2+i*w/(bars+1),y,.11);b(w+.4,.1,.22,trim,0,y-h/2-.14,.09)};
  const sign=(tex,w,x,y,z,r,m)=>{const h=w*tex.image.height/tex.image.width;on(x,z,r)(w+.1,h+.1,.1,dark,0,y,0);face(w,h,m,x,y,z,r,.07)};
  // дверь, две ступени, козырёк на тягах
  const entry=(x,z,r,m,roof)=>{const b=on(x,z,r);pane(x,1.55,z,r,1.7,2.4,m);[-.14,.14].forEach(u=>b(.05,.5,.08,dark,u,1.4,.18));
   b(3.2,.32,1.3,stone,0,.04,.65);b(3.8,.18,1.8,stone,0,-.05,.9);b(3.4,.14,1.5,roof,0,3,.75);b(3.44,.08,1.54,trim,0,2.9,.75);
   [-1.55,1.55].forEach(u=>{const s=b(.07,.07,1.45,dark,u,2.55,.55);s.rotation.order='YXZ';s.rotation.x=-.6})};
  return{box,on,pane,sign,entry}};
 const finish=g=>{g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});LM.add(g)};
 const glass=(q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7f93a8');gr.addColorStop(1,'#4d5c6e');q.fillStyle=gr;q.fillRect(0,0,w,h)};
 const glare=(q,w,h)=>{q.fillStyle='rgba(255,255,255,.16)';q.beginPath();q.moveTo(w*.12,0);q.lineTo(w*.3,0);q.lineTo(w*.08,h);q.lineTo(0,h);q.lineTo(0,h*.5);q.fill()};
 const winM=GM('#56687c','#ffcf8a',.3),doorM=GM('#6b8298','#ffe2b0',.3);

 /* --- «Сказка»: угол Интернациональной и 40 лет Октября --- */
  
  
 {const W=28.4,D=19.8,c=[-686.45,-500.55],ry=Math.atan2(.825,-.566);// локальная +z — фасад на Интернациональную, +x — на север (40 лет Октября)
  const at=(x,z)=>[c[0]+x*Math.cos(ry)+z*Math.sin(ry),c[1]-x*Math.sin(ry)+z*Math.cos(ry)];const P=[at(-W/2,-D/2),at(W/2,-D/2),at(W/2,D/2),at(-W/2,D/2)];
  const ys=P.map(p=>H(p[0],p[1])),base=Math.max(...ys)+.05,low=Math.min(...ys)-.4;const g=new THREE.Group();const{box}=kit(g);
  const white=M('#dcdedd',{roughness:.6,metalness:.15}),black=M('#1d1f23',{roughness:.45,metalness:.25}),red=M('#c02a2c',{roughness:.45,metalness:.2}),seam=M('#9fa3a5',{roughness:.7}),frame=M('#e4e6e7',{roughness:.6}),mull=M('#2c3036',{metalness:.5,roughness:.4}),stone=M('#8d8a83',{roughness:.9});
  const shop=GM('#2c3844','#ffe6bd',.3);shop.roughness=.12;shop.metalness=.4;const win=GM('#46566a','#ffcf8a',.25);win.roughness=.15;win.metalness=.35;
  const F=D/2,S=W/2,Hh=8.2;
  box(W,Hh,D,white,0,Hh/2,0);box(W+.04,base-low+.3,D+.04,black,0,(.3-(base-low))/2,0);box(W+.2,.18,D+.2,frame,0,Hh+.05,0);box(W-.4,.1,D-.4,seam,0,Hh+.16,0);
  // чёрный первый этаж по фасаду и северному торцу
  box(W+.08,4.1,.12,black,0,2.05,F);box(.12,4.1,D+.08,black,S,2.05,0);
  // швы панелей
  for(let x=-S+1.6;x<6.4;x+=1.6)box(.03,Hh-4.1,.03,seam,x,(Hh+4.1)/2,F+.02);for(const y of[5.1,7.4])box(S+6.5,.03,.03,seam,(-S+6.5)/2,y,F+.02);
  // чёрный угловой объём, белая полоса и красный пилон с крыльцом
  box(6.2,Hh+.5,.5,black,9.6,(Hh+.5)/2,F+.08);box(.4,Hh+.6,.6,frame,12.9,(Hh+.6)/2,F+.1);box(1.3,Hh+.5,.45,black,13.75,(Hh+.5)/2,F+.05);
  box(.75,4.2,.75,red,S-.1,2.1,F+1.25);box(1.8,.22,1.7,black,S-.8,4.2,F+.85);
  for(let i=0;i<5;i++)box(1.7,1.05-i*.21,.3,stone,S-1.35,(1.05-i*.21)/2,F+.45+i*.3);
  // южный край: красная вертикальная полоса
  box(1.05,Hh+.3,.2,red,-11.6,(Hh+.3)/2,F+.08);
  const glaz=(x0,x1,y0,y1,z,n)=>{const w=x1-x0;box(w,y1-y0,.08,shop,(x0+x1)/2,(y0+y1)/2,z);for(let i=0;i<=n;i++)box(.08,y1-y0,.12,mull,x0+i*w/n,(y0+y1)/2,z+.02);for(const y of[y0,y0+(y1-y0)*.36,y0+(y1-y0)*.68,y1])box(w+.08,.08,.12,mull,(x0+x1)/2,y,z+.02)};
  glaz(-8.6,-2.4,1.05,4,F+.11,7);glaz(-1.8,4.9,1.05,4,F+.11,7);glaz(6.9,12.3,1.05,4,F+.38,6);
  for(const x of[-8,-4.6,-1.2,2.2,5.6,9.6])box(1.4,.34,.08,shop,x,.45,x>6.5?F+.36:F+.09);
  const up=(x,z,fr)=>{box(1.5,1.9,.08,fr,x,6.6,z);box(1.3,1.7,.06,win,x,6.6,z+.04);box(.07,1.7,.04,fr,x,6.6,z+.09)};
  for(const x of[-13,-9.4,-6.2,-3,.2,3.4])up(x,F+.03,frame);up(8.6,F+.36,mull);up(10.8,F+.36,mull);
  // боковые и задняя стены — условно
  for(const z of[-7,-3.5,0,3.5,7])for(const[sx,y,h]of[[S,6.25,1.7],[S,2.5,2.2],[-S,6.25,1.7]]){const q=sx>0?.07:0;box(.08,h+.16,1.5,sx>0?mull:frame,sx+Math.sign(sx)*(q+.02),y,z);box(.06,h,1.34,win,sx+Math.sign(sx)*(q+.07),y,z)}
  for(let x=-12;x<=12;x+=4){box(1.5,1.9,.08,frame,x,6.25,-F-.02);box(1.34,1.74,.06,win,x,6.25,-F-.06)}
  // вывески: разноцветная «СКАЗКА» на красной подложке, «PERFUMER», «ДЕТСКАЯ ОДЕЖДА»
  const board=(w,h,cw,ch,k,draw,x,y,z)=>{const t=canvasTex(draw,cw,ch,true,false),m=lit(t,k);m.alphaTest=.4;const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);g.add(q)};
  board(6,1.85,1024,316,.45,q=>{q.clearRect(0,0,1024,316);q.fillStyle='#c8342c';q.beginPath();q.roundRect(14,104,996,200,96);q.fill();q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';
    q.font='900 176px "Golos Text",Arial,sans-serif';const C=['#d8559c','#f2a52b','#6a3fa0','#3fa04a','#f07a22','#2f7fd0'];[...'СКАЗКА'].forEach((ch,i)=>{q.save();q.translate(512+(i-2.5)*132,100+(i%2?-8:8));q.rotate((i%2?1:-1)*.08);q.strokeStyle='#fff';q.lineWidth=22;q.strokeText(ch,0,0);q.fillStyle=C[i];q.fillText(ch,0,0);q.restore()});
    q.fillStyle='#fff';q.font='700 56px "Golos Text",Arial,sans-serif';q.fillText('магазин игрушек',520,200);
    ['#f2c230','#3f8fd6','#56a85a','#e98ab4','#f08a2c','#ffffff'].forEach((col,i)=>{q.fillStyle=col;for(let j=0;j<3;j++){const x=110+i*148+j*34;if((i+j)%2){q.beginPath();q.arc(x,268-j*5,17,0,7);q.fill()}else q.fillRect(x-15,248+j*4,30,34)}})},-1.4,4.82,F+.16);
  board(5.6,1.5,768,206,.45,q=>{q.fillStyle='#1d1f23';q.fillRect(0,0,768,206);q.textAlign='center';q.textBaseline='middle';q.fillStyle='#d3303a';q.font='700 118px Georgia,"Times New Roman",serif';q.fillText('PERFUMER',384,80,740);q.fillStyle='#eceef0';q.font='600 46px "Golos Text",Arial,sans-serif';q.fillText('косметика   парфюмерия',384,170,700)},9.6,4.65,F+.35);
  board(3.1,.46,512,76,.35,q=>{q.fillStyle='#1d1f23';q.fillRect(0,0,512,76);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.font='700 46px "Golos Text",Arial,sans-serif';q.fillText('ДЕТСКАЯ ОДЕЖДА',256,40,490)},-9.95,3.72,F+.2);
  g.position.set(c[0],base,c[1]);g.rotation.y=ry;finish(g);foot.push(P);
  // тротуар с косыми серо-белыми полосами и стоянка перед фасадом
  const stripes=canvasTex((q,w,h)=>{q.fillStyle='#8c8e8f';q.fillRect(0,0,w,h);q.fillStyle='#d3d4d1';for(let x=-h;x<w;x+=64){q.beginPath();q.moveTo(x,h);q.lineTo(x+28,h);q.lineTo(x+28+h*.6,0);q.lineTo(x+h*.6,0);q.fill()}q.strokeStyle='rgba(0,0,0,.14)';for(let y=0;y<h;y+=16){q.beginPath();q.moveTo(0,y);q.lineTo(w,y);q.stroke()}},256,128);
  {const B=mkB();drapedPoly([at(-S-.6,F),at(S+.6,F),at(S+.6,F+3),at(-S-.6,F+3)],.13,2,3,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#b9b7b2',stripes,1,.93,.5));me.receiveShadow=true;scene.add(me)}
  {const B=mkB();drapedPoly([at(-S-.6,F+3),at(S+.6,F+3),at(S+.6,F+11),at(-S-.6,F+11)],.085,3,4,B);const me=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#77787a',asfGrain,1,.94,.6));me.receiveShadow=true;scene.add(me)}
  foot.push([at(-S-.6,F),at(S+.6,F),at(S+.6,F+11),at(-S-.6,F+11)]);
  // участок Интернациональной и угол с 40 лет Октября (дороги сцены кончались у x≈-547)
  const aB=mkB(),wB=mkB(),mB=mkB();
  [[[-547,-316],[-571.3,-356.2],[-598.2,-405.8],[-644.3,-479.9],[-659.1,-503.7],[-678.2,-534.3],[-713,-583]],[[-649,-556],[-667.6,-542.7],[-678.2,-534.3],[-688,-527.5],[-716,-506]]].forEach((R,n)=>{const w=RW.t[0],off=RW.t[1]+n*.006;
   ribbon(R,w,off,aB,12);R.forEach(p=>disc(p,w/2,off,aB,12));
   for(const sd of[1,-1]){const O=offsetLine(R,sd*(w/2+1.1));ribbon(n?O.slice(3):O.slice(0,5),2.2,off+.12,wB,3)}// тротуары прерываются у перекрёстка
   if(!n)for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),v=s=>[lerp(a[0],b[0],s/len),lerp(a[1],b[1],s/len)];for(let s=0;s<len-3;s+=9)ribbon([v(s),v(s+3)],.16,off+.012,mB,1)}});
  [[aB,asphM],[wB,walkM],[mB,markM]].forEach(([B,m])=>{const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)})}

 /* «Адмирал» — в отдельном блоке adm ниже */

  
 {const J=[-332.2,-437.9];// стык жёлтого корпуса 1958 г. и стеклянного крыла
  const Y=[J,[-340.1,-452.8],[-338.5,-459.8],[-334.2,-462.1],[-334.7,-462.9],[-324.4,-468.9],[-312.8,-449.3],[-315.7,-447.6]];
  const U=[J,[-300.9,-386.5],[-285,-396.4],[-315.7,-447.6]];
  const ys=[...Y,...U].map(p=>H(p[0],p[1])),base=Math.max(...ys)+.1,low=Math.min(...ys)-.4;const g=new THREE.Group();const{box,on,pane,sign,entry}=kit(g);
  const slab=(P,y0,h,m)=>{const geo=new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),{depth:h,bevelEnabled:false});geo.rotateX(-Q);const me=new THREE.Mesh(geo,m);me.position.y=y0;g.add(me)};
  // ребро с наружной нормалью (in — точка внутри корпуса); at(u,o): u вдоль фасада слева направо, o наружу
  const edge=(a,b,c)=>{let nx=b[1]-a[1],nz=a[0]-b[0];const L=Math.hypot(nx,nz),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];nx/=L;nz/=L;if((m[0]-c[0])*nx+(m[1]-c[1])*nz<0){nx=-nx;nz=-nz}const r=Math.atan2(nx,nz);
   return{L,r,x:m[0],z:m[1],b:on(m[0],m[1],r),at:(u,o=0)=>[m[0]+Math.cos(r)*u+nx*o,m[1]-Math.sin(r)*u+nz*o]}};
  // плоскость во всю грань с повторяющейся текстурой
  const skin=(e,y0,h,m,step,o)=>{const geo=new THREE.PlaneGeometry(e.L,h),a=geo.attributes.uv;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)*Math.round(e.L/step));const p=new THREE.Mesh(geo,m);const[x,z]=e.at(0,o);p.position.set(x,y0+h/2,z);p.rotation.y=e.r;g.add(p)};

  /* стеклянное крыло: первый этаж под козырьком, сплошной витраж, зелёный металлический аттик */
  const UC=[-308,-417];const E=U.map((a,i)=>edge(a,U[(i+1)%4],UC));const F=E[0],nw=F.at(-F.L/2)[0]<F.at(F.L/2)[0]?-1:1;// nw: в какую сторону по u лежит стык с жёлтым корпусом
  const body=M('#cfccc2',{roughness:.85}),white=M('#eef0ee',{roughness:.6}),green=M('#10402f',{roughness:.45,metalness:.35});
  slab(U,low-base,base-low+.5,stone);slab(U,.5,8.3,body);slab(U,8.8,3.3,green);slab(U,12.1,.12,dark);
  const curt=canvasTex((q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5d7386');gr.addColorStop(1,'#35434f');q.fillStyle=gr;q.fillRect(0,0,w,h);q.fillStyle='rgba(150,95,55,.45)';q.fillRect(0,0,w,h*.3);
   q.fillStyle='#e8ebe8';q.fillRect(0,0,7,h);q.fillRect(w/2-2,0,4,h);[0,h*.3,h*.68,h-8].forEach(y=>q.fillRect(0,y,w,8))},64,256,true,true);
  const curtLit=canvasTex((q,w,h)=>{q.fillStyle='#000';q.fillRect(0,0,w,h);q.fillStyle='#ffd9a0';[[7,8,23,68],[34,85,30,88],[7,182,23,66]].forEach(a=>q.fillRect(...a))},64,256,true,true);
  const curtM=GM('#ffffff','#ffffff',.3);curtM.map=curt;curtM.emissiveMap=curtLit;
  const front=canvasTex((q,w,h)=>{glass(q,w,h);q.fillStyle='#2f353d';q.fillRect(0,0,6,h);q.fillRect(w-6,0,6,h);q.fillRect(0,0,w,8);q.fillRect(0,h*.72,w,6);q.fillStyle='rgba(20,25,32,.45)';q.fillRect(6,h*.72,w-12,h*.28)},128,256,true,true);
  const frontM=lit(front,.3);
  const rib=canvasTex((q,w,h)=>{q.fillStyle='#10402f';q.fillRect(0,0,w,h);q.fillStyle='rgba(0,0,0,.28)';q.fillRect(0,0,6,h);q.fillStyle='rgba(255,255,255,.12)';q.fillRect(6,0,6,h)},32,32,true,true);
  const ribM=M('#ffffff',{map:rib,roughness:.45,metalness:.3});
  E.forEach(e=>{skin(e,8.8,3.3,ribM,.55,.04);e.b(e.L+.2,.14,.14,green,0,12.15,.02)});
  skin(F,4.1,4.7,curtM,1.15,.06);skin(F,.5,3.1,frontM,1.5,.06);
  F.b(F.L,.14,.2,white,0,8.82,.06);F.b(F.L,.5,.12,white,0,3.85,.03);
  F.b(F.L-1,.22,2.1,white,0,3.62,1.05);F.b(F.L-1,.1,2.14,dark,0,3.48,1.05);
  const SQ=.6,sqY=(u,o)=>H(...F.at(u,o))+SQ-base;
  for(let u=-F.L/2+.4;u<=F.L/2;u+=(F.L-.8)/10){const y0=Math.min(.5,sqY(u,.14))-.05;F.b(.32,3.6-y0,.2,white,u,(3.6+y0)/2,.14)}
  // вход у жёлтого корпуса: ступени и двери
  const du=nw*(F.L/2-9);
   
  {const sq=sqY(du,1.6),rise=(.5-sq)/3,stepM=M('#b3aea3',{roughness:.9}),rampM=M('#9d9b95',{roughness:.95,side:THREE.DoubleSide});
   const step=(o0,o1,top)=>{const y0=sq-.3;F.b(6,top-y0,o1-o0,stepM,du,(top+y0)/2,(o0+o1)/2)};
   step(0,1.2,.5);step(1.2,1.55,.5-rise);step(1.55,1.9,.5-2*rise);
   const u0=du+3,u1=u0+5.6,w=1.2,y0=.5,y1=sqY(u1,.6)+.01,P=(u,o,y)=>{const[x,z]=F.at(u,o);return[x,y,z]},v=[];
   const q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d),low=Math.min(y1,sq)-.3;
   q(P(u0,0,y0),P(u0,w,y0),P(u1,w,y1),P(u1,0,y1));q(P(u0,w,low),P(u1,w,low),P(u1,w,y1),P(u0,w,y0));q(P(u1,0,low),P(u1,w,low),P(u1,w,y1),P(u1,0,y1));
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();g.add(new THREE.Mesh(geo,rampM));
   // поручень по наружному краю пандуса
   const rail=(a,b)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),L=d.length(),m=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,L),dark);m.position.copy(A).addScaledVector(d,.5);m.lookAt(A.x+d.x,A.y+d.y,A.z+d.z);g.add(m)};
   for(let i=0;i<=3;i++){const k=i/3,u=u0+(u1-u0)*k,y=y0+(y1-y0)*k;const a=P(u,w-.05,y),b=P(u,w-.05,y+.95);const m=new THREE.Mesh(new THREE.BoxGeometry(.06,.95,.06),dark);m.position.set(a[0],y+.47,a[2]);g.add(m)}
   rail(P(u0,w-.05,y0+.95),P(u1,w-.05,y1+.95));rail(P(u0,w-.05,y0+.55),P(u1,w-.05,y1+.55))}
  [-1.2,1.2].forEach(k=>{const[x,z]=F.at(du+k);pane(x,1.85,z,F.r,1.8,2.6,doorM)});
   
  E.slice(1,3).forEach(e=>{const n=Math.floor(e.L/6);for(let i=0;i<n;i++){const[x,z]=e.at(-e.L/2+(i+.5)*e.L/n);pane(x,6.3,z,e.r,3.4,2.2,winM,2)}});

  /* жёлтый корпус 1958 г.: два этажа, серые пилястры, фронтон со входом, красная кровля */
  // Старый корпус: штукатурка, серый архитектурный декор и цоколь на
  // CC BY-SA кадрах 3701216/3701218; карты собственной генерации, не фото.
  const rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const grain=canvasTex((q,w,h)=>{const r=rand(78);q.fillStyle='#f3f1e9';q.fillRect(0,0,w,h);
   for(let i=0;i<3400;i++){q.fillStyle=i%2?'rgba(83,80,71,.055)':'rgba(255,255,250,.085)';q.fillRect(r()*w,r()*h,1+r()*2,1+r()*3)}},256,256);
  const plinthTex=canvasTex((q,w,h)=>{const r=rand(781);q.fillStyle='#c7c6be';q.fillRect(0,0,w,h);
   for(let i=0;i<2400;i++){q.fillStyle=i%2?'rgba(73,70,60,.075)':'rgba(255,255,245,.095)';q.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}
   q.fillStyle='#a0a09a';q.fillRect(0,0,w,2);q.fillRect(0,h/2,w,2);q.fillRect(0,0,2,h/2);q.fillRect(w/2,h/2,2,h/2);
  },256,256);
  const roofTex=canvasTex((q,w,h)=>{q.fillStyle='#e5e4df';q.fillRect(0,0,w,h);
   for(let x=0;x<w;x+=16){const gr=q.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#b5b4ae');gr.addColorStop(.3,'#eceae4');gr.addColorStop(.54,'#fdfcf8');gr.addColorStop(1,'#c4c2bb');q.fillStyle=gr;q.fillRect(x,0,16,h)}
   q.fillStyle='rgba(70,65,60,.13)';for(let y=0;y<h;y+=64)q.fillRect(0,y,w,2)
  },256,256);
  const upperGlassTex=canvasTex((q,w,h)=>{const gr=q.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#8c908e');gr.addColorStop(.35,'#53544f');gr.addColorStop(.75,'#42423f');gr.addColorStop(1,'#303431');q.fillStyle=gr;q.fillRect(0,0,w,h);
   for(let x=0;x<w;x+=9){q.fillStyle='rgba(216,212,193,.09)';q.fillRect(x,0,2,h)}
   q.fillStyle='rgba(215,227,225,.17)';q.fillRect(w*.14,0,w*.08,h);
  },128,256,true,false);
  const yel=M('#e4dfa7',{map:grain,bumpMap:grain,bumpScale:.009,roughness:.85}),grey=M('#a3a8ac',{map:grain,roughness:.81}),oldStone=M('#77746d',{map:plinthTex,roughness:.9}),roofM=M('#8e3540',{map:roofTex,bumpMap:roofTex,bumpScale:.01,roughness:.65,metalness:.15,side:THREE.DoubleSide});
  // Сохраняем прежнюю оценку цвета крыши; наблюдаемая с земли структура
  // профиля и фактура не требуют выдавать архивный снимок за вид 2026 года.
  slab(Y,low-base,base-low+.5,oldStone);slab(Y,.5,8.5,yel);// стена на 1 м выше: карниз по кадру wm-3701216 (2013)
  
  const C=[-326,-453];
  {const q=Y.map(p=>[p[0],p[1]]),t=q.map(p=>[C[0]+(p[0]-C[0])*.45,C[1]+(p[1]-C[1])*.45]),v=[];const P3=(p,y)=>[p[0],y,p[1]];
   q.forEach((a,i)=>{const j=(i+1)%q.length;v.push(...P3(a,9.05),...P3(q[j],9.05),...P3(t[j],11),...P3(a,9.05),...P3(t[j],11),...P3(t[i],11))});
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();g.add(new THREE.Mesh(geo,roofM));slab(t,10.95,.08,roofM)}
  const toys=canvasTex((q,w,h)=>{q.fillStyle='#bfe3f5';q.fillRect(0,0,w,h);q.fillStyle='#8ccf6a';q.fillRect(0,h*.72,w,h*.28);const K=['#e24b3b','#f2b630','#3f8fd6','#d670b0','#f08a2c'];
   for(let i=0;i<22;i++){q.fillStyle=K[i%5];const x=(i*97)%w,y=30+(i*61)%(h-70);if(i%2){q.beginPath();q.arc(x,y,16+i%4*4,0,6.283);q.fill()}else q.fillRect(x,y,30,26)}
   q.fillStyle='#fff';q.fillRect(w/2-3,0,6,h);q.fillRect(0,h*.3,w,6)},256,256,true,false);
  const toyM=lit(toys,.3),amber=GM('#ffffff','#ffcf8a',.3);amber.map=upperGlassTex;amber.roughness=.45;amber.metalness=.08;
  const figM=lit(canvasTex((q,w,h)=>{q.fillStyle='#2b3038';q.fillRect(0,0,w,h);q.fillStyle='#eef0f2';for(const[x,y,a,b]of[[70,96,30,44],[78,44,20,22],[176,190,28,40],[182,142,17,18]]){q.beginPath();q.ellipse(x,y,a,b,0,0,7);q.fill()}
   ['#d8303a','#3f6fc4','#d670b0'].forEach((c,i)=>{q.fillStyle=c;for(let k=0;k<4;k++)q.fillRect(128+i*24-k*13,40+i*62+k*26,20,20)});q.fillStyle='#fff';q.fillRect(w/2-3,0,6,h);q.fillRect(0,h*.3,w,6)},256,256,true,false),.3),art2=toyM;
  // Крупные планы 3701218 и 1042609 подтверждают ступенчатую капитель/цоколь пилястр.
  const pil=(e,u,w=.75)=>{e.b(w,8.5,.22,grey,u,4.75,.08);
   for(const[dw,h,y,d]of[[.14,.18,8.1,.31],[.28,.17,8.28,.42],[.44,.2,8.47,.54]])e.b(w+dw,h,d,grey,u,y,.14);
   e.b(w+.14,.18,.32,grey,u,1.1,.12);e.b(w+.25,.5,.38,oldStone,u,.75,.12)};
  const bay=(e,u,w)=>{const[x,z]=e.at(u);pane(x,7.05,z,e.r,w,2.05,amber,2);e.b(w,.055,.055,trim,u,7.48,.12);pane(x,2.4,z,e.r,w,1.85,art2)};
  const wallE=(a,b)=>{const e=edge(a,b,C);e.b(e.L+.2,.34,.5,grey,0,8.9,.1);e.b(e.L+.08,.15,.36,grey,0,8.64,.08);e.b(e.L,.09,.26,grey,0,8.52,.06);e.b(e.L,.14,.14,grey,0,3.85,.04);return e};
  // западный угол с фронтоном
  const P0=wallE([-338.5,-459.8],[-340.1,-452.8]);pil(P0,-2.85,1.15);pil(P0,2.85,1.15);
  {const[x,z]=P0.at(0);// Фронтон: окно в одном уровне с соседними (2010 и 2013); полукруглое крыльцо 3701218.
   pane(x,7.05,z,P0.r,2.5,2.2,amber,0);
   for(const u of [-.76,.76])P0.b(.07,2.2,.055,trim,u,7.05,.12);
   P0.b(2.5,.07,.055,trim,0,7.48,.12);
   const cornerDoor=GM('#303e45','#ffcf8a',.3);cornerDoor.map=upperGlassTex;
   pane(x,1.85,z,P0.r,2.2,2.7,cornerDoor,1);
   P0.b(2.2,.095,.07,trim,0,2.62,.12);
   for(const u of [-.18,.18])P0.b(.055,.24,.12,trim,u,1.45,.16);
   for(const [w,d,y,h] of [[3.65,1.18,.13,.16],[3.15,.86,.29,.16]]){
    const Q=Array.from({length:13},(_,i)=>{const a=Math.PI*i/12;return P0.at(w/2*Math.cos(a),d*Math.sin(a))});
    slab(Q,y,h,stone)}

   const s=new THREE.Shape();s.moveTo(-3.6,0);s.lineTo(3.6,0);s.lineTo(0,2.3);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false});const pm=new THREE.Mesh(geo,yel);const[px,pz]=P0.at(0,-.3);pm.position.set(px,9,pz);pm.rotation.y=P0.r;g.add(pm);
   const ang=Math.atan2(2.3,3.6),len=Math.hypot(3.6,2.3);[-1,1].forEach(k=>{const[cx,cz]=P0.at(k*1.8,.05);const c=box(len+.25,.3,.75,grey,cx,10.22,cz,P0.r);c.rotation.z=-k*ang});
   const art=(w,h,draw,cw,ch,y)=>{const t=canvasTex(draw,cw,ch,true,false);const m=M('#ffffff',{map:t,transparent:true,alphaTest:.4,roughness:.6});const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);const[ax,az]=P0.at(0,.3);p.position.set(ax,y,az);p.rotation.y=P0.r;g.add(p)};
   art(2,1.15,(q,w,h)=>{q.fillStyle='#f2a62c';q.beginPath();q.moveTo(w/2,4);q.lineTo(w-4,h/2);q.lineTo(w/2,h-4);q.lineTo(4,h/2);q.fill();['#d9362e','#f2d130','#2f9e52','#2f72c4'].forEach((c,i)=>{q.fillStyle=c;q.beginPath();q.moveTo(w/2,h/2+8);q.arc(w/2,h/2+8,38,Math.PI+i*.785,Math.PI+(i+1)*.785);q.fill()});q.fillStyle='#fff';q.fillRect(w/2-28,h/2+8,56,18)},256,148,9.65);
   art(3.4,.8,(q,w,h)=>{q.fillStyle='#e9f4fb';q.fillRect(0,0,w,h);const K=['#e24b3b','#f2b630','#3f8fd6','#56a85a','#d670b0'];for(let i=0;i<7;i++){q.fillStyle=K[i%5];q.save();q.translate(60+i*65,h/2);q.rotate((i%3-1)*.3);q.fillRect(-24,-32,48,62);q.restore()}},512,120,3.75)}
  // фасад на Ленина (стык с крылом — справа) и левое крыло к Красной
  const S=wallE([-340.1,-452.8],J),sj=Math.hypot(S.at(S.L/2)[0]-J[0],S.at(S.L/2)[1]-J[1])<1?1:-1;
  // wm-3701216: широкая пилястра у угла, дальше три спаренные; u — метры от середины в сторону крыла
  pil(S,-sj*7.6,1.4);for(const u of[-1.1,3.45,7.75]){pil(S,sj*(u-.45),.55);pil(S,sj*(u+.42),.55)}
  // во втором и третьем окнах первого этажа — белые фигуры на тёмном стекле
  // По ракурсу wm-3701216: центры окон выше; общий уровень обоих рядов, не индивидуальная пиксельная подгонка.
  [-5.45,1.15,5.3].forEach((u,i)=>{const[x,z]=S.at(sj*u);pane(x,7.05,z,S.r,2.3,2.05,amber,2);S.b(2.3,.055,.055,trim,sj*u,7.48,.12);pane(x,2.4,z,S.r,2.3,1.85,i?figM:toyM)});
  {const t=canvasTex((q,w,h)=>{q.fillStyle='#2e6b45';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.font='600 22px "Golos Text",sans-serif';q.fillText('ул. Ленина',w/2,18);q.font='700 30px "Golos Text",sans-serif';q.fillText('78',w/2,46)},128,64,true,false);
   const p=new THREE.Mesh(new THREE.PlaneGeometry(.62,.31),M('#ffffff',{map:t,roughness:.6}));const[x,z]=S.at(-sj*7.2,.21);p.position.set(x,3.9,z);p.rotation.y=S.r;g.add(p)}
  const N=wallE([-334.2,-462.1],[-338.5,-459.8]);pil(N,0,.6);
  const R=wallE([-324.4,-468.9],[-334.7,-462.9]);[-.48,0,.48].forEach(k=>pil(R,k*R.L));[-.25,.25].forEach(k=>bay(R,k*R.L,2.6));
  const B=wallE([-312.8,-449.3],[-324.4,-468.9]);for(let i=0;i<5;i++){const[x,z]=B.at((i-2)*4.2);pane(x,5.6,z,B.r,1.8,2,amber,1);pane(x,2.1,z,B.r,1.8,2,winM,1)}

  /* вертикальная вывеска «УНИВЕРМАГ» ромбами на стыке корпусов */
  const vt=canvasTex((q,w,h)=>{q.textAlign='center';q.textBaseline='middle';q.font='800 62px "Golos Text",sans-serif';[...'УНИВЕРМАГ'].forEach((s,i)=>{const y=48+i*96;q.fillStyle='#b5303a';q.beginPath();q.moveTo(64,y-50);q.lineTo(124,y);q.lineTo(64,y+50);q.lineTo(4,y);q.fill();q.fillStyle='#ffd23f';q.fillText(s,64,y+4)})},128,864,true,false);
  const vm=GM('#ffffff','#ffffff',.6);vm.map=vm.emissiveMap=vt;vm.transparent=true;vm.alphaTest=.4;
  {const p=new THREE.Mesh(new THREE.PlaneGeometry(.9,6.07),vm);const[x,z]=S.at(sj*(S.L/2-.35),.42);p.position.set(x,5.85,z);p.rotation.y=S.r;g.add(p)}
   
  {const t=canvasTex((q,w,h)=>{q.clearRect(0,0,w,h);q.font='800 104px "Golos Text",sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineWidth=7;q.strokeStyle='#4a3510';q.strokeText('УНИВЕРМАГ',w/2,h/2,w-16);q.fillStyle='#b98a2e';q.fillText('УНИВЕРМАГ',w/2,h/2,w-16)},768,128,true,false);
   const p=new THREE.Mesh(new THREE.PlaneGeometry(7.2,1.2),M('#ffffff',{map:t,transparent:true,alphaTest:.4,roughness:.45,side:THREE.DoubleSide}));const[x,z]=F.at(du,2.16);p.position.set(x,4.32,z);p.rotation.y=F.r;g.add(p)}
  // Только материалы жёлтого корпуса получают метровую развёртку; соседнее
  // витражное крыло и все вывески сохраняют исходные UV.
  const metric=new Map([[yel,2],[grey,2],[oldStone,1.2],[roofM,2.4]]);
  g.traverse(o=>{if(!o.isMesh||!metric.has(o.material))return;
   const ge=o.geometry,p=ge.attributes.position,n=ge.attributes.normal,tile=metric.get(o.material);
   if(!p||!n)return;const uv=new Float32Array(p.count*2);
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
    // Для всех поверхностей — в локальных метрах, без растягивания текстуры на весь фасад.
    if(ny>nx&&ny>nz){uv[i*2]=x/tile;uv[i*2+1]=z/tile}
    else if(nx>nz){uv[i*2]=z/tile;uv[i*2+1]=y/tile}
    else{uv[i*2]=x/tile;uv[i*2+1]=y/tile}
   }
   ge.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  });
  g.name='univermag-lenina-78';g.position.y=base;finish(g)
   
   
  {{const BQ=(s,v)=>[-364+.476*s+.879*v,-437+.879*s-.476*v],E=16.8,end=S.at(-sj*S.L/2,0),A=BQ(-2.5,E),B=BQ(72,E);
   drapedPoly([A,B,F.at(-nw*F.L/2,0),J,end],SQ,1.5,3,pavB);
   const wallM=M('#97928a',{roughness:.95,side:THREE.DoubleSide}),stepM=M('#b3aea3',{roughness:.9,side:THREE.DoubleSide}),W=[],T=[];
   const q=(v,a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d),P=(p,y)=>[p[0],H(p[0],p[1])+y,p[1]],mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
   const along=(a,b,fn)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5);for(let i=0;i<n;i++)fn(mix(a,b,i/n),mix(a,b,(i+1)/n))};
   for(const[a,b]of[[end,A],[A,B],[B,F.at(-nw*F.L/2,0)]])along(a,b,(a,b)=>q(W,P(a,0),P(b,0),P(b,SQ),P(a,SQ)));
   const rise=(SQ-.214)/3;
   for(const[s0,s1]of[[-2.5,14],[35,49],[71,72]])for(const k of[0,1]){const v0=E-.34*(2-k),v1=v0+.34,y=.214+rise*(k+1);
    along(BQ(s0,v0),BQ(s1,v0),(a,b)=>{const d=[.879*.34,-.476*.34],c=[b[0]+d[0],b[1]+d[1]],e=[a[0]+d[0],a[1]+d[1]];q(W,P(a,0),P(b,0),P(b,y),P(a,y));q(T,P(a,y),P(b,y),P(c,y),P(e,y))});
    for(const s of[s0,s1])q(W,P(BQ(s,v0),0),P(BQ(s,v1),0),P(BQ(s,v1),y),P(BQ(s,v0),y))}
   for(const[v,m]of[[W,wallM],[T,stepM]]){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();const me=new THREE.Mesh(geo,m);me.receiveShadow=true;LM.add(me)}}
   const inst=(geo,m,list,cast=true)=>{const im=new THREE.InstancedMesh(geo,m,list.length),o=new THREE.Object3D();list.forEach(([x,y,z,w,h,d,ry=0,rz=0,rx=0],i)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,h,d);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=cast;im.receiveShadow=true;im.computeBoundingSphere();LM.add(im)};
   const wood=[],dk=[],soil=[],bulbs=[],wires=[],ry=F.r;
   const put=(list,u,o,y,w,h,d)=>{const[x,z]=F.at(u,o);list.push([x,H(x,z)+SQ+y-.07,z,w,h,d,ry])};
   const wire=(a,b)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();wires.push([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.012,.012,L,Math.atan2(d.x,d.z),0,-Math.asin(d.y/L)])};
   for(let u=-F.L/2+4;u<=F.L/2-4;u+=5.2){
    put(wood,u,8.8,.48,.95,.8,.95);put(soil,u,8.8,.9,.78,.06,.78);for(const y of[.2,.48,.76])put(dk,u,8.8,y,.99,.035,.99);
    for(const k of[0,1,2])put(wood,u+2.6,8.45+k*.17,.52,2.3,.06,.14);for(const y of[.74,.94])put(wood,u+2.6,8.98,y,2.3,.14,.05);for(const k of[-1,1]){put(dk,u+2.6+k*1,8.65,.29,.08,.42,.5);put(dk,u+2.6+k*1,8.98,.72,.06,.6,.05)}}
   for(let u=-F.L/2+1.5;u<=F.L/2-1;u+=2.6){const A=F.at(u,2.25),B=F.at(u,10),ya=H(...A)+SQ+5.3,yb=H(...B)+SQ+4.8;
    let prev=[A[0],ya,A[1]];for(let i=1;i<=12;i++){const k=i/12,q=[A[0]+(B[0]-A[0])*k,ya+(yb-ya)*k-Math.sin(k*Math.PI)*.45,A[1]+(B[1]-A[1])*k];wire(prev,q);if(i<12)bulbs.push([q[0],q[1]-.09,q[2],1,1,1]);prev=q}}
   for(let u=-F.L/2+1.5;u<=F.L/2-1;u+=7.8){put(dk,u,10,2.45,.11,4.9,.11)}
   wire([F.at(-F.L/2+1.5,10)[0],H(...F.at(-F.L/2+1.5,10))+SQ+4.85,F.at(-F.L/2+1.5,10)[1]],[F.at(-F.L/2+1.5+7.8*7,10)[0],H(...F.at(-F.L/2+1.5+7.8*7,10))+SQ+4.85,F.at(-F.L/2+1.5+7.8*7,10)[1]]);
   const box1=new THREE.BoxGeometry(1,1,1);inst(box1,M('#a4622f',{roughness:.75}),wood);inst(box1,M('#2c2a28',{roughness:.6,metalness:.4}),dk);inst(box1,M('#3b2f22',{roughness:1}),soil,false);inst(box1,M('#35383c',{roughness:.7}),wires,false);
   inst(new THREE.IcosahedronGeometry(.065,0),GM('#e8dcc0',0xffd9a0,2.2),bulbs,false);
   for(const u of[-18,-2,14])globeAt(...F.at(u,11),3.2+SQ);
   for(const u of[-24,-13,9,20]){const[x,z]=F.at(u,10.7);(globalThis.floraSpots??=[]).push(['maple',+x.toFixed(1),+z.toFixed(1),9,.66])}}}// n17: 5-е число — подъём над рельефом (клумбы приподнятой площади)
}
