// «Кристалл», ул. Ленина, 92 (DB 448, OSM 265231686).
// Архивные CC BY 3.0 фото 09.09.2010; подтверждение общей формы и цвета в 03.2023.
// Вся геометрия самостоятельная; не фотограмметрия. См. docs/sources/kristall.md.
import {THREE} from '../core/loader.js';
import {ll,inPoly} from '../core/geo.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom} from '../core/draping.js';
import {LM,M} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

export function kristall({P}) {
 const plaza=ll(44.7660372,39.8684294),g=new THREE.Group();
 const edges=P.map((a,i)=>{
  const b=P[(i+1)%P.length],u=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...u);
  u[0]/=L;u[1]/=L;let n=[-u[1],u[0]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(inPoly(m[0]+n[0]*.12,m[1]+n[1]*.12,P))n=n.map(v=>-v);
  return {a,b,L,u,n,m};
 });
 // Главный фасад: большая грань, обращённая к стеле и площади.
 const front=edges.filter(e=>e.L>24).sort((a,b)=>Math.hypot(a.m[0]-plaza[0],a.m[1]-plaza[1])-Math.hypot(b.m[0]-plaza[0],b.m[1]-plaza[1]))[0];
 if(!front)throw Error('Кристалл: отсутствует длинный фасад DB 448');
 const u=[front.n[1],-front.n[0]],inward=front.n.map(v=>-v),a=front.u[0]*u[0]+front.u[1]*u[1]>0?front.a:front.b;
 const project=(p,v)=>(p[0]-a[0])*v[0]+(p[1]-a[1])*v[1];
 const L=front.L,D=Math.max(...P.map(p=>project(p,inward))),ry=Math.atan2(front.n[0],front.n[1]);
 const base=Math.min(...P.map(p=>H(...p)))-.1,ground=Math.max(...P.map(p=>H(...p)));
 const eave=ground+8.7,ridge=ground+12.65,peak=ground+15.8,band=ground+4.3; // высота по фронтальному кадру 3548067 (2013), оценка
 const W=(x,d)=>[a[0]+u[0]*x+inward[0]*d,a[1]+u[1]*x+inward[1]*d],v=(x,d,y)=>{const w=W(x,d);return[w[0],y,w[1]]};
 // Непрерывное отражение на всём фасаде; рисуем собственную карту, не берём пиксели фото.
 // Общий силуэт отражённых крыш/деревьев — приблизительный визуальный признак 2013.
 const rand=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const reflection=canvasTex((c,w,h)=>{const r=rand(3548067),sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#3d78a9');sky.addColorStop(.38,'#286398');sky.addColorStop(.8,'#153965');sky.addColorStop(1,'#173551');c.fillStyle=sky;c.fillRect(0,0,w,h);
  // Мягкий небосвод и отражённые облака без узнаваемых объектов. Внизу — тёмный горизонт крыш.
  for(let i=0;i<40;i++){const x=r()*w,y=h*(.06+r()*.66),rx=w*(.025+r()*.06),ry=h*(.02+r()*.04);
   const gr=c.createRadialGradient(x,y,2,x,y,rx);gr.addColorStop(0,'rgba(196,218,231,.18)');gr.addColorStop(1,'rgba(196,218,231,0)');
   c.fillStyle=gr;c.save();c.translate(x,y);c.scale(1,ry/rx);c.translate(-x,-y);c.fillRect(x-rx,y-rx,2*rx,2*rx);c.restore()}
  c.fillStyle='rgba(8,24,45,.63)';c.beginPath();c.moveTo(0,h*.64);
  for(const [x,y] of [[.06,.66],[.11,.60],[.17,.68],[.25,.76],[.31,.74],[.39,.79],[.47,.69],[.54,.62],[.61,.57],[.66,.53],[.72,.48],[.77,.52],[.81,.59],[.88,.63],[.93,.56],[1,.62]])c.lineTo(x*w,y*h);
  c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();
  for(let i=0;i<80;i++){const x=r()*w,y=h*(.67+r()*.33);c.fillStyle=i%2?'rgba(186,211,230,.055)':'rgba(1,7,23,.10)';c.fillRect(x,y,2+r()*5,1+r()*22)}
 },1024,512,true,false);
 const lowerMap=canvasTex((c,w,h)=>{const r=rand(448),gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#365a74');gr.addColorStop(.35,'#213a51');gr.addColorStop(1,'#102536');c.fillStyle=gr;c.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){const x=r()*w;c.fillStyle='rgba(194,216,220,.07)';c.fillRect(x,0,2+r()*9,h)}
  c.fillStyle='rgba(175,206,206,.05)';c.beginPath();c.moveTo(w*.1,0);c.lineTo(w*.38,0);c.lineTo(w*.82,h);c.lineTo(w*.58,h);c.closePath();c.fill();
 },128,256,true,false);
 const siding=canvasTex((c,w,h)=>{const r=rand(481);c.fillStyle='#d1d1cc';c.fillRect(0,0,w,h);
  for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=(r()-.5)*9;c.fillStyle='rgb('+[211+v,211+v,206+v].map(Math.round).join(',')+')';c.fillRect(i*w/2+1,j*h/4+1,w/2-2,h/4-2)}
  c.strokeStyle='rgba(75,80,83,.25)';c.lineWidth=2;for(let j=0;j<4;j++){c.beginPath();c.moveTo(0,j*h/4);c.lineTo(w,j*h/4);c.stroke()}c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();
 },256,256);
 const trimMap=canvasTex((c,w,h)=>{const r=rand(728);c.fillStyle='#e5e4dd';c.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(132,127,111,.04)':'rgba(255,255,255,.08)';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}
  c.fillStyle='rgba(110,112,111,.12)';c.fillRect(0,0,1,h);c.fillStyle='rgba(255,255,255,.17)';c.fillRect(1,0,1,h);
 },256,256);
 const roofMap=canvasTex((c,w,h)=>{const r=rand(92);c.fillStyle='#285ca1';c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=16){const gr=c.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#204a82');gr.addColorStop(.35,'#3673b3');gr.addColorStop(.55,'#407aba');gr.addColorStop(1,'#2a5b9a');c.fillStyle=gr;c.fillRect(x,0,16,h)}
  for(let y=32;y<h;y+=64){c.fillStyle='rgba(8,26,58,.18)';c.fillRect(0,y,w,2)}
  for(let i=0;i<1500;i++){c.fillStyle='rgba(255,255,255,.025)';c.fillRect(r()*w,r()*h,1+r()*2,2)}
 },256,256);
 const side=M('#ffffff',{map:siding,roughness:.84,side:THREE.DoubleSide}),white=M('#ffffff',{map:trimMap,roughness:.65,side:THREE.DoubleSide}),
  roof=M('#ffffff',{map:roofMap,bumpMap:roofMap,bumpScale:.012,roughness:.68,metalness:.18,side:THREE.DoubleSide}),
  upperGlass=M('#ffffff',{map:reflection,roughness:.26,metalness:.15,side:THREE.DoubleSide}),
  glass=M('#ffffff',{map:lowerMap,roughness:.28,metalness:.16,side:THREE.DoubleSide}),frame=M('#dedfdb',{roughness:.64,metalness:.12}),
  gasket=M('#334653',{roughness:.63}),dark=M('#323d4c',{roughness:.45}),plinth=M('#4a4a45',{roughness:.87}),entry=M('#d3d5cc',{roughness:.78});
 const box=(w,h,d,mat,x,y,z,rotation=ry)=>{
  if(w<=0||h<=0||d<=0)return;
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat),p=W(x,z);m.position.set(p[0],y,p[1]);m.rotation.y=rotation;g.add(m);
 };
 const face=(pts,mat)=>{
  const indices=pts.length===3?[0,1,2]:[0,1,2,0,2,3];
  const p=indices.flatMap(i=>pts[i]),uv=indices.flatMap(i=>{const q=pts[i],x=project([q[0],q[2]],u),d=project([q[0],q[2]],inward);
   return mat===upperGlass?[x/L,(q[1]-band)/(peak-band)]:mat===roof?[x/1.8,d/2.2]:[x/2,q[1]/2]});
  g.add(new THREE.Mesh(geoFrom(p,uv),mat));
 };
 // Простая синяя двускатная кровля за декоративным арочным фронтоном.
 face([v(0,0,eave),v(L/2,0,ridge),v(L/2,D,ridge),v(0,D,eave)],roof);
 face([v(L/2,0,ridge),v(L,0,eave),v(L,D,eave),v(L/2,D,ridge)],roof);
 face([v(0,0,base),v(0,D,base),v(0,D,eave),v(0,0,eave)],side);
 face([v(L,0,base),v(L,D,base),v(L,D,eave),v(L,0,eave)],side);
 face([v(0,D,base),v(L,D,base),v(L,D,eave),v(0,D,eave)],side);
 face([v(0,D,eave),v(L,D,eave),v(L/2,D,ridge)],side);
 // Контур фронтона: два наклонных плеча, центральная полуовальная арка.
 // Арка не в воздухе: вся площадь до первого этажа заполнена витражами.
 const left=L*.375,right=L*.655,shoulder=ridge-.15; // по снимку 3548067 арка шире вправо
 const outline=[[0,eave],[left,shoulder]];
 for(let i=1;i<16;i++){const f=i/16,x=left+(right-left)*f,
  y=shoulder+(peak-shoulder)*Math.sqrt(Math.max(0,1-(2*f-1)**2));outline.push([x,y]);}
 outline.push([right,shoulder],[L,eave]);
 const at=x=>{const i=outline.findIndex(p=>p[0]>=x);if(i<=0)return outline[Math.max(i,0)][1];const [a,y]=outline[i-1],[b,z]=outline[i];return y+(z-y)*(x-a)/(b-a)};
 const breaks=[...new Set([...outline.map(p=>p[0]),...Array.from({length:31},(_,i)=>L*i/30)])].sort((a,b)=>a-b);
 for(let i=0;i<breaks.length-1;i++){
  const x=breaks[i],y=breaks[i+1];
  face([v(x,-.02,band),v(y,-.02,band),v(y,-.02,at(y)),v(x,-.02,at(x))],upperGlass);
 }
 // Белая полоса по фигурному контуру, со своим коротким задним ребром.
 const trimDepth=.23,trimWidth=1.08; // на фронтальном снимке 2013 белая окантовка широкая
 // внутренний край — со скосом на стыках, чтобы полоса шла без разрывов
 const norm=i=>{const [x,y]=outline[i],[xx,yy]=outline[i+1],len=Math.hypot(xx-x,yy-y);return[(yy-y)/len,-(xx-x)/len]};
 const inner=outline.map(([x,y],i)=>{const n=norm(Math.max(0,i-1)),m=norm(Math.min(outline.length-2,i)),k=trimWidth/Math.max(.6,1+n[0]*m[0]+n[1]*m[1]);
  return[x+(n[0]+m[0])*k,y+(n[1]+m[1])*k]});
 for(let i=0;i<outline.length-1;i++){
  const [x,y]=outline[i],[xx,yy]=outline[i+1],p=inner[i],q=inner[i+1];
  face([v(x,-.125,y),v(xx,-.125,yy),v(q[0],-.125,q[1]),v(p[0],-.125,p[1])],white);
  face([v(x,-.125,y),v(xx,-.125,yy),v(xx,trimDepth,yy),v(x,trimDepth,y)],white);
 }
 // Около 30 тонких вертикальных модулей видны в кадре 2013; тёмные прокладки под алюминиевыми стойками.
 for(let i=0;i<=30;i++){const x=L*i/30,h=at(x)-band,w=(i===13||i===19)?.1:.057;
  box(w+.023,h,.035,gasket,x,band+h/2,-.05);box(w,h,.075,frame,x,band+h/2,-.083)}
 // Импост каждого уровня единым мешем по видимому диапазону — не десятки копланарных коротких сегментов.
 for(let height=band+.95;height<peak-.08;height+=1.07){
  let l=0,r=L;if(height>eave){const q=[];for(let i=0;i<outline.length-1;i++){const [x,y]=outline[i],[xx,yy]=outline[i+1];if((y-height)*(yy-height)<=0&&y!==yy)q.push(x+(xx-x)*(height-y)/(yy-y))}
   if(q.length<2)continue;l=q[0];r=q.at(-1)}
  box(r-l,.080,.035,gasket,(r+l)/2,height,-.05);box(r-l,.052,.075,frame,(r+l)/2,height,-.083);
 }
 box(L,.56,.14,white,L/2,band-.18,-.08);
 // Нижний вход и витрины: без копирования логотипов арендаторов/реклам.
 box(L,.34,.12,plinth,L/2,base+.17,-.04);
 const count=12,bay=L/count;
 for(let i=0;i<count;i++){const x=(i+.5)*bay;box(bay-.11,band-base-.54,.12,frame,x,(band+base)/2,-.005);
  box(bay-.27,band-base-.77,.125,i>=5&&i<=6?dark:glass,x,(band+base)/2,-.025);
  box(.055,band-base-.77,.14,frame,x,(band+base)/2,-.055);
  if(i>=5&&i<=6){box(.06,.38,.12,entry,x-.13,ground+1.13,-.08);box(.07,.38,.12,entry,x+.13,ground+1.13,-.08)}
 }
 const sign=canvasTex((c,w,h)=>{c.fillStyle='#eae6d5';c.fillRect(0,0,w,h);c.font='bold 45px sans-serif';c.fillStyle='#705123';c.textAlign='center';c.textBaseline='middle';c.fillText('КРИСТАЛЛ',w/2,h/2)},512,96,false,false);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(L*.45,.72),M('#ffffff',{map:sign,side:THREE.DoubleSide,roughness:.8}));
 sg.position.set(...(()=>{const p=W(L/2,-.16);return[p[0],band-.15,p[1]]})());sg.rotation.y=ry;g.add(sg);
 // Боковые стены и тыл не выдумываем как точный фасад; только нейтральные проёмы.
 const sideRy=ry+Math.PI/2;
 for(const x of [0,L])for(let i=0;i<5;i++){
  const d=(i+.5)*D/5;box(1.3,1.8,.10,dark,x+(x===0?-.045:.045),ground+2.1,d,sideRy);
  box(1.4,1.2,.10,dark,x+(x===0?-.045:.045),ground+6,d,sideRy);
 }
 g.name='kristall-92';
 const baked=bake(g);baked.name=g.name;LM.add(baked);return baked;
}
