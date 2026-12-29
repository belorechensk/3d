// Жилые дома из DB и доработки фасадов
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {inPoly,parse,rnd,setSeed} from '../core/geo.js';
import {bKeep,centroid} from '../core/center.js';
import {H} from '../core/height.js';
import {float,mix,normalWorld,scene,texture,tsmooth,uSnow,uWet,uv,vec3,vertexColor} from '../core/scene.js';
import {FL,FT,KINDS,flatTex,roofTex} from '../core/textures.js';
import {area2} from '../ground/areas.js';
import {BFlat,BP,BRoof,BW,ROOFC,SP,WALL,bInfo,cap,col,col2,foot,obb,pitched,specials,tags,tri,walls} from './common.js';



const IQ={
 474:{w:'#e6dcc4'},475:{w:'#e6dcc4'},476:{w:'#e6dcc4'},// детсады «Росинка», «Василёк», «Теремок» (OSM; цвет стен условный, фото нет)
 477:{w:'#d9d4c8'},// спортшкола №1, Интернациональная, 2А (OSM, 2 этажа; цвет условный)

 41:{g:1,rc:'#74483c'},464:{w:'#bcb8ae',g:1,rc:'#c4603c'},465:{w:'#aeaeaa',g:1,rc:'#777975'},466:{w:'#8b7b6c',g:1,rc:'#6f4b41'},467:{w:'#8b7b6c',g:1,rc:'#6f4b41'},
 34:{w:'#b8a284'},
 // Центральный рынок, торговые ряды (osadvol 3547937/48/52/56/75, 2013): зелёные профлистовые кровли с вывесками по фасаду,
 // дальний ряд под синим профлистом; стены светлые сэндвич-панели. Какой павильон под какой кровлей — по ракурсам, оценочно.
 499:{w:'#ddd6c3',g:1,rc:'#3d7458'},504:{w:'#ddd6c3',g:1,rc:'#3d7458'},530:{w:'#ddd6c3',g:1,rc:'#3d7458'},532:{w:'#ddd6c3',g:1,rc:'#3d7458'},
 495:{w:'#e8e6df',g:1,rc:'#2e64c8'},501:{w:'#e8e6df',g:1,rc:'#2e64c8'},490:{w:'#e8e6df',g:1,rc:'#2e64c8'},
 37:{w:'#d9b55a'},// Щорса, 85: жёлтая пятиэтажка с балконами (по фото улицы)
 35:{w:'#cdbfa3'},123:{k:'shop',f:1,h:3.6,w:'#e9ebea',rc:'#8d9094'},// Красная, 84: светлый силикатный кирпич (по фото улицы)
53:{w:'#cbc0aa'},162:{w:'#8c6a55'},17:{w:'#cac8c2'},100:{rc:'#6f4b41'},
 97:{f:1,h:7.2,w:'#dcdbd7',rc:'#c3c5c6'},121:{f:1,h:8,w:'#3a3f46',rc:'#c4c7ca'},122:{f:1,h:8,w:'#33373d',rc:'#c4c7ca'},
 425:{k:'shop',f:1,h:4.4,w:'#d9d6cc'},// не пятиэтажка: на снимках 2010 и 2013 годов перед гостиницей низкие магазины
 430:{k:'shop',f:1,h:4.4},// на снимках 11.03.2018 (745235259504138, 520539055626674) здесь не пятиэтажка: над низкой застройкой чистое небо
 74:{g:2,h:6.2,w:'#e9e8e3',rc:'#2c4f94'},
 57:{f:1,h:12.2,w:'#d7d8d4',rc:'#9a9d9f'},// узел связи у рынка: трёхэтажный в светлой плитке (Wikimapia 2714556, nachsek 159659, Igor_S 1042607)
 472:{f:1,h:3.5,w:'#cfcfc9',rc:'#8f9294'},// Вечерний рынок на 40 лет ВЛКСМ: ряд одноэтажных павильонов (Wikimapia 5383152, osadvol 3701178/3701179)
 469:{w:'#b9b2a2'},// девятиэтажка на углу Ленина и 40 лет ВЛКСМ: серо-бежевый кирпич (Wikimapia 14850792, Igor_S 1042528)
 16:{w:'#bfbdb6'},// Гоголя, 53: серые панели (Wikimapia, Igor_S 1042566/1042568, 1042622; съёмка 2019 года)
 197:{g:2,h:6.2,w:'#dcddd8',rc:'#3e7c78'},471:{f:1,w:'#e6e5e0',rc:'#284c8e'},
 473:{f:1,k:'shop',h:2.1,w:'#d9d9d4',rc:'#b9bab8'}};// со стороны Первомайской — низкая белая пристройка (469336637622458, 26.01.2021)
DB.trim().split('\n').forEach((line,idx)=>{
 const[lv,cs]=line.split('|');let P=parse(cs);if(!bKeep[idx])return;if(area2(P)<0)P.reverse();
 if(idx===440){P.walkable=true;foot.push(P);return}// навес автовокзала: крыша без стен, свой блок ниже
 if(idx===234){foot.push(P);return}// «Адмирал» строится отдельным блоком ниже
 if(idx===20){foot.push(P);return}// универмаг — тоже
 if(idx===21){foot.push(P);return}// бывш. «Домострой» — свой блок ниже
 if(idx===456||idx===461){foot.push(P);return}// ТЦ «Смолевичи» и музыкальная школа — отдельным блоком ниже
 if(idx===412){foot.push(P);return}// угол Красной и Ленина («Мода микс») — отдельным блоком ниже
 if(idx===33||idx===413||idx===414){foot.push(P);return}// p3: полосы навесов рынка строятся блоком p3 ниже
 if(idx===60||idx===103||idx===69){foot.push(P);return}// «Космос» и дом Ленина, 70: вместо коробок строится отдельный блок ниже
 if(idx===47)return;// дом с детской поликлиникой (Ленина, 121) строится отдельным блоком ниже
 if(idx===78){foot.push(P);return}// школа №9 — отдельным блоком ниже
 if(idx===75||idx===79){foot.push(P);return}// bg: бассейн и «Эльна Плаза» — отдельным блоком ниже
 if(idx===128){foot.push(P);return}// красный двухэтажный дом — photo-fit/p1016142442251267
 if(idx===208){foot.push(P);return}// mira5: торговый ряд на Мира — отдельным блоком mira-photo-5
 if(idx===213){foot.push(P);return}// кафе «Рио» — отдельным блоком ниже
 if(idx===125){foot.push(P);return}// p1: павильон «Продукты» — отдельным блоком p1 ниже
 if(idx===140||idx===135||idx===470){foot.push(P);return}// Ленина, 50, 52 и 48 — отдельным блоком l50 ниже
 if(idx===422||idx===463||idx===454){foot.push(P);return}// дома у площади по снимкам — блок square-photo
 if(idx===431){foot.push(P);return}// дом с арками — photo-fit/p53426006
 if(idx===457){foot.push(P);return}// одноэтажный магазин на северном перекрёстке — photo-fit/p745235259504138
 if(idx===444||idx===447){foot.push(P);return}// дома с фронтонами у площади — photo-fit/p53426156
 const A=Math.abs(area2(P))/2;const L=+lv;let gx=0,gz=0;P.forEach(p=>{gx+=p[0];gz+=p[1]});gx/=P.length;gz/=P.length;
 let tg=null,bd=12;tags.forEach(t=>{const d=Math.hypot(t.x-gx,t.z-gz);if(d<bd){bd=d;tg=t.t}});
 setSeed(idx*9973+11);
 if(idx===483){P=[[-410,-739.7],[-403,-744],[-401,-741],[-408,-735.7]];if(area2(P)<0)P.reverse()}// ближний конец павильона занимает киоск у ворот «Самсона» (photo-fit/pwm3547907)
 let kind,h,roofType;
 if(SP[tg]){kind=SP[tg][0];h=tg==='kristall'?10.5:tg==='busst'?4.8:tg==='elna'?7.4:(L||2)*3.5+.9;roofType=SP[tg][2]?'special':'flat'}
 else if(tg==='garages'||tg==='garage'){kind='garage';h=2.7;roofType='flat'}
 else if(tg==='retail'||tg==='commercial'||tg==='pavilion'){kind='shop';h=L>0?L*3.3+.6:(tg==='pavilion'?3.4:4.4);roofType='flat'}
 else if(tg==='school'){kind='office';h=L>0?L*3.6+.8:11;roofType='flat'}
 else if(L>=3||(!L&&A>700)){kind='panel';h=(L||5)*2.9+.8;roofType='flat'}
 else if(A<38){kind='garage';h=2.4;roofType=rnd()<.5?'flat':'gable'}
 else{kind='house';h=L>0?L*3.1:(A<260?3.3:6.3);roofType='pitched';if(L===0&&A>260&&rnd()<.5)kind='office'}
 const iq=IQ[idx];if(iq){if(iq.k)kind=iq.k;if(iq.h)h=iq.h;if(iq.f){kind=kind==='panel'?kind:'shop';roofType='flat'}if(iq.g){roofType='iq';if(kind!=='panel')kind='shop'}}
 const ys=P.map(p=>H(p[0],p[1]));const g0=Math.min(...ys),g1=Math.max(...ys);const y0=g0-.4,top=g1+h;
 const wc=SP[tg]?col.set(SP[tg][1]).clone():col.set(WALL[kind][(rnd()*WALL[kind].length)|0]).offsetHSL(0,0,-.1+(rnd()-.5)*.06).clone();if(SP[tg])specials.push({t:tg,P,top,gx,gz});
 if(idx===67){foot.push(P);bInfo.push({x:gx,z:gz,top:g1+10.6,kind:'office',A});walls(BW.office,P,y0,g1+7.2,col2.set('#ecebe6'),true,0);walls(BP,P,y0,g1+.75,col2.set('#8d8d8a'),false,0,.06);let R=obb(P).P;if(area2(R)<0)R.reverse();pitched(R,g1+7.2,true,col2.set('#2253b8').clone(),wc,.7);return} 
 if(idx===24){foot.push(P);return}// «Олимпик»: вместо коробки строится отдельный блок ниже
 foot.push(P);bInfo.push({x:gx,z:gz,top,kind,A});
 if(idx===427&&tg==='elna'){bInfo[bInfo.length-1].top=top+5.15;return}// Эльна: свой фасад/мансарда/башня в elnaMarket()
 if(idx===448&&tg==='kristall'){bInfo[bInfo.length-1].top=g1+15.8;return}// Кристалл: свой стеклянный фасад и арочный фронтон
 if(idx===446){bInfo[bInfo.length-1].top=g1+10.45;return}// Ленина 145: три фронтона, собственный блок
 if(idx===206){bInfo[bInfo.length-1].top=g1+7.3;return}// дом с зелёной мансардой у стадиона — photo-fit/pwm159649
 if(idx===424){bInfo[bInfo.length-1].top=g1+9*3.2+3.4+.23;return}// гостиница Белореченск: собственный фасад
 if(idx===423&&tg==='busst'){bInfo[bInfo.length-1].top=g1+8.25;return}// автовокзал: свой корпус и кровля в blocks/bus-station.js


 if(tg==='townhall'){bInfo[bInfo.length-1].top=top+2.2;return} // свои стены и кровля — в townhall()
 if([130,198,223,227,235,239,385,199].includes(idx))return;// mira: кварталы Гоголя и Мира — свои фасады (блок mira)
 if(idx===15)return;// lc: дом с магазином «Лицей» (Ленина, 129) строится отдельным блоком ниже
 if(idx===36)return;// n12: пятиэтажка за остановкой «Универмаг» строится отдельным блоком ниже
 if(idx===31||idx===72)return;// «Навигатор» и зоомагазин строятся отдельным блоком ниже
 if(idx===48)wc.set('#cbbfa4');// дом стоматологии из силикатного кирпича
 if(iq&&iq.w)wc.set(iq.w);
 walls(BW[kind],P,y0,top,wc,true,0);
 // plinth band
 walls(BP,P,y0,g1+.75,col2.copy(wc).multiplyScalar(.62),false,0,.06);
 let pitchedOk=false,R=P;
 if(roofType==='iq'){const o=obb(P);R=o.P;if(area2(R)<0)R.reverse();const rc=col2.set(iq.rc).clone();const rh=pitched(R,top,iq.g===2,rc,iq.gc?col.set(iq.gc).clone():wc,.55);bInfo[bInfo.length-1].top=top+rh;
  if(kind==='panel'){const d=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),Q=d(R[0],R[1])>d(R[1],R[2])?R:[R[1],R[2],R[3],R[0]],m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],a=m(Q[0],Q[3]),b=m(Q[1],Q[2]),L=d(a,b),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,n=Math.round(L/11);
   for(let k=0;k<n;k++){const s=(k+.5)*L/n,x=a[0]+ux*s,z=a[1]+uz*s,box=[[-.45,-.45],[.45,-.45],[.45,.45],[-.45,.45]].map(([u,v])=>[x+ux*u-uz*v,z+uz*u+ux*v]);if(area2(box)<0)box.reverse();walls(BP,box,top+rh-.6,top+rh+.9,col2.set('#9a5a48'),false);cap(BFlat,box,top+rh+.9,col2.set('#4a4a4c'))}}
  return}
 if(roofType==='special'){const o=obb(P);R=o.P;if(area2(R)<0)R.reverse();const rh=pitched(R,top,true,col2.set(SP[tg][2]).clone(),wc,.5);bInfo[bInfo.length-1].top=top+rh;return}
 if(roofType==='pitched'||roofType==='gable'){if(P.length===4)pitchedOk=true;else{const o=obb(P);if(A/o.A>.82){pitchedOk=true;R=o.P;if(area2(R)<0)R.reverse()}}}
 if(pitchedOk&&A<360){const rc=col2.set(ROOFC[(rnd()*ROOFC.length)|0]).offsetHSL(0,(rnd()-.5)*.05,(rnd()-.5)*.06).clone();const rh=pitched(R,top,roofType==='pitched'&&rnd()<.6,rc,wc,kind==='garage'?.15:.45);bInfo[bInfo.length-1].top=top+rh}
 else{const rc=col2.set(kind==='panel'||kind==='office'?(rnd()<.5?'#5b5d60':'#7a776f'):kind==='garage'?'#5d6064':'#6c6e70').clone();if(iq&&iq.rc)rc.set(iq.rc);cap(BFlat,P,top,rc);
  if(kind!=='garage'&&A>50){walls(BP,P,top,top+.85,col2.copy(wc).multiplyScalar(.86),false,0,0)}
  if(kind==='panel'&&A>300&&(L||5)>=5){const used=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<16)continue;const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len,n=Math.max(1,Math.round(len/22));for(let k=0;k<n;k++)for(const d of[6,4.5,3]){const s0=(k+.5)*len/n,cx0=a[0]+ux*s0-uz*d,cz0=a[1]+uz*s0+ux*d;const box=[[-2,-1.5],[2,-1.5],[2,1.5],[-2,1.5]].map(([u,v])=>[cx0+ux*u-uz*v,cz0+uz*u+ux*v]);
   if(used.some(q=>Math.hypot(q[0]-cx0,q[1]-cz0)<14)||![[-2.6,-2.1],[2.6,-2.1],[2.6,2.1],[-2.6,2.1],[0,0]].every(([u,v])=>inPoly(cx0+ux*u-uz*v,cz0+uz*u+ux*v,P)))continue;used.push([cx0,cz0]);if(area2(box)<0)box.reverse();walls(BP,box,top,top+2.4,col2.set('#b8b3a8'),false);cap(BFlat,box,top+2.4,col2.set('#55575a'));break}}}}
});
 
{const src=DB.trim().split('\n'),poly=i=>{const P=parse(src[i].split('|')[1]);if(area2(P)<0)P.reverse();return P},base=P=>Math.max(...P.map(p=>H(p[0],p[1])));
 // полоса вдоль стен, смотрящих в сторону dir: куски длиной step, цвета по кругу
 const band=(P,dir,y0,y1,cols,step,out)=>{let k=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let nx=uz,nz=-ux;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(inPoly(m[0]+nx*.3,m[1]+nz*.3,P)){nx=-nx;nz=-nz}
   if(dir&&nx*dir[0]+nz*dir[1]<.5)continue;const n=Math.max(1,Math.round(L/step));for(let j=0;j<n;j++){const q=s=>[a[0]+ux*s+nx*out,a[1]+uz*s+nz*out],p=q(j*L/n),r=q((j+1)*L/n),c=col2.set(cols[k++%cols.length]);
    tri(BP,[p[0],y0,p[1]],[r[0],y1,r[1]],[r[0],y0,r[1]],c);tri(BP,[p[0],y0,p[1]],[p[0],y1,p[1]],[r[0],y1,r[1]],c)}}};
 // DB 465, пятиэтажка за Вечерним рынком: серые панели и серая кровля, выступающие балконы
 // с серыми/белыми экранами и отдельными синими и бордовыми вставками (osadvol 3701178/79; места на глаз).
 {const P=poly(465),g=base(P),a=[198.3,558.1],b=[106.4,626.5],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]],at=(s,d)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d];
  const box=(s,d0,d1)=>[at(s-1.45,d0),at(s+1.45,d0),at(s+1.45,d1),at(s-1.45,d1)];
  for(const [s,f,c] of[[17,3,'#2f5e9f'],[34,2,'#dddcd3'],[49,1,'#a8a9a4'],[64,3,'#e3e0d9'],[80,2,'#85706a'],[97,1,'#e0ddd5']]){
   const y=g+f*2.9+.25,Q=box(s,.08,1.05);if(area2(Q)<0)Q.reverse();walls(BP,Q,y,y+.94,col2.set(c),false);cap(BFlat,Q,y+.94,col2.set(c));
   const T=box(s,.12,.98);if(area2(T)<0)T.reverse();walls(BP,T,y+.94,y+2.35,col2.set('#8d9da1'),false);cap(BFlat,T,y+2.35,col2.set('#9d9f99'))}}
 // Второй ракурс Вечернего рынка 3701179: белые створки, синие пилоны и серый металлический фриз.
 // Выбор участка ряда ориентировочный, без переноса старых вывесок.
 {const P=poly(472),g=base(P),a=[194.1,593.4],b=[170.8,610.1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1],-u[0]],at=(s,d,y)=>[a[0]+u[0]*s+n[0]*d,g+y,a[1]+u[1]*s+n[1]*d];
  const panel=(s0,s1,y0,y1,d,c)=>{const A=at(s0,d,y0),B=at(s1,d,y0),C=at(s1,d,y1),D=at(s0,d,y1),color=col2.set(c);tri(BP,A,B,C,color);tri(BP,A,C,D,color)};
  for(let s=1;s<22;s+=6.4){panel(s,s+5.7,.14,2.65,.145,'#d9d9d5');for(let x=s+.78;x<s+5.7;x+=.78)panel(x,x+.035,.16,2.63,.155,'#b1b2b1');
   panel(s+5.7,s+6.2,.12,2.85,.17,'#2c539b');panel(s,s+5.7,2.38,2.7,.19,'#334252')}
  panel(0,L,2.85,3.5,1.615,'#949b9b');
  for(let s=3.5;s<L-1;s+=6.4){const c=col2.set('#d4d3c9'),r=.5;
   for(let i=0;i<8;i++){const p=(k,R)=>at(s+R*Math.cos(k*Math.PI/8),1.65,3.43+R*Math.sin(k*Math.PI/8));tri(BP,p(i,r),p(i+1,r),p(i+1,r-.11),c);tri(BP,p(i,r),p(i+1,r-.11),p(i,r-.11),c)}}}
 const north=[-.55,-.835];// в сторону ул. Чапаева
 for(const i of[121,122]){const P=poly(i),g=base(P);band(P,null,g+6.5,g+8.9,['#70747b','#2c2f34','#565a61'],1.9,.14);band(P,null,g+3.15,g+3.85,['#202329'],3,.12)}
 {const P=poly(122),g=base(P);band(P,north,g+3.9,g+6.5,['#1b232c','#26303b'],1.3,.1);band(P,north,g+.25,g+3.1,['#161c23','#222a33','#161c23'],2.2,.1)}
 {const P=poly(121),g=base(P);band(P,north,g+3.9,g+6.5,['#1b232c','#26303b'],1.3,.1);band(P,north,g+.15,g+3.15,['#c4584d','#e6e5e0','#3e9b92','#c4584d','#3e9b92'],1.6,.1);band(P,north,g+3.15,g+3.85,['#4aa79c'],2,.16)}
 // Чапаева, 64: бизнес-центр с башенкой и шатром
 {const P=poly(74),g=base(P),c=[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2],ux=(P[1][0]-P[0][0]),uz=(P[1][1]-P[0][1]),L=Math.hypot(ux,uz),u=[ux/L,uz/L],n=[u[1],-u[0]];
  const box=r=>{const Q=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>[c[0]+n[0]*.4+u[0]*a+n[0]*b,c[1]+n[1]*.4+u[1]*a+n[1]*b]);if(area2(Q)<0)Q.reverse();return Q};
  const T=box(2.1);walls(BP,T,g+3.4,g+8.6,col2.set('#56728c'),false);band(T,null,g+5.9,g+6.1,['#e9e8e3'],5,.05);const Q=box(2.45),apex=[c[0]+n[0]*.4,g+12.4,c[1]+n[1]*.4];for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];tri(BRoof,[a[0],g+8.6,a[1]],[b[0],g+8.6,b[1]],apex,col2.set('#2c4f94'))}}
 // бывш. «Домострой» (DB №21), состояние августа 2019 (сейчас «Магнит Косметик»): белые стены, пологая синяя кровля,
 // остеклённый корпус с наружной лестницей на южном углу, малиновая полоса, киоски со стороны Интернациональной (на глаз).
 // s отсчитывается от южного угла: SW — вдоль Интернациональной, SE — фасад к перекрёстку; d — вынос от стены.
 {const P=poly(21),g=base(P),D=[-111,325.7],C=[-125.5,304.2],A=[-100.3,318.5],B=[-114.8,296.9];
  const face=(a,u,n)=>(s0,s1,y0,y1,c,d=.08,d0=0)=>{const at=(s,e)=>[a[0]+u[0]*s+n[0]*e,a[1]+u[1]*s+n[1]*e],Q=[at(s0,d0),at(s1,d0),at(s1,d),at(s0,d)];if(area2(Q)<0)Q.reverse();walls(BP,Q,g+y0,g+y1,col2.set(c),false);cap(BFlat,Q,g+y1,col2.set(c))};
  const SW=face(D,[-.559,-.829],[-.829,.559]),SE=face(D,[.83,-.558],[.558,.83]),H1=6.8,blue='#21489a',glass='#6f8ea8',white='#e6e5e1';
  const Q=[D,A,B,C].slice();if(area2(Q)<0)Q.reverse();walls(BP,Q,g-.5,g+H1,col2.set(white),false);walls(BP,Q,g-.5,g+.45,col2.set('#8d8e8c'),false,0,.05);walls(BP,Q,g+H1-.22,g+H1+.04,col2.set(blue),false,0,.12);
  // пологая двускатная кровля и белые фронтоны с синим краем
  const mid=(a,b,k=.5)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],R0=mid(D,A),R1=mid(C,B),v3=(p,y)=>[p[0],g+y,p[1]],up=(a,b,c,k)=>{const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);tri(BRoof,a,ny<0?c:b,ny<0?b:c,col2.set(k))};
  for(const[E0,E1]of[[D,C],[A,B]])for(const k of[0,.5]){const a=v3(mid(E0,E1,k),H1+.05),b=v3(mid(E0,E1,k+.5),H1+.05),r=v3(mid(R0,R1,k),H1+1.55),q=v3(mid(R0,R1,k+.5),H1+1.55);up(a,b,q,'#26467c');up(a,q,r,'#26467c')}
  for(const[a,b,r,o]of[[D,A,R0,[.558,.83]],[C,B,R1,[-.558,-.83]]]){const a0=v3(a,H1),b0=v3(b,H1),t=v3(r,H1+1.55);tri(BP,a0,b0,t,col2.set(white));tri(BP,a0,t,b0,col2);
   const w=p=>[p[0]+o[0]*.12,p[1],p[2]+o[1]*.12];for(const e of[a0,b0]){const p=w(e),q=w(t),pl=[p[0],p[1]-.28,p[2]],ql=[q[0],q[1]-.28,q[2]];col2.set(blue);tri(BP,p,q,ql,col2);tri(BP,p,ql,pl,col2);tri(BP,p,ql,q,col2);tri(BP,p,pl,ql,col2)}}
  // Интернациональная: остеклённый корпус с наружной лестницей
  SW(0,7,.1,7.15,glass,.7);for(let s=0;s<=7.01;s+=1.16)SW(s-.05,s+.05,.1,7.15,blue,.78,.7);for(const y of[.1,1.75,3.45,5.15,7.05])SW(0,7,y,y+.14,blue,.77,.7);SW(-.05,7.05,7.15,7.35,blue,.8);
  for(let i=0;i<9;i++)SW(i*.5,i*.5+.56,.5+i*.33,.93+i*.33,blue,1,.74);SW(4.5,6.9,3.4,3.85,blue,1,.74);
  // окна второго этажа, малиновая полоса и витрина
  for(const s of[8.9,11.55,14.2]){SW(s-1.08,s+1.08,4.95,6.15,'#f3f3ef',.07);for(const k of[-.68,0,.68])SW(s+k-.29,s+k+.29,5.05,6.05,'#4b6072',.1)}
  SW(7,22.6,3.45,4.4,'#c02c86',.16);SW(7.6,10,.9,2.95,'#dfe2e0',.07);for(const s of[7.72,8.48,9.24])SW(s,s+.64,1.02,2.83,'#56707f',.1);
  // северный край: дверной проём, синие пояса, труба
  SW(23.4,25.3,.3,2.5,'#3b434a',.06);SW(22.8,25.9,2.7,3.15,blue,.5);SW(22.8,25.9,6.15,6.85,blue,.16);
  {const c=[-120.2,305.5],T=[[-.22,-.22],[.22,-.22],[.22,.22],[-.22,.22]].map(([x,z])=>[c[0]+x,c[1]+z]);if(area2(T)<0)T.reverse();walls(BP,T,g+H1,g+H1+2.1,col2.set('#2b3f66'),false);cap(BFlat,T,g+H1+2.1,col2)}
  // киоск с бело-красной клеткой и газетный киоск
  SW(10.4,16.7,0,2.55,'#e9e4da',2.1,.1);for(let i=0;i<10;i++)for(let j=0;j<4;j++)if((i+j)%2===0||j>1&&(i<2||i>7))SW(10.4+i*.63,11.03+i*.63,j*.55,j*.55+.55,'#c4232b',2.16,2.08);
  SW(11.9,15.3,1.15,2.15,'#2e343a',2.2,2.1);SW(10.3,16.8,2.55,2.75,'#b62a25',2.3,.1);
  SW(17.3,22.7,0,2.7,'#e9ebea',2.6,.3);SW(17.3,22.7,0,.45,blue,2.65,2.55);for(let s=17.55;s<22.3;s+=1.02)SW(s,s+.86,.85,2.25,'#4a6272',2.64,2.6);SW(17.2,22.8,2.7,3.1,blue,2.75,.3);
  // фасад к перекрёстку: стекло на углу, вход с витражами, крыльцо с перилами
  SE(0,3.1,.1,7.15,glass,.4);for(const s of[0,.78,1.55,2.33,3.1])SE(s-.05,s+.05,.1,7.15,blue,.48,.4);for(const y of[.1,1.75,3.45,5.15,7.05])SE(0,3.1,y,y+.14,blue,.47,.4);SE(-.05,3.15,7.15,7.35,blue,.5);
  SE(3.1,9.4,.45,3.35,glass,.1);for(let s=3.1;s<=9.41;s+=1.05)SE(s-.06,s+.06,.45,3.35,blue,.18,.1);for(const y of[2.55,3.3])SE(3.1,9.4,y,y+.14,blue,.17,.1);SE(5.6,6.9,.45,2.55,'#2c3a46',.2,.1);
  for(const[d,y]of[[2,.15],[1.6,.3],[1.2,.45]])SE(2.6,9.9,-.4,y,'#a9a6a0',d);
  for(const s of[2.7,4.5,7.9,9.8]){SE(s-.03,s+.03,.15,1.35,'#eef0ee',1.95,1.89)}SE(2.7,4.5,1.3,1.36,'#eef0ee',1.95,1.89);SE(7.9,9.8,1.3,1.36,'#eef0ee',1.95,1.89);
  // синие зубцы под правым скатом и синие ворота к соседней девятиэтажке
  for(let i=0;i<5;i++){const s=12.6-i*.75,y=6.55+i*.17;SE(s-.25,s+.25,y-.5,y,blue,.12)}
  SE(12.9,15.4,0,3.9,'#2a4f9e',-.2,-.35);for(const s of[13.5,14.15,14.8])SE(s,s+.06,.1,3.8,'#173064',-.14,-.2);
  bInfo.push({x:-112.9,z:311.3,top:g+H1+1.55,kind:'shop',A:370})}
 // Гоголя, 53 (DB №16): магазины на первом этаже со стороны Гоголя, синие фризы, красно-синий вход у западного угла,
 // плиточные ступени с перилами; на западном торце — стопка лоджий с синими экранами (Wikimapia, Igor_S, 2000-е; размеры на глаз)
 {const P=poly(16),g=base(P),se=[.561,.827],sw=[-.827,.564];
  band(P,se,g+.7,g+2.95,['#26313c','#e8e7e2','#26313c','#26313c','#dedcd5'],2.4,.12);
  band(P,se,g+2.95,g+3.7,['#1f4fa8','#1f4fa8','#1f4fa8','#e8e7e2','#c8342b','#1f4fa8'],8.2,.2);
  const a=[-101,309.5],u=[.827,-.561],at=(s,d)=>[a[0]+u[0]*s+se[0]*d,a[1]+u[1]*s+se[1]*d];
  // западный торец глухой, серо-голубой; лоджии с синими ограждениями — на фасаде к Гоголя (съёмка 2019 года)
  // зелёная оградка двора вдоль тротуара
  for(let s=1;s<=34;s+=1.5){for(const[s0,s1,y0,y1]of[[s,s+.07,0,.95],[s,s+1.5,.82,.9],[s,s+1.5,.3,.36]]){const Q=[at(s0,7),at(s1,7),at(s1,7.06),at(s0,7.06)];if(area2(Q)<0)Q.reverse();const y=H(Q[0][0],Q[0][1]);walls(BP,Q,y+y0,y+y1,col2.set('#3f7352'),false)}}
  band(P,sw,g,g+9*2.9+.8,['#6d7682'],12,.1);
  for(const s of[2.4,6.4,22,29,36,52,59,75,82,93]){const bx=(d0,d1,w)=>{const Q=[at(s-w,d0),at(s+w,d0),at(s+w,d1),at(s-w,d1)];if(area2(Q)<0)Q.reverse();return Q},O=bx(0,.9,1.5),G=bx(0,.84,1.45);
   for(let f=1;f<9;f++){const y=g+f*2.9+.05;walls(BP,O,y,y+1.05,col2.set((s>10&&f%3===0)?'#d5d6d1':'#2b4676'),false);walls(BP,G,y+1.05,y+2.55,col2.set((f+s|0)%3?'#596a78':'#c9cdca'),false);walls(BP,O,y+2.55,y+2.9,col2.set('#c4c5c0'),false)}cap(BFlat,O,g+9*2.9+.05,col2.set('#8f9294'))}
  for(const s of[6,27,49,71,90]){const st=[at(s-2.2,0),at(s+2.2,0),at(s+2.2,1.7),at(s-2.2,1.7)];if(area2(st)<0)st.reverse();walls(BP,st,g-.3,g+.62,col2.set('#a5664a'),false);cap(BFlat,st,g+.62,col2.set('#b5775a'));
   for(const e of[-2.25,2.25]){const r=[at(s+e-.03,0),at(s+e+.03,0),at(s+e+.03,1.7),at(s+e-.03,1.7)];if(area2(r)<0)r.reverse();walls(BP,r,g+.62,g+1.55,col2.set(s<10?'#2a54a6':'#eef0ee'),false)}}}
 // Щорса, 87 (дом DB №34): магазин на первом этаже; Ленина, 109 (дом DB №197): зелёный цоколь и козырёк входа
 {const P=poly(34),g=base(P);band(P,[.49,.87],g+.7,g+2.7,['#34424e','#34424e','#8a5b45'],2.4,.12);band(P,[.49,.87],g+2.75,g+3.25,['#8a5b45'],6,.35)}
 {const P=poly(197),g=base(P);band(P,null,g,g+.9,['#3d5b49'],5,.09);
  const n=[.826,-.563],t=[.563,.826],at=(a,b)=>[34.35+t[0]*a+n[0]*b,221.75+t[1]*a+n[1]*b],box=(w,d0,d1)=>{const Q=[at(-w,d0),at(w,d0),at(w,d1),at(-w,d1)];if(area2(Q)<0)Q.reverse();return Q};
  const C=box(2,0,1.3);walls(BP,C,g+2.75,g+3.05,col2.set('#e4e3de'),false);cap(BFlat,C,g+3.05,col2.set('#9a9d9c'));walls(BP,box(.8,0,.14),g,g+2.4,col2.set('#e9ebea'),false);walls(BP,box(.65,.14,.17),g+.1,g+2.25,col2.set('#3a4650'),false)}
 // Щорса, 87: ряд высоких туй между тротуаром и стоянкой
 for(let i=0;i<10;i++){const k=(i+.5)/10,x=-388+48*k,z=-234.6-26.8*k,y=H(x,z),h=3.6+.5*Math.sin(i*2.3),N=8,c=col2.set(i%2?'#35533a':'#3c5c40'),pt=(j,r,yy)=>[x+Math.cos(j/N*6.2832)*r,y+yy,z+Math.sin(j/N*6.2832)*r];
  for(let j=0;j<N;j++){const a=pt(j,.3,.15),b=pt(j+1,.3,.15),m=pt(j,.65,h*.38),q=pt(j+1,.65,h*.38),top=[x,y+h,z];tri(BP,a,m,q,c);tri(BP,a,q,b,c);tri(BP,m,top,q,c)}}
 // Красная, 84 (DB №35): одноэтажная витрина вдоль фасада на Красную с жёлтым фризом, стопки жёлтых остеклённых лоджий
 // (Wikimapia 5401081, фото Igor_S 1042617, CC BY-SA 3.0; длина пристройки и места лоджий на глаз)
 {const P=poly(35),g=base(P),a=[-417.7,-395],u=[-.877,.481],n=[-.481,-.877],at=(s,d)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d],box=(s0,s1,d0,d1)=>{const Q=[at(s0,d0),at(s1,d0),at(s1,d1),at(s0,d1)];if(area2(Q)<0)Q.reverse();return Q};
  const T=box(25.2,88,0,5.15);walls(BP,T,g-.3,g+3.6,col2.set('#e9ebea'),false);cap(BFlat,T,g+3.6,col2.set('#8d9094'));
  band(T,n,g+.35,g+2.85,['#7f97a6','#7f97a6','#7f97a6','#e9ebea'],.85,.05);band(T,null,g+2.9,g+3.6,['#e6c51f'],6,.06);
  // DB123 — уже существующий OSM одноэтажный контур слева. Прежняя ручная пристройка
  // перекрывала его на 17 м. Используем исходный контур, только оформляем витражи и фриз.
  {const Q=poly(123),h=base(Q);band(Q,n,h+.35,h+2.85,['#7f97a6','#7f97a6','#7f97a6','#e9ebea'],.85,.05);band(Q,n,h+2.9,h+3.6,['#e6c51f'],6,.06)}

  for(const s of[12,22,34,46,58,69,80])for(let f=1;f<5;f++){const y=g+f*3.06+.05,B=box(s-1.5,s+1.5,0,1.25);walls(BP,B,y,y+1.05,col2.set('#ecc923'),false);walls(BP,B,y+1.05,y+2.6,col2.set('#55697a'),false);cap(BFlat,B,y+2.6,col2.set('#ecc923'))}}
 // узел связи (DB №57) со стороны Ленина: витражи первого этажа с синими пилонами, синий фриз «Почта России»,
 // лента окон второго этажа, парные окна третьего, широкое крыльцо со ступенями, надстройка на крыше (Wikimapia 2714556, фото nachsek 159659, Igor_S 1042607; на глаз)
 {const P=poly(57),g=base(P),w=[-.852,.523],a=[-274.9,-385.6],u=[.523,.852],at=(s,d)=>[a[0]+u[0]*s+w[0]*d,a[1]+u[1]*s+w[1]*d];
  band(P,w,g+.65,g+4,['#2d4150','#2d4150','#2f6fb5'],1.6,.1);band(P,w,g+4,g+4.7,['#2f5fa8','#2f5fa8','#e9ebea','#2f5fa8'],6.4,.12);
  band(P,null,g+5.7,g+7.1,['#3a4a58','#e2e3df'],1.3,.08);band(P,null,g+8.6,g+10.4,['#d7d8d4','#3a4a58','#d7d8d4','#d7d8d4'],1.6,.08);
  {const R=[at(5.3,-5.4),at(20.3,-5.4),at(20.3,-19.4),at(5.3,-19.4)];if(area2(R)<0)R.reverse();walls(BP,R,g+12.2,g+14.6,col2.set('#cfd0cc'),false);cap(BFlat,R,g+14.6,col2.set('#8f9294'))}
  for(const[d1,y]of[[3.4,.3],[2.3,.6],[1.2,.9]]){const S=[at(.6,0),at(25,0),at(25,d1),at(.6,d1)];if(area2(S)<0)S.reverse();walls(BP,S,g-.4,g+y,col2.set('#9c9a94'),false);cap(BFlat,S,g+y,col2.set('#aaa8a2'))}}
 // Вечерний рынок (DB №472) вдоль 40 лет ВЛКСМ: витрины и ставни павильонов (жёлтые, серые, синие), синий цоколь,
 // синий и белый козырёк над тротуаром (Wikimapia 5383152, фото osadvol 3701178, 3701179, EXIF 12.09.2013; на глаз)
 {const P=poly(472),g=base(P),se=[.581,.814];band(P,se,g+.25,g+2.7,['#e3c62f','#9ea2a5','#2f5fb0','#c9cbc6','#e3c62f','#7f8a92'],4.2,.1);band(P,se,g-.2,g+.25,['#2f5fb0'],6,.11);
  for(const[a,b]of[[[212.1,569.6],[188.8,586.1]],[[194.1,593.4],[170.8,610.1]],[[159.2,617.7],[118.4,646.8]]]){const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/7)),o=1.6,p=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
   for(let j=0;j<n;j++){const q=p(j/n),r=p((j+1)/n),c=col2.set(j%3===1?'#e8e9e6':'#2c5fb4');tri(BRoof,[q[0],g+3.5,q[1]],[r[0],g+3.5,r[1]],[r[0]+se[0]*o,g+2.85,r[1]+se[1]*o],c);tri(BRoof,[q[0],g+3.5,q[1]],[r[0]+se[0]*o,g+2.85,r[1]+se[1]*o],[q[0]+se[0]*o,g+2.85,q[1]+se[1]*o],c)}}}
 // здания, которых нет в OSM
 const add=(Q,h,kind,w,rc,pit)=>{if(area2(Q)<0)Q.reverse();const g=base(Q),top=g+h,wc=col.set(w).clone();walls(BW[kind],Q,g-.5,top,wc,true,0);walls(BP,Q,g-.5,g+.6,col2.copy(wc).multiplyScalar(.62),false,0,.06);
  let t=top;if(pit){let R=obb(Q).P;if(area2(R)<0)R.reverse();t+=pitched(R,top,pit===2,col2.set(rc).clone(),wc,.4)}else{cap(BFlat,Q,top,col2.set(rc));walls(BP,Q,top,top+.5,col2.copy(wc).multiplyScalar(.9),false)}foot.push(Q);const[x,z]=centroid(Q);bInfo.push({x,z,top:t,kind,A:Math.abs(area2(Q))/2})};
 const rect=(cx,cz,ux,uz,L,W)=>{const l=Math.hypot(ux,uz);ux/=l;uz/=l;return[[-L/2,-W/2],[L/2,-W/2],[L/2,W/2],[-L/2,W/2]].map(([u,v])=>[cx+ux*u-uz*v,cz+uz*u+ux*v])};
 // белый двух-трёхэтажный магазин на Интернациональной, 38 (щиты и вывеска)
 {const Q=rect(-379,-85,.86,-.5,13,11);add(Q,9.4,'shop','#dedcd6','#5d6064');const g=base(Q),w=[-.86,.5];band(Q,w,g+3.15,g+3.95,['#d9952f'],3,.1);band(Q,w,g+6.9,g+9.1,['#c9d0d4','#a9b4bb','#dfe2e0'],2.6,.11)}
 // длинное одноэтажное здание с тёмно-красной крышей во дворе (пункт выдачи OZON)
 add(rect(-418,-314,17,39,42,9),3.4,'shop','#cfc8bb','#6e4038',1);
 // девятиэтажка DB №469: на глухом торце к Ленина два светлых квадратных орнамента, на длинных фасадах
 // красно-коричневые полосы под окнами; у торца одноэтажная пристройка студии «Кассандра» (в OSM нет, контур по карточке Wikimapia 14850792):
 // бежевые пилоны, тёмные окна, бутовый цоколь, зелёная вывеска (фото 1042528, CC BY-SA 3.0; всё на глаз)
 {const P=poly(469),g=base(P),u=[.594,.803],t=[-.816,.578],m=[231.45,533.4],at=(s,d,o)=>[m[0]+t[0]*s+u[0]*(d+o),m[1]+t[1]*s+u[1]*(d+o)];
  for(const y of[21.2,9.6]){const R=[at(-2.2,0,.03),at(2.2,0,.03),at(2.2,0,.12),at(-2.2,0,.12)];if(area2(R)<0)R.reverse();walls(BP,R,g+y,g+y+3.4,col2.set('#9d9686'),false);
   const R2=[at(-1.8,0,.12),at(1.8,0,.12),at(1.8,0,.18),at(-1.8,0,.18)];if(area2(R2)<0)R2.reverse();walls(BP,R2,g+y+.4,g+y+3,col2.set('#d9d3c3'),false)}
  for(const n of[[.803,-.594],[-.803,.594]])for(let f=1;f<9;f++)band(P,n,g+f*2.9+.1,g+f*2.9+.95,['#8a4a3a','#8a4a3a','#b9b2a2'],2.8,.08);
  const Q=rect(237,534.4,t[0],t[1],17,8.4);add(Q,4.2,'shop','#d8cdb0','#8d9094');const ga=base(Q);
  band(Q,null,ga-.3,ga+.9,['#8a7f6e','#76695a'],1.7,.07);band(Q,null,ga+1,ga+3.2,['#d8cdb0','#2e3438','#2e3438'],1.2,.07);band(Q,u,ga+3.3,ga+3.9,['#5e9c35'],5,.09)}
 // магазин и кафе «Улыбка» на Интернациональной: в OSM нет, контур по карточке Wikimapia 32645304 (CC BY-SA);
 // фото Bugel513 4731943, 21.03.2015: белый двухэтажный павильон, синяя кровля, синий цоколь, на торце «улыбка» — два круглых окна и красная дуга (размеры на глаз)
 {const c=[52,557.2],u=[.525,.851],Q=rect(c[0],c[1],u[0],u[1],17.5,6.9);add(Q,6.2,'shop','#ecebe6','#2c55a8',2);const g=base(Q),sw=[-u[0],-u[1]];band(Q,sw,g-.3,g+.6,['#2a4f9e'],8,.06);
  const t=[-u[1],u[0]],e=[c[0]+sw[0]*8.75,c[1]+sw[1]*8.75],at=(s,d)=>[e[0]+t[0]*s+sw[0]*d,e[1]+t[1]*s+sw[1]*d],dot=(s,w,y0,y1,cc)=>{const r=[at(s-w/2,.02),at(s+w/2,.02),at(s+w/2,.1),at(s-w/2,.1)];if(area2(r)<0)r.reverse();walls(BP,r,g+y0,g+y1,col2.set(cc),false);cap(BFlat,r,g+y1,col2.set(cc))};
  for(const s of[-1.25,1.25])dot(s,.75,4.35,5.1,'#2b3440');for(let k=0;k<7;k++){const a=(k-3)/3,s=a*1.7,y=3.3-1.1*(1-a*a);dot(s,.55,y,y+.22,'#b8463c')}}
 // домик с шатровой серой крышей во дворе у Ленина, 109 — 40 лет ВЛКСМ
 add(rect(158,507,.81,-.59,14,13),6.2,'house','#cfcac0','#75787c',2)}
function bmesh(B,mat,{uv=true,cast=true}={}){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));if(uv&&B.u)g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m}
const winMats=[];
KINDS.forEach(k=>{if(!BW[k].p.length)return;const m=new THREE.MeshStandardMaterial({vertexColors:true,map:FT[k],roughness:.85,metalness:0});if(FL[k]){m.emissiveMap=FL[k];m.emissive=new THREE.Color(0xffffff);m.emissiveIntensity=0;winMats.push(m)}bmesh(BW[k],m)});
bmesh(BP,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}),{uv:false});
const snowRoof=(m,tex,s)=>{const t=tex?texture(tex,uv()).rgb.mul(.55).add(.55):vec3(1);m.colorNode=mix(vertexColor().mul(t),vec3(.95,.96,.98),uSnow.mul(tsmooth(.25,.6,normalWorld.y)).mul(s));m.roughnessNode=float(.85).sub(uWet.mul(.4));return m};
bmesh(BRoof,snowRoof(new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide,metalness:.1}),roofTex,1));
bmesh(BFlat,snowRoof(new THREE.MeshStandardNodeMaterial({metalness:0}),flatTex,1));

export {snowRoof,winMats};
