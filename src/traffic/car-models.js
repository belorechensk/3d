// Кузова машин
import {THREE,lmsg} from '../core/loader.js';
import {lerp,smooth} from '../core/geo.js';
import {canvasTex} from '../core/textures.js';

/* ================= cars ================= */
lmsg.textContent='Выпускаю машины…';
/* кузова строятся лофтом по сечениям: «Жигули» ВАЗ-2107 и «Волга» ГАЗ-24. Начало координат — на асфальте под центром машины, перёд в +z */
const CARSPEC=[
 {name:'2107',zf:1.96,zr:-1.98,w:.81,r:.29,R:.355,za:1.39,zb:-1.03,track:.675,sill:.29,ys:.70,sh:.03,
  top:[[-1.98,.915],[-1.9,.945],[-1.25,.95],[.8,.935],[1.3,.90],[1.88,.84],[1.96,.805]],cab:{A:.80,B:.28,C:-.88,D:-1.25,roof:1.44,g:.07,wr:.62,cw:.33},
  colors:['#cdbb8e','#e4e2d8','#6e1424','#26497c','#2f5c47','#7d9fb8','#a82a22']},
 {name:'24',zf:2.25,zr:-2.26,w:.90,r:.345,R:.42,za:1.50,zb:-1.30,track:.745,sill:.32,ys:.775,sh:.065,
  top:[[-2.26,.87],[-2.15,.925],[-1.5,.975],[.8,.965],[1.5,.935],[2.1,.885],[2.25,.845]],cab:{A:.84,B:.27,C:-.93,D:-1.47,roof:1.49,g:.085,wr:.675,cw:.37},
  colors:['#121418','#e2e0d6','#c9b68a','#5f1620','#59728a','#121418']}];
function buildCar(S){
 const G={paint:[],black:[],glass:[],chrome:[],head:[],tail:[],amber:[],white:[],plate:[]},puv=[];const V=S.name==='24';
 const tri=(m,a,b,c,o)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];const d=(uy*vz-uz*vy)*o[0]+(uz*vx-ux*vz)*o[1]+(ux*vy-uy*vx)*o[2];if(d<0)G[m].push(...a,...c,...b);else G[m].push(...a,...b,...c)};
 const quad=(m,a,b,c,d,o)=>{tri(m,a,b,c,o);tri(m,a,c,d,o)};
 const box=(m,x,y,z,sx,sy,sz)=>{const X=[x-sx/2,x+sx/2],Y=[y-sy/2,y+sy/2],Z=[z-sz/2,z+sz/2],p=(i,j,k)=>[X[i],Y[j],Z[k]];
  for(const s of[0,1]){const o=s?1:-1;quad(m,p(s,0,0),p(s,1,0),p(s,1,1),p(s,0,1),[o,0,0]);quad(m,p(0,s,0),p(1,s,0),p(1,s,1),p(0,s,1),[0,o,0]);quad(m,p(0,0,s),p(1,0,s),p(1,1,s),p(0,1,s),[0,0,o])}};
 /* брус между двумя точками; o — куда смотрит лицевая грань */
 const bar=(m,a,b,w,t,o)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),n=new THREE.Vector3(...o);n.addScaledVector(d,-n.dot(d)).normalize();const s=new THREE.Vector3().crossVectors(n,d);
  const c=(p,i,j)=>[p[0]+s.x*w/2*i+n.x*t/2*j,p[1]+s.y*w/2*i+n.y*t/2*j,p[2]+s.z*w/2*i+n.z*t/2*j];const N=[n.x,n.y,n.z],Ni=[-n.x,-n.y,-n.z],Sp=[s.x,s.y,s.z],Sm=[-s.x,-s.y,-s.z];
  quad(m,c(a,-1,1),c(a,1,1),c(b,1,1),c(b,-1,1),N);quad(m,c(a,1,-1),c(a,1,1),c(b,1,1),c(b,1,-1),Sp);quad(m,c(a,-1,-1),c(a,-1,1),c(b,-1,1),c(b,-1,-1),Sm);quad(m,c(a,-1,-1),c(a,1,-1),c(b,1,-1),c(b,-1,-1),Ni);
  quad(m,c(a,-1,-1),c(a,1,-1),c(a,1,1),c(a,-1,1),[-d.x,-d.y,-d.z]);quad(m,c(b,-1,-1),c(b,1,-1),c(b,1,1),c(b,-1,1),[d.x,d.y,d.z])};
 const put=(m,g)=>{const t=g.index?g.toNonIndexed():g;const p=t.attributes.position.array;for(let i=0;i<p.length;i++)G[m].push(p[i])};
 const prof=z=>{const T=S.top;if(z<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z<=T[i][0])return lerp(T[i-1][1],T[i][1],(z-T[i-1][0])/(T[i][0]-T[i-1][0]));return T[T.length-1][1]};
 const half=z=>{const d=Math.min(S.zf-z,z-S.zr),e=Math.max(0,1-d/.2);return S.w-.055*e*e-(V?.065*smooth(1.1,S.zf,z)+.04*smooth(-1.4,S.zr,z):0)};
 const arch=z=>{let y=S.sill+Math.max(0,.07*(1-Math.min(S.zf-z,z-S.zr)/.2));for(const a of[S.za,S.zb]){const d=z-a;if(Math.abs(d)<S.R)y=Math.max(y,S.r+Math.sqrt(S.R*S.R-d*d))}return y};
 const wi=S.track-.125;
 const ring=z=>{const w=half(z),yt=prof(z),yb=arch(z),s=S.sh,ys=Math.max(S.ys,yb+.085);return[[0,.22],[wi,.22],[wi,yb],[w-.03,yb],[w,yb+.055],[w+(V?.008:0),ys],[w-.006,yt-s-.045],[w-s*.6-.012,yt-s*.35],[w-s*1.6-.035,yt],[w*.5,yt+(V?.022:.012)],[0,yt+(V?.035:.018)]]};
 /* станции вдоль машины */
 let Z=[S.zf,S.zf-.025,S.zf-.08,S.zf-.2,S.zr,S.zr+.025,S.zr+.08,S.zr+.2,...S.top.map(p=>p[0])];for(const a of[S.za,S.zb])for(let i=0;i<=12;i++)Z.push(a-S.R*Math.cos(Math.PI*i/12));
 Z.sort((a,b)=>a-b);Z=Z.filter((z,i)=>!i||z-Z[i-1]>.012);for(let i=1;i<Z.length;i++)if(Z[i]-Z[i-1]>.45){Z.splice(i,0,(Z[i]+Z[i-1])/2);i--}
 const Rg=Z.map(ring);
 for(const sd of[1,-1]){for(let i=0;i<Z.length-1;i++)for(let k=0;k<Rg[0].length-1;k++){const a=Rg[i][k],b=Rg[i][k+1],c=Rg[i+1][k+1],d=Rg[i+1][k];let ox=b[1]-a[1]+d[1]*0,oy=-(b[0]-a[0]);const l=Math.hypot(ox,oy);if(l<1e-4){ox=c[1]-d[1];oy=-(c[0]-d[0])}
   quad(k<3?'black':'paint',[a[0]*sd,a[1],Z[i]],[b[0]*sd,b[1],Z[i]],[c[0]*sd,c[1],Z[i+1]],[d[0]*sd,d[1],Z[i+1]],[ox*sd,oy,0])}
  /* торцы */
  for(const[i,o]of[[0,-1],[Z.length-1,1]]){const R=Rg[i],z=Z[i],c=[0,.62,z];for(let k=0;k<R.length-1;k++)tri('paint',c,[R[k][0]*sd,R[k][1],z],[R[k+1][0]*sd,R[k+1][1],z],[0,0,o])}
  /* кромка колёсной арки */
  for(const a of[S.za,S.zb])for(let i=0;i<14;i++){const p=(j,e)=>{const t=Math.PI*(.04+.92*j/14),z=a-(S.R+e)*Math.cos(t);return[sd*(half(z)+(e?.006:.022)),Math.max(S.sill,S.r+(S.R+e)*Math.sin(t)),z]};
   quad('paint',p(i,0),p(i+1,0),p(i+1,.05),p(i,.05),[sd,0,0])}}
 /* остекление и крыша */
 const C=S.cab,yA=prof(C.A)-.01,yD=prof(C.D)-.005,yR=C.roof-.055,wg=S.w-C.g,wr=C.wr;
 const bowF=x=>.09*(1-x*x),bowR=x=>-.07*(1-x*x);
 for(let j=0;j<6;j++){const u=j/3-1,v=(j+1)/3-1;
  quad('glass',[u*wg,yA,C.A+bowF(u)],[v*wg,yA,C.A+bowF(v)],[v*wr,yR,C.B+bowF(v)*.7],[u*wr,yR,C.B+bowF(u)*.7],[0,.7,.7]);
  quad('glass',[u*wg,yD,C.D+bowR(u)],[v*wg,yD,C.D+bowR(v)],[v*wr,yR,C.C+bowR(v)*.7],[u*wr,yR,C.C+bowR(u)*.7],[0,.7,-.7]);
  /* хромовые рамки и передняя/задняя кромки крыши */
  for(const[Zb,Yb,Zt,bow]of[[C.A,yA,C.B,bowF],[C.D,yD,C.C,bowR]]){const o=[0,.7,Zb>0?.7:-.7];
   bar('chrome',[u*wg,Yb+.02,Zb+bow(u)+(Zb>0?-.006:.006)],[v*wg,Yb+.02,Zb+bow(v)+(Zb>0?-.006:.006)],.028,.022,o);
   bar('chrome',[u*wr,yR-.006,Zt+bow(u)*.7],[v*wr,yR-.006,Zt+bow(v)*.7],.022,.026,o);
   bar('paint',[u*wr,yR+.022,Zt+bow(u)*.7],[v*wr,yR+.022,Zt+bow(v)*.7],.045,.035,o)}}
 /* крыша: выпуклая панель */
 {const zs=[C.C-.025,C.C+.04,C.C+.2,(C.B+C.C)/2,C.B-.18,C.B-.03,C.B+.06];const sec=(z,i)=>{const e=i===0||i===6?-.028:i===1||i===5?-.006:0,bw=z>(C.B+C.C)/2?bowF:bowR,f=i<2||i>4?.7:0;return[-1,-.93,-.75,-.4,0,.4,.75,.93,1].map(u=>{const a=Math.abs(u);return[u*(wr+.022),yR+(a===1?.004:(a>.9?.04:a>.7?.058:a>.3?.07:.075)*(V?1.25:1)-(V&&a>.9?.012:0))+e,z+bw(u)*f]})};
  const P=zs.map(sec);for(let i=0;i<6;i++)for(let k=0;k<8;k++)quad('paint',P[i][k],P[i][k+1],P[i+1][k+1],P[i+1][k],[(k-3.5)*.15,1,0]);
  for(const i of[0,6])for(let k=0;k<8;k++)quad('paint',P[i][k],P[i][k+1],[P[i][k+1][0],yR,P[i][k+1][2]],[P[i][k][0],yR,P[i][k][2]],[0,0,i?1:-1])}
 for(const sd of[1,-1]){const sx=(y,e=0)=>sd*(lerp(wg,wr,(y-yA)/(yR-yA))+e),P=(z,y,e=0)=>[sx(y,e),y,z],o=[sd,.28,0];
  quad('glass',[sd*wg,yD,C.D],[sd*wg,yA,C.A],[sd*wr,yR,C.B],[sd*wr,yR,C.C],o);
  const lin=(z0,y0,z1,y1,t)=>lerp(z0,z1,t),mid=(C.B+C.C)/2+.03;
  /* стойки */
  bar('paint',P(C.A,yA,.004),P(C.B,yR,.004),.075,.035,o);
  quad('paint',P(C.D,yD,.012),P(C.D+C.cw,yD,.012),P(C.C+C.cw*.62,yR,.012),P(C.C,yR,.012),o);
  quad('paint',P(C.D,yD,.012),P(C.C,yR,.012),P(C.C,yR,-.02),P(C.D,yD,-.02),[0,.5,-1]);
  bar(V?'paint':'black',P(mid,yA,.008),P(mid-.03,yR,.008),.095,.022,o);for(const e of[.052,-.052])bar('chrome',P(mid+e,yA+.02,.018),P(mid-.03+e,yR-.01,.018),.016,.016,o);
  bar('paint',P(C.B+.02,yR+.02,.008),P(C.C-.02,yR+.02,.008),.055,.03,o);
  /* хром вокруг стёкол */
  bar('chrome',P(C.A-.05,yA+.022,.018),P(C.D+C.cw,yD+.022,.018),.026,.02,o);bar('chrome',P(C.B-.01,yR-.012,.016),P(C.C+C.cw*.62,yR-.012,.016),.022,.02,o);
  bar('chrome',P(C.A-.07,yA+.02,.02),P(C.B-.02,yR-.01,.02),.018,.018,o);bar('chrome',P(C.D+C.cw,yD+.02,.018),P(C.C+C.cw*.62,yR-.01,.018),.022,.018,o);
  bar('black',P(C.A-.3,yA+.03,.02),P(C.A-.19,yR-.13,.02),.016,.014,o);
  /* решётка вентиляции на задней стойке */
  for(let i=0;i<(V?3:4);i++){const t=.3+i*.12,y=lerp(yD,yR,t),z=lerp(C.D,C.C,t)+(V?.17:.13);bar(V?'chrome':'black',P(z-.065,y,.022),P(z+.065,y,.022),.022,.012,o)}
  /* швы дверей, ручки, молдинги, зеркало */
  const side=(z,y)=>sd*(half(z)+.004+(V?.008*Math.max(0,1-Math.abs(y-S.ys)/.3):0));
  const zF=C.A+.02,zM=(C.B+C.C)/2+.03,zRr=S.zb+S.R+.05,yLo=S.sill+.09;
  const seam=(z0,y0,z1,y1)=>bar('black',[side(z0,y0),y0,z0],[side(z1,y1),y1,z1],.011,.006,[sd,0,0]);
  for(const z of[zF,zM]){seam(z,yLo,z,S.ys);seam(z,S.ys,z,prof(z)-S.sh-.04)}
  seam(zF,yLo,zM,yLo);seam(zM,yLo,zRr,yLo);seam(zRr,yLo,zRr,S.r+.2);seam(zRr,S.r+.2,S.zb+S.R*.62,S.r+S.R*.9);seam(S.zb+S.R*.62,S.r+S.R*.9,C.D+C.cw-.05,S.ys+.02);seam(C.D+C.cw-.05,S.ys+.02,C.D+C.cw,prof(C.D)-S.sh-.04);
  for(const z of[zM+.19,zRr+.08]){box('chrome',sd*(half(z)+.016),S.ys+.13,z,.022,.03,.13);box('black',sd*(half(z)+.006),S.ys+.115,z,.012,.055,.17)}
  const mold=(y,m,t,z0,z1)=>{const n=7;for(let i=0;i<n;i++){const a=lerp(z0,z1,i/n),b=lerp(z0,z1,(i+1)/n);bar(m,[side(a,y)+sd*.008,y,a],[side(b,y)+sd*.008,y,b],t,.016,[sd,0,0])}};
  const zi=S.za-S.R-.07,zo=S.zb+S.R+.07;
  if(V){mold(S.ys+.012,'paint',.028,S.zb-.3,S.zf-.12);mold(S.sill+.045,'chrome',.05,zo,zi);box('chrome',sd*(half(.9)+.008),S.ys+.1,1.9,.008,.04,.2)}
  else{mold(S.ys-.135,'black',.055,zo,zi);mold(S.ys-.135,'black',.055,S.za+S.R+.07,S.zf-.05);mold(S.ys-.135,'black',.055,S.zr+.05,S.zb-S.R-.07);mold(S.sill+.04,'black',.075,zo,zi)}
  const mz=C.A-.16,my=yA+.075;box(V?'chrome':'black',sd*(wg+.09),my-.045,mz,.14,.025,.035);
  if(V){const g=new THREE.SphereGeometry(.065,10,7);g.scale(1.15,.95,.8);g.translate(sd*(wg+.17),my,mz);put('chrome',g)}
  else{box('black',sd*(wg+.165),my+.005,mz,.17,.11,.075);box('glass',sd*(wg+.165),my+.005,mz-.04,.145,.085,.008)}
  box('amber',sd*(half(S.zf-.32)+.006),V?.70:.77,S.zf-(V?.2:.34),.012,.035,.07)}
 /* швы капота и багажника */
 for(const sd of[1,-1])for(const[a,b]of[[C.A+.09,S.zf-.1],[S.zr+.08,C.D-.07]]){const x=sd*(S.w-(V?.2:.14));for(let i=0;i<6;i++){const p=lerp(a,b,i/6),q=lerp(a,b,(i+1)/6);bar('black',[x,prof(p)+(V?.011:.008),p],[x,prof(q)+(V?.011:.008),q],.01,.006,[0,1,0])}}
 for(const z of[C.A+.09,C.D-.07])for(const sd of[1,-1])bar('black',[0,prof(z)+(V?.037:.019),z],[sd*(S.w-(V?.2:.14)),prof(z)+(V?.008:.006),z],.01,.006,[0,1,0]);
 for(const x of[-.34,.22])bar('black',[x,yA+.03,C.A+.085],[x+.38,yA+.075,C.A+.055],.018,.014,[0,.7,.7]);
 /* бамперы: профиль, огибающий углы */
 const bumper=(ze,dir,y)=>{const w=half(ze-dir*.1),path=[[-w-.025,ze-dir*.3],[-w-.02,ze-dir*.02],[-w+.09,ze+dir*.085],[0,ze+dir*(V?.13:.095)],[w-.09,ze+dir*.085],[w+.02,ze-dir*.02],[w+.025,ze-dir*.3]];
  for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);let o=[-dz/l,0,dx/l];if(o[0]*(a[0]+b[0])+o[2]*(a[1]+b[1])<0)o=[-o[0],0,-o[2]];const e=[dx/l*.015,dz/l*.015];
   const A=[a[0]-e[0],y,a[1]-e[1]],B=[b[0]+e[0],y,b[1]+e[1]];
   if(V){bar('chrome',A,B,.105,.07,o);bar('chrome',[A[0],y+.012,A[2]],[B[0],y+.012,B[2]],.04,.1,o)}
   else{bar('black',A,B,.125,.075,o);bar('chrome',[A[0],y+.025,A[2]],[B[0],y+.025,B[2]],.026,.092,o)}}
  if(V)for(const x of[-.34,.34]){box('chrome',x,y+.02,ze+dir*.165,.065,.19,.06);box('black',x,y+.02,ze+dir*.2,.035,.15,.02)}};
 bumper(S.zf,1,V?.45:.42);bumper(S.zr,-1,V?.47:.44);
 const F=S.zf,B=S.zr;
 if(V){/* решётка «китовый ус», круглые фары, вертикальные фонари */
  box('black',0,.685,F+.006,1.17,.25,.012);for(let i=0;i<21;i++){const x=-.55+i*1.1/20;bar('chrome',[x*.96,.57,F+.02],[x,.80,F+.025],.014,.02,[0,0,1])}
  box('chrome',0,.815,F+.018,1.24,.035,.035);box('chrome',0,.555,F+.018,1.2,.035,.035);box('chrome',0,.69,F+.035,.075,.09,.02);
  for(const sd of[1,-1]){const x=sd*.685;box('chrome',x,.69,F+.004,.25,.26,.012);
   const g=new THREE.CylinderGeometry(.112,.118,.05,18);g.rotateX(Math.PI/2);g.translate(x,.695,F+.022);put('chrome',g);const d=new THREE.SphereGeometry(.092,16,5,0,Math.PI*2,0,Math.PI/2);d.scale(1,.35,1);d.rotateX(Math.PI/2);d.translate(x,.695,F+.047);put('head',d);
   box('amber',sd*.66,.545,F+.02,.2,.055,.025);
   const tx=sd*(half(B)-.095);box('chrome',tx,.735,B-.005,.155,.31,.03);box('tail',tx,.80,B-.026,.12,.135,.025);box('amber',tx,.68,B-.026,.12,.085,.025);box('white',tx,.62,B-.026,.12,.03,.025)}
  box('chrome',0,.80,B-.008,1.42,.028,.016);box('chrome',.34,.70,B-.008,.24,.035,.012);
  bar('chrome',[0,prof(2.2)+.037,2.22],[0,prof(1.5)+.037,1.5],.028,.014,[0,1,0]);bar('chrome',[0,prof(1.5)+.037,1.5],[0,prof(.95)+.037,.95],.016,.012,[0,1,0])}
 else{/* прямоугольная хромированная решётка 2107 с выступом на капоте */
  box('paint',0,.71,F+.012,.69,.30,.03);box('chrome',0,.705,F+.028,.66,.285,.02);box('black',0,.705,F+.04,.61,.235,.008);
  for(let i=0;i<6;i++)box('chrome',0,.62+i*.034,F+.047,.6,.01,.008);for(const x of[-.2,0,.2])box('chrome',x,.705,F+.05,.014,.235,.008);box('chrome',0,.705,F+.055,.055,.07,.008);
  bar('paint',[0,.838,F+.015],[0,prof(1.2)+.008,1.2],.5,.016,[0,1,0]);
  for(const sd of[1,-1]){box('black',sd*.555,.69,F+.008,.40,.21,.02);box('chrome',sd*.555,.69,F+.012,.385,.19,.02);box('head',sd*.515,.69,F+.026,.265,.165,.012);box('chrome',sd*.56,.69,F+.033,.008,.165,.004);{const g=new THREE.CircleGeometry(.062,14);g.translate(sd*.49,.69,F+.0335);put('chrome',g)}{const g=new THREE.CircleGeometry(.047,14);g.translate(sd*.49,.69,F+.0345);put('head',g)}box('amber',sd*.705,.69,F+.026,.085,.165,.012);
   const tx=sd*.545;box('black',tx,.73,B-.006,.44,.215,.024);box('tail',tx,.77,B-.022,.41,.082,.016);box('amber',tx+sd*.1,.685,B-.022,.21,.07,.016);box('white',tx-sd*.105,.685,B-.022,.19,.07,.016)}
  box('black',0,.73,B-.004,.62,.2,.012);box('chrome',.3,.875,B-.008,.2,.028,.008)}
 /* номера (вымышленные буквы), брызговики, выхлоп */
 for(const[z,y,d]of[[F+(V?.175:.14),V?.43:.40,1],[B-(V?.04:.028),V?.68:.715,-1]]){const x=.26*d;const n0=G.plate.length;quad('plate',[-x,y-.058,z],[x,y-.058,z],[x,y+.058,z],[-x,y+.058,z],[0,0,d]);const p=G.plate;for(let i=n0;i<p.length;i+=3)puv.push(p[i]*d/.52+.5,(p[i+1]-y)/.116+.5)}
 for(const sd of[1,-1])box('black',sd*S.track,.27,S.zb-S.R-.04,.22,.26,.02);
 {const g=new THREE.CylinderGeometry(.03,.03,.3,8);g.rotateX(Math.PI/2);g.translate(-.4,.25,B+.04);put('black',g)}
 /* колесо: ось вдоль x, наружная сторона +x */
 const W={tire:[],rim:[],chrome:[],black:[]},r=S.r;
 const lathe=(m,pts,n=14)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[1],p[0])),n);g.rotateZ(-Math.PI/2);const p=g.toNonIndexed().attributes.position.array;for(let i=0;i<p.length;i++)W[m].push(p[i])};
 lathe('tire',[[-.085,r*.6],[-.092,r*.86],[-.068,r],[.068,r],[.092,r*.88],[.088,r*.66],[.07,r*.63]]);
 if(V){lathe('rim',[[.07,r*.63],[.085,r*.58],[.06,r*.52]]);lathe('chrome',[[.062,r*.53],[.092,r*.47],[.084,r*.4],[.11,r*.25],[.125,0]])}
 else{lathe('rim',[[.07,r*.63],[.088,r*.6],[.062,r*.55],[.085,r*.3],[.085,r*.18]]);lathe('chrome',[[.085,r*.19],[.115,r*.15],[.125,0]],10);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,p=(rr,t,x)=>[x,Math.cos(a+t)*rr,Math.sin(a+t)*rr];W.black.push(...p(r*.36,-.2,.0815),...p(r*.5,0,.0715),...p(r*.36,.2,.0815))}}
 return{G,puv,W}}
/* сглаженные нормали с сохранением рёбер */
function creaseGeo(pos,uvs){const n=pos.length/9,fn=new Float32Array(n*3),map=new Map(),key=i=>Math.round(pos[i]*500)+'_'+Math.round(pos[i+1]*500)+'_'+Math.round(pos[i+2]*500),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let f=0;f<n;f++){a.fromArray(pos,f*9);b.fromArray(pos,f*9+3).sub(a);c.fromArray(pos,f*9+6).sub(a);b.cross(c);b.toArray(fn,f*3);for(let v=0;v<3;v++){const k=key(f*9+v*3);let l=map.get(k);if(!l)map.set(k,l=[]);l.push(f)}}
 const nr=new Float32Array(pos.length);for(let f=0;f<n;f++){a.fromArray(fn,f*3).normalize();for(let v=0;v<3;v++){c.set(0,0,0);for(const g of map.get(key(f*9+v*3))){b.fromArray(fn,g*3);const l=b.length();if(l>1e-9&&b.dot(a)/l>.8)c.add(b)}if(c.lengthSq()<1e-12)c.copy(a);c.normalize().toArray(nr,f*9+v*3)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nr,3));if(uvs)g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));return g}
const plateTex=canvasTex((g,w,h)=>{g.fillStyle='#e9e9e4';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);g.beginPath();g.moveTo(w*.76,5);g.lineTo(w*.76,h-5);g.stroke();g.fillStyle='#14161a';g.textAlign='center';g.textBaseline='middle';g.font='bold 74px sans-serif';g.fillText('Д 247 ЛЯ',w*.39,h*.54);g.font='bold 52px sans-serif';g.fillText('93',w*.875,h*.5)},512,112,true,false);
const std=o=>new THREE.MeshStandardMaterial(o);
const carMats={paint:std({color:0xffffff,roughness:.26,metalness:.3}),black:std({color:0x121314,roughness:.7}),glass:std({color:0x5c666e,roughness:.05,metalness:.85}),chrome:std({color:0xd8dde2,roughness:.22,metalness:.95}),
 head:std({color:0x9ba8b0,roughness:.1,metalness:.85}),tail:std({color:0x8e0f0c,roughness:.2,metalness:.2}),amber:std({color:0xc9700c,roughness:.2,metalness:.2}),white:std({color:0xcfd2d2,roughness:.2,metalness:.3}),plate:std({map:plateTex,roughness:.5}),
 tire:std({color:0x151516,roughness:.92,side:THREE.DoubleSide}),rim:std({color:0x9da2a6,roughness:.4,metalness:.7,side:THREE.DoubleSide})};
const wheelChrome=std({color:0xd8dde2,roughness:.25,metalness:.95,side:THREE.DoubleSide});
const CARC=['#d9dadb','#1d1f22','#7d8186','#a3262a','#e8e6e0','#2b4a7a','#5c6b4e','#b8b2a5','#3a3d42','#c7c9cb'];

export {CARSPEC,buildCar,creaseGeo,carMats,wheelChrome};
