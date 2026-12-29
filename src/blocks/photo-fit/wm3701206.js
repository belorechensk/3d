// Вход в бассейн по фото 12.09.2013 (wm-3701206): остекление на всю высоту между кирпичными пилонами,
// синий баннер, девять ступеней, витражная полоса справа и два наружных блока слева.
// Локальные оси — как в blocks/elna-plaza.js: x вдоль фасада, наружу = -z (глядя на вход, +x — слева).
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';
import {brick as br,concrete as conc,plinth,panes} from '../pool-materials.js';

{const A=[-69.9,87.8],WU=[.5585,.8295],N=[.8295,-.5585];
 const W=(x,z)=>[A[0]+WU[0]*x-N[0]*z,A[1]+WU[1]*x-N[1]*z];
 const y0=Math.max(...[[0,0],[9,0],[19,0],[-2,3],[9,3]].map(q=>H(...W(...q))))+.12;
 const g=new THREE.Group();g.position.set(A[0],y0,A[1]);g.rotation.y=Math.atan2(-WU[1],WU[0]);
 const add=(ge,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o};
 const bx=(w,h,d,m,x,y,z)=>{const ge=new THREE.BoxGeometry(w,h,d);
  if(m===br||m===conc||m===plinth){const a=ge.attributes.position,n=ge.attributes.normal,u=ge.attributes.uv;
   for(let i=0;i<a.count;i++){const x0=a.getX(i)+x,y0=a.getY(i)+y,z0=a.getZ(i)+z;
    const top=Math.abs(n.getY(i))>.5,side=Math.abs(n.getX(i))>.5;
    u.setXY(i,(side?z0:x0)/2,(top?z0:y0)/(m===br?1.3:2));}}
  return add(ge,m,x,y,z)};

 const pl=(w,h,m,x,y,z)=>add(new THREE.PlaneGeometry(w,h),m,x,y,z,Math.PI);
 const C=-25,Z=1.7,b=H(...W(C,Z-1))-y0; // b — земля у крыльца
 const white=M('#e6e7e4',{roughness:.6}),yellow=M('#d8b22c',{roughness:.7}),
   frost=M('#cfd3d2',{roughness:.5,metalness:.03}),[dark,sky,blind,trees]=panes,open=M('#182421',{roughness:.92,metalness:0});
 // Каждый фрагмент стекла получает свою часть общего поля, а не повтор рисунка.
 const pane=(w,h,m,x,y,z)=>{const o=pl(w,h,m,x,y,z),a=o.geometry.attributes.position,u=o.geometry.attributes.uv;
   for(let i=0;i<a.count;i++)u.setXY(i,(C+7-x+a.getX(i))/14,(y+a.getY(i)-b-1.4)/8.3);return o};
 // пилоны
 const pier=(x,w)=>{bx(w,9.8-b,.55,br,x,(9.8+b)/2,Z-.27);bx(w+.06,1.25,.62,plinth,x,b+.55,Z-.29)};
 pier(C+4.5,1.8);pier(C-4.15,1.1);
 // белый каркас с заполнением: ряды снизу вверх [низ, верх, материал] над землёй
 const xs=[-3.6,-2.4,-1.2,0,1.2,2.4,3.6];
 for(const[a,t,m]of[[1.4,2.2,dark],[2.2,3.25,dark],[3.25,3.75,dark],[4.9,5.85,trees],[5.85,6.8,trees],[6.8,7.65,frost],[7.65,8.55,sky],[8.55,9.4,sky]])
   for(let i=0;i<6;i++){pl(1.2,t-a,white,C+xs[i]+.6,b+(a+t)/2,Z-.04);pane(1.08,t-a-.1,m,C+xs[i]+.6,b+(a+t)/2,Z-.055)}
 pl(.95,.85,open,C+.6,b+8.1,Z-.06);
 // белая двустворчатая дверь правее центра
 pl(1.6,2.35,white,C-1.35,b+2.57,Z-.07);for(const s of[-1,1]){pl(.66,.95,frost,C-1.35+s*.39,b+3.1,Z-.08);pl(.66,.8,frost,C-1.35+s*.39,b+1.95,Z-.08)}for(const x of[C-1.47,C-1.23]){bx(.04,.22,.06,white,x,b+2.5,Z-.12);for(const y of[2.41,2.59])bx(.04,.035,.09,white,x,b+y,Z-.11)}
 // козырёк-карниз над остеклением
 bx(7.4,.3,.75,white,C,b+9.6,Z-.37);
 // баннер
 {const t=canvasTex((c,w,h)=>{c.fillStyle='#1f6fc4';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';
     for(const x of[75,w-75]){c.fillStyle='#f4f6f4';c.beginPath();c.arc(x,h/2,68,0,7);c.fill();c.fillStyle='#2b8fc0';c.beginPath();c.arc(x,h/2,44,0,7);c.fill();c.strokeStyle='#e8eef2';c.lineWidth=9;for(const s of[-1,1]){c.beginPath();c.arc(x+s*12,h/2+4,22,s>0?3.6:4.4,s>0?5.2:6);c.stroke()}
       c.fillStyle='#1c3550';c.font='700 17px "Golos Text",sans-serif';c.fillText('ДЮСШ 3',x,24);c.fillText('БЕЛОРЕЧЕНСК',x,h-24,130)}
     c.font='900 108px "Golos Text",Arial,sans-serif';c.lineJoin='round';c.strokeStyle='#16243a';c.lineWidth=12;c.strokeText('БАССЕЙН',w/2,h/2+4,640);c.fillStyle='#fff';c.fillText('БАССЕЙН',w/2,h/2+4,640)},1024,160);
  pl(7.1,1.12,M('#ffffff',{map:t,roughness:.6}),C,b+4.33,Z-.09)}
 // девять ступеней с жёлтыми кромками
 for(let i=0;i<9;i++){const h=1.4*(9-i)/9,z=Z-.16-i*.3;bx(7.2,h+.3,.32,conc,C,b+(h-.3)/2,z);if(i===0||i===8)bx(7.22,.05,.12,yellow,C,b+h+.01,z-.11)}
 // витражная полоса справа от пилона
 {const x=C-5.6;pl(1.8,6.6,white,x,b+6.35,Z-.05);for(let i=0;i<6;i++)pane(1.6,.98,i>3?dark:blind,x,b+3.65+i*1.08,Z-.065);pl(.6,.98,sky,x-.45,b+9.05,Z-.075);bx(1.95,.1,.16,white,x,b+3.02,Z-.08)}
 // два наружных блока на левом пилоне
 for(const h of[3.95,4.65]){bx(.75,.55,.3,white,C+4,b+h,Z-.7);const f=add(new THREE.CircleGeometry(.2,14),open,C+3.9,b+h,Z-.855,Math.PI);for(let i=-3;i<=3;i++)bx(2*Math.sqrt(.19**2-(i*.05)**2),.018,.015,white,C+3.9,b+h+i*.05,Z-.868)}
 const done=bake(g);done.name='pool-lenina-entrance';done.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});LM.add(done);
}
