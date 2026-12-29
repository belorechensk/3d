// Сквер Афганцев
import {THREE,TSL} from '../core/loader.js';
import {rnd,setSeed} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {areaMats} from '../ground/areas.js';
import {ribbon,roadLines} from '../roads/roads.js';
import {AFG} from '../roads/street-plan.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {LM,M,blockFoot,curbB,nightHooks} from '../landmarks/common.js';
import {globeAt} from '../landmarks/street-furniture.js';
import {bake,limb} from '../park/figures.js';

 
{const A=[[-226,-371],[-180,-373],[-170,-345],[-190,-333],[-222,-333],[-228,-345]];let afgCx=0,afgCz=0;A.forEach(p=>{afgCx+=p[0];afgCz+=p[1]});afgCx/=A.length;afgCz/=A.length;
 const lawnB=mkB();drapedPoly(A,.06,6,7,lawnB);{const me=new THREE.Mesh(geoFrom(lawnB.p,lawnB.u),areaMats.grass||M('#7a9455'));me.receiveShadow=true;scene.add(me)}
 // локальная система памятника: x — вправо для смотрящего от Ленина, z — к нему (лицевая сторона)
 const afgO=[-210.5,-343],afgF=[-.889,.458],afgR=[.458,.889],afgRY=Math.atan2(afgF[0],afgF[1]);
 const afgW=(x,z)=>[afgO[0]+afgR[0]*x+afgF[0]*z,afgO[1]+afgR[1]*x+afgF[1]*z];
 const afgRect=(x0,z0,x1,z1)=>[afgW(x0,z0),afgW(x1,z0),afgW(x1,z1),afgW(x0,z1)];
 /* дорожки серой плитки */
 const afgTile=canvasTex((g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const n=10;for(let j=0;j<n;j++)for(let i=-1;i<6;i++){const k=Math.abs(Math.sin(i*12.9+j*78.2)*437.5)%1;g.fillStyle=`rgba(30,30,35,${k*.2})`;g.fillRect(i*w/5+(j%2)*w/10,j*h/n,w/5,h/n);g.strokeStyle='rgba(20,20,22,.45)';g.lineWidth=2;g.strokeRect(i*w/5+(j%2)*w/10,j*h/n,w/5,h/n)}},256,256);
 const afgPaveM=roadMat('#8f8c88',afgTile,1,.9,.6);
 const afgLay=(B,m)=>{const me=new THREE.Mesh(geoFrom(B.p,B.u),m);me.receiveShadow=true;scene.add(me)};
 {const B=mkB();const poly=(P,off)=>{drapedPoly(P,off,3,2,B);foot.push(P)};
  poly(afgRect(-2.9,3.2,2.9,16.2),.125);poly(afgRect(-3.6,-3.6,3.6,3.2),.126);
  


  const E=mkB(),J=[-187.3,-359.5];
  // у дорожек: s — метры от перекрёстка J по направлению (u,v), o — вбок от оси
  globalThis.afgBy=(u,v,s,o)=>{const l=Math.hypot(u,v);return[J[0]+u/l*s-v/l*o,J[1]+v/l*s+u/l*o]};
  // kerb=[точка,направление] — край проезда: торец дорожки скашивается ровно по его бордюру (2.2 м от оси)
  const way=(P,w,kerb)=>{const cut=c=>{if(!kerb)return c;const[A,D]=kerb,l=Math.hypot(...D),N=[-D[1]/l,D[0]/l],a=P[P.length-2],b=P[P.length-1],m=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/m,(b[1]-a[1])/m],t=((A[0]+N[0]*2.2-c[0])*N[0]+(A[1]+N[1]*2.2-c[1])*N[1])/(u[0]*N[0]+u[1]*N[1]);return[c[0]+u[0]*t,c[1]+u[1]*t]};roadLines.push({k:'f',n:'',P,w});
   const lay1=(T,h,off)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L*h,nz=(b[0]-a[0])/L*h,end=i===P.length-2,q1=[b[0]+nx,b[1]+nz],q2=[b[0]-nx,b[1]-nz],Q=[[a[0]+nx,a[1]+nz],end?cut(q1):q1,end?cut(q2):q2,[a[0]-nx,a[1]-nz]];drapedPoly(Q,off,2,2,T);if(off===.12)foot.push(Q)}
    for(let i=1;i<P.length-1;i++)drapedPoly(Array.from({length:12},(_,k)=>[P[i][0]+Math.cos(k*Math.PI/6)*h,P[i][1]+Math.sin(k*Math.PI/6)*h]),off,2,2,T)};
   lay1(B,w/2,.12);lay1(E,w/2+.12,.11)};
  way([J,[-175.5,-376.3]],2.8,[[-177,-384],[7,15]]);// на северо-восток, к стоянке у Щорса
  way([J,[-171.1,-366]],2.4,[[-170,-369],[7,14]]);// на восток-северо-восток, к стоянке
  way([J,[-176.4,-342.8]],2.4);// на юго-восток, к жёлтому зданию
  way([J,[-195.8,-370.9]],2.4);// на северо-запад, к тротуару
  way([J,[-228.6,-344.5]],2.8);// на запад-юго-запад, на площадь
  {// поворот у монумента — плавная дуга (кривая Безье), дальше почти прямая до площади
   const P1=[-204.9,-334.4],l=Math.hypot(P1[0]-J[0],P1[1]-J[1]),a=[P1[0]-(P1[0]-J[0])/l*9,P1[1]-(P1[1]-J[1])/l*9],b=afgW(9.6,11);
   way([J,...Array.from({length:9},(_,i)=>{const t=i/8,u=1-t;return[u*u*a[0]+2*u*t*P1[0]+t*t*b[0],u*u*a[1]+2*u*t*P1[1]+t*t*b[1]]}),afgW(8,19),afgW(6.6,23)],2.6)}// на юго-запад, мимо памятника на площадь
  way([[-228.6,-350.6],[-224.6,-355.5],[-224.3,-369.6],[-181,-371.6],[-178.6,-371.7]],2.2);// тротуар вдоль Щорса
  way([afgW(-3.4,0),afgW(-7.8,0)],1.7);way([afgW(3.4,0),afgW(9.9,0)],1.7);
  drapedPoly(Array.from({length:16},(_,k)=>[J[0]+Math.cos(k*Math.PI/8)*3,J[1]+Math.sin(k*Math.PI/8)*3]),.12,2,2,B);
  drapedPoly(Array.from({length:16},(_,k)=>[J[0]+Math.cos(k*Math.PI/8)*3.12,J[1]+Math.sin(k*Math.PI/8)*3.12]),.11,2,2,E);
  afgLay(E,roadMat('#6f6c69',afgTile,1,.9,.6));
  /* где дорожки выходят на площадь, её бордюр опущен заподлицо (центр проёма и полуширина) */
  AFG.gaps=[[-228.2,-344.8,1.8],[-228.4,-350.6,1.4],[...afgW(0,16),3.1],[...afgW(6.9,21.8),1.7]];
  afgLay(B,afgPaveM);
  for(const x of[-2.98,2.98])ribbon([afgW(x,3.3),afgW(x,14.6)],.16,.17,curbB,2)}
 /* памятник */
 const g0=Math.max(...[[0,0],[-2,2.6],[2,2.6],[-2,-1.6],[2,-1.6]].map(p=>H(...afgW(...p))))+.13;
 const afgG=new THREE.Group();
 const speck=canvasTex((g,w,h)=>{g.fillStyle='#5c2a22';g.fillRect(0,0,w,h);let s=11;const r=()=>(s=(s*48271)%2147483647)/2147483647;const C=['#2a1411','#7a3c2e','#965848','#40201b','#8a6a62'];for(let i=0;i<2600;i++){g.fillStyle=C[r()*5|0];g.fillRect(r()*w,r()*h,1+r()*2.5,1+r()*2.5)}},256,256);
 // ночная подсветка: два «прожектора» снизу спереди, посчитанные в материале (без новых источников света на сцене)
 const uAfg=TSL.uniform(0);nightHooks.push(n=>uAfg.value=n);
 const afgLit=(c,o,k)=>{const m=new THREE.MeshStandardNodeMaterial(Object.assign({color:c,roughness:.5,metalness:.1},o));
  const dir=s=>TSL.vec3(afgF[0]*.75+s*afgR[0]*.6,-.28,afgF[1]*.75+s*afgR[1]*.6).normalize(),lit=TSL.normalWorld.dot(dir(1)).max(0).pow(3).add(TSL.normalWorld.dot(dir(-1)).max(0).pow(3).mul(.55));
  const fall=TSL.float(1).sub(TSL.positionWorld.y.sub(g0+1).div(6)).clamp(.3,1),col=new THREE.Color(o.map?'#8a3a2c':c).lerp(new THREE.Color('#ffd9a8'),.3);
  m.emissiveNode=TSL.vec3(col.r,col.g,col.b).mul(uAfg.mul(lit.mul(fall).add(.02)).mul(k));return m};
 const gran=afgLit('#ffffff',{map:speck,roughness:.2,metalness:.15},.055/* nt2 */);
 const steel=afgLit('#a4abb3',{metalness:.88,roughness:.27,side:THREE.DoubleSide},.15/* nt2 */);
 const steelIn=M('#343941',{metalness:.7,roughness:.42,side:THREE.BackSide}),steelOut=afgLit('#8e959e',{metalness:.88,roughness:.3},.1/* nt2 */);
 const steelBand=afgLit('#666e78',{metalness:.9,roughness:.24,side:THREE.DoubleSide},.24/* nt2 */);
 const weld=M('#5a6068',{metalness:.8,roughness:.4});
 const bronze=afgLit('#352b21',{metalness:.45,roughness:.58,side:THREE.DoubleSide},.45/* nt2 */);
 const rock=M('#3b3835',{roughness:.8}),black=M('#121214',{roughness:.18,metalness:.3}),iron=M('#1b1a1b',{metalness:.55,roughness:.45}),brownI=M('#3a2a23',{metalness:.45,roughness:.5});
 const add=(geo,m,x=0,y=0,z=0)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);afgG.add(me);return me};
 const bx_=(w,h,d,m,x,y,z)=>{const ge=new THREE.BoxGeometry(w,h,d),uv=ge.attributes.uv,p=ge.attributes.position,n=ge.attributes.normal;for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i));uv.setXY(i,(a>.5?p.getZ(i):p.getX(i))*.8,(b>.5?p.getZ(i):p.getY(i))*.8)}return add(ge,m,x,y,z)};
 const geoT=(pos)=>{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));ge.computeVertexNormals();return ge};
 // сглаживание: общая нормаль у совпадающих вершин (без гранёности)
 const soft=ge=>{const p=ge.attributes.position.array,n=ge.attributes.normal.array,M_=new Map(),K=i=>Math.round(p[i]*2000)+','+Math.round(p[i+1]*2000)+','+Math.round(p[i+2]*2000);for(let i=0;i<p.length;i+=3){const k=K(i);let v=M_.get(k);if(!v)M_.set(k,v=[0,0,0]);v[0]+=n[i];v[1]+=n[i+1];v[2]+=n[i+2]}for(let i=0;i<p.length;i+=3){const v=M_.get(K(i)),l=Math.hypot(...v)||1;n[i]=v[0]/l;n[i+1]=v[1]/l;n[i+2]=v[2]/l}return ge};
 // стилобат .42 м, три ступени между передними тумбами, тумбы по бокам
 bx_(3.5,.7,3.45,gran,0,.07,.125);
 for(let i=0;i<3;i++)bx_(2.7,.14*(3-i)+.3,.27,gran,0,(.14*(3-i)-.3)/2,1.985+i*.27);
 for(const s of[-1,1]){bx_(.76,.76,.9,gran,s*1.73,.08,2.2);bx_(.8,.04,.94,gran,s*1.73,.48,2.2);bx_(.5,.75,.85,gran,s*1.95,.07,-.05);bx_(.54,.04,.89,gran,s*1.95,.46,-.05)}
 // круглый постамент
 add(new THREE.CylinderGeometry(1.25,1.25,.46,48),gran,0,.65,0);add(new THREE.CylinderGeometry(1.3,1.3,.05,48),gran,0,.9,0);
 const top=.925;
  
 for(const s of[-1,1]){const pl=bx_(.42,.025,.6,black,s*.78,top+.02,.45);pl.rotation.y=s*.5}
 // «шатёр»: задняя раскрытая оболочка и две лицевые полосы-опоры
 const apex=3.25,rOf=y=>.12+1.03*Math.pow(Math.max(0,(apex-y)/(apex-top)),.84);
 {const pos=[],NY=14,NA=36,a0=1.42,a1=Math.PI*2-1.42;const v=(i,j)=>{const y=top+(apex-top)*j/NY,a=a0+(a1-a0)*i/NA,r=rOf(y);const c=Math.cos(a);return[Math.sin(a)*r,y,c*r*(c<0?.68:1)]};
  for(let i=0;i<NA;i++)for(let j=0;j<NY;j++){const p=v(i,j),q=v(i+1,j),s=v(i+1,j+1),t=v(i,j+1);pos.push(...p,...q,...s,...p,...s,...t)}
  const ge=soft(geoT(pos));add(ge,steelOut);add(ge.clone(),steelIn);
  for(const i of[0,9,18,27,36]){const c=new THREE.CatmullRomCurve3(Array.from({length:8},(_,j)=>{const p=v(i,j*2);return new THREE.Vector3(p[0]*1.012,p[1],p[2]*1.012)}));add(new THREE.TubeGeometry(c,14,.018,5),weld)}}
 for(const s of[-1,1]){const N=16;const sec=j=>{const t=j/N,y=top+(apex-.02-top)*t,r=rOf(y)+.015,w=Math.min(r,.045+.3*Math.pow(1-t,1.15)),zo=rOf(y)*Math.cos(1.42)+.02;return[[s*r,y,zo],[s*(r-w),y,zo+.09],[s*(r-w),y,zo+.03],[s*r,y,zo-.06]]};
  for(let k=0;k<4;k++){const pos=[];for(let j=0;j<N;j++){const a=sec(j),b=sec(j+1),p=a[k],q=a[(k+1)%4],u=b[(k+1)%4],w=b[k];pos.push(...p,...q,...u,...p,...u,...w)}add(soft(geoT(pos)),steelBand)}}
 // корпус «гильзы-снаряда»
 const lathe=[[.001,3.05],[.14,3.12],[.135,3.3],[.15,3.48],[.205,3.72],[.27,3.95],[.325,4.18],[.345,4.3],[.345,4.68],[.33,4.74],[.29,4.9],[.215,5.08],[.12,5.27],[.045,5.39],[.001,5.45]];
 add(new THREE.LatheGeometry(lathe.map(p=>new THREE.Vector2(...p)),40),steel);
 for(const[r,y]of[[.347,4.2],[.349,4.68],[.14,3.14]]){const t=add(new THREE.TorusGeometry(r,.011,5,40),weld,0,y,0);t.rotation.x=Math.PI/2}
 /* фигура матери: складки платья и плата — объёмные лофты, руки — сужающиеся трубы */
 const yb=1.14,zf=-.1;
 bx_(.74,yb-top+.12,.46,black,0,(top+yb+.12)/2,zf-.02).scale.set(1,1,1);
 const loft=(L,amp,k,gap,ph)=>{const N=56,pos=[],R=[];for(let j=0;j<L.length-1;j++)for(let s=0;s<3;s++){const t=s/3;R.push(L[j].map((v,i)=>v+(L[j+1][i]-v)*t))}R.push(L[L.length-1]);
  const v=(i,j)=>{const[y,rx,rz,zc,hole]=R[j],h=gap?hole:0,a=h+(Math.PI*2-2*h)*i/N;const low=Math.max(0,1-y/1.5);const f=1+amp*(.35+low)*(Math.sin(a*k+ph+y*2.3)*.7+Math.sin(a*(k*2+1)-y*5)*.3);return[Math.sin(a)*rx*f,yb+y,zf+zc+Math.cos(a)*rz*f]};
  for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){const p=v(i,j),q=v(i+1,j),s=v(i+1,j+1),t=v(i,j+1);pos.push(...p,...q,...s,...p,...s,...t)}
  add(soft(geoT(pos)),bronze);return v};
 loft([[0,.34,.23,0],[.25,.29,.2,0],[.6,.24,.18,0],[.86,.205,.155,.01],[1.02,.235,.18,.02],[1.18,.255,.17,.02],[1.29,.235,.14,.02],[1.36,.13,.1,.04],[1.42,.06,.06,.07]],.16,11,false,.4);
 loft([[.55,.31,.17,-.06,1.75],[.85,.325,.19,-.05,1.6],[1.1,.335,.2,-.03,1.35],[1.27,.29,.19,-.01,1.2],[1.38,.175,.17,.05,.95],[1.5,.145,.18,.09,.62],[1.6,.13,.165,.11,.55],[1.66,.085,.12,.12,.3],[1.69,.004,.004,.125,0]],.07,9,true,2.1);
 // голова склонена к ладоням: лоб, надбровья, прикрытые веки, нос, губы — рельефом на одной поверхности
 {const ge=new THREE.SphereGeometry(1,48,36),p=ge.attributes.position,bump=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z>0){z+=z*(.3*bump(x,y,0,-.15,.11,.2)+.1*bump(x,y,0,.18,.6,.1)-.2*bump(x,y,.36,.02,.2,.12)-.2*bump(x,y,-.36,.02,.2,.12)+.08*bump(x,y,.36,0,.14,.05)+.08*bump(x,y,-.36,0,.14,.05)+.09*bump(x,y,0,-.52,.28,.07)-.07*bump(x,y,0,-.43,.3,.03)+.1*bump(x,y,0,-.85,.25,.14))}const k=y<0?1+y*.28:1;p.setXYZ(i,x*k*.092,y*.122,z*.1)}
  ge.computeVertexNormals();const head=add(ge,bronze,0,yb+1.485,zf+.135);head.rotation.x=.42}
 // платок: надвинут на лоб, лицо открыто, складки от темени к плечам
 {const src=new THREE.SphereGeometry(1,48,32).toNonIndexed().attributes.position,pos=[];const v=i=>{const x=src.getX(i),y=src.getY(i),z=src.getZ(i),k=1+.06*Math.sin(Math.atan2(x,z)*9+y*4)*(1-Math.max(0,y));return[x*.116*k,y*.142*(y<0?1.25:1),z*.122*k-.008]};
  for(let i=0;i<src.count;i+=3){let y=0,z=0;for(let j=0;j<3;j++){y+=src.getY(i+j)/3;z+=src.getZ(i+j)/3}if(z>.3&&y<.5||y<-.75)continue;pos.push(...v(i),...v(i+1),...v(i+2))}
  const m=add(soft(geoT(pos)),bronze,0,yb+1.495,zf+.13);m.rotation.x=.42}
 const tube=(P,R,m=bronze,fold=0,seg=18,na=12)=>{const c=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0],yb+p[1],zf+p[2]))),F=c.computeFrenetFrames(seg,false),pos=[];
  const v=(i,j)=>{const t=j/seg,p=c.getPointAt(t),x=t*(R.length-1),n=Math.min(R.length-2,x|0),a=i/na*6.2832,r=(R[n]+(R[n+1]-R[n])*(x-n))*(1+fold*Math.sin(a*3+t*17));return[p.x+(F.normals[j].x*Math.cos(a)+F.binormals[j].x*Math.sin(a))*r,p.y+(F.normals[j].y*Math.cos(a)+F.binormals[j].y*Math.sin(a))*r,p.z+(F.normals[j].z*Math.cos(a)+F.binormals[j].z*Math.sin(a))*r]};
  for(let j=0;j<seg;j++)for(let i=0;i<na;i++){const p=v(i,j),q=v(i+1,j),s=v(i+1,j+1),t=v(i,j+1);pos.push(...p,...q,...s,...p,...s,...t)}add(soft(geoT(pos)),m)};
 for(const s of[-1,1]){tube([[s*.19,1.26,0],[s*.29,1.08,.05],[s*.31,.94,.14],[s*.19,1.05,.22],[s*.055,1.24,.23]],[.092,.108,.096,.082,.046],bronze,.17,28,20);
  tube([[s*.052,1.23,.235],[s*.034,1.31,.25],[s*.02,1.37,.248]],[.038,.042,.028],bronze,0,10,10);
  for(let i=0;i<4;i++)tube([[s*(.036-i*.003),1.33,.215+i*.022],[s*.018,1.39,.224+i*.022],[s*.006,1.44-i*.004,.215+i*.02]],[.013,.012,.008],bronze,0,6,6);
  tube([[s*.055,1.3,.22],[s*.07,1.37,.215],[s*.055,1.41,.21]],[.018,.015,.009],bronze,0,6,6)}
 // табличка
 {const t=canvasTex((c,w,h)=>{c.fillStyle='#17181a';c.fillRect(0,0,w,h);c.strokeStyle='#b9b4a4';c.lineWidth=4;c.strokeRect(7,7,w-14,h-14);c.fillStyle='#e8e4d6';c.textAlign='center';c.textBaseline='middle';c.font='600 30px "Golos Text",sans-serif';['ВОИНАМ-','ИНТЕРНАЦИОНАЛИСТАМ'].forEach((r,i)=>c.fillText(r,w/2,h*(.34+i*.34),w-30))},384,160,true,false);
  add(new THREE.PlaneGeometry(.46,.19),M('#ffffff',{map:t,roughness:.3,metalness:.2}),0,1.53,zf+.262)}
 // валун, гвоздики, венок
 const afgRock=(rx,ry,rz,seed_)=>{const ge=new THREE.SphereGeometry(1,28,20),p=ge.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=1+.16*Math.sin(x*3.1+seed_)*Math.sin(y*4.3+seed_*2)+.1*Math.sin(z*5.7+x*4+seed_)+.05*Math.sin((x*2+y+z)*9)+.025*Math.sin((x-y+z*2)*19);const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.8);p.setXYZ(i,f(x)*k*rx,Math.max(y*k,-.45)*ry,f(z)*k*rz)}ge.computeVertexNormals();return ge};
 add(afgRock(.62,.33,.36,2),rock,0,top+.15,.34);
 {const red=M('#b3141c',{roughness:.7}),leaf=M('#2c5226',{roughness:.85,side:THREE.DoubleSide});let s=77;const r=()=>(s=(s*48271)%2147483647)/2147483647;
  const bud=new THREE.IcosahedronGeometry(.04,1),lf=new THREE.ConeGeometry(.035,.22,4);
  for(let i=0;i<22;i++){const x=(r()-.5)*.48,y=top+.12+r()*.34,z=.78+r()*.1-(y-top)*.28;add(bud,red,x,y,z);limb(afgG,[x*.35,top+.02,.92],[x,y,z],.007,.006,leaf,4);const l=add(lf,leaf,x*.8,y-.1,z+.02);l.rotation.z=-x*2.4;l.scale.z=.3}}
 {const o=bake(afgG);o.position.set(afgO[0],g0,afgO[1]);o.rotation.y=afgRY;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});LM.add(o)}
 foot.push(afgRect(-2.3,-1.8,2.3,2.8));
  
 {const p=afgW(-4.3,7.2),m=new THREE.Mesh(afgRock(.75,.6,.5,5),rock);m.position.set(p[0],H(...p)+.28,p[1]);m.rotation.y=afgRY+.3;m.castShadow=m.receiveShadow=true;LM.add(m);blockFoot(...p,.9)}
 /* фонари: белый шар на тёмной стойке и кованый вазон */
 {const lamps=[...[[-3.3,3.7],[3.3,3.7],[-3.4,13],[3.4,13]].map(p=>afgW(...p)),afgBy(-.94,.342,7,1.85),afgBy(-.94,.342,22,-1.85),afgBy(-.94,.342,35,1.85),afgBy(-.574,.819,9,-1.75),afgBy(-.574,.819,23,1.75),afgBy(.574,-.819,9,1.85),afgBy(.545,.839,11,-1.65),afgBy(-.602,-.799,8,1.65)];
  lamps.forEach(p=>{globeAt(p[0],p[1],2.75);blockFoot(p[0],p[1],.4,6)});
  const v=new THREE.Group(),a=(ge,m,y)=>{const me=new THREE.Mesh(ge,m);me.position.y=y;v.add(me);return me};
  a(new THREE.CylinderGeometry(.11,.15,.55,10),brownI,.27);a(new THREE.CylinderGeometry(.075,.075,2.2,8),brownI,1.6);
  a(new THREE.CylinderGeometry(.36,.27,.26,8),brownI,1.0);a(new THREE.CylinderGeometry(.33,.33,.02,8),M('#2a1f18',{roughness:1}),1.135);
  for(const y of[1.18,.87]){const t=a(new THREE.TorusGeometry(y>1?.38:.29,.018,5,24),iron,y);t.rotation.x=Math.PI/2}
  for(let i=0;i<8;i++){const g=a(new THREE.TorusGeometry(.14,.014,4,10,Math.PI*1.4),iron,.74);g.rotation.y=i/8*6.2832;g.position.set(Math.cos(i/8*6.2832)*.19,.76,-Math.sin(i/8*6.2832)*.19);const c=a(new THREE.TorusGeometry(.055,.012,4,8),iron,1.21);c.position.set(Math.cos(i/8*6.2832)*.37,1.22,-Math.sin(i/8*6.2832)*.37);c.rotation.y=i/8*6.2832+Math.PI/2}
  const b=bake(v);b.children.forEach(c=>{const im=new THREE.InstancedMesh(c.geometry,c.material,lamps.length);const o=new THREE.Object3D();lamps.forEach((p,i)=>{o.position.set(p[0],H(...p)+.05,p[1]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;scene.add(im)})}
 /* кованые скамейки */
 {const v=new THREE.Group(),wood=M('#4a3022',{roughness:.65});const tb=(P,r,x)=>{const c=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(x,p[1],p[0])));v.add(new THREE.Mesh(new THREE.TubeGeometry(c,16,r,6),iron))};
  for(const x of[-.85,.85]){tb([[.34,0],[.22,.12],[.14,.3],[.22,.44]],.028,x);tb([[-.3,0],[-.18,.22],[-.2,.44],[-.28,.68],[-.38,.9],[-.45,.88]],.028,x);tb([[-.22,.44],[.05,.43],[.27,.46]],.025,x);tb([[-.27,.66],[-.05,.68],[.2,.64],[.3,.56],[.23,.5],[.19,.55]],.02,x)}
  const sl=(y,z,h,d,rx=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.8,h,d),wood);m.position.set(0,y,z);m.rotation.x=rx;v.add(m)};
  for(let i=0;i<5;i++)sl(.47,-.18+i*.105,.035,.085);for(let i=0;i<3;i++)sl(.6+i*.115,-.265-i*.04,.085,.03,-.3);
  // скамья лицом к дорожке: (u,v) — направление луча, s — вдоль, k — сторона
  const bnBy=(u,v,s,k,w)=>{const l=Math.hypot(u,v);return{p:afgBy(u,v,s,k*(w/2+.5)),r:Math.atan2(v/l*k,-u/l*k)}};
  const bn=[...[[-3.9,9,1],[3.9,9.5,-1]].map(([x,z,s])=>({p:afgW(x,z),r:afgRY+s*Math.PI/2})),bnBy(-.94,.342,13,1,2.8),bnBy(-.94,.342,28,-1,2.8),bnBy(-.574,.819,16,-1,2.6),bnBy(-.574,.819,29,1,2.6),bnBy(.545,.839,7,1,2.4)];
  const b=bake(v);b.children.forEach(c=>{const im=new THREE.InstancedMesh(c.geometry,c.material,bn.length);const o=new THREE.Object3D();bn.forEach((q,i)=>{o.position.set(q.p[0],H(...q.p)+.1,q.p[1]);o.rotation.y=q.r;o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;scene.add(im)});bn.forEach(q=>blockFoot(q.p[0],q.p[1],1,6))
   
  const um=M('#1b1c1e',{metalness:.5,roughness:.5}),o=new THREE.Object3D();
  for(const[geo,dy]of[[new THREE.CylinderGeometry(.2,.17,.55,10),.55],[new THREE.SphereGeometry(.21,10,5,0,6.2832,0,1.5708),.9],[new THREE.CylinderGeometry(.04,.04,.3,6),.15]]){const im=new THREE.InstancedMesh(geo,um,bn.length);bn.forEach((q,i)=>{const x=q.p[0]+Math.cos(q.r)*1.3,z=q.p[1]-Math.sin(q.r)*1.3;o.position.set(x,H(x,z)+.1+dy,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;scene.add(im)}}
 /* круглые стриженые кусты */
 {const ge=new THREE.SphereGeometry(1,40,28),p=ge.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.07*Math.sin(x*13)*Math.sin(y*15)*Math.sin(z*11)+.05*Math.sin((x*3+y*5+z*7)*5);p.setXYZ(i,x*k,y*k,z*k)}ge.computeVertexNormals();
  const L=[[-5,-2.2,.72],[5.6,-2.2,.78],[-5.2,8,.6],[-5,11.5,.55],[-11.5,.5,.65],[-2,-9,.6],[3.5,-9.5,.65],[-15,-10,.6]];
  const im=new THREE.InstancedMesh(ge,M('#3f5030',{roughness:1}),L.length),o=new THREE.Object3D();L.forEach(([x,z,r],i)=>{const q=afgW(x,z);o.position.set(q[0],H(...q)+r*.75,q[1]);o.scale.set(r,r*.85,r);o.updateMatrix();im.setMatrixAt(i,o.matrix);blockFoot(q[0],q[1],r+.2,6)});im.castShadow=im.receiveShadow=true;scene.add(im)}
  
 (globalThis.floraSpots??=[]).push(['spruce',...afgW(-5.6,5),9],['spruce',...afgW(6.2,4),10]);
 setSeed(313);for(let i=0;i<A.length;i++)if(rnd()<.9)rnd(); // тот же ход общего «случая», что был у прежнего сквера
}
