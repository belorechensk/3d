// Уличная сеть: тротуары, бордюры, разметка
import {THREE} from '../core/loader.js';
import {GP} from '../data/park.js';
import {inPolyL,lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {float,mix,scene,texture,uSnow,uWet,uv,vec3} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,offsetLine} from '../core/draping.js';
import {asfCurbGeo,asfCurbM,asfGrain,asfMat,asfPaint} from './asphalt.js';
import {grassTex,tileTex} from '../core/surfaces.js';
import {RW,disc,rB,ribbon,roadLines} from './roads.js';
import {AFG,CROSSINGS,CURB,SIGNALS,VZ,WK,isOneWay,paverTex,rd2Twin,wearTex} from './street-plan.js';
import {emit,strip} from './junctions.js';
import {marketAt,marketApron,kEntry,kDrive,kWalk,crossingPairs,southCrossings} from '../data/lenina-40-public-space.js';
import {frontWalk,approaches} from '../data/lenina-85-yard.js';
import {apron as ulybkaApron,sidewalk as ulybkaWalk,island as ulybkaIsland} from '../data/ulybka-grounds.js';
import {apron as k84Apron,approaches as k84Approaches} from '../data/krasnaya-84-grounds.js';
import {apron as postApron,paths as postPaths,beds as postBeds,tree as postTree} from '../data/uzel-svyazi-grounds.js';
import {GOG3,GOG4,MIRA} from '../data/lane-plan.js';

const walkStrips=[];// пешеходные полосы вне асфальта: дорожки парка подрезаются по их краю
const NET=buildStreets();
function buildStreets(){
 const isLen=r=>r.n==='улица Ленина',GAP=k=>k==='r'?1.5:1.8,SW=(k,r)=>r&&isLen(r)?2.8:k==='r'?1.5:1.8,main=k=>k==='S'||k==='t'||k==='r';
 const dense=(P,st)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],m=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let t=0;t<m;t++)o.push([lerp(a[0],b[0],t/m),lerp(a[1],b[1],t/m)])}o.push(P[P.length-1]);return o};
 const unit=(x,z)=>{const l=Math.hypot(x,z)||1;return[x/l,z/l]};
 const streets=roadLines.filter(r=>r.k!=='f'),paths=roadLines.filter(r=>r.k==='f');
 // пространственная сетка проезжей части
 const G=new Map(),C=20;
 streets.forEach(r=>{for(let i=0;i<r.P.length-1;i++){const s={a:r.P[i],b:r.P[i+1],hw:r.w/2,r};const m=s.hw+14;
  for(let x=Math.floor((Math.min(s.a[0],s.b[0])-m)/C);x<=Math.floor((Math.max(s.a[0],s.b[0])+m)/C);x++)for(let z=Math.floor((Math.min(s.a[1],s.b[1])-m)/C);z<=Math.floor((Math.max(s.a[1],s.b[1])+m)/C);z++){const k=x+','+z;if(!G.has(k))G.set(k,[]);G.get(k).push(s)}}});
 const near=(x,z)=>G.get(Math.floor(x/C)+','+Math.floor(z/C))||[];
 const segD=(x,z,s)=>{const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s.a[0]-t*dx,z-s.a[1]-t*dz)};
 const fillets=[];
 const onAsph=(x,z,m=0)=>{for(const s of near(x,z))if(segD(x,z,s)<s.hw+m)return true;for(const f of fillets)if(Math.abs(x-f[0][0])<60&&Math.abs(z-f[0][1])<60&&inPolyL(x,z,f))return true;return false};
 // граф улиц и перекрёстки
 const nodes=[];const nodeAt=p=>{let n=nodes.find(n=>Math.abs(n.x-p[0])<2&&Math.abs(n.z-p[1])<2);if(!n){n={x:p[0],z:p[1],adj:[]};nodes.push(n)}return n};
 streets.forEach(r=>{const one=isOneWay(r);for(let i=0;i<r.P.length-1;i++){const a=nodeAt(r.P[i]),b=nodeAt(r.P[i+1]);if(a===b)continue;a.adj.push({to:b,r,ok:true});b.adj.push({to:a,r,ok:!one})}});
 const armsOf=n=>{const A=[];n.adj.forEach(e=>{if(e.r.k==='s')return;const[ux,uz]=unit(e.to.x-n.x,e.to.z-n.z),ang=Math.atan2(uz,ux);if(!A.some(a=>Math.abs(Math.atan2(Math.sin(a.ang-ang),Math.cos(a.ang-ang)))<.3))A.push({ux,uz,ang,r:e.r,hw:e.r.w/2,n:e.r.n})});return A.sort((a,b)=>a.ang-b.ang)};
 const juncs=[];nodes.forEach(n=>{const A=armsOf(n);if(A.length>2)juncs.push({x:n.x,z:n.z,arms:A,sig:false,node:n})});
 SIGNALS.forEach(([x,z,only])=>{let j=juncs.find(j=>Math.hypot(j.x-x,j.z-z)<9);if(!j){if(only)return;let best=null,bd=12;nodes.forEach(n=>{const d=Math.hypot(n.x-x,n.z-z);if(d<bd&&armsOf(n).length===2){bd=d;best=n}});if(!best)return;j={x:best.x,z:best.z,arms:armsOf(best),mid:true,node:best};juncs.push(j)}j.sig=true});
  
 juncs.forEach(j=>{const at=(x,z)=>Math.hypot(j.x-x,j.z-z)<3;j.arms.forEach(a=>{if(at(404.2,445.4)&&(a.ux>.9||a.uz>.8)){a.noZeb=true;if(a.ux>.9)a.noLine=true;else a.stopD=28}// стоп-линия с юга — перед нижней зеброй, а не внутри перекрёстка
if(at(411.9,459.5)&&a.ux>.3&&a.uz<-.6)a.noStop=true})});
 const zd=(j,a)=>{if(j.mid)return 0;let d=0;j.arms.forEach(b=>{const sn=Math.abs(a.ux*b.uz-a.uz*b.ux);if(sn>.45)d=Math.max(d,(b.hw+GAP(b.r.k)+SW(b.r.k,b.r)/2)/sn)});return Math.min(14,Math.max(a.hw+1.6,d))};
 const tri=(a,b,c,off,B,uvW)=>{if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0){const t=b;b=c;c=t}for(const p of[a,b,c]){B.p.push(p[0],H(p[0],p[1])+off,p[1]);B.u.push(p[0]/uvW,p[1]/uvW)}};
 // скругления углов: асфальт + дуга бордюра
 const arcs=[];juncs.forEach(j=>{if(j.mid)return;const A=j.arms;A.forEach((a,i)=>{const b=A[(i+1)%A.length];let th=b.ang-a.ang;if(th<=0)th+=Math.PI*2;if(th<.6||th>2.5)return;
  const nx=-a.uz*a.hw,nz=a.ux*a.hw,mx=b.uz*b.hw,mz=-b.ux*b.hw,det=a.ux*(-b.uz)+b.ux*a.uz;if(Math.abs(det)<.2)return;const s=((mx-nx)*(-b.uz)+b.ux*(mz-nz))/det;const K=[j.x+nx+a.ux*s,j.z+nz+a.uz*s];
  const R=3,T=R/Math.tan(th/2),bs=unit(a.ux+b.ux,a.uz+b.uz),Cx=K[0]+bs[0]*R/Math.sin(th/2),Cz=K[1]+bs[1]*R/Math.sin(th/2);
  const t1=[K[0]+a.ux*T,K[1]+a.uz*T],t2=[K[0]+b.ux*T,K[1]+b.uz*T];const a1=Math.atan2(t1[1]-Cz,t1[0]-Cx);let da=Math.atan2(t2[1]-Cz,t2[0]-Cx)-a1;da=Math.atan2(Math.sin(da),Math.cos(da));
  const arc=[],curb=[];for(let q=0;q<=8;q++){const an=a1+da*q/8;arc.push([Cx+Math.cos(an)*R,Cz+Math.sin(an)*R]);curb.push([Cx+Math.cos(an)*(R-.08),Cz+Math.sin(an)*(R-.08)])}
  const off=Math.min(RW[a.r.k][1],RW[b.r.k][1])-.002;for(let q=0;q<8;q++)tri(K,arc[q],arc[q+1],off,rB.asph,12);fillets.push([K,...arc]);arcs.push([curb,off])})});
 // автобусная полоса на Ленина расширяется клином от выезда со Щорса (s — вдоль Ленина от перехода у универмага, v — от оси OSM к универмагу)
 const BQ=(s,v)=>[-364+.476*s+.879*v,-437+.879*s-.476*v],hasBus=streets.some(r=>r.bus);
 const WA=[-281,-286],WB=[-307,-333],WL=Math.hypot(WA[0]-WB[0],WA[1]-WB[1]),wu=[(WA[0]-WB[0])/WL,(WA[1]-WB[1])/WL],wn=[wu[1],-wu[0]];
 const wedge=p=>{const dx=p[0]-WA[0],dz=p[1]-WA[1],t=-(dx*wu[0]+dz*wu[1]),d=Math.abs(dx*wn[0]+dz*wn[1]);return hasBus&&d<3&&t>0&&t<=WL+.5?2.5*Math.min(1,t/WL):0};
 const widen=(O,D)=>O.map((p,i)=>{const e=wedge(D[i]);return e&&(p[0]-D[i][0])*wn[0]+(p[1]-D[i][1])*wn[1]>0?[p[0]+wn[0]*e,p[1]+wn[1]*e]:p});
 const WP=(e,v)=>[e[0]+wn[0]*v,e[1]+wn[1]*v];
 if(hasBus){const Q=[WP(WA,4.1),WP(WA,4.95),WP(WB,7.45),WP(WB,4.1)];drapedPoly(Q,.093,2,12,rB.asph);fillets.push(Q)}// клин по рельефу: плоским треугольником сквозь него проступала трава
  
 {const W=(u,d)=>[-175.7+u*.8192+d*.5736,23.4-u*.5736+d*.8192],Q=a=>a.map(p=>W(...p));
  for(const P of[Q([[12,-11.6],[-2,-15],[-2,-23.55],[58,-22.1],[54,-11.6]]),Q([[-14,-16.2],[-34,-16.8],[-38,-24.5],[-2,-23.55],[-2,-15]]),Q([[64.2,2.5],[68.6,0],[67.8,45],[64.2,43]])]){drapedPoly(P,.093,3,12,rB.asph);fillets.push(P)}
  for(const L of[[[58,-22.1],[54,-11.6],[12,-11.6],[-2,-15],[-14,-16.2],[-34,-16.8],[-38,-24.5]],[[68.6,0],[64.2,2.5],[64.2,43],[67.8,45]]])ribbon(dense(Q(L),.8),.18,.19,CURB,1);
  for(let d=1.5;d<44;d+=2)ribbon(Q([[69.05,d],[69.05,d+1]]),.12,.113,rB.mark,1)}// прерывистая вдоль стоянки на Ленина
 // adm: парковочный карман перед «Адмиралом» (s вдоль Ленина 34,2–50 м, за зеброй; d от оси до 9 м)
 {const Rd=(s,d)=>[10.9+.5625*s-.8268*d,164.3+.8268*s+.5625*d],Q=[Rd(34.2,4.6),Rd(50,4.6),Rd(49.7,9.02),Rd(34.5,9.02)];drapedPoly(Q,.093,3,12,rB.asph);fillets.push(Q);
  for(const L of[[Rd(34.2,4.8),Rd(34.45,9)],[Rd(49.75,9),Rd(50,4.8)]])ribbon(dense(L,.8),.18,.19,CURB,1)}
 // Мира: заездной карман остановки у Горпарка со стороны гимназии (снимки 192295156069705, 135171435299191)
 {const Q=[[187.1,62.2],[187.3,66.6],[205.3,104.5],[209.1,108.3]];drapedPoly(Q,.093,3,12,rB.asph);fillets.push(Q);ribbon(dense(Q,.8),.18,.19,CURB,1)}
 // Мира у торгового ряда, восточная сторона: от кромки до фасадов сплошной асфальт без газона, бордюра и тротуара (снимки 220925209467322, 520539055626674)
 for(const Q of[[[-103.1,-627.6],[-97,-630.4],[-71.8,-575.4],[-77.9,-572.6]],[[-77.9,-572.6],[-61.8,-580],[-42.7,-538],[-58.8,-530.6]]]){drapedPoly(Q,.092,3,12,rB.asph);fillets.push(Q)}
 // остановка «Универмаг»: заездной карман и посадочная площадка
 const pocket=[BQ(66,7.35),BQ(56,10.84),BQ(28,10.84),BQ(18,7.35)]/* n17: асфальт кармана вплотную к бордюру, без зелёной щели */,deck=[[12,9.05],[18,7.45],[28,10.98],[56,10.98],[66,7.45],[72,9.05],[72,11.85],[64,16.5],[20,16.5],[12,11.85]].map(q=>BQ(...q));
 if(hasBus){tri(pocket[0],pocket[1],pocket[2],.093,rB.asph,12);tri(pocket[0],pocket[2],pocket[3],.093,rB.asph,12);fillets.push(pocket);drapedPoly([BQ(18.2,6),BQ(66,6),BQ(66,7.4),BQ(18.2,7.4)],.092,2,12,rB.asph)}
  
 // двумя кусками: onAsph берёт только контуры, чья первая точка ближе 60 м по каждой оси
 const swBay=[[BQ(3,-4.5),BQ(5.5,-10.3),BQ(44,-10.3),BQ(44,-4.5)],[BQ(44,-4.5),BQ(44,-10.3),BQ(80,-10.3),BQ(83,-4.5)]];
 if(hasBus){for(const P of swBay){tri(P[0],P[1],P[2],.093,rB.asph,12);tri(P[0],P[2],P[3],.093,rB.asph,12);fillets.push(P)}
  const cs=(globalThis.carSpots??=[]),ry=Math.atan2(-.523,.852);// носом к бордюру, по ходу движения (на ЮВ)
  for(const s of[7.8,17.8,20.8,23.8,26.8,29.8,32.8,35.8,38.8,44.8,47.8,50.8,53.8,56.8,71.5,74.5]){const p=BQ(s,-7.4);cs.push([p[0],p[1],ry])}}
 // стоянка у администрации города (блок vz): асфальт точно между бордюрами
 const hasDrive=true;drapedPoly(VZ.poly,.084,3,12,rB.asph);fillets.push(VZ.poly);
 // склейка кусков одной улицы, чтобы тротуар и бордюр шли без щелей
 const chains=[];{const L=streets.map(r=>({k:r.k,n:r.n,w:r.w,bus:r.bus,plan:r.plan,one:isOneWay(r),P:r.P.slice()}));const same=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<2;
  const straight=(a,m,b)=>{const u=unit(m[0]-a[0],m[1]-a[1]),v=unit(b[0]-m[0],b[1]-m[1]);return u[0]*v[0]+u[1]*v[1]>.6};
  for(let i=0;i<L.length;i++){const c=L[i];if(!c)continue;let more=true;while(more){more=false;for(let j=0;j<L.length;j++){const d=L[j];if(j===i||!d||d.w!==c.w||d.n!==c.n||d.k!==c.k||d.one!==c.one||!c.n)continue;
    if(same(c.P[c.P.length-1],d.P[0])&&straight(c.P[c.P.length-2],d.P[0],d.P[1]))c.P=c.P.concat(d.P.slice(1));
    else if(same(d.P[d.P.length-1],c.P[0])&&straight(d.P[d.P.length-2],c.P[0],c.P[1]))c.P=d.P.concat(c.P.slice(1));else continue;L[j]=null;more=true}}
   chains.push(c)}}
 const runs=(O,bad,fn)=>{let run=[];O.forEach((p,i)=>{if(bad(p,i)){if(run.length>1)fn(run);run=[]}else run.push(p)});if(run.length>1)fn(run)};
 const worldUV=(B,from,uvW)=>{for(let v=from/3;v<B.p.length/3;v++){B.u[v*2]=B.p[v*3]/uvW;B.u[v*2+1]=B.p[v*3+2]/uvW}};// общие UV по миру: пересечения тротуаров не мерцают
 const walks=[];
 const southCurbGap=(p,c)=>southCrossings.some(q=>q.n===c.n&&Math.hypot(p[0]-q.p[0],p[1]-q.p[1])<5.35);

  
 const scW=(s,t)=>[-375+.5*s-.866*t,-456+.866*s+.5*t],scArc=r=>Array.from({length:13},(_,i)=>{const a=i/12*1.5708;return scW(12-r*Math.cos(a),14-r*1.11*Math.sin(a))});// n17: дуга кончается ровно на линии бордюра Ленина (t≈5,1), без ступеньки
 const scPlaza=[scW(3.9,30),...scArc(8),scW(12,6.15),scW(27.5,6.15),scW(27.5,18),scW(18,18),scW(18,30)],scCut=(x,z)=>inPolyL(x,z,scPlaza);
 {const Q=[scW(3.2,5),scW(12,5),...scArc(8).reverse(),scW(3.3,14.2)];drapedPoly(Q,.093,2,12,rB.asph);fillets.push(Q);
  ribbon(dense([scW(3.95,14.7),...scArc(8),scW(12.5,5.13)],.6),.24,.2,CURB,1);
  drapedPoly([scW(12,5.15),scW(24.6,5.15),scW(24.6,6.15),scW(12,6.15)],.2,1.5,3,WK.lawn);// n17: газон между бордюром Ленина и плиткой (была тёмная полоса голой земли)
  drapedPoly([...scArc(7.9),...scArc(5.6).reverse()],.222,1.5,3,WK.lawn);
  drapedPoly(scPlaza,.214,2,1.2,WK.lena,Math.atan2(.866,.5));
  drapedPoly([scW(17.6,18),scW(19.6,18),scW(19.6,29.5),scW(17.6,29.5)],.214,2,1.2,WK.lena,Math.atan2(.866,.5)); 
  for(const L of[[scW(5,19),scW(9,13),scW(14,10),scW(26,10)],[scW(14,10),scW(14,16.8)],[scW(21,10),scW(21,17.6)]])ribbon(dense(L,1),.28,.224,WK.yellow,1)}
 // n17: асфальтовый въезд с Ленина в северный проезд у угла Красной — тротуар, газон и бордюры не лежат поперёк него
 {const Q=[scW(-1.35,-13.6),scW(6.9,-13.6),scW(6.1,-5),scW(-1.45,-5)];drapedPoly(Q,.093,2,12,rB.asph);fillets.push(Q)}

  // мощение и газон доведены до кромки въезда и стык двух кусков тротуара перед площадью закрыт (дорисовываются после раскладки тротуаров)
  const n17fill=[[[[6.45,-11.5],[7.45,-11.5],[7.45,-8.65],[6.2,-8.65]],'red',.213],[[[6.2,-8.65],[7.45,-8.65],[7.45,-6.95],[5.95,-6.95]],'lawn',.104],[[[109.85,7.02],[111.1,7.02],[111.1,8.75],[109.9,8.75]],'lawn',.104],[[[140.2,-9],[141,-9],[141,-6.2],[140.2,-6.2]],'red',.212]];
 // n17: кромки карманов — газон и уличный бордюр обрезаются по линии кармана, без клиньев на асфальте
 const pkCut=[[[18,7.35],[28,10.86],[56,10.86],[66,7.35],[66,4],[18,4]],[[3.15,-5.1],[5.5,-10.3],[80,-10.3],[83,-4.75],[83.65,-4.75],[83.65,-2],[3.15,-2]]].map(P=>P.map(q=>BQ(...q)));
 const inPk=p=>hasBus&&pkCut.some(P=>inPolyL(p[0],p[1],P));
 // n17: въезд во двор у дома за остановкой — бордюры проезда не перегораживают тротуар Ленина
 const dwAt=scW(107.5,10),dwCut=p=>Math.hypot(p[0]-dwAt[0],p[1]-dwAt[1])<9&&near(p[0],p[1]).some(s=>isLen(s.r)&&((left)=>Math.abs(segD(p[0],p[1],s)-(left?8.5:9.2))<(left?2.5:1.7))(.5*(p[0]+375)+.866*(p[1]+456)<107.5));
 drapedPoly([scW(105.05,8.2),scW(110.3,8.2),scW(110.2,12),scW(104.95,12)],.093,1.5,12,rB.asph);
 // Павильоны Вечернего рынка / «Кассандра»: фото 2013 и исторический кадр 1042528.
 const marketPaved=p=>inPolyL(p[0],p[1],marketApron);
 drapedPoly(kDrive,.093,3,12,rB.asph);fillets.push(kDrive);
 drapedPoly(marketApron,.207,3,9,WK.asph);
 drapedPoly(kEntry,.207,2,9,WK.asph);walkStrips.push({P:kWalk,w:1.9});
 // Чередование светлых и тёмных секций бордюра видно на обоих кадрах рынка.
 // Существующий бордюр остаётся; светлые вставки на его верхней плоскости, без новой текстуры.
 for(let t=4;t<117;t+=4)ribbon([marketAt(t,4.83),marketAt(t+2,4.83)],.19,.181,rB.mark,1);
 // UV по миру, повёрнутые вдоль Ленина: брусчатка лежит по ходу тротуара, стыки кусков не мерцают
 const rd2Sq=AFG.P;// контур площади перед сквером Афганцев
 const pave_=(P,w,kind,dy=0)=>{walkStrips.push({P,w});const B=WK[kind],n0=B.p.length;if(kind==='asph')runs(P,p=>inPolyL(p[0],p[1],rd2Sq),R=>ribbon(R,w,.205+dy,B,1));else ribbon(P,w,.214+dy,B,1);// rd2: тёмные дорожки не лежат поверх плитки площади
  const d=kind==='asph'?9:1.2;for(let v=n0/3;v<B.p.length/3;v++){const x=B.p[v*3],z=B.p[v*3+2];B.u[v*2]=(x*.53+z*.848)/d;B.u[v*2+1]=(z*.53-x*.848)/d}};
 const kindAt=(x,z)=>near(x,z).some(s=>isLen(s.r)&&segD(x,z,s)<s.hw+7)?(z<-285&&z>-475?'red':'lena'):'asph';
 const walk=(P,w)=>{const m=P[P.length>>1];pave_(P,w,kindAt(m[0],m[1]))};
 // уличные тротуары: параллельно оси, через газон, обрываются по краю проезжей части
 chains.forEach(c=>{const hw=c.w/2;const D=dense(c.P,.6);const wide_=c.bus?O=>O:widen;// rd2: участок у универмага уже в полную ширину, клин к нему не добавляем (иначе красный тротуар торчал ступенькой)
  for(const sd of[1,-1]){runs(offsetLine(D,sd*(hw+.08)),p=>onAsph(p[0],p[1],.02)||inPolyL(p[0],p[1],AFG.noCurb)||inPk(p)||southCurbGap(p,c)||c.k==='s'&&dwCut(p),R=>ribbon(R,.18,RW[c.k][1]+.075,CURB,1));
   if(!main(c.k))continue;{const g=GAP(c.k)-.18;const M_=wide_(offsetLine(D,sd*(hw+.16+g/2)),D),ME=offsetLine(M_,g/2),MF=offsetLine(M_,-g/2);runs(M_,(p,i)=>onAsph(p[0],p[1],g/2)||scCut(p[0],p[1])||inPolyL(p[0],p[1],AFG.cut)||inPk(p)||inPk(ME[i])||inPk(MF[i])||marketPaved(p)||marketPaved(ME[i])||marketPaved(MF[i]),R=>ribbon(R,g,.105,WK.lawn,3))}
   const sw=SW(c.k,c),O=wide_(offsetLine(D,sd*(hw+GAP(c.k)+sw/2)),D),E=offsetLine(O,sw/2),F=offsetLine(O,-sw/2);
   runs(O,(p,i)=>scCut(p[0],p[1])||inPolyL(p[0],p[1],AFG.cut)||onAsph(p[0],p[1],.12)||onAsph(E[i][0],E[i][1],.05)||onAsph(F[i][0],F[i][1],.05)||marketPaved(p),R=>{if(R.length<4)return;walks.push({P:R,w:sw});walk(R,sw)})}});
 // Непрерывная кромка рядов, доступная для поиска пешеходных связей.
 walks.push({P:dense([marketAt(4,6.0),marketAt(116,6.0)],.6),w:1.8});
 walkStrips.push({P:walks[walks.length-1].P,w:1.8});
 // Ленина 85: узкие мощёные дорожки на глубоком газоне у фасада (osadvol 3701186).
 // Точки входов и связи с существующим тротуаром оценены, без новых проездов.
 for(const q of[frontWalk,...approaches]){const P=dense(q.P,.6);if(P.some(p=>onAsph(p[0],p[1],.2)))continue;walks.push({P,w:q.w});pave_(P,q.w,'lena',-.004)}
 // Перед «Улыбкой» в историческом кадре видны мощёная площадка и островок.
 drapedPoly(ulybkaApron,.21,2,1.2,WK.lena);
 drapedPoly(ulybkaIsland,.106,2,3,WK.lawn);
 ribbon([...ulybkaIsland,ulybkaIsland[0]],.16,.19,CURB,1);
 {const q=ulybkaWalk,P=dense(q.P,.6);walks.push({P,w:q.w});pave_(P,q.w,'lena',-.004)}
 // Красная 84: историческое мощение перед витринами, без старого фонтана и новых проездов.
 drapedPoly(k84Apron,.21,3,1.2,WK.lena);
 for(const q of k84Approaches){const P=dense(q.P,.6);walks.push({P,w:q.w});pave_(P,q.w,'lena',-.004)}
 // Узел связи: светлые дорожки вокруг прямоугольных клумб (1042607), связь с тротуаром.
 drapedPoly(postApron,.21,2.5,1.2,WK.lena);
 for(const q of postPaths){const P=dense(q.P,.6);walks.push({P,w:q.w});pave_(P,q.w,'lena',-.004)}
 for(const P of postBeds){drapedPoly(P,.106,3,3,WK.lawn);ribbon([...P,P[0]],.14,.185,CURB,1)}
 (globalThis.floraSpots??=[]).push(postTree);
 // низкий бортик по краям тротуара Ленина, с разрывом там, где примыкает другой тротуар
 walks.filter(q=>q.w>2.5).forEach(q=>{for(const sd of[1,-1])runs(offsetLine(q.P,sd*(q.w/2+.04)),p=>onAsph(p[0],p[1],.05)||hasBus&&inPolyL(p[0],p[1],deck)||walks.some(o=>o!==q&&o.P.some(a=>Math.hypot(a[0]-p[0],a[1]-p[1])<o.w/2-.1)),R=>ribbon(R,.1,.235,CURB,1))});
 arcs.forEach(([P,off])=>runs(dense(P,.5),p=>{for(const s of near(p[0],p[1]))if(segD(p[0],p[1],s)<s.hw+.02)return true;return false},R=>ribbon(R,.18,off+.077,CURB,1)));
 if(hasBus){ribbon(dense([WP(WB,7.33),WP(WA,4.83)],.6),.18,.17,CURB,1);
  ribbon(dense([WP(WB,3.15),WP([WA[0]-wu[0]*21.8,WA[1]-wu[1]*21.8],3.15)],1),.2,RW.t[1]+.013,rB.mark,1);// сплошная крайней полосы: прямо, вдоль оси, до перехода
  drapedPoly(deck,.214,3,1.2,WK.red,Math.atan2(.848,.53));
  ribbon(dense([BQ(66,7.35),BQ(56,10.86),BQ(28,10.86),BQ(18,7.35)],.6),.22,.235,CURB,1);ribbon(dense([BQ(20,16.45),BQ(64,16.45)],.6),.14,.23,CURB,1);
  busStop();swStop()}
 // остановка: разметка 1.17, буква «А» на полосе, знак 5.16, павильон со скамейкой
 function busStop(){const Y=WK.yellow,Z=[];for(let i=0;i<=12;i++)Z.push(BQ(30+i*2,i%2?10.45:9.1));for(let i=0;i<12;i++)ribbon(dense([Z[i],Z[i+1]],1),.14,.11,Y,1);
  for(const sv of[10,88]){const q=(f,l)=>BQ(sv-f,5.25+l);for(const[a,b]of[[[-2,-.65],[2,0]],[[-2,.65],[2,0]],[[-.6,-.4],[-.6,.4]]])ribbon(dense([q(...a),q(...b)],1),.2,.11,Y,1)}
   
  const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.2},o));
  const frame=std('#2e3136',{metalness:.6}),roof=std('#3a3231',{roughness:.5,metalness:.4}),wood=std('#6e3f26',{metalness:0}),rock=std('#8d877b',{roughness:.95,metalness:0}),soil=std('#4d3f30',{roughness:1,metalness:0}),leaf=std('#4f7a2e',{roughness:.9,metalness:0});
  const at=(sv,v)=>{const g=new THREE.Group(),p=BQ(sv,v);g.position.set(p[0],H(p[0],p[1])+.21,p[1]);g.rotation.y=Math.atan2(-.879,.476);scene.add(g);return g};// +z — к дороге
  const box=(g,w,h,d,x,y,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;g.add(b)};
  const g=at(42,14.6);box(g,10.6,.2,2.6,0,2.75,.1,roof);box(g,10.6,.12,.08,0,2.62,1.4,frame);for(const x of[-5,-2.6,-.25,.25,2.6,5])box(g,.09,2.65,.09,x,1.33,-.8,frame);
  box(g,.55,1.05,.8,0,.52,-.75,rock);
  for(const x of[-2.6,2.6]){box(g,4.5,.08,.5,x,.48,-.55,wood);for(const y of[.74,.96])box(g,4.5,.14,.06,x,y,-.83,wood);for(const k of[-2,0,2])box(g,.09,.46,.45,x+k,.23,-.55,frame)}
  // клумбы: борт из камня, земля, низкие кусты; клёны растут из клумб
  const bush=new THREE.IcosahedronGeometry(.32,1);
  for(const[s0,s1]of[[14,35],[49,71]]){const L=s1-s0,b=at((s0+s1)/2,18.3);b.rotation.z=Math.atan2(H(...BQ(s1,18.3))-H(...BQ(s0,18.3)),L);/* n16: клумба — подпорная стенка площади, лежит по уклону */for(const z of[-1.35,1.35])box(b,L,.75,.3,0,.22,z,rock);for(const x of[-L/2,L/2])box(b,.3,.75,2.9,x,.22,0,rock);box(b,L-.3,.45,2.4,0,.27,0,soil);
   for(let x=-L/2+1;x<L/2-.5;x+=1.7){const m=new THREE.Mesh(bush,leaf);m.position.set(x,.62,((x*7)%3)*.25);m.scale.set(1,.7,1);m.castShadow=true;b.add(m)}}
  for(const sv of[27,61]){const p=BQ(sv,18.3);(globalThis.floraSpots??=[]).push(['maple',+p[0].toFixed(1),+p[1].toFixed(1),8,.66])}
  // синий информационный щит слева от навеса
  const board=at(33.5,13);for(const x of[-.7,.7])box(board,.07,2,.07,x,1,0,frame);box(board,1.55,1.3,.08,0,1.35,0,std('#3f5f8c'));box(board,.55,.75,.02,-.25,1.35,.06,std('#e9e7e0'));
  // киоск «Быстроденьги» у юго-восточного края площади
  drapedPoly([[76,14],[84,14],[84,20],[76,20]].map(q=>BQ(...q)),.214,2,1.2,WK.lena,Math.atan2(.848,.53));
  const k=at(80,17.5),white=std('#e8e9e6'),kb=std('#1f6db5'),glassK=std('#4a6074',{roughness:.12,metalness:.55});box(k,5,2.6,2.8,0,1.3,0,white);box(k,5.2,.14,3,0,3.22,0,kb);box(k,5,.55,2.8,0,2.88,0,kb);box(k,5.02,.09,2.82,0,2.56,0,std('#f0a41c'));
  for(const x of[-1.5,-.3,.9])box(k,1,1.6,.05,x,1.35,1.42,glassK);box(k,.55,2.2,.05,2,1.1,1.42,std('#f2c81e'));
  {const t=canvasTex((q,w,h)=>{q.fillStyle='#1f6db5';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='800 58px "Golos Text",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('Быстроденьги',w/2,h/2,w-20)},512,72,true,false);const f=new THREE.Mesh(new THREE.PlaneGeometry(3.9,.5),std(0xffffff,{map:t,metalness:0}));f.position.set(-.3,2.89,1.43);k.add(f)}
  const tex=canvasTex((g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,128,192);g.fillStyle='#1557b0';g.fillRect(6,6,116,180);g.fillStyle='#fff';g.fillRect(18,34,92,124);g.fillStyle='#111';g.fillRect(30,58,68,66);g.fillStyle='#fff';g.fillRect(37,68,24,24);g.fillRect(67,68,24,24);g.fillStyle='#111';g.fillRect(36,122,14,14);g.fillRect(78,122,14,14)},128,192,true,false);
  const sg=new THREE.Group(),post=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.5,8),std('#8a8f94'));post.position.y=1.25;sg.add(post);const pl=new THREE.PlaneGeometry(.7,1.05),fm=std(0xffffff,{map:tex,metalness:0});for(const d of[1,-1]){const f=new THREE.Mesh(pl,fm);f.position.set(0,2.7,.06*d);f.rotation.y=d>0?0:Math.PI;sg.add(f)}
  const sp=BQ(55,11.7);sg.position.set(sp[0],H(sp[0],sp[1])+.21,sp[1]);sg.rotation.y=Math.atan2(.476,.879);scene.add(sg)}
 // sw5: тротуар за стоянкой, бордюр, жёлтый зигзаг, навес с дугой, две скамьи, щит, урна, знак и деревья у бордюра
 function swStop(){const Q=a=>a.map(q=>BQ(...q));
  for(const P of[[[5.6,-10.3],[80,-10.3],[80,-12.4],[5.6,-12.4]],[[-1,-6.6],[3.9,-6.6],[5.6,-10.3],[5.6,-12.4],[-1,-9.35]],[[81.9,-6.6],[83,-4.75],[83.95,-4.75],[83.7,-11.25],[80,-12.4],[80,-10.3]]]/* n17: мощение кончается у кромки въезда, а не посреди него */)drapedPoly(Q(P),.214,2,1.2,WK.lena,Math.atan2(.848,.53));
  ribbon(dense(Q([[3.15,-5.1],[5.5,-10.3],[80,-10.3],[83,-4.75]]),.6),.22,.235,CURB,1);
  for(let i=0;i<10;i++)ribbon(dense(Q([[60+i,i%2?-9.9:-8.6],[61+i,i%2?-8.6:-9.9]]),.5),.14,.11,WK.yellow,1);
  // островок газона перед киоском (оградка на нём — в блоке угла Красной и Ленина) и сам киоск
  const isle=[[10.2,-5.2],[15.4,-5.2],[15.4,-10.3],[10.2,-10.3]];drapedPoly(Q(isle),.2,1,3,WK.lawn);ribbon(dense(Q([...isle,isle[0]]),.6),.18,.23,CURB,1);
  const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.2},o));
  const post=std('#e4e6e4'),roof=std('#343b46',{roughness:.4,metalness:.45,side:THREE.DoubleSide}),wood=std('#6e4428',{metalness:0}),iron=std('#2a2c30',{metalness:.6}),blue=std('#1f55b0'),frame=std('#9aa0a6',{metalness:.6});
  const at=(sv,v,ry=0)=>{const g=new THREE.Group(),p=BQ(sv,v);g.position.set(p[0],H(p[0],p[1])+.22,p[1]);g.rotation.y=Math.atan2(.879,-.476)+ry;scene.add(g);return g};// +z — к дороге
  const box=(g,w,h,d,x,y,z,m,rx=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.x=rx;b.castShadow=b.receiveShadow=true;g.add(b);return b};
  const g=at(65,-11.5);for(const x of[-1.9,1.9])for(const z of[-.7,.75])box(g,.11,2.65,.11,x,1.33,z,post);
  // дугообразная крыша: пять полос по дуге
  for(let i=-2;i<=2;i++)box(g,5,.07,.48,0,2.98-i*i*.065,i*.46,roof,i*.27);
  for(const x of[-1.9,1.9])box(g,.09,.09,1.55,x,2.66,.02,post);
  for(const x of[-1.55,1.55]){box(g,.42,.07,1.5,x,.47,0,wood);box(g,.06,.34,1.5,x+Math.sign(x)*.24,.8,0,wood);for(const z of[-.6,.6])box(g,.38,.45,.07,x,.23,z,iron)}
  const bin=at(68,-10.8);box(bin,.36,.6,.36,0,.38,0,blue);box(bin,.42,.06,.42,0,.72,0,iron);
  const ad=at(61,-11);for(const x of[-.55,.55])box(ad,.07,2.2,.07,x,1.1,0,frame);box(ad,1.2,1.65,.09,0,1.35,0,frame);
  const at_=canvasTex((q,w,h)=>{q.fillStyle='#4a2348';q.fillRect(0,0,w,h);q.fillStyle='#e3b49a';q.beginPath();q.ellipse(w*.42,h*.42,w*.2,h*.19,0,0,7);q.fill();q.fillStyle='#f2eef0';q.fillRect(0,h*.72,w,h*.28);q.fillStyle='#8a2a5a';for(let i=0;i<4;i++)q.fillRect(w*.1,h*(.76+i*.055),w*(.8-i*.12),h*.025)},128,192,true,false);
  for(const d of[1,-1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(1.08,1.52),std(0xffffff,{map:at_,metalness:0}));f.position.set(0,1.35,.05*d);f.rotation.y=d>0?0:Math.PI;ad.add(f)}
  const ks=at(13,-12),kw=std('#4a2f26');box(ks,3.2,2.5,2.2,0,1.25,0,kw);box(ks,3.6,.4,2.6,0,2.7,0,std('#b9bbbd'));
  {const t=canvasTex((q,w,h)=>{q.fillStyle='#e8c440';q.fillRect(0,0,w,h);q.fillStyle='#f4f1e6';q.fillRect(12,14,w-24,40);q.fillStyle='#8a4a20';q.beginPath();q.arc(w/2,h*.6,w*.24,0,7);q.fill();q.fillStyle='#2f6a34';q.fillRect(20,h-52,w-40,30)},128,192,true,false);
   for(const x of[-.95,0,.95]){const f=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.35),std(0xffffff,{map:t,metalness:0}));f.position.set(x,1.35,1.12);ks.add(f)}}
  const sg=at(59.8,-10.7,Math.PI/2),pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,3,8),post);pole.position.y=1.5;sg.add(pole);
  const bt=canvasTex((q,w,h)=>{q.fillStyle='#1557b0';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.fillRect(14,30,100,132);q.fillStyle='#111';q.fillRect(30,58,68,66);q.fillStyle='#fff';q.fillRect(37,68,24,24);q.fillRect(67,68,24,24);q.fillStyle='#111';q.fillRect(36,122,14,14);q.fillRect(78,122,14,14)},128,192,true,false);
  for(const d of[1,-1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(.6,.9),std(0xffffff,{map:bt,metalness:0}));f.position.set(0,2.8,.06*d);f.rotation.y=d>0?0:Math.PI;sg.add(f)}
  for(const sv of[19,30,42,52,72]){const p=BQ(sv,-11);(globalThis.floraSpots??=[]).push(['maple',+p[0].toFixed(1),+p[1].toFixed(1),9])}}
 const nearWalk=(x,z,max)=>{let best=null,bd=max;walks.forEach(q=>q.P.forEach(p=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;best=p}}));return best};
 const link=(a,b,w)=>{if(!b||Math.hypot(a[0]-b[0],a[1]-b[1])<.6)return;const D=dense([a,b],.6);if(D.some(p=>onAsph(p[0],p[1])))return;const m=D[D.length>>1],k=kindAt(m[0],m[1]);pave_(D,Math.min(w,k==='asph'?1.6:w),k,-.003)};
 // дорожки из OSM вне парка: не дублируют уличный тротуар и не лезут на асфальт
 const corridor=(x,z)=>{for(const s of near(x,z))if(main(s.r.k)&&segD(x,z,s)<s.hw+GAP(s.r.k)+SW(s.r.k,s.r)+2)return true;return onAsph(x,z,1.4)};
 const twin=(p,u)=>near(p[0],p[1]).some(s=>{if(!main(s.r.k)||segD(p[0],p[1],s)>s.hw+GAP(s.r.k)+SW(s.r.k,s.r)+9)return false;const v=unit(s.b[0]-s.a[0],s.b[1]-s.a[1]);return Math.abs(u[0]*v[0]+u[1]*v[1])>.9});// идёт рядом и вдоль улицы — это тот же тротуар
 paths.forEach(r=>{roadLines.splice(roadLines.indexOf(r),1);const D=dense(r.P,1);const cut=D.map((p,i)=>{const a=D[Math.max(0,i-3)],b=D[Math.min(D.length-1,i+3)];return corridor(p[0],p[1])||twin(p,unit(b[0]-a[0],b[1]-a[1]))||inPolyL(p[0],p[1],[[-270,-294],[-287,-326],[-247,-348],[-226,-371],[-180,-373],[-170,-345],[-190,-333],[-222,-333],[-243,-302],[-253,-291]])/* afg: в сквере и на площади перед ним своя плитка */});let i=0;
  while(i<D.length){if(cut[i]){i++;continue}let j=i;while(j+1<D.length&&!cut[j+1])j++;if(j-i>=10){const Q=D.slice(i,j+1);roadLines.push({k:'f',n:r.n,P:Q,w:r.w});pave_(Q,1.6,'asph',-.006);
     if(i>0)link(Q[0],nearWalk(Q[0][0],Q[0][1],9),r.w);if(j<D.length-1)link(Q[Q.length-1],nearWalk(Q[Q.length-1][0],Q[Q.length-1][1],9),r.w)}i=j+1}});
 pave_(dense([scW(30.1,16),scW(30.15,11.9)],.6),1.6,'asph',-.008);// n17: дорожка за павильонами обрывалась в газоне, не доходя до тротуара
 for(const[Q,kind,y]of n17fill)drapedPoly(Q.map(q=>scW(...q)),y,1,kind==='lawn'?3:1.2,WK[kind],Math.atan2(.866,.5));
 // там, где заезд шёл до Мира, концы парковых дорожек связаны аллеей по краю парка
 if(hasDrive){const A=[[-48.6,-22.6],[11.1,-55.3],[28.1,-66.5],[46.2,-76.7],[82.7,-98.7]];const e=nearWalk(95,-108,30);if(e)A.push(e);for(const q of strip(A,2.5))emit(q,.11,rB.foot,4);walkStrips.push({P:A,w:2.5})}
 // выходы дорожек Горпарка к уличному тротуару
 GP.e.forEach(([w,a],k)=>{if(rd2Twin.has(k))return;for(const i of[0,a.length-2]){const p=[a[i],a[i+1]];link(p,nearWalk(p[0],p[1],8),w)}});
 // края уличных тротуаров у площади: добор мощения под косой торец (ниже плитки площади, видно только за её краем)
 for(const[kind,t0,t1,o]of[['lena',4.4,8.6,6.55],['red',39.8,43.8,6.55]])drapedPoly([AFG.at(t0,o-4.83),AFG.at(t1,o-4.83),AFG.at(t1,o+2.8-4.83),AFG.at(t0,o+2.8-4.83)],.2,1,1.2,WK[kind],Math.atan2(.848,.53));
 // переходы
 const zebras=[];
 const zebra=(x,z,ux,uz,r,hard)=>{if(zebras.some(q=>Math.hypot(q.x-x,q.z-z)<(hard?4:7)&&Math.abs(q.ux*ux+q.uz*uz)>.7))return;const hw=r.w/2;zebras.push({x,z,ux,uz,hw});const nx=-uz,nz=ux;
   
  {const n=Math.floor((2*hw-.2)/.5)|1;for(let i=0;i<n;i++){const s=(i-(n-1)/2)*.5;ribbon(dense([[x+nx*s-ux*1.5,z+nz*s-uz*1.5],[x+nx*s+ux*1.5,z+nz*s+uz*1.5]],1),.5,RW[r.k][1]+.016,i%2?WK.zy:WK.zw,1)}}
  for(const sd of[1,-1]){const e=[x+nx*sd*(hw+.15),z+nz*sd*(hw+.15)],f=[x+nx*sd*(hw+GAP(r.k)+SW(r.k,r)/2),z+nz*sd*(hw+GAP(r.k)+SW(r.k,r)/2)];link(e,f,2.2)}};
 const stops=[],line=(cx,cz,ax,az,len,w,off)=>ribbon(dense([[cx-ax*len/2,cz-az*len/2],[cx+ax*len/2,cz+az*len/2]],1),w,off,rB.mark,1);
 juncs.forEach(j=>{if(!j.sig)return;(j.mid?[j.arms[0]]:j.arms).forEach(a=>{if(a.noZeb)return;const d=zd(j,a);zebra(j.x+a.ux*d,j.z+a.uz*d,a.ux,a.uz,a.r,true)})});
 // Здесь не переносим точки на ближайший перекрёсток: каждая зебра привязана к своей проезжей части OSM.
 for(const {p,n} of southCrossings){const [x,z]=p;let best=null,bd=2;
  for(const s of near(x,z)){if(s.r.n!==n)continue;const d=segD(x,z,s);if(d<bd){best=s;bd=d}}
  if(best){const [ux,uz]=unit(best.b[0]-best.a[0],best.b[1]-best.a[1]);zebra(x,z,ux,uz,best.r,true)}}
 // Центральная разделительная полоса: короткая связка двух половин перехода, не на проезжей части.
 for(const [a,b] of crossingPairs){const [ux,uz]=unit(b[0]-a[0],b[1]-a[1]),d=RW.t[0]/2+.35;
  link([a[0]+ux*d,a[1]+uz*d],[b[0]-ux*d,b[1]-uz*d],2.2)}
 CROSSINGS.forEach(([x,z])=>{if(Math.hypot(x-395,z-428)<2||southCrossings.some(q=>Math.hypot(x-q.p[0],z-q.p[1])<2))return;let best=null,bd=9;// rd2: у (395,428) переход уже есть у светофора
  for(const s of near(x,z)){if(s.r.k==='s')continue;const d=segD(x,z,s);if(d<bd){bd=d;best=s}}if(!best)return;
  const j=juncs.find(j=>Math.hypot(j.x-x,j.z-z)<19);if(j){if(j.sig)return;let a=null,m=.8;j.arms.forEach(q=>{const u=unit(x-j.x,z-j.z),c=u[0]*q.ux+u[1]*q.uz;if(c>m){m=c;a=q}});if(a){const d=zd(j,a);zebra(j.x+a.ux*d,j.z+a.uz*d,a.ux,a.uz,a.r);return}}
  const[ux,uz]=unit(best.b[0]-best.a[0],best.b[1]-best.a[1]),t=(x-best.a[0])*ux+(z-best.a[1])*uz,l=Math.hypot(best.b[0]-best.a[0],best.b[1]-best.a[1]),c=Math.max(0,Math.min(l,t));zebra(best.a[0]+ux*c,best.a[1]+uz*c,ux,uz,best.r)});
  
 {const ux=-.4841,uz=-.875,nx=.875,nz=-.4841,t=AFG.zebra,c=[-281+ux*t,-286+uz*t],r=4.83+2.5*t/53.7-.2,l=-4.6,n=Math.round((r-l)/.5)|1,w=(r-l)/n;
  for(let i=0;i<n;i++){const s=l+(i+.5)*w;ribbon(dense([[c[0]+nx*s-ux*2,c[1]+nz*s-uz*2],[c[0]+nx*s+ux*2,c[1]+nz*s+uz*2]],1),w,RW.t[1]+.018,i%2?WK.zy:WK.zw,1)}
  zebras.push({x:c[0],z:c[1],ux,uz,hw:4.75,clear:5});const e=[c[0]-nx*4.9,c[1]-nz*4.9],f=[c[0]-nx*8,c[1]-nz*8];link(e,f,2.2)}
 // стоп-линии: регулируемые подходы и примыкания второстепенных улиц
 const rank={S:4,t:3,r:2,u:1,s:0};
 juncs.forEach(j=>{const top=Math.max(...j.arms.map(a=>rank[a.r.k]));j.arms.forEach(a=>{const minor=rank[a.r.k]<top&&top>2;if(!j.sig&&!minor||a.noStop)return;
  const one=isOneWay(a.r);
  // на односторонней улице линия только там, откуда реально подъезжают
  if(one&&!j.node.adj.some(e=>{const[ux,uz]=unit(e.to.x-j.x,e.to.z-j.z);return ux*a.ux+uz*a.uz>.95&&e.to.adj.some(b=>b.to===j.node&&b.ok)}))return;
  const d=a.stopD||zd(j,a)+(j.sig?(j.mid?3:2.6):.6),hx=-a.ux,hz=-a.uz,rx=-hz,rz=hx,hw=a.hw;let lat=one?0:hw/2,len=one?hw*2-.3:hw-.2;
  const sx=j.x+a.ux*d,sz=j.z+a.uz*d;// на участках из трёх полос линия — по всем полосам подхода
  if(a.r.plan===GOG3){lat=1.75;len=6.8}else if(a.n==='улица Мира'&&MIRA.k(sx,sz)===1&&hz>0){lat=MIRA.third;len=hw+MIRA.third-.2}const c=[j.x+a.ux*d+rx*lat,j.z+a.uz*d+rz*lat];if(!a.noLine)line(c[0],c[1],rx,rz,len,.4,RW[a.r.k][1]+.018);
  if(j.sig)stops.push({j,a,d,one,hx,hz,hw,group:j.mid?0:(Math.abs(a.ux*j.arms[0].ux+a.uz*j.arms[0].uz)>.7?0:1)})})});
 // осевая (или разделитель попутных полос) — прерывается у перекрёстков и переходов
 const blank=(x,z)=>juncs.some(j=>!j.mid&&Math.hypot(j.x-x,j.z-z)<(j.sig?11.4:Math.max(...j.arms.map(a=>a.hw))+2.5))||zebras.some(q=>Math.hypot(q.x-x,q.z-z)<(q.clear||(juncs.some(j=>j.sig&&Math.hypot(j.x-q.x,j.z-q.z)<18)?3.6:2.4)));
 const arrow=(x,z,ux,uz,off)=>{const q=(f,s)=>[x+ux*f-uz*s,z+uz*f+ux*s];tri(q(-2,-.12),q(.3,-.12),q(.3,.12),off,rB.mark,1);tri(q(-2,-.12),q(.3,.12),q(-2,.12),off,rB.mark,1);tri(q(.3,-.55),q(2,0),q(.3,.55),off,rB.mark,1)};
 chains.forEach(c=>{if(c.k!=='S'&&c.k!=='t'||c.plan)return;const D=dense(c.P,1);let acc=0,arr=30;
  if(c.bus){// 3 полосы: встречная автобусная (за сплошной) и две по ходу
   const bus=offsetLine(D,-2),mid=offsetLine(D,2);for(let i=0;i<D.length-1;i++){if(blank(D[i][0],D[i][1]))continue;ribbon([bus[i],bus[i+1]],.2,RW[c.k][1]+.012,rB.mark,1);if(i%7<3)ribbon([mid[i],mid[i+1]],.16,RW[c.k][1]+.012,rB.mark,1)}
   for(let i=14;i<D.length-6;i+=55){const a=D[i],b=D[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;if(blank(a[0],a[1]))continue;for(const[o,dir]of[[0,1],[4,1],[-4,-1]])arrow(a[0]-uz*o,a[1]+ux*o,ux*dir,uz*dir,RW[c.k][1]+.014)}return}
  for(let i=0;i<D.length-1;i++){const a=D[i],b=D[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const on=c.one?(acc%7)<2.5:(acc%9)<3.2;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   if(on&&!blank(m[0],m[1])&&!(c.n==='улица Мира'&&MIRA.k(...m)))ribbon([a,b],.16,RW[c.k][1]+.012,rB.mark,1);
   if(c.one&&acc>arr){const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;if(!blank(m[0],m[1])&&!blank(m[0]+ux*4,m[1]+uz*4)){for(const sd of[1,-1])arrow(m[0]-uz*sd*c.w/4,m[1]+ux*sd*c.w/4,ux,uz,RW[c.k][1]+.014);arr+=75}}
   acc+=L}});
 planMarks();
 // участки с заданными полосами (data/lane-plan.js): осевая идёт не посередине
 function planMarks(){
  const run=(P,fn)=>{const D=dense(P,1);let acc=0;for(let i=0;i<D.length-1;i++){const a=D[i],b=D[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;fn(a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2],(b[0]-a[0])/L,(b[1]-a[1])/L,acc);acc+=L}};
  // отрезок a-b, сдвинутый вправо от прямого направления участка на va и vb
  const seg=(a,b,va,vb,dir,w,off)=>{const nx=-dir[1],nz=dir[0];ribbon([[a[0]+nx*va,a[1]+nz*va],[b[0]+nx*vb,b[1]+nz*vb]],w,off,rB.mark,1)};
  chains.forEach(c=>{const off=RW[c.k][1]+.012;
   if(c.plan===GOG3)run(c.P,(a,b,m,ux,uz,acc)=>{if(blank(m[0],m[1]))return;seg(a,b,GOG3.axis(...a),GOG3.axis(...b),GOG3.dir,.16,off);
    if(acc%9<3.2)for(const v of GOG3.dashes(...m))seg(a,b,v,v,GOG3.dir,.14,off)});
   else if(c.plan===GOG4)run(c.P,(a,b,m,ux,uz,acc)=>{if(blank(m[0],m[1]))return;const dir=[ux,uz];for(const v of[-.14,.14])seg(a,b,v,v,dir,.12,off);
    if(acc%9<3.2)for(const v of[-3,3])seg(a,b,v,v,dir,.14,off)});
   else if(c.n==='улица Мира')run(c.P,(a,b,m,ux,uz,acc)=>{const k=MIRA.k(...m);if(!k||blank(m[0],m[1]))return;const t=MIRA.third,dir=uz>0?[ux,uz]:[-ux,-uz];
    seg(a,b,MIRA.axis(...a),MIRA.axis(...b),dir,.16,off);if(k===1&&acc%7<3)seg(a,b,t,t,dir,.14,off)})});
  // стрелки перед Гоголя по знаку у остановки: левая из попутных — прямо, правая — направо
  const ux=MIRA.dir[0],uz=MIRA.dir[1],off=RW.S[1]+.014,at=(z,v)=>{const x=200.7+(z-75.7)*.4764;return[x-uz*v,z+ux*v]};// ось Мира у остановки
  for(const z of[82,104]){const p=at(z,0);arrow(p[0],p[1],ux,uz,off);
   const q=at(z,2*MIRA.third),P=(f,s)=>[q[0]+ux*f-uz*s,q[1]+uz*f+ux*s];
   tri(P(-2,-.12),P(.55,-.12),P(.55,.12),off,rB.mark,1);tri(P(-2,-.12),P(.55,.12),P(-2,.12),off,rB.mark,1);
   tri(P(.31,.1),P(.55,.1),P(.55,.8),off,rB.mark,1);tri(P(.31,.1),P(.55,.8),P(.31,.8),off,rB.mark,1);
   tri(P(.03,.8),P(.83,.8),P(.43,1.6),off,rB.mark,1)}}
 return{nodes,juncs,stops,zebras,zd,onAsph}}
const roadMats=[];const LAY=(k,m)=>(m.userData.lay=k,m);// 'a' асфальт, 'm' разметка (см. layMarkings)
function roadMat(col,tex,uvS,rough,wetK){if(tex===asfGrain)return asfMat(col==='#4a4c4f'?'road':col==='#7d7972'?'walk':'lot',2,wetK);const m=new THREE.MeshStandardNodeMaterial({metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});const c=new THREE.Color(col);const t=tex?texture(tex,uv().mul(uvS)).rgb.mul(.6).add(.55):vec3(1);m.colorNode=mix(t.mul(vec3(c.r,c.g,c.b)).mul(float(1).sub(uWet.mul(.3*wetK))),vec3(.9,.92,.94),uSnow.mul(.75));m.roughnessNode=float(rough).sub(uWet.mul(.62*wetK));roadMats.push(m);return m}
const asphM=LAY('a',roadMat('#4a4c4f',asfGrain,1,.92,1)),footM=roadMat('#a39b8d',tileTex,1,.9,.6),walkM=roadMat('#9e978b',tileTex,1,.9,.6),markM=LAY('m',asfPaint());
for(const[k,m]of[['asph',asphM],['foot',footM],['walk',walkM],['mark',markM]]){if(!rB[k].p.length)continue;const me=new THREE.Mesh(geoFrom(rB[k].p,rB[k].u),m);me.receiveShadow=true;scene.add(me)}
for(const[k,m]of[['lena',roadMat('#8b8983',paverTex,1,.9,.6)],['red',roadMat('#9a6e5e',paverTex,1,.9,.6)],['asph',roadMat('#7d7972',asfGrain,1,.93,.8)],['lawn',roadMat('#707a4a',grassTex,1,1,.3)],['yellow',LAY('m',roadMat('#e2b21f',null,1,.7,.5))],['zw',LAY('m',roadMat('#dddbd3',wearTex,.8,.75,.5))],['zy',LAY('m',roadMat('#d2a62c',wearTex,.8,.75,.5))]]){if(!WK[k].p.length)continue;const me=new THREE.Mesh(geoFrom(WK[k].p,WK[k].u),m);me.receiveShadow=true;scene.add(me)}
{const me=new THREE.Mesh(asfCurbGeo(CURB,.035),asfCurbM(1));me.receiveShadow=true;scene.add(me)}

export {roadMat,asphM,walkM,markM,LAY,NET,footM,walkStrips};
