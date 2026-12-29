// Здания по снимку Mapillary 469336637622458 (26.01.2021): вид с Первомайской на торговый ряд за Мира.
// Камера подгонки: GPS снимка, азимут 252° (в источнике 244,5°), наклон −0,4°, вертикальный угол 41°, высота 2,1 м.
// Фасады рисуются прямо в пикселях кадра: (sx, sy) → место вдоль фасада и высота. Подробно: docs/photo-fit/469336637622458.md
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {M,blockFoot,glowM} from '../../landmarks/common.js';
import {facadePanel,wallMat,brickMat,sheetMat,boxGeo,planeGeo,glassRect} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='photo-fit-469336637622458';scene.add(root);
 // ось Мира, как в mira-photo-7.js; off > 0 — к западу
 const AX=[[-79,-560],[-65,-529],[-51,-493]];
 const road=(z,off)=>{const[a,b]=z<AX[1][1]?[AX[0],AX[1]]:[AX[1],AX[2]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];
  return[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])-u[1]*off,z+u[0]*off]};
 const CAM=[-29.5,-553.7],HEAD=252*Math.PI/180,F=773;
 const hgt=(sy,d)=>2.1+(282-sy)*d/F; // высота точки кадра над землёй на удалении d

 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const mats={},C=c=>mats[c]??=(c==='#aaa69c'?brickMat('mira2021-gray-block',c):['#8b8983','#d9dad6','#e4e5e1','#d4d3cc'].includes(c)?wallMat('mira2021-wall-'+c.slice(1),c):c==='#77302c'?facadePanel('mira2021-red-cladding',c):M(c,{roughness:.8,side:THREE.DoubleSide}));
 const roofs={},roof=c=>roofs[c]??=sheetMat('mira2021-slope-'+c.slice(1),c);
 const bx=(g,w,h,d,c,x,y,z,ry=0)=>{const o=new THREE.Mesh(boxGeo(w,h,d,C(c)),C(c));o.position.set(x,y,z);o.rotation.y=ry;return add(g,o)};
 const txt=(c,t,x,y,px,col,mw,st=800)=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`${st} ${px}px "Golos Text",Arial,sans-serif`;c.fillText(t,x,y,mw)};
 const panel=(g,w,h,x,y,z,draw,o={},res=80)=>{const t=canvasTex(draw,Math.min(1024,Math.round(w*res)),Math.max(32,Math.round(h*res)),true,false);
  const m=M('#ffffff',Object.assign({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.65},o));m.userData.k=.25;glowM.push(m);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.receiveShadow=true;g.add(q);return q};

 // дом по линии фасада от a (левый край на снимке) до b; z группы — к камере
 const house=(a,b,D,h,wall)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=Math.min(H(...a),H(...b),H(x,z))+.18;
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=Math.atan2(a[1]-b[1],b[0]-a[0]);root.add(g);
  bx(g,L,h+.6,D,wall,0,(h-.6)/2,-D/2-.02);
  const ry=g.rotation.y;for(let s=-L/2+1.5;s<L/2;s+=3)blockFoot(x+Math.cos(ry)*s-Math.sin(ry)*D/2,z-Math.sin(ry)*s-Math.cos(ry)*D/2,Math.min(D/2,2.5),h+.5);
  return{g,L}};

 // фасад, нарисованный по кадру: sx0…sx1 — края на снимке, d — удаление
 const facade=({g,L},sx0,sx1,d,h,draw)=>panel(g,L,h,0,h/2,.012,(c,w,hh)=>{
  const X=sx=>(sx-sx0)/(sx1-sx0)*w,Y=sy=>(1-hgt(sy,d)/h)*hh;
  const R=(x0,y0,x1,y1,col)=>{c.fillStyle=col;c.fillRect(X(x0),Y(y0),X(x1)-X(x0),Y(y1)-Y(y0))};
  R.glass=(x0,y0,x1,y1,k)=>glassRect(c,X(x0),Y(y0),X(x1),Y(y1),k);
  const T=(t,x0,y0,x1,y1,col,st)=>txt(c,t,X((x0+x1)/2),Y((y0+y1)/2),(Y(y1)-Y(y0))*.82,col,X(x1)-X(x0),st);
  draw(c,R,T,X,Y)},{},110);
 // окно или стеклянная дверь в белой раме
 const glass=(c,R,x0,y0,x1,y1,n=2,frame='#e8e7e1')=>{R(x0,y0,x1,y1,frame);const s=(x1-x0)/n;for(let i=0;i<n;i++){R.glass(x0+i*s+1,y0+1.2,x0+(i+1)*s-1,y1-1.2,i)}};
 // скат кровли над фасадом: от карниза y0 у фасада вверх и назад
 const slope=({g,L},h0,h1,back,col,x0=-L/2,x1=L/2)=>{const w=x1-x0,q=new THREE.Mesh(planeGeo(w,Math.hypot(h1-h0,back),roof(col)),roof(col));
  q.position.set((x0+x1)/2,(h0+h1)/2,.25-back/2);q.rotation.x=-Math.atan2(back,h1-h0);add(g,q);bx(g,w,.1,.45,col,(x0+x1)/2,h0,.12);bx(g,w,.08,1.2,col,(x0+x1)/2,h1,.25-back-.6)};
 const loc=({L},sx,sx0,sx1)=>((sx-sx0)/(sx1-sx0)-.5)*L;
 const BLUE='#1f55ad',RED='#a5232a';

 /* ---------- «Мясная лавка»: красная часть повыше, белые рольставни ---------- */
 {const o=house(road(-512.8,15),road(-519.2,15),8,4.9,'#77302c'),d=55.5;
  facade(o,82,180,d,4.9,(c,R,T,X,Y)=>{R(82,230,180,320,'#77302c');R(82,242,180,260,RED);
   c.fillStyle='#eef0ea';c.beginPath();c.ellipse(X(92),Y(251),X(97)-X(92),Y(257)-Y(251),0,0,7);c.fill();T('✦',88,246,96,256,'#2f7a48');T('МЯСНАЯ ЛАВКА',101,245,157,257,'#f4ece6');
   R(100,268,136,312,'#d9d9d4');for(let y=270;y<312;y+=3)R(100,y,136,y+.8,'#b9b9b4');R(98,265,138,268,'#c9c9c4');R(141,268,156,277,BLUE);R(150,278,176,312,'#4a3230');R(83,268,96,278,'#cfd2d0');R(85,270,91,276,'#6a6f72')});
  bx(o.g,.9,.6,.35,'#cfd2d0',loc(o,90,82,180),hgt(273,d),.2)}

 /* ---------- «GIROS KING», «Мяс-Пром»: витрины и красный фриз, правый конец синий ---------- */
 {const o=house(road(-519.2,15),road(-531,14.5),8,3.9,'#d9dad6'),d=55.8;
  facade(o,180,347,d,3.9,(c,R,T)=>{R(180,240,347,320,'#dcddd8');R(180,256,312,273,RED);R(312,256,347,273,BLUE);
   T('♛',203,257,213,263,'#f4f0e8');T('GIROS KING',183,262,228,271,'#ffffff');T('Мяс-Пром',236,258,303,272,'#ffffff');
   for(const[x0,x1,n]of[[184,208,2],[212,236,2],[252,282,3],[284,303,2],[314,328,1],[330,345,2]])glass(c,R,x0,277,x1,309,n);
   glass(c,R,238,275,250,311,1);R(213,277,233,285,'#d8c98a');T('ТАБАК',214,277,232,285,'#4a3a1a');R(256,278,280,283,'#8c2a2a');R(286,285,298,297,'#b4282c');R(316,280,326,292,'#a02a34');R(180,310,347,320,'#77736c')});
  bx(o.g,o.L+.1,.14,8.3,'#7b7d80',0,3.96,-4)}

 /* ---------- торговый комплекс «Белореченский»: синяя кровля, тёмная арка, проход ---------- */
 {const o=house(road(-531,14.5),road(-541.1,14.2),9,3.7,'#e4e5e1'),d=56.3,sx0=347,sx1=500;
  facade(o,sx0,sx1,d,3.7,(c,R,T,X,Y)=>{R(347,230,500,320,'#e4e5e1');R(347,247,500,259,BLUE);
   R(352,261,395,278,'#d8d6cf');T('СЫТАЯ ЛАВКА',364,263,393,276,'#3a3632');c.strokeStyle='#6a625a';c.lineWidth=3;c.beginPath();c.moveTo(X(354),Y(263));c.lineTo(X(363),Y(270));c.lineTo(X(354),Y(276));c.stroke();
   glass(c,R,353,282,384,308,3);R(355,296,382,307,'#d8cfa0');R(388,282,400,310,'#1c2226');
   R(402,260,446,279,'#e9e8e2');R(403,265,412,276,'#d8d8d2');R(413,265,445,277,'#b3232a');T('ПРОДУКТЫ',415,266,443,276,'#ffffff');
   glass(c,R,404,280,445,310,3);R(408,285,417,300,'#a33a3a');R(432,288,441,305,'#b4282c');
   // проход на рынок: в глубине виден светлый дом
   R(446,262,477,310,'#2a2c2e');R(449,265,474,283,'#c9c3b4');R(456,268,461,277,'#3a4448');R(466,268,471,277,'#3a4448');R(449,283,474,289,'#8a3a30');R(449,297,474,308,'#55524c');
   for(const x of[452,459,468]){R(x,292,x+3,309,'#17191b');R(x+.5,289,x+2.5,292,'#3a2c24')}
   glass(c,R,480,280,498,310,2);R(347,310,500,320,'#77736c')});
  slope(o,3.7,4.95,2.6,BLUE);
  // арочный козырёк: тёмная полуокружность с белой надписью
  const x=loc(o,437,sx0,sx1),r=36*d/F,hh=hgt(230,d)-hgt(259,d),y=hgt(259,d);
  const v=add(o.g,new THREE.Mesh(new THREE.CylinderGeometry(r,r,1.9,24,1,true,Math.PI/2,Math.PI),C('#33383f')));v.rotation.x=Math.PI/2;v.scale.z=hh/r;v.position.set(x,y,.9);
  panel(o.g,2*r,hh,x,y+hh/2,1.87,(c,w,h)=>{c.clearRect(0,0,w,h);c.save();c.translate(w/2,h);c.scale(w/2,h);c.fillStyle='#2d3238';c.beginPath();c.arc(0,0,1,Math.PI,0);c.fill();c.strokeStyle='#8d949c';c.lineWidth=.04;c.beginPath();c.arc(0,0,.96,Math.PI,0);c.stroke();c.restore();
   const arc='ТОРГОВЫЙ КОМПЛЕКС',n=arc.length;[...arc].forEach((ch,i)=>{const a=Math.PI*(1.22+.56*i/(n-1));c.save();c.translate(w/2+Math.cos(a)*w*.37,h+Math.sin(a)*h*.78);c.rotate(a+Math.PI/2);txt(c,ch,0,0,h*.12,'#dfe4e8');c.restore()});
   txt(c,'«БЕЛОРЕЧЕНСКИЙ»',w/2,h*.7,h*.2,'#ffffff',w*.86)},{alphaTest:.5},100);
  for(const s of[-1,1])bx(o.g,.12,y,.12,'#8d939a',x+s*(r-.1),y/2,1.8)}

 /* ---------- «Продукты. Кондитерский рай»: серый кирпич, синие фриз и кровля ---------- */
 {const o=house(road(-541.1,14.2),road(-551.7,15),8,3.6,'#aaa69c'),d=57.8,sx0=500,sx1=648;
  facade(o,sx0,sx1,d,3.6,(c,R,T,X,Y)=>{R(500,250,648,320,'#b0aca2');
   for(let y=283,i=0;y<312;y+=2.6,i++){for(let x=500-(i%2)*3,j=0;x<648;x+=6,j++){R(x,y,Math.min(648,x+6),y+2.6,'#989489');R(x+.32,y+.35,Math.min(648,x+5.7),y+2.4,['#b6b2a9','#bdb9b0','#a9a69e','#c4bfb5'][(i*7+j*3)%4])}}
   R(500,255,648,282,BLUE);R(500,261,517,278,'#d9c46a');for(const y of[265,269,273])R(502,y,515,y+1.6,'#5a5230');
   R(553,262,621,279,RED);T('ПРОДУКТЫ',562,262,612,269,'#ffffff');T('КОНДИТЕРСКИЙ',563,269,611,274,'#f4e6c0');T('РАЙ',576,274,598,279,'#f4e6c0');
   R(636,264,648,279,'#e8e4da');R(638,267,646,275,'#8a4a30');
   glass(c,R,534,286,562,303,3);glass(c,R,608,286,620,304,1);glass(c,R,623,287,640,304,2);
   R(579,286,592,309,'#20242a');R(582,291,589,306,'#a8363a');R(592,286,609,309,'#e2e1dc');R(593,287,607,292,'#c8232a');R(500,281,512,310,'#dcdbd4');R(516,286,524,300,'#4a565e');R(500,309,648,320,'#77736c')});
  slope(o,3.6,4.9,2.4,BLUE,loc(o,519,sx0,sx1),o.L/2)}

 /* ---------- недостроенный трёхэтажный корпус за «Мясной лавкой» и белый киоск перед ним ---------- */
 {const a=[-66,-494.5],b=[-83,-506.5],d=68,o=house(a,b,9,.1,'#8b8983');
  // края на снимке: −130 (за кадром) … 135
  const sx0=-130,sx1=135,X=sx=>loc(o,sx,sx0,sx1),W=(p,q)=>X(q)-X(p);
  const block=(p,q,sy,c='#8b8983')=>{const h=hgt(sy,d);bx(o.g,W(p,q),h,9,c,(X(p)+X(q))/2,h/2,-4.52)};
  block(sx0,82,197);block(82,97,192);block(97,108,199);block(108,121,207);block(121,135,215);
  const band=(p,q,sy0,sy1,c,z=.02)=>bx(o.g,W(p,q),hgt(sy0,d)-hgt(sy1,d),.06,c,(X(p)+X(q))/2,(hgt(sy0,d)+hgt(sy1,d))/2,z);
  for(const sy of[214,245,278])band(sx0,135,sy,sy+4,'#77746e');
  for(const x of[-100,-55,-6,28,60,96,133])band(x-2,x+2,197,310,'#7e7b75',.03);
  for(const[p,q,y0,y1]of[[-90,-72,220,238],[-45,-22,220,238],[0,8,220,237],[31,47,219,237],[81,90,221,237],[-90,-60,251,276],[-40,-12,251,276],[0,24,252,276],[30,55,253,276],[64,92,253,276]])band(p,q,y0,y1,'#25282a',.05);
  band(63,78,218,240,'#d9dbd8',.06);band(65,70,221,237,'#5a6870',.08);band(72,76,221,237,'#5a6870',.08);band(60,62.5,212,300,'#dfe0dc',.12)}
 {const o=house(road(-509.4,16.5),road(-512.9,16.5),3,2.5,'#cfcfca');// стенка с дверью правее киоска
  facade(o,42,95,54,2.5,(c,R)=>{R(42,278,95,320,'#d2d2cd');R(58,285,73,311,'#b9b9b4');R(75,280,76,311,'#a9a9a4');R(42,308,95,320,'#8a8a85')})}
 {const d=54,o=house(road(-504.7,16.5),road(-509.4,16.5),3,2.7,'#e4e5e1');
  bx(o.g,o.L+.5,hgt(265,d)-hgt(274,d),3.6,'#eceee9',0,hgt(269.5,d),-1.3);
  facade(o,-35,42,d,2.7,(c,R)=>{R(-35,270,42,320,'#e4e5e1');glass(c,R,4,281,22,300,2);R(26,281,36,311,'#b9bcb8')})}

 // Гостиница DB424 и крышное оборудование теперь сверены с 520539055626674 и 3551335 в своих блоках.
 /* ---------- белый трёхэтажный дом с фронтоном в глубине, за «Мяс-Промом» ---------- */
 {const P=sx=>{const b=HEAD+Math.atan((sx-512)/F),d=118/Math.cos(b-HEAD);return[CAM[0]+Math.sin(b)*d,CAM[1]-Math.cos(b)*d]},d=118,h=hgt(243,d);
  const o=house(P(231),P(298),9,h,'#d4d3cc');
  facade(o,231,298,d,h,(c,R)=>{R(231,230,298,330,'#d4d3cc');R(231,243,298,245,'#a5a49e');for(const y of[249,262,276])for(let x=236;x<294;x+=6.4)R(x,y,x+3.6,y+6,'#48545c')});
  const s=new THREE.Shape(),w=o.L/2+.2,top=hgt(233,d)-h;s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w*.45,top);s.lineTo(-w*.45,top);
  const p=add(o.g,new THREE.Mesh(new THREE.ShapeGeometry(s),C('#c9c8c2')));p.position.set(0,h,.02);bx(o.g,.9,.8,.1,'#48545c',0,h+top*.45,.06)}

 /* ---------- киоск с зелёной двускатной крышей и щитом у правого края кадра ---------- */
 {const fwd=[Math.sin(HEAD),-Math.cos(HEAD)],rt=[-fwd[1],fwd[0]],d=15.8;
  const P=sx=>{const r=(sx-512)*d/F;return[CAM[0]+fwd[0]*d+rt[0]*r,CAM[1]+fwd[1]*d+rt[1]*r]};
  const eave=hgt(197,d),peak=hgt(88,d),sx0=1002,sx1=1086,o=house(P(sx0),P(sx1),.6,eave,'#7a3c30');
  const X=sx=>loc(o,sx,sx0,sx1);
  facade(o,sx0,sx1,d,eave,(c,R)=>{R(1002,190,1086,390,'#7a3c30');R(1002,197,1086,215,'#2b5a44');glass(c,R,1014,250,1060,330,2)});
  // фронтон выступает влево дальше стен: щипец от 947 px
  const xa=X(947),xb=X(1100),xm=(xa+xb)/2,y1=peak;
  const s=new THREE.Shape();s.moveTo(xa,eave);s.lineTo(xb,eave);s.lineTo(xm,y1);
  const q=add(o.g,new THREE.Mesh(new THREE.ShapeGeometry(s),C('#2b5a44')));q.position.z=.35;
  for(const[a,b]of[[[xa,eave],[xm,y1]],[[xm,y1],[xb,eave]]]){const len=Math.hypot(b[0]-a[0],b[1]-a[1]),m=bx(o.g,len+.15,.14,1.1,'#2f6b4a',(a[0]+b[0])/2,(a[1]+b[1])/2,-.1);m.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])}
  bx(o.g,xb-xa,.18,.5,'#24483a',xm,eave,.2);
  const bw=X(1062)-X(972),bh=hgt(103,d)-hgt(176,d);
  panel(o.g,bw,bh,(X(972)+X(1062))/2,(hgt(103,d)+hgt(176,d))/2,.38,(c,w,h)=>{c.fillStyle='#cdb45a';c.fillRect(0,0,w,h);c.fillStyle='#e8e2d2';for(const[x,y,rx,ry]of[[.28,.34,.13,.22],[.5,.45,.12,.3],[.68,.3,.1,.18]]){c.beginPath();c.ellipse(w*x,h*y,w*rx,h*ry,.4,0,7);c.fill()}c.fillStyle='#3a3226';c.fillRect(0,h*.78,w,h*.22)})}
}
