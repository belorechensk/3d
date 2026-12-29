// DB469 / Кассандра: Igor_S 1042528; Улыбка и видимый ближний торец DB467:
// Bugel513 4731943, Wikimapia CC BY-SA 3.0. Исторические виды, размеры оценочные.
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {DB} from '../data/db.js';
import {parse,inPolyL} from '../core/geo.js';
import {canvasTex} from '../core/textures.js';
import {LM,M,GM} from '../landmarks/common.js';
import {bake} from '../park/figures.js';
import {at as U} from '../data/ulybka-grounds.js';
import {facade as gravelPanel, screens as panelScreens, glazing as panelGlass} from './lenina-south-photo-details.js';

const rng=s=>()=>((s=s*48271%2147483647)/2147483647);
function grain(c,w,h,r,n,alpha=.13){for(let i=0;i<n;i++){c.fillStyle=r()<.5?`rgba(43,42,37,${alpha*r()})`:`rgba(235,232,221,${alpha*r()})`;c.fillRect(r()*w,r()*h,.4+r()*1.6,.4+r()*1.6)}}
function bricks(c,w,h,r,base=[198,195,183],metres=[3,2.464]){
 const dx=w*.25/metres[0],dy=h*.077/metres[1];c.fillStyle='#aaa69b';c.fillRect(0,0,w,h);
 for(let j=0;j<Math.ceil(h/dy);j++)for(let i=-1;i<Math.ceil(w/dx);i++){
  const t=(r()-.5)*26;c.fillStyle=`rgb(${base.map(x=>Math.round(x+t)).join(',')})`;
  c.fillRect((i+.5*(j%2))*dx+.5,j*dy+.55,dx-1,dy-1.1);
 }grain(c,w,h,r,6000);
}
const paleBrick=M('#ffffff',{map:canvasTex((c,w,h)=>bricks(c,w,h,rng(469)),256,256),roughness:.94});
const plaster=M('#ffffff',{map:canvasTex((c,w,h)=>{c.fillStyle='#d5d7d4';c.fillRect(0,0,w,h);grain(c,w,h,rng(4731943),14000,.095)},256,256),roughness:.94});
const plinth=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(5);c.fillStyle='#858778';c.fillRect(0,0,w,h);for(let j=0;j<7;j++)for(let i=-1;i<5;i++){const t=(r()-.5)*35;c.fillStyle=`rgb(${Math.round(113+t)},${Math.round(105+t)},${Math.round(94+t)})`;c.fillRect((i+.45*(j%2))*w/4+1,j*h/7+1,w/4-2,h/7-2)}grain(c,w,h,r,3500)},192,128),roughness:.96});
function windows(c,x,y,w,h,r,dark=false){
 const g=c.createLinearGradient(x,y,x+w*.25,y+h);g.addColorStop(0,dark?'#6b7d7f':'#a0b4bc');g.addColorStop(.65,dark?'#424f50':'#718888');g.addColorStop(1,'#344440');c.fillStyle=g;c.fillRect(x,y,w,h);
 if(r()>.58){c.fillStyle='rgba(222,220,211,.27)';c.fillRect(x+w*.55,y+2,w*.42,h-4)}
 c.strokeStyle=dark?'#777c78':'#e5e6df';c.lineWidth=3;c.strokeRect(x,y,w,h);c.fillStyle=dark?'#90948b':'#e5e6df';c.fillRect(x+w*.5-1.5,y,3,h);
}
const highWall=GM('#ffffff','#ffffff',.4);highWall.roughness=.88;
function towerDraw(c,w,h,night=false){
 const r=rng(1042528),dx=w/2,dy=h/9;
 if(night){c.fillStyle='#000';c.fillRect(0,0,w,h)}
 else bricks(c,w,h,r,[195,191,177],[6,26.9]);
 for(let i=0;i<2;i++)for(let j=0;j<9;j++){
  const x=i*dx,y=j*dy;
  if(!night){c.fillStyle='#68423b';c.fillRect(x+dx*.12,y+dy*.63,dx*.76,dy*.31);
   c.fillStyle='rgba(48,47,45,.18)';c.fillRect(x+dx*.10,y+dy*.13,dx*.80,dy*.51);}
  for(let k=0;k<3;k++){const a=x+dx*.14+k*dx*.24,b=y+dy*.14,ww=dx*.235,hh=dy*.48;
   if(night){if(r()>.72){c.fillStyle='#d3ad82';c.fillRect(a+2,b+2,ww-4,hh-4)}}
   else windows(c,a,b,ww,hh,r,(i+j)%3!==0)}
 }
}
highWall.map=canvasTex((c,w,h)=>towerDraw(c,w,h),512,1024);highWall.emissiveMap=canvasTex((c,w,h)=>towerDraw(c,w,h,true),256,512);
const storefront=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(14850792);c.fillStyle='#5f6c65';c.fillRect(0,0,w,h);for(let i=0;i<3;i++)windows(c,i*w/3+2,3,w/3-4,h-6,r,true)},256,256),roughness:.37,metalness:.12});
const whiteFrame=M('#e3e2d9',{roughness:.78,side:THREE.DoubleSide}),concrete=M('#b2b1a7',{roughness:.91}),darkTile=M('#ffffff',{map:canvasTex((c,w,h)=>{c.fillStyle='#56616b';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<8;i++){c.fillStyle=(i+j)%2?'#263b55':'#2a405b';c.fillRect(i*w/8+1,j*h/4+1,w/8-2,h/4-2)}},128,64),roughness:.75});
const blueCorr=M('#ffffff',{map:canvasTex((c,w,h)=>{c.fillStyle='#345c9d';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=w/8){const g=c.createLinearGradient(x,0,x+w/8,0);g.addColorStop(0,'rgba(0,0,0,.24)');g.addColorStop(.4,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(0,0,0,.22)');c.fillStyle=g;c.fillRect(x,0,w/8,h)}grain(c,w,h,rng(14),2200)},128,128),roughness:.68,metalness:.12,side:THREE.DoubleSide});
const red=M('#9d514e',{roughness:.85,side:THREE.DoubleSide}),blue=M('#244f8b',{roughness:.68}),glaze=M('#ffffff',{map:canvasTex((c,w,h)=>{const g=c.createLinearGradient(0,0,w*.35,h);g.addColorStop(0,'#6b9da9');g.addColorStop(.55,'#385f7a');g.addColorStop(1,'#27465d');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(198,221,230,.21)';c.fillRect(w*.17,0,w*.13,h);c.fillStyle='#d7dad4';c.fillRect(0,0,3,h);c.fillRect(w-3,0,3,h);c.fillRect(0,h-3,w,3);c.fillRect(0,0,w,3)},128,256,true,false),roughness:.32,metalness:.12,side:THREE.DoubleSide});
const ac=M('#ffffff',{map:canvasTex((c,w,h)=>{c.fillStyle='#deded5';c.fillRect(0,0,w,h);c.fillStyle='#6f7672';c.beginPath();c.arc(w*.48,h*.5,h*.36,0,Math.PI*2);c.fill();c.strokeStyle='#bfc5bd';c.lineWidth=2;for(let i=0;i<7;i++){c.beginPath();c.moveTo(w*.2,h*(.17+i*.11));c.lineTo(w*.77,h*(.17+i*.11));c.stroke()}},96,64,true,false),roughness:.78});
const sign=M('#ffffff',{map:canvasTex((c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#246a49';c.textAlign='center';c.textBaseline='middle';c.font='bold 60px Arial';c.fillText('КАССАНДРА',w/2,h/2,w*.96)},512,96,true,false),transparent:false,alphaTest:.55,side:THREE.DoubleSide,roughness:.78});
const poly=i=>parse(DB.trim().split('\n')[i].split('|')[1]),base=P=>Math.max(...P.map(p=>H(...p)));
const frame=(a,b,P)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[-u[1],u[0]];if(inPolyL((a[0]+b[0])/2+n[0]*.3,(a[1]+b[1])/2+n[1]*.3,P))n=n.map(x=>-x);return{L,u,n,at:(s,d)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d]}};
function plane(G,F,g,s0,s1,y0,y1,d,m,rep=[1,1]){
 const geo=new THREE.PlaneGeometry(s1-s0,y1-y0),uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rep[0],uv.getY(i)*rep[1]);
 const o=new THREE.Mesh(geo,m),[x,z]=F.at((s0+s1)/2,d);o.position.set(x,g+(y0+y1)/2,z);o.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(o);
}
function box(G,F,g,s0,s1,y0,y1,d0,d1,m,metric=null){
 const geo=new THREE.BoxGeometry(s1-s0,y1-y0,d1-d0),a=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
 if(metric)for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?a.getZ(i):a.getX(i))/metric[0],(Math.abs(n.getY(i))>.5?a.getZ(i):a.getY(i))/metric[1]);
 const o=new THREE.Mesh(geo,m),[x,z]=F.at((s0+s1)/2,(d0+d1)/2);o.position.set(x,g+(y0+y1)/2,z);o.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(o);
}
function mesh(G,pts,uv,m){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));q.computeVertexNormals();G.add(new THREE.Mesh(q,m))}
function finish(G,name){const o=bake(G);o.name=name;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});LM.add(o);}
{
 const P=poly(469),g=base(P),E=frame(P[2],P[3],P),F=frame(P[1],P[2],P),G=new THREE.Group();
 // Глухой торец из светлой кладки, узкий вертикальный ряд окон у видимого правого края;
 // декоративные поля остаются условными абстрактными прямоугольниками, не копией рисунка.
 plane(G,E,g,0,E.L,.76,26.9,.042,paleBrick,[E.L/3,26.14/2.464]);
 for(let f=0;f<9;f++){const y=.73+f*2.9;plane(G,E,g,.42,1.16,y+.92,y+2.06,.075,glaze);}
 for(const y of[21.2,9.6]){const s=E.L/2;box(G,E,g,s-2.2,s+2.2,y,y+3.4,.06,.12,paleBrick,[3,2.464]);box(G,E,g,s-1.8,s+1.8,y+.4,y+3,.12,.18,whiteFrame);
  for(const [dx,dy,w,h] of[[-1.1,.83,.48,.72],[.72,.83,.48,.72],[-.38,1.33,.7,.42],[-1.07,2,.65,.43],[.45,2,.65,.43]])box(G,E,g,s+dx,s+dx+w,y+dy,y+dy+h,.181,.235,concrete);}
 // Только длинный фасад, который виден в снимке. Сохранены высота, контур и существующая этажность.
 plane(G,F,g,0,F.L,.76,26.9,.15,highWall,[F.L/6,1]);
 for(let s=0;s<F.L;s+=6)box(G,F,g,s+.07,Math.min(s+.37,F.L),.76,26.9,.15,.26,paleBrick,[3,2.464]);
 finish(G,'kassandra-tower-photo');
}
{
 // Пристройка с существующими центром, габаритами и ориентацией: камень, белая кладка, тёмные витрины.
 const u=[-.816,.578],n=[.578,.816],c=[237,534.4],L=17,W=8.4;
 const at=(s,d)=>[c[0]+u[0]*s+n[0]*d,c[1]+u[1]*s+n[1]*d];
 const P=[at(-L/2,-W/2),at(L/2,-W/2),at(L/2,W/2),at(-L/2,W/2)],g=base(P),G=new THREE.Group();
 const front=frame(P[3],P[2],P),side=frame(P[0],P[3],P);
 for(const F of[front,side]){
  plane(G,F,g,0,F.L,-.1,.88,.085,plinth,[F.L/1.5,1]);
  plane(G,F,g,0,F.L,.88,4.2,.095,paleBrick,[F.L/3,1.35]);
  const count=F===front?7:3,dx=F.L/count;
  for(let k=0;k<count;k++){const s=k*dx;box(G,F,g,s+.04,s+.38,.88,3.72,.10,.24,paleBrick,[3,2.464]);
   plane(G,F,g,s+.39,Math.min(s+dx-.10,F.L),1.0,3.42,.12,storefront,[1,1]);}
  box(G,F,g,0,F.L,3.72,3.91,.09,.42,paleBrick,[3,2.464]);box(G,F,g,0,F.L,3.91,4.15,.09,.32,whiteFrame);
 }
 // Историческое название, без логотипа, рекламы, контактов и утверждения актуальности.
 plane(G,front,g,2,front.L-2,4.17,5.10,.12,sign);
 plane(G,side,g,.45,side.L-.45,4.17,4.98,.12,sign);
 // One outdoor unit visible beneath the side cornice, position approximate.
 box(G,side,g,side.L-1.42,side.L-.76,2.76,3.25,.12,.39,whiteFrame);
 plane(G,side,g,side.L-1.40,side.L-.78,2.78,3.23,.402,ac);
 finish(G,'kassandra-annex-photo');
}
{
 // Улыбка. Существующий прямоугольный план 17.5×6.9 м. Дуговой торец и кровля
 // заменяют прежнюю вальму: форма восстанавливается из фактически видимого фронтона.
 const P=[U(-8.75,-3.45),U(8.75,-3.45),U(8.75,3.45),U(-8.75,3.45)],g=base(P),G=new THREE.Group();
 const F={n:[.525,.851],at:(d,e)=>U(-8.75-e,d)},S={n:[-.851,.525],at:(s,e)=>U(s,3.45+e)},R={n:[.851,-.525],at:(s,e)=>U(s,-3.45-e)},B={n:[-.525,-.851],at:(d,e)=>U(8.75+e,d)};
 const eave=6.0,rise=1.28,rearRise=.95,split=3.3,arch=d=>eave+rise*Math.max(0,1-(d/3.45)**2);
 for(const [edge,a,b] of[[F,-3.45,3.45],[B,-3.45,3.45],[S,-8.75,8.75],[R,-8.75,8.75]]){
  plane(G,edge,g,a,b,-.25,.48,0,darkTile,[(b-a)/1.4,1]);
  plane(G,edge,g,a,b,.48,eave,0,plaster,[(b-a)/3,1.8]);
  if(edge===B)plane(G,edge,g,a,b,eave,eave+rearRise,0,plaster,[(b-a)/3,.32]);
  if(edge===S||edge===R)plane(G,edge,g,split,b,eave,eave+rearRise,0,plaster,[(b-split)/3,.32]);
 }
 const v=(s,d,y)=>{const [x,z]=U(s,d);return[x,g+y,z]};
 for(const s of[-8.75,8.75]){
  const dh=s>0?rearRise:0,verts=[],uv=[];
  for(let i=0;i<20;i++){const a=-3.45+6.9*i/20,b=-3.45+6.9*(i+1)/20;
   for(const [d,y]of[[a,eave],[b,eave],[b,arch(b)],[a,eave],[b,arch(b)],[a,arch(a)]]){verts.push(v(s,d,y+dh));uv.push([d/3,y/3]);}}
  // opposite winding on the front/back ends
  if(s<0){for(let i=0;i<verts.length;i+=3){[verts[i+1],verts[i+2]]=[verts[i+2],verts[i+1]];[uv[i+1],uv[i+2]]=[uv[i+2],uv[i+1]]}}
  mesh(G,verts,uv,plaster);
 }
 // Blue profiled arched roof in two contiguous volumes; the rear glazed bay is taller
 // on the source image. Fill the step between roofs, not a floating glazed façade.
 for(const [s0,s1,dh] of[[-8.91,split,0],[split,8.91,rearRise]])for(let i=0;i<24;i++){
  const a=-3.57+7.14*i/24,b=-3.57+7.14*(i+1)/24,verts=[],uv=[];
  for(const[s,d]of[[s0,a],[s1,a],[s1,b],[s0,a],[s1,b],[s0,b]]){verts.push(v(s,d,arch(d)+dh+.05));uv.push([(s+8.91)/1.05,(d+3.57)/3.1]);}mesh(G,verts,uv,blueCorr);
  const edge=s0<0?s0:s1;
  const pts=[v(edge,a,arch(a)+dh-.10),v(edge,b,arch(b)+dh-.10),v(edge,b,arch(b)+dh+.055),v(edge,a,arch(a)+dh+.055)];
  mesh(G,[pts[0],pts[1],pts[2],pts[0],pts[2],pts[3]],[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]],whiteFrame);
  if(dh){const q=[v(split,a,arch(a)),v(split,b,arch(b)),v(split,b,arch(b)+dh),v(split,a,arch(a)+dh)];mesh(G,[q[0],q[2],q[1],q[0],q[3],q[2]],[[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]],blue);}
 }
 // Round blue windows and red smile, curved rather than seven disconnected blocks.
 const points=(d,y,r,i,N=40)=>{const a=i*2*Math.PI/N,[x,z]=F.at(d+r*Math.cos(a),.055);return[x,g+y+r*Math.sin(a),z]};
 for(const d of[-1.43,1.43]){
  const vs=[],uv=[];const [x,z]=F.at(d,.058),mid=[x,g+5.25,z];
  for(let i=0;i<40;i++){vs.push(mid,points(d,5.25,.43,i),points(d,5.25,.43,i+1));uv.push([.5,.5],[.5+.5*Math.cos(i*Math.PI/20),.5+.5*Math.sin(i*Math.PI/20)],[.5+.5*Math.cos((i+1)*Math.PI/20),.5+.5*Math.sin((i+1)*Math.PI/20)]);}mesh(G,vs,uv,glaze);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.43,.045,6,40),blue);ring.position.set(x,g+5.25,z);ring.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(ring);
 }
 const arc=[],arcuv=[];for(let i=0;i<32;i++){
  const a=Math.PI*.10+Math.PI*.80*i/32,b=Math.PI*.10+Math.PI*.80*(i+1)/32;
  for(const[t,r]of[[a,1.73],[b,1.73],[b,1.56],[a,1.73],[b,1.56],[a,1.56]]){const [x,z]=F.at(r*Math.cos(t),.085);arc.push([x,g+4.25-r*Math.sin(t),z]);arcuv.push([0,0]);}
 }mesh(G,arc,arcuv,red);
 // Door, light sloped drip canopy, rectangular window and blue base at left.
 plane(G,F,g,.86,2.30,.62,2.75,.045,whiteFrame);plane(G,F,g,-1.72,-.66,1.09,2.77,.045,whiteFrame);
 plane(G,F,g,-1.63,-.75,1.19,2.67,.065,glaze);
 box(G,F,g,.80,2.46,.03,.61,.02,.82,blue);
 box(G,F,g,1.16,2.54,2.79,2.92,.02,.52,concrete);
 box(G,F,g,.91,1.01,1.51,1.56,.048,.105,blue);
 // Left-hand side glazing from the frame; later tenant signs are not asserted.
 for(const s of[-7.1,-4.8]){plane(G,S,g,s-.5,s+.5,3.52,5.0,.04,glaze);plane(G,S,g,s-.55,s+.55,.70,2.82,.045,glaze);}
 plane(G,S,g,-7.28,-5.52,.56,2.80,.065,glaze);
 // Roof-height glazed blue bay visible towards the back in the historical photo.
 for(let k=0;k<4;k++){const s=3.3+k*1.24;plane(G,S,g,s,s+1.14,3.18,6.84,.075,glaze);box(G,S,g,s-.055,s+.055,3.12,6.91,.04,.12,blue);}
 box(G,S,g,3.25,8.40,3.00,3.18,0,.14,whiteFrame);
 for(let k=0;k<3;k++){const s=4.0+k*1.35;plane(G,S,g,s,s+1.22,.46,2.96,.07,glaze);}
 // Visible side awning opposite entrance; approximate extent and curved profile, no inferred hidden doors.
 for(let i=0;i<16;i++){const a=i/16,b=(i+1)/16,point=(s,t)=>{const [x,z]=R.at(s,1.3*t);return[x,g+4.4+.72*Math.cos(t*Math.PI/2),z]};
  const q=[point(-8.35,a),point(-3.65,a),point(-3.65,b),point(-8.35,b)];mesh(G,[q[0],q[1],q[2],q[0],q[2],q[3]],[[0,a],[4,a],[4,b],[0,a],[4,b],[0,b]],blueCorr);}
 finish(G,'ulybka-photo-architecture');
}
{
 // Соседняя пятиэтажка фоном 4731943: ближайший к Улыбке угол DB467.
 // Уверенность по расположению/ориентации, не GPS; видимая длинная стена и торец; общий рисунок повторён на скрытом продолжении.
 const P=poly(467),g=base(P),F=frame(P[3],P[0],P),E=frame(P[2],P[3],P),G=new THREE.Group();
 plane(G,F,g,0,F.L,.76,15.3,.042,gravelPanel,[F.L/12,1]);
 plane(G,E,g,0,E.L,.76,15.3,.042,gravelPanel,[E.L/12,1]);
 // Видимый ближний остеклённый балкон у угла; дальние позиции не угадываем.
 for(let f=1;f<5;f++){const y=.76+f*2.9;box(G,F,g,2.0,4.4,y-.06,y+.12,0,1.08,concrete);box(G,F,g,2.1,4.3,y+.12,y+.94,0,1.03,panelScreens[f%2?0:1]);plane(G,F,g,2.1,4.3,y+.94,y+2.48,1.05,panelGlass[f%4]);box(G,F,g,2.04,4.36,y+2.48,y+2.57,0,1.08,concrete);}
 finish(G,'ulybka-neighbor-photo-467');
}
