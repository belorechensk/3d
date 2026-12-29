// Здания по снимку wm-3701215 (12.09.2013, osadvol, CC BY-SA 3.0): белый трёхэтажный корпус
// со скруглённым углом и красной кровлей у юго-восточного торца стеклянного крыла универмага,
// второй вертикальный знак «УНИВЕРМАГ» и газетный киоск. Размеры оценены по кадру; дворовые
// стороны условные. Геометрия и рисунки собственные, без текстур из фото.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {geoFrom} from '../../core/draping.js';
import {foot} from '../../buildings/common.js';
import {GM,LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';
import {plasterMap,tileMap,redTileMap,boxMetric,quadMetric,material,glass} from '../square-photo-materials.js';

{const g=new THREE.Group();
 // E — торец крыла, K — условная вершина скруглённого угла; дальше фасад уходит на восток-северо-восток
 const J=[-332.2,-437.9],E=[-300.9,-386.5],K=[-295.9,-378.3],v=[.946,-.326];
 const R2=[K[0]+v[0]*15,K[1]+v[1]*15],Q=[-276.6,-391.6],B=[-285.2,-396.4];
 const u=[.52,.854],r=2.5,t=r*Math.tan(.68);
 const A=[K[0]-u[0]*t,K[1]-u[1]*t],C=[K[0]+v[0]*t,K[1]+v[1]*t];
 const round=[];for(let i=0;i<=8;i++){const k=i/8,a=(1-k)*(1-k),b=2*k*(1-k),c=k*k;round.push([a*A[0]+b*K[0]+c*C[0],a*A[1]+b*K[1]+c*C[1]])}
 const front=[E,...round,R2],P=[...front,Q,B];
 const y0=Math.max(H(...J),H(...E))+.1,low=Math.min(...P.map(p=>H(...p)))-.4;

 const white=material('corner-white-plaster','#efefeb',plasterMap,[1.5,1.5],{side:THREE.DoubleSide}),brown=material('corner-brown-plinth','#75483e',plasterMap,[1.2,1.2],{side:THREE.DoubleSide}),frame=M('#f4f4f0',{roughness:.6}),
  red=material('corner-red-metal-tile','#fff',redTileMap,[1.0,1.12],{roughness:.55,metalness:.17,side:THREE.DoubleSide}),flatRed=M('#87453d',{roughness:.85,side:THREE.DoubleSide}),rib=M('#7f2925',{roughness:.55,metalness:.3}),step=material('corner-step-tile','#e4d8c6',tileMap,[1.6,1.6],{roughness:.92}),rail=M('#777b80',{metalness:.6,roughness:.4}),dark=M('#3b4048',{roughness:.5,metalness:.4});
 const tex=(w,h,draw,k=.18)=>{const t=canvasTex(draw,w,h,true,false),m=GM('#ffffff','#ffffff',k);m.map=m.emissiveMap=t;m.roughness=.35;return m};
 const panel=(M2,w,h)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),M2);
 // ломаная фасада: at(s,o) — точка на расстоянии s по фасаду от торца крыла, o — наружу
 const seg=[];let len=0;for(let i=0;i<front.length-1;i++){const a=front[i],b=front[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.01)continue;const d=[(b[0]-a[0])/L,(b[1]-a[1])/L];seg.push({a,d,n:[-d[1],d[0]],s:len,L});len+=L}
 const at=(s,o=0)=>{const q=seg.find(q=>s<=q.s+q.L)||seg.at(-1),k=s-q.s;return{x:q.a[0]+q.d[0]*k+q.n[0]*o,z:q.a[1]+q.d[1]*k+q.n[1]*o,ry:Math.atan2(q.n[0],q.n[1])}};
 const put=(m,s,y,o)=>{const p=at(s,o);m.position.set(p.x,y0+y,p.z);m.rotation.y=p.ry;g.add(m);return m};
 const box=(w,h,d,m,s,y,o)=>{const geo=new THREE.BoxGeometry(w,h,d);if(m.userData.metric)boxMetric(geo,...m.userData.metric);return put(new THREE.Mesh(geo,m),s,y,o)};
 const wall=(ring,a,b,m)=>{const p=[],uv=[];let s=0;for(let i=0;i<ring.length-1;i++){const c=ring[i],d=ring[i+1],L=Math.hypot(d[0]-c[0],d[1]-c[1]),su=m.userData.metric?.[0]??1,sv=m.userData.metric?.[1]??1,u0=s/su,u1=(s+L)/su,v=(b-a)/sv;p.push(c[0],a,c[1],d[0],a,d[1],d[0],b,d[1],c[0],a,c[1],d[0],b,d[1],c[0],b,c[1]);uv.push(u0,0,u1,0,u1,v,u0,0,u1,v,u0,v);s+=L}g.add(new THREE.Mesh(geoFrom(p,uv),m))};
 const ring=[...P,E];
 wall(ring,low,y0+1.85,brown);wall(ring,y0+1.85,y0+11.65,white);
 // красная кровля: крутой скат по периметру и плоский верх
 {const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;
  const out=P.map((p,i)=>{const d=Math.hypot(p[0]-cx,p[1]-cz);return[p[0]+(p[0]-cx)/d*.35,p[1]+(p[1]-cz)/d*.35]});
  const top=P.map(p=>[p[0]+(cx-p[0])*.14,p[1]+(cz-p[1])*.14]),p=[],uv=[];
  let s=0;P.forEach((_,i)=>{const j=(i+1)%P.length,a=out[i],b=out[j],c=top[j],d=top[i],aa=[a[0],y0+11.6,a[1]],bb=[b[0],y0+11.6,b[1]],cc=[c[0],y0+13,c[1]],dd=[d[0],y0+13,d[1]];p.push(...aa,...bb,...cc,...aa,...cc,...dd);const q=quadMetric(aa,bb,cc,dd,...red.userData.metric);uv.push(...q.map((v,k)=>k%2?v:v+s/red.userData.metric[0]));s+=Math.hypot(b[0]-a[0],b[1]-a[1])});
  g.add(new THREE.Mesh(geoFrom(p,uv),red));
  const fp=[],fu=[];THREE.ShapeUtils.triangulateShape(top.map(q=>new THREE.Vector2(...q)),[]).forEach(f=>f.forEach(i=>{fp.push(top[i][0],y0+13,top[i][1]);fu.push(top[i][0],top[i][1])}));
  g.add(new THREE.Mesh(geoFrom(fp,fu),flatRed));
  for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,L),rib);m.position.set((a[0]+b[0])/2,y0+11.63,(a[1]+b[1])/2);m.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);g.add(m)}}

 const s1=seg[0].L,s2=len-15+t; // конец левой стены и начало прямого правого фасада
 // ленточное остекление: секции повторяют изломы фасада
 const glassM=[0,1,2].map(i=>glass('corner',i));
 const ribbonWin=(a,b,y,h,mats)=>{const n=Math.max(1,Math.round((b-a)/.82)),w=(b-a)/n;for(let i=0;i<n;i++){const s=a+(i+.5)*w;box(w+.02,h,.06,mats?mats(i,s):glassM[i%3],s,y,.02);box(.07,h+.06,.1,frame,a+i*w,y,.05)}
  for(let i=0;i<n;i++){const s=a+(i+.5)*w;box(w+.03,.09,.12,frame,s,y-h/2,.05);box(w+.03,.09,.12,frame,s,y+h/2,.05);box(w,.05,.08,frame,s,y+h*.24,.05)}};
 const poster=k=>tex(64,128,(q,w,h)=>{q.fillStyle=['#2b8fa8','#d9e4e8','#1f6f8c','#c23b36','#e8eef0','#4aa06a'][k];q.fillRect(0,0,w,h);q.fillStyle=k%2?'#2b6f9a':'#f2f4f4';q.beginPath();q.arc(w*.55,h*.62,w*.36,0,7);q.fill();q.fillStyle='#22272e';for(const[x,y,r]of[[.55,.62,.09],[.3,.55,.05],[.8,.56,.05],[.42,.76,.05],[.72,.75,.05]]){q.beginPath();for(let i=0;i<5;i++)q.lineTo(w*x+Math.cos(i*1.2566+k)*w*r,h*y+Math.sin(i*1.2566+k)*w*r);q.fill()}q.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<5;i++)q.fillRect((i*29+k*11)%52,(i*41+k*17)%50,9,9)});
 const posters=[0,1,2,3,4,5].map(poster);
 ribbonWin(.4,len-2,9.7,1.7,i=>posters[(i*5+3)%6]);
 const ball=tex(64,128,(q,w,h)=>{q.fillStyle='#dfe3e4';q.fillRect(0,0,w,h);q.fillStyle='#343a42';q.beginPath();q.ellipse(w/2,h*.6,w*.45,h*.2,0,0,7);q.fill()});
 ribbonWin(.4,len-2,6.75,2,(i,s)=>s>s1-.4&&s<s2+.4?(i%2?ball:frame):glassM[i%3]);
 // карнизные пояса
 for(const q of seg)for(const y of[1.85,11.55])box(q.L+.04,.12,.14,y<2?brown:frame,q.s+q.L/2,y,.03);

 // вывески: надписи по кадру, отдельные прозрачные полотна
 const sign=(text,w,h,s,y,color,bg,o=.14)=>{const t=canvasTex((q,W,Hh)=>{q.clearRect(0,0,W,Hh);if(bg){q.fillStyle=bg;q.fillRect(0,0,W,Hh)}q.fillStyle=color;q.textAlign='center';q.textBaseline='middle';const L=text.split('|');q.font=`900 ${Hh/L.length*.82|0}px "Golos Text",Arial,sans-serif`;L.forEach((x,i)=>q.fillText(x,W/2,Hh*(i+.54)/L.length,W*.96))},Math.round(w*160),Math.round(h*160),true,false);
  put(panel(M('#ffffff',{map:t,transparent:true,alphaTest:.35,roughness:.55}),w,h),s,y,o)};
 const mid=(s1+s2)/2;
 sign('TREC',2.1,.75,mid,5.15,'#ffffff','#b8202a');
 sign('ФИЛЬМЫ ИГРЫ|МУЗЫКА СОФТ',4.4,1,s2+1.9,5.1,'#c3222c');
 sign('ФИЛЬМЫ ИГРЫ|МУЗЫКА СОФТ',3.4,.9,s1*.5,5.1,'#c3222c');
 sign('24ч',.9,.6,mid-.3,8.25,'#1f8a4c');
 sign('онлайн',1.5,.35,s1*.55,8.15,'#1f8a4c');
 sign('ПЕЛИКАН',2.4,.55,s1*.5,10.9,'#c3222c');
 sign('ПЕЛИКАН',3.2,.85,s2+1.5,9.8,'#c3222c','#eef2f2');
 sign('СПОРТИВНЫЕ|СОБЫТИЯ',2,.5,s2+2.1,9.15,'#f2e53a','#1f8a4c',.16);
 // эмблема-треугольник над углом
 {const t=canvasTex((q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='#1f8a5c';q.beginPath();q.moveTo(4,6);q.lineTo(w-4,6);q.lineTo(w/2,h-4);q.fill();q.fillStyle='#fff';q.beginPath();q.ellipse(w*.45,h*.42,w*.2,h*.17,-.5,0,7);q.fill();q.fillStyle='#c3222c';q.fillRect(w*.56,h*.22,w*.2,h*.09)},160,140,true,false);
  put(panel(M('#ffffff',{map:t,transparent:true,alphaTest:.4}),1.45,1.25),mid,11.2,.3)}

 // вход на углу: двустворчатая дверь, ступени и поручень
 const door=tex(128,192,(q,w,h)=>{q.fillStyle='#31404c';q.fillRect(0,0,w,h);q.fillStyle='#eef0ee';for(const x of[0,w/2-5,w-9])q.fillRect(x,0,9,h);q.fillRect(0,0,w,9);q.fillRect(0,h*.2,w,7);q.fillRect(0,h*.72,w,h*.28);q.fillStyle='#b8202a';q.fillRect(w*.56,h*.08,w*.36,h*.1)});
 box(1.7,2.45,.1,door,mid,3.05,.05);
 for(let i=0;i<5;i++)box(3.4,1.8-i*.36-low+y0,.34,step,mid,(1.8-i*.36+low-y0)/2,.2+i*.34);
 for(const k of[-1.6,1.6]){for(const[o,y]of[[.25,2.3],[1.6,1.1]])box(.06,1,.06,rail,mid+k,y,o);const p=at(mid+k,.93),m=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,1.76),rail);m.position.set(p.x,y0+2.2,p.z);m.rotation.order='YXZ';m.rotation.set(.73,p.ry,0);g.add(m)}
 // витрина справа от входа и два отдельных окна в красных рамах
 const shop=tex(256,128,(q,w,h)=>{q.fillStyle='#3a4650';q.fillRect(0,0,w,h);for(let i=0;i<8;i++){q.fillStyle=['#e8e4da','#5aa552','#d84b3c','#3f8ed0'][i%4];if(i%2)q.fillRect(i*32+6,h*.34,20,h*.4);q.fillStyle='#b8202a';q.fillRect(i*32+3,3,26,11);q.fillRect(i*32+3,h-14,26,11)}q.fillStyle='#f4f4f0';for(let i=0;i<=8;i++)q.fillRect(i*32-3,0,6,h);q.fillRect(0,h*.22,w,5)});
 box(4.4,2.1,.08,shop,s2+1.95,3.35,.03);
 const win=tex(96,128,(q,w,h)=>{q.fillStyle='#8a2f2c';q.fillRect(0,0,w,h);q.fillStyle='#55606a';q.fillRect(6,6,w-12,h-12);q.fillStyle='#eef0ee';q.fillRect(w/2-3,6,6,h-12);q.fillRect(6,h*.3,w-12,5)});
 for(const s of[s2+5.35,s2+7.15,s2+10.4]){box(1.2,1.9,.08,win,s,3.6,.03);box(1.3,.1,.18,frame,s,2.6,.07);box(.9,.45,.06,dark,s,.9,.03)}

 // второй знак «УНИВЕРМАГ» ромбами на стыке с крылом
 {const t=canvasTex((q,w,h)=>{q.textAlign='center';q.textBaseline='middle';q.font='800 62px "Golos Text",sans-serif';[...'УНИВЕРМАГ'].forEach((c,i)=>{const y=48+i*96;q.fillStyle='#b5505a';q.beginPath();q.moveTo(64,y-50);q.lineTo(124,y);q.lineTo(64,y+50);q.lineTo(4,y);q.fill();q.fillStyle='#ffd23f';q.fillText(c,64,y+4)})},128,864,true,false);
  const m=GM('#ffffff','#ffffff',.6);m.map=m.emissiveMap=t;m.transparent=true;m.alphaTest=.4;m.side=THREE.DoubleSide;put(panel(m,.85,5.4),.15,7.9,.75);box(.06,5.2,.5,dark,.15,7.9,.45)}

 // цветник вдоль правого фасада: бордюр и узкие листья
 {const soil=M('#56432f',{roughness:1}),leaf=M('#4d7436',{roughness:1,flatShading:true}),kerb=M('#c9c6bd',{roughness:.9});
  for(let i=0;i<9;i++){const s=s2+1+i*1.3,p=at(s,3.2),y=H(p.x,p.z)-y0;box(1.32,.14,1.8,soil,s,y+.07,3.2);box(1.32,.24,.14,kerb,s,y+.12,4.15);
   for(let k=0;k<14;k++){const q=at(s+((k*7)%13)*.09-.55,2.55+((k*5)%9)*.16),m=new THREE.Mesh(new THREE.ConeGeometry(.09,.55,4),leaf);m.position.set(q.x,H(q.x,q.z)+.36,q.z);m.rotation.set((k%3-1)*.25,k,(k%5-2)*.14);g.add(m)}}}

 // газетный киоск перед стыком: белый каркас, стеллажи журналов, синий фриз
 {const c=[-297.4,-374.7],ry=-.2,y=H(...c),k=new THREE.Group();k.position.set(c[0],y,c[1]);k.rotation.y=ry;g.add(k);k.scale.y=1.14;
  const b=(w,h,d,m,x,yy,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,yy,z);k.add(o)};
  const blue=M('#2455a8',{roughness:.45,metalness:.2});
  const rack=tex(192,192,(q,w,h)=>{q.fillStyle='#33404a';q.fillRect(0,0,w,h);for(let j=0;j<5;j++){for(let i=0;i<8;i++){q.fillStyle=['#d84b3c','#f0c23a','#3f8ed0','#5aa552','#e8e4da','#b566a8'][(i*5+j*3)%6];q.fillRect(6+i*23,10+j*36,18,27)}q.fillStyle='#d8dde2';q.fillRect(0,38+j*36,w,4)}q.fillStyle='#f4f4f0';for(const x of[0,w/2-3,w-6])q.fillRect(x,0,6,h)},.3);
  b(2.3,2.75,2,frame,0,1.37,0);b(2.05,2.2,.04,rack,0,1.6,1.02);b(.04,2.2,1.75,rack,-1.17,1.6,0);b(.04,2.2,1.75,rack,1.17,1.6,0);
  b(2.9,.45,2.6,blue,0,3.02,0);b(3,.08,2.7,frame,0,3.29,0);b(3,.08,2.7,frame,0,2.76,0);b(.3,2.75,.06,blue,1.02,1.37,1.03);
  foot.push([[-1.5,-1.35],[1.5,-1.35],[1.5,1.35],[-1.5,1.35]].map(([x,z])=>[c[0]+x*Math.cos(ry)+z*Math.sin(ry),c[1]-x*Math.sin(ry)+z*Math.cos(ry)]))}
 foot.push(P);
 const model=bake(g);model.name='univermag-pelikan';model.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent&&!o.material.alphaTest;o.receiveShadow=true}});
 LM.add(model)}
