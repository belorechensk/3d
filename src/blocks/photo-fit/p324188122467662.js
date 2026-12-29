// Подгонка под снимок Mapillary 324188122467662 (11.03.2018): южный конец торгового ряда на Мира
// (участок x 0–16 ряда из mira-photo-5.js): фриз, «Фейерверки», буква «М», витрины с плакатами, дверь.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {GM,M,glowM} from '../../landmarks/common.js';
import {cassette,wallMat,tiled,shopGlass,pane,boxGeo} from '../mira-photo-materials.js';

// фонарь у торца ряда — тот, что с бегущей строкой (mira-photo-5); типовой рядом не нужен
(globalThis.noLamp??=[]).push((x,z)=>x>28&&x<42&&z>-290&&z<-260);

{// локальная система ряда: x — от южного конца на север, z — к улице
 const A=[35.7,-272.7],B=[-16,-383.2],L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-u[1],u[0]];
 const row=new THREE.Group();row.name='photo-fit-324188122467662';row.position.set(A[0],0,A[1]);row.rotation.y=Math.atan2(n[0],n[1]);scene.add(row);
 const gy=x=>H(A[0]+u[0]*x,A[1]+u[1]*x)+.2,y=gy(5);
 const F=-1.5,G=3.5,TOP=4.55,X1=16; // конец ряда отступает от линии соседнего фасада, чтобы оставался широкий тротуар
 const mat=(c,o)=>M(c,Object.assign({roughness:.8},o));
 const fascia=cassette('mira-south-row-cassettes','#8fa89a',1.15,1.05),seam=mat('#64786c'),roof=mat('#5b5e62'),wall=wallMat('mira-south-row-wall','#c9c2ae'),
  frame=mat('#181c1e',{roughness:.45,metalness:.5}),dark=mat('#22272a'),tile=tiled('mira-south-row-paving','#88796c'),
  glass=shopGlass('mira-south-row-reflections',.95,3.5),doorGlass=pane('mira-south-row-door',0);
 const bx=(w,h,d,m,x,yy,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y+yy,z);o.castShadow=o.receiveShadow=true;row.add(o);return o};
 const txt=(c,t,x,yy,px,col,mw,font='Arial,sans-serif')=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`800 ${px}px ${font}`;c.fillText(t,x,yy,mw)};
 const sign=(w,h,x,yy,z,draw,o={})=>{const mk=()=>canvasTex(draw,Math.round(w*128),Math.round(h*128),true,false);
  const m=M('#ffffff',Object.assign({map:mk(),emissive:0xffffff,emissiveMap:mk(),emissiveIntensity:0,roughness:.6},o));m.userData.k=.4;glowM.push(m);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y+yy,z);q.receiveShadow=true;row.add(q);return q};
 const cut={transparent:true,alphaTest:.4};

 // корпус, фриз из панелей, крыша
 const D=8.4+F;
 bx(X1,TOP+1,D-.02,wall,X1/2,(TOP-1)/2,F-D/2-.01);
 bx(X1,TOP-G,.35,fascia,X1/2,(G+TOP)/2,F+.175);bx(X1,.1,D+.4,roof,X1/2,TOP+.04,F+.35-(D+.4)/2);
 // Стыки панелей и крепёж в метрической карте.
 // остекление в тёмных рамах: шаг по снимку, дальше за краем кадра — тот же
 bx(X1,G,.04,glass,X1/2,G/2,F+.02);
 const posts=[.06,1.1,2.05,2.7,3.6,4.15,5.05];for(let x=6;x<X1;x+=.95)posts.push(x);posts.push(X1-.05);
 for(const x of posts)bx(.08,G,.07,frame,x,G/2,F+.07);
 for(const h of[.08,2.08,G-.04])bx(X1,.09,.06,frame,X1/2,h,F+.075);
 // мощение между фасадом и проезжей частью
 for(let x=-2;x<X1;x+=3){const w=Math.min(3,X1-x);bx(w,.3,3.3,tile,x+w/2,gy(x+w/2)-y-.1,F+1.65)}

 // плакаты и таблички в витринах
 const zP=F+.12;
 const poster=(w,h,x,yy,bg,blocks,label)=>sign(w,h,x,yy,zP,(c,W,Hh)=>{c.fillStyle=bg;c.fillRect(0,0,W,Hh);
  for(const[k,bX,bY,bw,bh]of blocks){c.fillStyle=k;c.fillRect(W*bX,Hh*bY,W*bw,Hh*bh)}
  if(label)label[0].forEach((t,i)=>txt(c,t,W/2,Hh*(label[1]+i*.13),Hh*.1,label[2],W*.9))});
 poster(.86,1.25,.6,2.85,'#b9d3dc',[['#4d8fb5',0,.05,1,.3],['#e9eef0',.1,.4,.8,.24],['#6b4a7a',.12,.68,.76,.1],['#e9eef0',.05,.82,.9,.14]]);
 poster(.84,1.25,1.57,2.85,'#3f8792',[['#8fc7d8',0,0,1,.45],['#3f7a3e',0,.58,1,.42]],[['БАССЕЙНЫ','НАДУВНАЯ','МЕБЕЛЬ'],.58,'#f4f6f0']);
 poster(.84,1.25,3.15,2.85,'#2d5a48',[['#9bc43a',.78,0,.22,.8],['#1b2a30',.05,.78,.9,.2]],[['ГЕЛИЕВЫЕ','ШАРЫ'],.45,'#f4f6f0']);
 sign(1.25,.26,4.3,3.17,F+.14,(c,w,h)=>{c.fillStyle='#0e0f10';c.fillRect(0,0,w,h);txt(c,'ТРИКОЛОР',w/2,h*.54,h*.74,'#ff2f26',w*.94)});
 // низ: плакат с салютом, список товаров, «ГИРЛЯНДЫ»
 sign(.82,1.45,1.57,1.3,zP,(c,w,h)=>{c.fillStyle='#14181a';c.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){const a=i*2.4,r=w*.32*Math.sqrt(i/60);c.fillStyle=['#c9b23c','#7fae4a','#c9582c'][i%3];c.fillRect(w*.5+Math.cos(a)*r,h*.24+Math.sin(a)*r,4,4)}
  c.fillStyle='#b92a26';c.fillRect(w*.06,h*.48,w*.88,h*.11);txt(c,'ФЕЙЕРВЕРКИ',w/2,h*.535,h*.075,'#fff',w*.84);
  c.strokeStyle='#d59a3a';c.lineWidth=w*.05;c.beginPath();c.ellipse(w*.5,h*.76,w*.34,h*.07,-.25,.4,5.6);c.stroke()});
 sign(.58,1.45,2.37,1.3,zP,(c,w,h)=>{c.fillStyle='#121416';c.fillRect(0,0,w,h);c.fillStyle='#b92a26';c.fillRect(w*.2,h*.05,w*.6,h*.08);
  for(let i=0;i<9;i++){c.fillStyle=i<3?'#e6e8e4':'#d9c64a';c.fillRect(w*.1,h*(.18+i*.085),w*(.8-(i%3)*.12),h*.035)}});
 sign(.95,.34,1.6,.33,F+.14,(c,w,h)=>{c.fillStyle='#1a1416';c.fillRect(0,0,w,h);txt(c,'ГИРЛЯНДЫ',w/2,h*.55,h*.6,'#ff6a5a',w*.94)});
 // дверь с объявлением, ручки и наклейки
 bx(.86,2.3,.03,frame,4.6,1.18,F+.1);bx(.64,1.95,.02,doorGlass,4.6,1.26,F+.125);bx(.04,.5,.05,seam,4.27,1.15,F+.14);
 sign(.36,.62,4.62,1.5,F+.15,(c,w,h)=>{c.fillStyle='#15181a';c.fillRect(0,0,w,h);c.strokeStyle='#e8e8e2';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#e8e8e2';for(const[a,b,e,f]of[[.2,.12,.6,.07],[.16,.26,.68,.05],[.28,.42,.44,.3]])c.fillRect(w*a,h*b,w*e,h*f)});
 for(const[x,yy]of[[3.75,1.85],[3.75,1.45],[3.75,1.2],[4.1,1.95]])bx(.13,.22,.02,seam,x,yy,F+.13);
 sign(.8,.75,5.55,1.7,zP,(c,w,h)=>{c.fillStyle='#171c20';c.fillRect(0,0,w,h);c.fillStyle='#b92a26';c.fillRect(w*.1,h*.12,w*.8,h*.18);c.strokeStyle='#2f5fb0';c.lineWidth=7;c.beginPath();c.ellipse(w*.5,h*.62,w*.34,h*.2,0,0,7);c.stroke()});

 // накладные объёмные буквы «Фейерверки» с вылетом за угол, значок-«салют», стойки над буквами
 const zS=F+.56;
 for(let i=0;i<4;i++)sign(3.45,.66,.6,4.17,zS-.12+i*.04,(c,w,h)=>{c.clearRect(0,0,w,h);c.lineJoin='round';c.font=`800 ${h*.8}px Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';
  if(i===3){c.strokeStyle='#8f9a9c';c.lineWidth=h*.07;c.strokeText('Фейерверки',w/2,h*.55,w*.95)}c.fillStyle=i===3?'#2e3438':'#14181a';c.fillText('Фейерверки',w/2,h*.55,w*.95)},cut);
 sign(.75,.75,-.3,4.75,zS-.08,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#262c30';c.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=w*(i%2?.34:.49);c.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r)}c.fill();
  c.fillStyle='#9aa4a6';c.beginPath();c.arc(w/2,h/2,w*.2,0,7);c.fill()},cut);
 sign(1.05,1.05,2.85,4.33,zS,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#1c2226';c.lineCap='round';
  for(const[dx,lw]of[[0,.13],[.19,.11],[.36,.08]]){c.lineWidth=w*lw;c.beginPath();c.moveTo(w*(.1+dx),h*.92);c.quadraticCurveTo(w*(.62+dx*.75),h*.62,w*(.46+dx),h*.06);c.stroke()}},cut);
 for(const x of[-.1,.9,1.9])bx(.035,.5,.035,frame,x,TOP+.25,F+.2);bx(2.1,.035,.035,frame,.9,TOP+.49,F+.2);
 // белый щит с лиловой «М» на фризе
 sign(1.5,1.02,5.3,4.03,F+.37,(c,w,h)=>{c.fillStyle='#d5e0da';c.fillRect(0,0,w,h);txt(c,'М',w*.45,h*.55,h*.82,'#45206a',w*.8)});
}
