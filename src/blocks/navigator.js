// «Навигатор», зоомагазин, парковка
import {THREE} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {mix,scene,texture,uSnow,uv,vec3} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asfGrain,asfMat,asfPaint} from '../roads/asphalt.js';
import {tileTex} from '../core/surfaces.js';
import {ribbon} from '../roads/roads.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,glowM} from '../landmarks/common.js';

 
{let s0=2718;const R=()=>{s0=(s0*16807)%2147483647;return(s0-1)/2147483646};
 /* все прямоугольные детали копятся по материалам и выводятся инстансами */
 const boxG=new THREE.BoxGeometry(1,1,1),bat=new Map(),o=new THREE.Object3D();o.rotation.order='YXZ';
 const B=(m,x,y,z,ry,sx,sy,sz,rx=0)=>{let l=bat.get(m);if(!l)bat.set(m,l=[]);o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();l.push(o.matrix.clone())};
 /* местная система: a — вдоль оси (ux,uz), b — поперёк (-uz,ux) */
 const frame=(ox,oz,ux,uz)=>({ry:Math.atan2(-uz,ux),P:(a,b)=>[ox+ux*a-uz*b,oz+uz*a+ux*b]});
 const box=(F,m,a,y,b,sx,sy,sz,rx=0)=>{const p=F.P(a,b);B(m,p[0],y,p[1],F.ry,sx,sy,sz,rx)};
 const add=(g,m,x,y,z,ry=0)=>{const me=new THREE.Mesh(g,m);me.position.set(x,y,z);me.rotation.y=ry;me.castShadow=me.receiveShadow=true;LM.add(me);return me};
 const sign=(text,w,h,bg,fg,x,y,z,ry)=>{const t=canvasTex((g,W,Hh)=>{g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(7,7,W-14,Hh-14);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=Hh*.64;do{g.font=`800 ${f}px "Golos Text",sans-serif`;f-=2}while(g.measureText(text).width>W*.9);g.fillText(text,W/2,Hh/2+f*.04)},1024,Math.round(1024*h/w),true,false);
  const m=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.55});m.userData.k=.75;glowM.push(m);const me=add(new THREE.PlaneGeometry(w,h),m,x,y,z,ry);me.castShadow=false;return me};
 /* покрытия: тот же приём, что у областей карты (со снегом) */
 const flat=(col,tex,off=1)=>{if(tex===asfGrain)return asfMat('lot',off);const m=new THREE.MeshStandardNodeMaterial({roughness:.95,metalness:0,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-off,polygonOffsetUnits:-off*2});const c=new THREE.Color(col);m.colorNode=mix(texture(tex,uv()).rgb.mul(.5).add(.6).mul(vec3(c.r,c.g,c.b)),vec3(.93,.95,.97),uSnow.mul(.8));return m};
 const sheet=(bf,m)=>{const me=new THREE.Mesh(geoFrom(bf.p,bf.u),m);me.receiveShadow=true;scene.add(me)};
 const poly=(P,off,m,uvS=8)=>{const bf=mkB();drapedPoly(P,off,4,uvS,bf);sheet(bf,m)};
 const lineB=mkB(),line=(P,w=.14,off=.15)=>ribbon(P,w,off,lineB,2);
 const dense=(a,b,st=5)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st));return Array.from({length:n+1},(_,i)=>[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)])};
 const seg=(a,b,w,off)=>line(dense(a,b),w,off);

 const conc=M('#b9b6ae',{roughness:.9}),white=M('#eceae4',{roughness:.75}),dark=M('#2c3138',{roughness:.5,metalness:.4}),
  blue=M('#1560c8',{roughness:.5,metalness:.2,side:THREE.DoubleSide}),blueL=M('#3580dc',{roughness:.45,metalness:.2}),frameW=M('#f4f4f1',{roughness:.5}),
  glass=GM('#3f5c7a',0xffc580,.6),glassD=M('#36506b',{roughness:.2,metalness:.5});

 /* крыльцо: площадка на уровне пола и ступени до земли, чтобы ничего не висело на уклоне */
 const porch=(F,m,a,b,w,d,top)=>{const gh=H(...F.P(a,b+d/2+.3)),n=Math.max(1,Math.ceil((top-gh)/.18));for(let i=0;i<n;i++){const y=top-i*(top-gh)/n;box(F,m,a,(y+gh-.3)/2,b+(i?d/2+(i-.5)*.3:0),w,y-gh+.3,i?.3:d)}};

  
 {const ux=.880,uz=-.475,F=frame(-130.5,-419.5,ux,uz),L=98.8,W=8.9,zf=W/2;
  const ys=[[-L/2,-W/2],[L/2,-W/2],[L/2,W/2],[-L/2,W/2],[0,W/2],[0,-W/2]].map(([a,b])=>H(...F.P(a,b)));const g0=Math.min(...ys)-.4,g=Math.max(...ys),top=g+6.6,rise=2.2,over=.6,hip=1.6;
  const wW=M('#eef0ee',{roughness:.88}),wP=M('#d3e6ea',{roughness:.88}),wG=M('#aeb4b6',{roughness:.88}),wT=M('#8fd3cd',{roughness:.88}),plinth=M('#8f918f',{roughness:.9});
  const SEG=[[-L/2,-20,wW],[-20,22,wP],[22,29,wG],[29,40,wT],[40,L/2,wW]],wallAt=a=>SEG.find(s=>a<=s[1])[2];
  for(const[a0,a1,m]of SEG)box(F,m,(a0+a1)/2,(g0+top)/2,0,a1-a0,top-g0,W);
  box(F,plinth,0,(g0+g+.4)/2,0,L+.1,g+.4-g0,W+.1);box(F,white,0,g+3.35,0,L+.12,.14,W+.12);box(F,white,0,top-.08,0,L+.2,.22,W+.2);
  /* вальмовая крыша и шатры эркеров — одна геометрия */
  const v=[],V=(a,y,b)=>{const p=F.P(a,b);return[p[0],y,p[1]]},tri=(...t)=>t.forEach(p=>v.push(...p));
  const half=W/2+over,slope=rise/(W/2),ridge=top+rise+.08,eave=ridge-slope*half,E=L/2+over;
  const c=[V(-E,eave,-half),V(E,eave,-half),V(E,eave,half),V(-E,eave,half)],r0=V(-E+hip,ridge,0),r1=V(E-hip,ridge,0);
  tri(c[0],c[1],r1);tri(c[0],r1,r0);tri(c[2],c[3],r0);tri(c[2],r0,r1);tri(c[1],c[2],r1);tri(c[3],c[0],r0);
  const ang=Math.atan(slope),sl=half/Math.cos(ang);
  for(const sd of[-1,1]){for(let a=-E+hip+.3;a<E-hip;a+=.8)box(F,blueL,a,ridge-slope*half/2+.05,sd*half/2,.09,.05,sl,sd*ang);box(F,white,0,eave-.08,sd*half,E*2,.14,.1)}
  box(F,blueL,0,ridge+.06,0,L+over*2-hip*2,.16,.34);
  const BAYS=[-39,-19.5,0,19,39],fw=1.6,sw=2.45,dp=.9;
  for(const a of BAYS){const m=wallAt(a),y0=g+3.55,h=top-y0;
   /* эркер: лицевая грань и две скошенные */
   box(F,m,a,y0+h/2,zf+dp/2,fw*2,h,dp);box(F,white,a,y0,zf+dp/2,fw*2+.1,.16,dp+.1);
   for(const k of[-1,0,1]){box(F,frameW,a+k*1,y0+1.55,zf+dp+.03,.94,1.75,.06);box(F,glass,a+k*1,y0+1.55,zf+dp+.07,.8,1.6,.04)}
   for(const s of[-1,1]){const du=(sw-fw),len=Math.hypot(du,dp),th=s*Math.atan2(dp,du),am=a+s*(fw+du/2),bm=zf+dp/2,p=F.P(am,bm),n=[s*dp/len,du/len];
    B(m,...(q=>[q[0],y0+h/2,q[1]])(F.P(am-n[0]*.08,bm-n[1]*.08)),F.ry+th,len,h,.16);
    for(const[dd,mm,w,hh]of[[.03,frameW,.85,1.75],[.07,glass,.7,1.6]]){const q=F.P(am+n[0]*dd,bm+n[1]*dd);B(mm,q[0],y0+1.55,q[1],F.ry+th,w,hh,.05)}}
   /* шатёр над эркером */
   const o=.35,base=top-.06,apex=V(a,top+1.35,zf-.5),R=[V(a-sw-o,base,zf-.5),V(a-sw-o,base,zf+.25),V(a-fw-o*.5,base,zf+dp+o),V(a+fw+o*.5,base,zf+dp+o),V(a+sw+o,base,zf+.25),V(a+sw+o,base,zf-.5)];
   for(let i=0;i<5;i++)tri(R[i],R[i+1],apex)}
  add(geoFrom(v),blue,0,0,0);
   
  const win=(a,w=1.5,fr=frameW)=>{box(F,fr,a,g+5.05,zf+.03,w+.18,1.55,.08);box(F,R()<.6?glass:glassD,a,g+5.05,zf+.08,w,1.36,.05);box(F,fr,a,g+5.05,zf+.115,.07,1.36,.03)};
  for(const a of[-46,-33,-29,-25.5,-13,-9,7,12.5,24.6,27.3,44.5])win(a);
  for(const a of[31,34.2]){win(a,1.6,dark);const p=F.P(a,zf+.15);sign('TATTOO',1.3,.42,'#14161a','#e9e9e9',p[0],g+5.35,p[1],F.ry)}
  /* вертикальные тёмные вывески на восточном эркере (текст повёрнут) */
  {const t=canvasTex((c,w,h)=>{c.fillStyle='#14161a';c.fillRect(0,0,w,h);c.fillStyle='#e9e9e9';c.font='800 78px "Golos Text",sans-serif';c.textAlign='center';c.textBaseline='middle';c.translate(w/2,h/2);c.rotate(Math.PI/2);c.fillText('TATTOO',0,4)},96,384,true,false);
   const m=M('#ffffff',{map:t,roughness:.6}),pg=new THREE.PlaneGeometry(.55,2.3);for(const a of[37.9,40.1]){const p=F.P(a,zf+dp+.12);add(pg,m,p[0],g+5.1,p[1],F.ry)}}
   
  const n=15,st=L/n;
  for(let i=0;i<n;i++){const a=-L/2+st*(i+.5),av=a-st*.16,ad=a+st*.3;
   box(F,frameW,av,g+1.65,zf+.03,st*.56,2.25,.08);box(F,glass,av,g+1.65,zf+.08,st*.56-.2,2.05,.05);for(const k of[-1,0,1])box(F,frameW,av+k*st*.14,g+1.65,zf+.115,.07,2.05,.03);
   box(F,frameW,ad,g+1.3,zf+.03,1.35,2.6,.08);box(F,glass,ad,g+1.35,zf+.08,1.1,2.35,.05);box(F,dark,ad,g+1.3,zf+.12,.06,2.35,.03);
   porch(F,conc,ad,zf+.55,1.7,1.1,g+.2);if(i%3===1)box(F,dark,av,g+3.02,zf+.09,st*.56,.46,.08)}
  /* окна с тыла и на торцах */
  for(let a=-L/2+1.9;a<L/2-1;a+=3.15)for(const[y,w,h]of[[5,1.4,1.35],[1.8,1.12,1.02]]){box(F,frameW,a,g+y,-zf-.03,w+.18,h+.18,.08);box(F,glassD,a,g+y,-zf-.08,w,h,.05)}
  for(const e of[-1,1])for(const b of[-2,2])for(const y of[1.8,5]){box(F,frameW,e*(L/2+.03),g+y,b,.08,1.45,1.3);box(F,glass,e*(L/2+.08),g+y,b,.05,1.25,1.1)}
  for(const a of[9.5,-29.5]){const p=F.P(a,zf+.2);box(F,dark,a,g+3.05,zf+.12,9.2,.66,.1);sign('НАВИГАТОР',9,.56,'#123a7a','#ffffff',p[0],g+3.05,p[1],F.ry)}
  {const p=F.P(L/2+.14,0);sign('НАВИГАТОР',6.4,.9,'#123a7a','#ffffff',p[0],g+3.45,p[1],F.ry+Math.PI/2)}
 }

 /* --- зоомагазин: дом DB 72 --- */
 {const C=[[-153,-371],[-159,-386],[-151,-390],[-144,-375]],ys=C.map(p=>H(...p)),g=Math.max(...ys),g0=Math.min(...ys)-.4,F=frame(-151.75,-380.5,.914,-.406),W=9.5,D=16.2;
  /* a — поперёк дома (на восток), b — вдоль (на юг) */
  const wall=M('#efe9dc',{roughness:.88}),green=M('#2f8a57',{roughness:.6});
  box(F,wall,0,(g0+g+3.7)/2,0,W,g+3.7-g0,D);box(F,M('#8a857b'),0,(g0+g+.35)/2,0,W+.1,g+.35-g0,D+.1);box(F,green,0,g+3.55,0,W+.24,.6,D+.24);box(F,M('#77797b',{roughness:.9}),0,g+3.9,0,W-.3,.12,D-.3);
  const zf=D/2;for(const a of[-2.7,2.7]){box(F,frameW,a,g+1.55,zf+.03,3,2.1,.08);box(F,glass,a,g+1.55,zf+.08,2.8,1.9,.05);box(F,frameW,a,g+1.55,zf+.115,.07,1.9,.03)}
  box(F,frameW,0,g+1.3,zf+.03,1.5,2.6,.08);box(F,glass,0,g+1.3,zf+.08,1.26,2.36,.05);box(F,dark,0,g+1.3,zf+.12,.06,2.36,.03);porch(F,conc,0,zf+.6,2.2,1.2,g+.2);box(F,green,0,g+2.78,zf+.55,2.5,.1,1.1,.14);
  {const p=F.P(0,zf+.16);sign('ЗООМАГАЗИН',7.6,.8,'#2f8a57','#ffffff',p[0],g+3.35,p[1],F.ry)}
  /* западный фасад: к подъезду и скверу */
  for(const b of[-4.8,4.8]){box(F,frameW,-W/2-.03,g+1.55,b,.08,1.9,3.4);box(F,glass,-W/2-.08,g+1.55,b,.05,1.7,3.2);box(F,frameW,-W/2-.115,g+1.55,b,.03,1.7,.07)}
  box(F,frameW,-W/2-.03,g+1.3,0,.08,2.6,1.5);box(F,glass,-W/2-.08,g+1.3,0,.05,2.36,1.26);{const G=frame(...F.P(-W/2,0),.406,.914);porch(G,conc,0,.6,2.2,1.2,g+.2)}
  box(F,green,-W/2-.6,g+2.72,0,1.2,.1,2.6);for(const b of[-4.8,4.8])box(F,green,-W/2-.45,g+2.6,b,.9,.08,3.6);
  poly([F.P(-W/2,-7),F.P(-W/2,8),F.P(-W/2-4.6,8),F.P(-W/2-4.6,-7)],.066,flat('#c2bcae',tileTex,2),3);
  {const p=F.P(-W/2-.16,0);sign('ЗООМАГАЗИН',9,.85,'#2f8a57','#ffffff',p[0],g+3.05,p[1],F.ry-Math.PI/2)}}

 /* --- парковка к югу от зоомагазина: разметка и места для машин (модели ставит раздел машин) --- */
 {const F=frame(-159.5,-368,.914,-.406);poly([F.P(-.5,.4),F.P(14.2,.4),F.P(13.8,19.5),F.P(-.5,19.5)],.078,flat('#5c5f62',asfGrain,3),14);
  poly([F.P(-.5,7),F.P(-.5,12.5),[-162.3,-355.5],[-164.5,-362]],.074,flat('#5c5f62',asfGrain,3),14);
  for(const[b0,b1]of[[1.4,6.6],[13.4,18.6]])for(let i=0;i<=5;i++)seg(F.P(.2+i*2.65,b0),F.P(.2+i*2.65,b1),.12,.13);
  /* машины стоят поперёк ряда: перёд смотрит вдоль b */
  for(const[i,b,back]of[[0,4,0],[2,4,1],[1,16,0],[4,16,1]]){const[x,z]=F.P(.2+i*2.65+1.325,b);(globalThis.carSpots??=[]).push([x,z,F.ry+(back?Math.PI:0)])}
  foot.push([F.P(0,0),F.P(14,0),F.P(14,19),F.P(0,19)])}

 sheet(lineB,asfPaint('#d6d3ca',7));
 for(const[m,l]of bat){const me=new THREE.InstancedMesh(boxG,m,l.length);l.forEach((q,i)=>me.setMatrixAt(i,q));me.castShadow=me.receiveShadow=true;LM.add(me)}
}
