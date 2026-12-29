// Подгонка по снимку wm-3548070 (10.09.2013): западный торец крыла «Эльны» (DB 427), каким он виден с площади с юга.
// Мансарда с окнами, два этажа окон, кондиционеры, синий пояс, щиты и стеклянная полоса на торце башни.
// Позиция камеры восстановлена по стеле и углу башни, расстановка проёмов — по кадру, ±0,5 м. См. docs/photo-fit/wm-3548070.md.
// Старый фонтан не строим: после реконструкции 2022–2023 гг. площадь другая.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {geoFrom} from '../../core/draping.js';
import {bInfo} from '../../buildings/common.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

{const info=bInfo.find(b=>Math.hypot(b.x+318,b.z+548)<9);
if(info){
 const P=[[-288.8,-560.7],[-293.6,-572.1],[-341.4,-551.8],[-331.6,-528.9],[-322.6,-532.7],[-327.6,-544.2]];
 const T=P[2],E=P[3],D=Math.hypot(E[0]-T[0],E[1]-T[1]),s0=[(E[0]-T[0])/D,(E[1]-T[1])/D],n=[-s0[1],s0[0]]; // n — наружу, на запад
 const top=info.top-5.15,base=Math.min(...P.map(p=>H(...p)))-.15,g=new THREE.Group(),ry=Math.atan2(n[0],n[1]);
 const W=(s,o)=>[T[0]+s0[0]*s+n[0]*o,T[1]+s0[1]*s+n[1]*o],v=(s,o,y)=>{const p=W(s,o);return[p[0],y,p[1]]};
 const wall=M('#dddeda',{roughness:.86}),white=M('#e6e8e8',{roughness:.65}),frames=M('#eef0f0',{roughness:.6}),trim=M('#efeee7',{roughness:.74}),
  dark=M('#3c505b',{roughness:.42,metalness:.18}),glass=M('#3f6ea0',{roughness:.29,metalness:.28}),joint=M('#b5bdbf',{roughness:.8}),
  plinth=M('#333637',{roughness:.91}),blue=M('#2469b2',{roughness:.72}),ac=M('#d4d5cf',{roughness:.82}),grille=M('#737a7c',{roughness:.88}),
  roof=M('#2355a2',{roughness:.7,metalness:.08,side:THREE.DoubleSide}),rib=M('#2d63b4',{roughness:.7,side:THREE.DoubleSide});
 // box: s — вдоль торца от башенного угла, o — наружу (центр)
 const b=(w,h,d,m,s,y,o)=>{const p=W(s,o),q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(p[0],y,p[1]);q.rotation.y=ry;g.add(q)};
 const quad=(a,c,d,e,m)=>g.add(new THREE.Mesh(geoFrom([a,c,d,a,d,e].flat(),[0,0,1,0,1,1,0,0,1,1,0,1]),m));
 const y=h=>base+.15+h, TW=5.8, th=top+5.15;
 // гладкая облицовка поверх прежних условных проёмов торца
 b(D-TW,top-base-.2,.06,wall,(D+TW)/2,(top-.2+base)/2,.17);
 b(TW,th-base-.2,.06,white,TW/2,(th-.2+base)/2,.17);
 b(D,.45,.1,plinth,D/2,base+.27,.19);
 for(let s=1.2;s<TW;s+=1.45)b(.03,th-base-.5,.02,joint,s,(th+base)/2,.21);
 for(let h=base+1.3;h<th-.3;h+=1.25)b(TW,.028,.02,joint,TW/2,h,.212);
 b(TW,.22,.1,trim,TW/2,th-.11,.19);
 // стеклянная полоса башни
 const gl=y(4.3),gh=th-2;
 b(2.2,gh-gl,.06,glass,2.75,(gl+gh)/2,.23);
 for(let i=0;i<=3;i++)b(.06,gh-gl,.05,frames,1.65+2.2*i/3,(gl+gh)/2,.27);
 for(let i=0;i<=6;i++)b(2.2,.06,.05,frames,2.75,gl+(gh-gl)*i/6,.275);
 // окна двух этажей
 const win=(s,h,w,hh)=>{b(w+.18,hh+.18,.05,frames,s,y(h),.21);b(w,hh,.05,dark,s,y(h),.235);b(.06,hh,.05,frames,s,y(h),.255);b(w,.06,.05,frames,s,y(h)+hh*.2,.256);b(w+.3,.08,.16,trim,s,y(h)-hh/2-.12,.26)};
 for(const s of[8.2,10.1,11.9,13.9,16.6,19,21.5,23.6])win(s,5.5,1.05,1.65);
 win(5.7,5.5,1.05,1.65);
 for(const s of[8.2,10.2,11.9,14.1,16.8,19.3,22.2])win(s,2.15,1.15,1.6);
 b(1.3,2.4,.07,frames,6.2,y(1.3),.22);b(1.1,2.2,.07,dark,6.2,y(1.25),.25);
 for(const s of[4.6,6.8,8.9,10.95,13,15.2,17.8,20.2]){b(.75,.52,.3,ac,s,y(6.45),.36);b(.46,.38,.03,grille,s-.08,y(6.45),.52)}
 // пояса и щиты
 b(10.7,.55,.14,blue,7.65,y(3.65),.28);
 b(D,.16,.2,trim,D/2,top-.1,.25);
 const sign=(w,h,s,hh,o,bg,fg,text)=>{const t=canvasTex((c,cw,ch)=>{c.fillStyle=bg;c.fillRect(0,0,cw,ch);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=`800 ${ch*.66}px "Golos Text",Arial,sans-serif`;c.fillText(text,cw/2,ch*.54,cw*.94)},512,Math.max(48,Math.round(512*h/w)),true,false);
  const p=W(s,o),q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M('#ffffff',{map:t,roughness:.75}));q.position.set(p[0],y(hh),p[1]);q.rotation.y=ry;g.add(q)};
 sign(3.6,.6,4.2,3.68,.37,'#1f3f73','#f2f4f6','РЕФЕРАТУР');
 sign(1.4,.55,10,3.68,.37,'#eef0ee','#35506a','МАГАЗИН');
 sign(4.6,.7,16.6,3.95,.3,'#f1f0ea','#33443c','Студия Рекламы №1');
 // мансарда вдоль торца: крутой скат с переломом, за башней
 const e0=TW,e1=D+.25,y0=top,y1=top+2.9,y2=top+3.3,o0=.42,o1=-1.05,o2=-3.4;
 quad(v(e0,o0,y0),v(e1,o0,y0),v(e1,o1,y1),v(e0,o1,y1),roof);
 quad(v(e0,o1,y1),v(e1,o1,y1),v(e1,o2,y2),v(e0,o2,y2),roof);
 quad(v(e1,o0,y0),v(e1,o2,y0),v(e1,o2,y2),v(e1,o1,y1),wall);
 for(let s=e0+.45;s<e1;s+=.62)quad(v(s,o0+.015,y0),v(s+.05,o0+.015,y0),v(s+.05,o1+.015,y1),v(s,o1+.015,y1),rib);
 b(e1-e0,.14,.2,trim,(e0+e1)/2,top+.02,o0);
 const slope=(y1-y0)/(o0-o1);
 for(const s of[8.1,11.85,16.4,21.2]){
  const w=1.15,d=.12,a=y0+.75,c=a+1.55,back=o0-(c-y0)/slope;
  b(w+.22,c-a+.16,.1,trim,s,(a+c)/2,d-.05);b(w,c-a-.08,.06,dark,s,(a+c)/2,d+.01);b(.06,c-a-.08,.04,frames,s,(a+c)/2,d+.05);
  for(const k of[-1,1]){const x=s+k*(w+.22)/2,sill=o0-(a-.08-y0)/slope;quad(v(x,d,a-.08),v(x,d,c+.08),v(x,back,c+.08),v(x,sill,a-.08),trim)}
  quad(v(s-.72,d+.1,c+.08),v(s+.72,d+.1,c+.08),v(s+.72,back-.1,c+.14),v(s-.72,back-.1,c+.14),roof);
 }
 const model=bake(g);model.name='photo-fit-wm-3548070';
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});LM.add(model);
}}
