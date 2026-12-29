// Суд (Красная, 63), B|Braun (Интернациональная, 161А), дом с ателье (36А) и пятиэтажки у Щорса по фото 29.12.2026
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {grassTex,tileTex} from '../core/surfaces.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {LM,M} from '../landmarks/common.js';

/* Фасад задаётся отрезком a→b: смотрим на него снаружи, a слева. s — метры вдоль стены, d — вынос от неё. */
{const frame=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]];
  return{L,u,n,ry:Math.atan2(-u[1],u[0]),at:(s,d=0)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d]}};
 const mesh=(geo,mat,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;LM.add(m);return m};
 const bufGeo=(p,uv)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g};
 // стены по ломаной, текстура растянута на всю длину и высоту
 const strip=(P,y0,y1,mat)=>{const p=[],uv=[],len=P.slice(1).map((b,i)=>Math.hypot(b[0]-P[i][0],b[1]-P[i][1])),T=len.reduce((a,b)=>a+b,0);let s=0;
  len.forEach((l,i)=>{const a=P[i],b=P[i+1],u0=s/T,u1=(s+=l)/T;p.push(a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y0,a[1],b[0],y1,b[1],a[0],y1,a[1]);uv.push(u0,0,u1,0,u1,1,u0,0,u1,1,u0,1)});
  return mesh(bufGeo(p,uv),mat)};
 const lid=(P,y,mat)=>{const tr=THREE.ShapeUtils.triangulateShape(P.map(q=>new THREE.Vector2(...q)),[]),p=[],uv=[];
  for(const[i,j,k]of tr){let a=P[i],b=P[j],c=P[k];if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)[b,c]=[c,b];for(const q of[a,b,c]){p.push(q[0],y,q[1]);uv.push(q[0]/4,q[1]/4)}}
  return mesh(bufGeo(p,uv),mat)};
 const box=(F,s,d,y,w,h,t,mat,cast=true)=>{const[x,z]=F.at(s,d),m=mesh(new THREE.BoxGeometry(w,h,t),mat,cast);m.position.set(x,y,z);m.rotation.y=F.ry;return m};
 const pane=(F,s,d,y,w,h,mat)=>{const[x,z]=F.at(s,d),m=mesh(new THREE.PlaneGeometry(w,h),mat,false);m.position.set(x,y,z);m.rotation.y=F.ry;return m};
 const ground=P=>Math.max(...P.map(p=>H(...p)));
 /* холст фасада: координаты в метрах, y — высота от земли */
 const paint=(L,h,draw,extra={})=>{const k=Math.min(40,1024/L);return M(extra.tint||'#c2c2c2',Object.assign({roughness:.8,map:canvasTex((g,W,Hh)=>{
   const R=(s0,s1,y0,y1,c)=>{g.fillStyle=c;g.fillRect(s0*k,(h-y1)*k,(s1-s0)*k,(y1-y0)*k)};
   const T=(t,s,y,size,c,weight=800,max=L)=>{g.fillStyle=c;g.font=weight+' '+size*k+'px "Golos Text",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,s*k,(h-y)*k,max*k)};
   // окно: рама, стекло, переплёты
   const win=(s0,s1,y0,y1,nx=2,ny=1,glass='#8496a3',fr='#f1f2ef')=>{R(s0-.07,s1+.07,y0-.07,y1+.07,fr);R(s0,s1,y0,y1,glass);R(s0,s1,y0+(y1-y0)*.55,y1,'rgba(255,255,255,.16)');
    for(let i=1;i<nx;i++){const s=s0+(s1-s0)*i/nx;R(s-.035,s+.035,y0,y1,fr)}for(let j=1;j<ny;j++){const y=y0+(y1-y0)*j/ny;R(s0,s1,y-.035,y+.035,fr)}};
   const tiles=(c,line,w,t)=>{R(0,L,0,h,c);for(let s=w;s<L;s+=w)R(s,s+.025,0,h,line);for(let y=t;y<h;y+=t)R(0,L,y,y+.025,line)};
   draw({R,T,win,tiles,g,k})},Math.round(L*k),Math.round(h*k),true,false)},extra))};
 const flat=(P,off,color,tex,uvS)=>{const b=mkB();drapedPoly(P,off,3,uvS,b);const m=new THREE.Mesh(geoFrom(b.p,b.u),roadMat(color,tex,1,1,.4));m.receiveShadow=true;scene.add(m)};
 const rect=(F,s0,s1,d0,d1)=>[F.at(s0,d0),F.at(s0,d1),F.at(s1,d1),F.at(s1,d0)];
 const flora=(F,k,s,d,h)=>{const[x,z]=F.at(s,d);(globalThis.floraSpots??=[]).push([k,x,z,h])};
 const steel=M('#a9aeb2',{roughness:.5,metalness:.5}),white=M('#e9e9e4',{roughness:.6}),grey=M('#9ea2a5',{roughness:.7}),dark=M('#3a3d42',{roughness:.6});

 /* ===== районный суд: два этажа, бежевая плитка, серые пилястры и козырёк ===== */
 {const P=[[-460.7,-448.2],[-424.1,-467.6],[-428.4,-475.5],[-464.8,-455.9]],F=frame(P[0],P[1]),L=F.L,g=ground(P),h=8.4;
  const facade=front=>(W)=>{const{R,win,tiles}=W,len=front?L:L;tiles('#cfc6b2','#aaa291',1.2,.6);
   const xs=front?[.105,.212,.312,.412,.506,.61,.70,.79,.875,.945]:[.12,.31,.5,.69,.88];
   for(const x of xs){const s=x*len;win(s-.95,s+.95,4.7,6.45);if(!front||x<.55||x>.85)win(s-.95,s+.95,1.05,2.8)}
   R(0,len,0,.7,'#3c3e42');R(0,len,7.35,h,'#9b9ea1');for(let s=1.6;s<len;s+=1.6)R(s,s+.03,7.35,h,'#7d8084');
   if(front){R(.62*len,.855*len,.2,3.8,'#4b4f54');win(.665*len,.72*len,.25,2.9,2,1,'#c9a75c');win(.762*len,.825*len,.25,2.9,4,1,'#3f4c55');R(.733*len,.75*len,1.9,2.5,'#a8262b')}};
  strip([P[0],P[1]],g-.3,g+h,paint(L,h+.3,facade(true)));
  const side=paint(8.6,h+.3,({R,win,tiles})=>{tiles('#cfc6b2','#aaa291',1.2,.6);for(const s of[2.4,6.2])for(const y of[1.05,4.7])win(s-.8,s+.8,y,y+1.75);R(0,8.6,0,.7,'#3c3e42');R(0,8.6,7.35,h,'#9b9ea1')});
  strip([P[1],P[2]],g-.3,g+h,side);strip([P[3],P[0]],g-.3,g+h,side);strip([P[2],P[3]],g-.3,g+h,paint(L,h+.3,facade(false)));
  lid(P,g+h,grey);
  // низкая металлическая кровля за парапетом
  {const q=[F.at(.6,-.7),F.at(L-.6,-.7),F.at(L-.6,-8),F.at(.6,-8)],r=[F.at(3.5,-4.35),F.at(L-3.5,-4.35)],y=g+h,t=y+2.3,v=(p,yy)=>[p[0],yy,p[1]],p=[],uv=[];
   for(const tri of[[v(q[0],y),v(q[1],y),v(r[1],t)],[v(q[0],y),v(r[1],t),v(r[0],t)],[v(q[2],y),v(q[3],y),v(r[0],t)],[v(q[2],y),v(r[0],t),v(r[1],t)],[v(q[1],y),v(q[2],y),v(r[1],t)],[v(q[3],y),v(q[0],y),v(r[0],t)]])for(const a of tri){p.push(...a);uv.push(0,0)}
   mesh(bufGeo(p,uv),M('#8e969d',{roughness:.45,metalness:.45,side:THREE.DoubleSide}))}
  for(const x of[.157,.362,.654,.837])box(F,x*L,.12,g+3.7,.75,7.4,.22,grey);
  box(F,L/2,.14,g+7.9,L+.3,.95,.28,grey);box(F,.715*L,.2,g+8.85,.285*L,1.1,.34,grey);
  // ограждение кровли и наружные блоки кондиционеров
  box(F,.29*L,-.25,g+9.1,.56*L,.05,.05,dark,false);for(let s=.5;s<.57*L;s+=1.6)box(F,s,-.25,g+8.75,.05,.75,.05,dark,false);
  for(const x of[.14,.25,.38,.48,.9])box(F,x*L,-.35,g+8.75,.85,.6,.35,white,false);
  for(const x of[.075,.245])box(F,x*L,.35,g+.75,1.1,.75,.35,white);
  // козырёк с названием, столбы, флаг
  box(F,.735*L,1.1,g+4.2,.27*L,.75,2.2,grey);
  pane(F,.735*L,2.22,g+4.2,.265*L,.62,paint(.265*L,.62,({R,T})=>{const w=.265*L;R(0,w,0,.62,'#85898d');T('БЕЛОРЕЧЕНСКИЙ РАЙОННЫЙ СУД',w/2,.31,.52,'#f4f4f0',800,w*.96)}));
  for(const x of[.625,.76,.845])box(F,x*L,2,g+1.9,.24,3.85,.24,grey);
  box(F,.745*L,.55,g+5.35,.07,2.2,.07,steel).rotateZ(-.3);
  ['#f4f4f2','#1c4aa0','#c5282f'].forEach((c,i)=>box(F,.745*L+.82,.6,g+6.3-i*.28,.95,.28,.03,M(c,{roughness:.7}),false));
  foot.push(P);
  flat(rect(F,0,.6*L,.1,13),.14,'#66754a',grassTex,5);flat(rect(F,.6*L,.9*L,.1,13),.16,'#8f8a86',tileTex,1);flat(rect(F,.9*L,L,.1,13),.14,'#66754a',grassTex,5);
  flat(rect(F,-1,L+1,13,15.5),.17,'#8f8a86',tileTex,1);
  for(const[x,d,hh]of[[.19,6,6.5],[.545,7,12],[.93,5,10],[.985,8,11],[1.03,4,9],[-.05,6,9]])flora(F,'spruce',x*L,d,hh)}

 /* ===== B|Braun: серая плитка, синие профлистовые щиты, два ряда окон ===== */
 {const P=[[-385,-22.4],[-395.3,-38.5],[-405.8,-31.7],[-395.5,-15.7]],F=frame(P[0],P[1]),L=F.L,g=ground(P),h=8.7;
  const skin=(len,front)=>paint(len,h+.3,({R,T,win,tiles})=>{tiles('#c3c6c8','#999da1',.92,.62);
   const blue=(a,b)=>{R(a*len,b*len,6.6,h,'#24528f');for(let s=a*len+.16;s<b*len;s+=.16)R(s,s+.04,6.6,h,'#1d4477')};blue(0,.327);blue(.71,1);
   if(front){for(const[a,b]of[[.075,.335],[.397,.65],[.714,.955]])win(a*len,b*len,4.25,6.25,6,2,'#5c87b8');
    for(const[a,b,n]of[[.09,.345,5],[.405,.45,1],[.48,.58,3],[.61,.65,1],[.714,.955,5]])win(a*len,b*len,.8,2.75,n,2,'#47665f');
    T('B|BRAUN',.51*len,7.6,.85,'#00d68f',900,.26*len)}
   else for(let s=2.2;s<len-1.5;s+=3.6){win(s-1,s+1,4.25,6.25,3,2,'#5c87b8');win(s-1,s+1,.8,2.75,3,2,'#47665f')}},{tint:'#e6e6e6'});
  const E=[P[0],P[1],P[2],P[3],P[0]];for(let i=0;i<4;i++)strip([E[i],E[i+1]],g-.3,g+h,skin(Math.hypot(E[i+1][0]-E[i][0],E[i+1][1]-E[i][1]),i===0));
  lid(P,g+h,dark);box(F,.518*L,-.15,g+h+.2,.385*L,.45,.3,M('#c3c6c8'));
  foot.push(P);flat(rect(F,-.5,L+.5,.1,2.2),.16,'#b9b4a8',tileTex,1);flat(rect(F,-.5,L+.5,2.2,7),.14,'#66704a',grassTex,5)}

 /* ===== дом с «Ключами», ателье и «ПрофНогти»: гранёный остеклённый выступ ===== */
 {const A=[-357.3,-48.7],B=[-346.9,-35.5],F=frame(A,B),L=F.L,g=ground([A,B,[-340.7,-40.3],[-351.1,-53.5]]),h=7.4;
  const front=[F.at(0),F.at(.5*L),F.at(.59*L,1.3),F.at(.7*L,1.7),F.at(.8*L,1.1),F.at(L,1.1)],back=[[-340.7,-40.3],[-351.1,-53.5]];
  const len=front.slice(1).reduce((a,b,i)=>a+Math.hypot(b[0]-front[i][0],b[1]-front[i][1]),0);
  strip(front,g-.3,g+h,paint(len,h+.3,({R,T,win,tiles})=>{tiles('#c6c8ca','#a2a5a9',1.05,.72);const X=x=>x*len;
   for(const[a,b,n]of[[.045,.3,4],[.32,.5,3],[.515,.775,7],[.79,.985,4]])win(X(a),X(b),3.55,5.9,n,2,'#8fa4ad');
   win(X(.06),X(.2),1.75,2.55,3,1,'#e8c25a');win(X(.235),X(.3),.15,2.6,2,1,'#d9c58e');
   win(X(.335),X(.52),.15,2.85,4,1,'#5a1f33');win(X(.405),X(.455),.15,2.3,1,1,'#7d8f99');
   R(X(.54),X(.57),1.9,2.6,'#b5262c');win(X(.585),X(.745),.15,3,5,1,'#f0dc93');win(X(.64),X(.7),.15,2.35,2,1,'#c9d3cd');
   win(X(.805),X(.985),.15,2.8,4,1,'#6e3a30');for(let i=0;i<46;i++){const s=X(.79+.2*((i*37)%46)/46),y=2.6+.55*((i*17)%11)/11;R(s,s+.22,y,y+.2,i%3?'#a32328':'#2f5a35')}
   for(let i=0;i<14;i++)R(X(.6+i*.009),X(.6+i*.009)+.2,2.45+(i%2)*.1,2.7+(i%2)*.1,'#2f5a35');
   R(X(.215),X(.305),2.85,3.25,'#f4f4f2');T('КЛЮЧИ',X(.26),3.05,.34,'#17181a',800,len*.085);
   R(X(.585),X(.745),3.1,3.78,'#6d7378');T('Ателье',X(.42),3.15,.46,'#b02a63',700,len*.12);T('ПрофНогти',X(.66),3.3,.42,'#ffffff',800,len*.15);T('МАСТЕРСКАЯ КРАСОТЫ',X(.66),3.62,.16,'#1f8f7c',700,len*.13)}));
  const side=paint(8,h+.3,({R,win,tiles})=>{tiles('#c6c8ca','#a2a5a9',1.05,.72);win(1.2,3.2,3.6,5.8,2,2);win(4.6,6.6,3.6,5.8,2,2)});
  strip([front[5],back[0]],g-.3,g+h,side);strip([back[0],back[1]],g-.3,g+h,side);strip([back[1],front[0]],g-.3,g+h,side);
  lid([...front,...back],g+h,dark);
  // пояса по ломаной: над витринами и парапет
  for(let i=0;i<5;i++){const E=frame(front[i],front[i+1]);box(E,E.L/2,.08,g+6.75,E.L+.08,1.3,.14,M('#c9cbcd',{roughness:.55}));box(E,E.L/2,.1,g+3.3,E.L+.1,.14,.2,grey)}
  box(F,.505*L,.3,g+3.75,.8,.55,.32,white);
  foot.push([...front,...back]);flat(rect(F,-1,L+1,.1,6),.16,'#96705f',tileTex,1)}

 /* ===== жёлтая пятиэтажка на Щорса (стены — общие, здесь накладки) ===== */
 {const F=frame([-463.2,-204],[-402.5,-238.3]),L=F.L,g=ground([[-463.2,-204],[-402.5,-238.3]]);
  // магазины в первом этаже
  pane(F,.66*L,.09,g+1.55,.5*L,3.1,paint(.5*L,3.1,({R,T,win})=>{const w=.5*L;R(0,w,0,3.1,'#2b2a2e');for(let s=.5;s<w-2;s+=2.6)win(s,s+2.1,.3,2.15,3,1,'#6f8088','#d8d9d6');
   for(const[t,x]of[['Ура!',.1],['СУПЕР',.3],['5+',.5],['МАРКЕТ',.68],['5+',.88]])T(t,x*w,2.65,.62,'#e8352c',900,w*.17)}));
  box(F,.66*L,.55,g+3.25,.5*L,.16,1.1,dark);
  // колонка балконов: два синих, серо-белый, зелёный
  const glass=M('#56636d',{roughness:.3,metalness:.4});
  ['#2b4a94','#2b4a94','#b9bcbd','#2f6b52'].forEach((c,i)=>{const y=g+3.35+i*2.9;box(F,.21*L,.45,y+.55,3.1,1.1,.9,M(c,{roughness:.7}));box(F,.21*L,.42,y+1.85,3,1.5,.82,glass);
   for(let k=-2;k<=2;k++)box(F,.21*L+k*.74,.84,y+1.85,.08,1.5,.05,white,false);box(F,.21*L,.45,y+2.68,3.15,.14,.95,white,false)});
  // белый первый этаж торца, козырёк и двери
  const E=frame([-468.6,-213.6],[-463.2,-204]),ge=ground([[-468.6,-213.6],[-463.2,-204]]);
  box(E,E.L/2,.06,ge+1.5,E.L,3.1,.12,M('#e2e3e0',{roughness:.8}));box(E,E.L/2,.75,ge+3.15,E.L+.2,.18,1.5,dark);
  for(const s of[.35,.72])box(E,s*E.L,.14,ge+1.15,1.1,2.3,.08,dark,false)}

 /* ===== соседняя кремовая пятиэтажка: пятна осыпавшейся штукатурки ===== */
 {const blot=(F,s,y,w,h,seed)=>{const g0=H(...F.at(s));const sh=new THREE.Shape();for(let i=0;i<11;i++){const a=i/11*6.2832,r=.65+.35*Math.abs(Math.sin(seed*7.3+i*2.7));sh[i?'lineTo':'moveTo'](Math.cos(a)*w/2*r,Math.sin(a)*h/2*r)}
   const[x,z]=F.at(s,.07),m=mesh(new THREE.ShapeGeometry(sh),mud,false);m.position.set(x,g0+y,z);m.rotation.y=F.ry};
  const mud=M('#8d7a62',{roughness:1}),E=frame([-473,-234.2],[-464,-238.8]),S=frame([-508.2,-295.1],[-473,-234.2]);
  [[1.6,12.6,2.6,1.4],[2.2,9.8,1.6,2.2],[5,13.4,3,.9],[2.8,6.6,2.4,1.5],[1.4,4.4,1.5,1]].forEach(([s,y,w,h],i)=>blot(E,s,y,w,h,i+1));
  [[68,13.6,4,.8],[61,8.5,1.2,2],[46,14,5,.6],[30,11,1.3,1.6]].forEach(([s,y,w,h],i)=>blot(S,s,y,w,h,i+9))}

 /* ===== киоск между пятиэтажками, знаки и сосны у перекрёстка ===== */
 {const F=frame([-478,-226],[-475.4,-230.5]),g=H(-477,-228),P=[F.at(0),F.at(F.L),F.at(F.L,-3),F.at(0,-3)];
  const skin=paint(F.L,2.8,({R,T,win})=>{R(0,F.L,0,2.8,'#e6e4de');R(0,F.L,0,1,'#7c3b36');R(0,F.L,2.25,2.8,'#d9d9d4');win(.35,1.3,1,2.15);win(1.7,2.6,.1,2.15);T('ПРОДУКТЫ',F.L/2,2.52,.36,'#7c3b36',800,F.L*.9)});
  for(const[a,b]of[[0,1],[1,2],[2,3],[3,0]])strip([P[a],P[b]],g,g+2.8,skin);box(F,F.L/2,-1.5,g+2.9,F.L+.5,.2,3.5,grey);foot.push(P)}
 const sign=(w,h,draw)=>M('#ffffff',{map:canvasTex(draw,128,Math.round(128*h/w),true,false),roughness:.5,transparent:true,alphaTest:.5});
 const crossing=sign(.8,.8,(g,w,h)=>{g.fillStyle='#e6e51f';g.fillRect(0,0,w,h);g.fillStyle='#1d5cae';g.fillRect(11,11,w-22,h-22);g.fillStyle='#fff';g.beginPath();g.moveTo(w/2,20);g.lineTo(w-20,h-22);g.lineTo(20,h-22);g.fill();
   g.strokeStyle='#111';g.lineWidth=7;g.beginPath();g.moveTo(68,48);g.lineTo(62,78);g.lineTo(48,100);g.moveTo(62,78);g.lineTo(78,98);g.moveTo(52,66);g.lineTo(78,70);g.stroke();g.fillStyle='#111';g.beginPath();g.arc(70,42,6,0,7);g.fill()}),
  lanes=sign(.9,1.1,(g,w,h)=>{g.fillStyle='#1d5cae';g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=9;const tip=(x,y,dx,dy)=>{g.beginPath();g.moveTo(x+dx*18,y+dy*18);g.lineTo(x-dy*13,y+dx*13);g.lineTo(x+dy*13,y-dx*13);g.fill()};
   g.beginPath();g.moveTo(34,h-18);g.lineTo(34,36);g.moveTo(88,h-18);g.lineTo(88,36);g.moveTo(88,82);g.lineTo(104,68);g.stroke();tip(34,36,0,-1);tip(88,36,0,-1);tip(104,68,.75,-.66)}),
  kids=sign(.7,.7,(g,w,h)=>{g.fillStyle='#e6e51f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.strokeStyle='#c4252b';g.lineWidth=10;g.beginPath();g.moveTo(w/2,14);g.lineTo(w-12,h-18);g.lineTo(12,h-18);g.closePath();g.fill();g.stroke();g.fillStyle='#111';for(const[x,y,r]of[[52,58,8],[80,68,6]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillRect(x-r*.7,y+r,r*1.4,r*3)}}),
  limit=sign(.6,.6,(g,w,h)=>{g.fillStyle='#fff';g.strokeStyle='#c4252b';g.lineWidth=13;g.beginPath();g.arc(w/2,h/2,w/2-8,0,7);g.fill();g.stroke();g.fillStyle='#111';g.font='800 58px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('20',w/2,h/2+4)});
 // щиты смотрят на юго-запад: навстречу едущим по Щорса к перекрёстку
 const post=(x,z,list,top)=>{const F=frame([x,z],[x+.5,z+.866]),g=H(x,z);box(F,0,0,g+top/2,.1,top,.1,steel);for(const[m,w,h,y]of list)pane(F,0,.07,g+y,w,h,m)};
 post(-468,-166,[[lanes,.9,1.1,4.6],[crossing,.85,.85,3.35]],5.4);post(-461,-171,[[crossing,.75,.75,2.8]],3.2);post(-474,-163,[[kids,.7,.7,3.3],[limit,.6,.6,2.55]],3.7);
 for(const[x,z,h]of[[-462,-152,15],[-467,-147,13],[-459,-142,14]])(globalThis.floraSpots??=[]).push(['spruce',x,z,h])}
