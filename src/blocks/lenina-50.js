// Ленина, 50 и соседи №52, №48
import {THREE,TSL} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene,texture,uv} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asfGrain} from '../roads/asphalt.js';
import {roadLines} from '../roads/roads.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {LM,M,nightHooks} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

 
{let l50s=5050;const l50R=()=>(l50s=(l50s*16807)%2147483647)/2147483647;
 const F_='"Golos Text",Arial,sans-serif';
 // рамка фасада: x — вправо вдоль фасада (глядя на него), y — высота от земли, z — наружу
 const l50Frame=(a,b,depth)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  const w=(s,d)=>[mx+ux*s+nx*d,mz+uz*s+nz*d];const C=[w(-L/2,0),w(L/2,0),w(L/2,-depth),w(-L/2,-depth)];const ys=C.map(p=>H(p[0],p[1]));
  const gy=H(...w(0,1)),low=Math.min(...ys)-gy-.4;const g=new THREE.Group();g.position.set(mx,gy,mz);g.rotation.y=Math.atan2(nx,nz);
  const add=(geo,m,x=0,y=0,z=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.order='YXZ';o.rotation.set(0,ry,rz);g.add(o);return o};
  const box=(W,h,d,m,x,y,z,ry=0,rz=0)=>add(new THREE.BoxGeometry(W,h,d),m,x,y,z,ry,rz);
  const pl=(W,h,m,x,y,z,ry=0)=>add(new THREE.PlaneGeometry(W,h),m,x,y,z,ry);
  const rod=(a,b,r,m)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),o=add(new THREE.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())};
  const done=()=>{const b=bake(g);b.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});LM.add(b);foot.push(C)};
  return{L,w,gy,low,g,add,box,pl,rod,done}};
 // материал с рисунком; для свечения — вторая текстура (lit) или та же картинка
 // свечение через emissiveNode: обычный emissiveMap в этой сцене не подхватывается (проверено)
 const l50U=new Map(),l50Glow=k=>{let u=l50U.get(k);if(!u){u=TSL.uniform(0);l50U.set(k,u);nightHooks.push(n=>{u.value=n*k*.33/* nt2 */})}return u};
 const l50Mat=(W,h,draw,k=0,o={},lit)=>{const p=Object.assign({color:'#c4c4c4',map:canvasTex(draw,W,h,true,false),roughness:.6,metalness:.05},o);if(!k)return new THREE.MeshStandardMaterial(p);const m=new THREE.MeshStandardNodeMaterial(p);m.emissiveNode=texture(canvasTex(lit||draw,W,h,true,false),uv()).rgb.mul(l50Glow(k));return m};
 const l50Txt=(g,t,x,y,px,col,maxW,wt=800)=>{g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font=`${wt} ${px}px ${F_}`;g.fillText(t,x,y,maxW)};
 // окно с частым белым переплётом
 const winC=new Map();const l50Win=(cols,rows,warm=.35,k=.5,on=true)=>{const key=cols+','+rows+','+warm+','+k+on;if(winC.has(key))return winC.get(key);const W=cols*48,h=rows*48;
  const draw=night=>g=>{if(night){g.fillStyle='#000';g.fillRect(0,0,W,h)}else{const gr=g.createLinearGradient(0,0,W,h);gr.addColorStop(0,'#8fa6bb');gr.addColorStop(.5,'#3d4a58');gr.addColorStop(1,'#5d6c7b');g.fillStyle=gr;g.fillRect(0,0,W,h);g.fillStyle=`rgba(214,206,190,${warm})`;g.fillRect(0,0,W,h)}
   if(night&&on){g.fillStyle='#ffb45e';g.fillRect(0,0,W,h)}g.fillStyle=night?'#000':'#f4f5f3';for(let i=0;i<=cols;i++)g.fillRect(i*(W-7)/cols,0,7,h);for(let j=0;j<=rows;j++)g.fillRect(0,j*(h-7)/rows,W,7)};
  const m=l50Mat(W,h,draw(false),k,{roughness:.8,metalness:0},draw(true));winC.set(key,m);return m};
 const white=M('#dcdedc',{roughness:.6}),steel=M('#8c9298',{metalness:.7,roughness:.35}),black=M('#22252a',{roughness:.6});
 const granite=l50Mat(256,64,(g,w,h)=>{g.fillStyle='#8d8e90';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){const v=80+l50R()*120|0;g.fillStyle=`rgb(${v},${v},${v+3})`;g.fillRect(l50R()*w,l50R()*h,2,2)}g.fillStyle='rgba(40,40,45,.35)';for(let x=0;x<w;x+=36)g.fillRect(x,0,2,h)},0,{roughness:.45,metalness:.15});

 /* ---------- Ленина, 50 ---------- */
 {const F=l50Frame([226,413.35],[236.85,429],26.6),{box,pl,add,rod}=F,W=F.L,D=26.6,HW=10.25,PH=.8;
  const X=u=>(u-.5)*W;
  // стены: белые со светло-голубыми полосами
  const wallDraw=(len,front,night)=>(g,cw,ch)=>{const sx=cw/len,sy=ch/HW,r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x*sx,ch-(y+h)*sy,w*sx,h*sy)};
   if(night)r('#000',0,0,len,HW);else{r('#e2e6ea',0,0,len,HW);r('#aecbe4',0,0,len,4.0);for(const[y,h]of[[4.45,.22],[5.55,.55],[7.05,.2],[8.85,.55],[9.95,.14]])r('#afcde6',0,y,len,h);
    if(front)for(const u of[.008,.188,.318,.425,.548,.668,.79,.975])r('#b3cfe7',u*len,4.2,.36,HW-4.2)}
   if(!front){const n=Math.floor(len/3.2);for(let i=0;i<n;i++){const x=(len-n*3.2)/2+i*3.2+.85;for(const[y,h]of[[1.4,1.9],[4.75,2.1],[8.3,1.4]]){if(night){if(l50R()<.3)r('#ffd08a',x,y,1.5,h)}else{r('#f6f7f5',x-.09,y-.09,1.68,h+.18);r('#4a5868',x,y,1.5,h);r('#f6f7f5',x+.72,y,.07,h);r('#f6f7f5',x,y+h*.62,1.5,.07)}}}}};
  const sideM=len=>l50Mat(1024,512,wallDraw(len,false,false),.4,{roughness:.85},wallDraw(len,false,true));
  pl(W,HW,l50Mat(1024,560,wallDraw(W,true,false),0,{roughness:.85}),0,HW/2,0);
  const sm=sideM(D);pl(D,HW,sm,-W/2,HW/2,-D/2,-Math.PI/2);pl(D,HW,sm,W/2,HW/2,-D/2,Math.PI/2);pl(W,HW,sideM(W),0,HW/2,-D,Math.PI);
  box(W,-F.low,D,granite,0,F.low/2,-D/2);
  // гранитный цоколь
  for(const[x,w]of[[-(W/2+2.6)/2,W/2-2.6],[(W/2+2.6)/2,W/2-2.6]])pl(w+.04,.85,granite,x,.425,.07),box(w+.04,.07,.12,granite,x,.87,.04);
  box(.12,.85,D,granite,-W/2,.425,-D/2);box(.12,.85,D,granite,W/2,.425,-D/2);
  // окна
  const win=(u0,u1,y0,y1,cols,rows,warm,k)=>{const x=X((u0+u1)/2),w=(u1-u0)*W,y=(y0+y1)/2,h=y1-y0;pl(w,h,l50Win(cols,rows,warm,k,y0<4||l50R()<.3),x,y,.045);for(const s of[-1,1])box(.09,h+.18,.12,white,x+s*(w/2+.045),y,.04);box(w+.18,.09,.12,white,x,y1+.045,.04);box(w+.26,.08,.2,white,x,y0-.04,.08)};
  [[.026,.174,4,4,.12],[.184,.328,4,4,.12],[.661,.782,3,4,.75],[.825,.952,4,4,.75]].forEach(([a,b,c,r,wm])=>win(a,b,1.15,3.55,c,r,wm,.9));
  win(.34,.385,1.15,3.55,1,4,.15,.7);win(.60,.632,1.15,3.55,1,4,.15,.7);
  [[.051,.105],[.112,.166],[.205,.29],[.44,.536],[.688,.775],[.808,.863],[.869,.924]].forEach(([a,b])=>win(a,b,4.75,7.0,(b-a)>.07?3:2,4,.45,.4));
  [[.062,.108],[.115,.161],[.208,.285],[.435,.53],[.679,.757],[.801,.848],[.857,.903]].forEach(([a,b])=>win(a,b,8.4,9.75,(b-a)>.06?3:2,2,.35,.4));
  // верх фронтона: серые металлические панели
  const panel=(()=>{const t=canvasTex((g,w,h)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=184+l50R()*16|0;g.fillStyle=`rgb(${v},${v+4},${v+10})`;g.fillRect(i*w/4,j*h/4,w/4,h/4)}g.fillStyle='#8d949c';for(let i=0;i<4;i++){g.fillRect(i*w/4,0,2,h);g.fillRect(0,i*h/4,w,2)}},256,256);t.repeat.set(1/3.8,1/3);t.offset.set(.5,-10.2/3);return M('#b9bcc0',{map:t,metalness:.45,roughness:.38,side:THREE.DoubleSide})})();
  const shape=P=>{const s=new THREE.Shape();P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
  const gab=[[-W/2,HW],[W/2,HW],[W/2,12],[9,13.15],[0,15.1],[-9,13.15],[-W/2,12]];
  add(new THREE.ShapeGeometry(shape(gab)),panel,0,0,.02);add(new THREE.ShapeGeometry(shape(gab)),panel,0,0,-D);
  // ломаная крыша: белый свес, синяя кромка, синяя кровля
  const OUT=[[-10.75,10.2],[-9.3,13.5],[0,15.55],[9.3,13.5],[10.75,10.2]],INN=[[-10.3,10.05],[-9,13.1],[0,15.07],[9,13.1],[10.3,10.05]];
  const soffit=M('#eef0f0',{roughness:.55,side:THREE.DoubleSide}),blueR=M('#2456b4',{roughness:.45,metalness:.35,side:THREE.DoubleSide});
  const z0=.95,z1=-D-.7;add(new THREE.ExtrudeGeometry(shape([...OUT,...INN.slice().reverse()]),{depth:z0-z1,bevelEnabled:false}),soffit,0,0,z1);
  for(let i=0;i<4;i++){const a=OUT[i],b=OUT[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
   box(len+.06,.07,z0-z1+.1,blueR,x,y+.04,(z0+z1)/2,0,ang);box(len+.08,.13,.06,blueR,x,y+.01,z0+.04,0,ang);
   for(let s=.4;s<len;s+=.55)box(.03,.05,z0-z1,blueR,a[0]+Math.cos(ang)*s,a[1]+Math.sin(ang)*s+.09,(z0+z1)/2,0,ang)}
  // вывески (телефонов нет)
  const sign=(u,y,w,h,draw,k=.55,z=.12)=>{const px=Math.round(Math.min(150,512/w)),cw=Math.round(w*px),ch=Math.round(h*px);box(w+.06,h+.06,.07,steel,X(u),y,z-.05);pl(w,h,l50Mat(cw,ch,g=>draw(g,cw,ch),k),X(u),y,z)};
  const fill=(g,c,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
  sign(.475,13.28,8.2,1.3,(g,w,h)=>{fill(g,'#d4232b',w,h);l50Txt(g,'ОФИСЫ',w*.27,h*.54,h*.82,'#fff',w*.5);l50Txt(g,'ПРОДАЖА',w*.76,h*.3,h*.4,'#fff',w*.43);l50Txt(g,'АРЕНДА',w*.76,h*.72,h*.4,'#fff',w*.43)});
  sign(.475,11.55,8.5,1.8,(g,w,h)=>{fill(g,'#20408f',w,h);l50Txt(g,'ФЕДЕРАЛЬНАЯ СЛУЖБА ГОСУДАРСТВЕННОЙ РЕГИСТРАЦИИ, КАДАСТРА И КАРТОГРАФИИ',w/2,h*.13,h*.1,'#fff',w*.95,600);g.fillStyle='#fff';g.fillRect(w*.04,h*.29,w*.13,h*.42);l50Txt(g,'№',w*.105,h*.51,h*.38,'#c4262e');l50Txt(g,'ФЕДЕРАЛЬНОЕ БТИ',w*.58,h*.52,h*.34,'#fff',w*.78);l50Txt(g,'ФИЛИАЛ ФГУП «РОСТЕХИНВЕНТАРИЗАЦИЯ – ФЕДЕРАЛЬНОЕ БТИ»',w/2,h*.86,h*.1,'#fff',w*.95,600)},.45);
  sign(.15,7.78,.282*W,1.12,(g,w,h)=>{fill(g,'#1e78c8',w,h);g.fillStyle='#fff';g.fillRect(w*.03,h*.22,w*.2,h*.66);l50Txt(g,'№',w*.13,h*.56,h*.55,'#c4262e');l50Txt(g,'ФЕДЕРАЛЬНОЕ',w*.62,h*.4,h*.32,'#fff',w*.72);l50Txt(g,'БТИ',w*.62,h*.76,h*.32,'#fff')});
  sign(.485,7.78,.31*W,1.12,(g,w,h)=>{fill(g,'#f4f6f8',w,h);g.fillStyle='#24508f';g.beginPath();g.arc(h*.55,h*.5,h*.38,0,7);g.fill();l50Txt(g,'БТ',h*.55,h*.53,h*.36,'#fff');l50Txt(g,'БЕЛТЕЛЕКОМ',w*.58,h*.42,h*.5,'#28364a',w*.75,700);l50Txt(g,'Communications Company',w*.58,h*.8,h*.17,'#3a78b0',w*.7,500)});
  sign(.836,7.72,.226*W,.9,(g,w,h)=>{fill(g,'#d6342f',w,h);l50Txt(g,'АРЕНДА 2-й ЭТАЖ',w/2,h*.3,h*.36,'#fff',w*.94);l50Txt(g,'ПРОДАЖА',w/2,h*.74,h*.36,'#fff',w*.94)},.4);
  for(const u of[.76,.83,.9,.955]){rod([X(u),8.2,.1],[X(u)+.18,8.95,.55],.025,black);box(.14,.1,.18,black,X(u)+.18,8.95,.58)}
  sign(.359,5.9,.132*W,2.25,(g,w,h)=>{fill(g,'#f39318',w,h);g.strokeStyle='rgba(255,230,120,.6)';g.lineWidth=h*.03;for(const r of[.2,.3,.4]){g.beginPath();g.arc(w*.78,h*.32,h*r,0,7);g.stroke()}l50Txt(g,'www.evrikaPR.ru',w/2,h*.07,h*.07,'#fff',w*.9,600);g.strokeStyle='#fff';g.lineWidth=h*.018;g.beginPath();g.arc(w*.3,h*.27,h*.08,0,7);g.stroke();l50Txt(g,'Эврика',w/2,h*.55,h*.24,'#fff',w*.88);l50Txt(g,'РЕКЛАМНАЯ СТУДИЯ',w/2,h*.77,h*.07,'#fff',w*.8,600)},.45,.14);
  sign(.6175,5.9,.132*W,2.25,(g,w,h)=>{fill(g,'#eeeae6',w,h);g.strokeStyle='#b9222a';g.lineWidth=5;g.setLineDash([12,9]);g.strokeRect(4,4,w-8,h-8);g.setLineDash([]);l50Txt(g,'ИНДУСТРИЯ',w/2,h*.1,h*.12,'#161616',w*.9);l50Txt(g,'КРАСОТЫ',w/2,h*.23,h*.12,'#161616',w*.85);g.fillStyle='#c3202c';g.beginPath();g.arc(w*.48,h*.55,h*.2,0,7);g.fill();g.fillStyle='#181416';g.beginPath();g.ellipse(w*.6,h*.55,w*.2,h*.19,-.4,0,7);g.fill();g.fillStyle='#f0d3c2';g.beginPath();g.ellipse(w*.53,h*.58,w*.1,h*.13,.35,0,7);g.fill();g.fillStyle='#181416';g.beginPath();g.moveTo(w*.3,h*.95);g.quadraticCurveTo(w*.5,h*.62,w*.82,h*.92);g.fill()},.4,.14);
  sign(.156,4.17,.275*W,.98,(g,w,h)=>{fill(g,'#4a211b',w,h);l50Txt(g,'S·coffee',w*.6,h*.4,h*.64,'#fff',w*.7);l50Txt(g,'к о ф е й н я',w*.62,h*.83,h*.23,'#f0e2d2',w*.6,600)},.6);
  {const cup=l50Mat(128,128,g=>{g.fillStyle='#f2ece2';g.beginPath();g.arc(64,64,63,0,7);g.fill();g.fillStyle='#5a2e1c';g.beginPath();g.arc(64,64,50,0,7);g.fill();g.fillStyle='#c99a68';g.beginPath();g.arc(64,64,40,0,7);g.fill();g.fillStyle='#f6ead8';g.beginPath();g.moveTo(64,92);g.bezierCurveTo(20,62,44,28,64,50);g.bezierCurveTo(84,28,108,62,64,92);g.fill()},.6,{alphaTest:.5,transparent:false});add(new THREE.CircleGeometry(.66,28),cup,X(.04),4.22,.24);add(new THREE.CylinderGeometry(.68,.68,.1,28),white,X(.04),4.22,.16).rotation.x=Math.PI/2}
  sign(.862,4.17,.255*W,.98,(g,w,h)=>{fill(g,'#d2222a',w,h);l50Txt(g,'ДИЗАЙН-СТУДИЯ',w/2,h*.2,h*.22,'#fff',w*.7,600);l50Txt(g,'Дом ШтоР',w/2,h*.66,h*.6,'#ffd83a',w*.92)},.6);
  [[.656,'ЖАЛЮЗИ'],[.806,'КАРНИЗЫ'],[.973,'ШТОРЫ']].forEach(([u,t],i)=>sign(u,i===2?1.9:2.3,.62,i===2?2.5:2.65,(g,w,h)=>{fill(g,'#d2222a',w,h);[...t].forEach((c,j)=>l50Txt(g,c,w/2,h*(j+.55)/(t.length+.1),Math.min(w*.8,h/t.length*.95),'#ffe23c'))},.5,.15));
  sign(.962,3.38,.62,.5,(g,w,h)=>{fill(g,'#fff',w,h);g.strokeStyle='#1c3f8c';g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);l50Txt(g,'ул. Ленина',w/2,h*.3,h*.24,'#1c3f8c',w*.86);l50Txt(g,'50',w/2,h*.68,h*.46,'#1c3f8c')},.3,.2);
  // вход: двери, объявления
  const dk=l50Win(1,1,.1,.5);pl(3.9,2.75,white,X(.495),PH+1.38,.02);
  for(const s of[-.42,.42]){box(.8,2.3,.08,white,X(.495)+s,PH+1.16,.08);pl(.6,1.95,dk,X(.495)+s,PH+1.25,.125);box(.04,.5,.06,steel,X(.495)+s*.18,PH+1.1,.16)}
  pl(.62,2.1,dk,X(.425),PH+1.3,.05);pl(.7,.9,dk,X(.565),PH+1.75,.05);
  const note=cols=>l50Mat(96,192,g=>{g.fillStyle='#e8e4da';g.fillRect(0,0,96,192);let y=4;cols.forEach(c=>{g.fillStyle=c;g.fillRect(5,y,86,188/cols.length-5);g.fillStyle='rgba(255,255,255,.75)';for(let k=10;k<188/cols.length-12;k+=8)g.fillRect(12,y+k,50+l50R()*24,3);y+=188/cols.length})},.2);
  pl(.55,1.7,note(['#1d4f9c','#f0b62a','#c8342c','#3b8fd0']),X(.429),PH+1.15,.09);pl(.8,1.25,note(['#2b3f86','#2b3f86']),X(.555),PH+1.05,.09);pl(.45,1.3,note(['#d9d23c','#7ab648','#e8e4da']),X(.585),PH+1.3,.09);
  sign(.492,PH+2.6,1.4,.42,(g,w,h)=>{fill(g,'#8e2230',w,h);l50Txt(g,'1С · ПРОГРАММЫ',w/2,h/2,h*.5,'#ffd86a',w*.9)},.3,.14);
  // козырёк «Банк Кубань Кредит»
  const CA=4.35,CB=2.7,CY0=3.72,CH=.98,cx=X(.502),N=40;
  {const fas=l50Mat(1536,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2b3492');gr.addColorStop(1,'#1a216a');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#dfe4f4';g.fillRect(0,0,w,6);g.fillRect(0,h-6,w,6);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(w*.2,h*.25,h*.5,h*.5);l50Txt(g,'Б',w*.2+h*.25,h*.52,h*.36,'#fff');g.font=`700 ${h*.56}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('БАНК КУБАНЬ КРЕДИТ',w*.54,h*.53,w*.6)},.7);
   const p=[],uv=[];const pt=(i,y)=>{const t=Math.PI*(1-i/N);return[cx+Math.cos(t)*CA,y,.05+Math.sin(t)*CB]};
   for(let i=0;i<N;i++)for(const[j,y,v]of[[i,CY0,0],[i+1,CY0,0],[i+1,CY0+CH,1],[i,CY0,0],[i+1,CY0+CH,1],[i,CY0+CH,1]]){p.push(...pt(j,y));uv.push(j/N,v)}
   add(geoFrom(p,uv),fas);
   const s=new THREE.Shape();s.moveTo(-CA,0);s.absellipse(0,0,CA,CB,Math.PI,Math.PI*2,false);s.closePath();
   for(const y of[CY0+.08,CY0+CH-.04]){const ge=new THREE.ShapeGeometry(s,32);ge.rotateX(-Math.PI/2);add(ge,soffit,cx,y,.05)}
   for(const k of[-1,1]){const x=cx+k*2.2,z=.05+CB*Math.sqrt(1-(2.2/CA)**2)-.3;add(new THREE.CylinderGeometry(.07,.07,CY0-PH+.1,10),steel,x,(CY0+PH)/2,z);box(.22,.36,.2,black,x,PH+.75,z+.12)}}
  // крыльцо серой плитки, ступени с трёх сторон, зелёная дорожка, перила
  const stone=M('#9b9c9d',{roughness:.7}),edge=M('#77797b',{roughness:.7}),green=M('#2f6b3d',{roughness:1}),px=X(.497),PW=4.6,PD=1.7,TR=.32,NS=5,rise=PH/NS;
  for(let i=0;i<NS;i++){const y=PH-i*rise,w=PW+2*TR*i,d=PD+TR*i;box(w,y-F.low,d,stone,px,(y+F.low)/2,d/2);box(w+.02,.025,.05,edge,px,y-.008,d-.02);box(1.3,.012,i?TR:.6,green,px,y+.008,d-(i?TR:.6)/2);box(1.3,rise,.012,green,px,y-rise/2,d+.006)}
  for(const k of[-1,1]){const x=px+k*2.15,za=PD-.15,zb=PD+TR*(NS-1)+.1;for(const[z,y]of[[.35,PH],[za,PH],[zb,.05]])rod([x,y,z],[x,y+.95,z],.028,steel);for(const h of[.55,.95]){rod([x,PH+h,.35],[x,PH+h,za],.03,steel);rod([x,PH+h,za],[x,.05+h,zb],.03,steel)}}
  F.done()}

  
 {const a=[210.2,393.1],b0=[219.5,407.5],l0=Math.hypot(b0[0]-a[0],b0[1]-a[1]),F=l50Frame(a,[b0[0]+(b0[0]-a[0])/l0*3,b0[1]+(b0[1]-a[1])/l0*3],22),{box,pl,add,rod}=F,W=F.L,D=22,HW=6.7;
  const wall=M('#e2cd9c',{roughness:.9}),trim=M('#efe1bd',{roughness:.85}),brown=M('#6d2a2e',{roughness:.7}),roof=M('#8c2a30',{roughness:.45,metalness:.3,side:THREE.DoubleSide});
  box(W,HW-F.low,D,wall,0,(HW+F.low)/2,-D/2);box(W+.1,.7,D+.1,M('#9a8c72',{roughness:.95}),0,.35,-D/2);box(W+.16,.2,D+.16,trim,0,3.5,-D/2);box(W+.9,.26,D+.9,brown,0,HW+.1,-D/2);
  const win=l50Win(3,3,.55,.35,false),win2=l50Win(3,3,.55,.35),ac=M('#e6e6e2',{roughness:.5});
  const row=(len,at,ry)=>{const n=Math.floor(len/3.1);for(let i=0;i<n;i++){const s=(i+.5)*len/n-len/2;for(const y of[1.95,4.95]){const[x,z]=at(s,.065),[x2,z2]=at(s,.02);box(1.62,1.72,.06,white,x2,y,z2,ry);pl(1.46,1.56,l50R()<.25?win2:win,x,y,z,ry)}if(i%2){const[x,z]=at(s+1.25,.18);box(.8,.55,.3,ac,x,4.3,z,ry)}}};
  row(W,(s,o)=>[s,o],0);row(D,(s,o)=>[W/2+o,-D/2-s],Math.PI/2);row(D,(s,o)=>[-W/2-o,-D/2+s],-Math.PI/2);
  // вальмовая крыша
  {const o=.55,y=HW+.2,rh=2.6,A=[-W/2-o,y,o],B=[W/2+o,y,o],C=[W/2+o,y,-D-o],E=[-W/2-o,y,-D-o],R1=[0,y+rh,-W/2],R2=[0,y+rh,-D+W/2],p=[];for(const t of[[A,B,R1],[B,C,R2],[B,R2,R1],[C,E,R2],[E,A,R1],[E,R1,R2]])t.forEach(v=>p.push(...v));add(geoFrom(p,new Array(p.length/3*2).fill(0)),roof)}
  rod([W/2+.12,.2,.12],[W/2+.12,HW,.12],.06,brown);F.done()}

 /* ---------- Зелёный забор из профлиста и белые решётчатые ворота между №52 и №50 ---------- */
 {const a=[221.2,410.1],b=[225.95,413.55],G=l50Frame(a,b,.1),{box,rod}=G,L=G.L;
  const prof=(()=>{const t=canvasTex((g,w,h)=>{g.fillStyle='#1f7a45';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x,0,7,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+18,0,7,h)}},256,64);t.repeat.set(2,1);return M('#ffffff',{map:t,metalness:.3,roughness:.55})})();
  const s0=-L/2,s1=s0+L*.45;box(s1-s0,2.2,.06,prof,(s0+s1)/2,1.15,0);box(s1-s0,.06,.1,prof,(s0+s1)/2,2.28,0);
  for(let x=s1+.08;x<=L/2-.04;x+=.17)box(.035,2.0,.035,white,x,1.1,0);for(const y of[.2,1.1,2.0])box(L/2-s1,.06,.05,white,(s1+L/2)/2,y,0);
  for(const x of[s0,s1,(s1+L/2)/2,L/2])box(.1,2.35,.1,white,x,1.17,0);G.done()}

 /* ---------- Ленина, 48: низкий дом из светлого кирпича с ломаной крышей, торцом к улице ---------- */
 {const F=l50Frame([241.9,446.75],[250.2,459.95],16.8),{box,pl,add}=F,W=F.L,D=16.8,HW=3.7;
  const br=(()=>{const t=canvasTex((g,w,h)=>{g.fillStyle='#b9b3a8';g.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const v=205+l50R()*30|0;g.fillStyle=`rgb(${v},${v-3},${v-10})`;g.fillRect(i*w/8+(j%2)*w/16+1,j*h/16+1,w/8-2,h/16-2)}},256,256);t.repeat.set(.5,.833);return M('#ffffff',{map:t,roughness:.9,side:THREE.DoubleSide})})();
  const roof=M('#8e969a',{roughness:.5,metalness:.35,side:THREE.DoubleSide});
  const sh=P=>{const s=new THREE.Shape();P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
  const prof=[[-W/2,F.low],[W/2,F.low],[W/2,HW],[W/2-2.2,HW+2.7],[0,HW+3.9],[-W/2+2.2,HW+2.7],[-W/2,HW]];
  {const ge=new THREE.ExtrudeGeometry(sh(prof),{depth:D,bevelEnabled:false});add(ge,br,0,0,-D)}
  const R=[[-W/2-.4,HW-.25],[-W/2+2.1,HW+2.82],[0,HW+4.02],[W/2-2.1,HW+2.82],[W/2+.4,HW-.25]];
  for(let i=0;i<4;i++){const a=R[i],b=R[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);box(len+.08,.12,D+.8,roof,(a[0]+b[0])/2,(a[1]+b[1])/2+.05,-D/2,0,ang)}
  const win=l50Win(2,3,.4,.3,false);const w=(x,y,ww,h,z=.06)=>{box(ww+.16,h+.16,.06,white,x,y,z-.03);pl(ww,h,win,x,y,z+.01)};
  [-4.6,-1.6,4.6].forEach(x=>w(x,1.8,1.3,1.5));box(1.2,2.3,.1,M('#6b4630',{roughness:.6}),1.7,1.15,.04);[-1.9,1.9].forEach(x=>w(x,HW+1.4,1.2,1.3));F.done()}

 /* ---------- площадка: бежевая плитка, красная дорожка к крыльцу, до тротуара ул. Ленина; проезд справа ---------- */
 {const F=l50Frame([226,413.35],[236.85,429],.1),R=roadLines.filter(r=>r.n==='улица Ленина');
  const axis=(x,z)=>{let m=1e9,hw=0;for(const r of R)for(let i=0;i<r.P.length-1;i++){const a=r.P[i],b=r.P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);if(d<m){m=d;hw=r.w/2}}return m-hw-4.45};// внешний край тротуара
  const front=s=>{let d=1;while(d<40&&axis(...F.w(s,d))>0)d+=.1;return d};
  const tile=(a,b,mortar)=>canvasTex((g,w,h)=>{g.fillStyle=mortar;g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){g.fillStyle=l50R()<.5?a:b;g.fillRect(i*w/4+(j%2)*w/8+1.5,j*h/8+1.5,w/4-3,h/8-3)}},256,256);
  const lay=(s0,s1,d0,d1fn,off,mat,uvS,step=1.5)=>{const b=mkB(),n=Math.max(1,Math.ceil((s1-s0)/step));for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,c=s0+(s1-s0)*(i+1)/n;drapedPoly([F.w(a,d0),F.w(c,d0),F.w(c,d1fn(c)),F.w(a,d1fn(a))],off,1.5,uvS,b,Math.atan2(.821,.571))}
   const me=new THREE.Mesh(geoFrom(b.p,b.u),mat);me.receiveShadow=true;scene.add(me)};
  const tm=(t,po)=>new THREE.MeshStandardMaterial({map:t,roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-po,polygonOffsetUnits:-po*2});
  const px=(.497-.5)*F.L;
  lay(-15.4,14.2,0,front,.13,tm(tile('#c9b294','#bfa688','#8f8270'),2),1.2);
  lay(px-2.3,px+2.3,0,front,.145,tm(tile('#a95a49','#9b4f42','#7b6a60'),3),1.2);
  lay(-15.4,px-2.3,11,()=>11.5,.145,tm(tile('#a95a49','#9b4f42','#7b6a60'),3),1.2,3);lay(px+2.3,14.2,11,()=>11.5,.145,tm(tile('#a95a49','#9b4f42','#7b6a60'),3),1.2,3);
  lay(14.2,21,-18,s=>front(s)+.1,.1,roadMat('#77756f',asfGrain,1,.93,.8),3);
  foot.push([F.w(-15.4,0),F.w(14.2,0),F.w(14.2,front(14.2)),F.w(-15.4,front(-15.4))],[F.w(14.2,-18),F.w(21,-18),F.w(21,front(21)),F.w(14.2,front(14.2))])}
}
