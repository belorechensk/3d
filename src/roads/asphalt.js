// Асфальт, разметка, бордюры: текстуры и материалы
import {late} from '../core/late.js';
import {THREE,TSL} from '../core/loader.js';
import {lerp,mobile,rnd} from '../core/geo.js';
import {float,mix,positionWorld,texture,tsmooth,uSnow,uWet,uv,vec3} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom,offsetLine} from '../core/draping.js';

 
for(let i=0;i<70240;i++)rnd();// прежняя текстура асфальта тратила столько же случайных чисел: цвета домов не меняются
let asfK=4177;const asfR=()=>(asfK=(asfK*48271)%2147483647)/2147483647;
const asfWrap=(w,h,x,y,r,fn)=>{for(const dx of[-w,0,w])for(const dy of[-h,0,h])if(x+dx>-r&&x+dx<w+r&&y+dy>-r&&y+dy<h+r)fn(x+dx,y+dy)};
function asfData(t){t.anisotropy=16;return t}
// зерно щебня, плитка 3 м: R — зёрна асфальта, G — пятна стёртости краски (~5-10 см)
const asfGrain=asfData(canvasTex((g,w,h)=>{const n=w*h,A=new Float32Array(n),B=new Float32Array(n);
 const dot=(M,x,y,r,v)=>{for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){const d=Math.hypot(i-x,j-y);if(d<r)M[((j+h)%h)*w+(i+w)%w]+=v*Math.min(1,r-d)}};
 for(let i=0;i<42000;i++){const v=asfR();dot(A,asfR()*w,asfR()*h,1.2+asfR()*asfR()*3.4,v<.5?-.14-asfR()*.14:.12+asfR()*.2)}
 for(let i=0;i<2600;i++)dot(B,asfR()*w,asfR()*h,4+asfR()*asfR()*26,asfR()<.5?-.22:.22);
 let ma=0,mb=0;for(let i=0;i<n;i++){A[i]+=(asfR()-.5)*.2;ma+=A[i];mb+=B[i]}ma/=n;mb/=n;
 const im=g.createImageData(w,h),D=im.data;for(let i=0;i<n;i++){D[i*4]=128+(A[i]-ma)*255;D[i*4+1]=128+(B[i]-mb)*255;D[i*4+2]=128;D[i*4+3]=255}g.putImageData(im,0,0)},1024,1024,false));
const asphaltTex=asfGrain;// старое имя: на случай нового кода других разделов
// плитка 23 м: R — трещины, G — заплатки (128 = нет), B — залитые битумом швы
const asfDetail=asfData(canvasTex((g,w,h)=>{g.fillStyle='rgb(0,128,0)';g.fillRect(0,0,w,h);const px=w/23;
 for(let i=0;i<13;i++){const x=asfR()*w,y=asfR()*h,pw=(.7+asfR()*3)*px,ph=(.6+asfR()*1.6)*px,a=(asfR()<.5?0:Math.PI/2)+(asfR()-.5)*.08,v=asfR()<.68?82+asfR()*22|0:152+asfR()*18|0;
  asfWrap(w,h,x,y,pw,(X,Y)=>{g.save();g.translate(X,Y);g.rotate(a);g.fillStyle=`rgb(0,${v},0)`;g.fillRect(-pw/2,-ph/2,pw,ph);g.strokeStyle=`rgb(0,${v},150)`;g.lineWidth=2;g.strokeRect(-pw/2,-ph/2,pw,ph);g.restore()})}
 g.globalCompositeOperation='lighten';g.lineCap='round';
 const walk=(col,lw,len,x,y,a,step,jit)=>{const P=[[x,y]];for(let k=0;k<len;k++){a+=(asfR()-.5)*jit;x+=Math.cos(a)*step;y+=Math.sin(a)*step;P.push([x,y])}
  for(const dx of[-w,0,w])for(const dy of[-h,0,h]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0]+dx,p[1]+dy):g.moveTo(p[0]+dx,p[1]+dy));g.stroke()}};
 for(let i=0;i<70;i++)walk(`rgb(${150+asfR()*105|0},0,0)`,1+asfR()*1.3,8+asfR()*30|0,asfR()*w,asfR()*h,asfR()*7,7,1.1);
 for(let i=0;i<9;i++)walk('rgb(0,0,235)',3+asfR()*2.5,20+asfR()*40|0,asfR()*w,asfR()*h,(i%2)*1.5708+(asfR()-.5)*.3,12,.28)},1024,1024,false));
// крупные неровности тона: гладкий шум, два независимых канала
const asfMacro=asfData(canvasTex((g,w,h)=>{const lat=n=>{const a=[];for(let i=0;i<n*n;i++)a.push(asfR());return(u,v)=>{const x=u*n,y=v*n,i=x|0,j=y|0,f=x-i,q=y-j,s=f*f*(3-2*f),t=q*q*(3-2*q),at=(I,J)=>a[(J%n)*n+I%n];return lerp(lerp(at(i,j),at(i+1,j),s),lerp(at(i,j+1),at(i+1,j+1),s),t)}};
 const C=[0,1].map(()=>[lat(5),lat(11),lat(23)]),im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;C.forEach((o,c)=>im.data[k+c]=255*(o[0](x/w,y/h)*.55+o[1](x/w,y/h)*.3+o[2](x/w,y/h)*.15));im.data[k+3]=255}g.putImageData(im,0,0)},256,256,false));
// карта улиц (метры мира): R — колеи, G — чистая середина проезжей части (вне её пыль у бордюра), B — свежесть. Рисуется в asfRoadMap() после постройки дорог
const ASF={x:-730,z:-890,w:1200,h:1600};
const asfMapC=document.createElement('canvas');asfMapC.width=mobile?1536:3072;asfMapC.height=mobile?2048:4096;
const asfMap=new THREE.CanvasTexture(asfMapC);asfMap.flipY=false;asfMap.anisotropy=8;
function asfRoadMap(){const g=asfMapC.getContext('2d'),k=asfMapC.width/ASF.w;g.fillStyle='#000';g.fillRect(0,0,asfMapC.width,asfMapC.height);
 g.setTransform(k,0,0,k,-ASF.x*k,-ASF.z*k);g.globalCompositeOperation='lighten';g.lineJoin='round';g.lineCap='round';
 const line=(P,col,lw,cap='round')=>{if(P.length<2)return;g.lineCap=cap;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
 const F={S:255,t:215,r:120,u:50,s:25};
 for(const r of late.roadLines){if(r.k==='f')continue;const w=r.w;line(r.P,`rgb(0,0,${F[r.k]??25})`,w+2.5);line(r.P,'rgb(0,110,0)',w-.5);line(r.P,'rgb(0,255,0)',w-1.7);
  const n=r.lanes||(w>=12?4:w>=5.5?2:1),lw=w/n;
  for(let l=0;l<n;l++){const c=(l+.5)*lw-w/2;for(const d of[-.85,.85]){const O=offsetLine(r.P,c+d);line(O,'rgb(120,0,0)',.95,'butt');line(O,'rgb(235,0,0)',.45,'butt')}}}
 asfMap.needsUpdate=true}
const asfSrgb=h=>{const c=new THREE.Color(h);return vec3(c.r,c.g,c.b)};
const asfXZ=()=>positionWorld.xz;
const asfRot=(p,s)=>TSL.vec2(p.x.mul(.8).sub(p.y.mul(.6)),p.x.mul(.6).add(p.y.mul(.8))).div(s);
// kind: road — проезжая часть, lot — стоянки и площадки, walk — асфальтовые тротуары
const asfCache={};
function asfMat(kind,off=2,wetK=1){const key=kind+off+'_'+wetK;if(asfCache[key])return asfCache[key];
 const m=new THREE.MeshStandardNodeMaterial({metalness:0,polygonOffset:true,polygonOffsetFactor:-off,polygonOffsetUnits:-off*2,side:kind==='lot'?THREE.DoubleSide:THREE.FrontSide});
 const p=asfXZ(),gr=texture(asfGrain,p.div(3)).r.sub(.5),m1=texture(asfMacro,p.div(47)).r,m2=texture(asfMacro,asfRot(p,173)).g,mk=texture(asfMacro,asfRot(p,61)).r,
  d=texture(asfDetail,p.div(23)),d2=texture(asfDetail,asfRot(p,31));
 const map=kind==='road'?texture(asfMap,p.sub(TSL.vec2(ASF.x,ASF.z)).div(TSL.vec2(ASF.w,ASF.h))):null;
 const main=map?map.b:float(0),tr=map?map.r:float(0),dustK=map?float(1).sub(map.g):float(0);
 let c=mix(asfSrgb(kind==='walk'?'#958d80':'#8c8579'),asfSrgb('#6c675e'),main);
 c=c.mul(gr.mul(.85).add(1)).mul(m1.mul(.3).add(m2.mul(.22)).add(.74));
 c=c.mul(tr.mul(mix(float(.23),float(-.17),main)).add(1));// колеи: на старом светлее, на свежем темнее
 const old=mix(float(1),float(.3),main),patch=tsmooth(.47,.6,mk),crk=tsmooth(.36,.6,float(1).sub(mk).add(m1.sub(.5).mul(.5)));
 c=c.mul(d.g.sub(.5).mul(patch).add(d2.g.sub(.5).mul(float(1).sub(patch)).mul(.45)).mul(old.mul(.6).add(.3)).add(1));
 c=c.mul(float(1).sub(d.r.mul(crk).add(d2.r.mul(patch).mul(.6)).mul(old.mul(.55))));
 c=c.mul(float(1).sub(d.b.mul(patch.mul(.7).add(.3)).mul(old.mul(.3))));
 c=mix(c,asfSrgb('#a09684').mul(gr.mul(.5).add(1)),dustK.mul(m1.mul(.9).add(.15)).mul(.6).clamp(0,.7));
 m.colorNode=mix(c.mul(float(1).sub(uWet.mul(.3*wetK))),vec3(.9,.92,.94),uSnow.mul(.75));
 m.roughnessNode=float(.93).sub(uWet.mul(.62*wetK)).sub(uWet.mul(tr).mul(.1));
 return asfCache[key]=m}
// краска разметки: потёртая, не светится. Жёлтые полосы: asfPaint('#d9b23a')
function asfPaint(col='#d6d3ca',off=2){const m=new THREE.MeshStandardNodeMaterial({metalness:0,polygonOffset:true,polygonOffsetFactor:-off,polygonOffsetUnits:-off*2,side:off>2?THREE.DoubleSide:THREE.FrontSide});
 const p=asfXZ(),G=texture(asfGrain,p.div(3)),wear=texture(asfGrain,asfRot(p,1.9)).g,mk=texture(asfMacro,asfRot(p,29)).g,d=texture(asfDetail,p.div(23));
 const w=tsmooth(.5,.82,wear.add(mk.sub(.5).mul(.55))).mul(.32).add(d.r.mul(.5)).clamp(0,.8);
 const c=mix(asfSrgb(col),asfSrgb('#76726b'),w).mul(G.r.sub(.5).mul(.45).add(1));
 m.colorNode=mix(c.mul(float(1).sub(uWet.mul(.15))),vec3(.9,.92,.94),uSnow.mul(.75));m.roughnessNode=float(.75).sub(uWet.mul(.31));return m}
// бордюрный камень: бетон, стык через каждый метр (uv.y идёт вдоль ленты)
const asfCurbTex=asfData(canvasTex((g,w,h)=>{g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=asfR()<.5?`rgba(60,58,55,${asfR()*.4})`:`rgba(235,232,225,${asfR()*.35})`;g.fillRect(asfR()*w,asfR()*h,1+asfR()*3,1+asfR()*3)}
 g.fillStyle='rgba(175,170,160,.5)';g.fillRect(0,h-9,w,3);g.fillStyle='rgb(48,45,40)';g.fillRect(0,h-6,w,6)},64,256,false));
function asfCurbM(len=1,off=2){const m=new THREE.MeshStandardNodeMaterial({metalness:0,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-off,polygonOffsetUnits:-off*2});
 const t=texture(asfCurbTex,uv().mul(TSL.vec2(1,len))).r,mk=texture(asfMacro,asfXZ().div(19)).r;
 const c=asfSrgb('#aaa79f').mul(t.sub(.5).mul(.9).add(1)).mul(mk.mul(.4).add(.8));
 m.colorNode=mix(c.mul(float(1).sub(uWet.mul(.2))),vec3(.9,.92,.94),uSnow.mul(.75));m.roughnessNode=float(.88).sub(uWet.mul(.3));return m}
// высота бордюра: боковые грани вниз от краёв ленты (B состоит только из ribbon), lift поднимает верх
function asfCurbGeo(B,lift=0,h=.12){const p=[],u=[];
 for(let k=0;k<B.p.length/3;k++){p.push(B.p[k*3],B.p[k*3+1]+lift,B.p[k*3+2]);u.push(B.u[k*2],B.u[k*2+1])}
 // стенки: соседние отрезки, лежащие на одной прямой (до 1 см, не длиннее 8 м), сливаются в один — меньше треугольников
 const side=(ia,ib)=>{let run=null;const flush=()=>{if(!run)return;const[A,va]=run.P[0],[C,vc]=run.P[run.P.length-1],Ad=[A[0],A[1]-h,A[2]],Cd=[C[0],C[1]-h,C[2]];p.push(...A,...Ad,...C,...C,...Ad,...Cd);u.push(.5,va,.3,va,.5,vc,.5,vc,.3,va,.3,vc);run=null};
  const off=(q,a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1,t=((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1]+(q[2]-a[2])*d[2])/L;return Math.hypot(q[0]-a[0]-t*d[0],q[1]-a[1]-t*d[1],q[2]-a[2]-t*d[2])};
  for(let i=0;i*18<B.p.length;i++){const v=k=>{const n=(i*6+k)*3;return[B.p[n],B.p[n+1]+lift,B.p[n+2]]},t=k=>B.u[(i*6+k)*2+1],A=[v(ia),t(ia)],C=[v(ib),t(ib)];
   if(run){const a=run.P[0][0],last=run.P[run.P.length-1];if(Math.hypot(last[0][0]-A[0][0],last[0][1]-A[0][1],last[0][2]-A[0][2])<.002&&Math.abs(last[1]-A[1])<1e-4&&Math.hypot(C[0][0]-a[0],C[0][2]-a[2])<8&&run.P.slice(1).every(q=>off(q[0],a,C[0])<.01)){run.P.push(C);continue}flush()}
   run={P:[A,C]}}flush()};
 side(0,1);side(2,5);
 return geoFrom(p,u)}

export {asfGrain,asfMat,asfPaint,asfCurbM,asfCurbGeo,asphaltTex,asfRoadMap};
