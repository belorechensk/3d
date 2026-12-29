// Кадр Mapillary 763246707716795 (11.03.2018): низкий торговый ряд и два дома к западу от Мира у севера парка.
// Камера для сверки: x=72, z=-200, высота 1,6 м, азимут 164° (компас 153°), горизонт y=388, фокус ≈760 px при ширине 1023.
// Места и размеры сняты с кадра на глаз, точность: пеленг ±1°, дальность ±10 м.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {DB} from '../../data/db.js';
import {parse} from '../../core/geo.js';
import {foot} from '../../buildings/common.js';
import {M} from '../../landmarks/common.js';
import {wallMat,facadePanel,sheetMat,pane,boxGeo} from '../mira-photo-materials.js';

const root=new THREE.Group();root.name='photo-fit-763246707716795';scene.add(root);
const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
const white=facadePanel('mira763-white-panel','#d9dbd6'),grey=sheetMat('mira763-awning','#7d8486'),dark=mat('#2c3236',{roughness:.4}),red=facadePanel('mira763-red-panel','#8e2f3c'),pink=mat('#c4607a'),pipe=mat('#77705a',{metalness:.4});
const box=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const src=DB.trim().split('\n'),P=i=>parse(src[i].split('|')[1]);

/* --- торговый ряд фасадом на север: красная будка с белой дверью и арочным фронтоном, красно-белая витрина, проём, белые панели --- */
{const x=65.5,z=-141.8,g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=Math.PI;root.add(g);// x — вправо на кадре, z — к камере
 box(g,10.2,2.5,3,white,0,1.25,-1.5);
 const roof=box(g,10.4,.14,3.7,grey,0,2.98,-1.35);roof.rotation.x=.3;
 box(g,10.4,.22,.12,dark,0,2.45,.42);
 for(const px of[-5,-2.9,-.8,1.3,3.2,5])box(g,.1,2.45,.1,dark,px,1.22,.4);
 // будка на левом краю
 box(g,2.1,2.5,.4,red,-4.05,1.25,.1);box(g,.85,2,.08,white,-3.8,1,.34);box(g,.45,1.2,.05,dark,-3.8,1.25,.39);
 const s=new THREE.Shape();s.moveTo(-1.1,0);s.lineTo(1.1,0);s.absarc(0,0,1.1,0,Math.PI);const a=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false}),white);a.scale.y=.7;a.position.set(-4.05,2.5,.1);a.castShadow=true;g.add(a);
 // витрина с красно-белыми пятнами
 box(g,2,1.7,.06,pink,-1.8,.95,.03);for(let i=0;i<14;i++)box(g,.22,.2,.04,i%3?red:white,-2.65+(i%5)*.42,.35+(i*7%11)*.13,.07);
 box(g,.9,2.1,.05,dark,.2,1.05,.02);
 for(const px of[1.35,2.25]){box(g,.75,1.9,.05,white,px,1.05,.03);box(g,.5,.9,.04,dark,px,1.45,.06)}
 box(g,.95,2.2,.06,white,3.9,1.1,.04);box(g,.55,1.5,.04,dark,3.9,1.3,.08);
 foot.push([[x+5.2,z-.5],[x-5.2,z-.5],[x-5.2,z+3],[x+5.2,z+3]]);foot.at(-1).top=g.position.y+3.3}

/* --- труба на стойках перед домами (правый край кадра) --- */
{const A=[60.5,-145.5],B=[51,-150],L=Math.hypot(B[0]-A[0],B[1]-A[1]),g=new THREE.Group();g.position.set(A[0],H(...A),A[1]);g.rotation.y=Math.atan2(B[0]-A[0],B[1]-A[1]);root.add(g);
 box(g,.09,.09,L,pipe,0,3.3,L/2);for(const k of[0,.34,.67,1])box(g,.08,3.3,.08,pipe,0,1.65,L*k)}

/* --- дома за рядом (DB 216) и справа (DB 220): светлые стены, тёмные двускатные крыши --- */
function house(i,h,wall,roof,gable,dx=0){const Q=P(i).map(p=>[p[0]+dx,p[1]]),cx=Q.reduce((s,p)=>s+p[0],0)/4,cz=Q.reduce((s,p)=>s+p[1],0)/4;
 let ex=Q[1][0]-Q[0][0],ez=Q[1][1]-Q[0][1],fx=Q[2][0]-Q[1][0],fz=Q[2][1]-Q[1][1],a=Math.hypot(ex,ez),b=Math.hypot(fx,fz),ry=Math.atan2(ex,ez);
 if(b>a){[a,b]=[b,a];ry=Math.atan2(fx,fz)}
 const g=new THREE.Group();g.position.set(cx,Math.min(...Q.map(p=>H(...p))),cz);g.rotation.y=ry;root.add(g);
 const wallM=wallMat('mira763-house-'+i,wall),roofM=wallMat('mira763-muted-roof-'+i,roof),win=pane('mira763-window-'+i,i%3,false);
 box(g,b,h+.3,a,wallM,0,h/2-.15,0);
 const rise=Math.min(2.6,b*.32),tri=(w,d,m,y,z)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rise*w/(b+.7));s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});geo.translate(0,0,-d/2);if(m.userData.metric){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/1.4,uv.getY(i)/1.4)}const o=new THREE.Mesh(geo,m);o.position.set(0,y,z);o.castShadow=o.receiveShadow=true;g.add(o)};
 tri(b+.7,a+.5,roofM,h,0);
 // фронтоны цвета стен и окошко под коньком
 for(const s of[-1,1]){tri(b-.3,.06,wallM,h+.02,s*(a/2+.27));if(gable)box(g,.9,.7,.06,win,0,h+rise*.3,s*(a/2+.31))}
 const n=Math.max(2,Math.floor(a/3.2));for(let k=0;k<n;k++)for(const s of[-1,1]){const z=-a/2+(k+.5)*a/n;box(g,.08,1.3,1.15,white,s*(b/2+.01),1.7,z);box(g,.1,1.15,1,win,s*(b/2+.02),1.7,z)}
 foot.push(Q)}
house(216,4,'#b9c0bd','#4f5458',true);
house(220,3.6,'#d6d6ce','#565c60',false,-7);// на кадре дом начинается правее контура: сдвинут на 7 м к западу
